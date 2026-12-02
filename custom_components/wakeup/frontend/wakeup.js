var $e=globalThis,ye=$e.ShadowRoot&&($e.ShadyCSS===void 0||$e.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,Ie=Symbol(),ct=new WeakMap,ie=class{constructor(t,n,s){if(this._$cssResult$=!0,s!==Ie)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=t,this.t=n}get styleSheet(){let t=this.o,n=this.t;if(ye&&t===void 0){let s=n!==void 0&&n.length===1;s&&(t=ct.get(n)),t===void 0&&((this.o=t=new CSSStyleSheet).replaceSync(this.cssText),s&&ct.set(n,t))}return t}toString(){return this.cssText}},D=e=>new ie(typeof e=="string"?e:e+"",void 0,Ie),H=(e,...t)=>{let n=e.length===1?e[0]:t.reduce((s,i,a)=>s+(o=>{if(o._$cssResult$===!0)return o.cssText;if(typeof o=="number")return o;throw Error("Value passed to 'css' function must be a 'css' function result: "+o+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(i)+e[a+1],e[0]);return new ie(n,e,Ie)},dt=(e,t)=>{if(ye)e.adoptedStyleSheets=t.map(n=>n instanceof CSSStyleSheet?n:n.styleSheet);else for(let n of t){let s=document.createElement("style"),i=$e.litNonce;i!==void 0&&s.setAttribute("nonce",i),s.textContent=n.cssText,e.appendChild(s)}},Le=ye?e=>e:e=>e instanceof CSSStyleSheet?(t=>{let n="";for(let s of t.cssRules)n+=s.cssText;return D(n)})(e):e;var{is:Vn,defineProperty:Fn,getOwnPropertyDescriptor:jn,getOwnPropertyNames:Bn,getOwnPropertySymbols:Kn,getPrototypeOf:qn}=Object,xe=globalThis,ut=xe.trustedTypes,Gn=ut?ut.emptyScript:"",Xn=xe.reactiveElementPolyfillSupport,ae=(e,t)=>e,Ue={toAttribute(e,t){switch(t){case Boolean:e=e?Gn:null;break;case Object:case Array:e=e==null?e:JSON.stringify(e)}return e},fromAttribute(e,t){let n=e;switch(t){case Boolean:n=e!==null;break;case Number:n=e===null?null:Number(e);break;case Object:case Array:try{n=JSON.parse(e)}catch{n=null}}return n}},pt=(e,t)=>!Vn(e,t),ht={attribute:!0,type:String,converter:Ue,reflect:!1,useDefault:!1,hasChanged:pt};Symbol.metadata??=Symbol("metadata"),xe.litPropertyMetadata??=new WeakMap;var P=class extends HTMLElement{static addInitializer(t){this._$Ei(),(this.l??=[]).push(t)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(t,n=ht){if(n.state&&(n.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(t)&&((n=Object.create(n)).wrapped=!0),this.elementProperties.set(t,n),!n.noAccessor){let s=Symbol(),i=this.getPropertyDescriptor(t,s,n);i!==void 0&&Fn(this.prototype,t,i)}}static getPropertyDescriptor(t,n,s){let{get:i,set:a}=jn(this.prototype,t)??{get(){return this[n]},set(o){this[n]=o}};return{get:i,set(o){let l=i?.call(this);a?.call(this,o),this.requestUpdate(t,l,s)},configurable:!0,enumerable:!0}}static getPropertyOptions(t){return this.elementProperties.get(t)??ht}static _$Ei(){if(this.hasOwnProperty(ae("elementProperties")))return;let t=qn(this);t.finalize(),t.l!==void 0&&(this.l=[...t.l]),this.elementProperties=new Map(t.elementProperties)}static finalize(){if(this.hasOwnProperty(ae("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(ae("properties"))){let n=this.properties,s=[...Bn(n),...Kn(n)];for(let i of s)this.createProperty(i,n[i])}let t=this[Symbol.metadata];if(t!==null){let n=litPropertyMetadata.get(t);if(n!==void 0)for(let[s,i]of n)this.elementProperties.set(s,i)}this._$Eh=new Map;for(let[n,s]of this.elementProperties){let i=this._$Eu(n,s);i!==void 0&&this._$Eh.set(i,n)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(t){let n=[];if(Array.isArray(t)){let s=new Set(t.flat(1/0).reverse());for(let i of s)n.unshift(Le(i))}else t!==void 0&&n.push(Le(t));return n}static _$Eu(t,n){let s=n.attribute;return s===!1?void 0:typeof s=="string"?s:typeof t=="string"?t.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(t=>this.enableUpdating=t),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(t=>t(this))}addController(t){(this._$EO??=new Set).add(t),this.renderRoot!==void 0&&this.isConnected&&t.hostConnected?.()}removeController(t){this._$EO?.delete(t)}_$E_(){let t=new Map,n=this.constructor.elementProperties;for(let s of n.keys())this.hasOwnProperty(s)&&(t.set(s,this[s]),delete this[s]);t.size>0&&(this._$Ep=t)}createRenderRoot(){let t=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return dt(t,this.constructor.elementStyles),t}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(t=>t.hostConnected?.())}enableUpdating(t){}disconnectedCallback(){this._$EO?.forEach(t=>t.hostDisconnected?.())}attributeChangedCallback(t,n,s){this._$AK(t,s)}_$ET(t,n){let s=this.constructor.elementProperties.get(t),i=this.constructor._$Eu(t,s);if(i!==void 0&&s.reflect===!0){let a=(s.converter?.toAttribute!==void 0?s.converter:Ue).toAttribute(n,s.type);this._$Em=t,a==null?this.removeAttribute(i):this.setAttribute(i,a),this._$Em=null}}_$AK(t,n){let s=this.constructor,i=s._$Eh.get(t);if(i!==void 0&&this._$Em!==i){let a=s.getPropertyOptions(i),o=typeof a.converter=="function"?{fromAttribute:a.converter}:a.converter?.fromAttribute!==void 0?a.converter:Ue;this._$Em=i;let l=o.fromAttribute(n,a.type);this[i]=l??this._$Ej?.get(i)??l,this._$Em=null}}requestUpdate(t,n,s,i=!1,a){if(t!==void 0){let o=this.constructor;if(i===!1&&(a=this[t]),s??=o.getPropertyOptions(t),!((s.hasChanged??pt)(a,n)||s.useDefault&&s.reflect&&a===this._$Ej?.get(t)&&!this.hasAttribute(o._$Eu(t,s))))return;this.C(t,n,s)}this.isUpdatePending===!1&&(this._$ES=this._$EP())}C(t,n,{useDefault:s,reflect:i,wrapped:a},o){s&&!(this._$Ej??=new Map).has(t)&&(this._$Ej.set(t,o??n??this[t]),a!==!0||o!==void 0)||(this._$AL.has(t)||(this.hasUpdated||s||(n=void 0),this._$AL.set(t,n)),i===!0&&this._$Em!==t&&(this._$Eq??=new Set).add(t))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(n){Promise.reject(n)}let t=this.scheduleUpdate();return t!=null&&await t,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(let[i,a]of this._$Ep)this[i]=a;this._$Ep=void 0}let s=this.constructor.elementProperties;if(s.size>0)for(let[i,a]of s){let{wrapped:o}=a,l=this[i];o!==!0||this._$AL.has(i)||l===void 0||this.C(i,void 0,a,l)}}let t=!1,n=this._$AL;try{t=this.shouldUpdate(n),t?(this.willUpdate(n),this._$EO?.forEach(s=>s.hostUpdate?.()),this.update(n)):this._$EM()}catch(s){throw t=!1,this._$EM(),s}t&&this._$AE(n)}willUpdate(t){}_$AE(t){this._$EO?.forEach(n=>n.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(t)),this.updated(t)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(t){return!0}update(t){this._$Eq&&=this._$Eq.forEach(n=>this._$ET(n,this[n])),this._$EM()}updated(t){}firstUpdated(t){}};P.elementStyles=[],P.shadowRootOptions={mode:"open"},P[ae("elementProperties")]=new Map,P[ae("finalized")]=new Map,Xn?.({ReactiveElement:P}),(xe.reactiveElementVersions??=[]).push("2.1.2");var Ke=globalThis,ft=e=>e,Ae=Ke.trustedTypes,mt=Ae?Ae.createPolicy("lit-html",{createHTML:e=>e}):void 0,$t="$lit$",W=`lit$${Math.random().toFixed(9).slice(2)}$`,yt="?"+W,Yn=`<${yt}>`,F=document,re=()=>F.createComment(""),le=e=>e===null||typeof e!="object"&&typeof e!="function",qe=Array.isArray,Zn=e=>qe(e)||typeof e?.[Symbol.iterator]=="function",He=`[ 	
\f\r]`,oe=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,gt=/-->/g,vt=/>/g,O=RegExp(`>|${He}(?:([^\\s"'>=/]+)(${He}*=${He}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`,"g"),wt=/'/g,kt=/"/g,xt=/^(?:script|style|textarea|title)$/i,Ge=e=>(t,...n)=>({_$litType$:e,strings:t,values:n}),r=Ge(1),g=Ge(2),xi=Ge(3),j=Symbol.for("lit-noChange"),d=Symbol.for("lit-nothing"),bt=new WeakMap,V=F.createTreeWalker(F,129);function At(e,t){if(!qe(e)||!e.hasOwnProperty("raw"))throw Error("invalid template strings array");return mt!==void 0?mt.createHTML(t):t}var Jn=(e,t)=>{let n=e.length-1,s=[],i,a=t===2?"<svg>":t===3?"<math>":"",o=oe;for(let l=0;l<n;l++){let c=e[l],h,p,u=-1,f=0;for(;f<c.length&&(o.lastIndex=f,p=o.exec(c),p!==null);)f=o.lastIndex,o===oe?p[1]==="!--"?o=gt:p[1]!==void 0?o=vt:p[2]!==void 0?(xt.test(p[2])&&(i=RegExp("</"+p[2],"g")),o=O):p[3]!==void 0&&(o=O):o===O?p[0]===">"?(o=i??oe,u=-1):p[1]===void 0?u=-2:(u=o.lastIndex-p[2].length,h=p[1],o=p[3]===void 0?O:p[3]==='"'?kt:wt):o===kt||o===wt?o=O:o===gt||o===vt?o=oe:(o=O,i=void 0);let A=o===O&&e[l+1].startsWith("/>")?" ":"";a+=o===oe?c+Yn:u>=0?(s.push(h),c.slice(0,u)+$t+c.slice(u)+W+A):c+W+(u===-2?l:A)}return[At(e,a+(e[n]||"<?>")+(t===2?"</svg>":t===3?"</math>":"")),s]},ce=class e{constructor({strings:t,_$litType$:n},s){let i;this.parts=[];let a=0,o=0,l=t.length-1,c=this.parts,[h,p]=Jn(t,n);if(this.el=e.createElement(h,s),V.currentNode=this.el.content,n===2||n===3){let u=this.el.content.firstChild;u.replaceWith(...u.childNodes)}for(;(i=V.nextNode())!==null&&c.length<l;){if(i.nodeType===1){if(i.hasAttributes())for(let u of i.getAttributeNames())if(u.endsWith($t)){let f=p[o++],A=i.getAttribute(u).split(W),X=/([.?@])?(.*)/.exec(f);c.push({type:1,index:a,name:X[2],strings:A,ctor:X[1]==="."?Ve:X[1]==="?"?Fe:X[1]==="@"?je:Z}),i.removeAttribute(u)}else u.startsWith(W)&&(c.push({type:6,index:a}),i.removeAttribute(u));if(xt.test(i.tagName)){let u=i.textContent.split(W),f=u.length-1;if(f>0){i.textContent=Ae?Ae.emptyScript:"";for(let A=0;A<f;A++)i.append(u[A],re()),V.nextNode(),c.push({type:2,index:++a});i.append(u[f],re())}}}else if(i.nodeType===8)if(i.data===yt)c.push({type:2,index:a});else{let u=-1;for(;(u=i.data.indexOf(W,u+1))!==-1;)c.push({type:7,index:a}),u+=W.length-1}a++}}static createElement(t,n){let s=F.createElement("template");return s.innerHTML=t,s}};function Y(e,t,n=e,s){if(t===j)return t;let i=s!==void 0?n._$Co?.[s]:n._$Cl,a=le(t)?void 0:t._$litDirective$;return i?.constructor!==a&&(i?._$AO?.(!1),a===void 0?i=void 0:(i=new a(e),i._$AT(e,n,s)),s!==void 0?(n._$Co??=[])[s]=i:n._$Cl=i),i!==void 0&&(t=Y(e,i._$AS(e,t.values),i,s)),t}var Oe=class{constructor(t,n){this._$AV=[],this._$AN=void 0,this._$AD=t,this._$AM=n}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(t){let{el:{content:n},parts:s}=this._$AD,i=(t?.creationScope??F).importNode(n,!0);V.currentNode=i;let a=V.nextNode(),o=0,l=0,c=s[0];for(;c!==void 0;){if(o===c.index){let h;c.type===2?h=new de(a,a.nextSibling,this,t):c.type===1?h=new c.ctor(a,c.name,c.strings,this,t):c.type===6&&(h=new Be(a,this,t)),this._$AV.push(h),c=s[++l]}o!==c?.index&&(a=V.nextNode(),o++)}return V.currentNode=F,i}p(t){let n=0;for(let s of this._$AV)s!==void 0&&(s.strings!==void 0?(s._$AI(t,s,n),n+=s.strings.length-2):s._$AI(t[n])),n++}},de=class e{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(t,n,s,i){this.type=2,this._$AH=d,this._$AN=void 0,this._$AA=t,this._$AB=n,this._$AM=s,this.options=i,this._$Cv=i?.isConnected??!0}get parentNode(){let t=this._$AA.parentNode,n=this._$AM;return n!==void 0&&t?.nodeType===11&&(t=n.parentNode),t}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(t,n=this){t=Y(this,t,n),le(t)?t===d||t==null||t===""?(this._$AH!==d&&this._$AR(),this._$AH=d):t!==this._$AH&&t!==j&&this._(t):t._$litType$!==void 0?this.$(t):t.nodeType!==void 0?this.T(t):Zn(t)?this.k(t):this._(t)}O(t){return this._$AA.parentNode.insertBefore(t,this._$AB)}T(t){this._$AH!==t&&(this._$AR(),this._$AH=this.O(t))}_(t){this._$AH!==d&&le(this._$AH)?this._$AA.nextSibling.data=t:this.T(F.createTextNode(t)),this._$AH=t}$(t){let{values:n,_$litType$:s}=t,i=typeof s=="number"?this._$AC(t):(s.el===void 0&&(s.el=ce.createElement(At(s.h,s.h[0]),this.options)),s);if(this._$AH?._$AD===i)this._$AH.p(n);else{let a=new Oe(i,this),o=a.u(this.options);a.p(n),this.T(o),this._$AH=a}}_$AC(t){let n=bt.get(t.strings);return n===void 0&&bt.set(t.strings,n=new ce(t)),n}k(t){qe(this._$AH)||(this._$AH=[],this._$AR());let n=this._$AH,s,i=0;for(let a of t)i===n.length?n.push(s=new e(this.O(re()),this.O(re()),this,this.options)):s=n[i],s._$AI(a),i++;i<n.length&&(this._$AR(s&&s._$AB.nextSibling,i),n.length=i)}_$AR(t=this._$AA.nextSibling,n){for(this._$AP?.(!1,!0,n);t!==this._$AB;){let s=ft(t).nextSibling;ft(t).remove(),t=s}}setConnected(t){this._$AM===void 0&&(this._$Cv=t,this._$AP?.(t))}},Z=class{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(t,n,s,i,a){this.type=1,this._$AH=d,this._$AN=void 0,this.element=t,this.name=n,this._$AM=i,this.options=a,s.length>2||s[0]!==""||s[1]!==""?(this._$AH=Array(s.length-1).fill(new String),this.strings=s):this._$AH=d}_$AI(t,n=this,s,i){let a=this.strings,o=!1;if(a===void 0)t=Y(this,t,n,0),o=!le(t)||t!==this._$AH&&t!==j,o&&(this._$AH=t);else{let l=t,c,h;for(t=a[0],c=0;c<a.length-1;c++)h=Y(this,l[s+c],n,c),h===j&&(h=this._$AH[c]),o||=!le(h)||h!==this._$AH[c],h===d?t=d:t!==d&&(t+=(h??"")+a[c+1]),this._$AH[c]=h}o&&!i&&this.j(t)}j(t){t===d?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,t??"")}},Ve=class extends Z{constructor(){super(...arguments),this.type=3}j(t){this.element[this.name]=t===d?void 0:t}},Fe=class extends Z{constructor(){super(...arguments),this.type=4}j(t){this.element.toggleAttribute(this.name,!!t&&t!==d)}},je=class extends Z{constructor(t,n,s,i,a){super(t,n,s,i,a),this.type=5}_$AI(t,n=this){if((t=Y(this,t,n,0)??d)===j)return;let s=this._$AH,i=t===d&&s!==d||t.capture!==s.capture||t.once!==s.once||t.passive!==s.passive,a=t!==d&&(s===d||i);i&&this.element.removeEventListener(this.name,this,s),a&&this.element.addEventListener(this.name,this,t),this._$AH=t}handleEvent(t){typeof this._$AH=="function"?this._$AH.call(this.options?.host??this.element,t):this._$AH.handleEvent(t)}},Be=class{constructor(t,n,s){this.element=t,this.type=6,this._$AN=void 0,this._$AM=n,this.options=s}get _$AU(){return this._$AM._$AU}_$AI(t){Y(this,t)}};var Qn=Ke.litHtmlPolyfillSupport;Qn?.(ce,de),(Ke.litHtmlVersions??=[]).push("3.3.3");var _t=(e,t,n)=>{let s=n?.renderBefore??t,i=s._$litPart$;if(i===void 0){let a=n?.renderBefore??null;s._$litPart$=i=new de(t.insertBefore(re(),a),a,void 0,n??{})}return i._$AI(e),i};var Xe=globalThis,R=class extends P{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){let t=super.createRenderRoot();return this.renderOptions.renderBefore??=t.firstChild,t}update(t){let n=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(t),this._$Do=_t(n,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return j}};R._$litElement$=!0,R.finalized=!0,Xe.litElementHydrateSupport?.({LitElement:R});var es=Xe.litElementPolyfillSupport;es?.({LitElement:R});(Xe.litElementVersions??=[]).push("4.2.2");var St=H`
  :host {
    display: block;
    position: relative;
    font-family: var(--wk-font);
    font-size: var(--wk-fs-body);
    font-weight: 400;
    color: var(--wk-text);
    -webkit-font-smoothing: antialiased;
  }
  /* Home Assistant's panel container has no height: the panel is a screen-high scroll box. */
  :host([panel]) {
    height: var(--wk-full-h);
    overflow-y: auto;
    background: var(--wk-bg);
  }
  * {
    box-sizing: border-box;
  }
  h1,
  h2,
  h3,
  p,
  ol,
  ul {
    margin: 0;
    padding: 0;
  }
  button,
  input,
  select {
    font: inherit;
    color: inherit;
  }
  button {
    background: none;
    border: 0;
    padding: 0;
    cursor: pointer;
    text-align: inherit;
    position: relative;
  }
  button:disabled {
    cursor: default;
  }
  :focus-visible {
    outline: var(--wk-line) solid var(--wk-accent);
    outline-offset: var(--wk-line);
    border-radius: var(--wk-radius-s);
  }
  .ic {
    width: var(--wk-icon);
    height: var(--wk-icon);
    flex: none;
  }
  .num {
    font-weight: var(--wk-num-weight);
    font-variant-numeric: tabular-nums;
  }
  .grow {
    flex: 1;
  }
  .vh {
    position: absolute;
    width: var(--wk-hair);
    height: var(--wk-hair);
    opacity: 0;
    overflow: hidden;
    pointer-events: none;
  }

  /* ----- frame ----- */
  .app {
    background: var(--wk-bg);
    min-height: 100%;
    padding: 0 var(--wk-s4) var(--wk-s5);
    border-radius: var(--wk-radius);
    overflow: hidden;
  }
  :host([panel]) .app {
    border-radius: 0;
    min-height: 100%;
  }
  .content,
  .form-wrap {
    max-width: var(--wk-content-max);
    margin: 0 auto;
  }
  .form-wrap {
    max-width: var(--wk-form-max);
  }
  .empty {
    display: flex;
    flex-direction: column;
    gap: var(--wk-s3);
    align-items: center;
    padding: var(--wk-s6) var(--wk-s4);
    color: var(--wk-text-2);
    text-align: center;
  }

  /* ----- app bar, person chip, tabs ----- */
  .appbar {
    display: flex;
    align-items: center;
    gap: var(--wk-s2);
    margin: 0 calc(var(--wk-s4) * -1);
    padding: var(--wk-s2) var(--wk-s4);
    min-height: calc(var(--wk-touch) + var(--wk-s4));
    background: var(--wk-surface);
  }
  .appttl {
    flex: 1;
    font-size: var(--wk-fs-title);
    font-weight: 500;
  }
  .chip-sel {
    display: flex;
    align-items: center;
    gap: var(--wk-s2);
    min-height: var(--wk-touch);
    padding: var(--wk-s1) var(--wk-s3) var(--wk-s1) var(--wk-s1);
    border-radius: var(--wk-pill);
    font-weight: 500;
  }
  .chip-sel::before {
    content: "";
    position: absolute;
    inset: var(--wk-s1) 0;
    border: var(--wk-hair) solid var(--wk-divider);
    border-radius: var(--wk-pill);
  }
  .chip-sel .ic {
    width: var(--wk-icon-s);
    height: var(--wk-icon-s);
  }
  .tabs {
    display: flex;
    margin: 0 calc(var(--wk-s4) * -1);
    padding: 0 var(--wk-s2);
    background: var(--wk-surface);
    border-bottom: var(--wk-hair) solid var(--wk-divider);
  }
  .tab {
    flex: 1 1 0;
    min-width: 0;
    min-height: var(--wk-tab-h);
    text-align: center;
    padding: 0 var(--wk-s1);
    font-size: var(--wk-fs-tab);
    white-space: nowrap;
    font-weight: 500;
    color: var(--wk-text-2);
    border-bottom: var(--wk-line) solid transparent;
    border-radius: 0;
  }
  :host([tight]) .tab {
    font-size: var(--wk-fs-tab-tight);
    padding: 0;
  }
  .tab.act {
    color: var(--wk-accent);
    border-color: var(--wk-accent);
  }

  /* ----- avatars ----- */
  .av {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex: none;
    width: var(--wk-av);
    height: var(--wk-av);
    border-radius: 50%;
    overflow: hidden;
    background: var(--wk-surface-2);
    color: var(--wk-text);
    font-size: var(--wk-fs-2);
    font-weight: 600;
  }
  .av img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
  .av.big {
    width: var(--wk-av-big);
    height: var(--wk-av-big);
    font-size: var(--wk-fs-big);
  }
  .av.ghost {
    background: transparent;
    border: var(--wk-line) dashed var(--wk-off);
    color: var(--wk-text-2);
  }

  /* ----- sections, cards, rows ----- */
  .sec {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: var(--wk-s2);
    margin: var(--wk-s4) var(--wk-s1) var(--wk-s1);
    min-height: var(--wk-touch);
  }
  .sec h3 {
    font-size: var(--wk-fs-2);
    font-weight: 600;
    color: var(--wk-text-2);
    text-transform: uppercase;
    letter-spacing: var(--wk-caps);
  }
  .links {
    display: flex;
    align-items: center;
    gap: var(--wk-s1);
  }
  .dot-sep {
    color: var(--wk-accent);
  }
  .lnk {
    display: inline-flex;
    align-items: center;
    gap: var(--wk-s1);
    min-height: var(--wk-touch);
    color: var(--wk-accent);
    font-size: var(--wk-fs-2);
    font-weight: 500;
  }
  .lnk .ic {
    width: var(--wk-icon-s);
    height: var(--wk-icon-s);
  }
  .lnk.plain {
    min-height: 0;
  }
  .lnk.strong {
    font-weight: 700;
    font-size: var(--wk-fs-name);
  }
  .lnk.small {
    min-height: var(--wk-chip-h);
    font-size: var(--wk-fs-xs);
    align-self: flex-start;
  }
  .lnk.small::after {
    content: "";
    position: absolute;
    inset: calc((var(--wk-touch) - var(--wk-chip-h)) / -2) 0;
  }
  .note {
    font-size: var(--wk-fs-2);
    font-weight: 500;
    color: var(--wk-text-2);
  }
  .sheet:focus {
    outline: none;
  }
  .card {
    background: var(--wk-surface);
    border-radius: var(--wk-radius);
    box-shadow: var(--wk-shadow);
    overflow: hidden;
  }
  .card.pad {
    padding: var(--wk-s3) var(--wk-s4);
  }
  .card.flat {
    box-shadow: none;
    background: transparent;
  }
  .row {
    display: flex;
    align-items: center;
    gap: var(--wk-s3);
    padding: var(--wk-s3) var(--wk-s4);
    border-bottom: var(--wk-hair) solid var(--wk-divider);
    width: 100%;
  }
  .row:last-child {
    border-bottom: none;
  }
  .rl {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
  }
  .rowbtn {
    min-height: var(--wk-touch);
  }
  .row .rowbtn.rl,
  .devbtn {
    margin: calc(var(--wk-s3) * -1) 0;
    padding: var(--wk-s3) 0;
  }
  .devbtn {
    flex: 1;
    min-width: 0;
    display: flex;
    align-items: center;
    gap: var(--wk-s3);
  }
  .rowbtn:disabled {
    cursor: default;
  }
  .t {
    font-size: var(--wk-fs-alarm);
    line-height: 1.05;
    color: var(--wk-text);
  }
  .t.sm {
    font-size: var(--wk-fs-prayer);
  }
  .row.off .t,
  .row.off .pn {
    color: var(--wk-text-2);
  }
  .pn {
    font-size: var(--wk-fs-name);
    font-weight: 500;
    overflow-wrap: anywhere;
  }
  .s {
    font-size: var(--wk-fs-2);
    color: var(--wk-text-2);
    margin-top: var(--wk-line);
  }
  .s2 {
    display: flex;
    align-items: center;
    gap: var(--wk-s1);
    font-size: var(--wk-fs-xs);
    color: var(--wk-text-2);
    margin-top: var(--wk-line);
  }
  .s2 .ic {
    width: var(--wk-fs-2);
    height: var(--wk-fs-2);
  }
  .warn,
  .s2.warn {
    color: var(--wk-danger);
  }
  .acc {
    color: var(--wk-accent);
  }
  .hint {
    font-size: var(--wk-fs-xs);
    color: var(--wk-text-2);
    margin: var(--wk-s3) var(--wk-s1);
  }
  .hint.c {
    text-align: center;
  }
  .warnbox {
    padding: var(--wk-s2) var(--wk-s3);
    margin: 0 0 var(--wk-s2);
    border-radius: var(--wk-radius-s);
    background: var(--wk-surface-2);
    color: var(--wk-text);
    font-size: var(--wk-fs-2);
  }

  /* ----- next alarm ----- */
  .hero {
    display: grid;
    grid-template-columns: auto 1fr;
    column-gap: var(--wk-s3);
    margin-top: var(--wk-s3);
    padding: var(--wk-s3) var(--wk-s4);
    background: var(--wk-surface);
    border-radius: var(--wk-radius);
    box-shadow: var(--wk-shadow);
  }
  .hero-l {
    grid-column: 1 / 3;
    font-size: var(--wk-fs-xs);
    color: var(--wk-text-2);
    text-transform: uppercase;
    letter-spacing: var(--wk-caps-wide);
  }
  .hero-t {
    font-size: var(--wk-fs-next);
    line-height: 1.05;
  }
  .hero-s {
    align-self: center;
    font-size: var(--wk-fs-2);
    color: var(--wk-text-2);
  }

  /* ----- toggles ----- */
  .tg {
    flex: none;
    width: var(--wk-toggle-w);
    height: var(--wk-toggle-h);
    border-radius: var(--wk-pill);
    background: var(--wk-off);
    transition: background 0.15s;
  }
  .tg::after {
    content: "";
    position: absolute;
    inset: calc((var(--wk-touch) - var(--wk-toggle-h)) / -2) 0;
  }
  .tg i {
    position: absolute;
    top: var(--wk-knob-gap);
    left: var(--wk-knob-gap);
    width: var(--wk-knob-size);
    height: var(--wk-knob-size);
    border-radius: 50%;
    background: var(--wk-knob-off);
    transition: left 0.15s;
  }
  .tg.on {
    background: var(--wk-accent);
  }
  .tg.on i {
    left: calc(var(--wk-toggle-w) - var(--wk-knob-size) - var(--wk-knob-gap));
    background: var(--wk-knob);
  }
  .tg:disabled {
    opacity: 0.5;
  }

  /* ----- buttons ----- */
  .btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: var(--wk-s2);
    min-height: var(--wk-touch);
    padding: 0 var(--wk-s4);
    border-radius: var(--wk-radius-s);
    background: var(--wk-accent);
    color: var(--wk-accent-text);
    font-size: var(--wk-fs-body);
    font-weight: 600;
    text-decoration: none;
  }
  .btn.ghost {
    background: var(--wk-surface-2);
    color: var(--wk-text);
  }
  .btn.small {
    min-height: var(--wk-touch);
    padding: 0 var(--wk-s3);
    margin: var(--wk-s2) 0;
  }
  .danger-btn {
    background: var(--wk-danger);
    color: var(--wk-accent-text);
  }
  .danger-text {
    color: var(--wk-danger);
  }
  .ib {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex: none;
    width: var(--wk-touch);
    height: var(--wk-touch);
    border-radius: 50%;
    color: var(--wk-text-2);
  }
  .ib:hover:not(:disabled) {
    background: var(--wk-hover);
  }
  .ib:disabled {
    opacity: 0.35;
  }
  .actions {
    display: flex;
    flex-wrap: wrap;
    gap: var(--wk-s2);
    margin-top: var(--wk-s4);
  }
  .addrow {
    display: flex;
    flex-wrap: wrap;
    gap: var(--wk-s2);
    align-items: center;
    width: 100%;
    min-height: var(--wk-touch);
    margin-top: var(--wk-s3);
    padding: var(--wk-s3) var(--wk-s4);
    border-radius: var(--wk-radius);
    background: var(--wk-surface);
    box-shadow: var(--wk-shadow);
    color: var(--wk-accent);
    font-size: var(--wk-fs-name);
    font-weight: 600;
  }
  .addrow .s {
    margin: 0 0 0 auto;
    font-weight: 400;
    font-size: var(--wk-fs-xs);
  }

  /* ----- forms ----- */
  .form .f {
    padding: var(--wk-s3) var(--wk-s4);
    border-bottom: var(--wk-hair) solid var(--wk-divider);
  }
  .form .f:last-child {
    border-bottom: none;
  }
  .f.row0 {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: var(--wk-s3);
  }
  .f.row0.tight {
    padding: var(--wk-s2) 0 0;
    border: none;
  }
  .lbl,
  .f > label {
    display: block;
    font-size: var(--wk-fs-xs);
    color: var(--wk-text-2);
    margin: var(--wk-s1) 0 var(--wk-s2);
    text-transform: uppercase;
    letter-spacing: var(--wk-caps);
  }
  .f.row0 > .lbl {
    margin: 0;
  }
  .in {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--wk-s2);
    width: 100%;
    min-height: var(--wk-touch);
    padding: 0 var(--wk-s3);
    border: var(--wk-hair) solid transparent;
    border-radius: var(--wk-radius-s);
    background: var(--wk-surface-2);
    font-size: var(--wk-fs-name);
  }
  input.in:focus {
    outline: none;
    border-color: var(--wk-accent);
  }
  .in .ic {
    width: var(--wk-icon-s);
    height: var(--wk-icon-s);
    color: var(--wk-text-2);
  }
  .selwrap {
    position: relative;
    min-width: var(--wk-input-min);
  }
  .selwrap select {
    appearance: none;
    width: 100%;
    min-height: var(--wk-touch);
    padding: 0 calc(var(--wk-s3) + var(--wk-icon-s) + var(--wk-s2)) 0 var(--wk-s3);
    border: var(--wk-hair) solid transparent;
    border-radius: var(--wk-radius-s);
    background: var(--wk-surface-2);
    font-size: var(--wk-fs-name);
    cursor: pointer;
  }
  .selwrap select:focus-visible {
    outline: var(--wk-line) solid var(--wk-accent);
  }
  .selwrap .ic {
    position: absolute;
    right: var(--wk-s3);
    top: 50%;
    width: var(--wk-icon-s);
    height: var(--wk-icon-s);
    transform: translateY(-50%);
    pointer-events: none;
    color: var(--wk-text-2);
  }
  .f .selwrap + .s,
  .f .in + .s {
    margin-top: var(--wk-s2);
  }
  .chips {
    display: flex;
    flex-wrap: wrap;
    gap: var(--wk-s2);
  }
  .chips.pad-l {
    padding: 0 var(--wk-s2) var(--wk-s2) calc(var(--wk-av-big) + var(--wk-s4));
  }
  .rep {
    display: inline-flex;
    align-items: center;
    gap: var(--wk-s1);
    min-height: var(--wk-chip-h);
    padding: 0 var(--wk-s3);
    border-radius: var(--wk-pill);
    background: var(--wk-surface-2);
    color: var(--wk-text);
    font-size: var(--wk-fs-2);
  }
  button.rep::after {
    content: "";
    position: absolute;
    inset: calc((var(--wk-touch) - var(--wk-chip-h)) / -2) 0;
  }
  .rep.on {
    background: var(--wk-accent);
    color: var(--wk-accent-text);
    font-weight: 500;
  }
  .rep .x {
    display: inline-flex;
    margin-right: calc(var(--wk-s2) * -1);
    width: var(--wk-chip-h);
    height: var(--wk-chip-h);
    align-items: center;
    justify-content: center;
    color: var(--wk-text-2);
  }
  .rep .x .ic {
    width: var(--wk-icon-s);
    height: var(--wk-icon-s);
  }
  .days {
    display: flex;
    justify-content: space-between;
    margin-top: var(--wk-s2);
  }
  .day {
    display: flex;
    align-items: center;
    justify-content: center;
    width: var(--wk-touch);
    height: var(--wk-touch);
  }
  .day span {
    display: flex;
    align-items: center;
    justify-content: center;
    width: var(--wk-day);
    height: var(--wk-day);
    border-radius: 50%;
    background: var(--wk-surface-2);
    color: var(--wk-text-2);
    font-size: var(--wk-fs-2);
    font-weight: 500;
  }
  .day.on span {
    background: var(--wk-accent);
    color: var(--wk-accent-text);
    font-weight: 600;
  }
  .segpick {
    display: flex;
    gap: var(--wk-line);
    padding: var(--wk-knob-gap);
    border-radius: var(--wk-radius-s);
    background: var(--wk-surface-2);
  }
  .segpick button {
    flex: 1;
    min-height: calc(var(--wk-touch) - var(--wk-s1));
    padding: var(--wk-s1) var(--wk-s2);
    border-radius: var(--wk-radius-s);
    text-align: center;
    font-size: var(--wk-fs-2);
    color: var(--wk-text-2);
    font-weight: 500;
  }
  .segpick button.on {
    background: var(--wk-accent);
    color: var(--wk-accent-text);
    font-weight: 600;
  }
  .segpick button:disabled:not(.on) {
    opacity: 0.5;
  }
  .f .segpick + .s {
    margin-top: var(--wk-s2);
  }
  .stepper {
    display: flex;
    align-items: center;
    gap: var(--wk-s1);
    flex: none;
  }
  .stepper .ib {
    background: var(--wk-surface-2);
    color: var(--wk-text);
  }
  .sv {
    min-width: var(--wk-touch);
    text-align: center;
    font-size: var(--wk-fs-name);
  }
  .sv small {
    margin-left: var(--wk-line);
    font-size: var(--wk-fs-xs);
    color: var(--wk-text-2);
    font-weight: 400;
  }
  .grid2 {
    display: grid;
    grid-template-columns: 1fr auto;
    align-items: center;
    gap: var(--wk-s2) var(--wk-s3);
  }
  .slider {
    appearance: none;
    display: block;
    width: 100%;
    height: var(--wk-touch);
    margin: 0;
    background: transparent;
    cursor: pointer;
  }
  .slider::-webkit-slider-runnable-track {
    height: var(--wk-slider-h);
    border-radius: var(--wk-pill);
    background: linear-gradient(to right, var(--wk-accent) var(--val), var(--wk-off) var(--val));
  }
  .slider::-moz-range-track {
    height: var(--wk-slider-h);
    border-radius: var(--wk-pill);
    background: linear-gradient(to right, var(--wk-accent) var(--val), var(--wk-off) var(--val));
  }
  .slider::-webkit-slider-thumb {
    appearance: none;
    width: var(--wk-slider-knob);
    height: var(--wk-slider-knob);
    margin-top: calc((var(--wk-slider-h) - var(--wk-slider-knob)) / 2);
    border-radius: 50%;
    background: var(--wk-knob);
    box-shadow: var(--wk-elevation);
  }
  .slider::-moz-range-thumb {
    width: var(--wk-slider-knob);
    height: var(--wk-slider-knob);
    border: none;
    border-radius: 50%;
    background: var(--wk-knob);
    box-shadow: var(--wk-elevation);
  }

  /* ----- prayer offset, device expansion ----- */
  .exp {
    padding: var(--wk-s1) var(--wk-s4) var(--wk-s4) calc(var(--wk-icon-box) + var(--wk-s4) + var(--wk-s3));
    border-bottom: var(--wk-hair) solid var(--wk-divider);
  }
  .exp.inline {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: var(--wk-s3);
    padding-left: var(--wk-s4);
  }
  .exp .lbl {
    margin-top: var(--wk-s3);
  }
  .exp-btns {
    display: flex;
    flex-wrap: wrap;
    gap: var(--wk-s2);
    margin-top: var(--wk-s3);
  }
  .f.exp-btns {
    margin: 0;
  }
  .dk {
    display: flex;
    align-items: center;
    justify-content: center;
    flex: none;
    width: var(--wk-icon-box);
    height: var(--wk-icon-box);
    border-radius: var(--wk-radius);
    background: var(--wk-surface-2);
    color: var(--wk-accent);
  }
  .row.off .dk {
    color: var(--wk-text-2);
  }
  .picklist .row {
    padding-left: 0;
    padding-right: 0;
  }
  .devlist {
    list-style: none;
    margin: var(--wk-s2) 0;
  }
  .devlist li {
    display: flex;
    justify-content: space-between;
    padding: var(--wk-s1) 0;
    font-size: var(--wk-fs-body);
  }

  /* ----- sounds ----- */
  .up {
    display: flex;
    gap: var(--wk-s3);
    align-items: center;
    margin-top: var(--wk-s4);
    padding: var(--wk-s4);
    border: var(--wk-line) dashed var(--wk-off);
    border-radius: var(--wk-radius);
    cursor: pointer;
  }
  .up.drag,
  .up:focus-within {
    border-color: var(--wk-accent);
  }
  .up > .ic {
    color: var(--wk-accent);
  }
  .up b {
    font-size: var(--wk-fs-name);
    font-weight: 500;
  }
  .pl {
    display: flex;
    align-items: center;
    justify-content: center;
    flex: none;
    width: var(--wk-play);
    height: var(--wk-play);
    border-radius: 50%;
    background: var(--wk-accent);
    color: var(--wk-accent-text);
  }
  .pl::after {
    content: "";
    position: absolute;
    inset: calc((var(--wk-touch) - var(--wk-play)) / -2);
  }
  .pl .ic {
    width: var(--wk-icon-s);
    height: var(--wk-icon-s);
  }
  .snd {
    align-items: flex-start;
  }
  .snd > .pl,
  .snd > .ib {
    margin-top: calc(var(--wk-s1) * -1);
  }
  .snd .rl {
    padding-top: var(--wk-s1);
  }
  .item {
    border-bottom: var(--wk-hair) solid var(--wk-divider);
  }
  .item:last-child {
    border-bottom: none;
  }
  .item .row {
    border-bottom: none;
  }
  .help {
    margin: 0 var(--wk-s4) var(--wk-s3) var(--wk-help-indent);
    padding: var(--wk-s3);
    border-radius: var(--wk-radius-s);
    background: var(--wk-surface-2);
    font-size: var(--wk-fs-2);
  }
  .help b {
    display: block;
    font-weight: 600;
  }
  .help ol,
  .helptext ol {
    margin: var(--wk-s2) 0 var(--wk-s2) var(--wk-s4);
  }
  .help li {
    margin: var(--wk-s1) 0;
  }
  .help p {
    color: var(--wk-text-2);
    margin-top: var(--wk-s1);
  }
  .help p.warn {
    color: var(--wk-danger);
  }
  .helptext {
    margin-top: var(--wk-s3);
  }
  .addline {
    display: flex;
    gap: var(--wk-s2);
    margin-top: var(--wk-s3);
  }

  /* ----- look of the view ----- */
  .sws {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: var(--wk-s2);
  }
  .sw {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: var(--wk-s1);
    padding: var(--wk-s1) 0;
    font-size: var(--wk-fs-xs);
    color: var(--wk-text-2);
  }
  .sw i {
    width: var(--wk-swatch);
    height: var(--wk-swatch);
    border-radius: 50%;
    border: var(--wk-ring-outline) solid transparent;
    background-clip: padding-box;
  }
  .sw.on i {
    border-color: var(--wk-text);
    box-shadow: inset 0 0 0 var(--wk-line) var(--wk-surface);
  }
  .sw b {
    font-weight: 500;
  }
  .sw.on b {
    color: var(--wk-text);
  }
  .custom {
    margin-top: var(--wk-s3);
  }
  .custom.on {
    border-color: var(--wk-text);
  }
  .custom label {
    font-size: var(--wk-fs-name);
  }
  .hex {
    width: calc(var(--wk-input-min) - var(--wk-s5));
    border: 0;
    background: transparent;
    color: var(--wk-text-2);
    font-size: var(--wk-fs-2);
    text-align: right;
  }
  .colorpick {
    width: var(--wk-av);
    height: var(--wk-av);
    padding: 0;
    border: 0;
    background: transparent;
    cursor: pointer;
  }

  /* ----- sheets, snackbar ----- */
  .scrim {
    position: fixed;
    inset: 0;
    z-index: var(--wk-z-sheet);
    background: var(--wk-scrim);
  }
  .sheet {
    position: fixed;
    left: 0;
    right: 0;
    bottom: 0;
    z-index: var(--wk-z-sheet);
    max-width: var(--wk-form-max);
    max-height: var(--wk-sheet-max-h);
    margin: 0 auto;
    overflow-y: auto;
    padding: var(--wk-s2) var(--wk-s4) var(--wk-s5);
    border-radius: var(--wk-radius-l) var(--wk-radius-l) 0 0;
    background: var(--wk-surface);
    box-shadow: var(--wk-elevation);
  }
  .grab {
    width: var(--wk-grab-w);
    height: var(--wk-grab-h);
    margin: 0 auto var(--wk-s1);
    border-radius: var(--wk-pill);
    background: var(--wk-off);
  }
  .sh-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }
  .sh-t {
    font-size: var(--wk-fs-sheet);
    font-weight: 600;
  }
  .sheet .segpick {
    margin-bottom: var(--wk-s2);
  }
  .prow2 {
    display: flex;
    align-items: center;
    gap: var(--wk-s3);
    width: 100%;
    padding: var(--wk-s2) var(--wk-s2);
    border-radius: var(--wk-radius);
  }
  .prow2.sel {
    background: var(--wk-surface-2);
  }
  .dot {
    width: var(--wk-s3);
    height: var(--wk-s3);
    border-radius: 50%;
    background: var(--wk-accent);
  }
  .snack {
    position: fixed;
    left: var(--wk-s4);
    right: var(--wk-s4);
    bottom: var(--wk-s4);
    z-index: var(--wk-z-snack);
    max-width: var(--wk-snack-max);
    margin: 0 auto;
    display: flex;
    align-items: center;
    gap: var(--wk-s3);
    padding: var(--wk-s1) var(--wk-s2) var(--wk-s1) var(--wk-s4);
    min-height: var(--wk-touch);
    border-radius: var(--wk-radius-s);
    background: var(--wk-text);
    color: var(--wk-surface);
    box-shadow: var(--wk-elevation);
  }
  .snack span {
    flex: 1;
  }
  .snack .lnk {
    padding: 0 var(--wk-s3);
    color: var(--wk-accent);
    font-size: var(--wk-fs-body);
    font-weight: 600;
  }

  /* ----- alarm editor ----- */
  .editor {
    padding-top: 0;
  }
  .ebar {
    display: flex;
    justify-content: space-between;
    align-items: center;
    max-width: var(--wk-form-max);
    margin: 0 auto;
    padding: var(--wk-s1) 0;
  }
  .ebar h2 {
    font-size: var(--wk-fs-name);
    font-weight: 600;
  }
  .tboxes {
    display: flex;
    justify-content: center;
    align-items: center;
    gap: var(--wk-s3);
    margin-top: var(--wk-s3);
    user-select: none;
  }
  .tbox {
    display: flex;
    align-items: center;
    justify-content: center;
    width: var(--wk-box-w);
    height: var(--wk-box-h);
    border-radius: var(--wk-radius-s);
    background: var(--wk-surface-2);
    font-size: var(--wk-fs-box);
    line-height: 1;
    touch-action: none;
    cursor: ns-resize;
  }
  .tsep {
    font-size: var(--wk-fs-box);
    line-height: 1;
    color: var(--wk-text-2);
  }
  .s.c,
  .hint.c {
    text-align: center;
  }
  .danger {
    display: flex;
    justify-content: center;
    align-items: center;
    gap: var(--wk-s2);
    width: 100%;
    min-height: var(--wk-touch);
    margin-top: var(--wk-s3);
    color: var(--wk-danger);
    font-size: var(--wk-fs-name);
    font-weight: 500;
  }
  .danger .ic {
    width: var(--wk-icon-s);
    height: var(--wk-icon-s);
  }

  /* ----- ringing ----- */
  .ring {
    position: fixed;
    inset: 0;
    z-index: var(--wk-z-ring);
    display: flex;
    flex-direction: column;
    align-items: center;
    padding: var(--wk-s7) var(--wk-s5) var(--wk-s5);
    background: var(--wk-ring-bg);
    color: var(--wk-ring-text);
    overflow: auto;
  }
  .ring.in-panel {
    position: relative;
    inset: auto;
    min-height: 100%;
  }
  .r-top {
    display: flex;
    gap: var(--wk-s2);
    align-items: center;
    font-size: var(--wk-fs-ring-top);
    font-weight: 500;
  }
  .r-time {
    font-size: var(--wk-fs-ring);
    line-height: 1;
    margin-top: var(--wk-s6);
  }
  .r-sub {
    font-size: var(--wk-fs-name);
    margin-top: var(--wk-s3);
    text-align: center;
  }
  .r-btns {
    display: flex;
    flex-direction: column;
    gap: var(--wk-s4);
    width: 100%;
    max-width: var(--wk-form-max);
    margin-top: auto;
    padding-top: var(--wk-s5);
  }
  .r-snz,
  .r-stop {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    border-radius: var(--wk-radius);
    font-size: var(--wk-fs-ring-btn);
    font-weight: 600;
    text-align: center;
  }
  .r-snz {
    height: var(--wk-h-snooze);
    background: var(--wk-snooze-bg);
    color: var(--wk-snooze-text);
  }
  .r-snz small {
    font-size: var(--wk-fs-name);
    font-weight: 500;
  }
  .r-snz:disabled {
    opacity: 0.75;
  }
  .r-stop {
    height: var(--wk-h-stop);
    background: var(--wk-stop-bg);
    border: var(--wk-line) solid var(--wk-stop-border);
    color: var(--wk-ring-text);
  }
  .r-stop.big {
    height: var(--wk-h-snooze);
    background: var(--wk-snooze-bg);
    color: var(--wk-snooze-text);
  }
  .r-foot {
    font-size: var(--wk-fs-xs);
    margin-top: var(--wk-s4);
    text-align: center;
  }
  .ring :focus-visible {
    outline-color: var(--wk-ring-text);
  }
  .ring.wide {
    display: grid;
    container-type: inline-size;
    grid-template-columns: minmax(0, 1fr) min(var(--wk-ring-btns-bed), var(--wk-ring-btns-share));
    grid-template-rows: auto 1fr auto auto;
    column-gap: var(--wk-s6);
    align-items: center;
    padding: var(--wk-s5) var(--wk-s6);
  }
  .ring.wide .r-top,
  .ring.wide .r-time,
  .ring.wide .r-sub,
  .ring.wide .r-foot {
    grid-column: 1;
    margin: 0;
    text-align: left;
  }
  .ring.wide .r-time {
    font-size: min(var(--wk-fs-ring-bed), var(--wk-ring-time-fit));
  }
  .ring.wide .r-foot {
    margin-top: var(--wk-s2);
  }
  .ring.wide .r-btns {
    grid-column: 2;
    grid-row: 1 / 5;
    margin: 0;
    padding: 0;
    justify-content: center;
  }
  .ring.wide .r-snz,
  .ring.wide .r-stop.big {
    height: var(--wk-h-snooze-bed);
  }
  .ring.wide .r-stop {
    height: var(--wk-h-stop-bed);
  }

  /* ----- bedside ----- */
  .bed {
    display: flex;
    gap: var(--wk-s5);
    height: 100%;
    padding: var(--wk-s5);
    background: var(--wk-bg);
  }
  :host(:not([panel])) .bed {
    height: auto;
    min-height: calc(var(--wk-fs-clock-bed) * 2.6);
    border-radius: var(--wk-radius);
  }
  .bl {
    display: flex;
    flex-direction: column;
    flex: none;
    container-type: inline-size;
    width: min(var(--wk-bed-left), var(--wk-bed-left-share));
    padding: var(--wk-s4);
    border-radius: var(--wk-radius);
    background: var(--wk-surface);
    box-shadow: var(--wk-shadow);
  }
  .prow {
    display: flex;
    align-items: center;
    gap: var(--wk-s2);
    flex-wrap: wrap;
  }
  .pc {
    display: flex;
    align-items: center;
    gap: var(--wk-s2);
    min-height: var(--wk-touch);
    padding: var(--wk-s1) var(--wk-s3) var(--wk-s1) var(--wk-s1);
    border-radius: var(--wk-pill);
    font-size: var(--wk-fs-body);
  }
  .pc b {
    font-weight: 500;
  }
  .pc.sel {
    background: var(--wk-accent);
    color: var(--wk-accent-text);
  }
  .pc.sel .av {
    background: color-mix(in srgb, var(--wk-accent-text) 35%, transparent);
    color: inherit;
  }
  .b-clock {
    font-size: min(var(--wk-fs-clock-bed), var(--wk-clock-fit));
    line-height: 1;
    margin-top: var(--wk-s5);
  }
  .b-next {
    margin-top: var(--wk-s3);
    font-size: var(--wk-fs-big);
    color: var(--wk-accent);
  }
  .b-acts {
    display: flex;
    gap: var(--wk-s2);
    margin-top: auto;
    padding-top: var(--wk-s3);
  }
  .br {
    flex: 1;
    min-width: 0;
    overflow-y: auto;
  }

  /* ----- wide (panel on a large screen) ----- */
  :host([layout="wide"]) .app {
    padding-left: var(--wk-s5);
    padding-right: var(--wk-s5);
  }
  :host([layout="wide"]) .appbar,
  :host([layout="wide"]) .tabs {
    margin-left: calc(var(--wk-s5) * -1);
    margin-right: calc(var(--wk-s5) * -1);
    padding-left: var(--wk-s5);
    padding-right: var(--wk-s5);
  }
  :host([layout="wide"]) .tabs {
    justify-content: center;
  }
  :host([layout="wide"]) .tab {
    flex: 0 1 var(--wk-input-min);
  }

  /* ----- v0.3 pieces (P3.S6) ----- */
  .f.row0 > .pn {
    white-space: nowrap;
  }
  .actions + .card {
    margin-top: var(--wk-s3);
  }
  .al .t {
    font-size: var(--wk-fs-row);
  }
  .al .t.ev,
  .t.ev {
    font-size: var(--wk-fs-big);
  }
  .t small {
    font-size: var(--wk-fs-xs);
    color: var(--wk-text-2);
    font-weight: 400;
  }
  .nm {
    font-weight: 500;
    color: var(--wk-text);
  }
  .tag {
    display: inline-flex;
    align-items: center;
    flex: none;
    padding: 0 var(--wk-s2);
    min-height: calc(var(--wk-chip-h) * 0.66);
    border-radius: var(--wk-pill);
    background: var(--wk-surface-2);
    color: var(--wk-text-2);
    font-size: var(--wk-fs-xs);
    font-weight: 500;
    margin-left: var(--wk-s1);
  }
  .lnk.inl {
    display: inline;
    min-height: 0;
    padding: 0;
    font-size: inherit;
  }
  .lnk.small-lnk {
    min-height: var(--wk-touch);
    font-size: var(--wk-fs-2);
    justify-content: flex-start;
  }
  .ib.acc {
    color: var(--wk-accent);
  }
  .pad-v {
    padding: var(--wk-s2) 0;
  }
  .conds {
    display: flex;
    flex-direction: column;
    gap: var(--wk-s1);
  }
  .conds .segpick {
    margin-bottom: var(--wk-s1);
  }
  .conds.greyed .crow {
    opacity: 0.6;
  }
  .crow {
    display: flex;
    align-items: center;
    gap: var(--wk-s1);
    border-bottom: var(--wk-hair) solid var(--wk-divider);
  }
  .crow-b {
    display: flex;
    align-items: center;
    gap: var(--wk-s3);
    flex: 1;
    min-width: 0;
    min-height: var(--wk-touch);
    padding: var(--wk-s1) 0;
  }
  .crow-b .pn {
    flex: 1;
    min-width: 0;
  }
  .conds > .lnk {
    align-self: flex-start;
  }
  .s.now {
    margin-top: var(--wk-s2);
  }
  .offrow {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--wk-s2);
    margin: var(--wk-s2) 0;
  }
  .offrow .segpick {
    flex: 1;
    min-width: var(--wk-input-min);
  }
  .devpick {
    flex-wrap: wrap;
  }
  .devpick .selwrap {
    flex: 0 1 auto;
    min-width: 0;
    max-width: 55%;
  }
  .chk {
    display: flex;
    align-items: center;
    gap: var(--wk-s3);
    min-height: var(--wk-touch);
    flex: 1;
    min-width: 0;
  }
  .devpick.off .pn {
    color: var(--wk-text-2);
  }
  .arow {
    gap: var(--wk-s3);
  }
  .exp.wrap {
    flex-wrap: wrap;
  }
  .in.short {
    width: var(--wk-input-min);
    flex: none;
  }
  .formsheet {
    padding-top: var(--wk-s2);
  }
  .ebar.sh {
    padding-top: 0;
  }
  .form-sheet {
    display: flex;
    flex-direction: column;
    gap: var(--wk-s2);
    padding-bottom: var(--wk-s3);
  }
  .form-sheet > .lbl,
  .form-sheet .f > .lbl {
    margin-top: var(--wk-s2);
  }
  .form-sheet .f:not(.row0) {
    display: flex;
    flex-direction: column;
    gap: var(--wk-s1);
  }
  .helpsheet p {
    margin: 0 0 var(--wk-s3);
    line-height: 1.45;
  }
  .btn.wide {
    width: 100%;
    justify-content: center;
  }
  .br {
    display: flex;
    flex-direction: column;
  }
  .br .tabs {
    margin: 0 0 var(--wk-s2);
    border-radius: var(--wk-radius) var(--wk-radius) 0 0;
  }
  .br-body {
    flex: 1;
    min-height: 0;
    overflow-y: auto;
  }
  .trow .ic:last-child {
    color: var(--wk-text-2);
  }
`;var ts=[["--wk-bg","--primary-background-color","#f4f5f7","#111111"],["--wk-surface","--card-background-color","#ffffff","#1c1c1c"],["--wk-surface-2","--secondary-background-color","#eef1f4","#2a2a2a"],["--wk-text","--primary-text-color","#141414","#e1e1e1"],["--wk-text-2","--secondary-text-color","#646a73","#9b9b9b"],["--wk-off","--disabled-color","#c7ccd3","#4a4a4a"],["--wk-divider","--divider-color","#e3e6ea","#2c2c2c"],["--wk-danger","--error-color","#db4437","#ef5350"],["--wk-radius","--ha-card-border-radius","12px","12px"],["--wk-shadow","--ha-card-box-shadow","0 1px 2px rgba(0,0,0,.08), 0 0 0 1px #e3e6ea","0 0 0 1px #2c2c2c"],["--wk-knob-off",null,"#ffffff","#e1e1e1"],["--wk-scrim",null,"rgba(0,0,0,.45)","rgba(0,0,0,.6)"],["--wk-elevation",null,"0 4px 18px rgba(0,0,0,.18)","0 4px 18px rgba(0,0,0,.6)"]],Ye="#03a9f4",Se="#ffffff",Ze="#000000";function _e(e,t){return ts.map(([n,s,i,a])=>{let o=e==="light"?i:a;return`${n}: ${t&&s?`var(${s}, ${o})`:o};`}).join(`
`)}var ns=`
  --wk-accent: var(--wk-chosen-accent, var(--primary-color, ${Ye}));
  --wk-accent-text: var(--wk-chosen-accent-text, var(--text-primary-color, ${Se}));
  --wk-ring-bg: var(--wk-accent);
  --wk-ring-text: var(--wk-accent-text);
  --wk-snooze-bg: var(--wk-accent-text);
  --wk-snooze-text: var(--wk-chosen-snooze-text, color-mix(in srgb, var(--wk-accent) 72%, ${Ze}));
  --wk-stop-bg: color-mix(in srgb, var(--wk-accent-text) 14%, transparent);
  --wk-stop-border: color-mix(in srgb, var(--wk-accent-text) 30%, transparent);
  --wk-knob: ${Se};
  --wk-hover: color-mix(in srgb, var(--wk-text) 6%, transparent);
  --wk-num-weight: 500;
  --wk-font-auto: var(--ha-font-family-body, Roboto, "Noto Sans", sans-serif);
  --wk-font-fixed: Roboto, "Noto Sans", sans-serif;

  --wk-fs-alarm: 40px;
  --wk-fs-prayer: 28px;
  --wk-fs-next: 40px;
  --wk-fs-ring: 118px;
  --wk-fs-ring-bed: 190px;
  --wk-fs-clock-bed: 150px;
  --wk-fs-ring-btn: 26px;
  --wk-fs-ring-top: 17px;
  --wk-fs-title: 20px;
  --wk-fs-sheet: 18px;
  --wk-fs-big: 18px;
  --wk-fs-name: 15px;
  --wk-fs-body: 14px;
  --wk-fs-2: 13px;
  --wk-fs-xs: 12px;

  --wk-h-snooze: 150px;
  --wk-h-snooze-bed: 250px;
  --wk-h-stop: 76px;
  --wk-h-stop-bed: 110px;
  --wk-ring-btns-bed: 340px;
  --wk-toggle-w: 46px;
  --wk-toggle-h: 28px;
  --wk-knob-size: 22px;
  --wk-knob-gap: 3px;
  --wk-tab-h: 44px;
  --wk-touch: 44px;
  --wk-chip-h: 32px;
  --wk-day: 36px;
  --wk-av: 30px;
  --wk-av-big: 44px;
  --wk-icon-box: 40px;
  --wk-play: 36px;
  --wk-swatch: 40px;
  --wk-slider-h: 6px;
  --wk-slider-knob: 22px;
  --wk-grab-w: 40px;
  --wk-grab-h: 5px;
  --wk-icon: 20px;
  --wk-icon-s: 16px;

  --wk-s1: 4px;
  --wk-s2: 8px;
  --wk-s3: 12px;
  --wk-s4: 16px;
  --wk-s5: 24px;
  --wk-s6: 32px;
  --wk-s7: 48px;
  --wk-hair: 1px;
  --wk-line: 2px;
  --wk-ring-outline: 3px;
  --wk-radius-s: 10px;
  --wk-radius-l: 22px;
  --wk-pill: 999px;
  --wk-content-max: 760px;
  --wk-form-max: 560px;
  --wk-bed-left: 430px;
  --wk-help-indent: 64px;
  --wk-snack-max: 480px;
  --wk-input-min: 120px;
  --wk-sheet-max-h: 85vh;
  /* Home Assistant pads a custom panel by the safe-area insets (ha-panel-custom, HA 2026.10): the
     panel plus that padding must be exactly the screen, or the page scrolls under the iPhone status
     bar (found in WebKit at 390 x 844, P3.S6). */
  --wk-full-h: calc(100dvh - var(--safe-area-inset-top, 0px) - var(--safe-area-inset-bottom, 0px));
  --wk-fs-row: 28px;
  --wk-fs-box: 64px;
  --wk-fs-tab: 13px;
  --wk-fs-tab-tight: 12px;
  --wk-box-w: 96px;
  --wk-box-h: 84px;
  --wk-pick-max-h: 264px;
  /* Bedside on a narrower screen (a panel beside the sidebar): columns and numbers shrink. */
  --wk-ring-btns-share: 38%;
  --wk-ring-time-fit: calc((66cqw - 96px) / 2.6);
  --wk-bed-left-share: 56%;
  --wk-clock-fit: 38cqw;
  --wk-caps: 0.04em;
  --wk-caps-wide: 0.06em;
  --wk-z-sheet: 10;
  --wk-z-ring: 20;
  --wk-z-snack: 30;
  --wk-ring-z-fixed: 9;
`,Tt=H`
  :host {
    ${D(ns)}
    ${D(_e("light",!0))}
    --wk-font: var(--wk-font-auto);
  }
  :host([scheme="dark"]) {
    ${D(_e("dark",!0))}
  }
  :host([fixed][scheme="light"]) {
    ${D(_e("light",!1))}
    --wk-font: var(--wk-font-fixed);
  }
  :host([fixed][scheme="dark"]) {
    ${D(_e("dark",!1))}
    --wk-font: var(--wk-font-fixed);
  }
`,Te=[{label:"Theme",accent:"theme",color:`var(--primary-color, ${Ye})`},{label:"Orange",accent:"#ff9f0a",color:"#ff9f0a"},{label:"Green",accent:"#34c759",color:"#34c759"},{label:"Teal",accent:"#30b0c7",color:"#30b0c7"},{label:"Purple",accent:"#af52de",color:"#af52de"},{label:"Pink",accent:"#ff375f",color:"#ff375f"},{label:"Red",accent:"#ff453a",color:"#ff453a"},{label:"Amber",accent:"#ffcc00",color:"#ffcc00"}],ue=/^#[0-9a-fA-F]{6}$/;function ss(e){let t=n=>{let s=parseInt(e.slice(n,n+2),16)/255;return s<=.03928?s/12.92:((s+.055)/1.055)**2.4};return .2126*t(1)+.7152*t(3)+.0722*t(5)}function is(e){let t=ss(e);return 1.05/(t+.05)>=(t+.05)/.05?Se:Ze}function Et(e){let t=e.accent;if(!ue.test(t))return"";let n=is(t),s=n===Se?`color-mix(in srgb, ${t} 72%, ${Ze})`:t;return`--wk-chosen-accent: ${t}; --wk-chosen-accent-text: ${n}; --wk-chosen-snooze-text: ${s};`}var Ct=Ye;var as={check:g`<path d="M5 12l5 5 9-10"/>`,search:g`<circle cx="11" cy="11" r="6"/><path d="M20 20l-4.5-4.5"/>`,bolt:g`<path d="M13 3L5 14h6l-1 7 8-11h-6z"/>`,clock:g`<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>`,help:g`<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 015 .5c0 1.5-2.5 2-2.5 3.5M12 17h.01"/>`,copy:g`<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M4 16V5a1 1 0 011-1h11"/>`,blinds:g`<path d="M4 4h16M5 4v16M19 4v16M5 9h14M5 14h14"/>`,snow:g`<path d="M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9M9 4l3 2 3-2M9 20l3-2 3 2"/>`,power:g`<path d="M12 3v9M6.3 6.3a8 8 0 1011.4 0"/>`,box:g`<rect x="5" y="5" width="14" height="14" rx="3"/>`,pin:g`<path d="M12 21s-7-6.2-7-11a7 7 0 0114 0c0 4.8-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>`,bed:g`<path d="M3 18V7M3 14h18v4M21 14v-2a3 3 0 00-3-3h-7v5M7 11.5h.01"/>`,gauge:g`<path d="M4 16a8 8 0 1116 0M12 16l4-5"/>`,button:g`<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/>`,plus:g`<path d="M12 5v14M5 12h14"/>`,play:g`<path d="M8 5l11 7-11 7z" fill="currentColor" stroke="none"/>`,pause:g`<path d="M8 5v14M16 5v14"/>`,chev:g`<path d="M9 6l6 6-6 6"/>`,down:g`<path d="M6 9l6 6 6-6"/>`,up:g`<path d="M6 15l6-6 6 6"/>`,trash:g`<path d="M4 7h16M10 11v6M14 11v6M6 7l1 12h10l1-12M9 7V4h6v3"/>`,edit:g`<path d="M4 20h4L19 9l-4-4L4 16z"/>`,upload:g`<path d="M12 16V4M6 10l6-6 6 6M4 20h16"/>`,phone:g`<rect x="7" y="3" width="10" height="18" rx="2"/><path d="M11 18h2"/>`,bell:g`<path d="M6 16V11a6 6 0 0112 0v5l2 2H4zM10 21h4"/>`,sun:g`<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4 12H2M22 12h-2M5 5l1.5 1.5M17.5 17.5L19 19M5 19l1.5-1.5M17.5 6.5L19 5"/>`,speaker:g`<rect x="6" y="3" width="12" height="18" rx="2"/><circle cx="12" cy="14" r="3"/><path d="M12 7h.01"/>`,music:g`<path d="M9 18V6l10-2v12"/><circle cx="7" cy="18" r="2"/><circle cx="17" cy="16" r="2"/>`,alarm:g`<circle cx="12" cy="13" r="7"/><path d="M12 9v4l2 2M5 4L2 7M19 4l3 3"/>`,siren:g`<path d="M7 18v-6a5 5 0 0110 0v6M5 18h14v3H5zM12 3v2M4.5 6.5L6 8M19.5 6.5L18 8"/>`,script:g`<path d="M8 7l-5 5 5 5M16 7l5 5-5 5M14 4l-4 16"/>`,voice:g`<path d="M4 10v4M8 7v10M12 4v16M16 7v10M20 10v4"/>`,person:g`<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0116 0"/>`,cog:g`<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 00.3 1.8l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.7 1.7 0 00-1.8-.3 1.7 1.7 0 00-1 1.5V21a2 2 0 11-4 0v-.1a1.7 1.7 0 00-1.1-1.5 1.7 1.7 0 00-1.8.3l-.1.1a2 2 0 11-2.8-2.8l.1-.1a1.7 1.7 0 00.3-1.8 1.7 1.7 0 00-1.5-1H3a2 2 0 110-4h.1a1.7 1.7 0 001.5-1.1 1.7 1.7 0 00-.3-1.8l-.1-.1a2 2 0 112.8-2.8l.1.1a1.7 1.7 0 001.8.3H9a1.7 1.7 0 001-1.5V3a2 2 0 114 0v.1a1.7 1.7 0 001 1.5 1.7 1.7 0 001.8-.3l.1-.1a2 2 0 112.8 2.8l-.1.1a1.7 1.7 0 00-.3 1.8V9a1.7 1.7 0 001.5 1H21a2 2 0 110 4h-.1a1.7 1.7 0 00-1.5 1z"/>`,info:g`<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>`,download:g`<path d="M12 4v12M6 10l6 6 6-6M4 20h16"/>`,close:g`<path d="M6 6l12 12M18 6L6 18"/>`,minus:g`<path d="M5 12h14"/>`,restore:g`<path d="M4 12a8 8 0 108-8 8 8 0 00-6 2.7L4 9M4 4v5h5"/>`,moon:g`<path d="M20 14A8 8 0 1110 4a6 6 0 0010 10z"/>`};function m(e,t=""){return g`<svg class="ic ${t}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
    stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${as[e]}</svg>`}function T(e,t,n,s=!1){return r`<button
    class="tg ${e?"on":""}"
    role="switch"
    aria-checked=${e?"true":"false"}
    aria-label=${t}
    ?disabled=${s}
    @click=${i=>{i.stopPropagation(),n(!e)}}
  >
    <i></i>
  </button>`}function J(e,t,n=!1){let s=(e.trim()[0]??"?").toUpperCase();return r`<span class="av ${n?"big":""}" aria-hidden="true"
    >${t?r`<img src=${t} alt="" />`:s}</span
  >`}function y(e,t,n,s,i,a,o=""){let l=c=>a(Math.min(s,Math.max(n,c)));return r`<div class="stepper" role="group" aria-label=${t}>
    <button class="ib" aria-label="Less" ?disabled=${e<=n} @click=${()=>l(e-i)}>
      ${m("minus")}
    </button>
    <span class="sv num" aria-live="polite">${e}${o?r`<small>${o}</small>`:d}</span>
    <button class="ib" aria-label="More" ?disabled=${e>=s} @click=${()=>l(e+i)}>
      ${m("plus")}
    </button>
  </div>`}function k(e,t,n,s){return r`<div class="segpick" role="radiogroup" aria-label=${s}>
    ${e.map(i=>r`<button
          role="radio"
          class=${i.value===t?"on":""}
          aria-checked=${i.value===t?"true":"false"}
          ?disabled=${i.disabled??!1}
          @click=${()=>n(i.value)}
        >
          ${i.label}
        </button>`)}
  </div>`}function w(e,t=d){return r`<div class="sec"><h3>${e}</h3>${t}</div>`}function C(e,t,n,s,i=!1){return r`<div class="selwrap">
    <select
      aria-label=${s}
      ?disabled=${i}
      @change=${a=>n(a.target.value)}
    >
      ${t.map(a=>r`<option value=${a.value} ?selected=${a.value===e}>${a.label}</option>`)}
    </select>
    ${m("down")}
  </div>`}var Je=50,Mt="wakeup-recent-entities",Rt=20;function Pt(){try{let e=JSON.parse(window.localStorage.getItem(Mt)??"[]");return Array.isArray(e)?e.filter(t=>typeof t=="string"):[]}catch{return[]}}function os(e){try{let t=[e,...Pt().filter(n=>n!==e)].slice(0,Rt);window.localStorage.setItem(Mt,JSON.stringify(t))}catch{}}function M(e,t){let n=e?.states?.[t]?.attributes.friendly_name;return typeof n=="string"&&n?n:t}function rs(e,t){let n=e?.entities?.[t],s=n?.area_id??(n?.device_id?e?.devices?.[n.device_id]?.area_id:null);return s?e?.areas?.[s]?.name??"":""}function ls(e,t){let n=e?.states??{},s=[];for(let[i,a]of Object.entries(n)){if(t&&!t(i,a.attributes,a.state))continue;let o=rs(e,i);s.push({value:i,name:M(e,i),detail:`${i} \xB7 ${a.state}`,words:`${i} ${o}`})}return s}var he=class extends R{constructor(){super(...arguments);this.filter=null;this.value="";this.label="Entity";this.placeholder="Search";this.exclude=[];this.always=!1;this.query="";this.open=!1}all(){return(this.items??ls(this.source?.(),this.filter)).filter(s=>s.value===this.value||!this.exclude.includes(s.value))}found(n){let s=this.query.toLowerCase().split(/\s+/).filter(Boolean),i=n.filter(l=>{let c=`${l.name} ${l.value} ${l.words??""}`.toLowerCase();return s.every(h=>c.includes(h))}),a=Pt(),o=l=>{if(l.value===this.value)return-1;let c=a.indexOf(l.value);return c<0?Rt:c};return i.sort((l,c)=>o(l)-o(c)||l.name.localeCompare(c.name))}closeLater(){window.setTimeout(()=>{this.renderRoot.activeElement||(this.open=!1)},200)}choose(n){os(n.value),this.value=n.value,this.query="",this.open=!1,this.dispatchEvent(new CustomEvent("picked",{detail:{value:n.value},bubbles:!0,composed:!0}))}row(n){let s=n.value===this.value;return r`<button
      class=${s?"sel":""}
      role="option"
      aria-selected=${s?"true":"false"}
      data-value=${n.value}
      @mousedown=${i=>i.preventDefault()}
      @blur=${()=>this.closeLater()}
      @click=${()=>this.choose(n)}
    >
      <span class="rl"><span class="pn">${n.name}</span><span class="s">${n.detail}</span></span>
      ${n.aside?r`<span class="aside">${n.aside}</span>`:d}
      ${s?m("check"):d}
    </button>`}render(){let n=this.all(),s=n.find(c=>c.value===this.value),i=this.open||!!this.query||this.always,a=i?this.found(n):[],o=a.slice(0,Je),l=c=>{c.key==="Escape"&&i?(c.stopPropagation(),this.query="",this.open=!1):c.key==="Enter"&&o.length?(c.preventDefault(),this.choose(o[0])):c.key==="ArrowDown"&&(c.preventDefault(),this.open=!0,this.updateComplete.then(()=>this.renderRoot.querySelector(".list button")?.focus()))};return r`<div class="field ${this.open?"focus":""}">
        ${m("search")}
        <input
          type="search"
          role="combobox"
          aria-label=${this.label}
          aria-expanded=${i?"true":"false"}
          autocomplete="off"
          spellcheck="false"
          placeholder=${s&&!this.open?s.name:this.placeholder}
          .value=${this.query}
          @focus=${()=>this.open=!0}
          @blur=${()=>this.closeLater()}
          @input=${c=>this.query=c.target.value}
          @keydown=${l}
        />
        ${i?r`<span class="count">${a.length} of ${n.length}</span>`:s?.aside?r`<span class="aside">${s.aside}</span>`:d}
      </div>
      ${i?r`<div class="list" role="listbox" aria-label=${this.label}>
            ${o.map(c=>this.row(c))}
            ${a.length>Je?r`<div class="none">${a.length-Je} more: type more of the name.</div>`:d}
            ${a.length?d:r`<div class="none">Nothing matches.</div>`}
          </div>`:s&&!this.items?r`<div class="list">${this.row(s)}</div>`:d}`}};he.properties={source:{attribute:!1},items:{attribute:!1},filter:{attribute:!1},value:{},label:{},placeholder:{},exclude:{attribute:!1},always:{type:Boolean},query:{state:!0},open:{state:!0}},he.styles=H`
    :host {
      display: block;
    }
    .field {
      display: flex;
      align-items: center;
      gap: var(--wk-s2);
      min-height: var(--wk-touch);
      padding: 0 var(--wk-s3);
      border-radius: var(--wk-radius-s);
      background: var(--wk-surface-2);
      border: var(--wk-hair) solid transparent;
    }
    .field.focus {
      border-color: var(--wk-accent);
      box-shadow: 0 0 0 var(--wk-hair) var(--wk-accent);
    }
    .ic {
      width: var(--wk-icon-s);
      height: var(--wk-icon-s);
      flex: none;
      color: var(--wk-text-2);
    }
    input {
      flex: 1;
      min-width: 0;
      border: 0;
      outline: 0;
      background: transparent;
      font: inherit;
      font-size: var(--wk-fs-name);
      color: var(--wk-text);
      min-height: var(--wk-touch);
    }
    input::placeholder {
      color: var(--wk-text-2);
    }
    .count,
    .aside {
      flex: none;
      font-size: var(--wk-fs-2);
      color: var(--wk-text-2);
      font-variant-numeric: tabular-nums;
    }
    .list {
      margin-top: var(--wk-s2);
      border-radius: var(--wk-radius-s);
      background: var(--wk-surface-2);
      max-height: var(--wk-pick-max-h);
      overflow-y: auto;
      overscroll-behavior: contain;
    }
    button {
      display: flex;
      align-items: center;
      gap: var(--wk-s3);
      width: 100%;
      min-height: var(--wk-touch);
      padding: var(--wk-s2) var(--wk-s3);
      border: 0;
      border-bottom: var(--wk-hair) solid var(--wk-divider);
      background: none;
      font: inherit;
      color: inherit;
      text-align: left;
      cursor: pointer;
    }
    button:last-child {
      border-bottom: 0;
    }
    button:focus-visible {
      outline: var(--wk-line) solid var(--wk-accent);
      outline-offset: calc(var(--wk-line) * -1);
    }
    .rl {
      display: flex;
      flex-direction: column;
      flex: 1;
      min-width: 0;
    }
    .pn {
      font-size: var(--wk-fs-name);
      font-weight: 500;
      overflow-wrap: anywhere;
    }
    .sel .pn,
    .sel .ic {
      color: var(--wk-accent);
    }
    .s {
      font-size: var(--wk-fs-2);
      color: var(--wk-text-2);
      overflow-wrap: anywhere;
    }
    .none {
      padding: var(--wk-s3);
      font-size: var(--wk-fs-2);
      color: var(--wk-text-2);
    }
  `;customElements.get("wk-entity-picker")||customElements.define("wk-entity-picker",he);var zt=new Map;function Dt(e,t){let n=`${e}|${t}`,s=zt.get(n);if(!s){let i={hour:"2-digit",minute:"2-digit",hourCycle:"h23",timeZone:e};t&&(i.weekday="short");try{s=new Intl.DateTimeFormat("en-GB",i)}catch{delete i.timeZone,s=new Intl.DateTimeFormat("en-GB",i)}zt.set(n,s)}return s}function _(e,t){let n=typeof e=="string"?Date.parse(e):e;return Number.isNaN(n)?"--:--":Dt(t,!1).format(n)}function cs(e,t){let n=typeof e=="string"?Date.parse(e):e;return Dt(t,!0).formatToParts(n).find(i=>i.type==="weekday")?.value??""}function Ee(e,t){try{return new Intl.DateTimeFormat("en-CA",{timeZone:t}).format(e)}catch{return new Intl.DateTimeFormat("en-CA").format(e)}}function Ce(e,t,n){let s=Date.parse(e);return Number.isNaN(s)?"":Ee(s,n)===Ee(t,n)?"today":Ee(s,n)===Ee(t+864e5,n)?"tomorrow":cs(s,n)}function ds(e){let t=Math.max(0,Math.round(e/6e4));if(t<1)return"less than a minute";if(t<60)return`${t} min`;let n=Math.floor(t/60);if(n<24)return t%60?`${n} h ${t%60} min`:`${n} h`;let s=Math.floor(n/24);return n%24?`${s} d ${n%24} h`:`${s} d`}function Qe(e,t){let n=Date.parse(e);return Number.isNaN(n)?"":`in ${ds(n-t)}`}function Wt(e,t){let n=Date.parse(e);return Number.isNaN(n)?0:Math.max(0,Math.floor((t-n)/6e4))}var Me=[{day:"sun",letter:"S",short:"Sun"},{day:"mon",letter:"M",short:"Mon"},{day:"tue",letter:"T",short:"Tue"},{day:"wed",letter:"W",short:"Wed"},{day:"thu",letter:"T",short:"Thu"},{day:"fri",letter:"F",short:"Fri"},{day:"sat",letter:"S",short:"Sat"}],pe=[{repeat:"every_day",label:"Every day",days:["sun","mon","tue","wed","thu","fri","sat"]},{repeat:"sun_thu",label:"Sun to Thu",days:["sun","mon","tue","wed","thu"]},{repeat:"fri_sat",label:"Fri, Sat",days:["fri","sat"]},{repeat:"mon_fri",label:"Mon to Fri",days:["mon","tue","wed","thu","fri"]},{repeat:"sat_sun",label:"Sat, Sun",days:["sat","sun"]},{repeat:"once",label:"Once",days:[]}];function et(e,t){return e==="custom"?t:pe.find(n=>n.repeat===e)?.days??[]}function Re(e,t,n){if(e.repeat==="custom"){let i=new Set(e.days),a=Me.filter(o=>i.has(o.day)).map(o=>o.short);return a.length?a.join(", "):"No days"}let s=pe.find(i=>i.repeat===e.repeat);return e.repeat==="once"&&e.next?`Once, ${Ce(e.next,t,n)}`:s?.label??e.repeat}var Nt=["mon","tue","wed","thu","fri","sat","sun"];function Pe(e){return e.filter(t=>t>=0&&t<7).map(t=>Nt[t])}function It(e){return e.map(t=>Nt.indexOf(t)).filter(t=>t>=0).sort((t,n)=>t-n)}function z(e){let t=Math.abs(Math.round(e));return t<60?`${t} min`:t%60?`${Math.floor(t/60)} h ${t%60} min`:`${Math.floor(t/60)} h`}function ze(e,t){return e?`${z(e)} ${e<0?"before":"after"} ${t}`:`At ${t}`}function fe(e,t,n){let s=Date.parse(e);if(Number.isNaN(s))return"";let i=Ce(e,t,n),a=_(s,n);return i==="today"?`${parseInt(a.slice(0,2),10)>=18?"Tonight":"Today"} ${a}`:`${i.charAt(0).toUpperCase()}${i.slice(1)} ${a}`}function Lt(e,t){try{return new Intl.DateTimeFormat("en-GB",{weekday:"long",timeZone:t}).format(e)}catch{return new Intl.DateTimeFormat("en-GB",{weekday:"long"}).format(e)}}var us=/\.(mp3|wav|caf|aiff?|aifc|ogg|oga|opus|flac|m4a|aac)$/i;function N(e){return!e||e==="random"?"Random":e.replace(us,"")}function Ut(e){if(e===null)return"length unknown";let t=Math.round(e);return`${Math.floor(t/60)}:${String(t%60).padStart(2,"0")}`}function Ht(e){return e>=1e6?`${(e/1e6).toFixed(1)} MB`:`${Math.max(1,Math.round(e/1e3))} KB`}function B(e){return String(e).padStart(2,"0")}function x(e){return e.endsWith("s")?`${e}'`:`${e}'s`}function tt(e){return e.length<=1?e.join(""):`${e.slice(0,-1).join(", ")} and ${e[e.length-1]}`}function me(e,t){return`${e} ${t}${e===1?"":"s"}`}function I(e){return e.snapshot?.hub.triggers??[]}function S(e,t){return t?I(e).find(n=>n.config.id===t):void 0}function Ot(e){return e.kind==="event"?"bolt":e.entity.startsWith("sun.")?"sun":"clock"}function Vt(e,t){if(t.kind==="entity_time")return`Time from ${t.entity}${t.attribute?`, ${t.attribute}`:""}`;let n=t.trigger,s=Array.isArray(n.entity_id)?n.entity_id[0]:n.entity_id,i=M(e.hass,s??""),a=e.hass?.states?.[s??""]?.attributes.unit_of_measurement,o=typeof a=="string"&&a?` ${a}`:"",l;if(n.platform==="numeric_state")l=n.above!==void 0?`goes above ${n.above}${o}`:`goes below ${n.below}${o}`;else{let h=Array.isArray(n.to)?n.to.join(" or "):n.to;l=h?`changes to ${h}`:"changes"}let c=(n.for?.hours??0)*60+(n.for?.minutes??0);return`When ${i} ${l}${c?` for ${z(c)}`:""}`}function De(e){let t=e.split(".")[0];return t==="light"?"light":t==="cover"?"cover":t==="climate"?"climate":t==="button"||t==="input_button"?"press":t==="script"?"script":t==="scene"?"scene":"on"}function ge(e){switch(e.kind){case"light":return"sun";case"cover":return"blinds";case"climate":return"snow";case"press":return"button";case"script":return"script";case"scene":return"sun";default:return"power"}}function Q(e){return e?`${z(e)} ${e<0?"before":"after"}`:"at the alarm"}function Ft(e){let t=e.when??(e.offset>0?"always":"asleep"),n=e.conditions?.conditions.length?" and its own conditions":"";return`${t==="asleep"?"only when asleep":"always"}${n}`}function jt(e,t){let n=t.config.when;if(n.kind==="clock")return"Clock time";let s=t.effective.trigger_name??S(e,n.trigger)?.name??"a deleted trigger",i=t.effective.trigger&&t.effective.trigger!==n.trigger?" (your place)":"";return ze(t.offset??n.offset,`${s}${i}`)}function nt(e,t){let n=t.config.when;return n.kind==="trigger"&&S(e,n.trigger)?.config.kind==="event"}function Bt(e,t){let n=t.config.actions.map(i=>e.actions.find(a=>a.config.id===i.action)?.config.name).filter(i=>!!i),s=t.effective.devices_text.replace(/^Rings on /,"");return n.length?`${s} \xB7 ${n.length===1?n[0]:me(n.length,"action")}`:s}function hs(e,t){let n=t.next;if(!n)return"No alarm set";let s=[n.name,`${n.estimated?"about ":""}${Qe(n.time,e.now)}`];return n.devices.length&&s.push(n.devices.join(", ")),s.join(" \xB7 ")}function ps(e,t){let n=t.next;return r`<div class="hero">
    <div class="hero-l">Next alarm</div>
    <div class="hero-t num">${n?_(n.time,e.zone):"--:--"}</div>
    <div class="hero-s">${hs(e,t)}</div>
  </div>`}function fs(e,t){if(t.config.when.kind==="clock")return t.time;if(nt(e,t))return"On event";if(t.next)return _(t.next,e.zone);let n=S(e,t.effective.trigger??t.trigger);return n?.next?_(Date.parse(n.next)+t.offset*6e4,e.zone):"--:--"}function ms(e,t){let n=Re(t,e.now,e.zone);if(!nt(e,t))return n;let s=t.config.window;return s?`${s.after} to ${s.before}`:n}function Kt(e,t,n,s=!1){let i=`alarm:${n.config.id}`,a=e.val(i,n.enabled),o=n.config.name||"Alarm",l=fs(e,n),c=l==="On event",h=n.config.when,p=h.kind==="trigger"&&!S(e,h.trigger),u=n.error??(p?"Its trigger was deleted: choose another one.":null);return r`<div class="row al ${a?"":"off"}">
    <button
      class="rl rowbtn"
      data-alarm=${n.config.id}
      aria-label="Edit ${o} ${l}"
      @click=${()=>e.openEditor(n.config.id)}
    >
      <span class="t num ${c?"ev":""}">${l}${n.estimated&&!c?r`<small> about</small>`:d}</span>
      <span class="s"><b class="nm">${o}</b> · ${ms(e,n)}</span>
      ${s?d:r`<span class="s2">${m(h.kind==="clock"?"clock":"bolt")} ${jt(e,n)}</span>
            <span class="s2">${m("bell")} ${Bt(t,n)}</span>`}
      ${u?r`<span class="s2 warn">${m("info")} ${u}</span>`:d}
    </button>
    ${T(a,`${o} on`,f=>{e.pending={...e.pending,[i]:f},e.call("wakeup/alarm/update",{person:t.id,alarm:n.config.id,changes:{enabled:f}})})}
  </div>`}function qt(e,t){let n=t.trash.length,s=e.val("alarms_on",t.defaults.alarms_on);return r`
    ${ps(e,t)}
    ${w("Alarms",r`<span class="links">
        ${n?r`<button class="lnk" data-action="restore" @click=${()=>e.sheet="restore"}>Restore</button
              ><span class="dot-sep" aria-hidden="true">·</span>`:d}
        <button class="lnk" data-action="add-alarm" @click=${()=>e.openEditor(null)}>+ Add alarm</button>
      </span>`)}
    ${s?d:r`<div class="hint warnbox">All of ${t.name}'s alarms are switched off (Settings).</div>`}
    ${t.alarms.length?r`<div class="card">${t.alarms.map(i=>Kt(e,t,i))}</div>`:r`<div class="card pad s">No alarms yet. An alarm rings at a clock time or at a trigger, such as a prayer time.</div>`}
  `}function Gt(e,t){let n=t.next;return r`<div class="bed">
    <section class="bl" aria-label="Clock">
      <div class="prow">
        ${e.people.map(s=>r`<button
              class="pc ${s.id===t.id?"sel":""}"
              aria-pressed=${s.id===t.id?"true":"false"}
              @click=${()=>e.pick(s.id)}
            >
              ${J(s.name,s.picture)}<b>${s.name}</b>
            </button>`)}
      </div>
      <div class="b-clock num">${_(e.now,e.zone)}</div>
      <div class="b-next">
        ${n?`Next: ${n.name} ${_(n.time,e.zone)} \xB7 ${Qe(n.time,e.now)}`:"No alarm set"}
      </div>
      <div class="b-acts">
        <button class="btn" @click=${()=>e.openEditor(null)}>${m("plus")} Alarm</button>
        <button class="btn ghost" @click=${()=>{e.testRing()}}>${m("bell")} Test ring</button>
      </div>
    </section>
    <section class="br" aria-label="Wake-up">
      ${e.renderTabs()}
      <div class="br-body" role="tabpanel">
        ${e.tab==="alarms"?r`<div class="card">
              ${t.alarms.map(s=>Kt(e,t,s,!0))}
              ${t.alarms.length?d:r`<div class="row s">No alarms yet.</div>`}
            </div>`:e.renderTab(t)}
      </div>
    </section>
  </div>`}var Xt=new Set(["unavailable","unknown"]),gs=400;function b(e){return typeof e=="string"?e:typeof e=="number"?String(e):""}function L(e){let t=e.entity_id;return Array.isArray(t)?b(t[0]):b(t)}function st(e){let t=e.for;return t?(t.hours??0)*60+(t.minutes??0):0}function ve(e,t){let n=i=>M(e.hass,i),s=i=>st(i)?` for ${z(st(i))}`:"";switch(t.condition){case"state":{let i=Array.isArray(t.state)?t.state.map(b).join(" or "):b(t.state);return`${n(L(t))} is ${i}${s(t)}`}case"not":{let i=t.conditions?.[0];return i?.condition==="state"?`${n(L(i))} is not ${b(i.state)}${s(i)}`:"Not: a condition"}case"numeric_state":{let i=[];return t.above!==void 0&&i.push(`above ${b(t.above)}`),t.below!==void 0&&i.push(`below ${b(t.below)}`),`${n(L(t))} is ${i.join(" and ")}`}case"zone":return`${n(L(t))} is at ${n(b(t.zone))}`;case"time":return`Between ${b(t.after)||"00:00"} and ${b(t.before)||"24:00"}`;default:return`A ${t.condition} condition`}}function vs(e){if(e.condition==="time")return"clock";if(e.condition==="zone")return"pin";let t=e.condition==="not"?e.conditions?.[0]:e,n=t?L(t):"";return n.startsWith("climate.")?"snow":e.condition==="numeric_state"?"gauge":n.includes("bed")?"bed":"moon"}function en(e){if(e.condition==="not")return e.conditions?.flatMap(en)??[];let t=e.entity_id;return(Array.isArray(t)?t:[t]).map(b).filter(Boolean)}function ws(e,t,n,s){let i=en(n);if(!i.length)return null;for(let a of s){let o=t.actions.find(l=>l.config.id===a)?.config;if(o&&i.every(l=>o.entities.includes(l))){let l=M(e.hass,i[0]);return`${o.name} changes ${l}, so ${l} is checked once, when the alarm starts.`}}return null}function ee(e,t,n,s,i,a=[]){let o=!i,l=[];return r`<div class="conds ${o?"greyed":""}">
    ${k([{value:"and",label:"All of these",disabled:o},{value:"or",label:"Any of these",disabled:o}],n.condition,c=>i?.({...n,condition:c}),"All or any")}
    ${n.conditions.map((c,h)=>{let p=ws(e,t,c,a);return p&&l.push(p),r`<div class="crow">
        <button
          class="rowbtn crow-b"
          ?disabled=${o}
          aria-label="Change: ${ve(e,c)}"
          @click=${()=>Yt(e,s,c,h)}
        >
          ${m(vs(c),"acc")}
          <span class="pn">${ve(e,c)}</span>
          ${p?r`<span class="tag">checked once</span>`:d}
        </button>
        ${o?d:r`<button
              class="ib"
              aria-label="Remove: ${ve(e,c)}"
              @click=${()=>i?.({...n,conditions:n.conditions.filter((u,f)=>f!==h)})}
            >
              ${m("close")}
            </button>`}
      </div>`})}
    ${n.conditions.length?d:r`<div class="s pad-v">${s==="action"?"No conditions of its own.":"No conditions: always counts as asleep."}</div>`}
    ${o?d:r`<button class="lnk" data-action="add-condition" @click=${()=>Yt(e,s,null,null)}>
          ${m("plus")} Add a condition
        </button>`}
    ${l.map(c=>r`<div class="s">${c}</div>`)}
  </div>`}function Yt(e,t,n,s){let i=e.person,a={where:t,index:s,kind:"state",entity:"",negate:!1,state:"on",forMinutes:0,above:"",below:"",person:i?.person??"",zone:e.snapshot?.hub.home_zone??"zone.home",after:"21:00",before:"12:00",check:null,foreign:null};if(n){let o=n.condition==="not"?n.conditions?.[0]??n:n;o.condition==="state"?Object.assign(a,{kind:"state",entity:L(o),negate:n.condition==="not",state:b(Array.isArray(o.state)?o.state[0]:o.state),forMinutes:st(o)}):n.condition==="numeric_state"?Object.assign(a,{kind:"numeric",entity:L(n),above:b(n.above),below:b(n.below)}):n.condition==="zone"?Object.assign(a,{kind:"zone",person:L(n),zone:b(n.zone)}):n.condition==="time"?Object.assign(a,{kind:"time",after:b(n.after)||"00:00",before:b(n.before)||"23:59"}):a.foreign=ve(e,n)}e.condDraft=a,e.sheet="condition",nn(e)}function tn(e){switch(e.kind){case"state":{if(!e.entity||!e.state)return null;let t={condition:"state",entity_id:e.entity,state:e.state};return e.forMinutes>0&&(t.for={minutes:e.forMinutes}),e.negate?{condition:"not",conditions:[t]}:t}case"numeric":{if(!e.entity||e.above===""&&e.below==="")return null;let t={condition:"numeric_state",entity_id:e.entity};return e.above!==""&&!Number.isNaN(Number(e.above))&&(t.above=Number(e.above)),e.below!==""&&!Number.isNaN(Number(e.below))&&(t.below=Number(e.below)),"above"in t||"below"in t?t:null}case"zone":return e.person&&e.zone?{condition:"zone",entity_id:e.person,zone:e.zone}:null;case"time":return e.after&&e.before?{condition:"time",after:e.after,before:e.before}:null}}var Zt;function nn(e){return window.clearTimeout(Zt),new Promise(t=>{Zt=window.setTimeout(async()=>{let n=e.condDraft,s=e.person,i=n?tn(n):null;if(!n||!s||!i){n&&(e.condDraft={...n,check:null}),t();return}try{let o=(await e.hass?.callWS({type:"wakeup/conditions/check",person:s.id,conditions:{condition:"and",conditions:[i]}}))?.items[0],l=o?.result,c=l==null?"unknown (left out)":l?"true":"false";e.condDraft===n&&(e.condDraft={...n,check:`Right now: ${o?.text??ve(e,i)}: ${c}.`})}catch(a){let o=a&&typeof a=="object"&&"message"in a?String(a.message):"";e.condDraft===n&&(e.condDraft={...n,check:`Home Assistant refuses it: ${o}`})}t()},gs)})}function E(e,t){e.condDraft&&(e.condDraft={...e.condDraft,...t},nn(e))}function Jt(e,t){let n=e.hass?.states?.[t];if(!n)return["on","off"];let s=t.split(".")[0],i=n.attributes,a;return s==="climate"&&Array.isArray(i.hvac_modes)?a=i.hvac_modes.map(b):(s==="input_select"||s==="select")&&Array.isArray(i.options)?a=i.options.map(b):s==="person"||s==="device_tracker"?a=["home","not_home"]:s==="media_player"?a=["playing","paused","idle","off"]:s==="cover"?a=["open","closed"]:s==="lock"?a=["locked","unlocked"]:a=["on","off"],!Xt.has(n.state)&&!a.includes(n.state)&&(a=[...a,n.state]),a.filter(o=>o&&!Xt.has(o))}var ks=(e,t,n)=>!Number.isNaN(Number(n))||typeof t.unit_of_measurement=="string";async function Qt(e,t=!1){let n=e.condDraft,s=e.person;if(!n||!s)return;let i=t?null:tn(n);if(!t&&!i){e.toast("Fill in the condition first");return}let a=o=>{let l=[...o.conditions];return n.index===null?i&&l.push(i):i?l[n.index]=i:l.splice(n.index,1),{...o,conditions:l}};if(n.where==="alarm"&&e.draft)e.draft={...e.draft,conditions:a(e.draft.conditions??s.conditions.config)},e.closeSheet();else if(n.where==="action"&&e.actDraft){let o=e.actDraft,l=o.config,c=a(l.conditions??{condition:"and",conditions:[]});e.condDraft=null,e.actDraft={...o,config:{...l,conditions:c.conditions.length?c:null}},e.sheet="action"}else n.where==="person"&&await e.call("wakeup/conditions/set",{person:s.id,conditions:a(s.conditions.config)})&&e.closeSheet()}function bs(e){e.condDraft?.where==="action"&&e.actDraft?(e.condDraft=null,e.sheet="action"):e.closeSheet()}function sn(e){let t=e.condDraft;if(!t)return r``;let n=e.person,s=[{value:"state",label:"Entity state"},{value:"numeric",label:"Number"},{value:"zone",label:"At a place (zone)"},{value:"time",label:"Time window"}],i;if(t.kind==="state")i=r`<span class="lbl">Entity</span>
      <wk-entity-picker
        label="Entity"
        .source=${e.states}
        .filter=${null}
        .value=${t.entity}
        @picked=${a=>{let o=Jt(e,a.detail.value);E(e,{entity:a.detail.value,state:o.includes(t.state)?t.state:o[0]??"on"})}}
      ></wk-entity-picker>
      <span class="lbl">Is</span>
      ${k([{value:"is",label:"is"},{value:"not",label:"is not"}],t.negate?"not":"is",a=>E(e,{negate:a==="not"}),"Is or is not")}
      <div class="chips" role="radiogroup" aria-label="State">
        ${Jt(e,t.entity).map(a=>r`<button
              class="rep ${t.state===a?"on":""}"
              role="radio"
              aria-checked=${t.state===a?"true":"false"}
              @click=${()=>E(e,{state:a})}
            >
              ${a}
            </button>`)}
      </div>
      <span class="lbl">For at least</span>
      ${y(t.forMinutes,"For at least, minutes",0,240,1,a=>E(e,{forMinutes:a}),"min")}`;else if(t.kind==="numeric")i=r`<span class="lbl">Entity</span>
      <wk-entity-picker
        label="Entity with a number"
        .source=${e.states}
        .filter=${ks}
        .value=${t.entity}
        @picked=${a=>E(e,{entity:a.detail.value})}
      ></wk-entity-picker>
      <div class="grid2">
        <label class="f"
          ><span class="lbl">Above</span
          ><input class="in" inputmode="decimal" .value=${t.above} @input=${a=>E(e,{above:a.target.value.trim()})}
        /></label>
        <label class="f"
          ><span class="lbl">Below</span
          ><input class="in" inputmode="decimal" .value=${t.below} @input=${a=>E(e,{below:a.target.value.trim()})}
        /></label>
      </div>
      <div class="s">Fill in one or both.</div>`;else if(t.kind==="zone")i=r`<span class="lbl">Person</span>
      <wk-entity-picker
        label="Person"
        .source=${e.states}
        .filter=${a=>a.startsWith("person.")||a.startsWith("device_tracker.")}
        .value=${t.person}
        @picked=${a=>E(e,{person:a.detail.value})}
      ></wk-entity-picker>
      <span class="lbl">Zone</span>
      <wk-entity-picker
        label="Zone"
        .source=${e.states}
        .filter=${a=>a.startsWith("zone.")}
        .value=${t.zone}
        @picked=${a=>E(e,{zone:a.detail.value})}
      ></wk-entity-picker>
      <div class="s">For example ${n?x(n.name):"the person's"} phone at Home: away means no ring.</div>`;else{let a=t.before<t.after;i=r`<div class="grid2">
        <label class="f"
          ><span class="lbl">From</span
          ><input class="in num" type="time" .value=${t.after} @change=${o=>E(e,{after:o.target.value})}
        /></label>
        <label class="f"
          ><span class="lbl">Until</span
          ><input class="in num" type="time" .value=${t.before} @change=${o=>E(e,{before:o.target.value})}
        /></label>
      </div>
      <div class="s">
        ${a?`Crosses midnight: from ${t.after} in the evening until ${t.before} the next day.`:`From ${t.after} until ${t.before} the same day.`}
      </div>`}return r`<div class="ebar sh">
      <button class="lnk" @click=${()=>bs(e)}>Cancel</button>
      <h2>${t.index===null?"Add condition":"Change condition"}</h2>
      <button class="lnk strong" data-action="save-condition" @click=${()=>{Qt(e)}}>${t.index===null?"Add":"Save"}</button>
    </div>
    <div class="form-sheet">
      <span class="lbl">Kind</span>
      <div class="chips" role="radiogroup" aria-label="Kind">
        ${s.map(a=>r`<button
              class="rep ${t.kind===a.value?"on":""}"
              role="radio"
              aria-checked=${t.kind===a.value?"true":"false"}
              @click=${()=>E(e,{kind:a.value})}
            >
              ${a.label}
            </button>`)}
      </div>
      ${t.foreign?r`<div class="hint warnbox">"${t.foreign}" was made outside this view and cannot be shown here. Saving replaces it with the condition below; Cancel keeps it.</div>`:d}
      ${i}
      ${t.check?r`<div class="s now">${t.check}</div>`:d}
      ${t.index!==null?r`<button class="danger" @click=${()=>{Qt(e,!0)}}>${m("trash")} Remove condition</button>`:d}
    </div>`}var $s={phone:"phone",media:"speaker",tts:"voice",siren:"siren",alexa:"speaker",script:"script"},on="Good morning {name}. It is {time}.",K=[{id:"amzn_sfx_church_bell_1x_02",label:"Church bell"},{id:"amzn_sfx_doorbell_chime_01",label:"Doorbell chime"},{id:"amzn_sfx_bell_short_chime_02",label:"Short chime"},{id:"amzn_sfx_trumpet_bugle_04",label:"Bugle"},{id:"amzn_sfx_rooster_crow_01",label:"Rooster"},{id:"amzn_sfx_birds_chirping_01",label:"Birds"},{id:"amzn_sfx_buzzer_small_01",label:"Buzzer"},{id:"amzn_sfx_clock_ticking_01",label:"Clock ticking"}];function we(e){return e.config.way==="alexa"&&e.config.alexa_type==="sound"}function ys(e){return K.find(t=>t.id===e)?.label??e}function rn(e){return e.config.way==="phone"&&e.os==="android"}function ln(e){let t=e.config.way;return t==="media"||t==="script"||t==="phone"&&e.os!=="android"}function cn(e){let t=e.config.way;return t==="media"||t==="tts"||t==="siren"||t==="phone"&&e.os==="ios"}function xs(e){switch(e.config.way){case"phone":return e.os==="ios"?"iPhone critical alert":e.os==="android"?e.config.open_view==="sound"?"Android alarm":"Android alarm, opens this view":e.target==="person"?"Every Companion phone of the person":"Phone notification";case"media":return"Media player plays a sound";case"tts":return"Speaks a message";case"siren":return"Siren";case"alexa":return e.config.alexa_type==="sound"?"Alexa sound":e.config.alexa_type==="tts"?"Alexa speaks":"Alexa announcement";case"script":return"Runs a script"}}function As(e,t){let n=[];rn(t)&&n.push("Sound set on the device");let s=e.val(`ring_sound:${t.key}`,t.sound);ln(t)&&n.push(s==="random"?"Random sound":N(s));let i=e.val(`volume:${t.key}`,t.volume);return cn(t)&&i!==null&&n.push(`volume ${Math.round(i*100)} %`),t.config.way==="siren"&&t.config.tone&&n.push(`Tone: ${t.config.tone}`),we(t)?n.push(ys(t.config.sounds?.[0]??K[0].id)):(t.config.way==="tts"||t.config.way==="alexa")&&n.push(`"${t.config.message??on}"`),n.join(" \xB7 ")}async function We(e,t,n){return!!await e.call("wakeup/devices/set",{person:t.id,devices:n})}function te(e,t,n,s){let i=t.devices.map(a=>a.id===n.id?{...a.config,...s}:a.config);We(e,t,i)}async function _s(e,t,n){let s=t.devices.map(a=>a.config),i=t.devices.filter(a=>a.id!==n.id).map(a=>a.config);await We(e,t,i)&&(e.setUi("device",null),e.undo(`Removed ${n.label}`,()=>{We(e,t,s)}))}function Ss(e,t,n){let s=e.admin,i=e.val(`volume:${n.key}`,n.volume),a=i===null?100:Math.round(i*100),o=e.snapshot?.hub,l=[{value:"random",label:"Random"},...(o?.sounds??[]).map(p=>({value:p,label:N(p)}))],c=e.val(`ring_sound:${n.key}`,n.sound),h=e.targets?.sirens.find(p=>p.entity===n.config.entity)?.tones??[];return r`<div class="exp" id="dev-${n.id}">
    ${rn(n)&&s?r`<span class="lbl">When it rings</span>
          ${k([{value:"sound",label:"Sound only"},{value:"sound_view",label:"Sound and open the view"}],n.config.open_view??"sound_view",p=>te(e,t,n,{open_view:p}),"When it rings")}
          <div class="f row0 tight">
            <span class="s">Alarm volume to full before it rings</span>
            ${T(n.config.alarm_stream_max??!0,"Alarm volume to full",p=>te(e,t,n,{alarm_stream_max:p}))}
          </div>`:d}
    ${cn(n)?r`<label class="lbl" for="vol-${n.id}">Volume <span class="num">${a} %</span></label>
          <input
            id="vol-${n.id}"
            class="slider"
            type="range"
            min="0"
            max="100"
            step="5"
            .value=${String(a)}
            style="--val: ${a}%"
            @input=${p=>{let u=p.target;u.style.setProperty("--val",`${u.value}%`)}}
            @change=${p=>{let u=parseInt(p.target.value,10)/100;e.setSettings({volume:{[n.key]:u}},`volume:${n.key}`,u)}}
          />`:d}
    ${ln(n)?r`<span class="lbl">Sound</span>
          ${C(c,l,p=>{e.setSettings({ring_sound:{[n.key]:p}},`ring_sound:${n.key}`,p)},"Sound")}`:d}
    ${s&&(n.config.way==="tts"||n.config.way==="alexa"&&!we(n))?r`<label class="lbl" for="msg-${n.id}">Message</label>
          <input
            id="msg-${n.id}"
            class="in"
            .value=${n.config.message??on}
            @change=${p=>te(e,t,n,{message:p.target.value})}
          />
          <div class="s">{name}, {alarm} and {time} are filled in.</div>`:d}
    ${s&&n.config.way==="alexa"?r`<span class="lbl">Alexa</span>
          ${k([{value:"announce",label:"Announce"},{value:"tts",label:"Speak"},{value:"sound",label:"Alexa sound"}],n.config.alexa_type??"announce",p=>te(e,t,n,{alexa_type:p}),"Alexa")}
          ${we(n)?r`<span class="lbl">Sound</span>
                ${C(n.config.sounds?.[0]??K[0].id,[...K.map(p=>({value:p.id,label:p.label})),...n.config.sounds?.[0]&&!K.some(p=>p.id===n.config.sounds?.[0])?[{value:n.config.sounds[0],label:n.config.sounds[0]}]:[]],p=>te(e,t,n,{sounds:[p]}),"Alexa sound")}
                <div class="s">An Echo plays Alexa's own sounds (Amazon's built-in ones), not the sounds you upload. Each alarm can pick another.</div>`:r`<div class="s">An Echo cannot play uploaded sounds; choose Alexa sound for one of Amazon's built-in sounds.</div>`}`:d}
    ${s&&n.config.way==="siren"&&h.length?r`<span class="lbl">Tone</span>
          ${C(n.config.tone??"",[{value:"",label:"The siren's default"},...h.map(p=>({value:p,label:p}))],p=>te(e,t,n,{tone:p||void 0}),"Tone")}`:d}
    <div class="exp-btns">
      <button class="btn" data-action="test-device" @click=${()=>{e.testRing(n.id)}}>Test this device</button>
      ${s?r`<button class="btn ghost" @click=${()=>{_s(e,t,n)}}>Remove</button>`:d}
    </div>
  </div>`}function Ts(e,t,n){let s=`ring_on:${n.key}`,i=e.val(s,n.on),a=e.ui.device===n.id,o=n.result&&n.result!=="ok"?n.result:null;return r`<div class="row dev ${i?"":"off"} ${a?"open":""}">
      <button
        class="rowbtn devbtn"
        data-device=${n.id}
        aria-expanded=${a?"true":"false"}
        aria-controls="dev-${n.id}"
        @click=${()=>{e.setUi("device",a?null:n.id),!a&&e.admin&&e.loadTargets()}}
      >
        <span class="dk">${m($s[n.config.way])}</span>
        <span class="rl">
          <span class="pn">${n.label}</span>
          <span class="s">${xs(n)}</span>
          <span class="s2">${As(e,n)}</span>
          ${o?r`<span class="s2 warn">Last ring: ${o}</span>`:d}
        </span>
      </button>
      ${T(i,`${n.label} rings`,l=>{e.setSettings({ring_on:{[n.key]:l}},s,l)})}
    </div>
    ${a?Ss(e,t,n):d}`}function dn(e,t){return r`
    ${w(`Ring devices for ${t.name}`)}
    ${t.devices.length?r`<div class="card">${t.devices.map(n=>Ts(e,t,n))}</div>`:r`<div class="card pad s">
          No ring device chosen: Wake-up rings ${x(t.name)} Companion phones.
        </div>`}
    ${e.admin?r`<button
          class="addrow"
          data-action="add-device"
          @click=${()=>{e.sheet="add-device",e.loadTargets(!0)}}
        >
          ${m("plus")} Add a device <span class="s">phone, speaker, TTS, siren, Alexa, script</span>
        </button>`:d}
    <div class="hint">These are the devices an alarm can ring. Each alarm picks which ones, and a sound for each.</div>
    <div class="hint">If nothing can ring, Wake-up shows a notification in Home Assistant.</div>
  `}var an=[{value:"phone",label:"Phone"},{value:"speaker",label:"Speaker"},{value:"tts",label:"TTS"},{value:"siren",label:"Siren"},{value:"alexa",label:"Alexa"},{value:"script",label:"Script"}];function un(e){let t=e.person,n=e.targets;if(!t)return r``;if(!n)return r`<div class="hint">Loading the home's devices…</div>`;let s=e.ui.addKind??"phone",i=t.devices.map(u=>u.config),a=u=>i.some(f=>f.way===u.way&&(u.device_id?f.device_id===u.device_id:f.entity===u.entity)),o=e.snapshot?.hub.tts_engine??null,l;if(s==="phone")l=[{label:`All of ${x(t.name)} phones`,config:{entity:t.person,way:"phone"}},...n.phones.map(u=>({label:`${u.name}${u.os==="ios"?" (iPhone)":u.os==="android"?" (Android)":""}`,config:{device_id:u.device_id,way:"phone"}}))];else if(s==="speaker")l=n.media_players.filter(u=>!u.alexa).map(u=>({label:u.name,config:{entity:u.entity,way:"media"}}));else if(s==="tts"){let u=o??n.tts[0]?.entity;l=n.media_players.filter(f=>!f.alexa).map(f=>({label:f.name,config:{entity:f.entity,way:"tts",...u&&!o?{tts_engine:u}:{}}}))}else s==="alexa"?l=n.media_players.filter(u=>u.alexa).map(u=>({label:u.name,config:{entity:u.entity,way:"alexa"}})):s==="siren"?l=n.sirens.map(u=>({label:u.name,config:{entity:u.entity,way:"siren"}})):l=n.scripts.map(u=>({label:u.name,config:{entity:u.entity,way:"script",script:u.entity}}));let c=l.filter(u=>!a(u.config)),h=async u=>{await We(e,t,[...i,u.config])&&(e.sheet=null,e.toast(`Added ${u.label}`))},p=c.map((u,f)=>({value:String(f),name:u.label,detail:u.config.entity??(u.config.device_id?"Phone with the Companion app":""),words:u.config.entity??""}));return r`
    ${k(an,s,u=>e.setUi("addKind",u),"Kind of device")}
    ${s==="tts"&&!o&&!n.tts.length?r`<div class="hint warnbox">Home Assistant has no text-to-speech engine yet.</div>`:d}
    ${s==="alexa"?r`<div class="hint">An Echo announces, speaks a message, or plays one of Alexa's own sounds (not uploads).</div>`:d}
    ${c.length?r`<wk-entity-picker
          label="Device to add"
          placeholder="Search ${an.find(u=>u.value===s)?.label.toLowerCase()??"devices"}"
          .items=${p}
          .value=${""}
          always
          @picked=${u=>{let f=c[parseInt(u.detail.value,10)];f&&h(f)}}
        ></wk-entity-picker>
        <div class="s pad-v">${c.length} to choose from: type to search, then tap one to add it.</div>`:r`<div class="card flat pad s">Nothing of this kind to add.</div>`}
  `}var Es=24,Cs=1500,mn=720,Ms=[5,10,15,20,25,30,35,40,45,50,55,60,"indefinite"],q={part:null,startY:0,startValue:0},ke={text:"",at:0};function v(e,t){e.draft&&(e.draft={...e.draft,...t})}function hn(e,t){return(e%t+t)%t}function gn(e,t,n){let s=n?t.alarms.find(h=>h.config.id===n):void 0;if(n&&!s)return null;if(!s)return{id:null,name:"",whenKind:"clock",hour:7,minute:0,trigger:null,offset:0,before:!1,repeat:"once",days:[],window:null,conditions:null,devices:null,ring_minutes:null,snooze:null,actions:[],sound:"random",enabled:!0};let i=s.config,a=i.when.kind==="clock"?s.time||i.when.time:"07:00",[o,l]=a.split(":").map(h=>parseInt(h,10)),c=i.when.kind==="trigger"?s.offset:0;return{id:i.id,name:i.name,whenKind:i.when.kind,hour:o||0,minute:l||0,trigger:i.when.kind==="trigger"?i.when.trigger:null,offset:Math.abs(c),before:c<0,repeat:s.repeat,days:s.repeat==="custom"?Pe(i.days):[],window:i.window,conditions:i.conditions,devices:i.devices,ring_minutes:i.ring_minutes,snooze:i.snooze,actions:i.actions.map(h=>({...h})),sound:s.sound,enabled:s.enabled}}function pn(e,t,n,s){let i=t==="hour"?"Hour":"Minute",a=u=>v(e,{[t]:hn(u,s)}),o=u=>{let f=t==="minute"?5:3,A={ArrowUp:1,ArrowDown:-1,PageUp:f,PageDown:-f};if(u.key in A)u.preventDefault(),a(n+A[u.key]);else if(u.key==="Home"||u.key==="End")u.preventDefault(),a(u.key==="Home"?0:s-1);else if(/^[0-9]$/.test(u.key)){u.preventDefault();let X=Date.now()-ke.at>Cs;ke.text=X?u.key:(ke.text+u.key).slice(-2),ke.at=Date.now();let lt=parseInt(ke.text,10);lt<s&&a(lt)}},l=u=>{q.part=t,q.startY=u.clientY,q.startValue=n,u.currentTarget.setPointerCapture(u.pointerId)},c=u=>{if(q.part!==t)return;let f=hn(q.startValue+Math.round((q.startY-u.clientY)/Es),s);f!==n&&v(e,{[t]:f})},h=()=>{q.part=null},p=u=>{u.preventDefault(),a(n+(u.deltaY<0?1:-1))};return r`<span
    class="tbox num"
    role="spinbutton"
    tabindex="0"
    data-part=${t}
    aria-label=${i}
    aria-valuemin="0"
    aria-valuemax=${s-1}
    aria-valuenow=${n}
    aria-valuetext=${B(n)}
    @keydown=${o}
    @pointerdown=${l}
    @pointermove=${c}
    @pointerup=${h}
    @pointercancel=${h}
    @wheel=${p}
    >${B(n)}</span
  >`}function Rs(e,t){return r`<div class="tboxes" role="group" aria-label="Time">
      ${pn(e,"hour",t.hour,24)}<span class="tsep num" aria-hidden="true">:</span>${pn(e,"minute",t.minute,60)}
    </div>
    <div class="s c">Swipe up or down, or use the arrow keys, to change it.</div>`}function Ps(e,t,n){let s=S(e,n.trigger);if(!s)return d;if(s.config.kind==="event")return r`<div class="s">Rings ${n.offset?`${z(n.offset)} after`:"when"} ${s.name} happens; its time is not known ahead.</div>`;if(!s.next)return r`<div class="s warn">${s.name} has no time now${s.error?`: ${s.error}`:""}.</div>`;let i=n.before?-n.offset:n.offset,a=n.id?t.alarms.find(A=>A.config.id===n.id):void 0,l=a&&a.config.when.kind==="trigger"&&a.config.when.trigger===n.trigger&&a.offset===i&&a.next?Date.parse(a.next):Date.parse(s.next)+i*6e4;for(;l<e.now;)l+=864e5;let c=new Date(l).toISOString(),h=Ce(c,e.now,e.zone),p=i<0?"\u2212":"+",u=s.config.label,f=s.config.place?" Follows your place.":"";return r`<div class="s">
    Rings at <b class="acc">${_(l,e.zone)} ${h}, ${Lt(l,e.zone)}</b>
    (${u} ${_(s.next,e.zone)}${i?` ${p} ${z(i)}`:""}).${f}
  </div>`}function zs(e,t,n){let s=I(e),i=s.map(l=>({value:l.config.id,name:l.name,detail:l.config.kind==="event"?"When something happens":l.error?l.error:`Time from ${l.config.entity}`,aside:l.config.kind==="event"?"On event":l.next?fe(l.next,e.now,e.zone):""})),a=S(e,n.trigger),o=a?.config.kind==="event";return s.length?r`<wk-entity-picker
      label="Trigger"
      placeholder="Search triggers"
      .items=${i}
      .value=${n.trigger??""}
      @picked=${l=>{let h=S(e,l.detail.value)?.config.kind==="event";v(e,{trigger:l.detail.value,before:h?!1:n.before,window:h?n.window:null})}}
    ></wk-entity-picker>
    ${n.trigger&&!a?r`<div class="s warn">The chosen trigger was deleted: choose another one.</div>`:d}
    <div class="offrow">
      ${y(n.offset,"Minutes from the trigger",0,mn,5,l=>v(e,{offset:l}),"min")}
      ${k([{value:"before",label:"Before",disabled:o},{value:"after",label:"After"}],n.before&&!o?"before":"after",l=>v(e,{before:l==="before"}),"Before or after")}
    </div>
    ${Ps(e,t,n)}
    ${o?r`<div class="f row0 tight">
            <span class="s">Only when it happens between</span>
            ${T(!!n.window,"Only within a time window",l=>v(e,{window:l?{after:"05:00",before:"10:00"}:null}))}
          </div>
          ${n.window?r`<div class="grid2">
                <input class="in num" type="time" aria-label="From" .value=${n.window.after}
                  @change=${l=>v(e,{window:{...n.window,after:l.target.value}})} />
                <input class="in num" type="time" aria-label="Until" .value=${n.window.before}
                  @change=${l=>v(e,{window:{...n.window,before:l.target.value}})} />
              </div>`:d}`:d}`:r`<div class="s">
      No triggers yet. ${e.admin?r`Add one in <button class="lnk inl" @click=${()=>{e.draft=null,e.openTab("triggers")}}>Triggers</button>.`:"An admin adds them in Triggers."}
    </div>`}function Ds(e){if(!e.length)return{repeat:"once",days:[]};let t=new Set(e),n=pe.find(s=>s.days.length===t.size&&s.days.every(i=>t.has(i)));return n?{repeat:n.repeat,days:[]}:{repeat:"custom",days:e}}function Ws(e,t){let n=new Set(et(t.repeat,t.days));return r`<div class="chips" role="radiogroup" aria-label="Repeat">
      ${[...pe,{repeat:"custom",label:"Custom",days:[]}].map(s=>r`<button
            class="rep ${t.repeat===s.repeat?"on":""}"
            role="radio"
            aria-checked=${t.repeat===s.repeat?"true":"false"}
            @click=${()=>v(e,s.repeat==="custom"?{repeat:"custom",days:et(t.repeat,t.days)}:{repeat:s.repeat,days:[]})}
          >
            ${s.label}
          </button>`)}
    </div>
    <div class="days" role="group" aria-label="Days">
      ${Me.map(s=>r`<button
            class="day ${n.has(s.day)?"on":""}"
            aria-pressed=${n.has(s.day)?"true":"false"}
            aria-label=${s.short}
            @click=${()=>{let i=new Set(n);i.has(s.day)?i.delete(s.day):i.add(s.day),v(e,Ds(Me.map(a=>a.day).filter(a=>i.has(a))))}}
          >
            <span>${s.letter}</span>
          </button>`)}
    </div>`}function Ns(e,t){return t.devices.filter(n=>e.val(`ring_on:${n.key}`,n.on)).map(n=>({device:n.id,sound:null,volume:null}))}function Is(e,t){if(we(t))return[{value:"",label:"Its own sound"},...K.map(a=>({value:a.id,label:a.label}))];let n=t.config.way;if(!(n==="media"||n==="script"||n==="phone"&&t.os!=="android"))return null;let i=e.snapshot?.hub;return[{value:"",label:"Its own sound"},{value:"random",label:"Random"},...(i?.sounds??[]).map(a=>({value:a,label:N(a)}))]}function Ls(e,t,n){if(!t.devices.length)return r`<div class="card pad s">No ring device chosen: this alarm rings ${x(t.name)} Companion phones.</div>`;let s=n.devices===null,i=n.devices??Ns(e,t),a=(c,h)=>{let p=h?[...i,{device:c.id,sound:null,volume:null}]:i.filter(f=>f.device!==c.id),u=t.devices.map(f=>f.id);v(e,{devices:p.sort((f,A)=>u.indexOf(f.device)-u.indexOf(A.device))})},o=i.map(c=>t.devices.find(h=>h.id===c.device)?.label).filter(c=>!!c),l=o.length?o.length<=2?`Rings on ${tt(o)}.`:`Rings on ${o.length} devices: ${tt(o)}.`:"Rings on no device: choose at least one.";return r`<div class="card form">
    ${t.devices.map(c=>{let h=i.find(u=>u.device===c.id),p=Is(e,c);return r`<div class="f row0 devpick ${h?"":"off"}">
        <button
          class="chk"
          role="checkbox"
          aria-checked=${h?"true":"false"}
          aria-label="${c.label} rings for this alarm"
          @click=${()=>a(c,!h)}
        >
          ${m(h?"check":"box",h?"acc":"")}<span class="pn">${c.label}</span>
        </button>
        ${h?p?C(h.sound??"",h.sound&&!p.some(u=>u.value===h.sound)?[...p,{value:h.sound,label:`${N(h.sound)} (missing)`}]:p,u=>v(e,{devices:i.map(f=>f.device===c.id?{...f,sound:u||null}:f)}),`Sound on ${c.label}`):r`<span class="s">Sound set on the device</span>`:r`<span class="s">not for this alarm</span>`}
      </div>`})}
    <div class="f s">
      ${l}
      ${s?r`<span class="tag">Default</span> ${x(t.name)} devices that are on.`:r`<button class="lnk inl" @click=${()=>v(e,{devices:null})}>Use ${x(t.name)} devices</button>`}
    </div>
  </div>`}function fn(e){return e?r`<span class="tag">Default</span>`:d}function Us(e,t,n){let s=t.defaults,i=s.ring_duration==="indefinite"?"indefinite":parseInt(s.ring_duration,10),a=n.ring_minutes??i,o=n.snooze??{enabled:s.snooze_on,minutes:s.snooze_minutes,count:s.snooze_limit},l=f=>v(e,{snooze:{...o,...f}}),c=f=>f==="indefinite"?"Indefinite":`${f} min`,h=e.snapshot?.hub,p=new Set(h?.typed??[]),u=[{value:"random",label:"Random"},...(h?.sounds??[]).map(f=>({value:f,label:p.has(f)?`${f} (on the phones)`:N(f)}))];return u.some(f=>f.value===n.sound)||u.push({value:n.sound,label:`${N(n.sound)} (missing)`}),r`<div class="card form">
    <div class="f row0">
      <span class="pn">Ring for ${fn(n.ring_minutes===null)}</span>
      ${C(n.ring_minutes===null?"":String(a),[{value:"",label:`${c(i)} (default)`},...Ms.map(f=>({value:String(f),label:c(f)}))],f=>v(e,{ring_minutes:f===""?null:f==="indefinite"?"indefinite":parseInt(f,10)}),"Ring for")}
    </div>
    <div class="f row0">
      <span class="pn">Snooze ${fn(n.snooze===null)}</span>
      ${T(o.enabled,"Snooze",f=>l({enabled:f}))}
    </div>
    ${o.enabled?r`<div class="f row0">
            <span class="pn">Snooze length</span>
            ${y(o.minutes,"Snooze length",1,30,1,f=>l({minutes:f}),"min")}
          </div>
          <div class="f row0">
            <span class="pn">Snooze times</span>
            ${y(o.count,"Snooze times",0,10,1,f=>l({count:f}))}
          </div>`:d}
    ${n.snooze!==null?r`<div class="f"><button class="lnk inl" @click=${()=>v(e,{snooze:null})}>Use ${x(t.name)} snooze defaults</button></div>`:d}
    <div class="f row0">
      <span class="pn">Sound</span>
      ${C(n.sound,u,f=>v(e,{sound:f}),"Sound")}
    </div>
    <div class="f s">Devices given their own sound above keep it.</div>
  </div>`}function Hs(e,t,n){let s=e.ui.alarmAction,i=n.actions.map(l=>({a:l,view:t.actions.find(c=>c.config.id===l.action)})).filter(l=>l.view),a=(l,c)=>v(e,{actions:n.actions.map(h=>h.action===l?{...h,offset:c}:h)}),o=t.actions.filter(l=>e.val(`action_on:${l.config.id}`,l.on));return r`${w("Actions",t.actions.length?r`<button class="lnk" data-action="add-alarm-action" @click=${()=>e.sheet="pick-action"}>+ Add action</button>`:d)}
    <div class="card">
      ${i.map(({a:l,view:c})=>{let h=c.config,p=l.offset??h.offset,u=s===l.action;return r`<button
            class="row rowbtn arow"
            aria-expanded=${u?"true":"false"}
            @click=${()=>e.setUi("alarmAction",u?null:l.action)}
          >
            ${m(ge(h),"acc")}
            <span class="pn grow">${h.name}</span>
            <span class="s">${Q(p)}${l.offset===null?"":" (this alarm)"}</span>
          </button>
          ${u?r`<div class="exp inline wrap">
                ${y(Math.abs(p),`${h.name}: minutes`,0,mn,5,f=>a(l.action,p<0?-f:f),"min")}
                ${k([{value:"before",label:"Before"},{value:"after",label:"After"}],p<0?"before":"after",f=>a(l.action,f==="before"?-Math.abs(p):Math.abs(p)),"Before or after the alarm")}
                <span class="links">
                  ${l.offset!==null?r`<button class="lnk" @click=${()=>a(l.action,null)}>Use its own time</button>`:d}
                  <button
                    class="lnk danger-text"
                    @click=${()=>{e.setUi("alarmAction",null),v(e,{actions:n.actions.filter(f=>f.action!==l.action)})}}
                  >
                    Remove from this alarm
                  </button>
                </span>
              </div>`:d}`})}
      ${i.length?d:r`<div class="row s">
            ${t.actions.length?r`No actions for this alarm.
                  ${o.length?r`<button
                        class="lnk inl"
                        data-action="usual-actions"
                        @click=${()=>v(e,{actions:o.map(l=>({action:l.config.id,offset:null}))})}
                      >
                        Add the usual actions (${o.length})
                      </button>`:d}`:"No actions yet: add them in Actions (lights, covers, heating)."}
          </div>`}
    </div>`}function Os(e,t){let n=S(e,t.trigger)?.config.kind==="event",s=t.before?-t.offset:t.offset;return{name:t.name.trim(),when:t.whenKind==="clock"?{kind:"clock",time:`${B(t.hour)}:${B(t.minute)}`}:{kind:"trigger",trigger:t.trigger??"",offset:s},repeat:t.repeat,days:t.repeat==="custom"?It(t.days):[],window:t.whenKind==="trigger"&&n?t.window:null,conditions:t.conditions,devices:t.devices,ring_minutes:t.ring_minutes,snooze:t.snooze,actions:t.actions,sound:t.sound}}async function Vs(e,t,n){if(n.whenKind==="trigger"&&!S(e,n.trigger)){e.toast("Choose a trigger first");return}if(n.devices&&!n.devices.length){e.toast("Choose at least one device, or use the person's devices");return}let s=Os(e,n);!(s.name??"")&&n.whenKind==="trigger"&&(s.name=S(e,n.trigger)?.config.label??"Alarm");let a;if(n.id)a=await e.call("wakeup/alarm/update",{person:t.id,alarm:n.id,changes:s});else{let o={...s,name:s.name??"",when:s.when,enabled:!0};a=await e.call("wakeup/alarm/add",{person:t.id,alarm:o})}a&&(e.draft=null,e.setUi("alarmAction",null),e.toast(n.id?"Alarm saved":n.whenKind==="clock"?`Alarm set for ${B(n.hour)}:${B(n.minute)}`:"Alarm added"))}async function Fs(e,t,n){if(!n.id)return;let s=await e.call("wakeup/alarm/delete",{person:t.id,alarm:n.id});if(!s)return;e.draft=null;let i=typeof s.alarm=="string"?s.alarm:n.id,a=n.name.trim()||"the alarm";e.undo(`Deleted ${a}`,()=>{e.call("wakeup/alarm/restore",{person:t.id,alarm:i})})}function vn(e,t,n){let s=()=>{e.draft=null,e.setUi("alarmAction",null)},i=n.id?t.alarms.find(l=>l.config.id===n.id):void 0,a=n.conditions??t.conditions.config,o=n.actions.map(l=>l.action);return r`<div
    class="app editor"
    role="dialog"
    aria-label=${n.id?"Edit alarm":"New alarm"}
    @keydown=${l=>l.key==="Escape"&&!e.sheet&&s()}
  >
    <header class="ebar">
      <button class="lnk" @click=${s}>Cancel</button>
      <h2>${n.id?"Edit alarm":"New alarm"}</h2>
      <button class="lnk strong" data-action="save" @click=${()=>{Vs(e,t,n)}}>Save</button>
    </header>
    <div class="form-wrap">
      ${i?.error?r`<div class="hint warnbox">${i.error}</div>`:d}
      <div class="card form">
        <div class="f">
          <label class="lbl" for="wk-name">Name</label>
          <input
            id="wk-name"
            class="in"
            .value=${n.name}
            placeholder=${n.whenKind==="trigger"?S(e,n.trigger)?.config.label??"Alarm":"Alarm"}
            maxlength="40"
            @input=${l=>v(e,{name:l.target.value})}
          />
        </div>
        <div class="f">
          <span class="lbl">When</span>
          ${k([{value:"clock",label:"Clock time"},{value:"trigger",label:"Trigger"}],n.whenKind,l=>v(e,{whenKind:l}),"When")}
          ${n.whenKind==="clock"?Rs(e,n):zs(e,t,n)}
        </div>
        <div class="f">
          <span class="lbl">Repeat</span>
          ${Ws(e,n)}
          ${n.whenKind==="trigger"?r`<div class="s">Repeat days count the day it rings.</div>`:d}
        </div>
      </div>
      ${w("Asleep when",n.conditions===null?r`<button class="lnk" data-action="customise" @click=${()=>v(e,{conditions:structuredClone(t.conditions.config)})}>Customise</button>`:r`<button class="lnk" @click=${()=>v(e,{conditions:null})}>Use ${x(t.name)} default</button>`)}
      <div class="card pad">
        ${n.conditions===null?r`<div class="s">${x(t.name)} default:</div>`:d}
        ${ee(e,t,a,"alarm",n.conditions===null?null:l=>v(e,{conditions:l}),o)}
        <div class="s">Not asleep at the alarm time: it does not ring.</div>
      </div>
      ${w("Rings on")} ${Ls(e,t,n)}
      ${w("Ring and snooze")} ${Us(e,t,n)}
      ${Hs(e,t,n)}
      ${n.id?r`<button class="danger" data-action="delete" @click=${()=>{Fs(e,t,n)}}>
              ${m("trash")} Delete alarm
            </button>
            <div class="hint c">Deleted alarms can be restored from the list.</div>`:d}
    </div>
  </div>`}function wn(e,t){return`${e} ${t}${e===1?"":"s"}`}function kn(e,t){let n=t.ring;if(!n)return r``;let s=t.state==="snoozed",i=n.snoozes_left,a=s?`Snoozed until ${n.snoozed_until?_(n.snoozed_until,e.zone):"later"} \xB7 ${wn(i,"snooze")} left`:`Ringing for ${Wt(n.started,e.now)} min${n.snooze_on===!1?"":` \xB7 ${wn(i,"snooze")} left`}`,o=n.snooze_on!==!1,l=o&&!s&&i>0,c=()=>{e.call("wakeup/ring/stop",{person:t.id})},h=async()=>{let p=await e.call("wakeup/ring/snooze",{person:t.id});p&&p.done===!1&&e.toast("No snoozes left")};return r`<div
    class="ring ${e.layout==="bedside"?"wide":""} ${e.isPanel?"in-panel":""}"
    role="alertdialog"
    aria-label="${n.name} for ${t.name}"
  >
    <div class="r-top">${m("alarm")} <span>${t.name} · ${n.name}</span></div>
    <div class="r-time num">${_(e.now,e.zone)}</div>
    <div class="r-sub">${a}</div>
    <div class="r-btns">
      ${o&&i>0||s?r`<button class="r-snz" data-action="snooze" ?disabled=${!l} @click=${h}>
            ${s?"Snoozed":"Snooze"}
            <small>${s?"Stop ends the alarm":`${n.snooze_minutes} min`}</small>
          </button>`:d}
      <button class="r-stop ${o&&i>0||s?"":"big"}" data-action="stop" @click=${c}>Stop</button>
    </div>
    <div class="r-foot">${n.devices.length?`Ringing on: ${n.devices.join(", ")}`:d}</div>
  </div>`}var it="/api/media_source/local_source/upload",js=20*1024*1024;function be(e){if(typeof e=="string")return r`<p>${e}</p>`;if(Array.isArray(e))return r`<ol>
      ${e.filter(t=>typeof t=="string").map(t=>r`<li>${t}</li>`)}
    </ol>`;if(e&&typeof e=="object"){let t=Object.entries(e),n=t.filter(([i,a])=>i==="steps"&&Array.isArray(a)),s=t.filter(([,i])=>typeof i=="string");return r`${n.map(([,i])=>be(i))}${s.map(([,i])=>be(i))}`}return d}async function Bs(e,t){let n=e.hass;if(!n)throw new Error("Not connected");if(n.fetchWithAuth)return n.fetchWithAuth(it,{method:"POST",body:t});let s=n.hassUrl?n.hassUrl(it):it,i=n.auth?.data?.access_token??"";return fetch(s,{method:"POST",body:t,headers:{Authorization:`Bearer ${i}`}})}async function Ks(e,t,n){if(!t.folder_id)return;for(let i of n){let a=i.name.lastIndexOf("."),o=a>=0?t.types[i.name.slice(a).toLowerCase()]:void 0;if(!o){e.toast(`${i.name} is not a sound file Wake-up knows`);continue}if(i.size>js){e.toast(`${i.name} is larger than 20 MB`);continue}e.setUi("uploading",i.name);let l=new FormData;l.append("media_content_id",t.folder_id),l.append("file",new File([i],i.name,{type:o}));try{let c=await Bs(e,l);c.ok?e.toast(`Uploaded ${i.name}`):e.toast(`Upload of ${i.name} failed (${c.status})`)}catch(c){e.toast(`Upload of ${i.name} failed: ${ne(c)}`)}}e.setUi("uploading",null),await e.loadSounds();let s=e.sounds;if(s?.ffmpeg_ok)for(let i of n){let a=s.files.find(o=>o.name===i.name);a&&(!a.iphone_ok||a.too_long)&&await yn(e,a,!0)}}async function yn(e,t,n=!1){e.setUi("copying",t.name);let s=await e.call("wakeup/sounds/iphone_copy",{name:t.name});e.setUi("copying",null),s&&e.toast(`${n?"Uploaded; made":"Made"} ${typeof s.name=="string"?s.name:"an iPhone copy"}`),await e.loadSounds()}async function qs(e,t){e.setUi("confirm",null);try{await e.hass?.callWS({type:"media_source/local_source/remove",media_content_id:t.media_id}),e.toast(`Deleted ${t.name}`)}catch(n){e.toast(ne(n))}await e.loadSounds()}async function bn(e,t,n){let s=n.trim();if(!s||s===t.name){e.setUi("rename",null);return}let i=await e.call("wakeup/sounds/rename",{name:t.name,new_name:s});i&&(e.setUi("rename",null),e.toast(`Renamed to ${typeof i.name=="string"?i.name:s}`),await e.loadSounds())}function Gs(e,t){let n=[r`${Ut(e.seconds)}`,r`${Ht(e.size)}`];return e.too_long?n.push(r`<span class="warn">Too long for iPhone (${t.iphone_max_seconds} s)</span>`):e.iphone_ok&&n.push(r`iPhone ready`),e.playable?e.iphone_ok||n.push(r`Speakers only`):n.push(r`Phones only`),r`${n.map((s,i)=>r`${i?" \xB7 ":""}${s}`)}`}function Xs(e,t){let n=t.name.replace(/\.[^.]+$/,"");return e.files.some(s=>s.name===`${n} iPhone.wav`)}function Ys(e,t,n){let s=e.admin,i=e.ui.playing===n.name,a=e.ui.help===n.name,o=e.ui.rename===n.name,l=e.ui.confirm===n.name,c=t.help.iphone;return r`<div class="item"><div class="row snd">
      <button
        class="pl"
        aria-label="${i?"Stop":"Play"} ${n.name}"
        ?disabled=${!n.url}
        @click=${()=>e.play(n.name,n.url)}
      >
        ${m(i?"pause":"play")}
      </button>
      <div class="rl">
        ${o?r`<input
              class="in"
              aria-label="New name for ${n.name}"
              .value=${n.name}
              @keydown=${h=>{h.key==="Enter"&&bn(e,n,h.target.value),h.key==="Escape"&&e.setUi("rename",null)}}
            />
            <div class="exp-btns">
              <button
                class="btn"
                @click=${h=>{let p=h.target.closest(".rl")?.querySelector("input");bn(e,n,p?.value??"")}}
              >
                Rename
              </button>
              <button class="btn ghost" @click=${()=>e.setUi("rename",null)}>Cancel</button>
            </div>
            ${c?r`<div class="s">${be(c.rename_note)}</div>`:d}`:r`<span class="pn">${n.name}</span>
              <span class="s">${Gs(n,t)}</span>
              ${s&&(!n.iphone_ok||n.too_long)&&!Xs(t,n)?t.ffmpeg_ok?r`<button
                      class="lnk small-lnk"
                      data-action="iphone-copy"
                      ?disabled=${e.ui.copying===n.name}
                      @click=${()=>{yn(e,n)}}
                    >
                      ${m("copy")} ${e.ui.copying===n.name?"Making an iPhone copy\u2026":"Make an iPhone copy"}
                    </button>`:r`<span class="s">No ffmpeg in Home Assistant: convert it on a computer for an iPhone.</span>`:d}`}
        ${l?r`<div class="exp-btns">
              <button class="btn danger-btn" @click=${()=>{qs(e,n)}}>Delete the file</button>
              <button class="btn ghost" @click=${()=>e.setUi("confirm",null)}>Keep</button>
            </div>`:d}
        ${c&&!o?r`<button
              class="lnk small"
              aria-expanded=${a?"true":"false"}
              @click=${()=>e.setUi("help",a?null:n.name)}
            >
              Put it on an iPhone ${m(a?"up":"down")}
            </button>`:d}
      </div>
      ${s&&!o?r`<button class="ib" aria-label="Rename ${n.name}" @click=${()=>e.setUi("rename",n.name)}>
              ${m("edit")}
            </button>
            <button class="ib" aria-label="Delete ${n.name}" @click=${()=>e.setUi("confirm",n.name)}>
              ${m("trash")}
            </button>`:d}
    </div>
    ${a&&c&&!o?r`<div class="help">
          <b>Put it on an iPhone</b>
          ${n.iphone_ok?d:r`<p class="warn">This format plays the default sound on an iPhone.</p>`}
          <a class="btn small" href=${n.url} download=${n.name}>${m("download")} Download</a>
          ${be(c)}
        </div>`:d}</div>`}function Zs(e,t){let n=Object.keys(t.types).map(o=>o.replace(".","")),s=[...Object.keys(t.types),"audio/*"].join(","),i=typeof e.ui.uploading=="string",a=o=>{o?.length&&Ks(e,t,[...o])};return r`<label
    class="up ${e.ui.drag?"drag":""}"
    @dragover=${o=>{o.preventDefault(),e.ui.drag||e.setUi("drag",!0)}}
    @dragleave=${()=>e.setUi("drag",!1)}
    @drop=${o=>{o.preventDefault(),e.setUi("drag",!1),a(o.dataTransfer?.files)}}
  >
    ${m("upload")}
    <span class="rl">
      <b>${i?`Uploading ${e.ui.uploading}\u2026`:"Upload a sound"}</b>
      <span class="s">${n.join(", ")} · up to 20 MB</span>
    </span>
    <input
      type="file"
      class="vh"
      accept=${s}
      multiple
      ?disabled=${i}
      @change=${o=>{let l=o.target;a(l.files),l.value=""}}
    />
  </label>`}async function $n(e,t){await e.call("wakeup/hub/update",{changes:{typed:t}})}function Js(e,t){let n=e.snapshot?.hub.typed??t.typed,s=e.ui.addTyped===!0,i=o=>{let l=o?.value.trim();l&&!n.includes(l)&&$n(e,[...n,l]),e.setUi("addTyped",!1)},a=Object.entries(t.help).filter(([o])=>o==="android");return r`${w("Sounds already on the phones",e.admin?r`<button class="lnk" @click=${()=>e.setUi("addTyped",!s)}>${m("plus")} Add name</button>`:d)}
    <div class="card pad">
      <div class="chips">
        ${n.map(o=>r`<span class="rep">
              ${o}
              ${e.admin?r`<button
                    class="x"
                    aria-label="Remove ${o}"
                    @click=${()=>{$n(e,n.filter(l=>l!==o))}}
                  >
                    ${m("close")}
                  </button>`:d}
            </span>`)}
        ${n.length?d:r`<span class="s">None yet.</span>`}
      </div>
      ${s?r`<div class="addline">
            <input
              class="in"
              aria-label="Name of a sound on the phones"
              placeholder="Name as on the phone"
              @keydown=${o=>{o.key==="Enter"&&i(o.target),o.key==="Escape"&&e.setUi("addTyped",!1)}}
            />
            <button
              class="btn"
              @click=${o=>i(o.target.parentElement?.querySelector("input"))}
            >
              Add
            </button>
          </div>`:d}
      <div class="s helptext">${a.map(([,o])=>be(o))}</div>
    </div>`}function xn(e,t){let n=e.sounds;return n?r`
    ${n.reason_text?r`<div class="hint warnbox">${n.reason_text}</div>`:d}
    ${e.admin&&n.media_ok&&n.folder_id?Zs(e,n):d}
    ${n.media_ok?r`${w("In the Wake-up folder",r`<span class="links"
              ><span class="lnk plain">${n.files.length} ${n.files.length===1?"sound":"sounds"}</span>
              <button class="ib acc" data-action="sounds-help" aria-label="About sounds" @click=${()=>e.sheet="sounds-help"}>
                ${m("help")}
              </button></span
            >`)}
          <div class="card">
            ${n.files.map(s=>Ys(e,n,s))}
            ${n.files.length?d:r`<div class="row s">No sounds in the folder yet.</div>`}
          </div>`:d}
    ${Js(e,n)}
  `:r`<div class="empty">Loading sounds…</div>`}function An(e){let t=e.sounds,n=t?.help??{},s=n.iphone??{},i=Array.isArray(s.formats)?s.formats.map(String).join(", "):".wav, .caf or .aiff",a=typeof s.max_seconds=="number"?s.max_seconds:t?.iphone_max_seconds??30,o=typeof n.not_converted=="string"?n.not_converted:"Uploads are stored as they are: Wake-up does not convert them, except the iPhone copy.";return r`<div class="helpsheet">
    <p><b>${o}</b>${t?.ffmpeg_ok?" Home Assistant has ffmpeg, so a sound an iPhone cannot play gets an iPhone copy.":" Home Assistant has no ffmpeg now, so convert sounds for an iPhone on a computer."}</p>
    <p><b>iPhone</b> plays ${i}, up to ${a} s, for critical alerts. Import the file in the Companion app, under Notifications, Sounds.</p>
    <p>${typeof n.android=="string"?n.android:"Android phones play the sound chosen for the alarm channel on the phone."}</p>
    <p><b>Speakers</b> play the uploaded file as it is (mp3, wav, ogg, flac, m4a).</p>
    <p><b>Echo</b> plays Alexa's own sounds, not uploads (Devices, Alexa sound).</p>
    <button class="btn wide" @click=${()=>e.closeSheet()}>Got it</button>
  </div>`}var Qs=500,ei=/^\d{4}-\d{2}-\d{2}[T ]\d{2}:\d{2}|^\d{2}:\d{2}(:\d{2})?$/,ti=(e,t)=>{let n=e.split(".")[0];return n==="sun"||n==="input_datetime"||n==="time"?!0:n==="sensor"&&t.device_class==="timestamp"};function ni(e,t){let n=e.hass?.states?.[t]?.attributes??{};return Object.entries(n).filter(([,s])=>typeof s=="string"&&ei.test(s)).map(([s])=>s)}function si(e,t){let n=t.used_by.length?`Used by ${me(t.used_by.length,"alarm")}`:"Not used";return t.config.kind==="event"?r`<span class="acc">When it happens</span> · ${n}`:t.error?r`<span class="warn">${t.error}</span> · ${n}`:t.next?r`<span class="acc">${t.estimated?"About ":""}${fe(t.next,e.now,e.zone)}</span> · ${n}`:r`No time yet · ${n}`}function En(e,t){let n=I(e),s=e.admin;return r`
    ${w("Triggers for the home",s?r`<button class="lnk" data-action="add-trigger" @click=${()=>_n(e,null)}>+ Add trigger</button>`:d)}
    <div class="card">
      ${n.map((i,a)=>r`<button class="row rowbtn trow" data-trigger=${i.config.id} ?disabled=${!s} @click=${()=>_n(e,a)}>
            <span class="dk">${m(Ot(i.config))}</span>
            <span class="rl">
              <span class="pn">${i.name}</span>
              <span class="s">${Vt(e,i.config)}</span>
              <span class="s2">${si(e,i)}</span>
            </span>
            ${s?m("chev"):d}
          </button>`)}
      ${n.length?d:r`<div class="row s">No triggers yet. A trigger is a time from an entity, such as a prayer time or sunrise, or something that happens.</div>`}
    </div>
    <div class="hint">
      A trigger with a place follows each person's place: an alarm on "Fajr - City A" rings at City B's Fajr while that
      person's place is City B.${s?"":" An admin adds and changes triggers."}
    </div>
  `}function _n(e,t){if(!e.admin)return;let n=t===null?void 0:I(e)[t],s={index:t,label:"",place:"",kind:"entity_time",entity:"",attribute:"",op:"to",value:"on",forMinutes:0,preview:null},i=n?.config;if(i)if(s.id=i.id,s.label=i.label,s.place=i.place??"",s.kind=i.kind,i.kind==="entity_time")s.entity=i.entity,s.attribute=i.attribute??"";else{let a=i.trigger;s.orig=a,s.entity=(Array.isArray(a.entity_id)?a.entity_id[0]:a.entity_id)??"",s.forMinutes=(a.for?.hours??0)*60+(a.for?.minutes??0),a.platform==="numeric_state"?(s.op=a.above!==void 0?"above":"below",s.value=String(a.above??a.below??"")):(s.op="to",s.value=String((Array.isArray(a.to)?a.to[0]:a.to)??""))}e.trigDraft=s,e.sheet="trigger",Mn(e)}function Cn(e){let t=e.label.trim();if(!t||!e.entity)return null;let n={...e.id?{id:e.id}:{},label:t,place:e.place.trim()||null};if(e.kind==="entity_time")return{...n,kind:"entity_time",entity:e.entity,attribute:e.attribute||null};let s,a=(e.orig?Array.isArray(e.orig.entity_id)?e.orig.entity_id[0]:e.orig.entity_id:void 0)===e.entity?e.orig:void 0,o=a?.for?(a.for.hours??0)*60+(a.for.minutes??0):0,l=e.forMinutes===o&&a?.for?{for:a.for}:e.forMinutes>0?{for:{minutes:e.forMinutes}}:{},c=a&&Array.isArray(a.entity_id)&&a.entity_id[0]===e.entity?a.entity_id:e.entity;if(e.op==="to"){if(!e.value)return null;let h=a?.platform==="state"?a:void 0,p=h&&Array.isArray(h.to)&&h.to[0]===e.value?h.to:e.value;s={...h??{},platform:"state",entity_id:c,to:p,...l},"for"in l||delete s.for}else{let h=Number(e.value);if(e.value===""||Number.isNaN(h))return null;let p=a?.platform==="numeric_state"?a:void 0,u=e.op==="above"?"below":"above";s={platform:"numeric_state",entity_id:c,[e.op]:h,...p&&p[e.op]!==void 0&&p[u]!==void 0?{[u]:p[u]}:{},...l}}return{...n,kind:"event",trigger:s}}var Sn;function Mn(e){window.clearTimeout(Sn),Sn=window.setTimeout(async()=>{let t=e.trigDraft;if(!t)return;let n=Cn({...t,label:t.label||"Preview"});if(!n||n.kind==="event"){e.trigDraft={...t,preview:null};return}try{let s=await e.hass?.callWS({type:"wakeup/trigger/preview",trigger:n}),i;!s?.ok||!s.next?i=`No time: ${s?.error??"unknown"}`:i=`Reads ${fe(s.next,e.now,e.zone).replace(/^(Tonight|Today|Tomorrow)/,a=>a.toLowerCase())}. Alarms add their own offset.`,e.trigDraft===t&&(e.trigDraft={...t,preview:i})}catch(s){let i=s&&typeof s=="object"&&"message"in s?String(s.message):String(s);e.trigDraft===t&&(e.trigDraft={...t,preview:`No time: ${i}`})}},Qs)}function U(e,t){e.trigDraft&&(e.trigDraft={...e.trigDraft,...t},Mn(e))}async function Tn(e,t=!1){let n=e.trigDraft;if(!n)return;let s=I(e).map(o=>o.config),i=t?null:Cn(n);if(!t&&!i){e.toast("Give it a name, an entity and a value first");return}let a=[...s];n.index===null?i&&a.push(i):i?a[n.index]=i:a.splice(n.index,1),await e.call("wakeup/triggers/set",{triggers:a})&&(e.closeSheet(),e.toast(t?`Deleted ${n.label}`:n.index===null?`Added ${n.label}`:"Trigger saved"))}function Rn(e){let t=e.trigDraft;if(!t)return r``;let n=e.snapshot?.hub.places??[],s=t.kind==="entity_time"&&t.entity?ni(e,t.entity):[],i=e.hass?.states?.[t.entity]?.attributes.unit_of_measurement,a=t.index===null?0:I(e)[t.index]?.used_by.length??0;return r`<div class="ebar sh">
      <button class="lnk" @click=${()=>e.closeSheet()}>Cancel</button>
      <h2>${t.index===null?"Add trigger":"Change trigger"}</h2>
      <button class="lnk strong" data-action="save-trigger" @click=${()=>{Tn(e)}}>${t.index===null?"Add":"Save"}</button>
    </div>
    <div class="form-sheet">
      <label class="lbl" for="wk-tname">Name</label>
      <input id="wk-tname" class="in" maxlength="40" placeholder="Fajr, Sunrise, Door opened" .value=${t.label}
        @input=${o=>U(e,{label:o.target.value})} />
      <span class="lbl">Kind</span>
      ${k([{value:"entity_time",label:"Time from an entity"},{value:"event",label:"When something happens"}],t.kind,o=>U(e,{kind:o,entity:"",attribute:"",preview:null}),"Kind")}
      <span class="lbl">Entity</span>
      <wk-entity-picker
        label="Entity"
        .source=${e.states}
        .filter=${t.kind==="entity_time"?ti:null}
        .value=${t.entity}
        @picked=${o=>{let l=o.detail.value,c={entity:l,attribute:""};l.startsWith("sun.")&&t.kind==="entity_time"&&(c.attribute="next_rising"),t.label.trim()||(c.label=M(e.hass,l)),U(e,c)}}
      ></wk-entity-picker>
      ${t.kind==="entity_time"?r`<label class="lbl" for="wk-tattr">Use an attribute (optional)</label>
            <div class="selwrap">
              <select id="wk-tattr" @change=${o=>U(e,{attribute:o.target.value})}>
                <option value="" ?selected=${!t.attribute}>The state</option>
                ${[...new Set([...s,...t.attribute?[t.attribute]:[]])].map(o=>r`<option value=${o} ?selected=${o===t.attribute}>${o}</option>`)}
              </select>
              ${m("down")}
            </div>`:r`<span class="lbl">When it</span>
            ${k([{value:"to",label:"changes to"},{value:"above",label:"goes above"},{value:"below",label:"goes below"}],t.op,o=>U(e,{op:o,value:o==="to"?"on":""}),"When it")}
            <input class="in" aria-label="Value" inputmode=${t.op==="to"?"text":"decimal"}
              placeholder=${t.op==="to"?"on":typeof i=="string"?`a number in ${i}`:"a number"}
              .value=${t.value} @input=${o=>U(e,{value:o.target.value.trim()})} />
            <span class="lbl">For at least</span>
            ${y(t.forMinutes,"For at least, minutes",0,240,1,o=>U(e,{forMinutes:o}),"min")}
            <div class="s">Its time is not known ahead: alarms on it ring after it happens, inside their own time window.</div>`}
      <label class="lbl" for="wk-tplace">Place (optional)</label>
      <input id="wk-tplace" class="in" list="wk-places" maxlength="40" placeholder="City A" .value=${t.place}
        @input=${o=>U(e,{place:o.target.value})} />
      <datalist id="wk-places">${n.map(o=>r`<option value=${o}></option>`)}</datalist>
      ${t.preview?r`<div class="s now">${t.preview}</div>`:d}
      ${t.index!==null?r`<button class="danger" ?disabled=${a>0} @click=${()=>{Tn(e,!0)}}>${m("trash")} Delete trigger</button>
            ${a?r`<div class="hint c">Used by ${me(a,"alarm")}: change those alarms first.</div>`:d}`:d}
    </div>`}var ii=720,ai=new Set(["light","cover","climate","button","input_button","script","scene","switch","fan","input_boolean","media_player","humidifier","siren","valve","water_heater","vacuum"]),oi=e=>ai.has(e.split(".")[0]),ri={minutes:null,start_pct:1,end_pct:100,start_kelvin:2200,end_kelvin:5e3};function Dn(e,t){let n=e.admin;return r`
    ${w(`${x(t.name)} actions`,n?r`<button class="lnk" data-action="add-action" @click=${()=>Pn(e,null)}>+ Add action</button>`:d)}
    <div class="card">
      ${t.actions.map((s,i)=>{let a=`action_on:${s.config.id}`,o=e.val(a,s.on),l=s.last&&s.last.result!=="ok"&&!s.last.result.startsWith("skipped")?s.last.result:null;return r`<div class="row dev ${o?"":"off"}">
          <button class="rowbtn devbtn" data-actionrow=${s.config.id} ?disabled=${!n} @click=${()=>Pn(e,i)}>
            <span class="dk">${m(ge(s.config))}</span>
            <span class="rl">
              <span class="pn">${s.config.name}</span>
              <span class="s">${s.summary}</span>
              <span class="s2">${Q(s.config.offset).replace(/^at/,"At")} · ${Ft(s.config)}</span>
              ${l?r`<span class="s2 warn">Last run: ${l}</span>`:d}
            </span>
          </button>
          ${T(o,`${s.config.name} on for every alarm`,c=>{e.setSettings({action_on:{[s.config.id]:c}},a,c)})}
        </div>`})}
      ${t.actions.length?d:r`<div class="row s">No actions yet. An action turns on a light (with a sunrise fade), opens covers slowly, starts the heating or runs a script, before or after an alarm.</div>`}
    </div>
    <div class="hint">Each alarm picks its own actions and can change an action's time. The switch turns an action off for every alarm.</div>
  `}function Pn(e,t){if(!e.admin)return;let n=e.person,s=t===null?void 0:n?.actions[t],i=s?structuredClone(s.config):{name:"",kind:"on",entities:[],areas:[],offset:-15,when:null,conditions:null};e.actDraft={index:t,config:i},e.sheet="action"}function $(e,t){let n=e.actDraft;n&&(e.actDraft={...n,config:{...n.config,...t}})}function li(e,t,n){let s={brightness_pct:void 0,color_temp_kelvin:void 0,transition:void 0,fade:void 0,hvac_mode:void 0,temperature:void 0,position:void 0,ramp_minutes:void 0};if(e==="light")return{...s,kind:e,brightness_pct:100};if(e==="cover")return{...s,kind:e,position:100,ramp_minutes:0};if(e==="climate"){let i=n.hass?.states?.[t]?.attributes.hvac_modes,a=Array.isArray(i)?String(i.find(o=>o!=="off")??i[0]??"heat"):"heat";return{...s,kind:e,hvac_mode:a,temperature:null}}return{...s,kind:e}}function ci(e,t){let n=t.config,s=n.entities[0]??"",i=(a,o,l)=>r`<button class="rep ${o?"on":""}" role="radio" aria-checked=${o?"true":"false"} @click=${l}>${a}</button>`;switch(De(s||"switch.x")){case"light":return r`<div class="chips" role="radiogroup" aria-label="Do">
          ${i("On",!n.fade,()=>$(e,{fade:null,brightness_pct:n.brightness_pct??100}))}
          ${i("Fade like a sunrise",!!n.fade,()=>$(e,{fade:{...ri}}))}
        </div>
        ${n.fade?r`<div class="s">From ${n.fade.start_pct} % to ${n.fade.end_pct} %, warm to cool white, over the minutes before the alarm (15 min when it runs at or after the alarm).</div>`:r`<div class="f row0 tight"><span class="pn">Brightness</span>
              ${y(n.brightness_pct??100,"Brightness",1,100,5,a=>$(e,{brightness_pct:a}),"%")}</div>`}`;case"cover":{let a=n.position??100,o=a===100?"open":a===0?"close":"set";return r`<div class="chips" role="radiogroup" aria-label="Do">
          ${i("Open",o==="open",()=>$(e,{position:100}))}
          ${i("Close",o==="close",()=>$(e,{position:0}))}
          ${i("Set position",o==="set",()=>$(e,{position:50}))}
        </div>
        ${o==="set"?r`<div class="f row0 tight"><span class="pn">Position</span>
              ${y(a,"Position",5,95,5,l=>$(e,{position:l}),"%")}</div>`:d}
        <div class="f row0 tight"><span class="pn">Slowly over</span>
          ${y(n.ramp_minutes??0,"Slowly over, minutes",0,120,1,l=>$(e,{ramp_minutes:l}),"min")}</div>
        <div class="s">0 min: at once.</div>`}case"climate":{let a=e.hass?.states?.[s]?.attributes.hvac_modes,o=Array.isArray(a)?a.map(String):["heat","cool","auto","off"];return r`<div class="chips" role="radiogroup" aria-label="Do">
          ${o.map(l=>i(l,n.hvac_mode===l,()=>$(e,{hvac_mode:l})))}
        </div>
        <label class="f row0 tight"><span class="pn">Temperature (optional)</span>
          <input class="in short num" inputmode="decimal" .value=${n.temperature===null||n.temperature===void 0?"":String(n.temperature)}
            @change=${l=>{let c=l.target.value.trim();$(e,{temperature:c===""||Number.isNaN(Number(c))?null:Number(c)})}} /></label>`}case"press":return r`<div class="chips">${i("Press",!0,()=>{})}</div>`;case"script":case"scene":return r`<div class="chips">${i("Run",!0,()=>{})}</div>`;default:return r`<div class="chips" role="radiogroup" aria-label="Do">
        ${i("Turn on",n.kind==="on",()=>$(e,{kind:"on"}))}
        ${i("Turn off",n.kind==="off",()=>$(e,{kind:"off"}))}
      </div>`}}async function zn(e,t=!1){let n=e.actDraft,s=e.person;if(!n||!s)return;let i=n.config;if(!t&&(!i.name.trim()||!i.entities.length)){e.toast("Give it a name and an entity first");return}let a=s.actions.map(c=>c.config),o=i.conditions?.conditions.length?i.conditions:null,l=JSON.parse(JSON.stringify({...i,name:i.name.trim(),conditions:o}));n.index===null?a.push(l):t?a.splice(n.index,1):a[n.index]=l,await e.call("wakeup/actions/set",{person:s.id,actions:a})&&(e.closeSheet(),e.toast(t?`Deleted ${i.name}`:n.index===null?`Added ${i.name}`:"Action saved"))}async function di(e){let t=e.actDraft,n=e.person;if(!t?.config.id||!n)return;let s=await e.call("wakeup/action/test",{person:n.id,action:t.config.id});s&&e.toast(`Test: ${typeof s.result=="string"?s.result:"sent"}`)}function Wn(e){let t=e.actDraft,n=e.person;if(!t||!n)return r``;let s=t.config,i=s.entities[0]??"",a=s.when??(s.offset>0?"always":"asleep"),o=t.index===null?0:n.actions[t.index]?.used_by.length??0;return r`<div class="ebar sh">
      <button class="lnk" @click=${()=>e.closeSheet()}>Cancel</button>
      <h2>${t.index===null?"Add action":"Change action"}</h2>
      <button class="lnk strong" data-action="save-action" @click=${()=>{zn(e)}}>${t.index===null?"Add":"Save"}</button>
    </div>
    <div class="form-sheet">
      <label class="lbl" for="wk-aname">Name</label>
      <input id="wk-aname" class="in" maxlength="40" placeholder="Bedside lamp, Open shades" .value=${s.name}
        @input=${l=>$(e,{name:l.target.value})} />
      <span class="lbl">Entity</span>
      <wk-entity-picker
        label="Entity"
        .source=${e.states}
        .filter=${oi}
        .value=${i}
        @picked=${l=>{let c=l.detail.value,h=De(c),p=De(i||"x.x")===h&&i;$(e,{entities:[c],areas:h==="light"?s.areas:[],...p?{}:li(h,c,e),...s.name.trim()?{}:{name:M(e.hass,c)}})}}
      ></wk-entity-picker>
      ${s.entities.length>1||s.areas.length?r`<div class="s">Also: ${[...s.entities.slice(1).map(l=>M(e.hass,l)),...s.areas.map(l=>e.hass?.areas?.[l]?.name??l)].join(", ")}</div>`:d}
      ${i?r`<span class="lbl">Do</span>${ci(e,t)}`:d}
      <span class="lbl">Usual time</span>
      <div class="offrow">
        ${y(Math.abs(s.offset),"Usual time, minutes",0,ii,5,l=>$(e,{offset:s.offset<0?-l:l}),"min")}
        ${k([{value:"before",label:"Before"},{value:"after",label:"After"}],s.offset<0?"before":"after",l=>$(e,{offset:l==="before"?-Math.abs(s.offset):Math.abs(s.offset)}),"Before or after the alarm")}
      </div>
      <div class="s">${Q(s.offset).replace(/^at/,"At")}; each alarm can change it.</div>
      <div class="f row0 tight">
        <span class="rl"><span class="pn">Only when asleep</span><span class="s">Off: it runs even when the person is up (a coffee maker).</span></span>
        ${T(a==="asleep","Only when asleep",l=>$(e,{when:l?"asleep":"always"}))}
      </div>
      <span class="lbl">Only when … (its own conditions)</span>
      ${s.conditions?ee(e,n,s.conditions,"action",l=>$(e,{conditions:l.conditions.length?l:null})):r`<button class="lnk" data-action="action-condition" @click=${()=>{$(e,{conditions:{condition:"and",conditions:[]}})}}>${m("plus")} Only when … (a condition, for example at home)</button>`}
      ${t.index!==null?r`<div class="exp-btns">
              <button class="btn" data-action="test-action" @click=${()=>{di(e)}}>Test now</button>
            </div>
            <button class="danger" @click=${()=>{zn(e,!0)}}>${m("trash")} Delete action</button>
            ${o?r`<div class="hint c">Deleting it removes it from ${o} alarm${o===1?"":"s"}.</div>`:d}`:d}
    </div>`}function Nn(e){let t=e.person,n=e.draft;if(!t||!n)return r``;let s=new Set(n.actions.map(a=>a.action)),i=t.actions.filter(a=>!s.has(a.config.id));return r`<div class="card flat picklist">
      ${i.map(a=>r`<button
            class="row rowbtn"
            @click=${()=>{e.draft&&(e.draft={...e.draft,actions:[...e.draft.actions,{action:a.config.id,offset:null}]}),e.closeSheet()}}
          >
            <span class="dk">${m(ge(a.config))}</span>
            <span class="rl"><span class="pn">${a.config.name}</span><span class="s">${a.summary} · ${Q(a.config.offset)}</span></span>
            ${m("plus")}
          </button>`)}
      ${i.length?d:r`<div class="row s">Every action is in this alarm already.</div>`}
    </div>
    ${e.admin?r`<div class="hint">New actions are made in the Actions tab.</div>`:d}`}var ui=[...Array.from({length:12},(e,t)=>String((t+1)*5)).map(e=>({value:e,label:`${e} min`})),{value:"indefinite",label:"Indefinite"}];function Ne(e,t,n){return e.val(n,t.defaults[n])}function at(e,t,n,s,i=""){let a=Ne(e,t,n);return r`<div class="f row0">
    <span class="rl"><span class="pn">${s}</span>${i?r`<span class="s">${i}</span>`:d}</span>
    ${T(a,s,o=>{e.setSettings({[n]:o},n,o)})}
  </div>`}function In(e,t,n,s,i,a,o){let l=Ne(e,t,n);return r`<div class="f row0">
    <span class="pn">${s}</span>
    ${y(l,s,i,a,1,c=>{e.setSettings({[n]:c},n,c)},o)}
  </div>`}function hi(e){if(e.asleep===null)return"unknown";let t=e.asleep?"asleep":"not asleep";return e.asleep_assumed?`${t} (assumed: no condition could be read)`:t}function Ln(e,t){let n=e.snapshot?.hub.places??[],s=e.val("place",t.defaults.place)??"",i=e.ui.removePerson===!0,a=e.appearance,o=`${Te.find(l=>l.accent===a.accent)?.label??a.accent.toUpperCase()} \xB7 ${a.mode[0].toUpperCase()}${a.mode.slice(1)}`;return r`
    ${w("Place")}
    <div class="card form">
      <div class="f">
        ${C(s,[{value:"",label:n.length?"No place: alarms use their own trigger":"No places yet"},...n.map(l=>({value:l,label:l}))],l=>{e.setSettings({place:l||null},"place",l||null)},"Place",!n.length)}
        <div class="s">Alarms on a trigger with a place follow this. An automation can set it too (the Place select of ${t.name}).</div>
      </div>
    </div>
    ${w("Asleep when (default)")}
    <div class="card pad">
      ${ee(e,t,t.conditions.config,"person",l=>{e.call("wakeup/conditions/set",{person:t.id,conditions:l})})}
      ${t.conditions.error?r`<div class="s warn">${t.conditions.error}</div>`:d}
      <div class="s now">Right now: <b class="acc">${hi(t)}</b>${t.conditions.config.conditions.length?r` (${t.conditions.text})`:d}</div>
    </div>
    ${w("Defaults for alarms")}
    <div class="card form">
      <div class="f row0">
        <span class="pn">Ring for</span>
        ${C(Ne(e,t,"ring_duration"),ui,l=>{e.setSettings({ring_duration:l},"ring_duration",l)},"Ring for")}
      </div>
      ${at(e,t,"snooze_on","Snooze")}
      ${Ne(e,t,"snooze_on")?r`${In(e,t,"snooze_minutes","Snooze length",1,30,"min")}
          ${In(e,t,"snooze_limit","Snooze times",0,10,"")}`:d}
      ${at(e,t,"ring_when_unknown","Ring when asleep is unknown","When no condition can be read")}
      ${at(e,t,"alarms_on",`All of ${x(t.name)} alarms`)}
    </div>
    <div class="hint">Each alarm can use these or its own.</div>
    <div class="actions">
      <button class="btn" data-action="test-ring" @click=${()=>{e.testRing()}}>${m("bell")} Test ring</button>
    </div>
    <div class="card">
      <button class="row rowbtn" data-action="look" @click=${()=>e.sheet="look"}>
        <span class="rl"><span class="pn">Look of the view</span></span>
        <span class="s acc">${o}</span>${m("chev")}
      </button>
    </div>
    ${e.admin?r`<div class="actions">
          ${i?r`<button
                  class="btn danger-btn"
                  @click=${async()=>{await e.call("wakeup/person/remove",{person:t.id})&&(e.chosen=null,e.setUi("removePerson",!1),e.toast(`Removed ${t.name}`))}}
                >
                  Remove ${t.name} and their alarms
                </button>
                <button class="btn ghost" @click=${()=>e.setUi("removePerson",!1)}>Keep</button>`:r`<button class="btn ghost danger-text" @click=${()=>e.setUi("removePerson",!0)}>
                ${m("trash")} Remove ${t.name} from Wake-up
              </button>`}
        </div>`:d}
  `}function Un(e){let t=e.snapshot;if(!t)return r``;let n=e.admin,s=e.ui.scope??(t.appearance.me||!n?"me":"home"),i=e.pending.appearance??(s==="me"?t.appearance.me??t.appearance.home:t.appearance.home),a=(c,h)=>{let p={accent:c,mode:h};(s==="me"||!t.appearance.me)&&(e.pending={...e.pending,appearance:p}),e.call("wakeup/appearance/set",{scope:s,accent:c,mode:h})},o=ue.test(i.accent)&&!Te.some(c=>c.accent===i.accent),l=ue.test(i.accent)?i.accent:Ct;return r`<div class="card flat form">
      <div class="f">
        <span class="lbl">Colour</span>
        <div class="sws" role="radiogroup" aria-label="Colour">
          ${Te.map(c=>r`<button
                class="sw ${c.accent===i.accent?"on":""}"
                role="radio"
                aria-checked=${c.accent===i.accent?"true":"false"}
                @click=${()=>a(c.accent,i.mode)}
              >
                <i style="background: ${c.color}"></i><b>${c.label}</b>
              </button>`)}
        </div>
        <div class="in custom ${o?"on":""}">
          <label for="wk-hex">Custom</label>
          <span class="grow"></span>
          <input
            id="wk-hex"
            class="hex num"
            .value=${l.toUpperCase()}
            maxlength="7"
            spellcheck="false"
            aria-label="Custom colour, hex"
            @change=${c=>{let h=c.target.value.trim(),p=h.startsWith("#")?h:`#${h}`;ue.test(p)?a(p.toLowerCase(),i.mode):e.toast("Use a colour like #03A9F4")}}
          />
          <input
            type="color"
            class="colorpick"
            .value=${l}
            aria-label="Pick a custom colour"
            @change=${c=>a(c.target.value,i.mode)}
          />
        </div>
        <div class="s">Theme follows the primary colour of your Home Assistant theme.</div>
      </div>
      <div class="f">
        <span class="lbl">Use it for</span>
        ${k([{value:"home",label:"Everyone (home default)",disabled:!n},{value:"me",label:"Only me"}],s,c=>e.setUi("scope",c),"Use it for")}
        <div class="s">The home default is set by an admin; anyone can pick their own.</div>
        ${t.appearance.me&&s==="me"?r`<button
              class="lnk"
              data-action="clear-look"
              @click=${()=>{e.pending={...e.pending,appearance:t.appearance.home},e.setUi("scope",null),e.call("wakeup/appearance/set",{scope:"me",clear:!0})}}
            >
              Use the home's colours
            </button>`:d}
      </div>
      <div class="f">
        <span class="lbl">Mode</span>
        ${k([{value:"auto",label:"Auto"},{value:"light",label:"Light"},{value:"dark",label:"Dark"}],i.mode,c=>a(i.accent,c),"Mode")}
        <div class="s">Auto follows the device, like Home Assistant: light by day, dark when the phone or screen is dark.</div>
      </div>
    </div>
    ${w("Preview")}
    <div class="card">
      <div class="row al">
        <span class="rl"><span class="t num sm">06:00</span><span class="s">Work · Sun to Thu</span></span>
        ${T(!0,"Preview switch",()=>{})}
      </div>
    </div>`}function Hn(e){let t=e.person,n=(e.targets?.people??[]).filter(i=>!i.added),s=e.ui.addPerson===!0;return r`
    <div class="plist" role="listbox" aria-label="People">
      ${e.people.map(i=>{let a=i.id===t?.id,o=i.next?`Next: ${i.next.name} ${_(i.next.time,e.zone)}`:"Next: No alarm set";return r`<button
          class="prow2 ${a?"sel":""}"
          role="option"
          aria-selected=${a?"true":"false"}
          @click=${()=>e.pick(i.id)}
        >
          ${J(i.name,i.picture,!0)}
          <span class="rl"><span class="pn">${i.name}</span><span class="s">${o}</span></span>
          ${a?r`<span class="dot" aria-hidden="true"></span>`:d}
        </button>`})}
    </div>
    ${e.admin?r`<button
            class="prow2 add"
            aria-expanded=${s?"true":"false"}
            @click=${()=>e.setUi("addPerson",!s)}
          >
            <span class="av big ghost">${m("plus")}</span>
            <span class="rl"><span class="pn">Add a person</span><span class="s">Admins only</span></span>
          </button>
          ${s?n.length?r`<div class="chips pad-l">
                  ${n.map(i=>r`<button
                        class="rep"
                        @click=${async()=>{let a=await e.call("wakeup/person/add",{entity:i.entity});a&&typeof a.person=="string"&&(e.targets=null,e.pick(a.person))}}
                      >
                        ${i.name}
                      </button>`)}
                </div>`:r`<div class="hint">Every person of Home Assistant has alarms already.</div>`:d}`:d}
    <div class="hint">Opened from a ringing phone or the bedside screen, the view picks the person who rings.</div>
  `}function On(e){let t=e.person;if(!t)return r``;let n=[...t.trash].reverse();return r`<div class="card flat">
      ${n.map(s=>{let i=s.config,a=i.when,o=a?.kind==="trigger"?ze(a.offset,S(e,a.trigger)?.name??"a trigger"):s.time,l=Re({repeat:s.repeat,days:Pe(i.days??[])},e.now,e.zone);return r`<div class="row">
            <span class="rl">
              <span class="t num sm ${a?.kind==="trigger"?"ev":""}">${o}</span>
              <span class="s">${i.name||"Alarm"} · ${l}</span>
            </span>
            <button
              class="btn ghost"
              @click=${async()=>{await e.call("wakeup/alarm/restore",{person:t.id,alarm:i.id})&&(e.sheet=t.trash.length>1?"restore":null,e.toast(`Restored ${i.name||o}`))}}
            >
              ${m("restore")} Restore
            </button>
          </div>`})}
    </div>
    ${n.length?d:r`<div class="hint">No deleted alarms.</div>`}`}var se=[{tab:"alarms",label:"Alarms"},{tab:"triggers",label:"Triggers"},{tab:"actions",label:"Actions"},{tab:"devices",label:"Devices"},{tab:"sounds",label:"Sounds"},{tab:"settings",label:"Settings"}],pi=8e3,fi=5e3,mi=3e4,gi=600,vi=560,wi=380,G=class extends R{constructor(){super(...arguments);this.narrow=!1;this.isPanel=!1;this.config=null;this.snapshot=null;this.error=null;this.tab="alarms";this.chosen=null;this.sheet=null;this.draft=null;this.snack=null;this.layout="phone";this.now=Date.now();this.pending={};this.targets=null;this.sounds=null;this.ui={};this.condDraft=null;this.trigDraft=null;this.actDraft=null;this.onReady=()=>{this.unsubscribe||this.subscribe()};this.onWindowResize=()=>this.measure();this.onVisibility=()=>this.schedule();this.onLocation=()=>this.requestUpdate();this.audio=null;this.states=()=>this.hass}connectedCallback(){super.connectedCallback(),this.resize=new ResizeObserver(()=>this.measure()),this.resize.observe(this),window.addEventListener("resize",this.onWindowResize),window.addEventListener("location-changed",this.onLocation),window.addEventListener("popstate",this.onLocation),document.addEventListener("visibilitychange",this.onVisibility),this.subscribe(),this.schedule()}disconnectedCallback(){super.disconnectedCallback(),this.resize?.disconnect(),window.removeEventListener("resize",this.onWindowResize),window.removeEventListener("location-changed",this.onLocation),window.removeEventListener("popstate",this.onLocation),document.removeEventListener("visibilitychange",this.onVisibility),window.clearTimeout(this.timer),window.clearTimeout(this.snackTimer),this.unsubscribeAll(),this.stopAudio()}willUpdate(n){n.has("hass")&&this.hass&&this.hass.connection!==this.connection&&this.subscribe(),this.applyLook()}measure(){let n=this.getBoundingClientRect().width||window.innerWidth,s=window.innerHeight,i=n<gi?"phone":s<vi?"bedside":"wide";i!==this.layout&&(this.layout=i),this.setAttribute("layout",i),this.toggleAttribute("tight",n<wi)}schedule(){if(window.clearTimeout(this.timer),!this.isConnected||document.visibilityState==="hidden")return;this.now=Date.now();let n=6e4-this.now%6e4+50;this.timer=window.setTimeout(()=>this.schedule(),Math.min(mi,n))}subscribe(){if(!this.hass||!this.isConnected)return;let n=this.hass.connection;if(n===this.connection&&this.unsubscribe)return;this.unsubscribeAll(),this.connection=n,n.addEventListener("ready",this.onReady);let s=n.subscribeMessage(i=>this.onSnapshot(i),{type:"wakeup/subscribe"},{resubscribe:!0});this.unsubscribe=s,s.catch(i=>{this.unsubscribe===s&&(this.unsubscribe=void 0),this.error=`Wake-up is not available: ${ne(i)}`})}unsubscribeAll(){let n=this.unsubscribe;this.unsubscribe=void 0,this.connection?.removeEventListener("ready",this.onReady),this.connection=void 0,n?.then(s=>s()).catch(()=>{})}onSnapshot(n){this.error=null,!(!n.loaded&&this.snapshot)&&(this.snapshot=n,this.pending={})}async call(n,s){if(!this.hass)return null;try{return await this.hass.callWS({type:n,...s})??{}}catch(i){return this.pending={},this.toast(ne(i)),null}}async setSettings(n,s,i){let a=this.person;a&&(s&&(this.pending={...this.pending,[s]:i}),await this.call("wakeup/person/update",{person:a.id,changes:n}))}val(n,s){return n in this.pending?this.pending[n]:s}setUi(n,s){this.ui={...this.ui,[n]:s}}async loadTargets(n=!1){if(!this.snapshot?.admin)return null;if(this.targets&&!n)return this.targets;let s=await this.call("wakeup/targets",{});return s&&(this.targets=s),this.targets}async loadSounds(){let n=await this.call("wakeup/sounds/list",{});n&&(this.sounds=n)}toast(n,s,i=fi){window.clearTimeout(this.snackTimer),this.snack={text:n,action:s},this.snackTimer=window.setTimeout(()=>this.snack=null,i)}undo(n,s){this.toast(n,{label:"Undo",run:s},pi)}play(n,s){if(this.ui.playing===n){this.stopAudio();return}this.stopAudio();let i=new Audio(s);i.addEventListener("ended",()=>this.stopAudio()),i.play().catch(a=>{this.stopAudio(),this.toast(`Cannot play ${n}: ${ne(a)}`)}),this.audio=i,this.setUi("playing",n)}stopAudio(){this.audio&&(this.audio.pause(),this.audio=null),this.ui.playing&&this.setUi("playing",null)}get people(){return this.snapshot?.people??[]}get person(){let n=this.people;if(!n.length)return;let s=new URLSearchParams(window.location.search).get("person");for(let i of[this.chosen,s,this.config?.person??null,this.snapshot?.me??null]){let a=i?n.find(o=>o.id===i):void 0;if(a)return a}return n[0]}get ringing(){let n=a=>!!a&&a.state!=="idle"&&!!a.ring;if(!this.isPanel&&!this.config?.person)return this.people.find(a=>n(a)&&a.state==="ringing")??this.people.find(a=>n(a));let i=this.person;return n(i)?i:void 0}get zone(){return this.snapshot?.hub.time_zone??Intl.DateTimeFormat().resolvedOptions().timeZone}get admin(){return!!this.snapshot?.admin}get appearance(){let n=this.snapshot?.appearance;return n?.me??n?.home??{accent:"theme",mode:"auto"}}applyLook(){let n=this.pending.appearance??this.appearance,s=n.mode==="auto"?!!this.hass?.themes?.darkMode:n.mode==="dark";this.setAttribute("scheme",s?"dark":"light"),this.toggleAttribute("fixed",n.mode!=="auto");let i=Et(n);for(let a of["--wk-chosen-accent","--wk-chosen-accent-text","--wk-chosen-snooze-text"])this.style.removeProperty(a);for(let a of i.split(";")){let[o,...l]=a.split(":");o.trim()&&l.length&&this.style.setProperty(o.trim(),l.join(":").trim())}}pick(n){this.chosen=n,this.closeSheet(),this.draft=null,this.ui={}}openTab(n){this.tab=n,this.ui={},n==="sounds"&&this.loadSounds(),n==="devices"&&this.admin&&this.loadTargets()}openEditor(n){let s=this.person;if(!s)return;let i=gn(this,s,n);i&&(this.draft=i),this.admin&&this.loadTargets()}closeSheet(){this.sheet=null,this.condDraft=null,this.trigDraft=null,this.actDraft=null,this.ui={...this.ui,addKind:null}}async testRing(n){let s=this.person;if(!s)return;let i={person:s.id};n&&(i.device=n),await this.call("wakeup/ring/test",i)&&this.toast("Test ring sent")}render(){let n=this.snapshot,s=this.config?.mode==="ringing";if(!n)return s&&!this.error?d:r`<div class="app"><div class="empty">${this.error??"Loading Wake-up\u2026"}</div></div>`;let i=this.ringing;if(i)return r`${kn(this,i)}${this.renderSnack()}`;if(s)return d;let a=this.person;return a?this.draft?r`${vn(this,a,this.draft)}${this.renderSheet()}${this.renderSnack()}`:this.layout==="bedside"?r`${Gt(this,a)}${this.renderSheet()}${this.renderSnack()}`:r`<div class="app">
        ${this.renderAppBar()} ${this.renderTabs()}
        <main class="content" role="tabpanel" aria-label=${se.find(o=>o.tab===this.tab)?.label??""}>
          ${this.renderTab(a)}
        </main>
      </div>
      ${this.renderSheet()} ${this.renderSnack()}`:r`<div class="app">
          ${this.renderAppBar()}
          <div class="empty">
            No person has alarms yet.
            ${this.admin?r`<button class="btn" @click=${()=>this.openPicker()}>${m("plus")} Add a person</button>`:r`<span>An admin can add people.</span>`}
          </div>
        </div>
        ${this.renderSheet()} ${this.renderSnack()}`}renderTab(n){switch(this.tab){case"triggers":return En(this,n);case"actions":return Dn(this,n);case"devices":return dn(this,n);case"sounds":return xn(this,n);case"settings":return Ln(this,n);default:return qt(this,n)}}openPicker(){this.sheet="picker",this.admin&&this.loadTargets(!0)}renderAppBar(){let n=this.person;return r`<header class="appbar">
      ${this.isPanel&&this.narrow?r`<ha-menu-button .hass=${this.hass} .narrow=${this.narrow}></ha-menu-button>`:d}
      <h1 class="appttl">Wake-up</h1>
      ${n||this.admin?r`<button
            class="chip-sel"
            data-action="picker"
            aria-haspopup="dialog"
            aria-label="Whose alarms: ${n?.name??"nobody"}"
            @click=${()=>this.openPicker()}
          >
            ${n?J(n.name,n.picture):d}
            <span>${n?.name??"People"}</span>${m("down")}
          </button>`:d}
    </header>`}renderTabs(){return r`<nav class="tabs" role="tablist" aria-label="Wake-up" @keydown=${s=>{let i=se.findIndex(o=>o.tab===this.tab),a=s.key==="ArrowRight"?1:s.key==="ArrowLeft"?-1:0;a&&(s.preventDefault(),this.openTab(se[(i+a+se.length)%se.length].tab),this.updateComplete.then(()=>this.renderRoot.querySelector(".tab[aria-selected='true']")?.focus({preventScroll:!0})))}}>
      ${se.map(s=>r`<button
            role="tab"
            class="tab ${s.tab===this.tab?"act":""}"
            data-tab=${s.tab}
            aria-selected=${s.tab===this.tab?"true":"false"}
            tabindex=${s.tab===this.tab?0:-1}
            @click=${()=>this.openTab(s.tab)}
          >
            ${s.label}
          </button>`)}
    </nav>`}renderSheet(){let n=this.sheet;if(!n)return d;let s=()=>this.closeSheet(),i={picker:()=>({title:"Whose alarms?",body:Hn(this)}),restore:()=>({title:"Restore an alarm",body:On(this)}),"add-device":()=>({title:"Add a device",body:un(this)}),condition:()=>({title:this.condDraft?.index===null?"Add condition":"Change condition",body:sn(this),form:!0}),trigger:()=>({title:this.trigDraft?.index===null?"Add trigger":"Change trigger",body:Rn(this),form:!0}),action:()=>({title:this.actDraft?.index===null?"Add action":"Change action",body:Wn(this),form:!0}),"pick-action":()=>({title:"Add an action to this alarm",body:Nn(this)}),"sounds-help":()=>({title:"About sounds",body:An(this)}),look:()=>({title:"Look of the view",body:Un(this)})},{title:a,body:o,form:l}=i[n]();return r`<div class="scrim" @click=${s}></div>
      <div
        class="sheet ${l?"formsheet":""}"
        tabindex="-1"
        role="dialog"
        aria-modal="true"
        aria-label=${a}
        @keydown=${c=>c.key==="Escape"&&s()}
      >
        <div class="grab"></div>
        ${l?o:r`<div class="sh-head">
                <h2 class="sh-t">${a}</h2>
                <button class="ib" aria-label="Close" @click=${s}>${m("close")}</button>
              </div>
              ${o}`}
      </div>`}renderSnack(){let n=this.snack;return n?r`<div class="snack" role="status" aria-live="polite">
      <span>${n.text}</span>
      ${n.action?r`<button
            class="lnk"
            @click=${()=>{let s=n.action;this.snack=null,s?.run()}}
          >
            ${n.action.label}
          </button>`:d}
    </div>`:d}updated(n){n.has("sheet")&&this.sheet&&this.renderRoot.querySelector(".sheet")?.focus({preventScroll:!0})}setConfig(n){if(!n||typeof n!="object")throw new Error("Invalid configuration");if(n.mode&&n.mode!=="full"&&n.mode!=="ringing")throw new Error('mode must be "full" or "ringing"');this.config={...n}}getCardSize(){return this.config?.mode==="ringing"?1:10}getGridOptions(){return{columns:"full",rows:"auto",min_columns:6}}static getStubConfig(){return{type:"custom:wakeup-card"}}};G.styles=[Tt,St],G.properties={hass:{attribute:!1,hasChanged:(n,s)=>!s||n?.connection!==s.connection||n?.themes?.darkMode!==s.themes?.darkMode||n?.user?.id!==s.user?.id},narrow:{type:Boolean},panel:{attribute:!1},snapshot:{state:!0},error:{state:!0},tab:{state:!0},chosen:{state:!0},sheet:{state:!0},draft:{state:!0},snack:{state:!0},layout:{state:!0},now:{state:!0},pending:{state:!0},targets:{state:!0},sounds:{state:!0},ui:{state:!0},condDraft:{state:!0},trigDraft:{state:!0},actDraft:{state:!0},config:{state:!0}};function ne(e){if(e&&typeof e=="object"){let t=e;if(typeof t.message=="string"&&t.message)return t.message;if(typeof t.code=="string")return t.code}return String(e)}var ot=class extends G{},rt=class extends G{constructor(){super(...arguments);this.isPanel=!0}connectedCallback(){this.setAttribute("panel",""),super.connectedCallback()}};customElements.get("wakeup-card")||customElements.define("wakeup-card",ot);customElements.get("wakeup-panel")||customElements.define("wakeup-panel",rt);window.customCards=window.customCards??[];window.customCards.some(e=>e.type==="wakeup-card")||window.customCards.push({type:"wakeup-card",name:"Wake-up",description:"Wake-up alarms: clock and prayer alarms, devices, sounds and wake lights per person.",preview:!1,documentationURL:"https://github.com/The-HBA/ha-wakeup"});export{ot as WakeupCard,rt as WakeupPanel};
