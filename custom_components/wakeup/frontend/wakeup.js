var Fe=globalThis,je=Fe.ShadowRoot&&(Fe.ShadyCSS===void 0||Fe.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,ft=Symbol(),cn=new WeakMap,xe=class{constructor(t,n,s){if(this._$cssResult$=!0,s!==ft)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=t,this.t=n}get styleSheet(){let t=this.o,n=this.t;if(je&&t===void 0){let s=n!==void 0&&n.length===1;s&&(t=cn.get(n)),t===void 0&&((this.o=t=new CSSStyleSheet).replaceSync(this.cssText),s&&cn.set(n,t))}return t}toString(){return this.cssText}},G=e=>new xe(typeof e=="string"?e:e+"",void 0,ft),te=(e,...t)=>{let n=e.length===1?e[0]:t.reduce((s,i,a)=>s+(o=>{if(o._$cssResult$===!0)return o.cssText;if(typeof o=="number")return o;throw Error("Value passed to 'css' function must be a 'css' function result: "+o+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(i)+e[a+1],e[0]);return new xe(n,e,ft)},dn=(e,t)=>{if(je)e.adoptedStyleSheets=t.map(n=>n instanceof CSSStyleSheet?n:n.styleSheet);else for(let n of t){let s=document.createElement("style"),i=Fe.litNonce;i!==void 0&&s.setAttribute("nonce",i),s.textContent=n.cssText,e.appendChild(s)}},ht=je?e=>e:e=>e instanceof CSSStyleSheet?(t=>{let n="";for(let s of t.cssRules)n+=s.cssText;return G(n)})(e):e;var{is:ti,defineProperty:ni,getOwnPropertyDescriptor:si,getOwnPropertyNames:ii,getOwnPropertySymbols:ai,getPrototypeOf:oi}=Object,Be=globalThis,un=Be.trustedTypes,ri=un?un.emptyScript:"",li=Be.reactiveElementPolyfillSupport,Ae=(e,t)=>e,mt={toAttribute(e,t){switch(t){case Boolean:e=e?ri:null;break;case Object:case Array:e=e==null?e:JSON.stringify(e)}return e},fromAttribute(e,t){let n=e;switch(t){case Boolean:n=e!==null;break;case Number:n=e===null?null:Number(e);break;case Object:case Array:try{n=JSON.parse(e)}catch{n=null}}return n}},hn=(e,t)=>!ti(e,t),fn={attribute:!0,type:String,converter:mt,reflect:!1,useDefault:!1,hasChanged:hn};Symbol.metadata??=Symbol("metadata"),Be.litPropertyMetadata??=new WeakMap;var V=class extends HTMLElement{static addInitializer(t){this._$Ei(),(this.l??=[]).push(t)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(t,n=fn){if(n.state&&(n.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(t)&&((n=Object.create(n)).wrapped=!0),this.elementProperties.set(t,n),!n.noAccessor){let s=Symbol(),i=this.getPropertyDescriptor(t,s,n);i!==void 0&&ni(this.prototype,t,i)}}static getPropertyDescriptor(t,n,s){let{get:i,set:a}=si(this.prototype,t)??{get(){return this[n]},set(o){this[n]=o}};return{get:i,set(o){let l=i?.call(this);a?.call(this,o),this.requestUpdate(t,l,s)},configurable:!0,enumerable:!0}}static getPropertyOptions(t){return this.elementProperties.get(t)??fn}static _$Ei(){if(this.hasOwnProperty(Ae("elementProperties")))return;let t=oi(this);t.finalize(),t.l!==void 0&&(this.l=[...t.l]),this.elementProperties=new Map(t.elementProperties)}static finalize(){if(this.hasOwnProperty(Ae("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(Ae("properties"))){let n=this.properties,s=[...ii(n),...ai(n)];for(let i of s)this.createProperty(i,n[i])}let t=this[Symbol.metadata];if(t!==null){let n=litPropertyMetadata.get(t);if(n!==void 0)for(let[s,i]of n)this.elementProperties.set(s,i)}this._$Eh=new Map;for(let[n,s]of this.elementProperties){let i=this._$Eu(n,s);i!==void 0&&this._$Eh.set(i,n)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(t){let n=[];if(Array.isArray(t)){let s=new Set(t.flat(1/0).reverse());for(let i of s)n.unshift(ht(i))}else t!==void 0&&n.push(ht(t));return n}static _$Eu(t,n){let s=n.attribute;return s===!1?void 0:typeof s=="string"?s:typeof t=="string"?t.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(t=>this.enableUpdating=t),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(t=>t(this))}addController(t){(this._$EO??=new Set).add(t),this.renderRoot!==void 0&&this.isConnected&&t.hostConnected?.()}removeController(t){this._$EO?.delete(t)}_$E_(){let t=new Map,n=this.constructor.elementProperties;for(let s of n.keys())this.hasOwnProperty(s)&&(t.set(s,this[s]),delete this[s]);t.size>0&&(this._$Ep=t)}createRenderRoot(){let t=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return dn(t,this.constructor.elementStyles),t}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(t=>t.hostConnected?.())}enableUpdating(t){}disconnectedCallback(){this._$EO?.forEach(t=>t.hostDisconnected?.())}attributeChangedCallback(t,n,s){this._$AK(t,s)}_$ET(t,n){let s=this.constructor.elementProperties.get(t),i=this.constructor._$Eu(t,s);if(i!==void 0&&s.reflect===!0){let a=(s.converter?.toAttribute!==void 0?s.converter:mt).toAttribute(n,s.type);this._$Em=t,a==null?this.removeAttribute(i):this.setAttribute(i,a),this._$Em=null}}_$AK(t,n){let s=this.constructor,i=s._$Eh.get(t);if(i!==void 0&&this._$Em!==i){let a=s.getPropertyOptions(i),o=typeof a.converter=="function"?{fromAttribute:a.converter}:a.converter?.fromAttribute!==void 0?a.converter:mt;this._$Em=i;let l=o.fromAttribute(n,a.type);this[i]=l??this._$Ej?.get(i)??l,this._$Em=null}}requestUpdate(t,n,s,i=!1,a){if(t!==void 0){let o=this.constructor;if(i===!1&&(a=this[t]),s??=o.getPropertyOptions(t),!((s.hasChanged??hn)(a,n)||s.useDefault&&s.reflect&&a===this._$Ej?.get(t)&&!this.hasAttribute(o._$Eu(t,s))))return;this.C(t,n,s)}this.isUpdatePending===!1&&(this._$ES=this._$EP())}C(t,n,{useDefault:s,reflect:i,wrapped:a},o){s&&!(this._$Ej??=new Map).has(t)&&(this._$Ej.set(t,o??n??this[t]),a!==!0||o!==void 0)||(this._$AL.has(t)||(this.hasUpdated||s||(n=void 0),this._$AL.set(t,n)),i===!0&&this._$Em!==t&&(this._$Eq??=new Set).add(t))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(n){Promise.reject(n)}let t=this.scheduleUpdate();return t!=null&&await t,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(let[i,a]of this._$Ep)this[i]=a;this._$Ep=void 0}let s=this.constructor.elementProperties;if(s.size>0)for(let[i,a]of s){let{wrapped:o}=a,l=this[i];o!==!0||this._$AL.has(i)||l===void 0||this.C(i,void 0,a,l)}}let t=!1,n=this._$AL;try{t=this.shouldUpdate(n),t?(this.willUpdate(n),this._$EO?.forEach(s=>s.hostUpdate?.()),this.update(n)):this._$EM()}catch(s){throw t=!1,this._$EM(),s}t&&this._$AE(n)}willUpdate(t){}_$AE(t){this._$EO?.forEach(n=>n.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(t)),this.updated(t)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(t){return!0}update(t){this._$Eq&&=this._$Eq.forEach(n=>this._$ET(n,this[n])),this._$EM()}updated(t){}firstUpdated(t){}};V.elementStyles=[],V.shadowRootOptions={mode:"open"},V[Ae("elementProperties")]=new Map,V[Ae("finalized")]=new Map,li?.({ReactiveElement:V}),(Be.reactiveElementVersions??=[]).push("2.1.2");var $t=globalThis,mn=e=>e,Ve=$t.trustedTypes,gn=Ve?Ve.createPolicy("lit-html",{createHTML:e=>e}):void 0,$n="$lit$",Y=`lit$${Math.random().toFixed(9).slice(2)}$`,yn="?"+Y,ci=`<${yn}>`,ie=document,Se=()=>ie.createComment(""),Te=e=>e===null||typeof e!="object"&&typeof e!="function",yt=Array.isArray,di=e=>yt(e)||typeof e?.[Symbol.iterator]=="function",gt=`[ 	
\f\r]`,_e=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,pn=/-->/g,vn=/>/g,ne=RegExp(`>|${gt}(?:([^\\s"'>=/]+)(${gt}*=${gt}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`,"g"),wn=/'/g,kn=/"/g,xn=/^(?:script|style|textarea|title)$/i,xt=e=>(t,...n)=>({_$litType$:e,strings:t,values:n}),r=xt(1),v=xt(2),fo=xt(3),ae=Symbol.for("lit-noChange"),f=Symbol.for("lit-nothing"),bn=new WeakMap,se=ie.createTreeWalker(ie,129);function An(e,t){if(!yt(e)||!e.hasOwnProperty("raw"))throw Error("invalid template strings array");return gn!==void 0?gn.createHTML(t):t}var ui=(e,t)=>{let n=e.length-1,s=[],i,a=t===2?"<svg>":t===3?"<math>":"",o=_e;for(let l=0;l<n;l++){let c=e[l],d,h,u=-1,m=0;for(;m<c.length&&(o.lastIndex=m,h=o.exec(c),h!==null);)m=o.lastIndex,o===_e?h[1]==="!--"?o=pn:h[1]!==void 0?o=vn:h[2]!==void 0?(xn.test(h[2])&&(i=RegExp("</"+h[2],"g")),o=ne):h[3]!==void 0&&(o=ne):o===ne?h[0]===">"?(o=i??_e,u=-1):h[1]===void 0?u=-2:(u=o.lastIndex-h[2].length,d=h[1],o=h[3]===void 0?ne:h[3]==='"'?kn:wn):o===kn||o===wn?o=ne:o===pn||o===vn?o=_e:(o=ne,i=void 0);let p=o===ne&&e[l+1].startsWith("/>")?" ":"";a+=o===_e?c+ci:u>=0?(s.push(d),c.slice(0,u)+$n+c.slice(u)+Y+p):c+Y+(u===-2?l:p)}return[An(e,a+(e[n]||"<?>")+(t===2?"</svg>":t===3?"</math>":"")),s]},Ce=class e{constructor({strings:t,_$litType$:n},s){let i;this.parts=[];let a=0,o=0,l=t.length-1,c=this.parts,[d,h]=ui(t,n);if(this.el=e.createElement(d,s),se.currentNode=this.el.content,n===2||n===3){let u=this.el.content.firstChild;u.replaceWith(...u.childNodes)}for(;(i=se.nextNode())!==null&&c.length<l;){if(i.nodeType===1){if(i.hasAttributes())for(let u of i.getAttributeNames())if(u.endsWith($n)){let m=h[o++],p=i.getAttribute(u).split(Y),A=/([.?@])?(.*)/.exec(m);c.push({type:1,index:a,name:A[2],strings:p,ctor:A[1]==="."?vt:A[1]==="?"?wt:A[1]==="@"?kt:fe}),i.removeAttribute(u)}else u.startsWith(Y)&&(c.push({type:6,index:a}),i.removeAttribute(u));if(xn.test(i.tagName)){let u=i.textContent.split(Y),m=u.length-1;if(m>0){i.textContent=Ve?Ve.emptyScript:"";for(let p=0;p<m;p++)i.append(u[p],Se()),se.nextNode(),c.push({type:2,index:++a});i.append(u[m],Se())}}}else if(i.nodeType===8)if(i.data===yn)c.push({type:2,index:a});else{let u=-1;for(;(u=i.data.indexOf(Y,u+1))!==-1;)c.push({type:7,index:a}),u+=Y.length-1}a++}}static createElement(t,n){let s=ie.createElement("template");return s.innerHTML=t,s}};function ue(e,t,n=e,s){if(t===ae)return t;let i=s!==void 0?n._$Co?.[s]:n._$Cl,a=Te(t)?void 0:t._$litDirective$;return i?.constructor!==a&&(i?._$AO?.(!1),a===void 0?i=void 0:(i=new a(e),i._$AT(e,n,s)),s!==void 0?(n._$Co??=[])[s]=i:n._$Cl=i),i!==void 0&&(t=ue(e,i._$AS(e,t.values),i,s)),t}var pt=class{constructor(t,n){this._$AV=[],this._$AN=void 0,this._$AD=t,this._$AM=n}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(t){let{el:{content:n},parts:s}=this._$AD,i=(t?.creationScope??ie).importNode(n,!0);se.currentNode=i;let a=se.nextNode(),o=0,l=0,c=s[0];for(;c!==void 0;){if(o===c.index){let d;c.type===2?d=new Ee(a,a.nextSibling,this,t):c.type===1?d=new c.ctor(a,c.name,c.strings,this,t):c.type===6&&(d=new bt(a,this,t)),this._$AV.push(d),c=s[++l]}o!==c?.index&&(a=se.nextNode(),o++)}return se.currentNode=ie,i}p(t){let n=0;for(let s of this._$AV)s!==void 0&&(s.strings!==void 0?(s._$AI(t,s,n),n+=s.strings.length-2):s._$AI(t[n])),n++}},Ee=class e{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(t,n,s,i){this.type=2,this._$AH=f,this._$AN=void 0,this._$AA=t,this._$AB=n,this._$AM=s,this.options=i,this._$Cv=i?.isConnected??!0}get parentNode(){let t=this._$AA.parentNode,n=this._$AM;return n!==void 0&&t?.nodeType===11&&(t=n.parentNode),t}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(t,n=this){t=ue(this,t,n),Te(t)?t===f||t==null||t===""?(this._$AH!==f&&this._$AR(),this._$AH=f):t!==this._$AH&&t!==ae&&this._(t):t._$litType$!==void 0?this.$(t):t.nodeType!==void 0?this.T(t):di(t)?this.k(t):this._(t)}O(t){return this._$AA.parentNode.insertBefore(t,this._$AB)}T(t){this._$AH!==t&&(this._$AR(),this._$AH=this.O(t))}_(t){this._$AH!==f&&Te(this._$AH)?this._$AA.nextSibling.data=t:this.T(ie.createTextNode(t)),this._$AH=t}$(t){let{values:n,_$litType$:s}=t,i=typeof s=="number"?this._$AC(t):(s.el===void 0&&(s.el=Ce.createElement(An(s.h,s.h[0]),this.options)),s);if(this._$AH?._$AD===i)this._$AH.p(n);else{let a=new pt(i,this),o=a.u(this.options);a.p(n),this.T(o),this._$AH=a}}_$AC(t){let n=bn.get(t.strings);return n===void 0&&bn.set(t.strings,n=new Ce(t)),n}k(t){yt(this._$AH)||(this._$AH=[],this._$AR());let n=this._$AH,s,i=0;for(let a of t)i===n.length?n.push(s=new e(this.O(Se()),this.O(Se()),this,this.options)):s=n[i],s._$AI(a),i++;i<n.length&&(this._$AR(s&&s._$AB.nextSibling,i),n.length=i)}_$AR(t=this._$AA.nextSibling,n){for(this._$AP?.(!1,!0,n);t!==this._$AB;){let s=mn(t).nextSibling;mn(t).remove(),t=s}}setConnected(t){this._$AM===void 0&&(this._$Cv=t,this._$AP?.(t))}},fe=class{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(t,n,s,i,a){this.type=1,this._$AH=f,this._$AN=void 0,this.element=t,this.name=n,this._$AM=i,this.options=a,s.length>2||s[0]!==""||s[1]!==""?(this._$AH=Array(s.length-1).fill(new String),this.strings=s):this._$AH=f}_$AI(t,n=this,s,i){let a=this.strings,o=!1;if(a===void 0)t=ue(this,t,n,0),o=!Te(t)||t!==this._$AH&&t!==ae,o&&(this._$AH=t);else{let l=t,c,d;for(t=a[0],c=0;c<a.length-1;c++)d=ue(this,l[s+c],n,c),d===ae&&(d=this._$AH[c]),o||=!Te(d)||d!==this._$AH[c],d===f?t=f:t!==f&&(t+=(d??"")+a[c+1]),this._$AH[c]=d}o&&!i&&this.j(t)}j(t){t===f?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,t??"")}},vt=class extends fe{constructor(){super(...arguments),this.type=3}j(t){this.element[this.name]=t===f?void 0:t}},wt=class extends fe{constructor(){super(...arguments),this.type=4}j(t){this.element.toggleAttribute(this.name,!!t&&t!==f)}},kt=class extends fe{constructor(t,n,s,i,a){super(t,n,s,i,a),this.type=5}_$AI(t,n=this){if((t=ue(this,t,n,0)??f)===ae)return;let s=this._$AH,i=t===f&&s!==f||t.capture!==s.capture||t.once!==s.once||t.passive!==s.passive,a=t!==f&&(s===f||i);i&&this.element.removeEventListener(this.name,this,s),a&&this.element.addEventListener(this.name,this,t),this._$AH=t}handleEvent(t){typeof this._$AH=="function"?this._$AH.call(this.options?.host??this.element,t):this._$AH.handleEvent(t)}},bt=class{constructor(t,n,s){this.element=t,this.type=6,this._$AN=void 0,this._$AM=n,this.options=s}get _$AU(){return this._$AM._$AU}_$AI(t){ue(this,t)}};var fi=$t.litHtmlPolyfillSupport;fi?.(Ce,Ee),($t.litHtmlVersions??=[]).push("3.3.3");var _n=(e,t,n)=>{let s=n?.renderBefore??t,i=s._$litPart$;if(i===void 0){let a=n?.renderBefore??null;s._$litPart$=i=new Ee(t.insertBefore(Se(),a),a,void 0,n??{})}return i._$AI(e),i};var At=globalThis,F=class extends V{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){let t=super.createRenderRoot();return this.renderOptions.renderBefore??=t.firstChild,t}update(t){let n=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(t),this._$Do=_n(n,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return ae}};F._$litElement$=!0,F.finalized=!0,At.litElementHydrateSupport?.({LitElement:F});var hi=At.litElementPolyfillSupport;hi?.({LitElement:F});(At.litElementVersions??=[]).push("4.2.2");var Sn=te`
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

  /* ----- the setup flow (DESIGN.md v0.4 18 to 23) ----- */
  .setup {
    display: flex;
    flex-direction: column;
    gap: var(--wk-s2);
    min-height: var(--wk-full-h);
    padding-top: var(--wk-s4);
    padding-bottom: 0;
    max-width: var(--wk-form-max);
    margin: 0 auto;
    /* .app clips (overflow hidden), which would pin the sticky Back and Next to the page's end. */
    overflow: visible;
  }
  :host(:not([panel])) .setup {
    min-height: 0;
  }
  .su-top {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: var(--wk-s2);
  }
  .su-bars {
    display: flex;
    gap: var(--wk-s1);
  }
  .su-bars i {
    flex: 1;
    height: var(--wk-su-bar-h);
    border-radius: var(--wk-pill);
    background: var(--wk-off);
  }
  .su-bars i.on {
    background: var(--wk-accent);
  }
  .su-t {
    font-size: var(--wk-fs-setup);
    font-weight: 500;
    margin-top: var(--wk-s3);
  }
  .su-sub:empty {
    display: none;
  }
  .su-body {
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: var(--wk-s3);
  }
  .su-opts {
    display: flex;
    flex-direction: column;
    gap: var(--wk-s2);
  }
  .su-opt {
    display: flex;
    align-items: center;
    gap: var(--wk-s3);
    padding: var(--wk-s3);
    border-radius: var(--wk-radius);
    background: var(--wk-surface);
    box-shadow: var(--wk-shadow);
    border: var(--wk-line) solid transparent;
    min-height: var(--wk-touch);
  }
  .su-opt.on {
    border-color: var(--wk-accent);
  }
  .su-opt .rl,
  .su-dev .rl {
    min-width: 0;
    flex: 1;
  }
  .su-opt .pn {
    font-weight: 500;
  }
  .su-opt > .ic {
    color: var(--wk-accent);
  }
  .su-note {
    padding: 0 var(--wk-s1);
  }
  .su-form {
    padding-bottom: 0;
  }
  .su-foot {
    position: sticky;
    bottom: 0;
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: var(--wk-s3);
    margin: 0 calc(var(--wk-s4) * -1);
    padding: var(--wk-s3) var(--wk-s4);
    background: var(--wk-bg);
  }
  .setup .btn:disabled,
  .setup .lnk:disabled {
    opacity: 0.45;
  }
  .su-foot .btn {
    min-width: calc(var(--wk-touch) * 2);
  }
  .su-check {
    display: flex;
    align-items: center;
    justify-content: center;
    flex: none;
    width: var(--wk-chip-h);
    height: var(--wk-chip-h);
    border-radius: var(--wk-radius-s);
    border: var(--wk-line) solid var(--wk-off);
    color: var(--wk-accent-text);
  }
  .su-check::after {
    content: "";
    position: absolute;
    inset: calc((var(--wk-touch) - var(--wk-chip-h)) / -2);
  }
  .su-check.on {
    background: var(--wk-accent);
    border-color: var(--wk-accent);
  }
  .su-val {
    text-align: right;
    min-width: 0;
  }
  .su-over {
    position: relative;
    min-height: var(--wk-full-h);
  }
  :host(:not([panel])) .su-over {
    min-height: calc(var(--wk-su-card-top) * 2);
  }
  .su-dim {
    opacity: var(--wk-su-dim);
    pointer-events: none;
  }
  .su-card {
    position: absolute;
    top: var(--wk-su-card-top);
    left: var(--wk-s3);
    right: var(--wk-s3);
    max-width: var(--wk-form-max);
    margin: 0 auto;
    display: flex;
    flex-direction: column;
    gap: var(--wk-s2);
    padding: var(--wk-s4);
    border-radius: var(--wk-radius);
    background: var(--wk-surface);
    border: var(--wk-line) solid var(--wk-accent);
  }
  .su-card .pn {
    font-size: var(--wk-fs-name);
    font-weight: 600;
  }
  .su-card p {
    line-height: 1.4;
  }
  .su-cfoot {
    display: flex;
    align-items: center;
    gap: var(--wk-s3);
    margin-top: var(--wk-s2);
  }
  .su-see {
    display: flex;
    flex-direction: column;
    gap: var(--wk-s2);
    padding: var(--wk-s3) var(--wk-s4);
  }
`;var mi=[["--wk-bg","--primary-background-color","#f4f5f7","#111111"],["--wk-surface","--card-background-color","#ffffff","#1c1c1c"],["--wk-surface-2","--secondary-background-color","#eef1f4","#2a2a2a"],["--wk-text","--primary-text-color","#141414","#e1e1e1"],["--wk-text-2","--secondary-text-color","#646a73","#9b9b9b"],["--wk-off","--disabled-color","#c7ccd3","#4a4a4a"],["--wk-divider","--divider-color","#e3e6ea","#2c2c2c"],["--wk-danger","--error-color","#db4437","#ef5350"],["--wk-radius","--ha-card-border-radius","12px","12px"],["--wk-shadow","--ha-card-box-shadow","0 1px 2px rgba(0,0,0,.08), 0 0 0 1px #e3e6ea","0 0 0 1px #2c2c2c"],["--wk-knob-off",null,"#ffffff","#e1e1e1"],["--wk-scrim",null,"rgba(0,0,0,.45)","rgba(0,0,0,.6)"],["--wk-elevation",null,"0 4px 18px rgba(0,0,0,.18)","0 4px 18px rgba(0,0,0,.6)"]],_t="#03a9f4",qe="#ffffff",St="#000000";function Ke(e,t){return mi.map(([n,s,i,a])=>{let o=e==="light"?i:a;return`${n}: ${t&&s?`var(${s}, ${o})`:o};`}).join(`
`)}var gi=`
  --wk-accent: var(--wk-chosen-accent, var(--primary-color, ${_t}));
  --wk-accent-text: var(--wk-chosen-accent-text, var(--text-primary-color, ${qe}));
  --wk-ring-bg: var(--wk-accent);
  --wk-ring-text: var(--wk-accent-text);
  --wk-snooze-bg: var(--wk-accent-text);
  --wk-snooze-text: var(--wk-chosen-snooze-text, color-mix(in srgb, var(--wk-accent) 72%, ${St}));
  --wk-stop-bg: color-mix(in srgb, var(--wk-accent-text) 14%, transparent);
  --wk-stop-border: color-mix(in srgb, var(--wk-accent-text) 30%, transparent);
  --wk-knob: ${qe};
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
  --wk-fs-setup: 24px;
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
  --wk-su-bar-h: 4px;
  --wk-su-dim: 0.35;
  --wk-su-card-top: 248px;
  --wk-z-ring: 20;
  --wk-z-snack: 30;
  --wk-ring-z-fixed: 9;
`,Tn=te`
  :host {
    ${G(gi)}
    ${G(Ke("light",!0))}
    --wk-font: var(--wk-font-auto);
  }
  :host([scheme="dark"]) {
    ${G(Ke("dark",!0))}
  }
  :host([fixed][scheme="light"]) {
    ${G(Ke("light",!1))}
    --wk-font: var(--wk-font-fixed);
  }
  :host([fixed][scheme="dark"]) {
    ${G(Ke("dark",!1))}
    --wk-font: var(--wk-font-fixed);
  }
`,Ge=[{label:"Theme",accent:"theme",color:`var(--primary-color, ${_t})`},{label:"Orange",accent:"#ff9f0a",color:"#ff9f0a"},{label:"Green",accent:"#34c759",color:"#34c759"},{label:"Teal",accent:"#30b0c7",color:"#30b0c7"},{label:"Purple",accent:"#af52de",color:"#af52de"},{label:"Pink",accent:"#ff375f",color:"#ff375f"},{label:"Red",accent:"#ff453a",color:"#ff453a"},{label:"Amber",accent:"#ffcc00",color:"#ffcc00"}],Pe=/^#[0-9a-fA-F]{6}$/;function pi(e){let t=n=>{let s=parseInt(e.slice(n,n+2),16)/255;return s<=.03928?s/12.92:((s+.055)/1.055)**2.4};return .2126*t(1)+.7152*t(3)+.0722*t(5)}function vi(e){let t=pi(e);return 1.05/(t+.05)>=(t+.05)/.05?qe:St}function Cn(e){let t=e.accent;if(!Pe.test(t))return"";let n=vi(t),s=n===qe?`color-mix(in srgb, ${t} 72%, ${St})`:t;return`--wk-chosen-accent: ${t}; --wk-chosen-accent-text: ${n}; --wk-chosen-snooze-text: ${s};`}var En=_t;var wi={check:v`<path d="M5 12l5 5 9-10"/>`,search:v`<circle cx="11" cy="11" r="6"/><path d="M20 20l-4.5-4.5"/>`,bolt:v`<path d="M13 3L5 14h6l-1 7 8-11h-6z"/>`,clock:v`<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>`,help:v`<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 015 .5c0 1.5-2.5 2-2.5 3.5M12 17h.01"/>`,copy:v`<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M4 16V5a1 1 0 011-1h11"/>`,blinds:v`<path d="M4 4h16M5 4v16M19 4v16M5 9h14M5 14h14"/>`,snow:v`<path d="M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9M9 4l3 2 3-2M9 20l3-2 3 2"/>`,power:v`<path d="M12 3v9M6.3 6.3a8 8 0 1011.4 0"/>`,box:v`<rect x="5" y="5" width="14" height="14" rx="3"/>`,pin:v`<path d="M12 21s-7-6.2-7-11a7 7 0 0114 0c0 4.8-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>`,bed:v`<path d="M3 18V7M3 14h18v4M21 14v-2a3 3 0 00-3-3h-7v5M7 11.5h.01"/>`,gauge:v`<path d="M4 16a8 8 0 1116 0M12 16l4-5"/>`,button:v`<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/>`,plus:v`<path d="M12 5v14M5 12h14"/>`,play:v`<path d="M8 5l11 7-11 7z" fill="currentColor" stroke="none"/>`,pause:v`<path d="M8 5v14M16 5v14"/>`,chev:v`<path d="M9 6l6 6-6 6"/>`,down:v`<path d="M6 9l6 6 6-6"/>`,up:v`<path d="M6 15l6-6 6 6"/>`,trash:v`<path d="M4 7h16M10 11v6M14 11v6M6 7l1 12h10l1-12M9 7V4h6v3"/>`,edit:v`<path d="M4 20h4L19 9l-4-4L4 16z"/>`,upload:v`<path d="M12 16V4M6 10l6-6 6 6M4 20h16"/>`,phone:v`<rect x="7" y="3" width="10" height="18" rx="2"/><path d="M11 18h2"/>`,bell:v`<path d="M6 16V11a6 6 0 0112 0v5l2 2H4zM10 21h4"/>`,sun:v`<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4 12H2M22 12h-2M5 5l1.5 1.5M17.5 17.5L19 19M5 19l1.5-1.5M17.5 6.5L19 5"/>`,speaker:v`<rect x="6" y="3" width="12" height="18" rx="2"/><circle cx="12" cy="14" r="3"/><path d="M12 7h.01"/>`,music:v`<path d="M9 18V6l10-2v12"/><circle cx="7" cy="18" r="2"/><circle cx="17" cy="16" r="2"/>`,alarm:v`<circle cx="12" cy="13" r="7"/><path d="M12 9v4l2 2M5 4L2 7M19 4l3 3"/>`,siren:v`<path d="M7 18v-6a5 5 0 0110 0v6M5 18h14v3H5zM12 3v2M4.5 6.5L6 8M19.5 6.5L18 8"/>`,script:v`<path d="M8 7l-5 5 5 5M16 7l5 5-5 5M14 4l-4 16"/>`,voice:v`<path d="M4 10v4M8 7v10M12 4v16M16 7v10M20 10v4"/>`,person:v`<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0116 0"/>`,cog:v`<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 00.3 1.8l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.7 1.7 0 00-1.8-.3 1.7 1.7 0 00-1 1.5V21a2 2 0 11-4 0v-.1a1.7 1.7 0 00-1.1-1.5 1.7 1.7 0 00-1.8.3l-.1.1a2 2 0 11-2.8-2.8l.1-.1a1.7 1.7 0 00.3-1.8 1.7 1.7 0 00-1.5-1H3a2 2 0 110-4h.1a1.7 1.7 0 001.5-1.1 1.7 1.7 0 00-.3-1.8l-.1-.1a2 2 0 112.8-2.8l.1.1a1.7 1.7 0 001.8.3H9a1.7 1.7 0 001-1.5V3a2 2 0 114 0v.1a1.7 1.7 0 001 1.5 1.7 1.7 0 001.8-.3l.1-.1a2 2 0 112.8 2.8l-.1.1a1.7 1.7 0 00-.3 1.8V9a1.7 1.7 0 001.5 1H21a2 2 0 110 4h-.1a1.7 1.7 0 00-1.5 1z"/>`,info:v`<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>`,download:v`<path d="M12 4v12M6 10l6 6 6-6M4 20h16"/>`,close:v`<path d="M6 6l12 12M18 6L6 18"/>`,minus:v`<path d="M5 12h14"/>`,restore:v`<path d="M4 12a8 8 0 108-8 8 8 0 00-6 2.7L4 9M4 4v5h5"/>`,moon:v`<path d="M20 14A8 8 0 1110 4a6 6 0 0010 10z"/>`};function g(e,t=""){return v`<svg class="ic ${t}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
    stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${wi[e]}</svg>`}function M(e,t,n,s=!1){return r`<button
    class="tg ${e?"on":""}"
    role="switch"
    aria-checked=${e?"true":"false"}
    aria-label=${t}
    ?disabled=${s}
    @click=${i=>{i.stopPropagation(),n(!e)}}
  >
    <i></i>
  </button>`}function X(e,t,n=!1){let s=(e.trim()[0]??"?").toUpperCase();return r`<span class="av ${n?"big":""}" aria-hidden="true"
    >${t?r`<img src=${t} alt="" />`:s}</span
  >`}function E(e,t,n,s,i,a,o=""){let l=c=>a(Math.min(s,Math.max(n,c)));return r`<div class="stepper" role="group" aria-label=${t}>
    <button class="ib" aria-label="Less" ?disabled=${e<=n} @click=${()=>l(e-i)}>
      ${g("minus")}
    </button>
    <span class="sv num" aria-live="polite">${e}${o?r`<small>${o}</small>`:f}</span>
    <button class="ib" aria-label="More" ?disabled=${e>=s} @click=${()=>l(e+i)}>
      ${g("plus")}
    </button>
  </div>`}function S(e,t,n,s){return r`<div class="segpick" role="radiogroup" aria-label=${s}>
    ${e.map(i=>r`<button
          role="radio"
          class=${i.value===t?"on":""}
          aria-checked=${i.value===t?"true":"false"}
          ?disabled=${i.disabled??!1}
          @click=${()=>n(i.value)}
        >
          ${i.label}
        </button>`)}
  </div>`}function w(e,t=f){return r`<div class="sec"><h3>${e}</h3>${t}</div>`}function R(e,t,n,s,i=!1){return r`<div class="selwrap">
    <select
      aria-label=${s}
      ?disabled=${i}
      @change=${a=>n(a.target.value)}
    >
      ${t.map(a=>r`<option value=${a.value} ?selected=${a.value===e}>${a.label}</option>`)}
    </select>
    ${g("down")}
  </div>`}var ki=24,bi=1500,oe={key:null,startY:0,startValue:0},re={key:"",text:"",at:0};function Pn(e,t){return(e%t+t)%t}function he(e){return String(e).padStart(2,"0")}function De(e,t,n,s,i=!1){let a=u=>s(Pn(u,t)),o=u=>{let m=t===60?5:3,p={ArrowUp:1,ArrowDown:-1,PageUp:m,PageDown:-m};if(u.key in p)u.preventDefault(),a(e+p[u.key]);else if(u.key==="Home"||u.key==="End")u.preventDefault(),a(u.key==="Home"?0:t-1);else if(/^[0-9]$/.test(u.key)){u.preventDefault();let A=re.key!==n||Date.now()-re.at>bi;re.text=A?u.key:(re.text+u.key).slice(-2),re.key=n,re.at=Date.now();let b=parseInt(re.text,10);b<t&&a(b)}},l=u=>{oe.key=n,oe.startY=u.clientY,oe.startValue=e,u.currentTarget.setPointerCapture(u.pointerId)},c=u=>{if(oe.key!==n)return;let m=Pn(oe.startValue+Math.round((oe.startY-u.clientY)/ki),t);m!==e&&s(m)},d=()=>{oe.key=null},h=u=>{u.preventDefault(),a(e+(u.deltaY<0?1:-1))};return r`<span
    class="tbox num ${i?"sm":""}"
    role="spinbutton"
    tabindex="0"
    aria-label=${n}
    aria-valuemin="0"
    aria-valuemax=${t-1}
    aria-valuenow=${e}
    aria-valuetext=${he(e)}
    @keydown=${o}
    @pointerdown=${l}
    @pointermove=${c}
    @pointerup=${d}
    @pointercancel=${d}
    @wheel=${h}
    >${he(e)}</span
  >`}function $i(e){let t=/^(\d{1,2}):(\d{2})/.exec(e??"");return t?[Math.min(23,parseInt(t[1],10)),Math.min(59,parseInt(t[2],10))]:[0,0]}function me(e,t,n){let[s,i]=$i(t);return r`<div class="trow24" role="group" aria-label=${e}>
    <span class="lbl">${e}</span>
    <span class="tboxes sm">
      ${De(s,24,`${e}, hour`,a=>n(`${he(a)}:${he(i)}`),!0)}<span class="tsep sm num" aria-hidden="true">:</span>${De(i,60,`${e}, minute`,a=>n(`${he(s)}:${he(a)}`),!0)}
    </span>
  </div>`}var Tt=50,Dn="wakeup-recent-entities",Wn=20;function Rn(){try{let e=JSON.parse(window.localStorage.getItem(Dn)??"[]");return Array.isArray(e)?e.filter(t=>typeof t=="string"):[]}catch{return[]}}function yi(e){try{let t=[e,...Rn().filter(n=>n!==e)].slice(0,Wn);window.localStorage.setItem(Dn,JSON.stringify(t))}catch{}}function P(e,t){let n=e?.states?.[t]?.attributes.friendly_name;return typeof n=="string"&&n?n:t}function xi(e,t){let n=e?.entities?.[t],s=n?.area_id??(n?.device_id?e?.devices?.[n.device_id]?.area_id:null);return s?e?.areas?.[s]?.name??"":""}function Ct(e,t){let n=e?.states??{},s=[];for(let[i,a]of Object.entries(n)){if(t&&!t(i,a.attributes,a.state))continue;let o=xi(e,i);s.push({value:i,name:P(e,i),detail:`${i} \xB7 ${a.state}`,words:`${i} ${o}`})}return s}var We=class extends F{constructor(){super(...arguments);this.filter=null;this.value="";this.label="Entity";this.placeholder="Search";this.plain=!1;this.exclude=[];this.always=!1;this.query="";this.open=!1}all(){return(this.items??Ct(this.source?.(),this.filter)).filter(s=>s.value===this.value||!this.exclude.includes(s.value))}found(n){let s=this.query.toLowerCase().split(/\s+/).filter(Boolean),i=n.filter(l=>{let c=`${l.name} ${l.value} ${l.words??""}`.toLowerCase();return s.every(d=>c.includes(d))}),a=Rn(),o=l=>{if(l.value===this.value)return-1;let c=a.indexOf(l.value);return c<0?Wn:c};return i.sort((l,c)=>o(l)-o(c)||l.name.localeCompare(c.name))}closeLater(){window.setTimeout(()=>{this.renderRoot.activeElement||(this.open=!1)},200)}choose(n){yi(n.value),this.value=n.value,this.query="",this.open=!1,this.dispatchEvent(new CustomEvent("picked",{detail:{value:n.value},bubbles:!0,composed:!0}))}row(n){let s=n.value===this.value;return r`<button
      class=${s?"sel":""}
      role="option"
      aria-selected=${s?"true":"false"}
      data-value=${n.value}
      @mousedown=${i=>i.preventDefault()}
      @blur=${()=>this.closeLater()}
      @click=${()=>this.choose(n)}
    >
      <span class="rl"><span class="pn">${n.name}</span><span class="s">${n.detail}</span></span>
      ${n.aside?r`<span class="aside">${n.aside}</span>`:f}
      ${s?g("check"):f}
    </button>`}render(){let n=this.all(),s=n.find(c=>c.value===this.value),i=this.open||!!this.query||this.always,a=i?this.found(n):[],o=a.slice(0,Tt),l=c=>{c.key==="Escape"&&i?(c.stopPropagation(),this.query="",this.open=!1):c.key==="Enter"&&o.length?(c.preventDefault(),this.choose(o[0])):c.key==="ArrowDown"&&(c.preventDefault(),this.open=!0,this.updateComplete.then(()=>this.renderRoot.querySelector(".list button")?.focus()))};return r`<div class="field ${this.open?"focus":""}">
        ${g("search")}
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
        ${i?r`<span class="count">${a.length} of ${n.length}</span>`:s?.aside&&!this.plain?r`<span class="aside">${s.aside}</span>`:f}
      </div>
      ${i?r`<div class="list" role="listbox" aria-label=${this.label}>
            ${o.map(c=>this.row(c))}
            ${a.length>Tt?r`<div class="none">${a.length-Tt} more: type more of the name.</div>`:f}
            ${a.length?f:r`<div class="none">Nothing matches.</div>`}
          </div>`:s&&!this.items?r`<div class="list">${this.row(s)}</div>`:f}`}};We.properties={source:{attribute:!1},items:{attribute:!1},filter:{attribute:!1},value:{},label:{},placeholder:{},exclude:{attribute:!1},always:{type:Boolean},plain:{type:Boolean},query:{state:!0},open:{state:!0}},We.styles=te`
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
  `;customElements.get("wk-entity-picker")||customElements.define("wk-entity-picker",We);var Mn=new Map;function zn(e,t){let n=`${e}|${t}`,s=Mn.get(n);if(!s){let i={hour:"2-digit",minute:"2-digit",hourCycle:"h23",timeZone:e};t&&(i.weekday="short");try{s=new Intl.DateTimeFormat("en-GB",i)}catch{delete i.timeZone,s=new Intl.DateTimeFormat("en-GB",i)}Mn.set(n,s)}return s}function T(e,t){let n=typeof e=="string"?Date.parse(e):e;return Number.isNaN(n)?"--:--":zn(t,!1).format(n)}function Et(e,t){let n=typeof e=="string"?Date.parse(e):e;return zn(t,!0).formatToParts(n).find(i=>i.type==="weekday")?.value??""}function Ye(e,t){try{return new Intl.DateTimeFormat("en-CA",{timeZone:t}).format(e)}catch{return new Intl.DateTimeFormat("en-CA").format(e)}}function ge(e,t,n){let s=Date.parse(e);return Number.isNaN(s)?"":Ye(s,n)===Ye(t,n)?"today":Ye(s,n)===Ye(t+864e5,n)?"tomorrow":Et(s,n)}function Ai(e){let t=Math.max(0,Math.round(e/6e4));if(t<1)return"less than a minute";if(t<60)return`${t} min`;let n=Math.floor(t/60);if(n<24)return t%60?`${n} h ${t%60} min`:`${n} h`;let s=Math.floor(n/24);return n%24?`${s} d ${n%24} h`:`${s} d`}function Pt(e,t){let n=Date.parse(e);return Number.isNaN(n)?"":`in ${Ai(n-t)}`}function Nn(e,t){let n=Date.parse(e);return Number.isNaN(n)?0:Math.max(0,Math.floor((t-n)/6e4))}var Xe=[{day:"sun",letter:"S",short:"Sun"},{day:"mon",letter:"M",short:"Mon"},{day:"tue",letter:"T",short:"Tue"},{day:"wed",letter:"W",short:"Wed"},{day:"thu",letter:"T",short:"Thu"},{day:"fri",letter:"F",short:"Fri"},{day:"sat",letter:"S",short:"Sat"}],Re=[{repeat:"every_day",label:"Every day",days:["sun","mon","tue","wed","thu","fri","sat"]},{repeat:"sun_thu",label:"Sun to Thu",days:["sun","mon","tue","wed","thu"]},{repeat:"fri_sat",label:"Fri, Sat",days:["fri","sat"]},{repeat:"mon_fri",label:"Mon to Fri",days:["mon","tue","wed","thu","fri"]},{repeat:"sat_sun",label:"Sat, Sun",days:["sat","sun"]},{repeat:"once",label:"Once",days:[]}];function pe(e,t){return e==="custom"?t:Re.find(n=>n.repeat===e)?.days??[]}function Je(e,t,n){if(e.repeat==="custom"){let i=new Set(e.days),a=Xe.filter(o=>i.has(o.day)).map(o=>o.short);return a.length?a.join(", "):"No days"}let s=Re.find(i=>i.repeat===e.repeat);return e.repeat==="once"&&e.next?`Once, ${ge(e.next,t,n)}`:s?.label??e.repeat}var In=["mon","tue","wed","thu","fri","sat","sun"];function Ze(e){return e.filter(t=>t>=0&&t<7).map(t=>In[t])}function Qe(e){return e.map(t=>In.indexOf(t)).filter(t=>t>=0).sort((t,n)=>t-n)}function N(e){let t=Math.abs(Math.round(e));return t<60?`${t} min`:t%60?`${Math.floor(t/60)} h ${t%60} min`:`${Math.floor(t/60)} h`}function Me(e,t){return e?`${N(e)} ${e<0?"before":"after"} ${t}`:`At ${t}`}function ve(e,t,n){let s=Date.parse(e);if(Number.isNaN(s))return"";let i=ge(e,t,n),a=T(s,n);return i==="today"?`${parseInt(a.slice(0,2),10)>=18?"Tonight":"Today"} ${a}`:`${i.charAt(0).toUpperCase()}${i.slice(1)} ${a}`}function Ln(e,t){try{return new Intl.DateTimeFormat("en-GB",{weekday:"long",timeZone:t}).format(e)}catch{return new Intl.DateTimeFormat("en-GB",{weekday:"long"}).format(e)}}var _i=/\.(mp3|wav|caf|aiff?|aifc|ogg|oga|opus|flac|m4a|aac)$/i;function K(e){return!e||e==="random"?"Random":e.replace(_i,"")}function Un(e){if(e===null)return"length unknown";let t=Math.round(e);return`${Math.floor(t/60)}:${String(t%60).padStart(2,"0")}`}function On(e){return e>=1e6?`${(e/1e6).toFixed(1)} MB`:`${Math.max(1,Math.round(e/1e3))} KB`}function O(e){return String(e).padStart(2,"0")}function x(e){return e.endsWith("s")?`${e}'`:`${e}'s`}function _(e){return e.length<=1?e.join(""):`${e.slice(0,-1).join(", ")} and ${e[e.length-1]}`}function I(e,t){return`${e} ${t}${e===1?"":"s"}`}function D(e){return e.snapshot?.hub.triggers??[]}function k(e,t){return t?D(e).find(n=>n.config.id===t):void 0}function q(e,t){return t?e.snapshot?.hub.places.find(n=>n.id===t)?.name??null:null}function Fn(e){return e.kind==="event"?"bolt":e.entity.startsWith("sun.")?"sun":"clock"}function jn(e,t){if(t.kind==="entity_time")return`Time from ${t.entity}${t.attribute?`, ${t.attribute}`:""}`;let n=t.trigger,s=Array.isArray(n.entity_id)?n.entity_id[0]:n.entity_id,i=P(e.hass,s??""),a=e.hass?.states?.[s??""]?.attributes.unit_of_measurement,o=typeof a=="string"&&a?` ${a}`:"",l;if(n.platform==="numeric_state")l=n.above!==void 0?`goes above ${n.above}${o}`:`goes below ${n.below}${o}`;else{let d=Array.isArray(n.to)?n.to.join(" or "):n.to;l=d?`changes to ${d}`:"changes"}let c=(n.for?.hours??0)*60+(n.for?.minutes??0);return`When ${i} ${l}${c?` for ${N(c)}`:""}`}function we(e){let t=e.split(".")[0];return t==="light"?"light":t==="cover"?"cover":t==="climate"?"climate":t==="button"||t==="input_button"?"press":t==="script"?"script":t==="scene"?"scene":"on"}function ze(e){switch(e.kind){case"light":return"sun";case"cover":return"blinds";case"climate":return"snow";case"press":return"button";case"script":return"script";case"scene":return"sun";default:return"power"}}function Ne(e){let t=e.config.kind==="light"?e.config.fade:null;return(t&&!t.minutes?e.summary.replace(/ over \d+ min$/,""):e.summary).replace(/(\d) (%|K|min)\b/g,"$1\xA0$2").replace(/(\d) %/g,"$1\xA0%")}function tt(e){return e?`${N(e)} ${e<0?"before":"after"}`:"at the alarm"}function Bn(e,t){let n=t.config.when;if(n.kind==="clock")return"Set time";if(t.held)return Me(t.offset??n.offset,k(e,n.trigger)?.config.label??"its trigger");let s=t.effective.trigger_name??k(e,n.trigger)?.name??"a deleted trigger",i=t.effective.trigger&&t.effective.trigger!==n.trigger?" (your place)":"";return Me(t.offset??n.offset,`${s}${i}`)}function Ie(e,t,n,s=t.place){let i=k(e,n),a=i?.config;if(!a||!a.place||!s||a.place===s)return{trigger:i,held:null};let o=a.label.trim().toLowerCase(),l=D(e).find(c=>c.config.place===s&&c.config.kind===a.kind&&c.config.label.trim().toLowerCase()===o);return l?{trigger:l,held:null}:{trigger:void 0,held:`Off in ${q(e,s)??"this place"}: no ${a.label} trigger there`}}function Vn(e,t,n){return t.alarms.filter(s=>s.config.when.kind==="trigger"&&!!Ie(e,t,s.config.when.trigger,n).held)}function Dt(e,t){let n=t.config.when;return n.kind==="trigger"&&k(e,n.trigger)?.config.kind==="event"}function Kn(e,t){let n=t.config.actions.map(i=>e.actions.find(a=>a.config.id===i.action)?.config.name).filter(i=>!!i),s=t.effective.devices_text.replace(/^Rings on /,"");return n.length?`${s} \xB7 ${n.length===1?n[0]:I(n.length,"action")}`:s}function qn(e,t,n){if(!n.held)return null;let s=n.config.when,i=s.kind==="trigger"?k(e,s.trigger)?.config.label:void 0,a=q(e,t.place);return i&&a?`Off in ${a}: no ${i} trigger there`:`Off: ${n.held}`}var et=6e4,Hn=864e5;function nt(e,t,n){let s=n.id?t.alarms.find(d=>d.config.id===n.id):void 0;if(n.whenKind==="clock"){let d=`${O(n.hour)}:${O(n.minute)}`,h=pe(n.repeat,n.days),u=s&&s.repeat===n.repeat&&h.join()===pe(s.repeat,s.days).join();if(s?.next&&s.config.when.kind==="clock"&&s.time===d&&u)return Date.parse(s.next);let m=Math.ceil((e.now+1)/et)*et,p=!1;for(let b=0;b<1500&&!p;b++)T(m,e.zone)===d?p=!0:m+=et;if(!p)return null;if(!h.length)return m;let A=new Set(h);for(let b=0;b<8;b++,m+=Hn)if(A.has(Et(m,e.zone).toLowerCase().slice(0,3)))return m;return null}let{trigger:i,held:a}=Ie(e,t,n.trigger);if(a||!i||i.config.kind==="event"||!i.next)return null;let o=n.before?-n.offset:n.offset,c=s&&s.config.when.kind==="trigger"&&s.config.when.trigger===n.trigger&&s.offset===o&&s.next?Date.parse(s.next):Date.parse(i.next)+o*et;for(;c<e.now;)c+=Hn;return c}function Si(e,t){let n=t.next;if(!n)return"No alarm set";let s=[n.name,`${n.estimated?"about ":""}${Pt(n.time,e.now)}`];return n.devices.length&&s.push(n.devices.join(", ")),s.join(" \xB7 ")}function Ti(e,t){let n=t.next;return r`<div class="hero">
    <div class="hero-l">Next alarm</div>
    <div class="hero-t num">${n?T(n.time,e.zone):"--:--"}</div>
    <div class="hero-s">${Si(e,t)}</div>
  </div>`}function Ci(e,t){if(t.held)return"--:--";if(t.config.when.kind==="clock")return t.time;if(Dt(e,t))return"On event";if(t.next)return T(t.next,e.zone);let n=k(e,t.effective.trigger??t.trigger);return n?.next?T(Date.parse(n.next)+t.offset*6e4,e.zone):"--:--"}function Ei(e,t){let n=Je(t,e.now,e.zone);if(!Dt(e,t))return n;let s=t.config.window;return s?`${s.after} to ${s.before}`:n}function Gn(e,t,n,s=!1){let i=`alarm:${n.config.id}`,a=e.val(i,n.enabled),o=n.config.name||"Alarm",l=Ci(e,n),c=l==="On event",d=n.config.when,h=d.kind==="trigger"&&!k(e,d.trigger),u=n.error??qn(e,t,n)??(h?"Its trigger was deleted: choose another one.":null);return r`<div class="row al ${a&&!n.held?"":"off"}">
    <button
      class="rl rowbtn"
      data-alarm=${n.config.id}
      aria-label="Edit ${o} ${l}"
      @click=${()=>e.openEditor(n.config.id)}
    >
      <span class="t num ${c?"ev":""}">${l}${n.estimated&&!c?r`<small> about</small>`:f}</span>
      <span class="s"><b class="nm">${o}</b> · ${Ei(e,n)}</span>
      ${s?f:r`<span class="s2">${g(d.kind==="clock"?"clock":"bolt")} ${Bn(e,n)}</span>
            <span class="s2">${g("bell")} ${Kn(t,n)}</span>`}
      ${u?r`<span class="s2 warn">${g("info")} ${u}</span>`:f}
    </button>
    ${M(a,`${o} on`,m=>{e.pending={...e.pending,[i]:m},e.call("wakeup/alarm/update",{person:t.id,alarm:n.config.id,changes:{enabled:m}})})}
  </div>`}function st(e,t){let n=t.trash.length,s=e.val("alarms_on",t.defaults.alarms_on);return r`
    ${Ti(e,t)}
    ${w("Alarms",r`<span class="links">
        ${n?r`<button class="lnk" data-action="restore" @click=${()=>e.sheet="restore"}>Restore</button
              ><span class="dot-sep" aria-hidden="true">·</span>`:f}
        <button class="lnk" data-action="add-alarm" @click=${()=>e.openEditor(null)}>+ Add alarm</button>
      </span>`)}
    ${s?f:r`<div class="hint warnbox">All of ${t.name}'s alarms are switched off (Settings).</div>`}
    ${t.alarms.length?r`<div class="card">${t.alarms.map(i=>Gn(e,t,i))}</div>`:r`<div class="card pad s">No alarms yet. An alarm rings at a clock time or at a trigger, such as a prayer time.</div>`}
  `}function Yn(e,t){let n=t.next;return r`<div class="bed">
    <section class="bl" aria-label="Clock">
      <div class="prow">
        ${e.people.map(s=>r`<button
              class="pc ${s.id===t.id?"sel":""}"
              aria-pressed=${s.id===t.id?"true":"false"}
              @click=${()=>e.pick(s.id)}
            >
              ${X(s.name,s.picture)}<b>${s.name}</b>
            </button>`)}
      </div>
      <div class="b-clock num">${T(e.now,e.zone)}</div>
      <div class="b-next">
        ${n?`Next: ${n.name} ${T(n.time,e.zone)} \xB7 ${Pt(n.time,e.now)}`:"No alarm set"}
      </div>
      <div class="b-acts">
        <button class="btn" @click=${()=>e.openEditor(null)}>${g("plus")} Alarm</button>
        <button class="btn ghost" @click=${()=>{e.testRing()}}>${g("bell")} Test ring</button>
      </div>
    </section>
    <section class="br" aria-label="Wake-up">
      ${e.renderTabs()}
      <div class="br-body" role="tabpanel">
        ${e.tab==="alarms"?r`<div class="card">
              ${t.alarms.map(s=>Gn(e,t,s,!0))}
              ${t.alarms.length?f:r`<div class="row s">No alarms yet.</div>`}
            </div>`:e.renderTab(t)}
      </div>
    </section>
  </div>`}var Xn=new Set(["unavailable","unknown"]),Pi=400;function W(e){return typeof e=="string"?e:typeof e=="number"?String(e):""}function J(e){let t=e.entity_id;return Array.isArray(t)?W(t[0]):W(t)}function Wt(e){let t=e.for;return t?(t.hours??0)*60+(t.minutes??0):0}function Rt(e){return(Array.isArray(e.state)?e.state:[e.state]).map(W).filter(Boolean)}function Mt(e,t,n){let s=e.hass?.states?.[t];if(!s||!e.hass?.formatEntityState)return n;try{return e.hass.formatEntityState(s,n)||n}catch{return n}}function it(e){return e.condition_sets.find(t=>t.default)??e.condition_sets.find(t=>t.config.id===e.default_set)}function at(e){return e?{condition:e.config.condition,conditions:e.config.conditions}:{condition:"and",conditions:[]}}function Di(e,t){return t&&"set"in t?at(e.condition_sets.find(n=>n.config.id===t.set)??it(e)):t??at(it(e))}function j(e,t){let n=i=>P(e.hass,i),s=i=>Wt(i)?` for ${N(Wt(i))}`:"";switch(t.condition){case"state":{let i=J(t);return`${n(i)} is ${Rt(t).map(a=>Mt(e,i,a)).join(" or ")}${s(t)}`}case"not":{let i=t.conditions?.[0];if(i?.condition==="state"){let a=J(i);return`${n(a)} is not ${Rt(i).map(o=>Mt(e,a,o)).join(" or ")}${s(i)}`}return"Not: a condition"}case"numeric_state":{let i=[];return t.above!==void 0&&i.push(`above ${W(t.above)}`),t.below!==void 0&&i.push(`below ${W(t.below)}`),`${n(J(t))} is ${i.join(" and ")}`}case"zone":return`${n(J(t))} is at ${n(W(t.zone))}`;case"time":{let i=(l,c)=>{let d=W(l);return d?/^\d\d:\d\d/.test(d)?d.slice(0,5):`the time of ${n(d)}`:c},a=Array.isArray(t.weekday)?t.weekday.map(W):t.weekday?[W(t.weekday)]:[],o=a.length?` on ${a.map(l=>l.charAt(0).toUpperCase()+l.slice(1,3)).join(", ")}`:"";return`Between ${i(t.after,"00:00")} and ${i(t.before,"24:00")}${o}`}default:return`A ${t.condition} condition`}}function Wi(e){if(e.condition==="time")return"clock";if(e.condition==="zone")return"pin";let t=e.condition==="not"?e.conditions?.[0]:e,n=t?J(t):"";return n.startsWith("climate.")?"snow":e.condition==="numeric_state"?"gauge":n.includes("bed")?"bed":"moon"}function es(e){if(e.condition==="not")return e.conditions?.flatMap(es)??[];let t=e.entity_id;return(Array.isArray(t)?t:[t]).map(W).filter(Boolean)}function Ri(e,t,n,s){let i=es(n);if(!i.length)return null;for(let a of s){let o=t.actions.find(l=>l.config.id===a)?.config;if(o&&i.every(l=>o.entities.includes(l))){let l=P(e.hass,i[0]);return`${o.name} changes ${l}, so ${l} is checked once, just before ${o.name} runs.`}}return null}function Z(e,t,n,s,i,a=[],o="No conditions: always counts as asleep."){let l=!i,c=[];return r`<div class="conds ${l?"greyed":""}">
    ${l?n.conditions.length>1?r`<div class="s">${n.condition==="and"?"All of these:":"Any of these:"}</div>`:f:S([{value:"and",label:"All of these"},{value:"or",label:"Any of these"}],n.condition,d=>i?.({...n,condition:d}),"All or any")}
    ${n.conditions.map((d,h)=>{let u=Ri(e,t,d,a);return u&&c.push(u),r`<div class="crow">
        <button
          class="rowbtn crow-b"
          ?disabled=${l}
          aria-label="Change: ${j(e,d)}"
          @click=${()=>Jn(e,s,d,h)}
        >
          ${g(Wi(d),"acc")}
          <span class="pn">${j(e,d)}</span>
          ${u?r`<span class="tag">checked once</span>`:f}
        </button>
        ${l?f:r`<button
              class="ib"
              aria-label="Remove: ${j(e,d)}"
              @click=${()=>i?.({...n,conditions:n.conditions.filter((m,p)=>p!==h)})}
            >
              ${g("close")}
            </button>`}
      </div>`})}
    ${n.conditions.length?f:r`<div class="s pad-v">${o}</div>`}
    ${l?f:r`<button class="lnk" data-action="add-condition" @click=${()=>Jn(e,s,null,null)}>
          ${g("plus")} Add a condition
        </button>`}
    ${c.map(d=>r`<div class="s">${d}</div>`)}
  </div>`}function Jn(e,t,n,s){let i=e.person,a={where:t,index:s,kind:"state",entity:"",negate:!1,states:[],other:null,known:null,forMinutes:0,above:"",below:"",person:i?.person??"",zone:e.snapshot?.hub.home_zone??"zone.home",after:"21:00",before:"12:00",check:null,foreign:null};if(n){let o=n.condition==="not"?n.conditions?.[0]??n:n;o.condition==="state"?Object.assign(a,{kind:"state",entity:J(o),negate:n.condition==="not",states:Rt(o),forMinutes:Wt(o)}):n.condition==="numeric_state"?Object.assign(a,{kind:"numeric",entity:J(n),above:W(n.above),below:W(n.below)}):n.condition==="zone"?Object.assign(a,{kind:"zone",person:J(n),zone:W(n.zone)}):n.condition==="time"&&(n.weekday!==void 0||![n.after,n.before].every(l=>l===void 0||/^\d\d:\d\d/.test(W(l))))?(a.kind="time",a.foreign=j(e,n)):n.condition==="time"?Object.assign(a,{kind:"time",after:W(n.after).slice(0,5)||"00:00",before:W(n.before).slice(0,5)||"23:59"}):a.foreign=j(e,n)}e.condDraft=a,e.sheet="condition",ss(e),a.entity&&a.kind==="state"&&ts(e,a.entity)}var zt=new Map;async function ts(e,t){let n=zt.get(t);if(!n)try{let i=await e.hass?.callWS({type:"wakeup/entity/states",entity_id:t});n=i?.states??Nt(e,t),i&&zt.set(t,n)}catch{n=Nt(e,t)}let s=e.condDraft;s&&s.entity===t&&(e.condDraft={...s,known:n})}function Mi(e){let t=e.other?.trim();return[...new Set([...e.states,...t?[t]:[]])]}function ns(e){switch(e.kind){case"state":{let t=Mi(e);if(!e.entity||!t.length)return null;let n={condition:"state",entity_id:e.entity,state:t.length===1?t[0]:t};return e.forMinutes>0&&(n.for={minutes:e.forMinutes}),e.negate?{condition:"not",conditions:[n]}:n}case"numeric":{if(!e.entity||e.above===""&&e.below==="")return null;let t={condition:"numeric_state",entity_id:e.entity};return e.above!==""&&!Number.isNaN(Number(e.above))&&(t.above=Number(e.above)),e.below!==""&&!Number.isNaN(Number(e.below))&&(t.below=Number(e.below)),"above"in t||"below"in t?t:null}case"zone":return e.person&&e.zone?{condition:"zone",entity_id:e.person,zone:e.zone}:null;case"time":return e.after&&e.before&&e.after!==e.before?{condition:"time",after:e.after,before:e.before}:null}}var Zn;function ss(e){return window.clearTimeout(Zn),new Promise(t=>{Zn=window.setTimeout(async()=>{let n=e.condDraft,s=e.person,i=n?ns(n):null;if(!n||!s||!i){n&&(e.condDraft={...n,check:null}),t();return}try{let o=(await e.hass?.callWS({type:"wakeup/conditions/check",person:s.id,conditions:{condition:"and",conditions:[i]}}))?.items[0],l=o?.result,c=l==null?"unknown (left out)":l?"true":"false";e.condDraft===n&&(e.condDraft={...n,check:`Right now: ${o?.text??j(e,i)}: ${c}.`})}catch(a){let o=a&&typeof a=="object"&&"message"in a?String(a.message):"";e.condDraft===n&&(e.condDraft={...n,check:`Home Assistant refuses it: ${o}`})}t()},Pi)})}function z(e,t){e.condDraft&&(e.condDraft={...e.condDraft,...t},ss(e))}function Nt(e,t){let n=e.hass?.states?.[t];if(!n)return["on","off"];let s=t.split(".")[0],i=n.attributes,a;return s==="climate"&&Array.isArray(i.hvac_modes)?a=i.hvac_modes.map(W):(s==="input_select"||s==="select")&&Array.isArray(i.options)?a=i.options.map(W):s==="person"||s==="device_tracker"?a=["home","not_home"]:s==="media_player"?a=["playing","paused","idle","off"]:s==="cover"?a=["open","closed"]:s==="lock"?a=["locked","unlocked"]:a=["on","off"],!Xn.has(n.state)&&!a.includes(n.state)&&(a=[...a,n.state]),a.filter(o=>o&&!Xn.has(o))}var zi=(e,t,n)=>!Number.isNaN(Number(n))||typeof t.unit_of_measurement=="string";function Qn(e,t=!1){let n=e.condDraft,s=e.person;if(!n||!s)return;let i=t?null:ns(n);if(!t&&!i){e.toast("Fill in the condition first");return}let a=o=>{let l=[...o.conditions];return n.index===null?i&&l.push(i):i?l[n.index]=i:l.splice(n.index,1),{...o,conditions:l}};if(n.where==="alarm"&&e.draft)e.draft={...e.draft,conditions:a(Di(s,e.draft.conditions))};else if(n.where==="entry"&&e.entDraft){let o=e.entDraft.entry,l=o.conditions&&!("set"in o.conditions)?o.conditions:{condition:"and",conditions:[]};e.entDraft={...e.entDraft,entry:{...o,conditions:a(l)}}}else if(n.where==="set"&&e.setDraft){let o=a(e.setDraft);e.setDraft={...e.setDraft,conditions:o.conditions}}e.closeSheet()}function Ni(e){e.closeSheet()}function is(e){let t=e.condDraft;if(!t)return r``;let n=e.person,s=[{value:"state",label:"Entity state"},{value:"numeric",label:"Number"},{value:"zone",label:"At a place (zone)"},{value:"time",label:"Time window"}],i;if(t.kind==="state"){let a=t.entity?t.known??Nt(e,t.entity):[],o=[...new Set([...a,...t.states])],l=h=>z(e,{states:t.states.includes(h)?t.states.filter(u=>u!==h):[...t.states,h]}),c=e.hass?.states?.[t.entity],d=!!c&&typeof c.attributes.unit_of_measurement=="string"&&!Number.isNaN(Number(c.state));i=r`<span class="lbl">Entity</span>
      <wk-entity-picker
        label="Entity"
        .source=${e.states}
        .filter=${null}
        .value=${t.entity}
        @picked=${h=>{let u=h.detail.value;z(e,{entity:u,states:[],other:null,known:zt.get(u)??null}),ts(e,u)}}
      ></wk-entity-picker>
      ${d?r`<div class="s">${P(e.hass,t.entity)} is a number:
            <button class="lnk inl" @click=${()=>z(e,{kind:"numeric"})}>compare it as a Number</button>.</div>`:f}
      <span class="lbl">Is</span>
      ${S([{value:"is",label:"is"},{value:"not",label:"is not"}],t.negate?"not":"is",h=>z(e,{negate:h==="not"}),"Is or is not")}
      ${t.entity?r`<div class="chips" role="group" aria-label="States">
              ${o.map(h=>{let u=t.states.includes(h);return r`<button class="rep ${u?"on":""}" aria-pressed=${u?"true":"false"} data-state=${h} @click=${()=>l(h)}>
                  ${Mt(e,t.entity,h)}
                </button>`})}
              <button
                class="rep dash ${t.other!==null?"on":""}"
                aria-pressed=${t.other!==null?"true":"false"}
                data-action="other-value"
                @click=${()=>z(e,{other:t.other===null?"":null})}
              >
                Other value
              </button>
            </div>
            ${t.other!==null?r`<input class="in" aria-label="Other value" placeholder="The state as Home Assistant stores it" .value=${t.other}
                  @input=${h=>z(e,{other:h.target.value})} />`:f}
            <div class="s">
              ${t.known===null?"Reading the entity's states\u2026 ":""}States from the entity's own list and the last 10 days. Pick more than
              one for "any of these".
            </div>`:r`<div class="s">Choose an entity: its states show here.</div>`}
      <span class="lbl">For at least</span>
      ${E(t.forMinutes,"For at least, minutes",0,240,1,h=>z(e,{forMinutes:h}),"min")}`}else if(t.kind==="numeric")i=r`<span class="lbl">Entity</span>
      <wk-entity-picker
        label="Entity with a number"
        .source=${e.states}
        .filter=${zi}
        .value=${t.entity}
        @picked=${a=>z(e,{entity:a.detail.value})}
      ></wk-entity-picker>
      <div class="grid2">
        <label class="f"
          ><span class="lbl">Above</span
          ><input class="in" inputmode="decimal" .value=${t.above} @input=${a=>z(e,{above:a.target.value.trim()})}
        /></label>
        <label class="f"
          ><span class="lbl">Below</span
          ><input class="in" inputmode="decimal" .value=${t.below} @input=${a=>z(e,{below:a.target.value.trim()})}
        /></label>
      </div>
      <div class="s">Fill in one or both.</div>`;else if(t.kind==="zone")i=r`<span class="lbl">Person</span>
      <wk-entity-picker
        label="Person"
        .source=${e.states}
        .filter=${a=>a.startsWith("person.")||a.startsWith("device_tracker.")}
        .value=${t.person}
        @picked=${a=>z(e,{person:a.detail.value})}
      ></wk-entity-picker>
      <span class="lbl">Zone</span>
      <wk-entity-picker
        label="Zone"
        .source=${e.states}
        .filter=${a=>a.startsWith("zone.")}
        .value=${t.zone}
        @picked=${a=>z(e,{zone:a.detail.value})}
      ></wk-entity-picker>
      <div class="s">For example ${n?x(n.name):"the person's"} phone at Home: away means no ring.</div>`;else{let a=t.before<t.after;i=r`${me("From",t.after,o=>z(e,{after:o}))} ${me("Until",t.before,o=>z(e,{before:o}))}
      <div class="s">
        ${t.after===t.before?"From and Until must differ.":a?`Crosses midnight: from ${t.after} in the evening until ${t.before} the next day.`:`From ${t.after} until ${t.before} the same day.`}
      </div>`}return r`<div class="ebar sh">
      <button class="lnk" @click=${()=>Ni(e)}>Cancel</button>
      <h2>${t.index===null?"Add condition":"Change condition"}</h2>
      <button class="lnk strong" data-action="save-condition" @click=${()=>Qn(e)}>${t.index===null?"Add":"Done"}</button>
    </div>
    <div class="form-sheet">
      <span class="lbl">Kind</span>
      <div class="chips" role="radiogroup" aria-label="Kind">
        ${s.map(a=>r`<button
              class="rep ${t.kind===a.value?"on":""}"
              role="radio"
              aria-checked=${t.kind===a.value?"true":"false"}
              @click=${()=>z(e,{kind:a.value})}
            >
              ${a.label}
            </button>`)}
      </div>
      ${t.foreign?r`<div class="hint warnbox">"${t.foreign}" was made outside this view and cannot be shown here. Saving replaces it with the condition below; Cancel keeps it.</div>`:f}
      ${i}
      ${t.check?r`<div class="s now">${t.check}</div>`:f}
      ${t.index!==null?r`<button class="danger" @click=${()=>Qn(e,!0)}>${g("trash")} Remove condition</button>`:f}
    </div>`}var Ii=40,Li=30,Ui=400;function rs(){let e=crypto.getRandomValues(new Uint8Array(4));return Array.from(e,t=>t.toString(16).padStart(2,"0")).join("")}function Oi(e){let t=e.used_by.filter(i=>!i.action).length,n=e.used_by.filter(i=>i.action).length,s=[t?I(t,"alarm"):"",n?I(n,"alarm action"):""].filter(Boolean);return s.length?`Used by ${s.join(" and ")}`:"Not used"}function Hi(e){return[...new Set(e.used_by.map(t=>t.name||"Alarm"))]}function ls(e){return e.condition_sets.map(t=>structuredClone(t.config))}async function cs(e,t,n,s,i){let a=await e.call("wakeup/condition_sets/set",{person:t.id,sets:n,default_set:s});if(!a)return!1;Fi(e,t,n);let o=Array.isArray(a.copied)?a.copied:[];return e.toast(o.length?`${i}. ${_(o)} keep${o.length===1?"s":""} a copy of it.`:i),!0}function Fi(e,t,n){let s=new Map(t.condition_sets.filter(a=>!n.some(o=>o.id===a.config.id)).map(a=>[a.config.id,a.config]));if(!s.size)return;let i=a=>{let o=a&&"set"in a?s.get(a.set):void 0;return o?{condition:o.condition,conditions:structuredClone(o.conditions)}:a};e.draft&&(e.draft={...e.draft,conditions:i(e.draft.conditions),actions:e.draft.actions.map(a=>({...a,conditions:i(a.conditions)}))}),e.entDraft&&(e.entDraft={...e.entDraft,entry:{...e.entDraft.entry,conditions:i(e.entDraft.entry.conditions)}})}async function rt(e,t,n,s){let i=n.trim();if(!i)return e.toast("Give the set a name first"),null;if(t.condition_sets.some(l=>l.config.name.toLowerCase()===i.toLowerCase()))return e.toast(`There is a set called ${i} already`),null;let a=rs(),o=[...ls(t),{id:a,name:i,condition:s.condition,conditions:structuredClone(s.conditions)}];return await cs(e,t,o,t.default_set,`Saved ${i}`)?a:null}function ds(e,t){let n=e.mayChange(t),s=t.condition_sets.length>=Li;return r`${w("Condition sets",n&&!s?r`<button class="lnk" data-action="new-set" @click=${()=>ot(e,null)}>+ New set</button>`:f)}
    <div class="card">
      ${t.condition_sets.map(i=>r`<button class="row rowbtn" data-set=${i.config.id} ?disabled=${!n} @click=${()=>ot(e,i.config.id)}>
            <span class="dk">${g(i.default?"bed":"check","acc")}</span>
            <span class="rl">
              <span class="pn">${i.config.name} ${i.default?r`<span class="tag on">Default</span>`:f}</span>
              <span class="s">${i.config.conditions.length?i.text:"No conditions: always true"}</span>
              ${i.error?r`<span class="s2 warn">${i.error}</span>`:r`<span class="s2">${Oi(i)}</span>`}
            </span>
            ${n?g("chev"):f}
          </button>`)}
    </div>
    <div class="hint">
      Each alarm uses ${x(t.name)} default set, another set, or its own conditions. Action entries can use a set too.
    </div>`}function ot(e,t){let n=e.person;if(!n||!e.mayChange(n))return;let s=t?n.condition_sets.find(i=>i.config.id===t):void 0;t&&!s||(e.setDraft=s?{id:s.config.id,name:s.config.name,condition:s.config.condition,conditions:structuredClone(s.config.conditions),makeDefault:s.default,check:null}:{id:null,name:"",condition:"and",conditions:[],makeDefault:!1,check:null},e.sheet="set",lt(e))}function It(e,t){e.setDraft&&(e.setDraft={...e.setDraft,...t},("condition"in t||"conditions"in t)&&lt(e))}var as;function lt(e){return window.clearTimeout(as),new Promise(t=>{as=window.setTimeout(async()=>{let n=e.setDraft,s=e.person;if(!n||!s)return t();if(!n.conditions.length)return e.setDraft={...n,check:"Right now: true (no conditions)."},t();try{let i=await e.hass?.callWS({type:"wakeup/conditions/check",person:s.id,conditions:{condition:n.condition,conditions:n.conditions}});if(i&&e.setDraft?.conditions===n.conditions&&e.setDraft.condition===n.condition){let a=i.items.filter(c=>c.result===!1).map(c=>c.text),o=i.items.filter(c=>c.result===null).map(c=>c.text),l=i.result?o.length?`. Unknown, left out: ${_(o)}`:"":a.length?`. False now: ${_(a)}`:"";e.setDraft={...e.setDraft,check:`Right now: ${i.result?"true":"false"}${i.assumed?" (assumed)":""}${l}.`}}}catch(i){let a=i&&typeof i=="object"&&"message"in i?String(i.message):"";e.setDraft&&(e.setDraft={...e.setDraft,check:`Home Assistant refuses it: ${a}`})}t()},Ui)})}async function os(e,t=!1){let n=e.setDraft,s=e.person;if(!n||!s)return;let i=n.name.trim();if(!t){if(!i)return e.toast("Give the set a name first");if(s.condition_sets.some(u=>u.config.id!==n.id&&u.config.name.toLowerCase()===i.toLowerCase()))return e.toast(`There is a set called ${i} already`)}let a=n.id??rs(),o={id:a,name:i,condition:n.condition,conditions:structuredClone(n.conditions)},l=ls(s),c;t?c=l.filter(u=>u.id!==n.id):n.id?c=l.map(u=>u.id===n.id?o:u):c=[...l,o];let d=!t&&n.makeDefault?a:s.default_set,h=t?`Deleted ${i||"the set"}`:n.id?`Saved ${i}`:`Added ${i}`;await cs(e,s,c,d,h)&&e.closeSheet()}function us(e){let t=e.setDraft,n=e.person;if(!t||!n)return r``;let s=t.id?n.condition_sets.find(l=>l.config.id===t.id):void 0,i=!!s?.default,a=s?Hi(s):[],o={condition:t.condition,conditions:t.conditions};return r`<div class="ebar sh">
      <button class="lnk" @click=${()=>e.closeSheet()}>Cancel</button>
      <h2>${t.id?"Condition set":"New condition set"}</h2>
      <button class="lnk strong" data-action="save-set" @click=${()=>{os(e)}}>Save</button>
    </div>
    <div class="form-sheet">
      <label class="lbl" for="wk-setname">Name</label>
      <input id="wk-setname" class="in" maxlength=${Ii} placeholder="Asleep, At home, Lie-in" .value=${t.name}
        @input=${l=>It(e,{name:l.target.value})} />
      <div class="f row0 tight">
        <span class="rl"><span class="pn">${x(n.name)} default</span>
          <span class="s">${i?"Alarms that do not choose a set use this one.":"Alarms that do not choose a set use the default."}</span></span>
        ${M(t.makeDefault,`${x(n.name)} default`,l=>It(e,{makeDefault:l}),i)}
      </div>
      ${Z(e,n,o,"set",l=>It(e,{condition:l.condition,conditions:l.conditions}),[],"No conditions: always true.")}
      ${s?.error?r`<div class="s warn">${s.error}</div>`:f}
      ${t.check?r`<div class="s now" data-check>${t.check}</div>`:f}
      ${s?r`<div class="s">
            ${a.length?`Used by ${_(a)}. A change here changes ${a.length===1?"it":a.length===2?"both":`all ${a.length}`}.`:"Not used by any alarm yet."}
          </div>`:f}
      ${t.id?r`<button class="danger" data-action="delete-set" ?disabled=${i} @click=${()=>{os(e,!0)}}>
              ${g("trash")} Delete set
            </button>
            ${i?r`<div class="hint c">The default set cannot be deleted; make another set the default first.</div>`:a.length?r`<div class="hint c">Deleting it gives ${_(a)} ${a.length===1?"its own copy":"their own copies"}, so nothing rings differently.</div>`:f}`:f}
    </div>`}var ji=720,Lt="__custom";function Ut(e){return e.when??(e.offset>0?"always":"asleep")}function Ot(e,t){return t.whenKind==="trigger"&&k(e,t.trigger)?.config.kind==="event"}function Bi(e,t,n){return n?"set"in n?t.condition_sets.find(s=>s.config.id===n.set)?.config.name??"a deleted set":n.conditions.length>1?I(n.conditions.length,"condition"):n.conditions[0]?j(e,n.conditions[0]):"":""}function Vi(e,t,n,s=!1){let i=Ut(n)==="asleep"?"only while asleep":"always",a=Bi(e,t,n.conditions);return[tt(s&&n.offset<0?0:n.offset),i,a].filter(Boolean).join(" \xB7 ")}function hs(e,t,n){let s=n.actions.map(o=>({entry:o,view:t.actions.find(l=>l.config.id===o.action)})).filter(o=>!!o.view),i=t.actions.filter(o=>!n.actions.some(l=>l.action===o.config.id)),a=t.alarms.filter(o=>o.config.id!==n.id&&o.config.actions.length);return r`${w("Actions",i.length?r`<button class="lnk" data-action="add-alarm-action" @click=${()=>e.sheet="pick-action"}>+ Add action</button>`:f)}
    <div class="card">
      ${s.map(({entry:o,view:l})=>r`<button class="row rowbtn" data-entry=${o.action} @click=${()=>Ht(e,o,!1)}>
            <span class="dk">${g(ze(l.config),"acc")}</span>
            <span class="rl">
              <span class="pn">${l.config.name}</span>
              <span class="s">${Vi(e,t,o,Ot(e,n))}</span>
              ${l.on?f:r`<span class="s2 warn">Off for every alarm (Actions)</span>`}
            </span>
            ${g("chev")}
          </button>`)}
      ${s.length?f:r`<div class="row s">
            ${t.actions.length?"No actions for this alarm.":"No actions yet: make them in Actions (lights, covers, heating)."}
          </div>`}
    </div>
    ${a.length?r`<button class="lnk below" data-action="copy-actions" @click=${()=>e.sheet="copy-actions"}>
          ${g("copy")} Copy actions from another alarm
        </button>`:f}`}function Ht(e,t,n){e.entDraft={entry:structuredClone(t),added:n},e.sheet="alarm-action"}function ke(e,t){let n=e.entDraft;n&&(e.entDraft={...n,entry:{...n.entry,...t}})}function fs(e,t=!1){let n=e.entDraft,s=e.draft;if(!n||!s)return;let i=n.entry.action,a;t?a=s.actions.filter(o=>o.action!==i):s.actions.some(o=>o.action===i)?a=s.actions.map(o=>o.action===i?n.entry:o):a=[...s.actions,n.entry],e.draft={...s,actions:a},e.closeSheet()}function Ki(e,t,n,s,i){let a=Ut(s)==="asleep",o=s.conditions,l=o?"set"in o?`the set ${t.condition_sets.find(H=>H.config.id===o.set)?.config.name??"(deleted)"} holds`:o.conditions.length?o.conditions.length===1?j(e,o.conditions[0]):o.condition==="and"?"its conditions hold":"one of its conditions holds":"":"",c=[a?`${t.name} is asleep`:"",l].filter(Boolean),d=c.length?` if ${c.join(" and ")}`:"",h=Ot(e,n),u=h&&s.offset<0?0:s.offset,m=h?null:nt(e,t,n),p;if(m===null)p=u?`Runs ${tt(u)}`:"Runs when the alarm rings";else{let H=m+u*6e4;p=`Runs at ${T(H,e.zone)} ${ge(new Date(H).toISOString(),e.now,e.zone)}`}let A=i?.config,b=A?.kind==="light"&&A.fade?A.fade.minutes?` The fade takes ${N(A.fade.minutes)}.`:u<0?` The fade takes the ${N(-u)}.`:" The fade takes 15 min.":"";return`${p}${d}.${b}${a?"":" It runs even when the alarm does not ring."}`}function qi(e,t,n,s){if(!s)return[];let i=n.conditions,a=i&&!("set"in i)?i.conditions:t.condition_sets.find(c=>i&&"set"in i?c.config.id===i.set:c.default)?.config.conditions??[],o=c=>{if(c.condition==="not")return(c.conditions??[]).flatMap(o);let d=c.entity_id;return(Array.isArray(d)?d:[d]).filter(h=>typeof h=="string"&&!!h)},l=a.flatMap(o).filter(c=>s.config.entities.includes(c));return[...new Set(l)].map(c=>P(e.hass,c))}function ms(e){let t=e.entDraft,n=e.person,s=e.draft;if(!t||!n||!s)return r``;let i=t.entry,a=n.actions.find($=>$.config.id===i.action),o=a?.config.name??"Action",l=s.name.trim()||(s.whenKind==="trigger"?k(e,s.trigger)?.config.label??"this alarm":"this alarm"),c=Ot(e,s),d=i.offset<0?"before":i.offset>0?"after":"at",h=Math.abs(i.offset)||15,u=i.conditions,m=u?"set"in u?u.set:Lt:"",p=u&&!("set"in u)?u:null,A=u&&"set"in u?n.condition_sets.find($=>$.config.id===u.set):void 0,b=s.actions.map($=>$.action),H=qi(e,n,s,a),He=e.ui.entrySetName;return r`<div class="ebar sh">
      <button class="lnk" @click=${()=>e.closeSheet()}>Cancel</button>
      <h2 class="clip">${o} in ${l}</h2>
      <button class="lnk strong" data-action="done-entry" @click=${()=>fs(e)}>${t.added?"Add":"Done"}</button>
    </div>
    <div class="form-sheet">
      <div class="s">${a?Ne(a):"This action was deleted."} (set in Actions).</div>
      <span class="lbl">When</span>
      ${S([{value:"before",label:"Before",disabled:c},{value:"at",label:"At the alarm"},{value:"after",label:"After"}],c&&d==="before"?"at":d,$=>ke(e,{offset:$==="at"?0:$==="before"?-h:h}),"When it runs")}
      ${d!=="at"&&!(c&&d==="before")?E(Math.abs(i.offset),`${o}: minutes ${d} the alarm`,1,ji,5,$=>ke(e,{offset:d==="before"?-$:$}),"min"):f}
      ${c?r`<div class="s">The alarm waits for an event, so nothing can run before it.</div>`:f}
      <span class="lbl">Runs</span>
      ${S([{value:"asleep",label:"Only while asleep"},{value:"always",label:"Always"}],Ut(i),$=>ke(e,{when:$}),"Runs")}
      ${H.length?r`<div class="s">${g("info")} ${o} changes ${_(H)}, so the alarm checks ${H.length===1?"it":"them"} once, just
            before ${o} runs.</div>`:f}
      <span class="lbl">Only when</span>
      ${R(m,[{value:"",label:"No extra conditions"},...n.condition_sets.map($=>({value:$.config.id,label:$.config.name})),{value:Lt,label:"Custom for this action"},...u&&"set"in u&&!A?[{value:u.set,label:"A deleted set"}]:[]],$=>ke(e,{conditions:$===""?null:$===Lt?structuredClone(p??{condition:"and",conditions:A?.config.conditions??[]}):{set:$}}),"Only when")}
      ${u&&"set"in u&&!A?r`<div class="s warn">${g("info")} This set was deleted: choose another one.</div>`:f}
      ${A?Z(e,n,A.config,"entry",null,b,"No conditions: always true."):f}
      ${p?r`${Z(e,n,p,"entry",$=>ke(e,{conditions:$}),b,"No extra conditions yet.")}
            ${p.conditions.length?He==null?r`<button class="lnk" data-action="entry-save-set" @click=${()=>e.setUi("entrySetName","")}>Save as a named set</button>`:r`<div class="namerow">
                    <input class="in" maxlength="40" aria-label="Name of the new set" placeholder="Name of the set" .value=${He}
                      @input=${$=>e.setUi("entrySetName",$.target.value)} />
                    <button class="btn" @click=${async()=>{let $=await rt(e,n,He,p);$&&(ke(e,{conditions:{set:$}}),e.setUi("entrySetName",null))}}>Save</button>
                  </div>`:f}`:f}
      <div class="s now">${Ki(e,n,s,i,a)}</div>
      ${t.added?f:r`<button class="danger" data-action="remove-entry" @click=${()=>fs(e,!0)}>${g("trash")} Remove from this alarm</button>`}
    </div>`}function gs(e){let t=e.person,n=e.draft;if(!t||!n)return r``;let s=t.alarms.filter(a=>a.config.id!==n.id&&a.config.actions.length),i=a=>{let o=a.config.actions.filter(d=>t.actions.some(h=>h.config.id===d.action)),l=new Set(o.map(d=>d.action)),c=e.draft;c&&(e.draft={...c,actions:[...c.actions.filter(d=>!l.has(d.action)),...structuredClone(o)]},e.closeSheet(),e.toast(`Copied ${I(o.length,"action")} from ${a.config.name||"the alarm"}`))};return r`<div class="card flat picklist">
      ${s.map(a=>{let o=a.config.actions.map(l=>{let c=t.actions.find(d=>d.config.id===l.action);return c?`${c.config.name} (${tt(l.offset)})`:null}).filter(l=>!!l);return r`<button class="row rowbtn" data-copy=${a.config.id} @click=${()=>i(a)}>
          <span class="dk">${g("alarm")}</span>
          <span class="rl"><span class="pn">${a.config.name||"Alarm"}</span><span class="s">${o.join(", ")}</span></span>
          ${g("copy")}
        </button>`})}
    </div>
    <div class="hint">Each action comes with its time, whether it runs only while asleep, and its conditions. An action this alarm has
      already is replaced by the copy.</div>`}var Ft="/api/media_source/local_source/upload",Gi=20*1024*1024;function Le(e){if(typeof e=="string")return r`<p>${e}</p>`;if(Array.isArray(e))return r`<ol>
      ${e.filter(t=>typeof t=="string").map(t=>r`<li>${t}</li>`)}
    </ol>`;if(e&&typeof e=="object"){let t=Object.entries(e),n=t.filter(([i,a])=>i==="steps"&&Array.isArray(a)),s=t.filter(([,i])=>typeof i=="string");return r`${n.map(([,i])=>Le(i))}${s.map(([,i])=>Le(i))}`}return f}async function Yi(e,t){let n=e.hass;if(!n)throw new Error("Not connected");if(n.fetchWithAuth)return n.fetchWithAuth(Ft,{method:"POST",body:t});let s=n.hassUrl?n.hassUrl(Ft):Ft,i=n.auth?.data?.access_token??"";return fetch(s,{method:"POST",body:t,headers:{Authorization:`Bearer ${i}`}})}async function Xi(e,t,n){if(!t.folder_id)return;for(let i of n){let a=i.name.lastIndexOf("."),o=a>=0?t.types[i.name.slice(a).toLowerCase()]:void 0;if(!o){e.toast(`${i.name} is not a sound file Wake-up knows`);continue}if(i.size>Gi){e.toast(`${i.name} is larger than 20 MB`);continue}e.setUi("uploading",i.name);let l=new FormData;l.append("media_content_id",t.folder_id),l.append("file",new File([i],i.name,{type:o}));try{let c=await Yi(e,l);c.ok?e.toast(`Uploaded ${i.name}`):e.toast(`Upload of ${i.name} failed (${c.status})`)}catch(c){e.toast(`Upload of ${i.name} failed: ${le(c)}`)}}e.setUi("uploading",null),await e.loadSounds();let s=e.sounds;if(s?.ffmpeg_ok)for(let i of n){let a=s.files.find(o=>o.name===i.name);a&&(!a.iphone_ok||a.too_long)&&await ws(e,a,!0)}}async function ws(e,t,n=!1){e.setUi("copying",t.name);let s=await e.call("wakeup/sounds/iphone_copy",{name:t.name});e.setUi("copying",null),s&&e.toast(`${n?"Uploaded; made":"Made"} ${typeof s.name=="string"?s.name:"an iPhone copy"}`),await e.loadSounds()}async function Ji(e,t){e.setUi("confirm",null);try{await e.hass?.callWS({type:"media_source/local_source/remove",media_content_id:t.media_id}),e.toast(`Deleted ${t.name}`)}catch(n){e.toast(le(n))}await e.loadSounds()}async function ps(e,t,n){let s=n.trim();if(!s||s===t.name){e.setUi("rename",null);return}let i=await e.call("wakeup/sounds/rename",{name:t.name,new_name:s});i&&(e.setUi("rename",null),e.toast(`Renamed to ${typeof i.name=="string"?i.name:s}`),await e.loadSounds())}function Zi(e,t){let n=[r`${Un(e.seconds)}`,r`${On(e.size)}`];return e.too_long?n.push(r`<span class="warn">Too long for iPhone (${t.iphone_max_seconds} s)</span>`):e.iphone_ok&&n.push(r`iPhone ready`),e.playable?e.iphone_ok||n.push(r`Speakers only`):n.push(r`Phones only`),r`${n.map((s,i)=>r`${i?" \xB7 ":""}${s}`)}`}function Qi(e,t){let n=t.name.replace(/\.[^.]+$/,"");return e.files.some(s=>s.name===`${n} iPhone.wav`)}function ea(e,t,n){let s=e.admin,i=e.ui.playing===n.name,a=e.ui.help===n.name,o=e.ui.rename===n.name,l=e.ui.confirm===n.name,c=t.help.iphone;return r`<div class="item"><div class="row snd">
      <button
        class="pl"
        aria-label="${i?"Stop":"Play"} ${n.name}"
        ?disabled=${!n.url}
        @click=${()=>e.play(n.name,n.url)}
      >
        ${g(i?"pause":"play")}
      </button>
      <div class="rl">
        ${o?r`<input
              class="in"
              aria-label="New name for ${n.name}"
              .value=${n.name}
              @keydown=${d=>{d.key==="Enter"&&ps(e,n,d.target.value),d.key==="Escape"&&e.setUi("rename",null)}}
            />
            <div class="exp-btns">
              <button
                class="btn"
                @click=${d=>{let h=d.target.closest(".rl")?.querySelector("input");ps(e,n,h?.value??"")}}
              >
                Rename
              </button>
              <button class="btn ghost" @click=${()=>e.setUi("rename",null)}>Cancel</button>
            </div>
            ${c?r`<div class="s">${Le(c.rename_note)}</div>`:f}`:r`<span class="pn">${n.name}</span>
              <span class="s">${Zi(n,t)}</span>
              ${s&&(!n.iphone_ok||n.too_long)&&!Qi(t,n)?t.ffmpeg_ok?r`<button
                      class="lnk small-lnk"
                      data-action="iphone-copy"
                      ?disabled=${e.ui.copying===n.name}
                      @click=${()=>{ws(e,n)}}
                    >
                      ${g("copy")} ${e.ui.copying===n.name?"Making an iPhone copy\u2026":"Make an iPhone copy"}
                    </button>`:r`<span class="s">No ffmpeg in Home Assistant: convert it on a computer for an iPhone.</span>`:f}`}
        ${l?r`<div class="exp-btns">
              <button class="btn danger-btn" @click=${()=>{Ji(e,n)}}>Delete the file</button>
              <button class="btn ghost" @click=${()=>e.setUi("confirm",null)}>Keep</button>
            </div>`:f}
        ${c&&!o?r`<button
              class="lnk small"
              aria-expanded=${a?"true":"false"}
              @click=${()=>e.setUi("help",a?null:n.name)}
            >
              Put it on an iPhone ${g(a?"up":"down")}
            </button>`:f}
      </div>
      ${s&&!o?r`<button class="ib" aria-label="Rename ${n.name}" @click=${()=>e.setUi("rename",n.name)}>
              ${g("edit")}
            </button>
            <button class="ib" aria-label="Delete ${n.name}" @click=${()=>e.setUi("confirm",n.name)}>
              ${g("trash")}
            </button>`:f}
    </div>
    ${a&&c&&!o?r`<div class="help">
          <b>Put it on an iPhone</b>
          ${n.iphone_ok?f:r`<p class="warn">This format plays the default sound on an iPhone.</p>`}
          <a class="btn small" href=${n.url} download=${n.name}>${g("download")} Download</a>
          ${Le(c)}
        </div>`:f}</div>`}function ta(e,t){let n=Object.keys(t.types).map(o=>o.replace(".","")),s=[...Object.keys(t.types),"audio/*"].join(","),i=typeof e.ui.uploading=="string",a=o=>{o?.length&&Xi(e,t,[...o])};return r`<label
    class="up ${e.ui.drag?"drag":""}"
    @dragover=${o=>{o.preventDefault(),e.ui.drag||e.setUi("drag",!0)}}
    @dragleave=${()=>e.setUi("drag",!1)}
    @drop=${o=>{o.preventDefault(),e.setUi("drag",!1),a(o.dataTransfer?.files)}}
  >
    ${g("upload")}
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
  </label>`}async function vs(e,t){await e.call("wakeup/hub/update",{changes:{typed:t}})}function na(e,t){let n=e.snapshot?.hub.typed??t.typed,s=e.ui.addTyped===!0,i=o=>{let l=o?.value.trim();l&&!n.includes(l)&&vs(e,[...n,l]),e.setUi("addTyped",!1)},a=Object.entries(t.help).filter(([o])=>o==="android");return r`${w("Sounds already on the phones",e.admin?r`<button class="lnk" @click=${()=>e.setUi("addTyped",!s)}>${g("plus")} Add name</button>`:f)}
    <div class="card pad">
      <div class="chips">
        ${n.map(o=>r`<span class="rep">
              ${o}
              ${e.admin?r`<button
                    class="x"
                    aria-label="Remove ${o}"
                    @click=${()=>{vs(e,n.filter(l=>l!==o))}}
                  >
                    ${g("close")}
                  </button>`:f}
            </span>`)}
        ${n.length?f:r`<span class="s">None yet.</span>`}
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
          </div>`:f}
      <div class="s helptext">${a.map(([,o])=>Le(o))}</div>
    </div>`}function ks(e,t){let n=e.sounds,s=r`<div id="wk-sounds">
    ${w("Sounds",r`<span class="links"
        >${n?.media_ok?r`<span class="lnk plain">${n.files.length} ${n.files.length===1?"file":"files"}</span>`:f}
        <button
          class="ib acc"
          data-action="sounds-help"
          aria-label="About sounds"
          ?disabled=${!n}
          @click=${()=>e.sheet="sounds-help"}
        >
          ${g("help")}
        </button></span
      >`)}
  </div>`;return n?r`
    ${s}
    ${n.reason_text?r`<div class="hint warnbox">${n.reason_text}</div>`:f}
    ${e.admin&&n.media_ok&&n.folder_id?ta(e,n):f}
    ${n.media_ok?r`<div class="card">
          ${n.files.map(i=>ea(e,n,i))}
          ${n.files.length?f:r`<div class="row s">No sounds in the Wake-up folder yet.</div>`}
        </div>`:f}
    ${na(e,n)}
  `:r`${s}<div class="card pad s">Loading sounds…</div>`}function bs(e){let t=e.sounds,n=t?.help??{},s=n.iphone??{},i=Array.isArray(s.formats)?s.formats.map(String).join(", "):".wav, .caf or .aiff",a=typeof s.max_seconds=="number"?s.max_seconds:t?.iphone_max_seconds??30,o=typeof n.not_converted=="string"?n.not_converted:"Uploads are stored as they are: Wake-up does not convert them, except the iPhone copy.";return r`<div class="helpsheet">
    <p><b>${o}</b>${t?.ffmpeg_ok?" Home Assistant has ffmpeg, so a sound an iPhone cannot play gets an iPhone copy.":" Home Assistant has no ffmpeg now, so convert sounds for an iPhone on a computer."}</p>
    <p><b>iPhone</b> plays ${i}, up to ${a} s, for critical alerts. Import the file in the Companion app, under Notifications, Sounds.</p>
    <p>${typeof n.android=="string"?n.android:"Android phones play the sound chosen for the alarm channel on the phone."}</p>
    <p><b>Speakers</b> play the uploaded file as it is (mp3, wav, ogg, flac, m4a).</p>
    <p><b>Echo</b> plays Alexa's own sounds, not uploads (Devices, Alexa sound).</p>
    <button class="btn wide" @click=${()=>e.closeSheet()}>Got it</button>
  </div>`}var sa={phone:"phone",media:"speaker",tts:"voice",siren:"siren",alexa:"speaker",script:"script"},ys="Good morning {name}. It is {time}.",Q=[{id:"amzn_sfx_church_bell_1x_02",label:"Church bell"},{id:"amzn_sfx_doorbell_chime_01",label:"Doorbell chime"},{id:"amzn_sfx_bell_short_chime_02",label:"Short chime"},{id:"amzn_sfx_trumpet_bugle_04",label:"Bugle"},{id:"amzn_sfx_rooster_crow_01",label:"Rooster"},{id:"amzn_sfx_birds_chirping_01",label:"Birds"},{id:"amzn_sfx_buzzer_small_01",label:"Buzzer"},{id:"amzn_sfx_clock_ticking_01",label:"Clock ticking"}];function $e(e){return e.config.way==="alexa"&&e.config.alexa_type==="sound"}function jt(e){return Q.find(t=>t.id===e)?.label??e}function xs(e){return e.config.way==="phone"&&e.os==="android"}function As(e){let t=e.config.way;return t==="media"||t==="script"||t==="phone"&&e.os!=="android"}function _s(e){let t=e.config.way;return t==="media"||t==="tts"||t==="siren"||t==="phone"&&e.os==="ios"}function ia(e){switch(e.config.way){case"phone":return e.os==="ios"?"iPhone critical alert":e.os==="android"?e.config.open_view==="sound"?"Android alarm":"Android alarm, opens this view":e.target==="person"?"Every Companion phone of the person":"Phone notification";case"media":return"Media player plays a sound";case"tts":return"Speaks a message";case"siren":return"Siren";case"alexa":return e.config.alexa_type==="sound"?"Alexa sound":e.config.alexa_type==="tts"?"Alexa speaks":"Alexa announcement";case"script":return"Runs a script"}}function aa(e,t){let n=[];xs(t)&&n.push("Sound set on the device");let s=e.val(`ring_sound:${t.key}`,t.sound);As(t)&&n.push(s==="random"?"Random sound":K(s));let i=e.val(`volume:${t.key}`,t.volume);return _s(t)&&i!==null&&n.push(`volume ${Math.round(i*100)} %`),t.config.way==="siren"&&t.config.tone&&n.push(`Tone: ${t.config.tone}`),$e(t)?n.push(jt(t.config.sounds?.[0]??Q[0].id)):(t.config.way==="tts"||t.config.way==="alexa")&&n.push(`"${t.config.message??ys}"`),n.join(" \xB7 ")}async function ct(e,t,n){return!!await e.call("wakeup/devices/set",{person:t.id,devices:n})}function be(e,t,n,s){let i=t.devices.map(a=>a.id===n.id?{...a.config,...s}:a.config);ct(e,t,i)}async function oa(e,t,n){let s=t.devices.map(a=>a.config),i=t.devices.filter(a=>a.id!==n.id).map(a=>a.config);await ct(e,t,i)&&(e.setUi("device",null),e.undo(`Removed ${n.label}`,()=>{ct(e,t,s)}))}function ra(e,t,n){let s=e.admin,i=e.val(`volume:${n.key}`,n.volume),a=i===null?100:Math.round(i*100),o=e.snapshot?.hub,l=[{value:"random",label:"Random"},...(o?.sounds??[]).map(h=>({value:h,label:K(h)}))],c=e.val(`ring_sound:${n.key}`,n.sound),d=e.targets?.sirens.find(h=>h.entity===n.config.entity)?.tones??[];return r`<div class="exp" id="dev-${n.id}">
    ${xs(n)&&s?r`<span class="lbl">When it rings</span>
          ${S([{value:"sound",label:"Sound only"},{value:"sound_view",label:"Sound and open the view"}],n.config.open_view??"sound_view",h=>be(e,t,n,{open_view:h}),"When it rings")}
          <div class="f row0 tight">
            <span class="s">Alarm volume to full before it rings</span>
            ${M(n.config.alarm_stream_max??!0,"Alarm volume to full",h=>be(e,t,n,{alarm_stream_max:h}))}
          </div>`:f}
    ${_s(n)?r`<label class="lbl" for="vol-${n.id}">Volume <span class="num">${a} %</span></label>
          <input
            id="vol-${n.id}"
            class="slider"
            type="range"
            min="0"
            max="100"
            step="5"
            .value=${String(a)}
            style="--val: ${a}%"
            @input=${h=>{let u=h.target;u.style.setProperty("--val",`${u.value}%`)}}
            @change=${h=>{let u=parseInt(h.target.value,10)/100;e.setSettings({volume:{[n.key]:u}},`volume:${n.key}`,u)}}
          />`:f}
    ${As(n)?r`<span class="lbl">Sound</span>
          ${R(c,l,h=>{e.setSettings({ring_sound:{[n.key]:h}},`ring_sound:${n.key}`,h)},"Sound")}`:f}
    ${s&&(n.config.way==="tts"||n.config.way==="alexa"&&!$e(n))?r`<label class="lbl" for="msg-${n.id}">Message</label>
          <input
            id="msg-${n.id}"
            class="in"
            .value=${n.config.message??ys}
            @change=${h=>be(e,t,n,{message:h.target.value})}
          />
          <div class="s">{name}, {alarm} and {time} are filled in.</div>`:f}
    ${s&&n.config.way==="alexa"?r`<span class="lbl">Alexa</span>
          ${S([{value:"announce",label:"Announce"},{value:"tts",label:"Speak"},{value:"sound",label:"Alexa sound"}],n.config.alexa_type??"announce",h=>be(e,t,n,{alexa_type:h}),"Alexa")}
          ${$e(n)?r`<span class="lbl">Sound</span>
                ${R(n.config.sounds?.[0]??Q[0].id,[...Q.map(h=>({value:h.id,label:h.label})),...n.config.sounds?.[0]&&!Q.some(h=>h.id===n.config.sounds?.[0])?[{value:n.config.sounds[0],label:n.config.sounds[0]}]:[]],h=>be(e,t,n,{sounds:[h]}),"Alexa sound")}
                <div class="s">An Echo plays Alexa's own sounds (Amazon's built-in ones), not the sounds you upload. Each alarm can pick another.</div>`:r`<div class="s">An Echo cannot play uploaded sounds; choose Alexa sound for one of Amazon's built-in sounds.</div>`}`:f}
    ${s&&n.config.way==="siren"&&d.length?r`<span class="lbl">Tone</span>
          ${R(n.config.tone??"",[{value:"",label:"The siren's default"},...d.map(h=>({value:h,label:h}))],h=>be(e,t,n,{tone:h||void 0}),"Tone")}`:f}
    <div class="exp-btns">
      <button class="btn" data-action="test-device" @click=${()=>{e.testRing(n.id)}}>Test this device</button>
      ${e.mayChange(t)?r`<button class="btn ghost" @click=${()=>{oa(e,t,n)}}>Remove</button>`:f}
    </div>
  </div>`}function la(e,t,n){let s=`ring_on:${n.key}`,i=e.val(s,n.on),a=e.ui.device===n.id,o=n.result&&n.result!=="ok"?n.result:null;return r`<div class="row dev ${i?"":"off"} ${a?"open":""}">
      <button
        class="rowbtn devbtn"
        data-device=${n.id}
        aria-expanded=${a?"true":"false"}
        aria-controls="dev-${n.id}"
        @click=${()=>{e.setUi("device",a?null:n.id),!a&&e.mayChange(t)&&e.loadTargets()}}
      >
        <span class="dk">${g(sa[n.config.way])}</span>
        <span class="rl">
          <span class="pn">${n.label}</span>
          <span class="s">${ia(n)}</span>
          <span class="s2">${aa(e,n)}</span>
          ${o?r`<span class="s2 warn">Last ring: ${o}</span>`:f}
        </span>
      </button>
      ${M(i,`${n.label} rings`,l=>{e.setSettings({ring_on:{[n.key]:l}},s,l)})}
    </div>
    ${a?ra(e,t,n):f}`}function Ss(e,t){let n=()=>{e.sheet="add-device",e.loadTargets(!0)};return r`
    ${w(`Ring devices for ${t.name}`,e.mayChange(t)?r`<button class="lnk" data-action="add-device" @click=${n}>+ Add a device</button>`:f)}
    ${t.devices.length?r`<div class="card">${t.devices.map(s=>la(e,t,s))}</div>`:r`<div class="card pad s">
          No ring device chosen: Wake-up rings ${x(t.name)} Companion phones.
          ${e.mayChange(t)?r`<button class="lnk inl" @click=${n}>Add a phone, speaker, TTS, siren, Alexa or script.</button>`:f}
        </div>`}
    <div class="hint">These are the devices an alarm can ring. Each alarm picks which ones, and a sound for each.
      If nothing can ring, Wake-up shows a notification in Home Assistant.</div>
    ${ks(e,t)}
  `}var $s=[{value:"phone",label:"Phone"},{value:"speaker",label:"Speaker"},{value:"tts",label:"TTS"},{value:"siren",label:"Siren"},{value:"alexa",label:"Alexa"},{value:"script",label:"Script"}];function Ts(e){let t=e.person,n=e.targets;if(!t)return r``;if(!n)return r`<div class="hint">Loading the home's devices…</div>`;let s=e.ui.addKind??"phone",i=t.devices.map(u=>u.config),a=u=>i.some(m=>m.way===u.way&&(u.device_id?m.device_id===u.device_id:m.entity===u.entity)),o=e.snapshot?.hub.tts_engine??null,l;if(s==="phone")l=[{label:`All of ${x(t.name)} phones`,config:{entity:t.person,way:"phone"}},...n.phones.map(u=>({label:`${u.name}${u.os==="ios"?" (iPhone)":u.os==="android"?" (Android)":""}`,config:{device_id:u.device_id,way:"phone"}}))];else if(s==="speaker")l=n.media_players.filter(u=>!u.alexa).map(u=>({label:u.name,config:{entity:u.entity,way:"media"}}));else if(s==="tts"){let u=o??n.tts[0]?.entity;l=n.media_players.filter(m=>!m.alexa).map(m=>({label:m.name,config:{entity:m.entity,way:"tts",...u&&!o?{tts_engine:u}:{}}}))}else s==="alexa"?l=n.media_players.filter(u=>u.alexa).map(u=>({label:u.name,config:{entity:u.entity,way:"alexa"}})):s==="siren"?l=n.sirens.map(u=>({label:u.name,config:{entity:u.entity,way:"siren"}})):l=n.scripts.map(u=>({label:u.name,config:{entity:u.entity,way:"script",script:u.entity}}));let c=l.filter(u=>!a(u.config)),d=async u=>{await ct(e,t,[...i,u.config])&&(e.sheet=null,e.toast(`Added ${u.label}`))},h=c.map((u,m)=>({value:String(m),name:u.label,detail:u.config.entity??(u.config.device_id?"Phone with the Companion app":""),words:u.config.entity??""}));return r`
    <div class="chips" role="radiogroup" aria-label="Kind of device">
      ${$s.map(u=>r`<button class="rep ${u.value===s?"on":""}" role="radio" aria-checked=${u.value===s?"true":"false"}
            @click=${()=>e.setUi("addKind",u.value)}>${u.label}</button>`)}
    </div>
    ${s==="tts"&&!o&&!n.tts.length?r`<div class="hint warnbox">Home Assistant has no text-to-speech engine yet.</div>`:f}
    ${s==="alexa"?r`<div class="hint">An Echo announces, speaks a message, or plays one of Alexa's own sounds (not uploads).</div>`:f}
    ${c.length?r`<wk-entity-picker
          label="Device to add"
          placeholder="Search ${$s.find(u=>u.value===s)?.label.toLowerCase()??"devices"}"
          .items=${h}
          .value=${""}
          always
          @picked=${u=>{let m=c[parseInt(u.detail.value,10)];m&&d(m)}}
        ></wk-entity-picker>
        <div class="s pad-v">${c.length} to choose from: type to search, then tap one to add it.</div>`:r`<div class="card flat pad s">Nothing of this kind to add.</div>`}
  `}var ca=720,da=[5,10,15,20,25,30,35,40,45,50,55,60,"indefinite"];function C(e,t){e.draft&&(e.draft={...e.draft,...t})}function Cs(e,t,n){let s=n?t.alarms.find(d=>d.config.id===n):void 0;if(n&&!s)return null;if(!s)return{id:null,name:"",whenKind:"clock",hour:7,minute:0,trigger:null,offset:0,before:!1,repeat:"once",days:[],window:null,conditions:null,devices:null,ring_minutes:null,snooze:null,actions:[],sound:"random",enabled:!0};let i=s.config,a=i.when.kind==="clock"?s.time||i.when.time:"07:00",[o,l]=a.split(":").map(d=>parseInt(d,10)),c=i.when.kind==="trigger"?s.offset:0;return{id:i.id,name:i.name,whenKind:i.when.kind,hour:o||0,minute:l||0,trigger:i.when.kind==="trigger"?i.when.trigger:null,offset:Math.abs(c),before:c<0,repeat:s.repeat,days:s.repeat==="custom"?Ze(i.days):[],window:i.window,conditions:i.conditions,devices:i.devices,ring_minutes:i.ring_minutes,snooze:i.snooze,actions:i.actions.map(d=>({...d})),sound:s.sound,enabled:s.enabled}}function Kt(e,t,n=s=>C(e,s)){return r`<div class="tboxes" role="group" aria-label="Time">
      ${De(t.hour,24,"Hour",s=>n({hour:s}))}<span class="tsep num" aria-hidden="true">:</span>${De(t.minute,60,"Minute",s=>n({minute:s}))}
    </div>
    <div class="s c">Swipe up or down, or use the arrow keys, to change it.</div>`}function ua(e,t,n){let{trigger:s,held:i}=Ie(e,t,n.trigger);if(i)return f;if(!s)return f;if(s.config.kind==="event")return r`<div class="s">Rings ${n.offset?`${N(n.offset)} after`:"when"} ${s.name} happens; its time is not known ahead.</div>`;let a=n.before?-n.offset:n.offset,o=nt(e,t,n);if(!s.next||o===null)return r`<div class="s warn">${s.name} has no time now${s.error?`: ${s.error}`:""}.</div>`;let l=new Date(o).toISOString(),c=ge(l,e.now,e.zone),d=a<0?"\u2212":"+";return r`<div class="s">
    Rings at <b class="acc">${T(o,e.zone)} ${c}, ${Ln(o,e.zone)}</b>
    (${s.config.label} ${T(s.next,e.zone)}${a?` ${d} ${N(a)}`:""}).
  </div>`}function fa(e,t,n){let s=k(e,n.trigger);if(n.trigger&&!s)return r`<div class="s warn">The chosen trigger was deleted: choose another one.</div>`;if(!s)return f;let{trigger:i,held:a}=Ie(e,t,n.trigger);if(a)return r`<div class="s warn">${g("info")} ${a}. It rings again when ${x(t.name)} place changes back, or when
      that trigger is added there.</div>`;if(!i||i===s)return f;let o=i.next?`, ${ve(i.next,e.now,e.zone).replace(/^(Tonight|Today|Tomorrow)/,l=>l.toLowerCase())}`:"";return r`<div class="s">Follows your place: <b>${i.name}</b>${o}.</div>`}function ha(e,t){let n=D(e),s=i=>!i.config.place||!t.place||i.config.place===t.place;return[...n.filter(s),...n.filter(i=>!s(i))].map(i=>({value:i.config.id,name:i.name,detail:`${s(i)?"":"Other place \xB7 "}${i.config.kind==="event"?"When something happens":i.error?i.error:`Time from ${i.config.entity}`}`,aside:i.config.kind==="event"?"On event":i.next?ve(i.next,e.now,e.zone):""}))}function ma(e,t,n){let s=D(e),a=k(e,n.trigger)?.config.kind==="event";return s.length?r`<div class="f">
      <span class="lbl">Trigger</span>
      <wk-entity-picker
        label="Trigger"
        placeholder="Search triggers"
        plain
        .items=${ha(e,t)}
        .value=${n.trigger??""}
        @picked=${o=>{let c=k(e,o.detail.value)?.config.kind==="event";C(e,{trigger:o.detail.value,before:c?!1:n.before,window:c?n.window:null})}}
      ></wk-entity-picker>
      ${fa(e,t,n)}
    </div>
    <div class="f">
      <span class="lbl">Offset</span>
      ${E(n.offset,"Minutes from the trigger",0,ca,5,o=>C(e,{offset:o}),"min")}
      ${S([{value:"before",label:"Before",disabled:a},{value:"after",label:"After"}],n.before&&!a?"before":"after",o=>C(e,{before:o==="before"}),"Before or after")}
      ${ua(e,t,n)}
    </div>
    ${a?r`<div class="f">
          <div class="row0 tight">
            <span class="pn">Only between</span>
            ${M(!!n.window,"Only within a time window",o=>C(e,{window:o?{after:"05:00",before:"10:00"}:null}))}
          </div>
          ${n.window?r`${me("From",n.window.after,o=>C(e,{window:{...n.window,after:o}}))}
                ${me("Until",n.window.before,o=>C(e,{window:{...n.window,before:o}}))}
                <div class="s ${n.window.after===n.window.before?"warn":""}">
                  ${n.window.after===n.window.before?"From and Until must differ.":"It rings only when the trigger happens in this window."}
                </div>`:r`<div class="s">Off: it rings whenever the trigger happens.</div>`}
        </div>`:f}`:r`<div class="f s">
      No triggers yet. Add one in <button class="lnk inl" @click=${()=>{e.draft=null,e.openTab("triggers")}}>Triggers</button>.
    </div>`}function ga(e){if(!e.length)return{repeat:"once",days:[]};let t=new Set(e),n=Re.find(s=>s.days.length===t.size&&s.days.every(i=>t.has(i)));return n?{repeat:n.repeat,days:[]}:{repeat:"custom",days:e}}function qt(e,t,n=s=>C(e,s)){let s=new Set(pe(t.repeat,t.days));return r`<div class="chips" role="radiogroup" aria-label="Repeat">
      ${[...Re,{repeat:"custom",label:"Custom",days:[]}].map(i=>r`<button
            class="rep ${t.repeat===i.repeat?"on":""}"
            role="radio"
            aria-checked=${t.repeat===i.repeat?"true":"false"}
            @click=${()=>n(i.repeat==="custom"?{repeat:"custom",days:pe(t.repeat,t.days)}:{repeat:i.repeat,days:[]})}
          >
            ${i.label}
          </button>`)}
    </div>
    <div class="days" role="group" aria-label="Days">
      ${Xe.map(i=>r`<button
            class="day ${s.has(i.day)?"on":""}"
            aria-pressed=${s.has(i.day)?"true":"false"}
            aria-label=${i.short}
            @click=${()=>{let a=new Set(s);a.has(i.day)?a.delete(i.day):a.add(i.day),n(ga(Xe.map(o=>o.day).filter(o=>a.has(o))))}}
          >
            <span>${i.letter}</span>
          </button>`)}
    </div>`}function pa(e,t){return t.devices.filter(n=>e.val(`ring_on:${n.key}`,n.on)).map(n=>({device:n.id,sound:null,volume:null}))}function Vt(e,t){if($e(t))return jt(t.config.sounds?.[0]??Q[0].id);let n=e.val(`ring_sound:${t.key}`,t.sound);return n?n==="random"?"Random":K(n):null}function va(e,t){let n=Vt(e,t),s={value:"",label:n?`Device's usual sound (${n})`:"Device's usual sound"};if($e(t))return[s,...Q.map(l=>({value:l.id,label:l.label}))];let i=t.config.way;if(!(i==="media"||i==="script"||i==="phone"&&t.os!=="android"))return null;let o=e.snapshot?.hub;return[s,{value:"random",label:"Random"},...(o?.sounds??[]).map(l=>({value:l,label:K(l)}))]}function wa(e,t,n){if(!t.devices.length)return r`<div class="card pad s">No ring device chosen: this alarm rings ${x(t.name)} Companion phones.</div>`;let s=n.devices===null,i=n.devices??pa(e,t),a=(c,d)=>{let h=d?[...i,{device:c.id,sound:null,volume:null}]:i.filter(m=>m.device!==c.id),u=t.devices.map(m=>m.id);C(e,{devices:h.sort((m,p)=>u.indexOf(m.device)-u.indexOf(p.device))})},o=i.map(c=>t.devices.find(d=>d.id===c.device)?.label).filter(c=>!!c),l=o.length?o.length<=2?`Rings on ${_(o)}.`:`Rings on ${o.length} devices: ${_(o)}.`:"Rings on no device: choose at least one.";return r`<div class="card form">
    ${t.devices.map(c=>{let d=i.find(u=>u.device===c.id),h=va(e,c);return r`<div class="f devpick ${d?"":"off"}">
        <div class="row0">
          <button
            class="chk"
            role="checkbox"
            aria-checked=${d?"true":"false"}
            aria-label="${c.label} rings for this alarm"
            @click=${()=>a(c,!d)}
          >
            ${g(d?"check":"box",d?"acc":"")}<span class="pn">${c.label}</span>
          </button>
          ${d?f:r`<span class="s">not for this alarm</span>`}
        </div>
        ${d?h?R(d.sound??"",d.sound&&!h.some(u=>u.value===d.sound)?[...h,{value:d.sound,label:`${K(d.sound)} (missing)`}]:h,u=>C(e,{devices:i.map(m=>m.device===c.id?{...m,sound:u||null}:m)}),`Sound on ${c.label}`):r`<span class="s">Plays the sound set on the device.</span>`:f}
        ${d&&h&&!d.sound&&Vt(e,c)?r`<span class="s">Plays ${Vt(e,c)}, the sound set for ${c.label} in Devices.</span>`:f}
      </div>`})}
    <div class="f s">
      ${l}
      ${s?r`<span class="tag">Default</span> ${x(t.name)} devices that are on.`:r`<button class="lnk inl" @click=${()=>C(e,{devices:null})}>Use ${x(t.name)} devices</button>`}
    </div>
  </div>`}function ka(e){return e?r`<span class="tag">Default</span>`:f}function ba(e,t,n){let s=t.defaults,i=s.ring_duration==="indefinite"?"indefinite":parseInt(s.ring_duration,10),a=n.ring_minutes??i,o=n.snooze??{enabled:s.snooze_on,minutes:s.snooze_minutes,count:s.snooze_limit},l=m=>C(e,{snooze:{...o,...m}}),c=m=>m==="indefinite"?"Indefinite":`${m} min`,d=e.snapshot?.hub,h=new Set(d?.typed??[]),u=[{value:"random",label:"Random"},...(d?.sounds??[]).map(m=>({value:m,label:h.has(m)?`${m} (on the phones)`:K(m)}))];return u.some(m=>m.value===n.sound)||u.push({value:n.sound,label:`${K(n.sound)} (missing)`}),r`<div class="card form">
    <div class="f row0">
      <span class="pn">Ring for</span>
      ${R(n.ring_minutes===null?"":String(a),[{value:"",label:`${c(i)} (default)`},...da.map(m=>({value:String(m),label:c(m)}))],m=>C(e,{ring_minutes:m===""?null:m==="indefinite"?"indefinite":parseInt(m,10)}),"Ring for")}
    </div>
    <div class="f row0">
      <span class="pn">Snooze ${ka(n.snooze===null)}</span>
      ${M(o.enabled,"Snooze",m=>l({enabled:m}))}
    </div>
    ${o.enabled?r`<div class="f row0">
            <span class="pn">Snooze length</span>
            ${E(o.minutes,"Snooze length",1,30,1,m=>l({minutes:m}),"min")}
          </div>
          <div class="f row0">
            <span class="pn">Snooze times</span>
            ${E(o.count,"Snooze times",0,10,1,m=>l({count:m}))}
          </div>`:f}
    ${n.snooze!==null?r`<div class="f"><button class="lnk inl" @click=${()=>C(e,{snooze:null})}>Use ${x(t.name)} snooze defaults</button></div>`:f}
    <div class="f row0">
      <span class="pn">Sound</span>
      ${R(n.sound,u,m=>C(e,{sound:m}),"Sound")}
    </div>
    <div class="f s">Devices given their own sound above keep it.</div>
  </div>`}var Bt="__custom";function $a(e,t,n){let s=n.conditions,i=it(t),a=s===null?i:"set"in s?t.condition_sets.find(p=>p.config.id===s.set):void 0,o=s&&!("set"in s)?s:null,l=s===null?"":"set"in s?s.set:Bt,c=n.actions.map(p=>p.action),d=[{value:"",label:`${i?.config.name??"Asleep"} (${x(t.name)} default)`},...t.condition_sets.filter(p=>!p.default||l===p.config.id).map(p=>({value:p.config.id,label:p.config.name})),{value:Bt,label:"Custom for this alarm"}],h=!!s&&"set"in s&&!a;h&&d.push({value:l,label:"A deleted set"});let u=e.ui.alarmSetName,m=a?a.used_by.filter(p=>!p.action&&p.alarm!==n.id).length:0;return r`${w("Asleep when",a&&e.mayChange(t)?r`<button class="lnk" data-action="edit-set" @click=${()=>ot(e,a.config.id)}>Edit set</button>`:f)}
    <div class="card pad">
      ${R(l,d,p=>C(e,{conditions:p===""?null:p===Bt?structuredClone(at(a??i)):{set:p}}),"Asleep when")}
      ${h?r`<div class="s warn">${g("info")} This set was deleted: choose another one, or Custom.</div>`:f}
      ${a?r`${Z(e,t,a.config,"alarm",null,c)}
            <div class="s">
              ${m?`${a.config.name} is used by ${I(m,"other alarm")} too: Edit set changes ${m===1?"both":"them all"}.`:`Edit set changes ${a.config.name}; Custom gives this alarm its own conditions.`}
            </div>`:f}
      ${o?r`${Z(e,t,o,"alarm",p=>C(e,{conditions:p}),c)}
            ${o.conditions.length?u==null?r`<button class="lnk" data-action="save-named-set" @click=${()=>e.setUi("alarmSetName","")}>Save as a named set</button>`:r`<div class="namerow">
                    <input class="in" maxlength="40" aria-label="Name of the new set" placeholder="Name of the set" .value=${u}
                      @input=${p=>e.setUi("alarmSetName",p.target.value)} />
                    <button class="btn" data-action="save-named-set-ok" @click=${async()=>{let p=await rt(e,t,u,o);p&&(C(e,{conditions:{set:p}}),e.setUi("alarmSetName",null))}}>Save</button>
                  </div>`:f}`:f}
      <div class="s">Not asleep at the alarm time: it does not ring.</div>
    </div>`}function ya(e,t){let n=k(e,t.trigger)?.config.kind==="event",s=t.before?-t.offset:t.offset;return{name:t.name.trim(),when:t.whenKind==="clock"?{kind:"clock",time:`${O(t.hour)}:${O(t.minute)}`}:{kind:"trigger",trigger:t.trigger??"",offset:s},repeat:t.repeat,days:t.repeat==="custom"?Qe(t.days):[],window:t.whenKind==="trigger"&&n?t.window:null,conditions:t.conditions,devices:t.devices,ring_minutes:t.ring_minutes,snooze:t.snooze,actions:t.actions,sound:t.sound}}async function xa(e,t,n){if(n.whenKind==="trigger"&&!k(e,n.trigger)){e.toast("Choose a trigger first");return}if(n.whenKind==="trigger"&&n.window&&n.window.after===n.window.before){e.toast("The time window's From and Until must differ");return}if(n.devices&&!n.devices.length){e.toast("Choose at least one device, or use the person's devices");return}let s=ya(e,n);!(s.name??"")&&n.whenKind==="trigger"&&(s.name=k(e,n.trigger)?.config.label??"Alarm");let a;if(n.id)a=await e.call("wakeup/alarm/update",{person:t.id,alarm:n.id,changes:s});else{let o={...s,name:s.name??"",when:s.when,enabled:!0};a=await e.call("wakeup/alarm/add",{person:t.id,alarm:o})}a&&(e.draft=null,e.setUi("alarmSetName",null),e.toast(n.id?"Alarm saved":n.whenKind==="clock"?`Alarm set for ${O(n.hour)}:${O(n.minute)}`:"Alarm added"))}async function Aa(e,t,n){if(!n.id)return;let s=await e.call("wakeup/alarm/delete",{person:t.id,alarm:n.id});if(!s)return;e.draft=null;let i=typeof s.alarm=="string"?s.alarm:n.id,a=n.name.trim()||"the alarm";e.undo(`Deleted ${a}`,()=>{e.call("wakeup/alarm/restore",{person:t.id,alarm:i})})}function Es(e,t,n){let s=()=>{e.draft=null,e.setUi("alarmSetName",null)},i=n.id?t.alarms.find(a=>a.config.id===n.id):void 0;return r`<div
    class="app editor"
    role="dialog"
    aria-label=${n.id?"Edit alarm":"New alarm"}
    @keydown=${a=>a.key==="Escape"&&!e.sheet&&s()}
  >
    <header class="ebar">
      <button class="lnk" @click=${s}>Cancel</button>
      <h2>${n.id?"Edit alarm":"New alarm"}</h2>
      <button class="lnk strong" data-action="save" @click=${()=>{xa(e,t,n)}}>Save</button>
    </header>
    <div class="form-wrap">
      ${i?.error?r`<div class="hint warnbox">${i.error}</div>`:f}
      <div class="card form">
        <div class="f">
          <label class="lbl" for="wk-name">Name</label>
          <input
            id="wk-name"
            class="in"
            .value=${n.name}
            placeholder=${n.whenKind==="trigger"?k(e,n.trigger)?.config.label??"Alarm":"Alarm"}
            maxlength="40"
            @input=${a=>C(e,{name:a.target.value})}
          />
        </div>
        <div class="f">
          <span class="lbl">When</span>
          ${S([{value:"clock",label:"Time"},{value:"trigger",label:"Trigger"}],n.whenKind,a=>C(e,{whenKind:a}),"When")}
          ${n.whenKind==="clock"?Kt(e,n):f}
        </div>
        ${n.whenKind==="trigger"?ma(e,t,n):f}
        <div class="f">
          <span class="lbl">Repeat</span>
          ${qt(e,n)}
          ${n.whenKind==="trigger"?r`<div class="s">Repeat days count the day it rings.</div>`:f}
        </div>
      </div>
      ${$a(e,t,n)}
      ${w("Rings on")} ${wa(e,t,n)}
      ${w("Ring and snooze")} ${ba(e,t,n)}
      ${hs(e,t,n)}
      ${n.id?r`<button class="danger" data-action="delete" @click=${()=>{Aa(e,t,n)}}>
              ${g("trash")} Delete alarm
            </button>
            <div class="hint c">Deleted alarms can be restored from the list.</div>`:f}
    </div>
  </div>`}function Ps(e,t){return`${e} ${t}${e===1?"":"s"}`}function Ds(e,t){let n=t.ring;if(!n)return r``;let s=t.state==="snoozed",i=n.snoozes_left,a=s?`Snoozed until ${n.snoozed_until?T(n.snoozed_until,e.zone):"later"} \xB7 ${Ps(i,"snooze")} left`:`Ringing for ${Nn(n.started,e.now)} min${n.snooze_on===!1?"":` \xB7 ${Ps(i,"snooze")} left`}`,o=n.snooze_on!==!1,l=o&&!s&&i>0,c=()=>{e.call("wakeup/ring/stop",{person:t.id})},d=async()=>{let h=await e.call("wakeup/ring/snooze",{person:t.id});h&&h.done===!1&&e.toast("No snoozes left")};return r`<div
    class="ring ${e.layout==="bedside"?"wide":""} ${e.isPanel?"in-panel":""}"
    role="alertdialog"
    aria-label="${n.name} for ${t.name}"
  >
    <div class="r-top">${g("alarm")} <span>${t.name} · ${n.name}</span></div>
    <div class="r-time num">${T(e.now,e.zone)}</div>
    <div class="r-sub">${a}</div>
    <div class="r-btns">
      ${o&&i>0||s?r`<button class="r-snz" data-action="snooze" ?disabled=${!l} @click=${d}>
            ${s?"Snoozed":"Snooze"}
            <small>${s?"Stop ends the alarm":`${n.snooze_minutes} min`}</small>
          </button>`:f}
      <button class="r-stop ${o&&i>0||s?"":"big"}" data-action="stop" @click=${c}>Stop</button>
    </div>
    <div class="r-foot">${n.devices.length?`Ringing on: ${n.devices.join(", ")}`:f}</div>
  </div>`}var _a=500,Sa=/^\d{4}-\d{2}-\d{2}[T ]\d{2}:\d{2}|^\d{2}:\d{2}(:\d{2})?$/,Yt=(e,t)=>{let n=e.split(".")[0];return n==="sun"||n==="input_datetime"||n==="time"?!0:n==="sensor"&&t.device_class==="timestamp"};function Ta(e,t){let n=e.hass?.states?.[t]?.attributes??{};return Object.entries(n).filter(([,s])=>typeof s=="string"&&Sa.test(s)).map(([s])=>s)}function Ca(e,t){let n=t.used_by.length?`Used by ${I(t.used_by.length,"alarm")}`:"Not used";return t.config.kind==="event"?r`<span class="acc">When it happens</span> · ${n}`:t.error?r`<span class="warn">${t.error}</span> · ${n}`:t.next?r`<span class="acc">${t.estimated?"About ":""}${ve(t.next,e.now,e.zone)}</span> · ${n}`:r`No time yet · ${n}`}function Gt(e,t,n){let s=e.admin,i=D(e).indexOf(t);return r`<button class="row rowbtn trow" data-trigger=${t.config.id} ?disabled=${!s} @click=${()=>Xt(e,i)}>
    <span class="dk">${g(Fn(t.config))}</span>
    <span class="rl">
      <span class="pn">${n?t.config.label:t.name}</span>
      <span class="s">${jn(e,t.config)}</span>
      <span class="s2">${Ca(e,t)}</span>
    </span>
    ${s?g("chev"):f}
  </button>`}function Ea(e,t,n){let s=n.trim().toLowerCase();return e.people.flatMap(i=>i.place!==t.id?[]:i.alarms.filter(a=>{let o=a.config.when;return!!a.held&&o.kind==="trigger"&&k(e,o.trigger)?.config.label.trim().toLowerCase()===s}).map(a=>({alarm:a.config.name||"Alarm",person:i.name})))}function Pa(e,t,n){let s=Ea(e,t,n),i=[...new Set(s.map(o=>o.person))],a=s.length?`${_(s.map(o=>o.alarm))} ${s.length===1?"is":"are"} off while ${_(i)} ${i.length===1?"is":"are"} here.`:`Alarms on ${n} are off while their person is here.`;return r`<div class="row mrow" data-missing=${n}>
    <span class="mi">${g("info","warn")}</span>
    <span class="rl">
      <span class="pn">Not in ${t.name} yet: ${n}</span>
      <span class="s">${a}</span>
    </span>
    <button class="lnk" aria-label="Add ${n} in ${t.name}" @click=${()=>Xt(e,null,{place:t.id,label:n})}>+ Add</button>
  </div>`}function Ws(e,t,n){return r`${w("Places")}
    <div class="card pad">
      <div class="chips" role="list" aria-label="Places">
        ${n.map(s=>{let i=s.id===t.place;return r`<button role="listitem" class="rep ${i?"on":""}" data-place=${s.id} @click=${()=>Rs(e,s.id)}>
            ${s.name} · ${s.triggers}${i?` \xB7 ${t.name}`:""}
          </button>`})}
        <button class="rep dash" data-action="add-place" @click=${()=>Rs(e,null)}>${g("plus")} Add place</button>
      </div>
      <div class="s">
        ${e.admin?"Tap a place to rename it. ":""}A person's place swaps each alarm to the trigger with the same name there.
      </div>
    </div>`}function Is(e,t){let n=D(e),s=e.snapshot?.hub.places??[],i=(l,c)=>r`<button class="lnk" data-action="add-trigger" aria-label=${c} @click=${()=>Xt(e,null,{place:l??""})}>+ Add trigger</button>`;if(!s.length)return r`
      ${Ws(e,t,s)}
      ${w("Triggers",i(null,"Add trigger"))}
      <div class="card">
        ${n.map(l=>Gt(e,l,!1))}
        ${n.length?f:r`<div class="row s">No triggers yet. A trigger is a time from an entity, such as a prayer time or sunrise, or something that happens.</div>`}
      </div>
      <div class="hint">Make a place for each city whose times differ; its triggers then follow each person's place.</div>
    `;let a=[...s].sort((l,c)=>+(c.id===t.place)-+(l.id===t.place)),o=n.filter(l=>!l.config.place||!s.some(c=>c.id===l.config.place));return r`
    ${Ws(e,t,s)}
    ${a.map(l=>{let c=n.filter(h=>h.config.place===l.id),d=l.people.length?` (${_(l.people)} ${l.people.length===1?"is":"are"} here)`:"";return r`<section class="place" data-place-section=${l.id}>
        ${w(`${l.name}${d}`,i(l.id,`Add trigger in ${l.name}`))}
        <div class="card">
          ${c.map(h=>Gt(e,h,!0))} ${l.missing.map(h=>Pa(e,l,h))}
          ${c.length||l.missing.length?f:r`<div class="row s">No triggers here yet.</div>`}
        </div>
      </section>`})}
    ${w("Every place",i(null,"Add trigger for every place"))}
    <div class="card">
      ${o.map(l=>Gt(e,l,!1))}
      ${o.length?f:r`<div class="row s">None. A trigger without a place, such as sunrise, is the same wherever a person is.</div>`}
    </div>
    ${e.admin?f:r`<div class="hint">An admin changes and deletes triggers and places; anyone can add them.</div>`}
  `}function Rs(e,t){let n=t?e.snapshot?.hub.places.find(s=>s.id===t):void 0;e.placeDraft={id:n?.id??null,name:n?.name??""},e.sheet="place"}async function Ms(e,t=!1){let n=e.placeDraft,s=e.snapshot?.hub.places??[];if(!n)return;let i=n.name.trim();if(!t&&!i){e.toast("Give the place a name first");return}if(n.id===null){await e.call("wakeup/places/add",{name:i})&&(e.closeSheet(),e.toast(`Added ${i}`));return}let a=s.find(l=>l.id===n.id),o=t?s.filter(l=>l.id!==n.id).map(l=>({id:l.id,name:l.name})):s.map(l=>({id:l.id,name:l.id===n.id?i:l.name}));await e.call("wakeup/places/set",{places:o})&&(e.closeSheet(),e.toast(t?`Deleted ${a?.name??"the place"}`:"Place saved"))}function Ls(e){let t=e.placeDraft;if(!t)return r``;let n=e.snapshot?.hub.places??[],s=t.id?n.find(d=>d.id===t.id):void 0,i=t.id===null,a=i||e.admin,o=s?D(e).filter(d=>d.config.place===s.id):[],l=s?.missing??[],c=n.filter(d=>d.id!==t.id&&D(e).some(h=>h.config.place===d.id&&l.includes(h.config.label)));return r`<div class="ebar sh">
      <button class="lnk" @click=${()=>e.closeSheet()}>${a?"Cancel":"Close"}</button>
      <h2>${i?"Add place":"Place"}</h2>
      ${a?r`<button class="lnk strong" data-action="save-place" @click=${()=>{Ms(e)}}>${i?"Add":"Save"}</button>`:r`<span></span>`}
    </div>
    <div class="form-sheet">
      <label class="lbl" for="wk-pname">Name</label>
      <input id="wk-pname" class="in" maxlength="40" placeholder="City A" .value=${t.name} ?disabled=${!a}
        @input=${d=>e.placeDraft={...t,name:d.target.value}} />
      ${i?r`<div class="s">Then add its triggers with the same names as in the other places, such as Fajr, so alarms find them.</div>`:r`<span class="lbl">Triggers here</span>
            <div class="pn plain">${o.length?o.map(d=>d.config.label).join(" \xB7 "):"None yet"}</div>
            ${l.length?r`<div class="s">
                  Missing compared with ${c.length?_(c.map(d=>d.name)):"the other places"}:
                  <b>${_(l)}</b>. Alarms on a missing one are off while a person is here.
                </div>`:f}
            <span class="lbl">People here</span>
            <div class="pn plain">${s?.people.length?_(s.people):"Nobody"}</div>
            ${e.admin?r`<button class="danger" data-action="delete-place" ?disabled=${o.length>0} @click=${()=>{Ms(e,!0)}}>
                    ${g("trash")} Delete place
                  </button>
                  ${o.length?r`<div class="hint c">Move or delete its ${I(o.length,"trigger")} first.</div>`:f}`:r`<div class="hint c">An admin renames and deletes places.</div>`}`}
    </div>`}function Xt(e,t,n={}){if(t!==null&&!e.admin)return;let s=t===null?void 0:D(e)[t],i=n.label?.trim().toLowerCase(),a=i?D(e).find(c=>c.config.label.trim().toLowerCase()===i&&c.config.place):void 0,o={index:t,label:n.label??"",place:n.place??"",newPlace:null,kind:a?.config.kind??"entity_time",entity:"",attribute:"",op:"to",value:"on",forMinutes:0,preview:null},l=s?.config;if(l)if(o.id=l.id,o.label=l.label,o.place=l.place&&q(e,l.place)?l.place:"",o.kind=l.kind,l.kind==="entity_time")o.entity=l.entity,o.attribute=l.attribute??"";else{let c=l.trigger;o.orig=c,o.entity=(Array.isArray(c.entity_id)?c.entity_id[0]:c.entity_id)??"",o.forMinutes=(c.for?.hours??0)*60+(c.for?.minutes??0),c.platform==="numeric_state"?(o.op=c.above!==void 0?"above":"below",o.value=String(c.above??c.below??"")):(o.op="to",o.value=String((Array.isArray(c.to)?c.to[0]:c.to)??""))}e.trigDraft=o,e.sheet="trigger",Os(e)}function Us(e,t){let n=e.label.trim();if(!n||!e.entity)return null;let s={...e.id?{id:e.id}:{},label:n,place:t};if(e.kind==="entity_time")return{...s,kind:"entity_time",entity:e.entity,attribute:e.attribute||null};let i,o=(e.orig?Array.isArray(e.orig.entity_id)?e.orig.entity_id[0]:e.orig.entity_id:void 0)===e.entity?e.orig:void 0,l=o?.for?(o.for.hours??0)*60+(o.for.minutes??0):0,c=e.forMinutes===l&&o?.for?{for:o.for}:e.forMinutes>0?{for:{minutes:e.forMinutes}}:{},d=o&&Array.isArray(o.entity_id)&&o.entity_id[0]===e.entity?o.entity_id:e.entity;if(e.op==="to"){if(!e.value)return null;let h=o?.platform==="state"?o:void 0,u=h&&Array.isArray(h.to)&&h.to[0]===e.value?h.to:e.value;i={...h??{},platform:"state",entity_id:d,to:u,...c},"for"in c||delete i.for}else{let h=Number(e.value);if(e.value===""||Number.isNaN(h))return null;let u=o?.platform==="numeric_state"?o:void 0,m=e.op==="above"?"below":"above";i={platform:"numeric_state",entity_id:d,[e.op]:h,...u&&u[e.op]!==void 0&&u[m]!==void 0?{[m]:u[m]}:{},...c}}return{...s,kind:"event",trigger:i}}var zs;function Os(e){window.clearTimeout(zs),zs=window.setTimeout(async()=>{let t=e.trigDraft;if(!t)return;let n=Us({...t,label:t.label||"Preview"},null);if(!n||n.kind==="event"){e.trigDraft={...t,preview:null};return}try{let s=await e.hass?.callWS({type:"wakeup/trigger/preview",trigger:n}),i;!s?.ok||!s.next?i=`No time: ${s?.error??"unknown"}`:i=`Reads ${ve(s.next,e.now,e.zone).replace(/^(Tonight|Today|Tomorrow)/,a=>a.toLowerCase())}.`,e.trigDraft===t&&(e.trigDraft={...t,preview:i})}catch(s){let i=s&&typeof s=="object"&&"message"in s?String(s.message):String(s);e.trigDraft===t&&(e.trigDraft={...t,preview:`No time: ${i}`})}},_a)}function B(e,t){e.trigDraft&&(e.trigDraft={...e.trigDraft,...t},Os(e))}async function Ns(e,t=!1){let n=e.trigDraft;if(!n)return;let s=t?null:Us(n,n.place||null);if(!t&&!s){e.toast("Give it a name, an entity and a value first");return}let i=n.newPlace?.trim();if(s&&n.newPlace!==null){if(!i){e.toast("Give the new place a name first");return}let o=await e.call("wakeup/places/add",{name:i});if(!o||typeof o.place!="string")return;s={...s,place:o.place},e.trigDraft={...n,place:o.place,newPlace:null}}let a;if(n.index===null&&s)a=await e.call("wakeup/triggers/add",{trigger:s});else{let o=D(e).map(l=>l.config);s&&n.index!==null?o[n.index]=s:n.index!==null&&o.splice(n.index,1),a=await e.call("wakeup/triggers/set",{triggers:o})}a&&(e.closeSheet(),e.toast(t?`Deleted ${n.label}`:n.index===null?`Added ${n.label}`:"Trigger saved"))}function Da(e,t){let n=e.snapshot?.hub.places??[],s=i=>B(e,{place:i,newPlace:null});return r`<div class="chips" role="radiogroup" aria-label="Place">
      ${[{id:"",name:"No place"},...n].map(i=>{let a=t.newPlace===null&&t.place===i.id;return r`<button class="rep ${a?"on":""}" role="radio" aria-checked=${a?"true":"false"} @click=${()=>s(i.id)}>
          ${i.name}
        </button>`})}
      <button
        class="rep dash ${t.newPlace!==null?"on":""}"
        role="radio"
        aria-checked=${t.newPlace!==null?"true":"false"}
        data-action="new-place"
        @click=${()=>B(e,{newPlace:t.newPlace??""})}
      >
        ${g("plus")} New place
      </button>
    </div>
    ${t.newPlace!==null?r`<input class="in" aria-label="New place name" maxlength="40" placeholder="City C" .value=${t.newPlace}
          @input=${i=>B(e,{newPlace:i.target.value})} />`:f}`}function Wa(e,t){let n=t.label.trim()||"this name",s=t.newPlace!==null?t.newPlace.trim()||"the new place":q(e,t.place),i=t.index===null?void 0:D(e)[t.index],a=i?.used_by.length?` Chosen by ${_([...new Set(i.used_by.map(o=>o.name))])}.`:"";return s?`Alarms on ${n} use this one while their person is in ${s}.${a}`:`The same wherever a person is.${a}`}function Hs(e){let t=e.trigDraft;if(!t)return r``;let n=t.kind==="entity_time"&&t.entity?Ta(e,t.entity):[],s=e.hass?.states?.[t.entity]?.attributes.unit_of_measurement,i=t.index===null?0:D(e)[t.index]?.used_by.length??0;return r`<div class="ebar sh">
      <button class="lnk" @click=${()=>e.closeSheet()}>Cancel</button>
      <h2>${t.index===null?"Add trigger":"Change trigger"}</h2>
      <button class="lnk strong" data-action="save-trigger" @click=${()=>{Ns(e)}}>${t.index===null?"Add":"Save"}</button>
    </div>
    <div class="form-sheet">
      <label class="lbl" for="wk-tname">Name</label>
      <input id="wk-tname" class="in" maxlength="40" placeholder="Fajr, Sunrise, Door opened" .value=${t.label}
        @input=${a=>B(e,{label:a.target.value})} />
      <span class="lbl">Kind</span>
      ${S([{value:"entity_time",label:"Time from an entity"},{value:"event",label:"When something happens"}],t.kind,a=>B(e,{kind:a,entity:"",attribute:"",preview:null}),"Kind")}
      <span class="lbl">Entity</span>
      <wk-entity-picker
        label="Entity"
        .source=${e.states}
        .filter=${t.kind==="entity_time"?Yt:null}
        .value=${t.entity}
        @picked=${a=>{let o=a.detail.value,l={entity:o,attribute:""};o.startsWith("sun.")&&t.kind==="entity_time"&&(l.attribute="next_rising"),t.label.trim()||(l.label=P(e.hass,o)),B(e,l)}}
      ></wk-entity-picker>
      ${t.kind==="entity_time"?r`<label class="lbl" for="wk-tattr">Use an attribute (optional)</label>
            <div class="selwrap">
              <select id="wk-tattr" @change=${a=>B(e,{attribute:a.target.value})}>
                <option value="" ?selected=${!t.attribute}>The state</option>
                ${[...new Set([...n,...t.attribute?[t.attribute]:[]])].map(a=>r`<option value=${a} ?selected=${a===t.attribute}>${a}</option>`)}
              </select>
              ${g("down")}
            </div>`:r`<span class="lbl">When it</span>
            ${S([{value:"to",label:"changes to"},{value:"above",label:"goes above"},{value:"below",label:"goes below"}],t.op,a=>B(e,{op:a,value:a==="to"?"on":""}),"When it")}
            <input class="in" aria-label="Value" inputmode=${t.op==="to"?"text":"decimal"}
              placeholder=${t.op==="to"?"on":typeof s=="string"?`a number in ${s}`:"a number"}
              .value=${t.value} @input=${a=>B(e,{value:a.target.value.trim()})} />
            <span class="lbl">For at least</span>
            ${E(t.forMinutes,"For at least, minutes",0,240,1,a=>B(e,{forMinutes:a}),"min")}
            <div class="s">Its time is not known ahead: alarms on it ring after it happens, inside their own time window.</div>`}
      <span class="lbl">Place</span>
      ${Da(e,t)}
      <div class="s now">${t.preview?`${t.preview} `:""}${Wa(e,t)}</div>
      ${t.index!==null?r`<button class="danger" ?disabled=${i>0} @click=${()=>{Ns(e,!0)}}>${g("trash")} Delete trigger</button>
            ${i?r`<div class="hint c">Used by ${I(i,"alarm")}: change those alarms first.</div>`:f}`:f}
    </div>`}var Ra=new Set(["light","cover","climate","button","input_button","script","scene","switch","fan","input_boolean","media_player","humidifier","siren","valve","water_heater","vacuum"]),Jt=e=>Ra.has(e.split(".")[0]),Ma={minutes:null,start_pct:1,end_pct:100,start_kelvin:2200,end_kelvin:5e3};function Bs(e,t){let n=e.mayChange(t);return r`
    ${w(`${x(t.name)} actions`,n?r`<button class="lnk" data-action="add-action" @click=${()=>Fs(e,null)}>+ Add action</button>`:f)}
    <div class="card">
      ${t.actions.map((s,i)=>{let a=`action_on:${s.config.id}`,o=e.val(a,s.on),l=s.last&&s.last.result!=="ok"&&!s.last.result.startsWith("skipped")?s.last.result:null;return r`<div class="row dev ${o?"":"off"}">
          <button class="rowbtn devbtn" data-actionrow=${s.config.id} ?disabled=${!n} @click=${()=>Fs(e,i)}>
            <span class="dk">${g(ze(s.config))}</span>
            <span class="rl">
              <span class="pn">${s.config.name}</span>
              <span class="s">${Ne(s)}</span>
              <span class="s2">${za(s.used_by)}</span>
              ${l?r`<span class="s2 warn">Last run: ${l}</span>`:f}
            </span>
          </button>
          ${M(o,`${s.config.name} on for every alarm`,c=>{e.setSettings({action_on:{[s.config.id]:c}},a,c)})}
        </div>`})}
      ${t.actions.length?f:r`<div class="row s">No actions yet. An action turns on a light (with a sunrise fade), opens covers slowly, starts the heating or runs a script.</div>`}
    </div>
    <div class="hint">
      An action says what to do. Each alarm sets when it runs, whether only while asleep, and its conditions. The switch turns an action off
      for every alarm.
    </div>
  `}function za(e){return e.length?`Used by ${_([...new Set(e.map(t=>t.name||"Alarm"))])}`:"Not in an alarm yet"}function Fs(e,t){if(!e.mayChange())return;let n=e.person,s=t===null?void 0:n?.actions[t],i=s?structuredClone(s.config):{name:"",kind:"on",entities:[],areas:[]};e.actDraft={index:t,config:i},e.sheet="action"}function L(e,t){let n=e.actDraft;n&&(e.actDraft={...n,config:{...n.config,...t}})}function Zt(e,t,n){let s={brightness_pct:void 0,color_temp_kelvin:void 0,transition:void 0,fade:void 0,hvac_mode:void 0,temperature:void 0,position:void 0,ramp_minutes:void 0};if(e==="light")return{...s,kind:e,brightness_pct:100};if(e==="cover")return{...s,kind:e,position:100,ramp_minutes:0};if(e==="climate"){let i=n.hass?.states?.[t]?.attributes.hvac_modes,a=Array.isArray(i)?String(i.find(o=>o!=="off")??i[0]??"heat"):"heat";return{...s,kind:e,hvac_mode:a,temperature:null}}return{...s,kind:e}}function Qt(e,t){let n=t.config,s=n.entities[0]??"",i=(a,o,l)=>r`<button class="rep ${o?"on":""}" role="radio" aria-checked=${o?"true":"false"} @click=${l}>${a}</button>`;switch(we(s||"switch.x")){case"light":return r`<div class="chips" role="radiogroup" aria-label="Do">
          ${i("On",!n.fade,()=>L(e,{fade:null,brightness_pct:n.brightness_pct??100}))}
          ${i("Fade like a sunrise",!!n.fade,()=>L(e,{fade:{...Ma}}))}
        </div>
        ${n.fade?r`<div class="s">From ${n.fade.start_pct} %, ${n.fade.start_kelvin} K to ${n.fade.end_pct} %, ${n.fade.end_kelvin} K. Over the time before
              the alarm, or 15 min when it runs at or after the alarm.</div>`:r`<div class="f row0 tight"><span class="pn">Brightness</span>
              ${E(n.brightness_pct??100,"Brightness",1,100,5,a=>L(e,{brightness_pct:a}),"%")}</div>`}`;case"cover":{let a=n.position??100,o=a===100?"open":a===0?"close":"set";return r`<div class="chips" role="radiogroup" aria-label="Do">
          ${i("Open",o==="open",()=>L(e,{position:100}))}
          ${i("Close",o==="close",()=>L(e,{position:0}))}
          ${i("Set position",o==="set",()=>L(e,{position:50}))}
        </div>
        ${o==="set"?r`<div class="f row0 tight"><span class="pn">Position</span>
              ${E(a,"Position",5,95,5,l=>L(e,{position:l}),"%")}</div>`:f}
        <div class="f row0 tight"><span class="pn">Slowly over</span>
          ${E(n.ramp_minutes??0,"Slowly over, minutes",0,120,1,l=>L(e,{ramp_minutes:l}),"min")}</div>
        <div class="s">0 min: at once.</div>`}case"climate":{let a=e.hass?.states?.[s]?.attributes.hvac_modes,o=Array.isArray(a)?a.map(String):["heat","cool","auto","off"];return r`<div class="chips" role="radiogroup" aria-label="Do">
          ${o.map(l=>i(l,n.hvac_mode===l,()=>L(e,{hvac_mode:l})))}
        </div>
        <label class="f row0 tight"><span class="pn">Temperature (optional)</span>
          <input class="in short num" inputmode="decimal" .value=${n.temperature===null||n.temperature===void 0?"":String(n.temperature)}
            @change=${l=>{let c=l.target.value.trim();L(e,{temperature:c===""||Number.isNaN(Number(c))?null:Number(c)})}} /></label>`}case"press":return r`<div class="chips">${i("Press",!0,()=>{})}</div>`;case"script":case"scene":return r`<div class="chips">${i("Run",!0,()=>{})}</div>`;default:return r`<div class="chips" role="radiogroup" aria-label="Do">
        ${i("Turn on",n.kind==="on",()=>L(e,{kind:"on"}))}
        ${i("Turn off",n.kind==="off",()=>L(e,{kind:"off"}))}
      </div>`}}async function js(e,t=!1){let n=e.actDraft,s=e.person;if(!n||!s)return;let i=n.config;if(!t&&(!i.name.trim()||!i.entities.length)){e.toast("Give it a name and an entity first");return}let a=s.actions.map(l=>l.config),o=JSON.parse(JSON.stringify({...i,name:i.name.trim()}));n.index===null?a.push(o):t?a.splice(n.index,1):a[n.index]=o,await e.call("wakeup/actions/set",{person:s.id,actions:a})&&(e.closeSheet(),e.toast(t?`Deleted ${i.name}`:n.index===null?`Added ${i.name}`:"Action saved"))}async function Na(e){let t=e.actDraft,n=e.person;if(!t?.config.id||!n)return;let s=await e.call("wakeup/action/test",{person:n.id,action:t.config.id});s&&e.toast(`Test: ${typeof s.result=="string"?s.result:"sent"}`)}function Vs(e){let t=e.actDraft,n=e.person;if(!t||!n)return r``;let s=t.config,i=s.entities[0]??"",a=t.index===null?0:n.actions[t.index]?.used_by.length??0;return r`<div class="ebar sh">
      <button class="lnk" @click=${()=>e.closeSheet()}>Cancel</button>
      <h2>${t.index===null?"Add action":"Edit action"}</h2>
      <button class="lnk strong" data-action="save-action" @click=${()=>{js(e)}}>${t.index===null?"Add":"Save"}</button>
    </div>
    <div class="form-sheet">
      <label class="lbl" for="wk-aname">Name</label>
      <input id="wk-aname" class="in" maxlength="40" placeholder="Bedside lamp, Open shades" .value=${s.name}
        @input=${o=>L(e,{name:o.target.value})} />
      <span class="lbl">Entity</span>
      <wk-entity-picker
        label="Entity"
        .source=${e.states}
        .filter=${Jt}
        .value=${i}
        @picked=${o=>{let l=o.detail.value,c=we(l),d=we(i||"x.x")===c&&i;L(e,{entities:[l],areas:c==="light"?s.areas:[],...d?{}:Zt(c,l,e),...s.name.trim()?{}:{name:P(e.hass,l)}})}}
      ></wk-entity-picker>
      ${s.entities.length>1||s.areas.length?r`<div class="s">Also: ${[...s.entities.slice(1).map(o=>P(e.hass,o)),...s.areas.map(o=>e.hass?.areas?.[o]?.name??o)].join(", ")}</div>`:f}
      ${i?r`<span class="lbl">Do</span>${Qt(e,t)}`:f}
      <div class="s">When it runs, only while asleep or always, and its conditions are set in each alarm.</div>
      ${t.index!==null?r`<button class="btn wide" data-action="test-action" @click=${()=>{Na(e)}}>${g("play")} Test now</button>
            <button class="danger" @click=${()=>{js(e,!0)}}>${g("trash")} Delete action</button>
            ${a?r`<div class="hint c">Deleting it removes it from ${a} alarm${a===1?"":"s"}.</div>`:f}`:f}
    </div>`}function Ks(e){let t=e.person,n=e.draft;if(!t||!n)return r``;let s=new Set(n.actions.map(a=>a.action)),i=t.actions.filter(a=>!s.has(a.config.id));return r`<div class="card flat picklist">
      ${i.map(a=>r`<button
            class="row rowbtn"
            @click=${()=>Ht(e,{action:a.config.id,offset:0,when:null,conditions:null},!0)}
          >
            <span class="dk">${g(ze(a.config))}</span>
            <span class="rl"><span class="pn">${a.config.name}</span><span class="s">${Ne(a)}</span></span>
            ${g("plus")}
          </button>`)}
      ${i.length?f:r`<div class="row s">Every action is in this alarm already.</div>`}
    </div>
    <div class="hint">New actions are made in the Actions tab. Each one comes in at the alarm; set its time next.</div>`}var dt=6,nn=720,Ia=2e4,La=150;function qs(e){let t=e.snapshot;return!t?.loaded||t.me.setup!==null?!1:t.admin?t.people.length===0:!t.me.person}function Ua(e,t){let n=e.hass?.user?.id;return t?.people.find(s=>s.user_id&&s.user_id===n)?.entity??null}function Oe(e){let t=e.snapshot?.me.person?e.people.find(n=>n.id===e.snapshot?.me.person):void 0;e.flow={page:1,sub:"choose",entity:t?.person??null,person:t?.id??null,busy:!1,kind:"clock",hour:6,minute:0,repeat:"every_day",days:[],source:"",name:"",differs:!1,place:"",newPlace:null,offset:0,before:!0,trigger:null,made:"",alarm:null,action:null,actWhen:"before",actMinutes:15},e.closeSheet(),e.draft=null,e.loadTargets(!0).then(n=>{let s=e.flow;if(!s||s.entity)return;let i=Ua(e,n),a=e.admin?n?.people.find(o=>!o.added)?.entity:null;y(e,{entity:i??a??null})})}function y(e,t){e.flow&&(e.flow={...e.flow,...t})}function U(e){let t=e.flow?.person;return t?e.people.find(n=>n.id===t):void 0}async function ye(e,t){let n=Date.now()+Ia;for(;!t();){if(Date.now()>n||!e.isConnected)return!1;await new Promise(s=>window.setTimeout(s,La))}return!0}async function sn(e,t){let n=e.flow;n&&(y(e,{busy:!0}),await e.call("wakeup/setup/set",{state:t}),e.flowClosed=!0,e.flow=null,e.actDraft=null,n.person&&(e.chosen=n.person),e.openTab("alarms"),e.toast(t==="done"?"Wake-up is set up":"Setup skipped: Settings can run it again"))}async function Oa(e){let t=e.flow;if(!t?.entity)return e.toast("Choose who the alarms are for"),!1;let n=e.people.find(l=>l.person===t.entity);if(n)return y(e,{person:n.id}),e.chosen=n.id,!0;let s=await e.call("wakeup/person/add",e.admin?{entity:t.entity}:{}),i=s&&typeof s.person=="string"?s.person:null;if(!i)return!1;if(y(e,{person:i}),e.chosen=i,e.targets=null,!await ye(e,()=>!!U(e)))return e.toast("Wake-up did not show the new person yet: try Next again"),!1;let a=(await e.loadTargets(!0))?.people.find(l=>l.entity===t.entity)?.phones??[],o=U(e);if(o&&a.length&&!o.devices.length){let l=a.map(c=>({device_id:c,way:"phone"}));await e.call("wakeup/devices/set",{person:o.id,devices:l})&&await ye(e,()=>!!U(e)?.devices.length)}return!0}async function Ha(e,t){let n=e.flow;if(!n)return null;if(n.source.startsWith("trigger:"))return n.source.slice(8);let s=n.source,i=n.trigger?k(e,n.trigger):void 0;if(n.trigger&&n.made===`${s}|${n.name.trim()}|${n.differs?n.place:""}|${n.newPlace??""}`)return i||!e.isConnected||await ye(e,()=>!!k(e,n.trigger)),n.trigger;let a=n.name.trim()||P(e.hass,s),o=n.differs&&n.place||null;if(n.differs&&n.newPlace!==null){let p=n.newPlace.trim();if(!p)return e.toast("Give the new place a name first"),null;let A=await e.call("wakeup/places/add",{name:p});if(!A||typeof A.place!="string")return null;o=A.place,y(e,{place:o,newPlace:null})}if(n.differs&&!o)return e.toast("Choose the place this time belongs to"),null;let l=s.startsWith("sun.")?"next_rising":null,c=D(e).find(p=>p.config.kind==="entity_time"&&p.config.entity===s&&(p.config.attribute??null)===l&&(p.config.place??null)===o&&p.config.label.trim().toLowerCase()===a.toLowerCase());if(c)return c.config.id;let d=`${s}|${n.name.trim()}|${n.differs?o??"":""}|`,h={label:a,place:o,kind:"entity_time",entity:s,attribute:l},u=await e.call("wakeup/triggers/add",{trigger:h}),m=u&&typeof u.trigger=="string"?u.trigger:null;return m&&y(e,{trigger:m,made:d}),m&&o&&!t.place&&await e.call("wakeup/person/update",{person:t.id,changes:{place:o}}),m}async function Fa(e){let t=e.flow,n=U(e);if(!t||!n)return!1;let s;if(t.kind==="clock")s={name:t.name.trim(),when:{kind:"clock",time:`${O(t.hour)}:${O(t.minute)}`},repeat:t.repeat,days:t.repeat==="custom"?Qe(t.days):[]};else{if(!t.source)return e.toast("Choose where the time comes from"),!1;let o=await Ha(e,n);if(!o)return!1;y(e,{trigger:o});let l=k(e,o)?.config.label??(t.name.trim()||"Alarm");s={name:t.name.trim()||l,when:{kind:"trigger",trigger:o,offset:t.before?-t.offset:t.offset},repeat:"every_day",days:[]}}if(t.alarm){let o=t.alarm;return await ye(e,()=>!!U(e)?.alarms.some(l=>l.config.id===o))?!!await e.call("wakeup/alarm/update",{person:n.id,alarm:o,changes:s}):(e.toast("Wake-up did not show the first alarm yet: try Next again"),!1)}let i=await e.call("wakeup/alarm/add",{person:n.id,alarm:{...s,enabled:!0}}),a=i&&typeof i.alarm=="string"?i.alarm:null;return a?(y(e,{alarm:a}),!0):!1}async function ja(e){let t=e.flow,n=U(e),s=e.actDraft;if(!t||!n)return!1;let i=s?.config.entities[0];if(!s||!i)return!0;let a={...s.config,name:s.config.name.trim()||P(e.hass,i)},o=n.actions.map(b=>b.config),l=new Set(n.actions.map(b=>b.config.id)),c=t.action?o.findIndex(b=>b.id===t.action):-1;if(c>=0?o[c]={...a,id:t.action}:o.push(JSON.parse(JSON.stringify(a))),!await e.call("wakeup/actions/set",{person:n.id,actions:o}))return!1;let d=c>=0?t.action:null;if(!d){let b=()=>U(e)?.actions.find(H=>!l.has(H.config.id));if(await ye(e,()=>!!b()),d=b()?.config.id??null,!d)return e.toast("Wake-up did not show the new action yet: try Next again"),!1;y(e,{action:d})}t.alarm&&await ye(e,()=>!!U(e)?.alarms.some(b=>b.config.id===t.alarm));let h=U(e)?.alarms.find(b=>b.config.id===t.alarm);if(!h)return!0;let u=Math.min(nn,Math.max(0,t.actMinutes)),m=t.actWhen==="before"?-u:t.actWhen==="after"?u:0,p={action:d,offset:m,when:null,conditions:null},A=[...h.config.actions.filter(b=>b.action!==d),p];return!!await e.call("wakeup/alarm/update",{person:n.id,alarm:h.config.id,changes:{actions:A}})}async function Gs(e){let t=e.flow;if(!t||t.busy)return;if(t.page===3&&t.sub==="choose"&&t.kind==="trigger"){y(e,{sub:"changing"});return}y(e,{busy:!0});let n=!0;try{t.page===1?n=await Oa(e):t.page===3?n=await Fa(e):t.page===5&&(n=await ja(e))}finally{y(e,{busy:!1})}if(!n||!e.flow)return;if(t.page>=dt){await sn(e,"done");return}let s=t.page+1;y(e,{page:s,sub:"choose"}),s===4&&e.loadTargets(!0),s===5&&Ba(e),e.renderRoot.querySelector(".setup")?.scrollTo?.({top:0})}function Ys(e){let t=e.flow;!t||t.busy||(t.page===3&&t.sub==="changing"?y(e,{sub:"choose"}):t.page>1&&y(e,{page:t.page-1,sub:t.page-1===3&&t.kind==="trigger"?"changing":"choose"}))}function Ba(e){let t=U(e)?.actions.find(n=>n.config.id===e.flow?.action);t?e.actDraft={index:null,config:structuredClone(t.config)}:e.actDraft||(e.actDraft={index:null,config:{name:"",kind:"on",entities:[],areas:[]}})}function ee(e,t,n,s,i="Next",a=!0){let o=e.flow;return r`<div class="app setup" role="dialog" aria-label="Set up Wake-up">
    <div class="su-top">
      <span class="s">Set up Wake-up · step ${o.page} of ${dt}</span>
      <button class="lnk strong" data-action="skip-setup" ?disabled=${o.busy} @click=${()=>{sn(e,"skipped")}}>Skip setup</button>
    </div>
    <div class="su-bars" aria-hidden="true">
      ${Array.from({length:dt},(l,c)=>r`<i class=${c<o.page?"on":""}></i>`)}
    </div>
    <h2 class="su-t">${t}</h2>
    <div class="s su-sub">${n}</div>
    <div class="su-body">${s}</div>
    <div class="su-foot">
      <button class="lnk strong" data-action="setup-back" ?disabled=${o.busy||o.page===1&&o.sub==="choose"} @click=${()=>Ys(e)}>
        Back
      </button>
      <button class="btn" data-action="setup-next" ?disabled=${o.busy||!a} @click=${()=>{Gs(e)}}>
        ${o.busy?"Saving\u2026":i}
      </button>
    </div>
  </div>`}function en(e,t,n,s,i,a=""){return r`<button class="su-opt ${s?"on":""}" role="radio" aria-checked=${s?"true":"false"} data-option=${a} @click=${i}>
    ${e}
    <span class="rl"><span class="pn">${t}</span><span class="s">${n}</span></span>
    ${s?g("check","acc"):f}
  </button>`}function tn(e){return r`<span class="dk">${g(e)}</span>`}function Va(e){let t=e.flow,n=e.targets,s=e.hass?.user?.id,i=(n?.people??[]).filter(d=>e.admin||d.user_id&&d.user_id===s),a=d=>n?.phones.find(h=>h.device_id===d)?.name??"a phone",o=d=>{if(d.added)return`${d.entity} \xB7 in Wake-up already`;let h=d.phones.map(a);return h.length?`${d.entity} \xB7 ${h.join(", ")} found, ${h.length===1?"it":"they"} will ring`:`${d.entity} \xB7 no phone found yet: add a device in step 4`},l=[...i].sort((d,h)=>Number(d.added)-Number(h.added)||+(h.user_id===s)-+(d.user_id===s)),c;return n?l.length?c=r`<div class="su-opts" role="radiogroup" aria-label="Who is it for?">
        ${l.map(d=>en(d.picture?X(d.name,d.picture,!0):tn("alarm"),`${d.name}${d.user_id&&d.user_id===s?" (you)":""}`,o(d),t.entity===d.entity,()=>y(e,{entity:d.entity}),d.entity))}
      </div>
      <div class="s su-note">
        ${e.admin?"Only admins see other people. Everyone else can set up their own alarms when they open Wake-up.":"You see and change only your own alarms; an admin sees everyone's."}
      </div>`:c=r`<div class="card pad s" data-empty="person">
      ${e.admin?"Home Assistant has no person yet. Add one in Settings, People, then run this setup again.":"No Home Assistant person is linked to your user: an admin has to create a Home Assistant person for you first. Skip setup for now, and press Set up my alarms once that is done."}
    </div>`:c=r`<div class="hint">Loading the people of Home Assistant…</div>`,ee(e,"Who is it for?","Who are these alarms for? Each person has their own alarms, devices and actions.",c,"Next",!!t.entity)}function Ka(e){let t=e.flow,n=U(e);return r`<div class="app su-over">
    <div class="su-dim" aria-hidden="true" inert>
      ${e.renderAppBar()} ${e.renderTabs()}
      <main class="content">${n?st(e,n):f}</main>
    </div>
    <div class="su-card" role="dialog" aria-label="Your alarms">
      <div class="su-top">
        <h2 class="pn">Your alarms</h2>
        <button class="lnk strong" data-action="skip-setup" ?disabled=${t.busy} @click=${()=>{sn(e,"skipped")}}>Skip setup</button>
      </div>
      <p class="s">
        The next alarm is at the top. Each alarm has its own switch, devices and actions. Tap an alarm to change it; Restore brings
        back one you deleted.
      </p>
      <div class="su-cfoot">
        <span class="s">step ${t.page} of ${dt}</span>
        <span class="grow"></span>
        <button class="lnk strong" data-action="setup-back" ?disabled=${t.busy} @click=${()=>Ys(e)}>Back</button>
        <button class="btn" data-action="setup-next" ?disabled=${t.busy} @click=${()=>{Gs(e)}}>Next</button>
      </div>
    </div>
  </div>`}function qa(e){let t=e.flow,n=i=>y(e,i),s=r`<div class="su-opts" role="radiogroup" aria-label="Your first alarm">
      ${en(tn("clock"),"At a set time","For example 06:00 on work days",t.kind==="clock",()=>n({kind:"clock"}),"clock")}
      ${en(tn("bolt"),"At a changing time","A time from an entity, plus or minus minutes: a prayer time, sunrise, a phone's next alarm",t.kind==="trigger",()=>n({kind:"trigger"}),"trigger")}
    </div>
    ${t.kind==="clock"?r`<div class="card form su-clock">
          <div class="f">${Kt(e,t,n)}</div>
          <div class="f"><span class="lbl">Repeat</span>${qt(e,t,n)}</div>
        </div>`:f}`;return ee(e,"Your first alarm","When should your first alarm ring?",s)}function Ga(e){let t=D(e).filter(s=>s.config.kind==="entity_time").map(s=>({value:`trigger:${s.config.id}`,name:s.name,detail:`Trigger \xB7 ${s.config.kind==="entity_time"?s.config.entity:""}`,words:s.config.kind==="entity_time"?s.config.entity:"",aside:s.next?T(s.next,e.zone):void 0})),n=Ct(e.hass,Yt).map(s=>{let i=e.hass?.states?.[s.value],a=s.value.startsWith("sun.")?i?.attributes.next_rising:i?.state,o=typeof a=="string"&&!Number.isNaN(Date.parse(a))?T(a,e.zone):null;return{...s,detail:o?`${s.value} \xB7 ${o}`:s.detail}});return[...t,...n]}function Ya(e){let t=e.flow,n=e.snapshot?.hub.places??[],s=t.source.startsWith("trigger:")?k(e,t.source.slice(8)):void 0,i=t.name.trim()||"this time",a=n.find(d=>d.id!==t.place)?.name,o=t.newPlace!==null?t.newPlace.trim()||"the new place":q(e,t.place),l=d=>y(e,{place:d,newPlace:null}),c=r`<div class="form-sheet su-form">
    <span class="lbl">The time comes from</span>
    <wk-entity-picker
      label="The time comes from"
      placeholder="Search triggers and time entities"
      .items=${Ga(e)}
      .value=${t.source}
      @picked=${d=>{let h=d.detail.value,u=h.startsWith("trigger:")?k(e,h.slice(8)):void 0;y(e,{source:h,name:u?u.config.label:t.name.trim()||P(e.hass,h)})}}
    ></wk-entity-picker>
    <label class="lbl" for="wk-su-name">Name</label>
    <input id="wk-su-name" class="in" maxlength="40" placeholder="Fajr, Sunrise" .value=${t.name}
      @input=${d=>y(e,{name:d.target.value})} />
    ${s?r`<div class="s">${s.config.place?`${s.name} belongs to a place: the alarm moves to the trigger with the same name in another place when your place changes.`:`${s.name} is the same wherever you are.`}</div>`:r`<span class="lbl">Is this time different in another city?</span>
          ${S([{value:"no",label:"No"},{value:"yes",label:"Yes"}],t.differs?"yes":"no",d=>y(e,{differs:d==="yes",newPlace:d==="yes"&&!n.length?t.newPlace??"":t.newPlace}),"Is this time different in another city?")}
          ${t.differs?r`<span class="lbl">Then it belongs to a place</span>
                <div class="chips" role="radiogroup" aria-label="Place">
                  ${n.map(d=>{let h=t.newPlace===null&&t.place===d.id;return r`<button class="rep ${h?"on":""}" role="radio" aria-checked=${h?"true":"false"} @click=${()=>l(d.id)}>${d.name}</button>`})}
                  <button class="rep dash ${t.newPlace!==null?"on":""}" role="radio" aria-checked=${t.newPlace!==null?"true":"false"}
                    data-action="new-place" @click=${()=>y(e,{newPlace:t.newPlace??""})}>${g("plus")} New place</button>
                </div>
                ${t.newPlace!==null?r`<input class="in" aria-label="New place name" maxlength="40" placeholder="City A" .value=${t.newPlace}
                      @input=${d=>y(e,{newPlace:d.target.value})} />`:f}
                <div class="s">
                  ${o?`Add ${a?`${x(a)}`:"another city's"} ${i} later; your alarm moves to it when your place is ${a??"that city"}.`:"Choose the place this time is for."}
                </div>`:r`<div class="s">The same wherever you are: no place needed.</div>`}`}
    <span class="lbl">Ring</span>
    ${E(t.offset,"Ring, minutes from the time",0,nn,5,d=>y(e,{offset:d}),"min")}
    ${S([{value:"before",label:"Before"},{value:"after",label:"After"}],t.before?"before":"after",d=>y(e,{before:d==="before"}),"Before or after")}
    <div class="s">${t.offset?`${N(t.offset)} ${t.before?"before":"after"} ${i}.`:`At ${i}.`}</div>
  </div>`;return ee(e,"A changing time","",c,"Next",!!t.source)}function Xa(e){let t=U(e),n=e.targets;if(!t)return ee(e,"Where it rings","",r`<div class="hint">Loading…</div>`);let i=(n?.people.find(l=>l.entity===t.person)?.phones??[]).filter(l=>!t.devices.some(c=>c.config.device_id===l)),a=async l=>{let c=[...t.devices.map(d=>d.config),{device_id:l,way:"phone"}];await e.call("wakeup/devices/set",{person:t.id,devices:c})},o=r`
    ${w(`${x(t.name)} devices`)}
    <div class="card">
      ${t.devices.map(l=>{let c=`ring_on:${l.key}`,d=e.val(c,l.on);return r`<div class="row su-dev" data-device=${l.id}>
          <span class="dk">${g(l.target==="phone"||l.target==="person"?"phone":"speaker")}</span>
          <span class="rl"><span class="pn">${l.label}</span><span class="s">${d?"Rings":"Does not ring"}</span></span>
          <button class="su-check ${d?"on":""}" role="checkbox" aria-checked=${d?"true":"false"} aria-label="${l.label} rings"
            @click=${()=>{e.setSettings({ring_on:{[l.key]:!d}},c,!d)}}>${d?g("check"):f}</button>
        </div>`})}
      ${i.map(l=>{let c=n?.phones.find(d=>d.device_id===l)?.name??"Phone";return r`<div class="row su-dev">
          <span class="dk">${g("phone")}</span>
          <span class="rl"><span class="pn">${c}</span><span class="s">Found, not added</span></span>
          <button class="su-check" role="checkbox" aria-checked="false" aria-label="${c} rings" @click=${()=>{a(l)}}></button>
        </div>`})}
      ${t.devices.length||i.length?f:r`<div class="row"><span class="rl"><span class="s">No phone found for ${t.name}: Wake-up rings the Companion phones of
            ${x(t.name)} person. Add a phone, speaker or other device.</span></span></div>`}
      <button class="row rowbtn" data-action="add-device" @click=${()=>{e.sheet="add-device",e.loadTargets(!0)}}>
        <span class="dk">${g("plus")}</span><span class="rl"><span class="pn acc">Add a device</span></span>
      </button>
    </div>
    <div class="s su-note">These ring every alarm unless an alarm picks its own: each alarm can choose its devices and a sound for each.</div>`;return ee(e,"Where it rings","The phones and speakers that ring your alarms.",o)}function Ja(e){let t=e.flow,s=U(e)?.alarms.find(c=>c.config.id===t.alarm),i=e.actDraft,a=i?.config.entities[0]??"",o=c=>{if(!e.actDraft)return;let d=e.actDraft.config,h=we(c);e.actDraft={...e.actDraft,config:{...d,entities:[c],areas:[],...Zt(h,c,e),name:P(e.hass,c)}}},l=r`<div class="form-sheet su-form">
    <span class="lbl">Add one to ${s?.config.name||"your alarm"} (optional)</span>
    <wk-entity-picker label="Entity" placeholder="Search a lamp, the AC, a switch" .source=${e.states} .filter=${Jt} .value=${a}
      @picked=${c=>o(c.detail.value)}></wk-entity-picker>
    ${a&&i?r`<span class="lbl">Do</span>${Qt(e,i)}
          <span class="lbl">When</span>
          ${S([{value:"before",label:"Before"},{value:"at",label:"At the alarm"},{value:"after",label:"After"}],t.actWhen,c=>y(e,{actWhen:c}),"When")}
          ${t.actWhen==="at"?f:r`<div class="f row0 tight"><span class="pn">${t.actWhen==="before"?"Before the alarm":"After the alarm"}</span>
                ${E(t.actMinutes,"Minutes",1,nn,5,c=>y(e,{actMinutes:c}),"min")}</div>`}
          <button class="lnk" data-action="clear-action" @click=${()=>e.actDraft={index:null,config:{name:"",kind:"on",entities:[],areas:[]}}}>
            No action now
          </button>`:f}
    <div class="s">Not now is fine: the Actions tab is always there.</div>
  </div>`;return ee(e,"Actions","Actions run around the alarm: a lamp that fades on before it, the AC off at the alarm, the coffee maker after it. Each alarm sets when its actions run.",l)}function Za(e){let t=U(e);if(!t)return ee(e,"Settings","",r`<div class="hint">Loading…</div>`,"Finish");let n=e.snapshot?.hub.places??[],s=e.val("place",t.defaults.place)??"",i=t.condition_sets.find(c=>c.config.id===t.default_set),a=!i||!i.config.conditions.length?"Always (no conditions yet)":i.text,o=e.val("snooze_on",t.defaults.snooze_on),l=r`<div class="card form">
      <div class="f row0">
        <span class="pn">Place</span>
        ${R(s,[{value:"",label:n.length?"No place":"No places yet"},...n.map(c=>({value:c.id,label:c.name}))],c=>{e.setSettings({place:c||null},"place",c||null)},"Place",!n.length)}
      </div>
      <div class="f row0">
        <span class="pn">Asleep when</span>
        <span class="s acc su-val">${a}</span>
      </div>
      <div class="f row0">
        <span class="pn">Ring for</span>
        ${R(e.val("ring_duration",t.defaults.ring_duration),an,c=>{e.setSettings({ring_duration:c},"ring_duration",c)},"Ring for")}
      </div>
      ${o?r`${Ue(e,t,"snooze_minutes","Snooze length",1,30,"min")} ${Ue(e,t,"snooze_limit","Snooze times",0,10,"")}`:f}
    </div>
    <div class="s su-note">
      Add conditions later so an alarm rings only while you are asleep (bed sensor, focus, at home). Run this setup again from Settings.
    </div>`;return ee(e,"Settings",`Last, the settings that apply to all of ${x(t.name)} alarms.`,l,"Finish")}function Xs(e){let t=e.flow;switch(t.page){case 2:return Ka(e);case 3:return t.sub==="changing"?Ya(e):qa(e);case 4:return Xa(e);case 5:return Ja(e);case 6:return Za(e);default:return Va(e)}}var an=[...Array.from({length:12},(e,t)=>String((t+1)*5)).map(e=>({value:e,label:`${e} min`})),{value:"indefinite",label:"Indefinite"}];function ut(e,t,n){return e.val(n,t.defaults[n])}function on(e,t,n,s,i=""){let a=ut(e,t,n);return r`<div class="f row0">
    <span class="rl"><span class="pn">${s}</span>${i?r`<span class="s">${i}</span>`:f}</span>
    ${M(a,s,o=>{e.setSettings({[n]:o},n,o)})}
  </div>`}function Ue(e,t,n,s,i,a,o){let l=ut(e,t,n);return r`<div class="f row0">
    <span class="pn">${s}</span>
    ${E(l,s,i,a,1,c=>{e.setSettings({[n]:c},n,c)},o)}
  </div>`}function Qa(e){if(e.asleep===null)return"unknown";let t=e.asleep?"asleep":"not asleep";return e.asleep_assumed?`${t} (assumed: no condition could be read)`:t}function Js(e,t){let n=e.snapshot?.hub.places??[],s=e.val("place",t.defaults.place)??"",i=s?Vn(e,t,s):[],a=e.ui.removePerson===!0,o=e.appearance,l=`${Ge.find(c=>c.accent===o.accent)?.label??o.accent.toUpperCase()} \xB7 ${o.mode[0].toUpperCase()}${o.mode.slice(1)}`;return r`
    ${w("Place")}
    <div class="card form">
      <div class="f">
        ${R(s,[{value:"",label:n.length?"No place: alarms use their own trigger":"No places yet"},...n.map(c=>({value:c.id,label:c.name}))],c=>{e.setSettings({place:c||null},"place",c||null)},"Place",!n.length)}
        <div class="s">Alarms on a trigger with a place follow this. An automation can set it too (the Place select of ${t.name}).</div>
        ${i.length?r`<div class="s warn">
              ${g("info")} In ${q(e,s)}, ${_(i.map(c=>c.config.name||"Alarm"))}
              ${i.length===1?"is":"are"} off: no trigger with ${i.length===1?"its":"their"} name there. Add it in Triggers.
            </div>`:f}
      </div>
    </div>
    ${ds(e,t)}
    <div class="s now pad-h">${x(t.name)} default right now: <b class="acc">${Qa(t)}</b></div>
    ${w("Defaults for alarms")}
    <div class="card form">
      <div class="f row0">
        <span class="pn">Ring for</span>
        ${R(ut(e,t,"ring_duration"),an,c=>{e.setSettings({ring_duration:c},"ring_duration",c)},"Ring for")}
      </div>
      ${on(e,t,"snooze_on","Snooze")}
      ${ut(e,t,"snooze_on")?r`${Ue(e,t,"snooze_minutes","Snooze length",1,30,"min")}
          ${Ue(e,t,"snooze_limit","Snooze times",0,10,"")}`:f}
      ${on(e,t,"ring_when_unknown","Ring when asleep is unknown","When no condition can be read")}
      ${on(e,t,"alarms_on",`All of ${x(t.name)} alarms`)}
    </div>
    <div class="hint">Each alarm can use these or its own.</div>
    <div class="actions">
      <button class="btn" data-action="test-ring" @click=${()=>{e.testRing()}}>${g("bell")} Test ring</button>
    </div>
    ${w("Setup and sharing")}
    <div class="card">
      <button
        class="row rowbtn"
        data-action="run-setup"
        @click=${async()=>{await e.call("wakeup/setup/set",{state:null})&&(e.flowClosed=!1,Oe(e))}}
      >
        <span class="rl"><span class="pn">Run the setup again</span><span class="s">Add a person or an alarm step by step</span></span>
        ${g("chev")}
      </button>
      ${e.admin?eo(e):f}
    </div>
    <div class="card">
      <button class="row rowbtn" data-action="look" @click=${()=>e.sheet="look"}>
        <span class="rl"><span class="pn">Look of the view</span></span>
        <span class="s acc">${l}</span>${g("chev")}
      </button>
    </div>
    ${e.admin?r`<div class="actions">
          ${a?r`<button
                  class="btn danger-btn"
                  @click=${async()=>{await e.call("wakeup/person/remove",{person:t.id})&&(e.chosen=null,e.setUi("removePerson",!1),e.toast(`Removed ${t.name}`))}}
                >
                  Remove ${t.name} and their alarms
                </button>
                <button class="btn ghost" @click=${()=>e.setUi("removePerson",!1)}>Keep</button>`:r`<button class="btn ghost danger-text" @click=${()=>e.setUi("removePerson",!0)}>
                ${g("trash")} Remove ${t.name} from Wake-up
              </button>`}
        </div>`:f}
  `}function eo(e){let t=e.snapshot?.hub.see_everyone??[],n=e.users,s=o=>n?.find(l=>l.id===o)?.name??"Unknown user",i=o=>{e.call("wakeup/hub/update",{changes:{see_everyone:o}})},a=(n??[]).filter(o=>!t.includes(o.id)).map(o=>({value:o.id,name:o.name,detail:"Home Assistant user"}));return r`<div class="f su-see">
    <span class="pn">These users see everyone</span>
    <span class="s">For shared screens such as a bedside tablet: they see every person and can stop or snooze any alarm; they still change
      only their own.</span>
    ${t.length?r`<div class="chips" role="list" aria-label="Users who see everyone">
          ${t.map(o=>r`<span class="rep on" role="listitem">${s(o)}
              <button class="x" aria-label="Remove ${s(o)}" @click=${()=>i(t.filter(l=>l!==o))}>${g("close")}</button></span>`)}
        </div>`:f}
    ${n?a.length?r`<wk-entity-picker label="Add a user" placeholder="Search users" .items=${a} .value=${""}
            @picked=${o=>i([...t,o.detail.value])}></wk-entity-picker>`:r`<span class="s">Every user is in the list.</span>`:r`<span class="s">Loading the users…</span>`}
  </div>`}function Zs(e){let t=e.snapshot;if(!t)return r``;let n=e.admin,s=e.ui.scope??(t.appearance.me||!n?"me":"home"),i=e.pending.appearance??(s==="me"?t.appearance.me??t.appearance.home:t.appearance.home),a=(c,d)=>{let h={accent:c,mode:d};(s==="me"||!t.appearance.me)&&(e.pending={...e.pending,appearance:h}),e.call("wakeup/appearance/set",{scope:s,accent:c,mode:d})},o=Pe.test(i.accent)&&!Ge.some(c=>c.accent===i.accent),l=Pe.test(i.accent)?i.accent:En;return r`<div class="card flat form">
      <div class="f">
        <span class="lbl">Colour</span>
        <div class="sws" role="radiogroup" aria-label="Colour">
          ${Ge.map(c=>r`<button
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
            @change=${c=>{let d=c.target.value.trim(),h=d.startsWith("#")?d:`#${d}`;Pe.test(h)?a(h.toLowerCase(),i.mode):e.toast("Use a colour like #03A9F4")}}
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
        ${S([{value:"home",label:"Everyone (home default)",disabled:!n},{value:"me",label:"Only me"}],s,c=>e.setUi("scope",c),"Use it for")}
        <div class="s">The home default is set by an admin; anyone can pick their own.</div>
        ${t.appearance.me&&s==="me"?r`<button
              class="lnk"
              data-action="clear-look"
              @click=${()=>{e.pending={...e.pending,appearance:t.appearance.home},e.setUi("scope",null),e.call("wakeup/appearance/set",{scope:"me",clear:!0})}}
            >
              Use the home's colours
            </button>`:f}
      </div>
      <div class="f">
        <span class="lbl">Mode</span>
        ${S([{value:"auto",label:"Auto"},{value:"light",label:"Light"},{value:"dark",label:"Dark"}],i.mode,c=>a(i.accent,c),"Mode")}
        <div class="s">Auto follows the device, like Home Assistant: light by day, dark when the phone or screen is dark.</div>
      </div>
    </div>
    ${w("Preview")}
    <div class="card">
      <div class="row al">
        <span class="rl"><span class="t num sm">06:00</span><span class="s">Work · Sun to Thu</span></span>
        ${M(!0,"Preview switch",()=>{})}
      </div>
    </div>`}function Qs(e){let t=e.person,n=(e.targets?.people??[]).filter(i=>!i.added),s=e.ui.addPerson===!0;return r`
    <div class="plist" role="listbox" aria-label="People">
      ${e.people.map(i=>{let a=i.id===t?.id,o=i.next?`Next: ${i.next.name} ${T(i.next.time,e.zone)}`:"Next: No alarm set";return r`<button
          class="prow2 ${a?"sel":""}"
          role="option"
          aria-selected=${a?"true":"false"}
          @click=${()=>e.pick(i.id)}
        >
          ${X(i.name,i.picture,!0)}
          <span class="rl"><span class="pn">${i.name}</span><span class="s">${o}</span></span>
          ${a?r`<span class="dot" aria-hidden="true"></span>`:f}
        </button>`})}
    </div>
    ${e.admin?r`<button
            class="prow2 add"
            aria-expanded=${s?"true":"false"}
            @click=${()=>e.setUi("addPerson",!s)}
          >
            <span class="av big ghost">${g("plus")}</span>
            <span class="rl"><span class="pn">Add a person</span><span class="s">Admins only</span></span>
          </button>
          ${s?n.length?r`<div class="chips pad-l">
                  ${n.map(i=>r`<button
                        class="rep"
                        @click=${async()=>{let a=await e.call("wakeup/person/add",{entity:i.entity});a&&typeof a.person=="string"&&(e.targets=null,e.pick(a.person))}}
                      >
                        ${i.name}
                      </button>`)}
                </div>`:r`<div class="hint">Every person of Home Assistant has alarms already.</div>`:f}`:f}
    <div class="hint">Opened from a ringing phone or the bedside screen, the view picks the person who rings.</div>
  `}function ei(e){let t=e.person;if(!t)return r``;let n=[...t.trash].reverse();return r`<div class="card flat">
      ${n.map(s=>{let i=s.config,a=i.when,o=a?.kind==="trigger"?Me(a.offset,k(e,a.trigger)?.name??"a trigger"):s.time,l=Je({repeat:s.repeat,days:Ze(i.days??[])},e.now,e.zone);return r`<div class="row">
            <span class="rl">
              <span class="t num sm ${a?.kind==="trigger"?"ev":""}">${o}</span>
              <span class="s">${i.name||"Alarm"} · ${l}</span>
            </span>
            <button
              class="btn ghost"
              @click=${async()=>{await e.call("wakeup/alarm/restore",{person:t.id,alarm:i.id})&&(e.sheet=t.trash.length>1?"restore":null,e.toast(`Restored ${i.name||o}`))}}
            >
              ${g("restore")} Restore
            </button>
          </div>`})}
    </div>
    ${n.length?f:r`<div class="hint">No deleted alarms.</div>`}`}var ce=[{tab:"alarms",label:"Alarms"},{tab:"devices",label:"Devices"},{tab:"triggers",label:"Triggers"},{tab:"actions",label:"Actions"},{tab:"settings",label:"Settings"}],to=8e3,no=5e3,so=3e4,io=600,ao=560,oo=380,de=class extends F{constructor(){super(...arguments);this.narrow=!1;this.isPanel=!1;this.config=null;this.snapshot=null;this.error=null;this.tab="alarms";this.chosen=null;this.sheet=null;this.draft=null;this.snack=null;this.layout="phone";this.now=Date.now();this.pending={};this.targets=null;this.sounds=null;this.ui={};this.condDraft=null;this.trigDraft=null;this.actDraft=null;this.placeDraft=null;this.entDraft=null;this.setDraft=null;this.flow=null;this.flowClosed=!1;this.users=null;this.onReady=()=>{this.unsubscribe||this.subscribe()};this.onWindowResize=()=>this.measure();this.onVisibility=()=>this.schedule();this.onLocation=()=>this.requestUpdate();this.audio=null;this.states=()=>this.hass}connectedCallback(){super.connectedCallback(),this.resize=new ResizeObserver(()=>this.measure()),this.resize.observe(this),window.addEventListener("resize",this.onWindowResize),window.addEventListener("location-changed",this.onLocation),window.addEventListener("popstate",this.onLocation),document.addEventListener("visibilitychange",this.onVisibility),this.subscribe(),this.schedule()}tabFromUrl(){let n=new URLSearchParams(window.location.search).get("tab");n&&(n==="sounds"||ce.some(s=>s.tab===n))&&this.openTab(n)}disconnectedCallback(){super.disconnectedCallback(),this.resize?.disconnect(),window.removeEventListener("resize",this.onWindowResize),window.removeEventListener("location-changed",this.onLocation),window.removeEventListener("popstate",this.onLocation),document.removeEventListener("visibilitychange",this.onVisibility),window.clearTimeout(this.timer),window.clearTimeout(this.snackTimer),this.unsubscribeAll(),this.stopAudio()}willUpdate(n){n.has("hass")&&this.hass&&this.hass.connection!==this.connection&&this.subscribe(),this.applyLook()}measure(){let n=this.getBoundingClientRect().width||window.innerWidth,s=window.innerHeight,i=n<io?"phone":s<ao?"bedside":"wide";i!==this.layout&&(this.layout=i),this.setAttribute("layout",i),this.toggleAttribute("tight",n<oo)}schedule(){if(window.clearTimeout(this.timer),!this.isConnected||document.visibilityState==="hidden")return;this.now=Date.now();let n=6e4-this.now%6e4+50;this.timer=window.setTimeout(()=>this.schedule(),Math.min(so,n))}subscribe(){if(!this.hass||!this.isConnected)return;let n=this.hass.connection;if(n===this.connection&&this.unsubscribe)return;this.unsubscribeAll(),this.connection=n,n.addEventListener("ready",this.onReady);let s=n.subscribeMessage(i=>this.onSnapshot(i),{type:"wakeup/subscribe"},{resubscribe:!0});this.unsubscribe=s,s.catch(i=>{this.unsubscribe===s&&(this.unsubscribe=void 0),this.error=`Wake-up is not available: ${le(i)}`})}unsubscribeAll(){let n=this.unsubscribe;this.unsubscribe=void 0,this.connection?.removeEventListener("ready",this.onReady),this.connection=void 0,n?.then(s=>s()).catch(()=>{})}onSnapshot(n){if(this.error=null,!n.loaded&&this.snapshot)return;let s=!this.snapshot;this.snapshot=n,this.pending={},s&&this.tabFromUrl(),!this.flow&&!this.flowClosed&&qs(this)&&Oe(this)}async call(n,s){if(!this.hass)return null;try{return await this.hass.callWS({type:n,...s})??{}}catch(i){return this.pending={},this.toast(le(i)),null}}async setSettings(n,s,i){let a=this.person;a&&(s&&(this.pending={...this.pending,[s]:i}),await this.call("wakeup/person/update",{person:a.id,changes:n}))}val(n,s){return n in this.pending?this.pending[n]:s}setUi(n,s){this.ui={...this.ui,[n]:s}}async loadTargets(n=!1){if(!this.snapshot)return null;if(this.targets&&!n)return this.targets;let s=await this.call("wakeup/targets",{});return s&&(this.targets=s),this.targets}async loadUsers(){if(!(!this.admin||!this.hass))try{let n=await this.hass.callWS({type:"config/auth/list"});this.users=n.filter(s=>!s.system_generated&&s.is_active).map(s=>({id:s.id,name:s.name||s.id}))}catch(n){this.toast(`Cannot read the users: ${le(n)}`)}}async loadSounds(){let n=await this.call("wakeup/sounds/list",{});n&&(this.sounds=n)}toast(n,s,i=no){window.clearTimeout(this.snackTimer),this.snack={text:n,action:s},this.snackTimer=window.setTimeout(()=>this.snack=null,i)}undo(n,s){this.toast(n,{label:"Undo",run:s},to)}play(n,s){if(this.ui.playing===n){this.stopAudio();return}this.stopAudio();let i=new Audio(s);i.addEventListener("ended",()=>this.stopAudio()),i.play().catch(a=>{this.stopAudio(),this.toast(`Cannot play ${n}: ${le(a)}`)}),this.audio=i,this.setUi("playing",n)}stopAudio(){this.audio&&(this.audio.pause(),this.audio=null),this.ui.playing&&this.setUi("playing",null)}get people(){return this.snapshot?.people??[]}get person(){let n=this.people;if(!n.length)return;let s=new URLSearchParams(window.location.search).get("person");for(let i of[this.chosen,s,this.config?.person??null,this.snapshot?.me.person??null]){let a=i?n.find(o=>o.id===i):void 0;if(a)return a}return n[0]}get ringing(){let n=a=>!!a&&a.state!=="idle"&&!!a.ring;if(!this.isPanel&&!this.config?.person)return this.people.find(a=>n(a)&&a.state==="ringing")??this.people.find(a=>n(a));let i=this.person;return n(i)?i:void 0}get zone(){return this.snapshot?.hub.time_zone??Intl.DateTimeFormat().resolvedOptions().timeZone}get admin(){return!!this.snapshot?.admin}mayChange(n=this.person){return!!n&&(this.admin||this.snapshot?.me.person===n.id)}get appearance(){let n=this.snapshot?.appearance;return n?.me??n?.home??{accent:"theme",mode:"auto"}}applyLook(){let n=this.pending.appearance??this.appearance,s=n.mode==="auto"?!!this.hass?.themes?.darkMode:n.mode==="dark";this.setAttribute("scheme",s?"dark":"light"),this.toggleAttribute("fixed",n.mode!=="auto");let i=Cn(n);for(let a of["--wk-chosen-accent","--wk-chosen-accent-text","--wk-chosen-snooze-text"])this.style.removeProperty(a);for(let a of i.split(";")){let[o,...l]=a.split(":");o.trim()&&l.length&&this.style.setProperty(o.trim(),l.join(":").trim())}}pick(n){this.chosen=n,this.closeSheet(),this.draft=null,this.ui={}}openTab(n){let s=n==="sounds";this.tab=s?"devices":n,this.ui={},this.tab==="settings"&&this.loadUsers(),this.tab==="devices"&&(this.loadSounds(),this.admin&&this.loadTargets()),s&&this.updateComplete.then(()=>this.renderRoot.querySelector("#wk-sounds")?.scrollIntoView({block:"start"}))}openEditor(n){let s=this.person;if(!s)return;let i=Cs(this,s,n);i&&(this.draft=i),this.admin&&this.loadTargets()}closeSheet(){let n=this.sheet==="condition"?this.condDraft?.where:void 0;if(n==="entry"&&this.entDraft){this.condDraft=null,this.sheet="alarm-action";return}if(n==="set"&&this.setDraft){this.condDraft=null,this.sheet="set",lt(this);return}this.sheet=null,this.entDraft=null,this.setDraft=null,this.condDraft=null,this.trigDraft=null,this.actDraft=null,this.placeDraft=null,this.ui={...this.ui,addKind:null}}async testRing(n){let s=this.person;if(!s)return;let i={person:s.id};n&&(i.device=n),await this.call("wakeup/ring/test",i)&&this.toast("Test ring sent")}render(){let n=this.snapshot,s=this.config?.mode==="ringing";if(!n)return s&&!this.error?f:r`<div class="app"><div class="empty">${this.error??"Loading Wake-up\u2026"}</div></div>`;let i=this.ringing;if(i)return r`${Ds(this,i)}${this.renderSnack()}`;if(s)return f;if(this.flow)return r`${Xs(this)}${this.renderSheet()}${this.renderSnack()}`;let a=this.person;return a?this.draft?r`${Es(this,a,this.draft)}${this.renderSheet()}${this.renderSnack()}`:this.layout==="bedside"?r`${Yn(this,a)}${this.renderSheet()}${this.renderSnack()}`:r`<div class="app">
        ${this.renderAppBar()} ${this.renderTabs()}
        <main class="content" role="tabpanel" aria-label=${ce.find(o=>o.tab===this.tab)?.label??""}>
          ${this.renderTab(a)}
        </main>
      </div>
      ${this.renderSheet()} ${this.renderSnack()}`:r`<div class="app">
          ${this.renderAppBar()}
          <div class="empty">
            ${this.admin?"No person has alarms yet.":"You have no alarms yet."}
            <button class="btn" data-action="run-setup" @click=${()=>Oe(this)}>
              ${g("alarm")} ${this.admin?"Set up Wake-up":"Set up my alarms"}
            </button>
            ${this.admin?r`<button class="btn ghost" @click=${()=>this.openPicker()}>${g("plus")} Add a person</button>`:f}
          </div>
        </div>
        ${this.renderSheet()} ${this.renderSnack()}`}renderTab(n){switch(this.tab){case"triggers":return Is(this,n);case"actions":return Bs(this,n);case"devices":return Ss(this,n);case"settings":return Js(this,n);default:return st(this,n)}}openPicker(){this.sheet="picker",this.admin&&this.loadTargets(!0)}renderAppBar(){let n=this.person;return r`<header class="appbar">
      ${this.isPanel&&this.narrow?r`<ha-menu-button .hass=${this.hass} .narrow=${this.narrow}></ha-menu-button>`:f}
      <h1 class="appttl">Wake-up</h1>
      ${n||this.admin?r`<button
            class="chip-sel"
            data-action="picker"
            aria-haspopup="dialog"
            aria-label="Whose alarms: ${n?.name??"nobody"}"
            @click=${()=>this.openPicker()}
          >
            ${n?X(n.name,n.picture):f}
            <span>${n?.name??"People"}</span>${g("down")}
          </button>`:f}
    </header>`}renderTabs(){return r`<nav class="tabs" role="tablist" aria-label="Wake-up" @keydown=${s=>{let i=ce.findIndex(o=>o.tab===this.tab),a=s.key==="ArrowRight"?1:s.key==="ArrowLeft"?-1:0;a&&(s.preventDefault(),this.openTab(ce[(i+a+ce.length)%ce.length].tab),this.updateComplete.then(()=>this.renderRoot.querySelector(".tab[aria-selected='true']")?.focus({preventScroll:!0})))}}>
      ${ce.map(s=>r`<button
            role="tab"
            class="tab ${s.tab===this.tab?"act":""}"
            data-tab=${s.tab}
            aria-selected=${s.tab===this.tab?"true":"false"}
            tabindex=${s.tab===this.tab?0:-1}
            @click=${()=>this.openTab(s.tab)}
          >
            ${s.label}
          </button>`)}
    </nav>`}renderSheet(){let n=this.sheet;if(!n)return f;let s=()=>this.closeSheet(),i={picker:()=>({title:"Whose alarms?",body:Qs(this)}),restore:()=>({title:"Restore an alarm",body:ei(this)}),"add-device":()=>({title:"Add a device",body:Ts(this)}),condition:()=>({title:this.condDraft?.index===null?"Add condition":"Change condition",body:is(this),form:!0}),trigger:()=>({title:this.trigDraft?.index===null?"Add trigger":"Change trigger",body:Hs(this),form:!0}),action:()=>({title:this.actDraft?.index===null?"Add action":"Change action",body:Vs(this),form:!0}),"pick-action":()=>({title:"Add an action to this alarm",body:Ks(this)}),"alarm-action":()=>({title:"An action in this alarm",body:ms(this),form:!0}),"copy-actions":()=>({title:"Copy actions from another alarm",body:gs(this)}),set:()=>({title:"Condition set",body:us(this),form:!0}),"sounds-help":()=>({title:"About sounds",body:bs(this)}),place:()=>({title:"Place",body:Ls(this),form:!0}),look:()=>({title:"Look of the view",body:Zs(this)})},{title:a,body:o,form:l}=i[n]();return r`<div class="scrim" @click=${s}></div>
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
                <button class="ib" aria-label="Close" @click=${s}>${g("close")}</button>
              </div>
              ${o}`}
      </div>`}renderSnack(){let n=this.snack;return n?r`<div class="snack" role="status" aria-live="polite">
      <span>${n.text}</span>
      ${n.action?r`<button
            class="lnk"
            @click=${()=>{let s=n.action;this.snack=null,s?.run()}}
          >
            ${n.action.label}
          </button>`:f}
    </div>`:f}updated(n){n.has("sheet")&&this.sheet&&this.renderRoot.querySelector(".sheet")?.focus({preventScroll:!0})}setConfig(n){if(!n||typeof n!="object")throw new Error("Invalid configuration");if(n.mode&&n.mode!=="full"&&n.mode!=="ringing")throw new Error('mode must be "full" or "ringing"');this.config={...n}}getCardSize(){return this.config?.mode==="ringing"?1:10}getGridOptions(){return{columns:"full",rows:"auto",min_columns:6}}static getStubConfig(){return{type:"custom:wakeup-card"}}};de.styles=[Tn,Sn],de.properties={hass:{attribute:!1,hasChanged:(n,s)=>!s||n?.connection!==s.connection||n?.themes?.darkMode!==s.themes?.darkMode||n?.user?.id!==s.user?.id},narrow:{type:Boolean},panel:{attribute:!1},snapshot:{state:!0},error:{state:!0},tab:{state:!0},chosen:{state:!0},sheet:{state:!0},draft:{state:!0},snack:{state:!0},layout:{state:!0},now:{state:!0},pending:{state:!0},targets:{state:!0},sounds:{state:!0},ui:{state:!0},condDraft:{state:!0},trigDraft:{state:!0},actDraft:{state:!0},placeDraft:{state:!0},entDraft:{state:!0},setDraft:{state:!0},config:{state:!0},flow:{state:!0},users:{state:!0}};function le(e){if(e&&typeof e=="object"){let t=e;if(typeof t.message=="string"&&t.message)return t.message;if(typeof t.code=="string")return t.code}return String(e)}var rn=class extends de{},ln=class extends de{constructor(){super(...arguments);this.isPanel=!0}connectedCallback(){this.setAttribute("panel",""),super.connectedCallback()}};customElements.get("wakeup-card")||customElements.define("wakeup-card",rn);customElements.get("wakeup-panel")||customElements.define("wakeup-panel",ln);window.customCards=window.customCards??[];window.customCards.some(e=>e.type==="wakeup-card")||window.customCards.push({type:"wakeup-card",name:"Wake-up",description:"Wake-up alarms: clock and prayer alarms, devices, sounds and wake lights per person.",preview:!1,documentationURL:"https://github.com/The-HBA/ha-wakeup"});export{rn as WakeupCard,ln as WakeupPanel};
