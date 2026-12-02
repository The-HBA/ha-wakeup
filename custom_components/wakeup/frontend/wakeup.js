var ze=globalThis,Ne=ze.ShadowRoot&&(ze.ShadyCSS===void 0||ze.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,it=Symbol(),Ot=new WeakMap,we=class{constructor(t,n,i){if(this._$cssResult$=!0,i!==it)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=t,this.t=n}get styleSheet(){let t=this.o,n=this.t;if(Ne&&t===void 0){let i=n!==void 0&&n.length===1;i&&(t=Ot.get(n)),t===void 0&&((this.o=t=new CSSStyleSheet).replaceSync(this.cssText),i&&Ot.set(n,t))}return t}toString(){return this.cssText}},V=e=>new we(typeof e=="string"?e:e+"",void 0,it),Y=(e,...t)=>{let n=e.length===1?e[0]:t.reduce((i,s,o)=>i+(a=>{if(a._$cssResult$===!0)return a.cssText;if(typeof a=="number")return a;throw Error("Value passed to 'css' function must be a 'css' function result: "+a+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(s)+e[o+1],e[0]);return new we(n,e,it)},Ft=(e,t)=>{if(Ne)e.adoptedStyleSheets=t.map(n=>n instanceof CSSStyleSheet?n:n.styleSheet);else for(let n of t){let i=document.createElement("style"),s=ze.litNonce;s!==void 0&&i.setAttribute("nonce",s),i.textContent=n.cssText,e.appendChild(i)}},st=Ne?e=>e:e=>e instanceof CSSStyleSheet?(t=>{let n="";for(let i of t.cssRules)n+=i.cssText;return V(n)})(e):e;var{is:Mi,defineProperty:Wi,getOwnPropertyDescriptor:zi,getOwnPropertyNames:Ni,getOwnPropertySymbols:Ii,getPrototypeOf:Li}=Object,Ie=globalThis,jt=Ie.trustedTypes,Ui=jt?jt.emptyScript:"",Hi=Ie.reactiveElementPolyfillSupport,ke=(e,t)=>e,ot={toAttribute(e,t){switch(t){case Boolean:e=e?Ui:null;break;case Object:case Array:e=e==null?e:JSON.stringify(e)}return e},fromAttribute(e,t){let n=e;switch(t){case Boolean:n=e!==null;break;case Number:n=e===null?null:Number(e);break;case Object:case Array:try{n=JSON.parse(e)}catch{n=null}}return n}},Bt=(e,t)=>!Mi(e,t),Vt={attribute:!0,type:String,converter:ot,reflect:!1,useDefault:!1,hasChanged:Bt};Symbol.metadata??=Symbol("metadata"),Ie.litPropertyMetadata??=new WeakMap;var O=class extends HTMLElement{static addInitializer(t){this._$Ei(),(this.l??=[]).push(t)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(t,n=Vt){if(n.state&&(n.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(t)&&((n=Object.create(n)).wrapped=!0),this.elementProperties.set(t,n),!n.noAccessor){let i=Symbol(),s=this.getPropertyDescriptor(t,i,n);s!==void 0&&Wi(this.prototype,t,s)}}static getPropertyDescriptor(t,n,i){let{get:s,set:o}=zi(this.prototype,t)??{get(){return this[n]},set(a){this[n]=a}};return{get:s,set(a){let l=s?.call(this);o?.call(this,a),this.requestUpdate(t,l,i)},configurable:!0,enumerable:!0}}static getPropertyOptions(t){return this.elementProperties.get(t)??Vt}static _$Ei(){if(this.hasOwnProperty(ke("elementProperties")))return;let t=Li(this);t.finalize(),t.l!==void 0&&(this.l=[...t.l]),this.elementProperties=new Map(t.elementProperties)}static finalize(){if(this.hasOwnProperty(ke("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(ke("properties"))){let n=this.properties,i=[...Ni(n),...Ii(n)];for(let s of i)this.createProperty(s,n[s])}let t=this[Symbol.metadata];if(t!==null){let n=litPropertyMetadata.get(t);if(n!==void 0)for(let[i,s]of n)this.elementProperties.set(i,s)}this._$Eh=new Map;for(let[n,i]of this.elementProperties){let s=this._$Eu(n,i);s!==void 0&&this._$Eh.set(s,n)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(t){let n=[];if(Array.isArray(t)){let i=new Set(t.flat(1/0).reverse());for(let s of i)n.unshift(st(s))}else t!==void 0&&n.push(st(t));return n}static _$Eu(t,n){let i=n.attribute;return i===!1?void 0:typeof i=="string"?i:typeof t=="string"?t.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(t=>this.enableUpdating=t),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(t=>t(this))}addController(t){(this._$EO??=new Set).add(t),this.renderRoot!==void 0&&this.isConnected&&t.hostConnected?.()}removeController(t){this._$EO?.delete(t)}_$E_(){let t=new Map,n=this.constructor.elementProperties;for(let i of n.keys())this.hasOwnProperty(i)&&(t.set(i,this[i]),delete this[i]);t.size>0&&(this._$Ep=t)}createRenderRoot(){let t=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return Ft(t,this.constructor.elementStyles),t}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(t=>t.hostConnected?.())}enableUpdating(t){}disconnectedCallback(){this._$EO?.forEach(t=>t.hostDisconnected?.())}attributeChangedCallback(t,n,i){this._$AK(t,i)}_$ET(t,n){let i=this.constructor.elementProperties.get(t),s=this.constructor._$Eu(t,i);if(s!==void 0&&i.reflect===!0){let o=(i.converter?.toAttribute!==void 0?i.converter:ot).toAttribute(n,i.type);this._$Em=t,o==null?this.removeAttribute(s):this.setAttribute(s,o),this._$Em=null}}_$AK(t,n){let i=this.constructor,s=i._$Eh.get(t);if(s!==void 0&&this._$Em!==s){let o=i.getPropertyOptions(s),a=typeof o.converter=="function"?{fromAttribute:o.converter}:o.converter?.fromAttribute!==void 0?o.converter:ot;this._$Em=s;let l=a.fromAttribute(n,o.type);this[s]=l??this._$Ej?.get(s)??l,this._$Em=null}}requestUpdate(t,n,i,s=!1,o){if(t!==void 0){let a=this.constructor;if(s===!1&&(o=this[t]),i??=a.getPropertyOptions(t),!((i.hasChanged??Bt)(o,n)||i.useDefault&&i.reflect&&o===this._$Ej?.get(t)&&!this.hasAttribute(a._$Eu(t,i))))return;this.C(t,n,i)}this.isUpdatePending===!1&&(this._$ES=this._$EP())}C(t,n,{useDefault:i,reflect:s,wrapped:o},a){i&&!(this._$Ej??=new Map).has(t)&&(this._$Ej.set(t,a??n??this[t]),o!==!0||a!==void 0)||(this._$AL.has(t)||(this.hasUpdated||i||(n=void 0),this._$AL.set(t,n)),s===!0&&this._$Em!==t&&(this._$Eq??=new Set).add(t))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(n){Promise.reject(n)}let t=this.scheduleUpdate();return t!=null&&await t,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(let[s,o]of this._$Ep)this[s]=o;this._$Ep=void 0}let i=this.constructor.elementProperties;if(i.size>0)for(let[s,o]of i){let{wrapped:a}=o,l=this[s];a!==!0||this._$AL.has(s)||l===void 0||this.C(s,void 0,o,l)}}let t=!1,n=this._$AL;try{t=this.shouldUpdate(n),t?(this.willUpdate(n),this._$EO?.forEach(i=>i.hostUpdate?.()),this.update(n)):this._$EM()}catch(i){throw t=!1,this._$EM(),i}t&&this._$AE(n)}willUpdate(t){}_$AE(t){this._$EO?.forEach(n=>n.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(t)),this.updated(t)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(t){return!0}update(t){this._$Eq&&=this._$Eq.forEach(n=>this._$ET(n,this[n])),this._$EM()}updated(t){}firstUpdated(t){}};O.elementStyles=[],O.shadowRootOptions={mode:"open"},O[ke("elementProperties")]=new Map,O[ke("finalized")]=new Map,Hi?.({ReactiveElement:O}),(Ie.reactiveElementVersions??=[]).push("2.1.2");var ft=globalThis,Kt=e=>e,Le=ft.trustedTypes,qt=Le?Le.createPolicy("lit-html",{createHTML:e=>e}):void 0,Qt="$lit$",B=`lit$${Math.random().toFixed(9).slice(2)}$`,en="?"+B,Oi=`<${en}>`,Q=document,$e=()=>Q.createComment(""),ye=e=>e===null||typeof e!="object"&&typeof e!="function",ht=Array.isArray,Fi=e=>ht(e)||typeof e?.[Symbol.iterator]=="function",at=`[ 	
\f\r]`,be=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,Gt=/-->/g,Xt=/>/g,Z=RegExp(`>|${at}(?:([^\\s"'>=/]+)(${at}*=${at}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`,"g"),Yt=/'/g,Zt=/"/g,tn=/^(?:script|style|textarea|title)$/i,pt=e=>(t,...n)=>({_$litType$:e,strings:t,values:n}),r=pt(1),v=pt(2),zo=pt(3),ee=Symbol.for("lit-noChange"),u=Symbol.for("lit-nothing"),Jt=new WeakMap,J=Q.createTreeWalker(Q,129);function nn(e,t){if(!ht(e)||!e.hasOwnProperty("raw"))throw Error("invalid template strings array");return qt!==void 0?qt.createHTML(t):t}var ji=(e,t)=>{let n=e.length-1,i=[],s,o=t===2?"<svg>":t===3?"<math>":"",a=be;for(let l=0;l<n;l++){let c=e[l],f,h,d=-1,p=0;for(;p<c.length&&(a.lastIndex=p,h=a.exec(c),h!==null);)p=a.lastIndex,a===be?h[1]==="!--"?a=Gt:h[1]!==void 0?a=Xt:h[2]!==void 0?(tn.test(h[2])&&(s=RegExp("</"+h[2],"g")),a=Z):h[3]!==void 0&&(a=Z):a===Z?h[0]===">"?(a=s??be,d=-1):h[1]===void 0?d=-2:(d=a.lastIndex-h[2].length,f=h[1],a=h[3]===void 0?Z:h[3]==='"'?Zt:Yt):a===Zt||a===Yt?a=Z:a===Gt||a===Xt?a=be:(a=Z,s=void 0);let g=a===Z&&e[l+1].startsWith("/>")?" ":"";o+=a===be?c+Oi:d>=0?(i.push(f),c.slice(0,d)+Qt+c.slice(d)+B+g):c+B+(d===-2?l:g)}return[nn(e,o+(e[n]||"<?>")+(t===2?"</svg>":t===3?"</math>":"")),i]},xe=class e{constructor({strings:t,_$litType$:n},i){let s;this.parts=[];let o=0,a=0,l=t.length-1,c=this.parts,[f,h]=ji(t,n);if(this.el=e.createElement(f,i),J.currentNode=this.el.content,n===2||n===3){let d=this.el.content.firstChild;d.replaceWith(...d.childNodes)}for(;(s=J.nextNode())!==null&&c.length<l;){if(s.nodeType===1){if(s.hasAttributes())for(let d of s.getAttributeNames())if(d.endsWith(Qt)){let p=h[a++],g=s.getAttribute(d).split(B),A=/([.?@])?(.*)/.exec(p);c.push({type:1,index:o,name:A[2],strings:g,ctor:A[1]==="."?lt:A[1]==="?"?ct:A[1]==="@"?dt:re}),s.removeAttribute(d)}else d.startsWith(B)&&(c.push({type:6,index:o}),s.removeAttribute(d));if(tn.test(s.tagName)){let d=s.textContent.split(B),p=d.length-1;if(p>0){s.textContent=Le?Le.emptyScript:"";for(let g=0;g<p;g++)s.append(d[g],$e()),J.nextNode(),c.push({type:2,index:++o});s.append(d[p],$e())}}}else if(s.nodeType===8)if(s.data===en)c.push({type:2,index:o});else{let d=-1;for(;(d=s.data.indexOf(B,d+1))!==-1;)c.push({type:7,index:o}),d+=B.length-1}o++}}static createElement(t,n){let i=Q.createElement("template");return i.innerHTML=t,i}};function ae(e,t,n=e,i){if(t===ee)return t;let s=i!==void 0?n._$Co?.[i]:n._$Cl,o=ye(t)?void 0:t._$litDirective$;return s?.constructor!==o&&(s?._$AO?.(!1),o===void 0?s=void 0:(s=new o(e),s._$AT(e,n,i)),i!==void 0?(n._$Co??=[])[i]=s:n._$Cl=s),s!==void 0&&(t=ae(e,s._$AS(e,t.values),s,i)),t}var rt=class{constructor(t,n){this._$AV=[],this._$AN=void 0,this._$AD=t,this._$AM=n}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(t){let{el:{content:n},parts:i}=this._$AD,s=(t?.creationScope??Q).importNode(n,!0);J.currentNode=s;let o=J.nextNode(),a=0,l=0,c=i[0];for(;c!==void 0;){if(a===c.index){let f;c.type===2?f=new Ae(o,o.nextSibling,this,t):c.type===1?f=new c.ctor(o,c.name,c.strings,this,t):c.type===6&&(f=new ut(o,this,t)),this._$AV.push(f),c=i[++l]}a!==c?.index&&(o=J.nextNode(),a++)}return J.currentNode=Q,s}p(t){let n=0;for(let i of this._$AV)i!==void 0&&(i.strings!==void 0?(i._$AI(t,i,n),n+=i.strings.length-2):i._$AI(t[n])),n++}},Ae=class e{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(t,n,i,s){this.type=2,this._$AH=u,this._$AN=void 0,this._$AA=t,this._$AB=n,this._$AM=i,this.options=s,this._$Cv=s?.isConnected??!0}get parentNode(){let t=this._$AA.parentNode,n=this._$AM;return n!==void 0&&t?.nodeType===11&&(t=n.parentNode),t}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(t,n=this){t=ae(this,t,n),ye(t)?t===u||t==null||t===""?(this._$AH!==u&&this._$AR(),this._$AH=u):t!==this._$AH&&t!==ee&&this._(t):t._$litType$!==void 0?this.$(t):t.nodeType!==void 0?this.T(t):Fi(t)?this.k(t):this._(t)}O(t){return this._$AA.parentNode.insertBefore(t,this._$AB)}T(t){this._$AH!==t&&(this._$AR(),this._$AH=this.O(t))}_(t){this._$AH!==u&&ye(this._$AH)?this._$AA.nextSibling.data=t:this.T(Q.createTextNode(t)),this._$AH=t}$(t){let{values:n,_$litType$:i}=t,s=typeof i=="number"?this._$AC(t):(i.el===void 0&&(i.el=xe.createElement(nn(i.h,i.h[0]),this.options)),i);if(this._$AH?._$AD===s)this._$AH.p(n);else{let o=new rt(s,this),a=o.u(this.options);o.p(n),this.T(a),this._$AH=o}}_$AC(t){let n=Jt.get(t.strings);return n===void 0&&Jt.set(t.strings,n=new xe(t)),n}k(t){ht(this._$AH)||(this._$AH=[],this._$AR());let n=this._$AH,i,s=0;for(let o of t)s===n.length?n.push(i=new e(this.O($e()),this.O($e()),this,this.options)):i=n[s],i._$AI(o),s++;s<n.length&&(this._$AR(i&&i._$AB.nextSibling,s),n.length=s)}_$AR(t=this._$AA.nextSibling,n){for(this._$AP?.(!1,!0,n);t!==this._$AB;){let i=Kt(t).nextSibling;Kt(t).remove(),t=i}}setConnected(t){this._$AM===void 0&&(this._$Cv=t,this._$AP?.(t))}},re=class{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(t,n,i,s,o){this.type=1,this._$AH=u,this._$AN=void 0,this.element=t,this.name=n,this._$AM=s,this.options=o,i.length>2||i[0]!==""||i[1]!==""?(this._$AH=Array(i.length-1).fill(new String),this.strings=i):this._$AH=u}_$AI(t,n=this,i,s){let o=this.strings,a=!1;if(o===void 0)t=ae(this,t,n,0),a=!ye(t)||t!==this._$AH&&t!==ee,a&&(this._$AH=t);else{let l=t,c,f;for(t=o[0],c=0;c<o.length-1;c++)f=ae(this,l[i+c],n,c),f===ee&&(f=this._$AH[c]),a||=!ye(f)||f!==this._$AH[c],f===u?t=u:t!==u&&(t+=(f??"")+o[c+1]),this._$AH[c]=f}a&&!s&&this.j(t)}j(t){t===u?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,t??"")}},lt=class extends re{constructor(){super(...arguments),this.type=3}j(t){this.element[this.name]=t===u?void 0:t}},ct=class extends re{constructor(){super(...arguments),this.type=4}j(t){this.element.toggleAttribute(this.name,!!t&&t!==u)}},dt=class extends re{constructor(t,n,i,s,o){super(t,n,i,s,o),this.type=5}_$AI(t,n=this){if((t=ae(this,t,n,0)??u)===ee)return;let i=this._$AH,s=t===u&&i!==u||t.capture!==i.capture||t.once!==i.once||t.passive!==i.passive,o=t!==u&&(i===u||s);s&&this.element.removeEventListener(this.name,this,i),o&&this.element.addEventListener(this.name,this,t),this._$AH=t}handleEvent(t){typeof this._$AH=="function"?this._$AH.call(this.options?.host??this.element,t):this._$AH.handleEvent(t)}},ut=class{constructor(t,n,i){this.element=t,this.type=6,this._$AN=void 0,this._$AM=n,this.options=i}get _$AU(){return this._$AM._$AU}_$AI(t){ae(this,t)}};var Vi=ft.litHtmlPolyfillSupport;Vi?.(xe,Ae),(ft.litHtmlVersions??=[]).push("3.3.3");var sn=(e,t,n)=>{let i=n?.renderBefore??t,s=i._$litPart$;if(s===void 0){let o=n?.renderBefore??null;i._$litPart$=s=new Ae(t.insertBefore($e(),o),o,void 0,n??{})}return s._$AI(e),s};var mt=globalThis,L=class extends O{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){let t=super.createRenderRoot();return this.renderOptions.renderBefore??=t.firstChild,t}update(t){let n=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(t),this._$Do=sn(n,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return ee}};L._$litElement$=!0,L.finalized=!0,mt.litElementHydrateSupport?.({LitElement:L});var Bi=mt.litElementPolyfillSupport;Bi?.({LitElement:L});(mt.litElementVersions??=[]).push("4.2.2");var on=Y`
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
  /* Rings on (DESIGN.md v0.4 13): the name on its own line, the sound select below, full width. */
  .devpick {
    display: flex;
    flex-direction: column;
    gap: var(--wk-s1);
  }
  .row0 {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: var(--wk-s3);
  }
  .devpick .selwrap {
    width: 100%;
    min-width: 0;
  }
  .devpick > .s {
    margin: 0 0 0 calc(var(--wk-icon-s) + var(--wk-s3));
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

  /* ----- v0.4 pieces (P4.S5) ----- */
  .rep.dash {
    background: transparent;
    border: var(--wk-hair) dashed var(--wk-text-2);
  }
  .rep.dash.on {
    background: var(--wk-accent);
    border-color: var(--wk-accent);
  }
  .rep .ic {
    width: var(--wk-icon-s);
    height: var(--wk-icon-s);
  }
  .mrow {
    gap: var(--wk-s3);
  }
  .mrow .mi {
    display: flex;
    flex: none;
  }
  .mrow > .lnk {
    flex: none;
  }
  .pn.plain {
    padding: var(--wk-s1) var(--wk-s1) var(--wk-s2);
    border-bottom: var(--wk-hair) solid var(--wk-divider);
  }
  .s .ic,
  .s.warn .ic {
    width: var(--wk-fs-2);
    height: var(--wk-fs-2);
    vertical-align: -2px;
  }
  .f .stepper + .segpick,
  .f .segpick + .s,
  .f .stepper + .segpick + .s {
    margin-top: var(--wk-s2);
  }
  .f > .lbl + .stepper {
    align-self: flex-start;
  }
  /* 24 h number boxes of time windows (DESIGN.md v0.4 17). */
  .trow24 {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: var(--wk-s3);
    padding: var(--wk-s1) 0;
  }
  .trow24 > .lbl {
    margin: 0;
  }
  .tboxes.sm {
    margin: 0;
    gap: var(--wk-s2);
  }
  .tbox.sm {
    width: var(--wk-box-s-w);
    height: var(--wk-box-s-h);
    font-size: var(--wk-fs-prayer);
  }
  .tsep.sm {
    font-size: var(--wk-fs-name);
  }
  .up + .card {
    margin-top: var(--wk-s3);
  }
  #wk-sounds {
    scroll-margin-top: var(--wk-s3);
  }
  /* v0.4 View 2 (P4.S6): condition sets, action entries */
  .tag.on {
    background: var(--wk-accent);
    color: var(--wk-accent-text);
  }
  .lnk.below {
    display: inline-flex;
    align-items: center;
    gap: var(--wk-s1);
    min-height: var(--wk-touch);
    margin: 0 0 var(--wk-s2) var(--wk-s1);
  }
  .ebar h2.clip {
    flex: 1;
    min-width: 0;
    padding: 0 var(--wk-s2);
    text-align: center;
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
  }
  .namerow {
    display: flex;
    gap: var(--wk-s2);
    align-items: center;
  }
  .namerow .in {
    flex: 1;
    min-width: 0;
  }
  .pad-h {
    padding: 0 var(--wk-s1);
  }
  .danger:disabled {
    opacity: 0.45;
    cursor: default;
  }
`;var Ki=[["--wk-bg","--primary-background-color","#f4f5f7","#111111"],["--wk-surface","--card-background-color","#ffffff","#1c1c1c"],["--wk-surface-2","--secondary-background-color","#eef1f4","#2a2a2a"],["--wk-text","--primary-text-color","#141414","#e1e1e1"],["--wk-text-2","--secondary-text-color","#646a73","#9b9b9b"],["--wk-off","--disabled-color","#c7ccd3","#4a4a4a"],["--wk-divider","--divider-color","#e3e6ea","#2c2c2c"],["--wk-danger","--error-color","#db4437","#ef5350"],["--wk-radius","--ha-card-border-radius","12px","12px"],["--wk-shadow","--ha-card-box-shadow","0 1px 2px rgba(0,0,0,.08), 0 0 0 1px #e3e6ea","0 0 0 1px #2c2c2c"],["--wk-knob-off",null,"#ffffff","#e1e1e1"],["--wk-scrim",null,"rgba(0,0,0,.45)","rgba(0,0,0,.6)"],["--wk-elevation",null,"0 4px 18px rgba(0,0,0,.18)","0 4px 18px rgba(0,0,0,.6)"]],gt="#03a9f4",He="#ffffff",vt="#000000";function Ue(e,t){return Ki.map(([n,i,s,o])=>{let a=e==="light"?s:o;return`${n}: ${t&&i?`var(${i}, ${a})`:a};`}).join(`
`)}var qi=`
  --wk-accent: var(--wk-chosen-accent, var(--primary-color, ${gt}));
  --wk-accent-text: var(--wk-chosen-accent-text, var(--text-primary-color, ${He}));
  --wk-ring-bg: var(--wk-accent);
  --wk-ring-text: var(--wk-accent-text);
  --wk-snooze-bg: var(--wk-accent-text);
  --wk-snooze-text: var(--wk-chosen-snooze-text, color-mix(in srgb, var(--wk-accent) 72%, ${vt}));
  --wk-stop-bg: color-mix(in srgb, var(--wk-accent-text) 14%, transparent);
  --wk-stop-border: color-mix(in srgb, var(--wk-accent-text) 30%, transparent);
  --wk-knob: ${He};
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
  /* The small number boxes of time windows (DESIGN.md v0.4 17): 28 px numbers. */
  --wk-box-s-w: 56px;
  --wk-box-s-h: 48px;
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
`,an=Y`
  :host {
    ${V(qi)}
    ${V(Ue("light",!0))}
    --wk-font: var(--wk-font-auto);
  }
  :host([scheme="dark"]) {
    ${V(Ue("dark",!0))}
  }
  :host([fixed][scheme="light"]) {
    ${V(Ue("light",!1))}
    --wk-font: var(--wk-font-fixed);
  }
  :host([fixed][scheme="dark"]) {
    ${V(Ue("dark",!1))}
    --wk-font: var(--wk-font-fixed);
  }
`,Oe=[{label:"Theme",accent:"theme",color:`var(--primary-color, ${gt})`},{label:"Orange",accent:"#ff9f0a",color:"#ff9f0a"},{label:"Green",accent:"#34c759",color:"#34c759"},{label:"Teal",accent:"#30b0c7",color:"#30b0c7"},{label:"Purple",accent:"#af52de",color:"#af52de"},{label:"Pink",accent:"#ff375f",color:"#ff375f"},{label:"Red",accent:"#ff453a",color:"#ff453a"},{label:"Amber",accent:"#ffcc00",color:"#ffcc00"}],_e=/^#[0-9a-fA-F]{6}$/;function Gi(e){let t=n=>{let i=parseInt(e.slice(n,n+2),16)/255;return i<=.03928?i/12.92:((i+.055)/1.055)**2.4};return .2126*t(1)+.7152*t(3)+.0722*t(5)}function Xi(e){let t=Gi(e);return 1.05/(t+.05)>=(t+.05)/.05?He:vt}function rn(e){let t=e.accent;if(!_e.test(t))return"";let n=Xi(t),i=n===He?`color-mix(in srgb, ${t} 72%, ${vt})`:t;return`--wk-chosen-accent: ${t}; --wk-chosen-accent-text: ${n}; --wk-chosen-snooze-text: ${i};`}var ln=gt;var Yi={check:v`<path d="M5 12l5 5 9-10"/>`,search:v`<circle cx="11" cy="11" r="6"/><path d="M20 20l-4.5-4.5"/>`,bolt:v`<path d="M13 3L5 14h6l-1 7 8-11h-6z"/>`,clock:v`<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>`,help:v`<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 015 .5c0 1.5-2.5 2-2.5 3.5M12 17h.01"/>`,copy:v`<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M4 16V5a1 1 0 011-1h11"/>`,blinds:v`<path d="M4 4h16M5 4v16M19 4v16M5 9h14M5 14h14"/>`,snow:v`<path d="M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9M9 4l3 2 3-2M9 20l3-2 3 2"/>`,power:v`<path d="M12 3v9M6.3 6.3a8 8 0 1011.4 0"/>`,box:v`<rect x="5" y="5" width="14" height="14" rx="3"/>`,pin:v`<path d="M12 21s-7-6.2-7-11a7 7 0 0114 0c0 4.8-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>`,bed:v`<path d="M3 18V7M3 14h18v4M21 14v-2a3 3 0 00-3-3h-7v5M7 11.5h.01"/>`,gauge:v`<path d="M4 16a8 8 0 1116 0M12 16l4-5"/>`,button:v`<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/>`,plus:v`<path d="M12 5v14M5 12h14"/>`,play:v`<path d="M8 5l11 7-11 7z" fill="currentColor" stroke="none"/>`,pause:v`<path d="M8 5v14M16 5v14"/>`,chev:v`<path d="M9 6l6 6-6 6"/>`,down:v`<path d="M6 9l6 6 6-6"/>`,up:v`<path d="M6 15l6-6 6 6"/>`,trash:v`<path d="M4 7h16M10 11v6M14 11v6M6 7l1 12h10l1-12M9 7V4h6v3"/>`,edit:v`<path d="M4 20h4L19 9l-4-4L4 16z"/>`,upload:v`<path d="M12 16V4M6 10l6-6 6 6M4 20h16"/>`,phone:v`<rect x="7" y="3" width="10" height="18" rx="2"/><path d="M11 18h2"/>`,bell:v`<path d="M6 16V11a6 6 0 0112 0v5l2 2H4zM10 21h4"/>`,sun:v`<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4 12H2M22 12h-2M5 5l1.5 1.5M17.5 17.5L19 19M5 19l1.5-1.5M17.5 6.5L19 5"/>`,speaker:v`<rect x="6" y="3" width="12" height="18" rx="2"/><circle cx="12" cy="14" r="3"/><path d="M12 7h.01"/>`,music:v`<path d="M9 18V6l10-2v12"/><circle cx="7" cy="18" r="2"/><circle cx="17" cy="16" r="2"/>`,alarm:v`<circle cx="12" cy="13" r="7"/><path d="M12 9v4l2 2M5 4L2 7M19 4l3 3"/>`,siren:v`<path d="M7 18v-6a5 5 0 0110 0v6M5 18h14v3H5zM12 3v2M4.5 6.5L6 8M19.5 6.5L18 8"/>`,script:v`<path d="M8 7l-5 5 5 5M16 7l5 5-5 5M14 4l-4 16"/>`,voice:v`<path d="M4 10v4M8 7v10M12 4v16M16 7v10M20 10v4"/>`,person:v`<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0116 0"/>`,cog:v`<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 00.3 1.8l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.7 1.7 0 00-1.8-.3 1.7 1.7 0 00-1 1.5V21a2 2 0 11-4 0v-.1a1.7 1.7 0 00-1.1-1.5 1.7 1.7 0 00-1.8.3l-.1.1a2 2 0 11-2.8-2.8l.1-.1a1.7 1.7 0 00.3-1.8 1.7 1.7 0 00-1.5-1H3a2 2 0 110-4h.1a1.7 1.7 0 001.5-1.1 1.7 1.7 0 00-.3-1.8l-.1-.1a2 2 0 112.8-2.8l.1.1a1.7 1.7 0 001.8.3H9a1.7 1.7 0 001-1.5V3a2 2 0 114 0v.1a1.7 1.7 0 001 1.5 1.7 1.7 0 001.8-.3l.1-.1a2 2 0 112.8 2.8l-.1.1a1.7 1.7 0 00-.3 1.8V9a1.7 1.7 0 001.5 1H21a2 2 0 110 4h-.1a1.7 1.7 0 00-1.5 1z"/>`,info:v`<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>`,download:v`<path d="M12 4v12M6 10l6 6 6-6M4 20h16"/>`,close:v`<path d="M6 6l12 12M18 6L6 18"/>`,minus:v`<path d="M5 12h14"/>`,restore:v`<path d="M4 12a8 8 0 108-8 8 8 0 00-6 2.7L4 9M4 4v5h5"/>`,moon:v`<path d="M20 14A8 8 0 1110 4a6 6 0 0010 10z"/>`};function m(e,t=""){return v`<svg class="ic ${t}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
    stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${Yi[e]}</svg>`}function C(e,t,n,i=!1){return r`<button
    class="tg ${e?"on":""}"
    role="switch"
    aria-checked=${e?"true":"false"}
    aria-label=${t}
    ?disabled=${i}
    @click=${s=>{s.stopPropagation(),n(!e)}}
  >
    <i></i>
  </button>`}function ce(e,t,n=!1){let i=(e.trim()[0]??"?").toUpperCase();return r`<span class="av ${n?"big":""}" aria-hidden="true"
    >${t?r`<img src=${t} alt="" />`:i}</span
  >`}function E(e,t,n,i,s,o,a=""){let l=c=>o(Math.min(i,Math.max(n,c)));return r`<div class="stepper" role="group" aria-label=${t}>
    <button class="ib" aria-label="Less" ?disabled=${e<=n} @click=${()=>l(e-s)}>
      ${m("minus")}
    </button>
    <span class="sv num" aria-live="polite">${e}${a?r`<small>${a}</small>`:u}</span>
    <button class="ib" aria-label="More" ?disabled=${e>=i} @click=${()=>l(e+s)}>
      ${m("plus")}
    </button>
  </div>`}function S(e,t,n,i){return r`<div class="segpick" role="radiogroup" aria-label=${i}>
    ${e.map(s=>r`<button
          role="radio"
          class=${s.value===t?"on":""}
          aria-checked=${s.value===t?"true":"false"}
          ?disabled=${s.disabled??!1}
          @click=${()=>n(s.value)}
        >
          ${s.label}
        </button>`)}
  </div>`}function k(e,t=u){return r`<div class="sec"><h3>${e}</h3>${t}</div>`}function R(e,t,n,i,s=!1){return r`<div class="selwrap">
    <select
      aria-label=${i}
      ?disabled=${s}
      @change=${o=>n(o.target.value)}
    >
      ${t.map(o=>r`<option value=${o.value} ?selected=${o.value===e}>${o.label}</option>`)}
    </select>
    ${m("down")}
  </div>`}var Zi=24,Ji=1500,te={key:null,startY:0,startValue:0},ne={key:"",text:"",at:0};function cn(e,t){return(e%t+t)%t}function le(e){return String(e).padStart(2,"0")}function Se(e,t,n,i,s=!1){let o=d=>i(cn(d,t)),a=d=>{let p=t===60?5:3,g={ArrowUp:1,ArrowDown:-1,PageUp:p,PageDown:-p};if(d.key in g)d.preventDefault(),o(e+g[d.key]);else if(d.key==="Home"||d.key==="End")d.preventDefault(),o(d.key==="Home"?0:t-1);else if(/^[0-9]$/.test(d.key)){d.preventDefault();let A=ne.key!==n||Date.now()-ne.at>Ji;ne.text=A?d.key:(ne.text+d.key).slice(-2),ne.key=n,ne.at=Date.now();let N=parseInt(ne.text,10);N<t&&o(N)}},l=d=>{te.key=n,te.startY=d.clientY,te.startValue=e,d.currentTarget.setPointerCapture(d.pointerId)},c=d=>{if(te.key!==n)return;let p=cn(te.startValue+Math.round((te.startY-d.clientY)/Zi),t);p!==e&&i(p)},f=()=>{te.key=null},h=d=>{d.preventDefault(),o(e+(d.deltaY<0?1:-1))};return r`<span
    class="tbox num ${s?"sm":""}"
    role="spinbutton"
    tabindex="0"
    aria-label=${n}
    aria-valuemin="0"
    aria-valuemax=${t-1}
    aria-valuenow=${e}
    aria-valuetext=${le(e)}
    @keydown=${a}
    @pointerdown=${l}
    @pointermove=${c}
    @pointerup=${f}
    @pointercancel=${f}
    @wheel=${h}
    >${le(e)}</span
  >`}function Qi(e){let t=/^(\d{1,2}):(\d{2})/.exec(e??"");return t?[Math.min(23,parseInt(t[1],10)),Math.min(59,parseInt(t[2],10))]:[0,0]}function de(e,t,n){let[i,s]=Qi(t);return r`<div class="trow24" role="group" aria-label=${e}>
    <span class="lbl">${e}</span>
    <span class="tboxes sm">
      ${Se(i,24,`${e}, hour`,o=>n(`${le(o)}:${le(s)}`),!0)}<span class="tsep sm num" aria-hidden="true">:</span>${Se(s,60,`${e}, minute`,o=>n(`${le(i)}:${le(o)}`),!0)}
    </span>
  </div>`}var wt=50,dn="wakeup-recent-entities",un=20;function fn(){try{let e=JSON.parse(window.localStorage.getItem(dn)??"[]");return Array.isArray(e)?e.filter(t=>typeof t=="string"):[]}catch{return[]}}function es(e){try{let t=[e,...fn().filter(n=>n!==e)].slice(0,un);window.localStorage.setItem(dn,JSON.stringify(t))}catch{}}function M(e,t){let n=e?.states?.[t]?.attributes.friendly_name;return typeof n=="string"&&n?n:t}function ts(e,t){let n=e?.entities?.[t],i=n?.area_id??(n?.device_id?e?.devices?.[n.device_id]?.area_id:null);return i?e?.areas?.[i]?.name??"":""}function ns(e,t){let n=e?.states??{},i=[];for(let[s,o]of Object.entries(n)){if(t&&!t(s,o.attributes,o.state))continue;let a=ts(e,s);i.push({value:s,name:M(e,s),detail:`${s} \xB7 ${o.state}`,words:`${s} ${a}`})}return i}var Te=class extends L{constructor(){super(...arguments);this.filter=null;this.value="";this.label="Entity";this.placeholder="Search";this.plain=!1;this.exclude=[];this.always=!1;this.query="";this.open=!1}all(){return(this.items??ns(this.source?.(),this.filter)).filter(i=>i.value===this.value||!this.exclude.includes(i.value))}found(n){let i=this.query.toLowerCase().split(/\s+/).filter(Boolean),s=n.filter(l=>{let c=`${l.name} ${l.value} ${l.words??""}`.toLowerCase();return i.every(f=>c.includes(f))}),o=fn(),a=l=>{if(l.value===this.value)return-1;let c=o.indexOf(l.value);return c<0?un:c};return s.sort((l,c)=>a(l)-a(c)||l.name.localeCompare(c.name))}closeLater(){window.setTimeout(()=>{this.renderRoot.activeElement||(this.open=!1)},200)}choose(n){es(n.value),this.value=n.value,this.query="",this.open=!1,this.dispatchEvent(new CustomEvent("picked",{detail:{value:n.value},bubbles:!0,composed:!0}))}row(n){let i=n.value===this.value;return r`<button
      class=${i?"sel":""}
      role="option"
      aria-selected=${i?"true":"false"}
      data-value=${n.value}
      @mousedown=${s=>s.preventDefault()}
      @blur=${()=>this.closeLater()}
      @click=${()=>this.choose(n)}
    >
      <span class="rl"><span class="pn">${n.name}</span><span class="s">${n.detail}</span></span>
      ${n.aside?r`<span class="aside">${n.aside}</span>`:u}
      ${i?m("check"):u}
    </button>`}render(){let n=this.all(),i=n.find(c=>c.value===this.value),s=this.open||!!this.query||this.always,o=s?this.found(n):[],a=o.slice(0,wt),l=c=>{c.key==="Escape"&&s?(c.stopPropagation(),this.query="",this.open=!1):c.key==="Enter"&&a.length?(c.preventDefault(),this.choose(a[0])):c.key==="ArrowDown"&&(c.preventDefault(),this.open=!0,this.updateComplete.then(()=>this.renderRoot.querySelector(".list button")?.focus()))};return r`<div class="field ${this.open?"focus":""}">
        ${m("search")}
        <input
          type="search"
          role="combobox"
          aria-label=${this.label}
          aria-expanded=${s?"true":"false"}
          autocomplete="off"
          spellcheck="false"
          placeholder=${i&&!this.open?i.name:this.placeholder}
          .value=${this.query}
          @focus=${()=>this.open=!0}
          @blur=${()=>this.closeLater()}
          @input=${c=>this.query=c.target.value}
          @keydown=${l}
        />
        ${s?r`<span class="count">${o.length} of ${n.length}</span>`:i?.aside&&!this.plain?r`<span class="aside">${i.aside}</span>`:u}
      </div>
      ${s?r`<div class="list" role="listbox" aria-label=${this.label}>
            ${a.map(c=>this.row(c))}
            ${o.length>wt?r`<div class="none">${o.length-wt} more: type more of the name.</div>`:u}
            ${o.length?u:r`<div class="none">Nothing matches.</div>`}
          </div>`:i&&!this.items?r`<div class="list">${this.row(i)}</div>`:u}`}};Te.properties={source:{attribute:!1},items:{attribute:!1},filter:{attribute:!1},value:{},label:{},placeholder:{},exclude:{attribute:!1},always:{type:Boolean},plain:{type:Boolean},query:{state:!0},open:{state:!0}},Te.styles=Y`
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
  `;customElements.get("wk-entity-picker")||customElements.define("wk-entity-picker",Te);var hn=new Map;function pn(e,t){let n=`${e}|${t}`,i=hn.get(n);if(!i){let s={hour:"2-digit",minute:"2-digit",hourCycle:"h23",timeZone:e};t&&(s.weekday="short");try{i=new Intl.DateTimeFormat("en-GB",s)}catch{delete s.timeZone,i=new Intl.DateTimeFormat("en-GB",s)}hn.set(n,i)}return i}function _(e,t){let n=typeof e=="string"?Date.parse(e):e;return Number.isNaN(n)?"--:--":pn(t,!1).format(n)}function kt(e,t){let n=typeof e=="string"?Date.parse(e):e;return pn(t,!0).formatToParts(n).find(s=>s.type==="weekday")?.value??""}function Fe(e,t){try{return new Intl.DateTimeFormat("en-CA",{timeZone:t}).format(e)}catch{return new Intl.DateTimeFormat("en-CA").format(e)}}function ue(e,t,n){let i=Date.parse(e);return Number.isNaN(i)?"":Fe(i,n)===Fe(t,n)?"today":Fe(i,n)===Fe(t+864e5,n)?"tomorrow":kt(i,n)}function is(e){let t=Math.max(0,Math.round(e/6e4));if(t<1)return"less than a minute";if(t<60)return`${t} min`;let n=Math.floor(t/60);if(n<24)return t%60?`${n} h ${t%60} min`:`${n} h`;let i=Math.floor(n/24);return n%24?`${i} d ${n%24} h`:`${i} d`}function bt(e,t){let n=Date.parse(e);return Number.isNaN(n)?"":`in ${is(n-t)}`}function mn(e,t){let n=Date.parse(e);return Number.isNaN(n)?0:Math.max(0,Math.floor((t-n)/6e4))}var je=[{day:"sun",letter:"S",short:"Sun"},{day:"mon",letter:"M",short:"Mon"},{day:"tue",letter:"T",short:"Tue"},{day:"wed",letter:"W",short:"Wed"},{day:"thu",letter:"T",short:"Thu"},{day:"fri",letter:"F",short:"Fri"},{day:"sat",letter:"S",short:"Sat"}],Ee=[{repeat:"every_day",label:"Every day",days:["sun","mon","tue","wed","thu","fri","sat"]},{repeat:"sun_thu",label:"Sun to Thu",days:["sun","mon","tue","wed","thu"]},{repeat:"fri_sat",label:"Fri, Sat",days:["fri","sat"]},{repeat:"mon_fri",label:"Mon to Fri",days:["mon","tue","wed","thu","fri"]},{repeat:"sat_sun",label:"Sat, Sun",days:["sat","sun"]},{repeat:"once",label:"Once",days:[]}];function fe(e,t){return e==="custom"?t:Ee.find(n=>n.repeat===e)?.days??[]}function Ve(e,t,n){if(e.repeat==="custom"){let s=new Set(e.days),o=je.filter(a=>s.has(a.day)).map(a=>a.short);return o.length?o.join(", "):"No days"}let i=Ee.find(s=>s.repeat===e.repeat);return e.repeat==="once"&&e.next?`Once, ${ue(e.next,t,n)}`:i?.label??e.repeat}var gn=["mon","tue","wed","thu","fri","sat","sun"];function Be(e){return e.filter(t=>t>=0&&t<7).map(t=>gn[t])}function vn(e){return e.map(t=>gn.indexOf(t)).filter(t=>t>=0).sort((t,n)=>t-n)}function I(e){let t=Math.abs(Math.round(e));return t<60?`${t} min`:t%60?`${Math.floor(t/60)} h ${t%60} min`:`${Math.floor(t/60)} h`}function Ce(e,t){return e?`${I(e)} ${e<0?"before":"after"} ${t}`:`At ${t}`}function he(e,t,n){let i=Date.parse(e);if(Number.isNaN(i))return"";let s=ue(e,t,n),o=_(i,n);return s==="today"?`${parseInt(o.slice(0,2),10)>=18?"Tonight":"Today"} ${o}`:`${s.charAt(0).toUpperCase()}${s.slice(1)} ${o}`}function wn(e,t){try{return new Intl.DateTimeFormat("en-GB",{weekday:"long",timeZone:t}).format(e)}catch{return new Intl.DateTimeFormat("en-GB",{weekday:"long"}).format(e)}}var ss=/\.(mp3|wav|caf|aiff?|aifc|ogg|oga|opus|flac|m4a|aac)$/i;function F(e){return!e||e==="random"?"Random":e.replace(ss,"")}function kn(e){if(e===null)return"length unknown";let t=Math.round(e);return`${Math.floor(t/60)}:${String(t%60).padStart(2,"0")}`}function bn(e){return e>=1e6?`${(e/1e6).toFixed(1)} MB`:`${Math.max(1,Math.round(e/1e3))} KB`}function K(e){return String(e).padStart(2,"0")}function x(e){return e.endsWith("s")?`${e}'`:`${e}'s`}function b(e){return e.length<=1?e.join(""):`${e.slice(0,-1).join(", ")} and ${e[e.length-1]}`}function W(e,t){return`${e} ${t}${e===1?"":"s"}`}function D(e){return e.snapshot?.hub.triggers??[]}function $(e,t){return t?D(e).find(n=>n.config.id===t):void 0}function ie(e,t){return t?e.snapshot?.hub.places.find(n=>n.id===t)?.name??null:null}function yn(e){return e.kind==="event"?"bolt":e.entity.startsWith("sun.")?"sun":"clock"}function xn(e,t){if(t.kind==="entity_time")return`Time from ${t.entity}${t.attribute?`, ${t.attribute}`:""}`;let n=t.trigger,i=Array.isArray(n.entity_id)?n.entity_id[0]:n.entity_id,s=M(e.hass,i??""),o=e.hass?.states?.[i??""]?.attributes.unit_of_measurement,a=typeof o=="string"&&o?` ${o}`:"",l;if(n.platform==="numeric_state")l=n.above!==void 0?`goes above ${n.above}${a}`:`goes below ${n.below}${a}`;else{let f=Array.isArray(n.to)?n.to.join(" or "):n.to;l=f?`changes to ${f}`:"changes"}let c=(n.for?.hours??0)*60+(n.for?.minutes??0);return`When ${s} ${l}${c?` for ${I(c)}`:""}`}function qe(e){let t=e.split(".")[0];return t==="light"?"light":t==="cover"?"cover":t==="climate"?"climate":t==="button"||t==="input_button"?"press":t==="script"?"script":t==="scene"?"scene":"on"}function De(e){switch(e.kind){case"light":return"sun";case"cover":return"blinds";case"climate":return"snow";case"press":return"button";case"script":return"script";case"scene":return"sun";default:return"power"}}function Pe(e){let t=e.config.kind==="light"?e.config.fade:null;return(t&&!t.minutes?e.summary.replace(/ over \d+ min$/,""):e.summary).replace(/(\d) (%|K|min)\b/g,"$1\xA0$2").replace(/(\d) %/g,"$1\xA0%")}function Ge(e){return e?`${I(e)} ${e<0?"before":"after"}`:"at the alarm"}function An(e,t){let n=t.config.when;if(n.kind==="clock")return"Set time";if(t.held)return Ce(t.offset??n.offset,$(e,n.trigger)?.config.label??"its trigger");let i=t.effective.trigger_name??$(e,n.trigger)?.name??"a deleted trigger",s=t.effective.trigger&&t.effective.trigger!==n.trigger?" (your place)":"";return Ce(t.offset??n.offset,`${i}${s}`)}function Re(e,t,n,i=t.place){let s=$(e,n),o=s?.config;if(!o||!o.place||!i||o.place===i)return{trigger:s,held:null};let a=o.label.trim().toLowerCase(),l=D(e).find(c=>c.config.place===i&&c.config.kind===o.kind&&c.config.label.trim().toLowerCase()===a);return l?{trigger:l,held:null}:{trigger:void 0,held:`Off in ${ie(e,i)??"this place"}: no ${o.label} trigger there`}}function _n(e,t,n){return t.alarms.filter(i=>i.config.when.kind==="trigger"&&!!Re(e,t,i.config.when.trigger,n).held)}function $t(e,t){let n=t.config.when;return n.kind==="trigger"&&$(e,n.trigger)?.config.kind==="event"}function Sn(e,t){let n=t.config.actions.map(s=>e.actions.find(o=>o.config.id===s.action)?.config.name).filter(s=>!!s),i=t.effective.devices_text.replace(/^Rings on /,"");return n.length?`${i} \xB7 ${n.length===1?n[0]:W(n.length,"action")}`:i}function Tn(e,t,n){if(!n.held)return null;let i=n.config.when,s=i.kind==="trigger"?$(e,i.trigger)?.config.label:void 0,o=ie(e,t.place);return s&&o?`Off in ${o}: no ${s} trigger there`:`Off: ${n.held}`}var Ke=6e4,$n=864e5;function Xe(e,t,n){let i=n.id?t.alarms.find(f=>f.config.id===n.id):void 0;if(n.whenKind==="clock"){let f=`${K(n.hour)}:${K(n.minute)}`,h=fe(n.repeat,n.days),d=i&&i.repeat===n.repeat&&h.join()===fe(i.repeat,i.days).join();if(i?.next&&i.config.when.kind==="clock"&&i.time===f&&d)return Date.parse(i.next);let p=Math.ceil((e.now+1)/Ke)*Ke,g=!1;for(let N=0;N<1500&&!g;N++)_(p,e.zone)===f?g=!0:p+=Ke;if(!g)return null;if(!h.length)return p;let A=new Set(h);for(let N=0;N<8;N++,p+=$n)if(A.has(kt(p,e.zone).toLowerCase().slice(0,3)))return p;return null}let{trigger:s,held:o}=Re(e,t,n.trigger);if(o||!s||s.config.kind==="event"||!s.next)return null;let a=n.before?-n.offset:n.offset,c=i&&i.config.when.kind==="trigger"&&i.config.when.trigger===n.trigger&&i.offset===a&&i.next?Date.parse(i.next):Date.parse(s.next)+a*Ke;for(;c<e.now;)c+=$n;return c}function os(e,t){let n=t.next;if(!n)return"No alarm set";let i=[n.name,`${n.estimated?"about ":""}${bt(n.time,e.now)}`];return n.devices.length&&i.push(n.devices.join(", ")),i.join(" \xB7 ")}function as(e,t){let n=t.next;return r`<div class="hero">
    <div class="hero-l">Next alarm</div>
    <div class="hero-t num">${n?_(n.time,e.zone):"--:--"}</div>
    <div class="hero-s">${os(e,t)}</div>
  </div>`}function rs(e,t){if(t.held)return"--:--";if(t.config.when.kind==="clock")return t.time;if($t(e,t))return"On event";if(t.next)return _(t.next,e.zone);let n=$(e,t.effective.trigger??t.trigger);return n?.next?_(Date.parse(n.next)+t.offset*6e4,e.zone):"--:--"}function ls(e,t){let n=Ve(t,e.now,e.zone);if(!$t(e,t))return n;let i=t.config.window;return i?`${i.after} to ${i.before}`:n}function En(e,t,n,i=!1){let s=`alarm:${n.config.id}`,o=e.val(s,n.enabled),a=n.config.name||"Alarm",l=rs(e,n),c=l==="On event",f=n.config.when,h=f.kind==="trigger"&&!$(e,f.trigger),d=n.error??Tn(e,t,n)??(h?"Its trigger was deleted: choose another one.":null);return r`<div class="row al ${o&&!n.held?"":"off"}">
    <button
      class="rl rowbtn"
      data-alarm=${n.config.id}
      aria-label="Edit ${a} ${l}"
      @click=${()=>e.openEditor(n.config.id)}
    >
      <span class="t num ${c?"ev":""}">${l}${n.estimated&&!c?r`<small> about</small>`:u}</span>
      <span class="s"><b class="nm">${a}</b> · ${ls(e,n)}</span>
      ${i?u:r`<span class="s2">${m(f.kind==="clock"?"clock":"bolt")} ${An(e,n)}</span>
            <span class="s2">${m("bell")} ${Sn(t,n)}</span>`}
      ${d?r`<span class="s2 warn">${m("info")} ${d}</span>`:u}
    </button>
    ${C(o,`${a} on`,p=>{e.pending={...e.pending,[s]:p},e.call("wakeup/alarm/update",{person:t.id,alarm:n.config.id,changes:{enabled:p}})})}
  </div>`}function Cn(e,t){let n=t.trash.length,i=e.val("alarms_on",t.defaults.alarms_on);return r`
    ${as(e,t)}
    ${k("Alarms",r`<span class="links">
        ${n?r`<button class="lnk" data-action="restore" @click=${()=>e.sheet="restore"}>Restore</button
              ><span class="dot-sep" aria-hidden="true">·</span>`:u}
        <button class="lnk" data-action="add-alarm" @click=${()=>e.openEditor(null)}>+ Add alarm</button>
      </span>`)}
    ${i?u:r`<div class="hint warnbox">All of ${t.name}'s alarms are switched off (Settings).</div>`}
    ${t.alarms.length?r`<div class="card">${t.alarms.map(s=>En(e,t,s))}</div>`:r`<div class="card pad s">No alarms yet. An alarm rings at a clock time or at a trigger, such as a prayer time.</div>`}
  `}function Dn(e,t){let n=t.next;return r`<div class="bed">
    <section class="bl" aria-label="Clock">
      <div class="prow">
        ${e.people.map(i=>r`<button
              class="pc ${i.id===t.id?"sel":""}"
              aria-pressed=${i.id===t.id?"true":"false"}
              @click=${()=>e.pick(i.id)}
            >
              ${ce(i.name,i.picture)}<b>${i.name}</b>
            </button>`)}
      </div>
      <div class="b-clock num">${_(e.now,e.zone)}</div>
      <div class="b-next">
        ${n?`Next: ${n.name} ${_(n.time,e.zone)} \xB7 ${bt(n.time,e.now)}`:"No alarm set"}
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
              ${t.alarms.map(i=>En(e,t,i,!0))}
              ${t.alarms.length?u:r`<div class="row s">No alarms yet.</div>`}
            </div>`:e.renderTab(t)}
      </div>
    </section>
  </div>`}var Pn=new Set(["unavailable","unknown"]),cs=400;function T(e){return typeof e=="string"?e:typeof e=="number"?String(e):""}function q(e){let t=e.entity_id;return Array.isArray(t)?T(t[0]):T(t)}function yt(e){let t=e.for;return t?(t.hours??0)*60+(t.minutes??0):0}function xt(e){return(Array.isArray(e.state)?e.state:[e.state]).map(T).filter(Boolean)}function At(e,t,n){let i=e.hass?.states?.[t];if(!i||!e.hass?.formatEntityState)return n;try{return e.hass.formatEntityState(i,n)||n}catch{return n}}function Ye(e){return e.condition_sets.find(t=>t.default)??e.condition_sets.find(t=>t.config.id===e.default_set)}function Ze(e){return e?{condition:e.config.condition,conditions:e.config.conditions}:{condition:"and",conditions:[]}}function ds(e,t){return t&&"set"in t?Ze(e.condition_sets.find(n=>n.config.id===t.set)??Ye(e)):t??Ze(Ye(e))}function U(e,t){let n=s=>M(e.hass,s),i=s=>yt(s)?` for ${I(yt(s))}`:"";switch(t.condition){case"state":{let s=q(t);return`${n(s)} is ${xt(t).map(o=>At(e,s,o)).join(" or ")}${i(t)}`}case"not":{let s=t.conditions?.[0];if(s?.condition==="state"){let o=q(s);return`${n(o)} is not ${xt(s).map(a=>At(e,o,a)).join(" or ")}${i(s)}`}return"Not: a condition"}case"numeric_state":{let s=[];return t.above!==void 0&&s.push(`above ${T(t.above)}`),t.below!==void 0&&s.push(`below ${T(t.below)}`),`${n(q(t))} is ${s.join(" and ")}`}case"zone":return`${n(q(t))} is at ${n(T(t.zone))}`;case"time":{let s=(l,c)=>{let f=T(l);return f?/^\d\d:\d\d/.test(f)?f.slice(0,5):`the time of ${n(f)}`:c},o=Array.isArray(t.weekday)?t.weekday.map(T):t.weekday?[T(t.weekday)]:[],a=o.length?` on ${o.map(l=>l.charAt(0).toUpperCase()+l.slice(1,3)).join(", ")}`:"";return`Between ${s(t.after,"00:00")} and ${s(t.before,"24:00")}${a}`}default:return`A ${t.condition} condition`}}function us(e){if(e.condition==="time")return"clock";if(e.condition==="zone")return"pin";let t=e.condition==="not"?e.conditions?.[0]:e,n=t?q(t):"";return n.startsWith("climate.")?"snow":e.condition==="numeric_state"?"gauge":n.includes("bed")?"bed":"moon"}function zn(e){if(e.condition==="not")return e.conditions?.flatMap(zn)??[];let t=e.entity_id;return(Array.isArray(t)?t:[t]).map(T).filter(Boolean)}function fs(e,t,n,i){let s=zn(n);if(!s.length)return null;for(let o of i){let a=t.actions.find(l=>l.config.id===o)?.config;if(a&&s.every(l=>a.entities.includes(l))){let l=M(e.hass,s[0]);return`${a.name} changes ${l}, so ${l} is checked once, just before ${a.name} runs.`}}return null}function G(e,t,n,i,s,o=[],a="No conditions: always counts as asleep."){let l=!s,c=[];return r`<div class="conds ${l?"greyed":""}">
    ${l?n.conditions.length>1?r`<div class="s">${n.condition==="and"?"All of these:":"Any of these:"}</div>`:u:S([{value:"and",label:"All of these"},{value:"or",label:"Any of these"}],n.condition,f=>s?.({...n,condition:f}),"All or any")}
    ${n.conditions.map((f,h)=>{let d=fs(e,t,f,o);return d&&c.push(d),r`<div class="crow">
        <button
          class="rowbtn crow-b"
          ?disabled=${l}
          aria-label="Change: ${U(e,f)}"
          @click=${()=>Rn(e,i,f,h)}
        >
          ${m(us(f),"acc")}
          <span class="pn">${U(e,f)}</span>
          ${d?r`<span class="tag">checked once</span>`:u}
        </button>
        ${l?u:r`<button
              class="ib"
              aria-label="Remove: ${U(e,f)}"
              @click=${()=>s?.({...n,conditions:n.conditions.filter((p,g)=>g!==h)})}
            >
              ${m("close")}
            </button>`}
      </div>`})}
    ${n.conditions.length?u:r`<div class="s pad-v">${a}</div>`}
    ${l?u:r`<button class="lnk" data-action="add-condition" @click=${()=>Rn(e,i,null,null)}>
          ${m("plus")} Add a condition
        </button>`}
    ${c.map(f=>r`<div class="s">${f}</div>`)}
  </div>`}function Rn(e,t,n,i){let s=e.person,o={where:t,index:i,kind:"state",entity:"",negate:!1,states:[],other:null,known:null,forMinutes:0,above:"",below:"",person:s?.person??"",zone:e.snapshot?.hub.home_zone??"zone.home",after:"21:00",before:"12:00",check:null,foreign:null};if(n){let a=n.condition==="not"?n.conditions?.[0]??n:n;a.condition==="state"?Object.assign(o,{kind:"state",entity:q(a),negate:n.condition==="not",states:xt(a),forMinutes:yt(a)}):n.condition==="numeric_state"?Object.assign(o,{kind:"numeric",entity:q(n),above:T(n.above),below:T(n.below)}):n.condition==="zone"?Object.assign(o,{kind:"zone",person:q(n),zone:T(n.zone)}):n.condition==="time"&&(n.weekday!==void 0||![n.after,n.before].every(l=>l===void 0||/^\d\d:\d\d/.test(T(l))))?(o.kind="time",o.foreign=U(e,n)):n.condition==="time"?Object.assign(o,{kind:"time",after:T(n.after).slice(0,5)||"00:00",before:T(n.before).slice(0,5)||"23:59"}):o.foreign=U(e,n)}e.condDraft=o,e.sheet="condition",Ln(e),o.entity&&o.kind==="state"&&Nn(e,o.entity)}var _t=new Map;async function Nn(e,t){let n=_t.get(t);if(!n)try{let s=await e.hass?.callWS({type:"wakeup/entity/states",entity_id:t});n=s?.states??St(e,t),s&&_t.set(t,n)}catch{n=St(e,t)}let i=e.condDraft;i&&i.entity===t&&(e.condDraft={...i,known:n})}function hs(e){let t=e.other?.trim();return[...new Set([...e.states,...t?[t]:[]])]}function In(e){switch(e.kind){case"state":{let t=hs(e);if(!e.entity||!t.length)return null;let n={condition:"state",entity_id:e.entity,state:t.length===1?t[0]:t};return e.forMinutes>0&&(n.for={minutes:e.forMinutes}),e.negate?{condition:"not",conditions:[n]}:n}case"numeric":{if(!e.entity||e.above===""&&e.below==="")return null;let t={condition:"numeric_state",entity_id:e.entity};return e.above!==""&&!Number.isNaN(Number(e.above))&&(t.above=Number(e.above)),e.below!==""&&!Number.isNaN(Number(e.below))&&(t.below=Number(e.below)),"above"in t||"below"in t?t:null}case"zone":return e.person&&e.zone?{condition:"zone",entity_id:e.person,zone:e.zone}:null;case"time":return e.after&&e.before&&e.after!==e.before?{condition:"time",after:e.after,before:e.before}:null}}var Mn;function Ln(e){return window.clearTimeout(Mn),new Promise(t=>{Mn=window.setTimeout(async()=>{let n=e.condDraft,i=e.person,s=n?In(n):null;if(!n||!i||!s){n&&(e.condDraft={...n,check:null}),t();return}try{let a=(await e.hass?.callWS({type:"wakeup/conditions/check",person:i.id,conditions:{condition:"and",conditions:[s]}}))?.items[0],l=a?.result,c=l==null?"unknown (left out)":l?"true":"false";e.condDraft===n&&(e.condDraft={...n,check:`Right now: ${a?.text??U(e,s)}: ${c}.`})}catch(o){let a=o&&typeof o=="object"&&"message"in o?String(o.message):"";e.condDraft===n&&(e.condDraft={...n,check:`Home Assistant refuses it: ${a}`})}t()},cs)})}function P(e,t){e.condDraft&&(e.condDraft={...e.condDraft,...t},Ln(e))}function St(e,t){let n=e.hass?.states?.[t];if(!n)return["on","off"];let i=t.split(".")[0],s=n.attributes,o;return i==="climate"&&Array.isArray(s.hvac_modes)?o=s.hvac_modes.map(T):(i==="input_select"||i==="select")&&Array.isArray(s.options)?o=s.options.map(T):i==="person"||i==="device_tracker"?o=["home","not_home"]:i==="media_player"?o=["playing","paused","idle","off"]:i==="cover"?o=["open","closed"]:i==="lock"?o=["locked","unlocked"]:o=["on","off"],!Pn.has(n.state)&&!o.includes(n.state)&&(o=[...o,n.state]),o.filter(a=>a&&!Pn.has(a))}var ps=(e,t,n)=>!Number.isNaN(Number(n))||typeof t.unit_of_measurement=="string";function Wn(e,t=!1){let n=e.condDraft,i=e.person;if(!n||!i)return;let s=t?null:In(n);if(!t&&!s){e.toast("Fill in the condition first");return}let o=a=>{let l=[...a.conditions];return n.index===null?s&&l.push(s):s?l[n.index]=s:l.splice(n.index,1),{...a,conditions:l}};if(n.where==="alarm"&&e.draft)e.draft={...e.draft,conditions:o(ds(i,e.draft.conditions))};else if(n.where==="entry"&&e.entDraft){let a=e.entDraft.entry,l=a.conditions&&!("set"in a.conditions)?a.conditions:{condition:"and",conditions:[]};e.entDraft={...e.entDraft,entry:{...a,conditions:o(l)}}}else if(n.where==="set"&&e.setDraft){let a=o(e.setDraft);e.setDraft={...e.setDraft,conditions:a.conditions}}e.closeSheet()}function ms(e){e.closeSheet()}function Un(e){let t=e.condDraft;if(!t)return r``;let n=e.person,i=[{value:"state",label:"Entity state"},{value:"numeric",label:"Number"},{value:"zone",label:"At a place (zone)"},{value:"time",label:"Time window"}],s;if(t.kind==="state"){let o=t.entity?t.known??St(e,t.entity):[],a=[...new Set([...o,...t.states])],l=h=>P(e,{states:t.states.includes(h)?t.states.filter(d=>d!==h):[...t.states,h]}),c=e.hass?.states?.[t.entity],f=!!c&&typeof c.attributes.unit_of_measurement=="string"&&!Number.isNaN(Number(c.state));s=r`<span class="lbl">Entity</span>
      <wk-entity-picker
        label="Entity"
        .source=${e.states}
        .filter=${null}
        .value=${t.entity}
        @picked=${h=>{let d=h.detail.value;P(e,{entity:d,states:[],other:null,known:_t.get(d)??null}),Nn(e,d)}}
      ></wk-entity-picker>
      ${f?r`<div class="s">${M(e.hass,t.entity)} is a number:
            <button class="lnk inl" @click=${()=>P(e,{kind:"numeric"})}>compare it as a Number</button>.</div>`:u}
      <span class="lbl">Is</span>
      ${S([{value:"is",label:"is"},{value:"not",label:"is not"}],t.negate?"not":"is",h=>P(e,{negate:h==="not"}),"Is or is not")}
      ${t.entity?r`<div class="chips" role="group" aria-label="States">
              ${a.map(h=>{let d=t.states.includes(h);return r`<button class="rep ${d?"on":""}" aria-pressed=${d?"true":"false"} data-state=${h} @click=${()=>l(h)}>
                  ${At(e,t.entity,h)}
                </button>`})}
              <button
                class="rep dash ${t.other!==null?"on":""}"
                aria-pressed=${t.other!==null?"true":"false"}
                data-action="other-value"
                @click=${()=>P(e,{other:t.other===null?"":null})}
              >
                Other value
              </button>
            </div>
            ${t.other!==null?r`<input class="in" aria-label="Other value" placeholder="The state as Home Assistant stores it" .value=${t.other}
                  @input=${h=>P(e,{other:h.target.value})} />`:u}
            <div class="s">
              ${t.known===null?"Reading the entity's states\u2026 ":""}States from the entity's own list and the last 10 days. Pick more than
              one for "any of these".
            </div>`:r`<div class="s">Choose an entity: its states show here.</div>`}
      <span class="lbl">For at least</span>
      ${E(t.forMinutes,"For at least, minutes",0,240,1,h=>P(e,{forMinutes:h}),"min")}`}else if(t.kind==="numeric")s=r`<span class="lbl">Entity</span>
      <wk-entity-picker
        label="Entity with a number"
        .source=${e.states}
        .filter=${ps}
        .value=${t.entity}
        @picked=${o=>P(e,{entity:o.detail.value})}
      ></wk-entity-picker>
      <div class="grid2">
        <label class="f"
          ><span class="lbl">Above</span
          ><input class="in" inputmode="decimal" .value=${t.above} @input=${o=>P(e,{above:o.target.value.trim()})}
        /></label>
        <label class="f"
          ><span class="lbl">Below</span
          ><input class="in" inputmode="decimal" .value=${t.below} @input=${o=>P(e,{below:o.target.value.trim()})}
        /></label>
      </div>
      <div class="s">Fill in one or both.</div>`;else if(t.kind==="zone")s=r`<span class="lbl">Person</span>
      <wk-entity-picker
        label="Person"
        .source=${e.states}
        .filter=${o=>o.startsWith("person.")||o.startsWith("device_tracker.")}
        .value=${t.person}
        @picked=${o=>P(e,{person:o.detail.value})}
      ></wk-entity-picker>
      <span class="lbl">Zone</span>
      <wk-entity-picker
        label="Zone"
        .source=${e.states}
        .filter=${o=>o.startsWith("zone.")}
        .value=${t.zone}
        @picked=${o=>P(e,{zone:o.detail.value})}
      ></wk-entity-picker>
      <div class="s">For example ${n?x(n.name):"the person's"} phone at Home: away means no ring.</div>`;else{let o=t.before<t.after;s=r`${de("From",t.after,a=>P(e,{after:a}))} ${de("Until",t.before,a=>P(e,{before:a}))}
      <div class="s">
        ${t.after===t.before?"From and Until must differ.":o?`Crosses midnight: from ${t.after} in the evening until ${t.before} the next day.`:`From ${t.after} until ${t.before} the same day.`}
      </div>`}return r`<div class="ebar sh">
      <button class="lnk" @click=${()=>ms(e)}>Cancel</button>
      <h2>${t.index===null?"Add condition":"Change condition"}</h2>
      <button class="lnk strong" data-action="save-condition" @click=${()=>Wn(e)}>${t.index===null?"Add":"Done"}</button>
    </div>
    <div class="form-sheet">
      <span class="lbl">Kind</span>
      <div class="chips" role="radiogroup" aria-label="Kind">
        ${i.map(o=>r`<button
              class="rep ${t.kind===o.value?"on":""}"
              role="radio"
              aria-checked=${t.kind===o.value?"true":"false"}
              @click=${()=>P(e,{kind:o.value})}
            >
              ${o.label}
            </button>`)}
      </div>
      ${t.foreign?r`<div class="hint warnbox">"${t.foreign}" was made outside this view and cannot be shown here. Saving replaces it with the condition below; Cancel keeps it.</div>`:u}
      ${s}
      ${t.check?r`<div class="s now">${t.check}</div>`:u}
      ${t.index!==null?r`<button class="danger" @click=${()=>Wn(e,!0)}>${m("trash")} Remove condition</button>`:u}
    </div>`}var gs=40,vs=30,ws=400;function Fn(){let e=crypto.getRandomValues(new Uint8Array(4));return Array.from(e,t=>t.toString(16).padStart(2,"0")).join("")}function ks(e){let t=e.used_by.filter(s=>!s.action).length,n=e.used_by.filter(s=>s.action).length,i=[t?W(t,"alarm"):"",n?W(n,"alarm action"):""].filter(Boolean);return i.length?`Used by ${i.join(" and ")}`:"Not used"}function bs(e){return[...new Set(e.used_by.map(t=>t.name||"Alarm"))]}function jn(e){return e.condition_sets.map(t=>structuredClone(t.config))}async function Vn(e,t,n,i,s){let o=await e.call("wakeup/condition_sets/set",{person:t.id,sets:n,default_set:i});if(!o)return!1;$s(e,t,n);let a=Array.isArray(o.copied)?o.copied:[];return e.toast(a.length?`${s}. ${b(a)} keep${a.length===1?"s":""} a copy of it.`:s),!0}function $s(e,t,n){let i=new Map(t.condition_sets.filter(o=>!n.some(a=>a.id===o.config.id)).map(o=>[o.config.id,o.config]));if(!i.size)return;let s=o=>{let a=o&&"set"in o?i.get(o.set):void 0;return a?{condition:a.condition,conditions:structuredClone(a.conditions)}:o};e.draft&&(e.draft={...e.draft,conditions:s(e.draft.conditions),actions:e.draft.actions.map(o=>({...o,conditions:s(o.conditions)}))}),e.entDraft&&(e.entDraft={...e.entDraft,entry:{...e.entDraft.entry,conditions:s(e.entDraft.entry.conditions)}})}async function Qe(e,t,n,i){let s=n.trim();if(!s)return e.toast("Give the set a name first"),null;if(t.condition_sets.some(l=>l.config.name.toLowerCase()===s.toLowerCase()))return e.toast(`There is a set called ${s} already`),null;let o=Fn(),a=[...jn(t),{id:o,name:s,condition:i.condition,conditions:structuredClone(i.conditions)}];return await Vn(e,t,a,t.default_set,`Saved ${s}`)?o:null}function Bn(e,t){let n=e.mayChange(t),i=t.condition_sets.length>=vs;return r`${k("Condition sets",n&&!i?r`<button class="lnk" data-action="new-set" @click=${()=>Je(e,null)}>+ New set</button>`:u)}
    <div class="card">
      ${t.condition_sets.map(s=>r`<button class="row rowbtn" data-set=${s.config.id} ?disabled=${!n} @click=${()=>Je(e,s.config.id)}>
            <span class="dk">${m(s.default?"bed":"check","acc")}</span>
            <span class="rl">
              <span class="pn">${s.config.name} ${s.default?r`<span class="tag on">Default</span>`:u}</span>
              <span class="s">${s.config.conditions.length?s.text:"No conditions: always true"}</span>
              ${s.error?r`<span class="s2 warn">${s.error}</span>`:r`<span class="s2">${ks(s)}</span>`}
            </span>
            ${n?m("chev"):u}
          </button>`)}
    </div>
    <div class="hint">
      Each alarm uses ${x(t.name)} default set, another set, or its own conditions. Action entries can use a set too.
    </div>`}function Je(e,t){let n=e.person;if(!n||!e.mayChange(n))return;let i=t?n.condition_sets.find(s=>s.config.id===t):void 0;t&&!i||(e.setDraft=i?{id:i.config.id,name:i.config.name,condition:i.config.condition,conditions:structuredClone(i.config.conditions),makeDefault:i.default,check:null}:{id:null,name:"",condition:"and",conditions:[],makeDefault:!1,check:null},e.sheet="set",et(e))}function Tt(e,t){e.setDraft&&(e.setDraft={...e.setDraft,...t},("condition"in t||"conditions"in t)&&et(e))}var Hn;function et(e){return window.clearTimeout(Hn),new Promise(t=>{Hn=window.setTimeout(async()=>{let n=e.setDraft,i=e.person;if(!n||!i)return t();if(!n.conditions.length)return e.setDraft={...n,check:"Right now: true (no conditions)."},t();try{let s=await e.hass?.callWS({type:"wakeup/conditions/check",person:i.id,conditions:{condition:n.condition,conditions:n.conditions}});if(s&&e.setDraft?.conditions===n.conditions&&e.setDraft.condition===n.condition){let o=s.items.filter(c=>c.result===!1).map(c=>c.text),a=s.items.filter(c=>c.result===null).map(c=>c.text),l=s.result?a.length?`. Unknown, left out: ${b(a)}`:"":o.length?`. False now: ${b(o)}`:"";e.setDraft={...e.setDraft,check:`Right now: ${s.result?"true":"false"}${s.assumed?" (assumed)":""}${l}.`}}}catch(s){let o=s&&typeof s=="object"&&"message"in s?String(s.message):"";e.setDraft&&(e.setDraft={...e.setDraft,check:`Home Assistant refuses it: ${o}`})}t()},ws)})}async function On(e,t=!1){let n=e.setDraft,i=e.person;if(!n||!i)return;let s=n.name.trim();if(!t){if(!s)return e.toast("Give the set a name first");if(i.condition_sets.some(d=>d.config.id!==n.id&&d.config.name.toLowerCase()===s.toLowerCase()))return e.toast(`There is a set called ${s} already`)}let o=n.id??Fn(),a={id:o,name:s,condition:n.condition,conditions:structuredClone(n.conditions)},l=jn(i),c;t?c=l.filter(d=>d.id!==n.id):n.id?c=l.map(d=>d.id===n.id?a:d):c=[...l,a];let f=!t&&n.makeDefault?o:i.default_set,h=t?`Deleted ${s||"the set"}`:n.id?`Saved ${s}`:`Added ${s}`;await Vn(e,i,c,f,h)&&e.closeSheet()}function Kn(e){let t=e.setDraft,n=e.person;if(!t||!n)return r``;let i=t.id?n.condition_sets.find(l=>l.config.id===t.id):void 0,s=!!i?.default,o=i?bs(i):[],a={condition:t.condition,conditions:t.conditions};return r`<div class="ebar sh">
      <button class="lnk" @click=${()=>e.closeSheet()}>Cancel</button>
      <h2>${t.id?"Condition set":"New condition set"}</h2>
      <button class="lnk strong" data-action="save-set" @click=${()=>{On(e)}}>Save</button>
    </div>
    <div class="form-sheet">
      <label class="lbl" for="wk-setname">Name</label>
      <input id="wk-setname" class="in" maxlength=${gs} placeholder="Asleep, At home, Lie-in" .value=${t.name}
        @input=${l=>Tt(e,{name:l.target.value})} />
      <div class="f row0 tight">
        <span class="rl"><span class="pn">${x(n.name)} default</span>
          <span class="s">${s?"Alarms that do not choose a set use this one.":"Alarms that do not choose a set use the default."}</span></span>
        ${C(t.makeDefault,`${x(n.name)} default`,l=>Tt(e,{makeDefault:l}),s)}
      </div>
      ${G(e,n,a,"set",l=>Tt(e,{condition:l.condition,conditions:l.conditions}),[],"No conditions: always true.")}
      ${i?.error?r`<div class="s warn">${i.error}</div>`:u}
      ${t.check?r`<div class="s now" data-check>${t.check}</div>`:u}
      ${i?r`<div class="s">
            ${o.length?`Used by ${b(o)}. A change here changes ${o.length===1?"it":o.length===2?"both":`all ${o.length}`}.`:"Not used by any alarm yet."}
          </div>`:u}
      ${t.id?r`<button class="danger" data-action="delete-set" ?disabled=${s} @click=${()=>{On(e,!0)}}>
              ${m("trash")} Delete set
            </button>
            ${s?r`<div class="hint c">The default set cannot be deleted; make another set the default first.</div>`:o.length?r`<div class="hint c">Deleting it gives ${b(o)} ${o.length===1?"its own copy":"their own copies"}, so nothing rings differently.</div>`:u}`:u}
    </div>`}var ys=720,Et="__custom";function Ct(e){return e.when??(e.offset>0?"always":"asleep")}function Dt(e,t){return t.whenKind==="trigger"&&$(e,t.trigger)?.config.kind==="event"}function xs(e,t,n){return n?"set"in n?t.condition_sets.find(i=>i.config.id===n.set)?.config.name??"a deleted set":n.conditions.length>1?W(n.conditions.length,"condition"):n.conditions[0]?U(e,n.conditions[0]):"":""}function As(e,t,n,i=!1){let s=Ct(n)==="asleep"?"only while asleep":"always",o=xs(e,t,n.conditions);return[Ge(i&&n.offset<0?0:n.offset),s,o].filter(Boolean).join(" \xB7 ")}function Gn(e,t,n){let i=n.actions.map(a=>({entry:a,view:t.actions.find(l=>l.config.id===a.action)})).filter(a=>!!a.view),s=t.actions.filter(a=>!n.actions.some(l=>l.action===a.config.id)),o=t.alarms.filter(a=>a.config.id!==n.id&&a.config.actions.length);return r`${k("Actions",s.length?r`<button class="lnk" data-action="add-alarm-action" @click=${()=>e.sheet="pick-action"}>+ Add action</button>`:u)}
    <div class="card">
      ${i.map(({entry:a,view:l})=>r`<button class="row rowbtn" data-entry=${a.action} @click=${()=>Pt(e,a,!1)}>
            <span class="dk">${m(De(l.config),"acc")}</span>
            <span class="rl">
              <span class="pn">${l.config.name}</span>
              <span class="s">${As(e,t,a,Dt(e,n))}</span>
              ${l.on?u:r`<span class="s2 warn">Off for every alarm (Actions)</span>`}
            </span>
            ${m("chev")}
          </button>`)}
      ${i.length?u:r`<div class="row s">
            ${t.actions.length?"No actions for this alarm.":"No actions yet: make them in Actions (lights, covers, heating)."}
          </div>`}
    </div>
    ${o.length?r`<button class="lnk below" data-action="copy-actions" @click=${()=>e.sheet="copy-actions"}>
          ${m("copy")} Copy actions from another alarm
        </button>`:u}`}function Pt(e,t,n){e.entDraft={entry:structuredClone(t),added:n},e.sheet="alarm-action"}function pe(e,t){let n=e.entDraft;n&&(e.entDraft={...n,entry:{...n.entry,...t}})}function qn(e,t=!1){let n=e.entDraft,i=e.draft;if(!n||!i)return;let s=n.entry.action,o;t?o=i.actions.filter(a=>a.action!==s):i.actions.some(a=>a.action===s)?o=i.actions.map(a=>a.action===s?n.entry:a):o=[...i.actions,n.entry],e.draft={...i,actions:o},e.closeSheet()}function _s(e,t,n,i,s){let o=Ct(i)==="asleep",a=i.conditions,l=a?"set"in a?`the set ${t.condition_sets.find(j=>j.config.id===a.set)?.config.name??"(deleted)"} holds`:a.conditions.length?a.conditions.length===1?U(e,a.conditions[0]):a.condition==="and"?"its conditions hold":"one of its conditions holds":"":"",c=[o?`${t.name} is asleep`:"",l].filter(Boolean),f=c.length?` if ${c.join(" and ")}`:"",h=Dt(e,n),d=h&&i.offset<0?0:i.offset,p=h?null:Xe(e,t,n),g;if(p===null)g=d?`Runs ${Ge(d)}`:"Runs when the alarm rings";else{let j=p+d*6e4;g=`Runs at ${_(j,e.zone)} ${ue(new Date(j).toISOString(),e.now,e.zone)}`}let A=s?.config,N=A?.kind==="light"&&A.fade?A.fade.minutes?` The fade takes ${I(A.fade.minutes)}.`:d<0?` The fade takes the ${I(-d)}.`:" The fade takes 15 min.":"";return`${g}${f}.${N}${o?"":" It runs even when the alarm does not ring."}`}function Ss(e,t,n,i){if(!i)return[];let s=n.conditions,o=s&&!("set"in s)?s.conditions:t.condition_sets.find(c=>s&&"set"in s?c.config.id===s.set:c.default)?.config.conditions??[],a=c=>{if(c.condition==="not")return(c.conditions??[]).flatMap(a);let f=c.entity_id;return(Array.isArray(f)?f:[f]).filter(h=>typeof h=="string"&&!!h)},l=o.flatMap(a).filter(c=>i.config.entities.includes(c));return[...new Set(l)].map(c=>M(e.hass,c))}function Xn(e){let t=e.entDraft,n=e.person,i=e.draft;if(!t||!n||!i)return r``;let s=t.entry,o=n.actions.find(w=>w.config.id===s.action),a=o?.config.name??"Action",l=i.name.trim()||(i.whenKind==="trigger"?$(e,i.trigger)?.config.label??"this alarm":"this alarm"),c=Dt(e,i),f=s.offset<0?"before":s.offset>0?"after":"at",h=Math.abs(s.offset)||15,d=s.conditions,p=d?"set"in d?d.set:Et:"",g=d&&!("set"in d)?d:null,A=d&&"set"in d?n.condition_sets.find(w=>w.config.id===d.set):void 0,N=i.actions.map(w=>w.action),j=Ss(e,n,i,o),We=e.ui.entrySetName;return r`<div class="ebar sh">
      <button class="lnk" @click=${()=>e.closeSheet()}>Cancel</button>
      <h2 class="clip">${a} in ${l}</h2>
      <button class="lnk strong" data-action="done-entry" @click=${()=>qn(e)}>${t.added?"Add":"Done"}</button>
    </div>
    <div class="form-sheet">
      <div class="s">${o?Pe(o):"This action was deleted."} (set in Actions).</div>
      <span class="lbl">When</span>
      ${S([{value:"before",label:"Before",disabled:c},{value:"at",label:"At the alarm"},{value:"after",label:"After"}],c&&f==="before"?"at":f,w=>pe(e,{offset:w==="at"?0:w==="before"?-h:h}),"When it runs")}
      ${f!=="at"&&!(c&&f==="before")?E(Math.abs(s.offset),`${a}: minutes ${f} the alarm`,1,ys,5,w=>pe(e,{offset:f==="before"?-w:w}),"min"):u}
      ${c?r`<div class="s">The alarm waits for an event, so nothing can run before it.</div>`:u}
      <span class="lbl">Runs</span>
      ${S([{value:"asleep",label:"Only while asleep"},{value:"always",label:"Always"}],Ct(s),w=>pe(e,{when:w}),"Runs")}
      ${j.length?r`<div class="s">${m("info")} ${a} changes ${b(j)}, so the alarm checks ${j.length===1?"it":"them"} once, just
            before ${a} runs.</div>`:u}
      <span class="lbl">Only when</span>
      ${R(p,[{value:"",label:"No extra conditions"},...n.condition_sets.map(w=>({value:w.config.id,label:w.config.name})),{value:Et,label:"Custom for this action"},...d&&"set"in d&&!A?[{value:d.set,label:"A deleted set"}]:[]],w=>pe(e,{conditions:w===""?null:w===Et?structuredClone(g??{condition:"and",conditions:A?.config.conditions??[]}):{set:w}}),"Only when")}
      ${d&&"set"in d&&!A?r`<div class="s warn">${m("info")} This set was deleted: choose another one.</div>`:u}
      ${A?G(e,n,A.config,"entry",null,N,"No conditions: always true."):u}
      ${g?r`${G(e,n,g,"entry",w=>pe(e,{conditions:w}),N,"No extra conditions yet.")}
            ${g.conditions.length?We==null?r`<button class="lnk" data-action="entry-save-set" @click=${()=>e.setUi("entrySetName","")}>Save as a named set</button>`:r`<div class="namerow">
                    <input class="in" maxlength="40" aria-label="Name of the new set" placeholder="Name of the set" .value=${We}
                      @input=${w=>e.setUi("entrySetName",w.target.value)} />
                    <button class="btn" @click=${async()=>{let w=await Qe(e,n,We,g);w&&(pe(e,{conditions:{set:w}}),e.setUi("entrySetName",null))}}>Save</button>
                  </div>`:u}`:u}
      <div class="s now">${_s(e,n,i,s,o)}</div>
      ${t.added?u:r`<button class="danger" data-action="remove-entry" @click=${()=>qn(e,!0)}>${m("trash")} Remove from this alarm</button>`}
    </div>`}function Yn(e){let t=e.person,n=e.draft;if(!t||!n)return r``;let i=t.alarms.filter(o=>o.config.id!==n.id&&o.config.actions.length),s=o=>{let a=o.config.actions.filter(f=>t.actions.some(h=>h.config.id===f.action)),l=new Set(a.map(f=>f.action)),c=e.draft;c&&(e.draft={...c,actions:[...c.actions.filter(f=>!l.has(f.action)),...structuredClone(a)]},e.closeSheet(),e.toast(`Copied ${W(a.length,"action")} from ${o.config.name||"the alarm"}`))};return r`<div class="card flat picklist">
      ${i.map(o=>{let a=o.config.actions.map(l=>{let c=t.actions.find(f=>f.config.id===l.action);return c?`${c.config.name} (${Ge(l.offset)})`:null}).filter(l=>!!l);return r`<button class="row rowbtn" data-copy=${o.config.id} @click=${()=>s(o)}>
          <span class="dk">${m("alarm")}</span>
          <span class="rl"><span class="pn">${o.config.name||"Alarm"}</span><span class="s">${a.join(", ")}</span></span>
          ${m("copy")}
        </button>`})}
    </div>
    <div class="hint">Each action comes with its time, whether it runs only while asleep, and its conditions. An action this alarm has
      already is replaced by the copy.</div>`}var Rt="/api/media_source/local_source/upload",Ts=20*1024*1024;function Me(e){if(typeof e=="string")return r`<p>${e}</p>`;if(Array.isArray(e))return r`<ol>
      ${e.filter(t=>typeof t=="string").map(t=>r`<li>${t}</li>`)}
    </ol>`;if(e&&typeof e=="object"){let t=Object.entries(e),n=t.filter(([s,o])=>s==="steps"&&Array.isArray(o)),i=t.filter(([,s])=>typeof s=="string");return r`${n.map(([,s])=>Me(s))}${i.map(([,s])=>Me(s))}`}return u}async function Es(e,t){let n=e.hass;if(!n)throw new Error("Not connected");if(n.fetchWithAuth)return n.fetchWithAuth(Rt,{method:"POST",body:t});let i=n.hassUrl?n.hassUrl(Rt):Rt,s=n.auth?.data?.access_token??"";return fetch(i,{method:"POST",body:t,headers:{Authorization:`Bearer ${s}`}})}async function Cs(e,t,n){if(!t.folder_id)return;for(let s of n){let o=s.name.lastIndexOf("."),a=o>=0?t.types[s.name.slice(o).toLowerCase()]:void 0;if(!a){e.toast(`${s.name} is not a sound file Wake-up knows`);continue}if(s.size>Ts){e.toast(`${s.name} is larger than 20 MB`);continue}e.setUi("uploading",s.name);let l=new FormData;l.append("media_content_id",t.folder_id),l.append("file",new File([s],s.name,{type:a}));try{let c=await Es(e,l);c.ok?e.toast(`Uploaded ${s.name}`):e.toast(`Upload of ${s.name} failed (${c.status})`)}catch(c){e.toast(`Upload of ${s.name} failed: ${me(c)}`)}}e.setUi("uploading",null),await e.loadSounds();let i=e.sounds;if(i?.ffmpeg_ok)for(let s of n){let o=i.files.find(a=>a.name===s.name);o&&(!o.iphone_ok||o.too_long)&&await Qn(e,o,!0)}}async function Qn(e,t,n=!1){e.setUi("copying",t.name);let i=await e.call("wakeup/sounds/iphone_copy",{name:t.name});e.setUi("copying",null),i&&e.toast(`${n?"Uploaded; made":"Made"} ${typeof i.name=="string"?i.name:"an iPhone copy"}`),await e.loadSounds()}async function Ds(e,t){e.setUi("confirm",null);try{await e.hass?.callWS({type:"media_source/local_source/remove",media_content_id:t.media_id}),e.toast(`Deleted ${t.name}`)}catch(n){e.toast(me(n))}await e.loadSounds()}async function Zn(e,t,n){let i=n.trim();if(!i||i===t.name){e.setUi("rename",null);return}let s=await e.call("wakeup/sounds/rename",{name:t.name,new_name:i});s&&(e.setUi("rename",null),e.toast(`Renamed to ${typeof s.name=="string"?s.name:i}`),await e.loadSounds())}function Ps(e,t){let n=[r`${kn(e.seconds)}`,r`${bn(e.size)}`];return e.too_long?n.push(r`<span class="warn">Too long for iPhone (${t.iphone_max_seconds} s)</span>`):e.iphone_ok&&n.push(r`iPhone ready`),e.playable?e.iphone_ok||n.push(r`Speakers only`):n.push(r`Phones only`),r`${n.map((i,s)=>r`${s?" \xB7 ":""}${i}`)}`}function Rs(e,t){let n=t.name.replace(/\.[^.]+$/,"");return e.files.some(i=>i.name===`${n} iPhone.wav`)}function Ms(e,t,n){let i=e.admin,s=e.ui.playing===n.name,o=e.ui.help===n.name,a=e.ui.rename===n.name,l=e.ui.confirm===n.name,c=t.help.iphone;return r`<div class="item"><div class="row snd">
      <button
        class="pl"
        aria-label="${s?"Stop":"Play"} ${n.name}"
        ?disabled=${!n.url}
        @click=${()=>e.play(n.name,n.url)}
      >
        ${m(s?"pause":"play")}
      </button>
      <div class="rl">
        ${a?r`<input
              class="in"
              aria-label="New name for ${n.name}"
              .value=${n.name}
              @keydown=${f=>{f.key==="Enter"&&Zn(e,n,f.target.value),f.key==="Escape"&&e.setUi("rename",null)}}
            />
            <div class="exp-btns">
              <button
                class="btn"
                @click=${f=>{let h=f.target.closest(".rl")?.querySelector("input");Zn(e,n,h?.value??"")}}
              >
                Rename
              </button>
              <button class="btn ghost" @click=${()=>e.setUi("rename",null)}>Cancel</button>
            </div>
            ${c?r`<div class="s">${Me(c.rename_note)}</div>`:u}`:r`<span class="pn">${n.name}</span>
              <span class="s">${Ps(n,t)}</span>
              ${i&&(!n.iphone_ok||n.too_long)&&!Rs(t,n)?t.ffmpeg_ok?r`<button
                      class="lnk small-lnk"
                      data-action="iphone-copy"
                      ?disabled=${e.ui.copying===n.name}
                      @click=${()=>{Qn(e,n)}}
                    >
                      ${m("copy")} ${e.ui.copying===n.name?"Making an iPhone copy\u2026":"Make an iPhone copy"}
                    </button>`:r`<span class="s">No ffmpeg in Home Assistant: convert it on a computer for an iPhone.</span>`:u}`}
        ${l?r`<div class="exp-btns">
              <button class="btn danger-btn" @click=${()=>{Ds(e,n)}}>Delete the file</button>
              <button class="btn ghost" @click=${()=>e.setUi("confirm",null)}>Keep</button>
            </div>`:u}
        ${c&&!a?r`<button
              class="lnk small"
              aria-expanded=${o?"true":"false"}
              @click=${()=>e.setUi("help",o?null:n.name)}
            >
              Put it on an iPhone ${m(o?"up":"down")}
            </button>`:u}
      </div>
      ${i&&!a?r`<button class="ib" aria-label="Rename ${n.name}" @click=${()=>e.setUi("rename",n.name)}>
              ${m("edit")}
            </button>
            <button class="ib" aria-label="Delete ${n.name}" @click=${()=>e.setUi("confirm",n.name)}>
              ${m("trash")}
            </button>`:u}
    </div>
    ${o&&c&&!a?r`<div class="help">
          <b>Put it on an iPhone</b>
          ${n.iphone_ok?u:r`<p class="warn">This format plays the default sound on an iPhone.</p>`}
          <a class="btn small" href=${n.url} download=${n.name}>${m("download")} Download</a>
          ${Me(c)}
        </div>`:u}</div>`}function Ws(e,t){let n=Object.keys(t.types).map(a=>a.replace(".","")),i=[...Object.keys(t.types),"audio/*"].join(","),s=typeof e.ui.uploading=="string",o=a=>{a?.length&&Cs(e,t,[...a])};return r`<label
    class="up ${e.ui.drag?"drag":""}"
    @dragover=${a=>{a.preventDefault(),e.ui.drag||e.setUi("drag",!0)}}
    @dragleave=${()=>e.setUi("drag",!1)}
    @drop=${a=>{a.preventDefault(),e.setUi("drag",!1),o(a.dataTransfer?.files)}}
  >
    ${m("upload")}
    <span class="rl">
      <b>${s?`Uploading ${e.ui.uploading}\u2026`:"Upload a sound"}</b>
      <span class="s">${n.join(", ")} · up to 20 MB</span>
    </span>
    <input
      type="file"
      class="vh"
      accept=${i}
      multiple
      ?disabled=${s}
      @change=${a=>{let l=a.target;o(l.files),l.value=""}}
    />
  </label>`}async function Jn(e,t){await e.call("wakeup/hub/update",{changes:{typed:t}})}function zs(e,t){let n=e.snapshot?.hub.typed??t.typed,i=e.ui.addTyped===!0,s=a=>{let l=a?.value.trim();l&&!n.includes(l)&&Jn(e,[...n,l]),e.setUi("addTyped",!1)},o=Object.entries(t.help).filter(([a])=>a==="android");return r`${k("Sounds already on the phones",e.admin?r`<button class="lnk" @click=${()=>e.setUi("addTyped",!i)}>${m("plus")} Add name</button>`:u)}
    <div class="card pad">
      <div class="chips">
        ${n.map(a=>r`<span class="rep">
              ${a}
              ${e.admin?r`<button
                    class="x"
                    aria-label="Remove ${a}"
                    @click=${()=>{Jn(e,n.filter(l=>l!==a))}}
                  >
                    ${m("close")}
                  </button>`:u}
            </span>`)}
        ${n.length?u:r`<span class="s">None yet.</span>`}
      </div>
      ${i?r`<div class="addline">
            <input
              class="in"
              aria-label="Name of a sound on the phones"
              placeholder="Name as on the phone"
              @keydown=${a=>{a.key==="Enter"&&s(a.target),a.key==="Escape"&&e.setUi("addTyped",!1)}}
            />
            <button
              class="btn"
              @click=${a=>s(a.target.parentElement?.querySelector("input"))}
            >
              Add
            </button>
          </div>`:u}
      <div class="s helptext">${o.map(([,a])=>Me(a))}</div>
    </div>`}function ei(e,t){let n=e.sounds,i=r`<div id="wk-sounds">
    ${k("Sounds",r`<span class="links"
        >${n?.media_ok?r`<span class="lnk plain">${n.files.length} ${n.files.length===1?"file":"files"}</span>`:u}
        <button
          class="ib acc"
          data-action="sounds-help"
          aria-label="About sounds"
          ?disabled=${!n}
          @click=${()=>e.sheet="sounds-help"}
        >
          ${m("help")}
        </button></span
      >`)}
  </div>`;return n?r`
    ${i}
    ${n.reason_text?r`<div class="hint warnbox">${n.reason_text}</div>`:u}
    ${e.admin&&n.media_ok&&n.folder_id?Ws(e,n):u}
    ${n.media_ok?r`<div class="card">
          ${n.files.map(s=>Ms(e,n,s))}
          ${n.files.length?u:r`<div class="row s">No sounds in the Wake-up folder yet.</div>`}
        </div>`:u}
    ${zs(e,n)}
  `:r`${i}<div class="card pad s">Loading sounds…</div>`}function ti(e){let t=e.sounds,n=t?.help??{},i=n.iphone??{},s=Array.isArray(i.formats)?i.formats.map(String).join(", "):".wav, .caf or .aiff",o=typeof i.max_seconds=="number"?i.max_seconds:t?.iphone_max_seconds??30,a=typeof n.not_converted=="string"?n.not_converted:"Uploads are stored as they are: Wake-up does not convert them, except the iPhone copy.";return r`<div class="helpsheet">
    <p><b>${a}</b>${t?.ffmpeg_ok?" Home Assistant has ffmpeg, so a sound an iPhone cannot play gets an iPhone copy.":" Home Assistant has no ffmpeg now, so convert sounds for an iPhone on a computer."}</p>
    <p><b>iPhone</b> plays ${s}, up to ${o} s, for critical alerts. Import the file in the Companion app, under Notifications, Sounds.</p>
    <p>${typeof n.android=="string"?n.android:"Android phones play the sound chosen for the alarm channel on the phone."}</p>
    <p><b>Speakers</b> play the uploaded file as it is (mp3, wav, ogg, flac, m4a).</p>
    <p><b>Echo</b> plays Alexa's own sounds, not uploads (Devices, Alexa sound).</p>
    <button class="btn wide" @click=${()=>e.closeSheet()}>Got it</button>
  </div>`}var Ns={phone:"phone",media:"speaker",tts:"voice",siren:"siren",alexa:"speaker",script:"script"},ii="Good morning {name}. It is {time}.",X=[{id:"amzn_sfx_church_bell_1x_02",label:"Church bell"},{id:"amzn_sfx_doorbell_chime_01",label:"Doorbell chime"},{id:"amzn_sfx_bell_short_chime_02",label:"Short chime"},{id:"amzn_sfx_trumpet_bugle_04",label:"Bugle"},{id:"amzn_sfx_rooster_crow_01",label:"Rooster"},{id:"amzn_sfx_birds_chirping_01",label:"Birds"},{id:"amzn_sfx_buzzer_small_01",label:"Buzzer"},{id:"amzn_sfx_clock_ticking_01",label:"Clock ticking"}];function ve(e){return e.config.way==="alexa"&&e.config.alexa_type==="sound"}function Mt(e){return X.find(t=>t.id===e)?.label??e}function si(e){return e.config.way==="phone"&&e.os==="android"}function oi(e){let t=e.config.way;return t==="media"||t==="script"||t==="phone"&&e.os!=="android"}function ai(e){let t=e.config.way;return t==="media"||t==="tts"||t==="siren"||t==="phone"&&e.os==="ios"}function Is(e){switch(e.config.way){case"phone":return e.os==="ios"?"iPhone critical alert":e.os==="android"?e.config.open_view==="sound"?"Android alarm":"Android alarm, opens this view":e.target==="person"?"Every Companion phone of the person":"Phone notification";case"media":return"Media player plays a sound";case"tts":return"Speaks a message";case"siren":return"Siren";case"alexa":return e.config.alexa_type==="sound"?"Alexa sound":e.config.alexa_type==="tts"?"Alexa speaks":"Alexa announcement";case"script":return"Runs a script"}}function Ls(e,t){let n=[];si(t)&&n.push("Sound set on the device");let i=e.val(`ring_sound:${t.key}`,t.sound);oi(t)&&n.push(i==="random"?"Random sound":F(i));let s=e.val(`volume:${t.key}`,t.volume);return ai(t)&&s!==null&&n.push(`volume ${Math.round(s*100)} %`),t.config.way==="siren"&&t.config.tone&&n.push(`Tone: ${t.config.tone}`),ve(t)?n.push(Mt(t.config.sounds?.[0]??X[0].id)):(t.config.way==="tts"||t.config.way==="alexa")&&n.push(`"${t.config.message??ii}"`),n.join(" \xB7 ")}async function tt(e,t,n){return!!await e.call("wakeup/devices/set",{person:t.id,devices:n})}function ge(e,t,n,i){let s=t.devices.map(o=>o.id===n.id?{...o.config,...i}:o.config);tt(e,t,s)}async function Us(e,t,n){let i=t.devices.map(o=>o.config),s=t.devices.filter(o=>o.id!==n.id).map(o=>o.config);await tt(e,t,s)&&(e.setUi("device",null),e.undo(`Removed ${n.label}`,()=>{tt(e,t,i)}))}function Hs(e,t,n){let i=e.admin,s=e.val(`volume:${n.key}`,n.volume),o=s===null?100:Math.round(s*100),a=e.snapshot?.hub,l=[{value:"random",label:"Random"},...(a?.sounds??[]).map(h=>({value:h,label:F(h)}))],c=e.val(`ring_sound:${n.key}`,n.sound),f=e.targets?.sirens.find(h=>h.entity===n.config.entity)?.tones??[];return r`<div class="exp" id="dev-${n.id}">
    ${si(n)&&i?r`<span class="lbl">When it rings</span>
          ${S([{value:"sound",label:"Sound only"},{value:"sound_view",label:"Sound and open the view"}],n.config.open_view??"sound_view",h=>ge(e,t,n,{open_view:h}),"When it rings")}
          <div class="f row0 tight">
            <span class="s">Alarm volume to full before it rings</span>
            ${C(n.config.alarm_stream_max??!0,"Alarm volume to full",h=>ge(e,t,n,{alarm_stream_max:h}))}
          </div>`:u}
    ${ai(n)?r`<label class="lbl" for="vol-${n.id}">Volume <span class="num">${o} %</span></label>
          <input
            id="vol-${n.id}"
            class="slider"
            type="range"
            min="0"
            max="100"
            step="5"
            .value=${String(o)}
            style="--val: ${o}%"
            @input=${h=>{let d=h.target;d.style.setProperty("--val",`${d.value}%`)}}
            @change=${h=>{let d=parseInt(h.target.value,10)/100;e.setSettings({volume:{[n.key]:d}},`volume:${n.key}`,d)}}
          />`:u}
    ${oi(n)?r`<span class="lbl">Sound</span>
          ${R(c,l,h=>{e.setSettings({ring_sound:{[n.key]:h}},`ring_sound:${n.key}`,h)},"Sound")}`:u}
    ${i&&(n.config.way==="tts"||n.config.way==="alexa"&&!ve(n))?r`<label class="lbl" for="msg-${n.id}">Message</label>
          <input
            id="msg-${n.id}"
            class="in"
            .value=${n.config.message??ii}
            @change=${h=>ge(e,t,n,{message:h.target.value})}
          />
          <div class="s">{name}, {alarm} and {time} are filled in.</div>`:u}
    ${i&&n.config.way==="alexa"?r`<span class="lbl">Alexa</span>
          ${S([{value:"announce",label:"Announce"},{value:"tts",label:"Speak"},{value:"sound",label:"Alexa sound"}],n.config.alexa_type??"announce",h=>ge(e,t,n,{alexa_type:h}),"Alexa")}
          ${ve(n)?r`<span class="lbl">Sound</span>
                ${R(n.config.sounds?.[0]??X[0].id,[...X.map(h=>({value:h.id,label:h.label})),...n.config.sounds?.[0]&&!X.some(h=>h.id===n.config.sounds?.[0])?[{value:n.config.sounds[0],label:n.config.sounds[0]}]:[]],h=>ge(e,t,n,{sounds:[h]}),"Alexa sound")}
                <div class="s">An Echo plays Alexa's own sounds (Amazon's built-in ones), not the sounds you upload. Each alarm can pick another.</div>`:r`<div class="s">An Echo cannot play uploaded sounds; choose Alexa sound for one of Amazon's built-in sounds.</div>`}`:u}
    ${i&&n.config.way==="siren"&&f.length?r`<span class="lbl">Tone</span>
          ${R(n.config.tone??"",[{value:"",label:"The siren's default"},...f.map(h=>({value:h,label:h}))],h=>ge(e,t,n,{tone:h||void 0}),"Tone")}`:u}
    <div class="exp-btns">
      <button class="btn" data-action="test-device" @click=${()=>{e.testRing(n.id)}}>Test this device</button>
      ${i?r`<button class="btn ghost" @click=${()=>{Us(e,t,n)}}>Remove</button>`:u}
    </div>
  </div>`}function Os(e,t,n){let i=`ring_on:${n.key}`,s=e.val(i,n.on),o=e.ui.device===n.id,a=n.result&&n.result!=="ok"?n.result:null;return r`<div class="row dev ${s?"":"off"} ${o?"open":""}">
      <button
        class="rowbtn devbtn"
        data-device=${n.id}
        aria-expanded=${o?"true":"false"}
        aria-controls="dev-${n.id}"
        @click=${()=>{e.setUi("device",o?null:n.id),!o&&e.admin&&e.loadTargets()}}
      >
        <span class="dk">${m(Ns[n.config.way])}</span>
        <span class="rl">
          <span class="pn">${n.label}</span>
          <span class="s">${Is(n)}</span>
          <span class="s2">${Ls(e,n)}</span>
          ${a?r`<span class="s2 warn">Last ring: ${a}</span>`:u}
        </span>
      </button>
      ${C(s,`${n.label} rings`,l=>{e.setSettings({ring_on:{[n.key]:l}},i,l)})}
    </div>
    ${o?Hs(e,t,n):u}`}function ri(e,t){let n=()=>{e.sheet="add-device",e.loadTargets(!0)};return r`
    ${k(`Ring devices for ${t.name}`,e.admin?r`<button class="lnk" data-action="add-device" @click=${n}>+ Add a device</button>`:u)}
    ${t.devices.length?r`<div class="card">${t.devices.map(i=>Os(e,t,i))}</div>`:r`<div class="card pad s">
          No ring device chosen: Wake-up rings ${x(t.name)} Companion phones.
          ${e.admin?r`<button class="lnk inl" @click=${n}>Add a phone, speaker, TTS, siren, Alexa or script.</button>`:u}
        </div>`}
    <div class="hint">These are the devices an alarm can ring. Each alarm picks which ones, and a sound for each.
      If nothing can ring, Wake-up shows a notification in Home Assistant.</div>
    ${ei(e,t)}
  `}var ni=[{value:"phone",label:"Phone"},{value:"speaker",label:"Speaker"},{value:"tts",label:"TTS"},{value:"siren",label:"Siren"},{value:"alexa",label:"Alexa"},{value:"script",label:"Script"}];function li(e){let t=e.person,n=e.targets;if(!t)return r``;if(!n)return r`<div class="hint">Loading the home's devices…</div>`;let i=e.ui.addKind??"phone",s=t.devices.map(d=>d.config),o=d=>s.some(p=>p.way===d.way&&(d.device_id?p.device_id===d.device_id:p.entity===d.entity)),a=e.snapshot?.hub.tts_engine??null,l;if(i==="phone")l=[{label:`All of ${x(t.name)} phones`,config:{entity:t.person,way:"phone"}},...n.phones.map(d=>({label:`${d.name}${d.os==="ios"?" (iPhone)":d.os==="android"?" (Android)":""}`,config:{device_id:d.device_id,way:"phone"}}))];else if(i==="speaker")l=n.media_players.filter(d=>!d.alexa).map(d=>({label:d.name,config:{entity:d.entity,way:"media"}}));else if(i==="tts"){let d=a??n.tts[0]?.entity;l=n.media_players.filter(p=>!p.alexa).map(p=>({label:p.name,config:{entity:p.entity,way:"tts",...d&&!a?{tts_engine:d}:{}}}))}else i==="alexa"?l=n.media_players.filter(d=>d.alexa).map(d=>({label:d.name,config:{entity:d.entity,way:"alexa"}})):i==="siren"?l=n.sirens.map(d=>({label:d.name,config:{entity:d.entity,way:"siren"}})):l=n.scripts.map(d=>({label:d.name,config:{entity:d.entity,way:"script",script:d.entity}}));let c=l.filter(d=>!o(d.config)),f=async d=>{await tt(e,t,[...s,d.config])&&(e.sheet=null,e.toast(`Added ${d.label}`))},h=c.map((d,p)=>({value:String(p),name:d.label,detail:d.config.entity??(d.config.device_id?"Phone with the Companion app":""),words:d.config.entity??""}));return r`
    <div class="chips" role="radiogroup" aria-label="Kind of device">
      ${ni.map(d=>r`<button class="rep ${d.value===i?"on":""}" role="radio" aria-checked=${d.value===i?"true":"false"}
            @click=${()=>e.setUi("addKind",d.value)}>${d.label}</button>`)}
    </div>
    ${i==="tts"&&!a&&!n.tts.length?r`<div class="hint warnbox">Home Assistant has no text-to-speech engine yet.</div>`:u}
    ${i==="alexa"?r`<div class="hint">An Echo announces, speaks a message, or plays one of Alexa's own sounds (not uploads).</div>`:u}
    ${c.length?r`<wk-entity-picker
          label="Device to add"
          placeholder="Search ${ni.find(d=>d.value===i)?.label.toLowerCase()??"devices"}"
          .items=${h}
          .value=${""}
          always
          @picked=${d=>{let p=c[parseInt(d.detail.value,10)];p&&f(p)}}
        ></wk-entity-picker>
        <div class="s pad-v">${c.length} to choose from: type to search, then tap one to add it.</div>`:r`<div class="card flat pad s">Nothing of this kind to add.</div>`}
  `}var Fs=720,js=[5,10,15,20,25,30,35,40,45,50,55,60,"indefinite"];function y(e,t){e.draft&&(e.draft={...e.draft,...t})}function ci(e,t,n){let i=n?t.alarms.find(f=>f.config.id===n):void 0;if(n&&!i)return null;if(!i)return{id:null,name:"",whenKind:"clock",hour:7,minute:0,trigger:null,offset:0,before:!1,repeat:"once",days:[],window:null,conditions:null,devices:null,ring_minutes:null,snooze:null,actions:[],sound:"random",enabled:!0};let s=i.config,o=s.when.kind==="clock"?i.time||s.when.time:"07:00",[a,l]=o.split(":").map(f=>parseInt(f,10)),c=s.when.kind==="trigger"?i.offset:0;return{id:s.id,name:s.name,whenKind:s.when.kind,hour:a||0,minute:l||0,trigger:s.when.kind==="trigger"?s.when.trigger:null,offset:Math.abs(c),before:c<0,repeat:i.repeat,days:i.repeat==="custom"?Be(s.days):[],window:s.window,conditions:s.conditions,devices:s.devices,ring_minutes:s.ring_minutes,snooze:s.snooze,actions:s.actions.map(f=>({...f})),sound:i.sound,enabled:i.enabled}}function Vs(e,t){return r`<div class="tboxes" role="group" aria-label="Time">
      ${Se(t.hour,24,"Hour",n=>y(e,{hour:n}))}<span class="tsep num" aria-hidden="true">:</span>${Se(t.minute,60,"Minute",n=>y(e,{minute:n}))}
    </div>
    <div class="s c">Swipe up or down, or use the arrow keys, to change it.</div>`}function Bs(e,t,n){let{trigger:i,held:s}=Re(e,t,n.trigger);if(s)return u;if(!i)return u;if(i.config.kind==="event")return r`<div class="s">Rings ${n.offset?`${I(n.offset)} after`:"when"} ${i.name} happens; its time is not known ahead.</div>`;let o=n.before?-n.offset:n.offset,a=Xe(e,t,n);if(!i.next||a===null)return r`<div class="s warn">${i.name} has no time now${i.error?`: ${i.error}`:""}.</div>`;let l=new Date(a).toISOString(),c=ue(l,e.now,e.zone),f=o<0?"\u2212":"+";return r`<div class="s">
    Rings at <b class="acc">${_(a,e.zone)} ${c}, ${wn(a,e.zone)}</b>
    (${i.config.label} ${_(i.next,e.zone)}${o?` ${f} ${I(o)}`:""}).
  </div>`}function Ks(e,t,n){let i=$(e,n.trigger);if(n.trigger&&!i)return r`<div class="s warn">The chosen trigger was deleted: choose another one.</div>`;if(!i)return u;let{trigger:s,held:o}=Re(e,t,n.trigger);if(o)return r`<div class="s warn">${m("info")} ${o}. It rings again when ${x(t.name)} place changes back, or when
      that trigger is added there.</div>`;if(!s||s===i)return u;let a=s.next?`, ${he(s.next,e.now,e.zone).replace(/^(Tonight|Today|Tomorrow)/,l=>l.toLowerCase())}`:"";return r`<div class="s">Follows your place: <b>${s.name}</b>${a}.</div>`}function qs(e,t){let n=D(e),i=s=>!s.config.place||!t.place||s.config.place===t.place;return[...n.filter(i),...n.filter(s=>!i(s))].map(s=>({value:s.config.id,name:s.name,detail:`${i(s)?"":"Other place \xB7 "}${s.config.kind==="event"?"When something happens":s.error?s.error:`Time from ${s.config.entity}`}`,aside:s.config.kind==="event"?"On event":s.next?he(s.next,e.now,e.zone):""}))}function Gs(e,t,n){let i=D(e),o=$(e,n.trigger)?.config.kind==="event";return i.length?r`<div class="f">
      <span class="lbl">Trigger</span>
      <wk-entity-picker
        label="Trigger"
        placeholder="Search triggers"
        plain
        .items=${qs(e,t)}
        .value=${n.trigger??""}
        @picked=${a=>{let c=$(e,a.detail.value)?.config.kind==="event";y(e,{trigger:a.detail.value,before:c?!1:n.before,window:c?n.window:null})}}
      ></wk-entity-picker>
      ${Ks(e,t,n)}
    </div>
    <div class="f">
      <span class="lbl">Offset</span>
      ${E(n.offset,"Minutes from the trigger",0,Fs,5,a=>y(e,{offset:a}),"min")}
      ${S([{value:"before",label:"Before",disabled:o},{value:"after",label:"After"}],n.before&&!o?"before":"after",a=>y(e,{before:a==="before"}),"Before or after")}
      ${Bs(e,t,n)}
    </div>
    ${o?r`<div class="f">
          <div class="row0 tight">
            <span class="pn">Only between</span>
            ${C(!!n.window,"Only within a time window",a=>y(e,{window:a?{after:"05:00",before:"10:00"}:null}))}
          </div>
          ${n.window?r`${de("From",n.window.after,a=>y(e,{window:{...n.window,after:a}}))}
                ${de("Until",n.window.before,a=>y(e,{window:{...n.window,before:a}}))}
                <div class="s ${n.window.after===n.window.before?"warn":""}">
                  ${n.window.after===n.window.before?"From and Until must differ.":"It rings only when the trigger happens in this window."}
                </div>`:r`<div class="s">Off: it rings whenever the trigger happens.</div>`}
        </div>`:u}`:r`<div class="f s">
      No triggers yet. Add one in <button class="lnk inl" @click=${()=>{e.draft=null,e.openTab("triggers")}}>Triggers</button>.
    </div>`}function Xs(e){if(!e.length)return{repeat:"once",days:[]};let t=new Set(e),n=Ee.find(i=>i.days.length===t.size&&i.days.every(s=>t.has(s)));return n?{repeat:n.repeat,days:[]}:{repeat:"custom",days:e}}function Ys(e,t){let n=new Set(fe(t.repeat,t.days));return r`<div class="chips" role="radiogroup" aria-label="Repeat">
      ${[...Ee,{repeat:"custom",label:"Custom",days:[]}].map(i=>r`<button
            class="rep ${t.repeat===i.repeat?"on":""}"
            role="radio"
            aria-checked=${t.repeat===i.repeat?"true":"false"}
            @click=${()=>y(e,i.repeat==="custom"?{repeat:"custom",days:fe(t.repeat,t.days)}:{repeat:i.repeat,days:[]})}
          >
            ${i.label}
          </button>`)}
    </div>
    <div class="days" role="group" aria-label="Days">
      ${je.map(i=>r`<button
            class="day ${n.has(i.day)?"on":""}"
            aria-pressed=${n.has(i.day)?"true":"false"}
            aria-label=${i.short}
            @click=${()=>{let s=new Set(n);s.has(i.day)?s.delete(i.day):s.add(i.day),y(e,Xs(je.map(o=>o.day).filter(o=>s.has(o))))}}
          >
            <span>${i.letter}</span>
          </button>`)}
    </div>`}function Zs(e,t){return t.devices.filter(n=>e.val(`ring_on:${n.key}`,n.on)).map(n=>({device:n.id,sound:null,volume:null}))}function zt(e,t){if(ve(t))return Mt(t.config.sounds?.[0]??X[0].id);let n=e.val(`ring_sound:${t.key}`,t.sound);return n?n==="random"?"Random":F(n):null}function Js(e,t){let n=zt(e,t),i={value:"",label:n?`Device's usual sound (${n})`:"Device's usual sound"};if(ve(t))return[i,...X.map(l=>({value:l.id,label:l.label}))];let s=t.config.way;if(!(s==="media"||s==="script"||s==="phone"&&t.os!=="android"))return null;let a=e.snapshot?.hub;return[i,{value:"random",label:"Random"},...(a?.sounds??[]).map(l=>({value:l,label:F(l)}))]}function Qs(e,t,n){if(!t.devices.length)return r`<div class="card pad s">No ring device chosen: this alarm rings ${x(t.name)} Companion phones.</div>`;let i=n.devices===null,s=n.devices??Zs(e,t),o=(c,f)=>{let h=f?[...s,{device:c.id,sound:null,volume:null}]:s.filter(p=>p.device!==c.id),d=t.devices.map(p=>p.id);y(e,{devices:h.sort((p,g)=>d.indexOf(p.device)-d.indexOf(g.device))})},a=s.map(c=>t.devices.find(f=>f.id===c.device)?.label).filter(c=>!!c),l=a.length?a.length<=2?`Rings on ${b(a)}.`:`Rings on ${a.length} devices: ${b(a)}.`:"Rings on no device: choose at least one.";return r`<div class="card form">
    ${t.devices.map(c=>{let f=s.find(d=>d.device===c.id),h=Js(e,c);return r`<div class="f devpick ${f?"":"off"}">
        <div class="row0">
          <button
            class="chk"
            role="checkbox"
            aria-checked=${f?"true":"false"}
            aria-label="${c.label} rings for this alarm"
            @click=${()=>o(c,!f)}
          >
            ${m(f?"check":"box",f?"acc":"")}<span class="pn">${c.label}</span>
          </button>
          ${f?u:r`<span class="s">not for this alarm</span>`}
        </div>
        ${f?h?R(f.sound??"",f.sound&&!h.some(d=>d.value===f.sound)?[...h,{value:f.sound,label:`${F(f.sound)} (missing)`}]:h,d=>y(e,{devices:s.map(p=>p.device===c.id?{...p,sound:d||null}:p)}),`Sound on ${c.label}`):r`<span class="s">Plays the sound set on the device.</span>`:u}
        ${f&&h&&!f.sound&&zt(e,c)?r`<span class="s">Plays ${zt(e,c)}, the sound set for ${c.label} in Devices.</span>`:u}
      </div>`})}
    <div class="f s">
      ${l}
      ${i?r`<span class="tag">Default</span> ${x(t.name)} devices that are on.`:r`<button class="lnk inl" @click=${()=>y(e,{devices:null})}>Use ${x(t.name)} devices</button>`}
    </div>
  </div>`}function eo(e){return e?r`<span class="tag">Default</span>`:u}function to(e,t,n){let i=t.defaults,s=i.ring_duration==="indefinite"?"indefinite":parseInt(i.ring_duration,10),o=n.ring_minutes??s,a=n.snooze??{enabled:i.snooze_on,minutes:i.snooze_minutes,count:i.snooze_limit},l=p=>y(e,{snooze:{...a,...p}}),c=p=>p==="indefinite"?"Indefinite":`${p} min`,f=e.snapshot?.hub,h=new Set(f?.typed??[]),d=[{value:"random",label:"Random"},...(f?.sounds??[]).map(p=>({value:p,label:h.has(p)?`${p} (on the phones)`:F(p)}))];return d.some(p=>p.value===n.sound)||d.push({value:n.sound,label:`${F(n.sound)} (missing)`}),r`<div class="card form">
    <div class="f row0">
      <span class="pn">Ring for</span>
      ${R(n.ring_minutes===null?"":String(o),[{value:"",label:`${c(s)} (default)`},...js.map(p=>({value:String(p),label:c(p)}))],p=>y(e,{ring_minutes:p===""?null:p==="indefinite"?"indefinite":parseInt(p,10)}),"Ring for")}
    </div>
    <div class="f row0">
      <span class="pn">Snooze ${eo(n.snooze===null)}</span>
      ${C(a.enabled,"Snooze",p=>l({enabled:p}))}
    </div>
    ${a.enabled?r`<div class="f row0">
            <span class="pn">Snooze length</span>
            ${E(a.minutes,"Snooze length",1,30,1,p=>l({minutes:p}),"min")}
          </div>
          <div class="f row0">
            <span class="pn">Snooze times</span>
            ${E(a.count,"Snooze times",0,10,1,p=>l({count:p}))}
          </div>`:u}
    ${n.snooze!==null?r`<div class="f"><button class="lnk inl" @click=${()=>y(e,{snooze:null})}>Use ${x(t.name)} snooze defaults</button></div>`:u}
    <div class="f row0">
      <span class="pn">Sound</span>
      ${R(n.sound,d,p=>y(e,{sound:p}),"Sound")}
    </div>
    <div class="f s">Devices given their own sound above keep it.</div>
  </div>`}var Wt="__custom";function no(e,t,n){let i=n.conditions,s=Ye(t),o=i===null?s:"set"in i?t.condition_sets.find(g=>g.config.id===i.set):void 0,a=i&&!("set"in i)?i:null,l=i===null?"":"set"in i?i.set:Wt,c=n.actions.map(g=>g.action),f=[{value:"",label:`${s?.config.name??"Asleep"} (${x(t.name)} default)`},...t.condition_sets.filter(g=>!g.default||l===g.config.id).map(g=>({value:g.config.id,label:g.config.name})),{value:Wt,label:"Custom for this alarm"}],h=!!i&&"set"in i&&!o;h&&f.push({value:l,label:"A deleted set"});let d=e.ui.alarmSetName,p=o?o.used_by.filter(g=>!g.action&&g.alarm!==n.id).length:0;return r`${k("Asleep when",o&&e.mayChange(t)?r`<button class="lnk" data-action="edit-set" @click=${()=>Je(e,o.config.id)}>Edit set</button>`:u)}
    <div class="card pad">
      ${R(l,f,g=>y(e,{conditions:g===""?null:g===Wt?structuredClone(Ze(o??s)):{set:g}}),"Asleep when")}
      ${h?r`<div class="s warn">${m("info")} This set was deleted: choose another one, or Custom.</div>`:u}
      ${o?r`${G(e,t,o.config,"alarm",null,c)}
            <div class="s">
              ${p?`${o.config.name} is used by ${W(p,"other alarm")} too: Edit set changes ${p===1?"both":"them all"}.`:`Edit set changes ${o.config.name}; Custom gives this alarm its own conditions.`}
            </div>`:u}
      ${a?r`${G(e,t,a,"alarm",g=>y(e,{conditions:g}),c)}
            ${a.conditions.length?d==null?r`<button class="lnk" data-action="save-named-set" @click=${()=>e.setUi("alarmSetName","")}>Save as a named set</button>`:r`<div class="namerow">
                    <input class="in" maxlength="40" aria-label="Name of the new set" placeholder="Name of the set" .value=${d}
                      @input=${g=>e.setUi("alarmSetName",g.target.value)} />
                    <button class="btn" data-action="save-named-set-ok" @click=${async()=>{let g=await Qe(e,t,d,a);g&&(y(e,{conditions:{set:g}}),e.setUi("alarmSetName",null))}}>Save</button>
                  </div>`:u}`:u}
      <div class="s">Not asleep at the alarm time: it does not ring.</div>
    </div>`}function io(e,t){let n=$(e,t.trigger)?.config.kind==="event",i=t.before?-t.offset:t.offset;return{name:t.name.trim(),when:t.whenKind==="clock"?{kind:"clock",time:`${K(t.hour)}:${K(t.minute)}`}:{kind:"trigger",trigger:t.trigger??"",offset:i},repeat:t.repeat,days:t.repeat==="custom"?vn(t.days):[],window:t.whenKind==="trigger"&&n?t.window:null,conditions:t.conditions,devices:t.devices,ring_minutes:t.ring_minutes,snooze:t.snooze,actions:t.actions,sound:t.sound}}async function so(e,t,n){if(n.whenKind==="trigger"&&!$(e,n.trigger)){e.toast("Choose a trigger first");return}if(n.whenKind==="trigger"&&n.window&&n.window.after===n.window.before){e.toast("The time window's From and Until must differ");return}if(n.devices&&!n.devices.length){e.toast("Choose at least one device, or use the person's devices");return}let i=io(e,n);!(i.name??"")&&n.whenKind==="trigger"&&(i.name=$(e,n.trigger)?.config.label??"Alarm");let o;if(n.id)o=await e.call("wakeup/alarm/update",{person:t.id,alarm:n.id,changes:i});else{let a={...i,name:i.name??"",when:i.when,enabled:!0};o=await e.call("wakeup/alarm/add",{person:t.id,alarm:a})}o&&(e.draft=null,e.setUi("alarmSetName",null),e.toast(n.id?"Alarm saved":n.whenKind==="clock"?`Alarm set for ${K(n.hour)}:${K(n.minute)}`:"Alarm added"))}async function oo(e,t,n){if(!n.id)return;let i=await e.call("wakeup/alarm/delete",{person:t.id,alarm:n.id});if(!i)return;e.draft=null;let s=typeof i.alarm=="string"?i.alarm:n.id,o=n.name.trim()||"the alarm";e.undo(`Deleted ${o}`,()=>{e.call("wakeup/alarm/restore",{person:t.id,alarm:s})})}function di(e,t,n){let i=()=>{e.draft=null,e.setUi("alarmSetName",null)},s=n.id?t.alarms.find(o=>o.config.id===n.id):void 0;return r`<div
    class="app editor"
    role="dialog"
    aria-label=${n.id?"Edit alarm":"New alarm"}
    @keydown=${o=>o.key==="Escape"&&!e.sheet&&i()}
  >
    <header class="ebar">
      <button class="lnk" @click=${i}>Cancel</button>
      <h2>${n.id?"Edit alarm":"New alarm"}</h2>
      <button class="lnk strong" data-action="save" @click=${()=>{so(e,t,n)}}>Save</button>
    </header>
    <div class="form-wrap">
      ${s?.error?r`<div class="hint warnbox">${s.error}</div>`:u}
      <div class="card form">
        <div class="f">
          <label class="lbl" for="wk-name">Name</label>
          <input
            id="wk-name"
            class="in"
            .value=${n.name}
            placeholder=${n.whenKind==="trigger"?$(e,n.trigger)?.config.label??"Alarm":"Alarm"}
            maxlength="40"
            @input=${o=>y(e,{name:o.target.value})}
          />
        </div>
        <div class="f">
          <span class="lbl">When</span>
          ${S([{value:"clock",label:"Time"},{value:"trigger",label:"Trigger"}],n.whenKind,o=>y(e,{whenKind:o}),"When")}
          ${n.whenKind==="clock"?Vs(e,n):u}
        </div>
        ${n.whenKind==="trigger"?Gs(e,t,n):u}
        <div class="f">
          <span class="lbl">Repeat</span>
          ${Ys(e,n)}
          ${n.whenKind==="trigger"?r`<div class="s">Repeat days count the day it rings.</div>`:u}
        </div>
      </div>
      ${no(e,t,n)}
      ${k("Rings on")} ${Qs(e,t,n)}
      ${k("Ring and snooze")} ${to(e,t,n)}
      ${Gn(e,t,n)}
      ${n.id?r`<button class="danger" data-action="delete" @click=${()=>{oo(e,t,n)}}>
              ${m("trash")} Delete alarm
            </button>
            <div class="hint c">Deleted alarms can be restored from the list.</div>`:u}
    </div>
  </div>`}function ui(e,t){return`${e} ${t}${e===1?"":"s"}`}function fi(e,t){let n=t.ring;if(!n)return r``;let i=t.state==="snoozed",s=n.snoozes_left,o=i?`Snoozed until ${n.snoozed_until?_(n.snoozed_until,e.zone):"later"} \xB7 ${ui(s,"snooze")} left`:`Ringing for ${mn(n.started,e.now)} min${n.snooze_on===!1?"":` \xB7 ${ui(s,"snooze")} left`}`,a=n.snooze_on!==!1,l=a&&!i&&s>0,c=()=>{e.call("wakeup/ring/stop",{person:t.id})},f=async()=>{let h=await e.call("wakeup/ring/snooze",{person:t.id});h&&h.done===!1&&e.toast("No snoozes left")};return r`<div
    class="ring ${e.layout==="bedside"?"wide":""} ${e.isPanel?"in-panel":""}"
    role="alertdialog"
    aria-label="${n.name} for ${t.name}"
  >
    <div class="r-top">${m("alarm")} <span>${t.name} · ${n.name}</span></div>
    <div class="r-time num">${_(e.now,e.zone)}</div>
    <div class="r-sub">${o}</div>
    <div class="r-btns">
      ${a&&s>0||i?r`<button class="r-snz" data-action="snooze" ?disabled=${!l} @click=${f}>
            ${i?"Snoozed":"Snooze"}
            <small>${i?"Stop ends the alarm":`${n.snooze_minutes} min`}</small>
          </button>`:u}
      <button class="r-stop ${a&&s>0||i?"":"big"}" data-action="stop" @click=${c}>Stop</button>
    </div>
    <div class="r-foot">${n.devices.length?`Ringing on: ${n.devices.join(", ")}`:u}</div>
  </div>`}var ao=500,ro=/^\d{4}-\d{2}-\d{2}[T ]\d{2}:\d{2}|^\d{2}:\d{2}(:\d{2})?$/,lo=(e,t)=>{let n=e.split(".")[0];return n==="sun"||n==="input_datetime"||n==="time"?!0:n==="sensor"&&t.device_class==="timestamp"};function co(e,t){let n=e.hass?.states?.[t]?.attributes??{};return Object.entries(n).filter(([,i])=>typeof i=="string"&&ro.test(i)).map(([i])=>i)}function uo(e,t){let n=t.used_by.length?`Used by ${W(t.used_by.length,"alarm")}`:"Not used";return t.config.kind==="event"?r`<span class="acc">When it happens</span> · ${n}`:t.error?r`<span class="warn">${t.error}</span> · ${n}`:t.next?r`<span class="acc">${t.estimated?"About ":""}${he(t.next,e.now,e.zone)}</span> · ${n}`:r`No time yet · ${n}`}function Nt(e,t,n){let i=e.admin,s=D(e).indexOf(t);return r`<button class="row rowbtn trow" data-trigger=${t.config.id} ?disabled=${!i} @click=${()=>It(e,s)}>
    <span class="dk">${m(yn(t.config))}</span>
    <span class="rl">
      <span class="pn">${n?t.config.label:t.name}</span>
      <span class="s">${xn(e,t.config)}</span>
      <span class="s2">${uo(e,t)}</span>
    </span>
    ${i?m("chev"):u}
  </button>`}function fo(e,t,n){let i=n.trim().toLowerCase();return e.people.flatMap(s=>s.place!==t.id?[]:s.alarms.filter(o=>{let a=o.config.when;return!!o.held&&a.kind==="trigger"&&$(e,a.trigger)?.config.label.trim().toLowerCase()===i}).map(o=>({alarm:o.config.name||"Alarm",person:s.name})))}function ho(e,t,n){let i=fo(e,t,n),s=[...new Set(i.map(a=>a.person))],o=i.length?`${b(i.map(a=>a.alarm))} ${i.length===1?"is":"are"} off while ${b(s)} ${s.length===1?"is":"are"} here.`:`Alarms on ${n} are off while their person is here.`;return r`<div class="row mrow" data-missing=${n}>
    <span class="mi">${m("info","warn")}</span>
    <span class="rl">
      <span class="pn">Not in ${t.name} yet: ${n}</span>
      <span class="s">${o}</span>
    </span>
    <button class="lnk" aria-label="Add ${n} in ${t.name}" @click=${()=>It(e,null,{place:t.id,label:n})}>+ Add</button>
  </div>`}function hi(e,t,n){return r`${k("Places")}
    <div class="card pad">
      <div class="chips" role="list" aria-label="Places">
        ${n.map(i=>{let s=i.id===t.place;return r`<button role="listitem" class="rep ${s?"on":""}" data-place=${i.id} @click=${()=>pi(e,i.id)}>
            ${i.name} · ${i.triggers}${s?` \xB7 ${t.name}`:""}
          </button>`})}
        <button class="rep dash" data-action="add-place" @click=${()=>pi(e,null)}>${m("plus")} Add place</button>
      </div>
      <div class="s">
        ${e.admin?"Tap a place to rename it. ":""}A person's place swaps each alarm to the trigger with the same name there.
      </div>
    </div>`}function wi(e,t){let n=D(e),i=e.snapshot?.hub.places??[],s=(l,c)=>r`<button class="lnk" data-action="add-trigger" aria-label=${c} @click=${()=>It(e,null,{place:l??""})}>+ Add trigger</button>`;if(!i.length)return r`
      ${hi(e,t,i)}
      ${k("Triggers",s(null,"Add trigger"))}
      <div class="card">
        ${n.map(l=>Nt(e,l,!1))}
        ${n.length?u:r`<div class="row s">No triggers yet. A trigger is a time from an entity, such as a prayer time or sunrise, or something that happens.</div>`}
      </div>
      <div class="hint">Make a place for each city whose times differ; its triggers then follow each person's place.</div>
    `;let o=[...i].sort((l,c)=>+(c.id===t.place)-+(l.id===t.place)),a=n.filter(l=>!l.config.place||!i.some(c=>c.id===l.config.place));return r`
    ${hi(e,t,i)}
    ${o.map(l=>{let c=n.filter(h=>h.config.place===l.id),f=l.people.length?` (${b(l.people)} ${l.people.length===1?"is":"are"} here)`:"";return r`<section class="place" data-place-section=${l.id}>
        ${k(`${l.name}${f}`,s(l.id,`Add trigger in ${l.name}`))}
        <div class="card">
          ${c.map(h=>Nt(e,h,!0))} ${l.missing.map(h=>ho(e,l,h))}
          ${c.length||l.missing.length?u:r`<div class="row s">No triggers here yet.</div>`}
        </div>
      </section>`})}
    ${k("Every place",s(null,"Add trigger for every place"))}
    <div class="card">
      ${a.map(l=>Nt(e,l,!1))}
      ${a.length?u:r`<div class="row s">None. A trigger without a place, such as sunrise, is the same wherever a person is.</div>`}
    </div>
    ${e.admin?u:r`<div class="hint">An admin changes and deletes triggers and places; anyone can add them.</div>`}
  `}function pi(e,t){let n=t?e.snapshot?.hub.places.find(i=>i.id===t):void 0;e.placeDraft={id:n?.id??null,name:n?.name??""},e.sheet="place"}async function mi(e,t=!1){let n=e.placeDraft,i=e.snapshot?.hub.places??[];if(!n)return;let s=n.name.trim();if(!t&&!s){e.toast("Give the place a name first");return}if(n.id===null){await e.call("wakeup/places/add",{name:s})&&(e.closeSheet(),e.toast(`Added ${s}`));return}let o=i.find(l=>l.id===n.id),a=t?i.filter(l=>l.id!==n.id).map(l=>({id:l.id,name:l.name})):i.map(l=>({id:l.id,name:l.id===n.id?s:l.name}));await e.call("wakeup/places/set",{places:a})&&(e.closeSheet(),e.toast(t?`Deleted ${o?.name??"the place"}`:"Place saved"))}function ki(e){let t=e.placeDraft;if(!t)return r``;let n=e.snapshot?.hub.places??[],i=t.id?n.find(f=>f.id===t.id):void 0,s=t.id===null,o=s||e.admin,a=i?D(e).filter(f=>f.config.place===i.id):[],l=i?.missing??[],c=n.filter(f=>f.id!==t.id&&D(e).some(h=>h.config.place===f.id&&l.includes(h.config.label)));return r`<div class="ebar sh">
      <button class="lnk" @click=${()=>e.closeSheet()}>${o?"Cancel":"Close"}</button>
      <h2>${s?"Add place":"Place"}</h2>
      ${o?r`<button class="lnk strong" data-action="save-place" @click=${()=>{mi(e)}}>${s?"Add":"Save"}</button>`:r`<span></span>`}
    </div>
    <div class="form-sheet">
      <label class="lbl" for="wk-pname">Name</label>
      <input id="wk-pname" class="in" maxlength="40" placeholder="City A" .value=${t.name} ?disabled=${!o}
        @input=${f=>e.placeDraft={...t,name:f.target.value}} />
      ${s?r`<div class="s">Then add its triggers with the same names as in the other places, such as Fajr, so alarms find them.</div>`:r`<span class="lbl">Triggers here</span>
            <div class="pn plain">${a.length?a.map(f=>f.config.label).join(" \xB7 "):"None yet"}</div>
            ${l.length?r`<div class="s">
                  Missing compared with ${c.length?b(c.map(f=>f.name)):"the other places"}:
                  <b>${b(l)}</b>. Alarms on a missing one are off while a person is here.
                </div>`:u}
            <span class="lbl">People here</span>
            <div class="pn plain">${i?.people.length?b(i.people):"Nobody"}</div>
            ${e.admin?r`<button class="danger" data-action="delete-place" ?disabled=${a.length>0} @click=${()=>{mi(e,!0)}}>
                    ${m("trash")} Delete place
                  </button>
                  ${a.length?r`<div class="hint c">Move or delete its ${W(a.length,"trigger")} first.</div>`:u}`:r`<div class="hint c">An admin renames and deletes places.</div>`}`}
    </div>`}function It(e,t,n={}){if(t!==null&&!e.admin)return;let i=t===null?void 0:D(e)[t],s=n.label?.trim().toLowerCase(),o=s?D(e).find(c=>c.config.label.trim().toLowerCase()===s&&c.config.place):void 0,a={index:t,label:n.label??"",place:n.place??"",newPlace:null,kind:o?.config.kind??"entity_time",entity:"",attribute:"",op:"to",value:"on",forMinutes:0,preview:null},l=i?.config;if(l)if(a.id=l.id,a.label=l.label,a.place=l.place&&ie(e,l.place)?l.place:"",a.kind=l.kind,l.kind==="entity_time")a.entity=l.entity,a.attribute=l.attribute??"";else{let c=l.trigger;a.orig=c,a.entity=(Array.isArray(c.entity_id)?c.entity_id[0]:c.entity_id)??"",a.forMinutes=(c.for?.hours??0)*60+(c.for?.minutes??0),c.platform==="numeric_state"?(a.op=c.above!==void 0?"above":"below",a.value=String(c.above??c.below??"")):(a.op="to",a.value=String((Array.isArray(c.to)?c.to[0]:c.to)??""))}e.trigDraft=a,e.sheet="trigger",$i(e)}function bi(e,t){let n=e.label.trim();if(!n||!e.entity)return null;let i={...e.id?{id:e.id}:{},label:n,place:t};if(e.kind==="entity_time")return{...i,kind:"entity_time",entity:e.entity,attribute:e.attribute||null};let s,a=(e.orig?Array.isArray(e.orig.entity_id)?e.orig.entity_id[0]:e.orig.entity_id:void 0)===e.entity?e.orig:void 0,l=a?.for?(a.for.hours??0)*60+(a.for.minutes??0):0,c=e.forMinutes===l&&a?.for?{for:a.for}:e.forMinutes>0?{for:{minutes:e.forMinutes}}:{},f=a&&Array.isArray(a.entity_id)&&a.entity_id[0]===e.entity?a.entity_id:e.entity;if(e.op==="to"){if(!e.value)return null;let h=a?.platform==="state"?a:void 0,d=h&&Array.isArray(h.to)&&h.to[0]===e.value?h.to:e.value;s={...h??{},platform:"state",entity_id:f,to:d,...c},"for"in c||delete s.for}else{let h=Number(e.value);if(e.value===""||Number.isNaN(h))return null;let d=a?.platform==="numeric_state"?a:void 0,p=e.op==="above"?"below":"above";s={platform:"numeric_state",entity_id:f,[e.op]:h,...d&&d[e.op]!==void 0&&d[p]!==void 0?{[p]:d[p]}:{},...c}}return{...i,kind:"event",trigger:s}}var gi;function $i(e){window.clearTimeout(gi),gi=window.setTimeout(async()=>{let t=e.trigDraft;if(!t)return;let n=bi({...t,label:t.label||"Preview"},null);if(!n||n.kind==="event"){e.trigDraft={...t,preview:null};return}try{let i=await e.hass?.callWS({type:"wakeup/trigger/preview",trigger:n}),s;!i?.ok||!i.next?s=`No time: ${i?.error??"unknown"}`:s=`Reads ${he(i.next,e.now,e.zone).replace(/^(Tonight|Today|Tomorrow)/,o=>o.toLowerCase())}.`,e.trigDraft===t&&(e.trigDraft={...t,preview:s})}catch(i){let s=i&&typeof i=="object"&&"message"in i?String(i.message):String(i);e.trigDraft===t&&(e.trigDraft={...t,preview:`No time: ${s}`})}},ao)}function H(e,t){e.trigDraft&&(e.trigDraft={...e.trigDraft,...t},$i(e))}async function vi(e,t=!1){let n=e.trigDraft;if(!n)return;let i=t?null:bi(n,n.place||null);if(!t&&!i){e.toast("Give it a name, an entity and a value first");return}let s=n.newPlace?.trim();if(i&&n.newPlace!==null){if(!s){e.toast("Give the new place a name first");return}let a=await e.call("wakeup/places/add",{name:s});if(!a||typeof a.place!="string")return;i={...i,place:a.place},e.trigDraft={...n,place:a.place,newPlace:null}}let o;if(n.index===null&&i)o=await e.call("wakeup/triggers/add",{trigger:i});else{let a=D(e).map(l=>l.config);i&&n.index!==null?a[n.index]=i:n.index!==null&&a.splice(n.index,1),o=await e.call("wakeup/triggers/set",{triggers:a})}o&&(e.closeSheet(),e.toast(t?`Deleted ${n.label}`:n.index===null?`Added ${n.label}`:"Trigger saved"))}function po(e,t){let n=e.snapshot?.hub.places??[],i=s=>H(e,{place:s,newPlace:null});return r`<div class="chips" role="radiogroup" aria-label="Place">
      ${[{id:"",name:"No place"},...n].map(s=>{let o=t.newPlace===null&&t.place===s.id;return r`<button class="rep ${o?"on":""}" role="radio" aria-checked=${o?"true":"false"} @click=${()=>i(s.id)}>
          ${s.name}
        </button>`})}
      <button
        class="rep dash ${t.newPlace!==null?"on":""}"
        role="radio"
        aria-checked=${t.newPlace!==null?"true":"false"}
        data-action="new-place"
        @click=${()=>H(e,{newPlace:t.newPlace??""})}
      >
        ${m("plus")} New place
      </button>
    </div>
    ${t.newPlace!==null?r`<input class="in" aria-label="New place name" maxlength="40" placeholder="City C" .value=${t.newPlace}
          @input=${s=>H(e,{newPlace:s.target.value})} />`:u}`}function mo(e,t){let n=t.label.trim()||"this name",i=t.newPlace!==null?t.newPlace.trim()||"the new place":ie(e,t.place),s=t.index===null?void 0:D(e)[t.index],o=s?.used_by.length?` Chosen by ${b([...new Set(s.used_by.map(a=>a.name))])}.`:"";return i?`Alarms on ${n} use this one while their person is in ${i}.${o}`:`The same wherever a person is.${o}`}function yi(e){let t=e.trigDraft;if(!t)return r``;let n=t.kind==="entity_time"&&t.entity?co(e,t.entity):[],i=e.hass?.states?.[t.entity]?.attributes.unit_of_measurement,s=t.index===null?0:D(e)[t.index]?.used_by.length??0;return r`<div class="ebar sh">
      <button class="lnk" @click=${()=>e.closeSheet()}>Cancel</button>
      <h2>${t.index===null?"Add trigger":"Change trigger"}</h2>
      <button class="lnk strong" data-action="save-trigger" @click=${()=>{vi(e)}}>${t.index===null?"Add":"Save"}</button>
    </div>
    <div class="form-sheet">
      <label class="lbl" for="wk-tname">Name</label>
      <input id="wk-tname" class="in" maxlength="40" placeholder="Fajr, Sunrise, Door opened" .value=${t.label}
        @input=${o=>H(e,{label:o.target.value})} />
      <span class="lbl">Kind</span>
      ${S([{value:"entity_time",label:"Time from an entity"},{value:"event",label:"When something happens"}],t.kind,o=>H(e,{kind:o,entity:"",attribute:"",preview:null}),"Kind")}
      <span class="lbl">Entity</span>
      <wk-entity-picker
        label="Entity"
        .source=${e.states}
        .filter=${t.kind==="entity_time"?lo:null}
        .value=${t.entity}
        @picked=${o=>{let a=o.detail.value,l={entity:a,attribute:""};a.startsWith("sun.")&&t.kind==="entity_time"&&(l.attribute="next_rising"),t.label.trim()||(l.label=M(e.hass,a)),H(e,l)}}
      ></wk-entity-picker>
      ${t.kind==="entity_time"?r`<label class="lbl" for="wk-tattr">Use an attribute (optional)</label>
            <div class="selwrap">
              <select id="wk-tattr" @change=${o=>H(e,{attribute:o.target.value})}>
                <option value="" ?selected=${!t.attribute}>The state</option>
                ${[...new Set([...n,...t.attribute?[t.attribute]:[]])].map(o=>r`<option value=${o} ?selected=${o===t.attribute}>${o}</option>`)}
              </select>
              ${m("down")}
            </div>`:r`<span class="lbl">When it</span>
            ${S([{value:"to",label:"changes to"},{value:"above",label:"goes above"},{value:"below",label:"goes below"}],t.op,o=>H(e,{op:o,value:o==="to"?"on":""}),"When it")}
            <input class="in" aria-label="Value" inputmode=${t.op==="to"?"text":"decimal"}
              placeholder=${t.op==="to"?"on":typeof i=="string"?`a number in ${i}`:"a number"}
              .value=${t.value} @input=${o=>H(e,{value:o.target.value.trim()})} />
            <span class="lbl">For at least</span>
            ${E(t.forMinutes,"For at least, minutes",0,240,1,o=>H(e,{forMinutes:o}),"min")}
            <div class="s">Its time is not known ahead: alarms on it ring after it happens, inside their own time window.</div>`}
      <span class="lbl">Place</span>
      ${po(e,t)}
      <div class="s now">${t.preview?`${t.preview} `:""}${mo(e,t)}</div>
      ${t.index!==null?r`<button class="danger" ?disabled=${s>0} @click=${()=>{vi(e,!0)}}>${m("trash")} Delete trigger</button>
            ${s?r`<div class="hint c">Used by ${W(s,"alarm")}: change those alarms first.</div>`:u}`:u}
    </div>`}var go=new Set(["light","cover","climate","button","input_button","script","scene","switch","fan","input_boolean","media_player","humidifier","siren","valve","water_heater","vacuum"]),vo=e=>go.has(e.split(".")[0]),wo={minutes:null,start_pct:1,end_pct:100,start_kelvin:2200,end_kelvin:5e3};function _i(e,t){let n=e.mayChange(t);return r`
    ${k(`${x(t.name)} actions`,n?r`<button class="lnk" data-action="add-action" @click=${()=>xi(e,null)}>+ Add action</button>`:u)}
    <div class="card">
      ${t.actions.map((i,s)=>{let o=`action_on:${i.config.id}`,a=e.val(o,i.on),l=i.last&&i.last.result!=="ok"&&!i.last.result.startsWith("skipped")?i.last.result:null;return r`<div class="row dev ${a?"":"off"}">
          <button class="rowbtn devbtn" data-actionrow=${i.config.id} ?disabled=${!n} @click=${()=>xi(e,s)}>
            <span class="dk">${m(De(i.config))}</span>
            <span class="rl">
              <span class="pn">${i.config.name}</span>
              <span class="s">${Pe(i)}</span>
              <span class="s2">${ko(i.used_by)}</span>
              ${l?r`<span class="s2 warn">Last run: ${l}</span>`:u}
            </span>
          </button>
          ${C(a,`${i.config.name} on for every alarm`,c=>{e.setSettings({action_on:{[i.config.id]:c}},o,c)})}
        </div>`})}
      ${t.actions.length?u:r`<div class="row s">No actions yet. An action turns on a light (with a sunrise fade), opens covers slowly, starts the heating or runs a script.</div>`}
    </div>
    <div class="hint">
      An action says what to do. Each alarm sets when it runs, whether only while asleep, and its conditions. The switch turns an action off
      for every alarm.
    </div>
  `}function ko(e){return e.length?`Used by ${b([...new Set(e.map(t=>t.name||"Alarm"))])}`:"Not in an alarm yet"}function xi(e,t){if(!e.mayChange())return;let n=e.person,i=t===null?void 0:n?.actions[t],s=i?structuredClone(i.config):{name:"",kind:"on",entities:[],areas:[]};e.actDraft={index:t,config:s},e.sheet="action"}function z(e,t){let n=e.actDraft;n&&(e.actDraft={...n,config:{...n.config,...t}})}function bo(e,t,n){let i={brightness_pct:void 0,color_temp_kelvin:void 0,transition:void 0,fade:void 0,hvac_mode:void 0,temperature:void 0,position:void 0,ramp_minutes:void 0};if(e==="light")return{...i,kind:e,brightness_pct:100};if(e==="cover")return{...i,kind:e,position:100,ramp_minutes:0};if(e==="climate"){let s=n.hass?.states?.[t]?.attributes.hvac_modes,o=Array.isArray(s)?String(s.find(a=>a!=="off")??s[0]??"heat"):"heat";return{...i,kind:e,hvac_mode:o,temperature:null}}return{...i,kind:e}}function $o(e,t){let n=t.config,i=n.entities[0]??"",s=(o,a,l)=>r`<button class="rep ${a?"on":""}" role="radio" aria-checked=${a?"true":"false"} @click=${l}>${o}</button>`;switch(qe(i||"switch.x")){case"light":return r`<div class="chips" role="radiogroup" aria-label="Do">
          ${s("On",!n.fade,()=>z(e,{fade:null,brightness_pct:n.brightness_pct??100}))}
          ${s("Fade like a sunrise",!!n.fade,()=>z(e,{fade:{...wo}}))}
        </div>
        ${n.fade?r`<div class="s">From ${n.fade.start_pct} %, ${n.fade.start_kelvin} K to ${n.fade.end_pct} %, ${n.fade.end_kelvin} K. Over the time before
              the alarm, or 15 min when it runs at or after the alarm.</div>`:r`<div class="f row0 tight"><span class="pn">Brightness</span>
              ${E(n.brightness_pct??100,"Brightness",1,100,5,o=>z(e,{brightness_pct:o}),"%")}</div>`}`;case"cover":{let o=n.position??100,a=o===100?"open":o===0?"close":"set";return r`<div class="chips" role="radiogroup" aria-label="Do">
          ${s("Open",a==="open",()=>z(e,{position:100}))}
          ${s("Close",a==="close",()=>z(e,{position:0}))}
          ${s("Set position",a==="set",()=>z(e,{position:50}))}
        </div>
        ${a==="set"?r`<div class="f row0 tight"><span class="pn">Position</span>
              ${E(o,"Position",5,95,5,l=>z(e,{position:l}),"%")}</div>`:u}
        <div class="f row0 tight"><span class="pn">Slowly over</span>
          ${E(n.ramp_minutes??0,"Slowly over, minutes",0,120,1,l=>z(e,{ramp_minutes:l}),"min")}</div>
        <div class="s">0 min: at once.</div>`}case"climate":{let o=e.hass?.states?.[i]?.attributes.hvac_modes,a=Array.isArray(o)?o.map(String):["heat","cool","auto","off"];return r`<div class="chips" role="radiogroup" aria-label="Do">
          ${a.map(l=>s(l,n.hvac_mode===l,()=>z(e,{hvac_mode:l})))}
        </div>
        <label class="f row0 tight"><span class="pn">Temperature (optional)</span>
          <input class="in short num" inputmode="decimal" .value=${n.temperature===null||n.temperature===void 0?"":String(n.temperature)}
            @change=${l=>{let c=l.target.value.trim();z(e,{temperature:c===""||Number.isNaN(Number(c))?null:Number(c)})}} /></label>`}case"press":return r`<div class="chips">${s("Press",!0,()=>{})}</div>`;case"script":case"scene":return r`<div class="chips">${s("Run",!0,()=>{})}</div>`;default:return r`<div class="chips" role="radiogroup" aria-label="Do">
        ${s("Turn on",n.kind==="on",()=>z(e,{kind:"on"}))}
        ${s("Turn off",n.kind==="off",()=>z(e,{kind:"off"}))}
      </div>`}}async function Ai(e,t=!1){let n=e.actDraft,i=e.person;if(!n||!i)return;let s=n.config;if(!t&&(!s.name.trim()||!s.entities.length)){e.toast("Give it a name and an entity first");return}let o=i.actions.map(l=>l.config),a=JSON.parse(JSON.stringify({...s,name:s.name.trim()}));n.index===null?o.push(a):t?o.splice(n.index,1):o[n.index]=a,await e.call("wakeup/actions/set",{person:i.id,actions:o})&&(e.closeSheet(),e.toast(t?`Deleted ${s.name}`:n.index===null?`Added ${s.name}`:"Action saved"))}async function yo(e){let t=e.actDraft,n=e.person;if(!t?.config.id||!n)return;let i=await e.call("wakeup/action/test",{person:n.id,action:t.config.id});i&&e.toast(`Test: ${typeof i.result=="string"?i.result:"sent"}`)}function Si(e){let t=e.actDraft,n=e.person;if(!t||!n)return r``;let i=t.config,s=i.entities[0]??"",o=t.index===null?0:n.actions[t.index]?.used_by.length??0;return r`<div class="ebar sh">
      <button class="lnk" @click=${()=>e.closeSheet()}>Cancel</button>
      <h2>${t.index===null?"Add action":"Edit action"}</h2>
      <button class="lnk strong" data-action="save-action" @click=${()=>{Ai(e)}}>${t.index===null?"Add":"Save"}</button>
    </div>
    <div class="form-sheet">
      <label class="lbl" for="wk-aname">Name</label>
      <input id="wk-aname" class="in" maxlength="40" placeholder="Bedside lamp, Open shades" .value=${i.name}
        @input=${a=>z(e,{name:a.target.value})} />
      <span class="lbl">Entity</span>
      <wk-entity-picker
        label="Entity"
        .source=${e.states}
        .filter=${vo}
        .value=${s}
        @picked=${a=>{let l=a.detail.value,c=qe(l),f=qe(s||"x.x")===c&&s;z(e,{entities:[l],areas:c==="light"?i.areas:[],...f?{}:bo(c,l,e),...i.name.trim()?{}:{name:M(e.hass,l)}})}}
      ></wk-entity-picker>
      ${i.entities.length>1||i.areas.length?r`<div class="s">Also: ${[...i.entities.slice(1).map(a=>M(e.hass,a)),...i.areas.map(a=>e.hass?.areas?.[a]?.name??a)].join(", ")}</div>`:u}
      ${s?r`<span class="lbl">Do</span>${$o(e,t)}`:u}
      <div class="s">When it runs, only while asleep or always, and its conditions are set in each alarm.</div>
      ${t.index!==null?r`<button class="btn wide" data-action="test-action" @click=${()=>{yo(e)}}>${m("play")} Test now</button>
            <button class="danger" @click=${()=>{Ai(e,!0)}}>${m("trash")} Delete action</button>
            ${o?r`<div class="hint c">Deleting it removes it from ${o} alarm${o===1?"":"s"}.</div>`:u}`:u}
    </div>`}function Ti(e){let t=e.person,n=e.draft;if(!t||!n)return r``;let i=new Set(n.actions.map(o=>o.action)),s=t.actions.filter(o=>!i.has(o.config.id));return r`<div class="card flat picklist">
      ${s.map(o=>r`<button
            class="row rowbtn"
            @click=${()=>Pt(e,{action:o.config.id,offset:0,when:null,conditions:null},!0)}
          >
            <span class="dk">${m(De(o.config))}</span>
            <span class="rl"><span class="pn">${o.config.name}</span><span class="s">${Pe(o)}</span></span>
            ${m("plus")}
          </button>`)}
      ${s.length?u:r`<div class="row s">Every action is in this alarm already.</div>`}
    </div>
    <div class="hint">New actions are made in the Actions tab. Each one comes in at the alarm; set its time next.</div>`}var xo=[...Array.from({length:12},(e,t)=>String((t+1)*5)).map(e=>({value:e,label:`${e} min`})),{value:"indefinite",label:"Indefinite"}];function nt(e,t,n){return e.val(n,t.defaults[n])}function Lt(e,t,n,i,s=""){let o=nt(e,t,n);return r`<div class="f row0">
    <span class="rl"><span class="pn">${i}</span>${s?r`<span class="s">${s}</span>`:u}</span>
    ${C(o,i,a=>{e.setSettings({[n]:a},n,a)})}
  </div>`}function Ei(e,t,n,i,s,o,a){let l=nt(e,t,n);return r`<div class="f row0">
    <span class="pn">${i}</span>
    ${E(l,i,s,o,1,c=>{e.setSettings({[n]:c},n,c)},a)}
  </div>`}function Ao(e){if(e.asleep===null)return"unknown";let t=e.asleep?"asleep":"not asleep";return e.asleep_assumed?`${t} (assumed: no condition could be read)`:t}function Ci(e,t){let n=e.snapshot?.hub.places??[],i=e.val("place",t.defaults.place)??"",s=i?_n(e,t,i):[],o=e.ui.removePerson===!0,a=e.appearance,l=`${Oe.find(c=>c.accent===a.accent)?.label??a.accent.toUpperCase()} \xB7 ${a.mode[0].toUpperCase()}${a.mode.slice(1)}`;return r`
    ${k("Place")}
    <div class="card form">
      <div class="f">
        ${R(i,[{value:"",label:n.length?"No place: alarms use their own trigger":"No places yet"},...n.map(c=>({value:c.id,label:c.name}))],c=>{e.setSettings({place:c||null},"place",c||null)},"Place",!n.length)}
        <div class="s">Alarms on a trigger with a place follow this. An automation can set it too (the Place select of ${t.name}).</div>
        ${s.length?r`<div class="s warn">
              ${m("info")} In ${ie(e,i)}, ${b(s.map(c=>c.config.name||"Alarm"))}
              ${s.length===1?"is":"are"} off: no trigger with ${s.length===1?"its":"their"} name there. Add it in Triggers.
            </div>`:u}
      </div>
    </div>
    ${Bn(e,t)}
    <div class="s now pad-h">${x(t.name)} default right now: <b class="acc">${Ao(t)}</b></div>
    ${k("Defaults for alarms")}
    <div class="card form">
      <div class="f row0">
        <span class="pn">Ring for</span>
        ${R(nt(e,t,"ring_duration"),xo,c=>{e.setSettings({ring_duration:c},"ring_duration",c)},"Ring for")}
      </div>
      ${Lt(e,t,"snooze_on","Snooze")}
      ${nt(e,t,"snooze_on")?r`${Ei(e,t,"snooze_minutes","Snooze length",1,30,"min")}
          ${Ei(e,t,"snooze_limit","Snooze times",0,10,"")}`:u}
      ${Lt(e,t,"ring_when_unknown","Ring when asleep is unknown","When no condition can be read")}
      ${Lt(e,t,"alarms_on",`All of ${x(t.name)} alarms`)}
    </div>
    <div class="hint">Each alarm can use these or its own.</div>
    <div class="actions">
      <button class="btn" data-action="test-ring" @click=${()=>{e.testRing()}}>${m("bell")} Test ring</button>
    </div>
    <div class="card">
      <button class="row rowbtn" data-action="look" @click=${()=>e.sheet="look"}>
        <span class="rl"><span class="pn">Look of the view</span></span>
        <span class="s acc">${l}</span>${m("chev")}
      </button>
    </div>
    ${e.admin?r`<div class="actions">
          ${o?r`<button
                  class="btn danger-btn"
                  @click=${async()=>{await e.call("wakeup/person/remove",{person:t.id})&&(e.chosen=null,e.setUi("removePerson",!1),e.toast(`Removed ${t.name}`))}}
                >
                  Remove ${t.name} and their alarms
                </button>
                <button class="btn ghost" @click=${()=>e.setUi("removePerson",!1)}>Keep</button>`:r`<button class="btn ghost danger-text" @click=${()=>e.setUi("removePerson",!0)}>
                ${m("trash")} Remove ${t.name} from Wake-up
              </button>`}
        </div>`:u}
  `}function Di(e){let t=e.snapshot;if(!t)return r``;let n=e.admin,i=e.ui.scope??(t.appearance.me||!n?"me":"home"),s=e.pending.appearance??(i==="me"?t.appearance.me??t.appearance.home:t.appearance.home),o=(c,f)=>{let h={accent:c,mode:f};(i==="me"||!t.appearance.me)&&(e.pending={...e.pending,appearance:h}),e.call("wakeup/appearance/set",{scope:i,accent:c,mode:f})},a=_e.test(s.accent)&&!Oe.some(c=>c.accent===s.accent),l=_e.test(s.accent)?s.accent:ln;return r`<div class="card flat form">
      <div class="f">
        <span class="lbl">Colour</span>
        <div class="sws" role="radiogroup" aria-label="Colour">
          ${Oe.map(c=>r`<button
                class="sw ${c.accent===s.accent?"on":""}"
                role="radio"
                aria-checked=${c.accent===s.accent?"true":"false"}
                @click=${()=>o(c.accent,s.mode)}
              >
                <i style="background: ${c.color}"></i><b>${c.label}</b>
              </button>`)}
        </div>
        <div class="in custom ${a?"on":""}">
          <label for="wk-hex">Custom</label>
          <span class="grow"></span>
          <input
            id="wk-hex"
            class="hex num"
            .value=${l.toUpperCase()}
            maxlength="7"
            spellcheck="false"
            aria-label="Custom colour, hex"
            @change=${c=>{let f=c.target.value.trim(),h=f.startsWith("#")?f:`#${f}`;_e.test(h)?o(h.toLowerCase(),s.mode):e.toast("Use a colour like #03A9F4")}}
          />
          <input
            type="color"
            class="colorpick"
            .value=${l}
            aria-label="Pick a custom colour"
            @change=${c=>o(c.target.value,s.mode)}
          />
        </div>
        <div class="s">Theme follows the primary colour of your Home Assistant theme.</div>
      </div>
      <div class="f">
        <span class="lbl">Use it for</span>
        ${S([{value:"home",label:"Everyone (home default)",disabled:!n},{value:"me",label:"Only me"}],i,c=>e.setUi("scope",c),"Use it for")}
        <div class="s">The home default is set by an admin; anyone can pick their own.</div>
        ${t.appearance.me&&i==="me"?r`<button
              class="lnk"
              data-action="clear-look"
              @click=${()=>{e.pending={...e.pending,appearance:t.appearance.home},e.setUi("scope",null),e.call("wakeup/appearance/set",{scope:"me",clear:!0})}}
            >
              Use the home's colours
            </button>`:u}
      </div>
      <div class="f">
        <span class="lbl">Mode</span>
        ${S([{value:"auto",label:"Auto"},{value:"light",label:"Light"},{value:"dark",label:"Dark"}],s.mode,c=>o(s.accent,c),"Mode")}
        <div class="s">Auto follows the device, like Home Assistant: light by day, dark when the phone or screen is dark.</div>
      </div>
    </div>
    ${k("Preview")}
    <div class="card">
      <div class="row al">
        <span class="rl"><span class="t num sm">06:00</span><span class="s">Work · Sun to Thu</span></span>
        ${C(!0,"Preview switch",()=>{})}
      </div>
    </div>`}function Pi(e){let t=e.person,n=(e.targets?.people??[]).filter(s=>!s.added),i=e.ui.addPerson===!0;return r`
    <div class="plist" role="listbox" aria-label="People">
      ${e.people.map(s=>{let o=s.id===t?.id,a=s.next?`Next: ${s.next.name} ${_(s.next.time,e.zone)}`:"Next: No alarm set";return r`<button
          class="prow2 ${o?"sel":""}"
          role="option"
          aria-selected=${o?"true":"false"}
          @click=${()=>e.pick(s.id)}
        >
          ${ce(s.name,s.picture,!0)}
          <span class="rl"><span class="pn">${s.name}</span><span class="s">${a}</span></span>
          ${o?r`<span class="dot" aria-hidden="true"></span>`:u}
        </button>`})}
    </div>
    ${e.admin?r`<button
            class="prow2 add"
            aria-expanded=${i?"true":"false"}
            @click=${()=>e.setUi("addPerson",!i)}
          >
            <span class="av big ghost">${m("plus")}</span>
            <span class="rl"><span class="pn">Add a person</span><span class="s">Admins only</span></span>
          </button>
          ${i?n.length?r`<div class="chips pad-l">
                  ${n.map(s=>r`<button
                        class="rep"
                        @click=${async()=>{let o=await e.call("wakeup/person/add",{entity:s.entity});o&&typeof o.person=="string"&&(e.targets=null,e.pick(o.person))}}
                      >
                        ${s.name}
                      </button>`)}
                </div>`:r`<div class="hint">Every person of Home Assistant has alarms already.</div>`:u}`:u}
    <div class="hint">Opened from a ringing phone or the bedside screen, the view picks the person who rings.</div>
  `}function Ri(e){let t=e.person;if(!t)return r``;let n=[...t.trash].reverse();return r`<div class="card flat">
      ${n.map(i=>{let s=i.config,o=s.when,a=o?.kind==="trigger"?Ce(o.offset,$(e,o.trigger)?.name??"a trigger"):i.time,l=Ve({repeat:i.repeat,days:Be(s.days??[])},e.now,e.zone);return r`<div class="row">
            <span class="rl">
              <span class="t num sm ${o?.kind==="trigger"?"ev":""}">${a}</span>
              <span class="s">${s.name||"Alarm"} · ${l}</span>
            </span>
            <button
              class="btn ghost"
              @click=${async()=>{await e.call("wakeup/alarm/restore",{person:t.id,alarm:s.id})&&(e.sheet=t.trash.length>1?"restore":null,e.toast(`Restored ${s.name||a}`))}}
            >
              ${m("restore")} Restore
            </button>
          </div>`})}
    </div>
    ${n.length?u:r`<div class="hint">No deleted alarms.</div>`}`}var se=[{tab:"alarms",label:"Alarms"},{tab:"devices",label:"Devices"},{tab:"triggers",label:"Triggers"},{tab:"actions",label:"Actions"},{tab:"settings",label:"Settings"}],_o=8e3,So=5e3,To=3e4,Eo=600,Co=560,Do=380,oe=class extends L{constructor(){super(...arguments);this.narrow=!1;this.isPanel=!1;this.config=null;this.snapshot=null;this.error=null;this.tab="alarms";this.chosen=null;this.sheet=null;this.draft=null;this.snack=null;this.layout="phone";this.now=Date.now();this.pending={};this.targets=null;this.sounds=null;this.ui={};this.condDraft=null;this.trigDraft=null;this.actDraft=null;this.placeDraft=null;this.entDraft=null;this.setDraft=null;this.onReady=()=>{this.unsubscribe||this.subscribe()};this.onWindowResize=()=>this.measure();this.onVisibility=()=>this.schedule();this.onLocation=()=>this.requestUpdate();this.audio=null;this.states=()=>this.hass}connectedCallback(){super.connectedCallback(),this.resize=new ResizeObserver(()=>this.measure()),this.resize.observe(this),window.addEventListener("resize",this.onWindowResize),window.addEventListener("location-changed",this.onLocation),window.addEventListener("popstate",this.onLocation),document.addEventListener("visibilitychange",this.onVisibility),this.subscribe(),this.schedule()}tabFromUrl(){let n=new URLSearchParams(window.location.search).get("tab");n&&(n==="sounds"||se.some(i=>i.tab===n))&&this.openTab(n)}disconnectedCallback(){super.disconnectedCallback(),this.resize?.disconnect(),window.removeEventListener("resize",this.onWindowResize),window.removeEventListener("location-changed",this.onLocation),window.removeEventListener("popstate",this.onLocation),document.removeEventListener("visibilitychange",this.onVisibility),window.clearTimeout(this.timer),window.clearTimeout(this.snackTimer),this.unsubscribeAll(),this.stopAudio()}willUpdate(n){n.has("hass")&&this.hass&&this.hass.connection!==this.connection&&this.subscribe(),this.applyLook()}measure(){let n=this.getBoundingClientRect().width||window.innerWidth,i=window.innerHeight,s=n<Eo?"phone":i<Co?"bedside":"wide";s!==this.layout&&(this.layout=s),this.setAttribute("layout",s),this.toggleAttribute("tight",n<Do)}schedule(){if(window.clearTimeout(this.timer),!this.isConnected||document.visibilityState==="hidden")return;this.now=Date.now();let n=6e4-this.now%6e4+50;this.timer=window.setTimeout(()=>this.schedule(),Math.min(To,n))}subscribe(){if(!this.hass||!this.isConnected)return;let n=this.hass.connection;if(n===this.connection&&this.unsubscribe)return;this.unsubscribeAll(),this.connection=n,n.addEventListener("ready",this.onReady);let i=n.subscribeMessage(s=>this.onSnapshot(s),{type:"wakeup/subscribe"},{resubscribe:!0});this.unsubscribe=i,i.catch(s=>{this.unsubscribe===i&&(this.unsubscribe=void 0),this.error=`Wake-up is not available: ${me(s)}`})}unsubscribeAll(){let n=this.unsubscribe;this.unsubscribe=void 0,this.connection?.removeEventListener("ready",this.onReady),this.connection=void 0,n?.then(i=>i()).catch(()=>{})}onSnapshot(n){if(this.error=null,!n.loaded&&this.snapshot)return;let i=!this.snapshot;this.snapshot=n,this.pending={},i&&this.tabFromUrl()}async call(n,i){if(!this.hass)return null;try{return await this.hass.callWS({type:n,...i})??{}}catch(s){return this.pending={},this.toast(me(s)),null}}async setSettings(n,i,s){let o=this.person;o&&(i&&(this.pending={...this.pending,[i]:s}),await this.call("wakeup/person/update",{person:o.id,changes:n}))}val(n,i){return n in this.pending?this.pending[n]:i}setUi(n,i){this.ui={...this.ui,[n]:i}}async loadTargets(n=!1){if(!this.snapshot?.admin)return null;if(this.targets&&!n)return this.targets;let i=await this.call("wakeup/targets",{});return i&&(this.targets=i),this.targets}async loadSounds(){let n=await this.call("wakeup/sounds/list",{});n&&(this.sounds=n)}toast(n,i,s=So){window.clearTimeout(this.snackTimer),this.snack={text:n,action:i},this.snackTimer=window.setTimeout(()=>this.snack=null,s)}undo(n,i){this.toast(n,{label:"Undo",run:i},_o)}play(n,i){if(this.ui.playing===n){this.stopAudio();return}this.stopAudio();let s=new Audio(i);s.addEventListener("ended",()=>this.stopAudio()),s.play().catch(o=>{this.stopAudio(),this.toast(`Cannot play ${n}: ${me(o)}`)}),this.audio=s,this.setUi("playing",n)}stopAudio(){this.audio&&(this.audio.pause(),this.audio=null),this.ui.playing&&this.setUi("playing",null)}get people(){return this.snapshot?.people??[]}get person(){let n=this.people;if(!n.length)return;let i=new URLSearchParams(window.location.search).get("person");for(let s of[this.chosen,i,this.config?.person??null,this.snapshot?.me.person??null]){let o=s?n.find(a=>a.id===s):void 0;if(o)return o}return n[0]}get ringing(){let n=o=>!!o&&o.state!=="idle"&&!!o.ring;if(!this.isPanel&&!this.config?.person)return this.people.find(o=>n(o)&&o.state==="ringing")??this.people.find(o=>n(o));let s=this.person;return n(s)?s:void 0}get zone(){return this.snapshot?.hub.time_zone??Intl.DateTimeFormat().resolvedOptions().timeZone}get admin(){return!!this.snapshot?.admin}mayChange(n=this.person){return!!n&&(this.admin||this.snapshot?.me.person===n.id)}get appearance(){let n=this.snapshot?.appearance;return n?.me??n?.home??{accent:"theme",mode:"auto"}}applyLook(){let n=this.pending.appearance??this.appearance,i=n.mode==="auto"?!!this.hass?.themes?.darkMode:n.mode==="dark";this.setAttribute("scheme",i?"dark":"light"),this.toggleAttribute("fixed",n.mode!=="auto");let s=rn(n);for(let o of["--wk-chosen-accent","--wk-chosen-accent-text","--wk-chosen-snooze-text"])this.style.removeProperty(o);for(let o of s.split(";")){let[a,...l]=o.split(":");a.trim()&&l.length&&this.style.setProperty(a.trim(),l.join(":").trim())}}pick(n){this.chosen=n,this.closeSheet(),this.draft=null,this.ui={}}openTab(n){let i=n==="sounds";this.tab=i?"devices":n,this.ui={},this.tab==="devices"&&(this.loadSounds(),this.admin&&this.loadTargets()),i&&this.updateComplete.then(()=>this.renderRoot.querySelector("#wk-sounds")?.scrollIntoView({block:"start"}))}openEditor(n){let i=this.person;if(!i)return;let s=ci(this,i,n);s&&(this.draft=s),this.admin&&this.loadTargets()}closeSheet(){let n=this.sheet==="condition"?this.condDraft?.where:void 0;if(n==="entry"&&this.entDraft){this.condDraft=null,this.sheet="alarm-action";return}if(n==="set"&&this.setDraft){this.condDraft=null,this.sheet="set",et(this);return}this.sheet=null,this.entDraft=null,this.setDraft=null,this.condDraft=null,this.trigDraft=null,this.actDraft=null,this.placeDraft=null,this.ui={...this.ui,addKind:null}}async testRing(n){let i=this.person;if(!i)return;let s={person:i.id};n&&(s.device=n),await this.call("wakeup/ring/test",s)&&this.toast("Test ring sent")}render(){let n=this.snapshot,i=this.config?.mode==="ringing";if(!n)return i&&!this.error?u:r`<div class="app"><div class="empty">${this.error??"Loading Wake-up\u2026"}</div></div>`;let s=this.ringing;if(s)return r`${fi(this,s)}${this.renderSnack()}`;if(i)return u;let o=this.person;return o?this.draft?r`${di(this,o,this.draft)}${this.renderSheet()}${this.renderSnack()}`:this.layout==="bedside"?r`${Dn(this,o)}${this.renderSheet()}${this.renderSnack()}`:r`<div class="app">
        ${this.renderAppBar()} ${this.renderTabs()}
        <main class="content" role="tabpanel" aria-label=${se.find(a=>a.tab===this.tab)?.label??""}>
          ${this.renderTab(o)}
        </main>
      </div>
      ${this.renderSheet()} ${this.renderSnack()}`:r`<div class="app">
          ${this.renderAppBar()}
          <div class="empty">
            No person has alarms yet.
            ${this.admin?r`<button class="btn" @click=${()=>this.openPicker()}>${m("plus")} Add a person</button>`:r`<span>An admin can add people.</span>`}
          </div>
        </div>
        ${this.renderSheet()} ${this.renderSnack()}`}renderTab(n){switch(this.tab){case"triggers":return wi(this,n);case"actions":return _i(this,n);case"devices":return ri(this,n);case"settings":return Ci(this,n);default:return Cn(this,n)}}openPicker(){this.sheet="picker",this.admin&&this.loadTargets(!0)}renderAppBar(){let n=this.person;return r`<header class="appbar">
      ${this.isPanel&&this.narrow?r`<ha-menu-button .hass=${this.hass} .narrow=${this.narrow}></ha-menu-button>`:u}
      <h1 class="appttl">Wake-up</h1>
      ${n||this.admin?r`<button
            class="chip-sel"
            data-action="picker"
            aria-haspopup="dialog"
            aria-label="Whose alarms: ${n?.name??"nobody"}"
            @click=${()=>this.openPicker()}
          >
            ${n?ce(n.name,n.picture):u}
            <span>${n?.name??"People"}</span>${m("down")}
          </button>`:u}
    </header>`}renderTabs(){return r`<nav class="tabs" role="tablist" aria-label="Wake-up" @keydown=${i=>{let s=se.findIndex(a=>a.tab===this.tab),o=i.key==="ArrowRight"?1:i.key==="ArrowLeft"?-1:0;o&&(i.preventDefault(),this.openTab(se[(s+o+se.length)%se.length].tab),this.updateComplete.then(()=>this.renderRoot.querySelector(".tab[aria-selected='true']")?.focus({preventScroll:!0})))}}>
      ${se.map(i=>r`<button
            role="tab"
            class="tab ${i.tab===this.tab?"act":""}"
            data-tab=${i.tab}
            aria-selected=${i.tab===this.tab?"true":"false"}
            tabindex=${i.tab===this.tab?0:-1}
            @click=${()=>this.openTab(i.tab)}
          >
            ${i.label}
          </button>`)}
    </nav>`}renderSheet(){let n=this.sheet;if(!n)return u;let i=()=>this.closeSheet(),s={picker:()=>({title:"Whose alarms?",body:Pi(this)}),restore:()=>({title:"Restore an alarm",body:Ri(this)}),"add-device":()=>({title:"Add a device",body:li(this)}),condition:()=>({title:this.condDraft?.index===null?"Add condition":"Change condition",body:Un(this),form:!0}),trigger:()=>({title:this.trigDraft?.index===null?"Add trigger":"Change trigger",body:yi(this),form:!0}),action:()=>({title:this.actDraft?.index===null?"Add action":"Change action",body:Si(this),form:!0}),"pick-action":()=>({title:"Add an action to this alarm",body:Ti(this)}),"alarm-action":()=>({title:"An action in this alarm",body:Xn(this),form:!0}),"copy-actions":()=>({title:"Copy actions from another alarm",body:Yn(this)}),set:()=>({title:"Condition set",body:Kn(this),form:!0}),"sounds-help":()=>({title:"About sounds",body:ti(this)}),place:()=>({title:"Place",body:ki(this),form:!0}),look:()=>({title:"Look of the view",body:Di(this)})},{title:o,body:a,form:l}=s[n]();return r`<div class="scrim" @click=${i}></div>
      <div
        class="sheet ${l?"formsheet":""}"
        tabindex="-1"
        role="dialog"
        aria-modal="true"
        aria-label=${o}
        @keydown=${c=>c.key==="Escape"&&i()}
      >
        <div class="grab"></div>
        ${l?a:r`<div class="sh-head">
                <h2 class="sh-t">${o}</h2>
                <button class="ib" aria-label="Close" @click=${i}>${m("close")}</button>
              </div>
              ${a}`}
      </div>`}renderSnack(){let n=this.snack;return n?r`<div class="snack" role="status" aria-live="polite">
      <span>${n.text}</span>
      ${n.action?r`<button
            class="lnk"
            @click=${()=>{let i=n.action;this.snack=null,i?.run()}}
          >
            ${n.action.label}
          </button>`:u}
    </div>`:u}updated(n){n.has("sheet")&&this.sheet&&this.renderRoot.querySelector(".sheet")?.focus({preventScroll:!0})}setConfig(n){if(!n||typeof n!="object")throw new Error("Invalid configuration");if(n.mode&&n.mode!=="full"&&n.mode!=="ringing")throw new Error('mode must be "full" or "ringing"');this.config={...n}}getCardSize(){return this.config?.mode==="ringing"?1:10}getGridOptions(){return{columns:"full",rows:"auto",min_columns:6}}static getStubConfig(){return{type:"custom:wakeup-card"}}};oe.styles=[an,on],oe.properties={hass:{attribute:!1,hasChanged:(n,i)=>!i||n?.connection!==i.connection||n?.themes?.darkMode!==i.themes?.darkMode||n?.user?.id!==i.user?.id},narrow:{type:Boolean},panel:{attribute:!1},snapshot:{state:!0},error:{state:!0},tab:{state:!0},chosen:{state:!0},sheet:{state:!0},draft:{state:!0},snack:{state:!0},layout:{state:!0},now:{state:!0},pending:{state:!0},targets:{state:!0},sounds:{state:!0},ui:{state:!0},condDraft:{state:!0},trigDraft:{state:!0},actDraft:{state:!0},placeDraft:{state:!0},entDraft:{state:!0},setDraft:{state:!0},config:{state:!0}};function me(e){if(e&&typeof e=="object"){let t=e;if(typeof t.message=="string"&&t.message)return t.message;if(typeof t.code=="string")return t.code}return String(e)}var Ut=class extends oe{},Ht=class extends oe{constructor(){super(...arguments);this.isPanel=!0}connectedCallback(){this.setAttribute("panel",""),super.connectedCallback()}};customElements.get("wakeup-card")||customElements.define("wakeup-card",Ut);customElements.get("wakeup-panel")||customElements.define("wakeup-panel",Ht);window.customCards=window.customCards??[];window.customCards.some(e=>e.type==="wakeup-card")||window.customCards.push({type:"wakeup-card",name:"Wake-up",description:"Wake-up alarms: clock and prayer alarms, devices, sounds and wake lights per person.",preview:!1,documentationURL:"https://github.com/The-HBA/ha-wakeup"});export{Ut as WakeupCard,Ht as WakeupPanel};
