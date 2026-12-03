"""The length of a sound file, read from its headers (no Home Assistant imports; no libraries).

Covers the formats a phone or the view cares about: wav, aiff, caf (iPhone critical alerts play
these, at any length, L17), mp3 and flac. Anything unreadable gives None, never an error.
"""

from __future__ import annotations

from pathlib import Path
import struct
from typing import BinaryIO

# Bitrates in kbit/s by (MPEG version 1 or not, layer), index 1..14.
_MP3_BITRATES = {
    (True, 1): [32, 64, 96, 128, 160, 192, 224, 256, 288, 320, 352, 384, 416, 448],
    (True, 2): [32, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320, 384],
    (True, 3): [32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320],
    (False, 1): [32, 48, 56, 64, 80, 96, 112, 128, 144, 160, 176, 192, 224, 256],
    (False, 2): [8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160],
    (False, 3): [8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160],
}
_MP3_RATES = [44100, 48000, 32000]
_SCAN = 64 * 1024  # how far into an mp3 the first frame is looked for, after an ID3 tag


def seconds(path: Path) -> float | None:
    """The sound's length in seconds, or None when the file cannot be read."""
    try:
        with path.open("rb") as fh:
            head = fh.read(12)
            size = path.stat().st_size
            if head[:4] == b"RIFF" and head[8:12] == b"WAVE":
                return _wav(fh)
            if head[:4] == b"FORM" and head[8:12] in (b"AIFF", b"AIFC"):
                return _aiff(fh)
            if head[:4] == b"caff":
                return _caf(fh, size)
            if head[:4] == b"fLaC":
                return _flac(fh)
            if path.suffix.lower() == ".mp3" or head[:3] == b"ID3" or head[:2] in (b"\xff\xfb", b"\xff\xf3"):
                return _mp3(fh, size)
    except (OSError, struct.error, ValueError, ZeroDivisionError, OverflowError):
        return None
    return None


def _ok(value: float) -> float | None:
    return round(value, 2) if value > 0 and value == value and value < 1e7 else None


def _wav(fh: BinaryIO) -> float | None:
    fh.seek(12)
    byte_rate = data = None
    while True:
        header = fh.read(8)
        if len(header) < 8:
            break
        cid, size = header[:4], struct.unpack("<I", header[4:])[0]
        if cid == b"fmt ":
            fmt = fh.read(min(size, 16))
            byte_rate = struct.unpack("<I", fmt[8:12])[0]
            fh.seek(size - len(fmt) + (size & 1), 1)
        elif cid == b"data":
            data = size
            break
        else:
            fh.seek(size + (size & 1), 1)
    if not byte_rate or data is None:
        return None
    return _ok(data / byte_rate)


def _extended(raw: bytes) -> float:
    """An 80-bit IEEE extended float (AIFF sample rates)."""
    exponent = struct.unpack(">H", raw[:2])[0]
    mantissa = struct.unpack(">Q", raw[2:10])[0]
    sign = -1 if exponent & 0x8000 else 1
    exponent &= 0x7FFF
    if exponent == 0 and mantissa == 0:
        return 0.0
    return sign * mantissa * 2.0 ** (exponent - 16383 - 63)


def _aiff(fh: BinaryIO) -> float | None:
    fh.seek(12)
    while True:
        header = fh.read(8)
        if len(header) < 8:
            return None
        cid, size = header[:4], struct.unpack(">I", header[4:])[0]
        if cid == b"COMM":
            comm = fh.read(18)
            frames = struct.unpack(">I", comm[2:6])[0]
            rate = _extended(comm[8:18])
            return _ok(frames / rate)
        fh.seek(size + (size & 1), 1)


def _caf(fh: BinaryIO, file_size: int) -> float | None:
    fh.seek(8)
    rate = 0.0
    bytes_per_packet = frames_per_packet = 0
    valid_frames: int | None = None
    data_size: int | None = None
    while True:
        header = fh.read(12)
        if len(header) < 12:
            break
        cid, size = header[:4], struct.unpack(">q", header[4:])[0]
        start = fh.tell()
        if cid == b"desc":
            desc = fh.read(32)
            rate = struct.unpack(">d", desc[:8])[0]
            bytes_per_packet, frames_per_packet = struct.unpack(">II", desc[16:24])
        elif cid == b"pakt":
            pakt = fh.read(24)
            valid_frames = struct.unpack(">q", pakt[8:16])[0]
        elif cid == b"data":
            data_size = (file_size - start) if size < 0 else size
        if size < 0:
            break  # a data chunk of unknown size runs to the end of the file
        fh.seek(start + size)
    if rate <= 0:
        return None
    if valid_frames:
        return _ok(valid_frames / rate)
    if data_size is not None and bytes_per_packet and frames_per_packet:
        packets = max(data_size - 4, 0) // bytes_per_packet  # 4 bytes of edit count first
        return _ok(packets * frames_per_packet / rate)
    return None


def _flac(fh: BinaryIO) -> float | None:
    fh.seek(4)
    header = fh.read(4)
    if len(header) < 4 or header[0] & 0x7F != 0:  # STREAMINFO comes first
        return None
    info = fh.read(18)
    packed = int.from_bytes(info[10:18], "big")
    rate = packed >> 44
    total = packed & ((1 << 36) - 1)
    return _ok(total / rate) if rate and total else None


def _mp3(fh: BinaryIO, file_size: int) -> float | None:
    fh.seek(0)
    start = 0
    head = fh.read(10)
    if head[:3] == b"ID3" and len(head) == 10:
        tag = (head[6] << 21) | (head[7] << 14) | (head[8] << 7) | head[9]
        start = 10 + tag + (10 if head[5] & 0x10 else 0)
    fh.seek(start)
    buf = fh.read(_SCAN)
    for i in range(len(buf) - 4):
        if buf[i] != 0xFF or buf[i + 1] & 0xE0 != 0xE0:
            continue
        found = _mp3_frame(buf, i)
        if found is None:
            continue
        mpeg1, layer, bitrate, rate, mono = found
        samples = 384 if layer == 1 else 1152 if (layer == 2 or mpeg1) else 576
        side = (17 if mono else 32) if mpeg1 else (9 if mono else 17)
        xing = i + 4 + side
        if buf[xing : xing + 4] in (b"Xing", b"Info"):
            flags = struct.unpack(">I", buf[xing + 4 : xing + 8])[0]
            if flags & 1:
                frames = struct.unpack(">I", buf[xing + 8 : xing + 12])[0]
                return _ok(frames * samples / rate)
        vbri = i + 4 + 32
        if buf[vbri : vbri + 4] == b"VBRI":
            frames = struct.unpack(">I", buf[vbri + 14 : vbri + 18])[0]
            return _ok(frames * samples / rate)
        audio = file_size - start - i
        if file_size >= 128:
            fh.seek(-128, 2)
            if fh.read(3) == b"TAG":  # an ID3v1 tag at the end
                audio -= 128
        return _ok(audio * 8 / (bitrate * 1000))
    return None


def _mp3_frame(buf: bytes, i: int) -> tuple[bool, int, int, int, bool] | None:
    """A valid MPEG audio frame header at i: (MPEG 1, layer, kbit/s, sample rate, mono)."""
    b1, b2, b3 = buf[i + 1], buf[i + 2], buf[i + 3]
    version = (b1 >> 3) & 3  # 0: 2.5, 2: 2, 3: 1
    layer = 4 - ((b1 >> 1) & 3)
    bitrate_index, rate_index = b2 >> 4, (b2 >> 2) & 3
    if version == 1 or layer == 4 or bitrate_index in (0, 15) or rate_index == 3:
        return None
    mpeg1 = version == 3
    bitrate = _MP3_BITRATES[(mpeg1, layer)][bitrate_index - 1]
    rate = _MP3_RATES[rate_index] // (1 if mpeg1 else 2 if version == 2 else 4)
    return mpeg1, layer, bitrate, rate, (b3 >> 6) == 3
