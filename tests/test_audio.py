"""Sound lengths read from file headers (audio.py); every file here is made by the test."""

from __future__ import annotations

from pathlib import Path
import struct
import wave

import pytest

from custom_components.wakeup import audio


def make_wav(path: Path, secs: float, rate: int = 8000) -> Path:
    with wave.open(str(path), "wb") as out:
        out.setnchannels(1)
        out.setsampwidth(1)
        out.setframerate(rate)
        out.writeframes(b"\x80" * int(secs * rate))
    return path


def extended(value: int) -> bytes:
    """An integer sample rate as an 80-bit extended float."""
    exponent = value.bit_length() - 1
    return struct.pack(">HQ", 16383 + exponent, value << (63 - exponent))


def make_aiff(path: Path, frames: int, rate: int) -> Path:
    comm = struct.pack(">hIh", 1, frames, 8) + extended(rate)
    ssnd = struct.pack(">II", 0, 0) + b"\x00" * frames
    body = b"AIFF" + b"COMM" + struct.pack(">I", 18) + comm + b"SSND" + struct.pack(">I", len(ssnd)) + ssnd
    path.write_bytes(b"FORM" + struct.pack(">I", len(body)) + body)
    return path


def caf_chunk(kind: bytes, data: bytes, size: int | None = None) -> bytes:
    return kind + struct.pack(">q", len(data) if size is None else size) + data


def make_caf_pcm(path: Path, secs: int, rate: float = 44100.0) -> Path:
    desc = struct.pack(">d4sIIIII", rate, b"lpcm", 0, 2, 1, 1, 16)
    data = struct.pack(">I", 0) + b"\x00" * (2 * int(rate) * secs)
    path.write_bytes(b"caff" + struct.pack(">HH", 1, 0) + caf_chunk(b"desc", desc) + caf_chunk(b"data", data))
    return path


def make_caf_packets(path: Path, frames: int, rate: float = 44100.0) -> Path:
    """A compressed caf: packets of varying size, the length in the pakt chunk, data to the end."""
    desc = struct.pack(">d4sIIIII", rate, b"aac ", 0, 0, 1024, 1, 0)
    pakt = struct.pack(">qqii", 10, frames, 0, 0) + b"\x01" * 10
    body = caf_chunk(b"desc", desc) + caf_chunk(b"pakt", pakt) + caf_chunk(b"data", b"\x00" * 50, size=-1)
    path.write_bytes(b"caff" + struct.pack(">HH", 1, 0) + body)
    return path


def make_flac(path: Path, total: int, rate: int) -> Path:
    packed = (rate << 44) | (0 << 41) | (15 << 36) | total
    info = b"\x10\x00\x10\x00" + b"\x00" * 6 + packed.to_bytes(8, "big") + b"\x00" * 16
    path.write_bytes(b"fLaC" + bytes([0x80, 0, 0, 34]) + info)
    return path


def mp3_cbr(secs: int) -> bytes:
    """MPEG 1 layer III, 128 kbit/s, 44.1 kHz, stereo: 16,000 bytes a second."""
    return b"\xff\xfb\x90\x00" + b"\x00" * (16000 * secs - 4)


def test_wav(tmp_path) -> None:
    assert audio.seconds(make_wav(tmp_path / "a.wav", 2.5)) == 2.5


def test_wav_with_a_chunk_before_the_data(tmp_path) -> None:
    path = make_wav(tmp_path / "a.wav", 1)
    raw = path.read_bytes()
    extra = b"LIST" + struct.pack("<I", 5) + b"abcde\x00"  # odd size: padded
    path.write_bytes(raw[:36] + extra + raw[36:])
    assert audio.seconds(path) == 1.0


def test_aiff(tmp_path) -> None:
    assert audio.seconds(make_aiff(tmp_path / "a.aiff", 8000 * 31, 8000)) == 31.0


def test_caf_pcm_and_packets(tmp_path) -> None:
    assert audio.seconds(make_caf_pcm(tmp_path / "a.caf", 3)) == 3.0
    assert audio.seconds(make_caf_packets(tmp_path / "b.caf", 44100 * 40)) == 40.0


def test_flac(tmp_path) -> None:
    assert audio.seconds(make_flac(tmp_path / "a.flac", 48000 * 12, 48000)) == 12.0


def test_mp3_constant_bitrate_with_tags(tmp_path) -> None:
    path = tmp_path / "a.mp3"
    path.write_bytes(mp3_cbr(5))
    assert audio.seconds(path) == 5.0
    id3 = b"ID3\x04\x00\x00" + bytes([0, 0, 0, 100]) + b"\x00" * 100
    path.write_bytes(id3 + mp3_cbr(5) + b"TAG" + b"\x00" * 125)
    assert audio.seconds(path) == 5.0


def test_mp3_xing_and_vbri_frame_counts(tmp_path) -> None:
    path = tmp_path / "a.mp3"
    header = b"\xff\xfb\x90\xc0"  # mono: the Xing header follows 17 bytes of side information
    path.write_bytes(header + b"\x00" * 17 + b"Xing" + struct.pack(">II", 1, 1000) + b"\x00" * 500)
    assert audio.seconds(path) == round(1000 * 1152 / 44100, 2)
    header = b"\xff\xfb\x90\x00"
    vbri = b"VBRI" + struct.pack(">HHHI", 1, 0, 0, 0) + struct.pack(">I", 500)
    path.write_bytes(header + b"\x00" * 32 + vbri + b"\x00" * 500)
    assert audio.seconds(path) == round(500 * 1152 / 44100, 2)


@pytest.mark.parametrize(
    ("name", "raw"),
    [
        ("empty.wav", b""),
        ("broken.wav", b"RIFF\x00\x00\x00\x00WAVEfmt "),
        ("noise.mp3", b"\x00" * 1000),
        ("bad.mp3", b"\xff\xff\xff\xff" * 10),  # reserved version and layer
        ("song.ogg", b"OggS" + b"\x00" * 100),
        ("zero.caf", b"caff\x00\x01\x00\x00"),
    ],
)
def test_unreadable_files_have_no_length(tmp_path, name, raw) -> None:
    path = tmp_path / name
    path.write_bytes(raw)
    assert audio.seconds(path) is None


def test_missing_file(tmp_path) -> None:
    assert audio.seconds(tmp_path / "gone.wav") is None
