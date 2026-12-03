var Ze=globalThis,Qe=Ze.ShadowRoot&&(Ze.ShadyCSS===void 0||Ze.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,Et=Symbol(),Xn=new WeakMap,Pe=class{constructor(t,n,s){if(this._$cssResult$=!0,s!==Et)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=t,this.t=n}get styleSheet(){let t=this.o,n=this.t;if(Qe&&t===void 0){let s=n!==void 0&&n.length===1;s&&(t=Xn.get(n)),t===void 0&&((this.o=t=new CSSStyleSheet).replaceSync(this.cssText),s&&Xn.set(n,t))}return t}toString(){return this.cssText}},Z=e=>new Pe(typeof e=="string"?e:e+"",void 0,Et),oe=(e,...t)=>{let n=e.length===1?e[0]:t.reduce((s,i,a)=>s+(o=>{if(o._$cssResult$===!0)return o.cssText;if(typeof o=="number")return o;throw Error("Value passed to 'css' function must be a 'css' function result: "+o+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(i)+e[a+1],e[0]);return new Pe(n,e,Et)},Jn=(e,t)=>{if(Qe)e.adoptedStyleSheets=t.map(n=>n instanceof CSSStyleSheet?n:n.styleSheet);else for(let n of t){let s=document.createElement("style"),i=Ze.litNonce;i!==void 0&&s.setAttribute("nonce",i),s.textContent=n.cssText,e.appendChild(s)}},Dt=Qe?e=>e:e=>e instanceof CSSStyleSheet?(t=>{let n="";for(let s of t.cssRules)n+=s.cssText;return Z(n)})(e):e;var{is:xa,defineProperty:Aa,getOwnPropertyDescriptor:_a,getOwnPropertyNames:Sa,getOwnPropertySymbols:Ta,getPrototypeOf:Ca}=Object,et=globalThis,Zn=et.trustedTypes,Pa=Zn?Zn.emptyScript:"",Ea=et.reactiveElementPolyfillSupport,Ee=(e,t)=>e,Wt={toAttribute(e,t){switch(t){case Boolean:e=e?Pa:null;break;case Object:case Array:e=e==null?e:JSON.stringify(e)}return e},fromAttribute(e,t){let n=e;switch(t){case Boolean:n=e!==null;break;case Number:n=e===null?null:Number(e);break;case Object:case Array:try{n=JSON.parse(e)}catch{n=null}}return n}},es=(e,t)=>!xa(e,t),Qn={attribute:!0,type:String,converter:Wt,reflect:!1,useDefault:!1,hasChanged:es};Symbol.metadata??=Symbol("metadata"),et.litPropertyMetadata??=new WeakMap;var Y=class extends HTMLElement{static addInitializer(t){this._$Ei(),(this.l??=[]).push(t)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(t,n=Qn){if(n.state&&(n.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(t)&&((n=Object.create(n)).wrapped=!0),this.elementProperties.set(t,n),!n.noAccessor){let s=Symbol(),i=this.getPropertyDescriptor(t,s,n);i!==void 0&&Aa(this.prototype,t,i)}}static getPropertyDescriptor(t,n,s){let{get:i,set:a}=_a(this.prototype,t)??{get(){return this[n]},set(o){this[n]=o}};return{get:i,set(o){let l=i?.call(this);a?.call(this,o),this.requestUpdate(t,l,s)},configurable:!0,enumerable:!0}}static getPropertyOptions(t){return this.elementProperties.get(t)??Qn}static _$Ei(){if(this.hasOwnProperty(Ee("elementProperties")))return;let t=Ca(this);t.finalize(),t.l!==void 0&&(this.l=[...t.l]),this.elementProperties=new Map(t.elementProperties)}static finalize(){if(this.hasOwnProperty(Ee("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(Ee("properties"))){let n=this.properties,s=[...Sa(n),...Ta(n)];for(let i of s)this.createProperty(i,n[i])}let t=this[Symbol.metadata];if(t!==null){let n=litPropertyMetadata.get(t);if(n!==void 0)for(let[s,i]of n)this.elementProperties.set(s,i)}this._$Eh=new Map;for(let[n,s]of this.elementProperties){let i=this._$Eu(n,s);i!==void 0&&this._$Eh.set(i,n)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(t){let n=[];if(Array.isArray(t)){let s=new Set(t.flat(1/0).reverse());for(let i of s)n.unshift(Dt(i))}else t!==void 0&&n.push(Dt(t));return n}static _$Eu(t,n){let s=n.attribute;return s===!1?void 0:typeof s=="string"?s:typeof t=="string"?t.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(t=>this.enableUpdating=t),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(t=>t(this))}addController(t){(this._$EO??=new Set).add(t),this.renderRoot!==void 0&&this.isConnected&&t.hostConnected?.()}removeController(t){this._$EO?.delete(t)}_$E_(){let t=new Map,n=this.constructor.elementProperties;for(let s of n.keys())this.hasOwnProperty(s)&&(t.set(s,this[s]),delete this[s]);t.size>0&&(this._$Ep=t)}createRenderRoot(){let t=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return Jn(t,this.constructor.elementStyles),t}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(t=>t.hostConnected?.())}enableUpdating(t){}disconnectedCallback(){this._$EO?.forEach(t=>t.hostDisconnected?.())}attributeChangedCallback(t,n,s){this._$AK(t,s)}_$ET(t,n){let s=this.constructor.elementProperties.get(t),i=this.constructor._$Eu(t,s);if(i!==void 0&&s.reflect===!0){let a=(s.converter?.toAttribute!==void 0?s.converter:Wt).toAttribute(n,s.type);this._$Em=t,a==null?this.removeAttribute(i):this.setAttribute(i,a),this._$Em=null}}_$AK(t,n){let s=this.constructor,i=s._$Eh.get(t);if(i!==void 0&&this._$Em!==i){let a=s.getPropertyOptions(i),o=typeof a.converter=="function"?{fromAttribute:a.converter}:a.converter?.fromAttribute!==void 0?a.converter:Wt;this._$Em=i;let l=o.fromAttribute(n,a.type);this[i]=l??this._$Ej?.get(i)??l,this._$Em=null}}requestUpdate(t,n,s,i=!1,a){if(t!==void 0){let o=this.constructor;if(i===!1&&(a=this[t]),s??=o.getPropertyOptions(t),!((s.hasChanged??es)(a,n)||s.useDefault&&s.reflect&&a===this._$Ej?.get(t)&&!this.hasAttribute(o._$Eu(t,s))))return;this.C(t,n,s)}this.isUpdatePending===!1&&(this._$ES=this._$EP())}C(t,n,{useDefault:s,reflect:i,wrapped:a},o){s&&!(this._$Ej??=new Map).has(t)&&(this._$Ej.set(t,o??n??this[t]),a!==!0||o!==void 0)||(this._$AL.has(t)||(this.hasUpdated||s||(n=void 0),this._$AL.set(t,n)),i===!0&&this._$Em!==t&&(this._$Eq??=new Set).add(t))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(n){Promise.reject(n)}let t=this.scheduleUpdate();return t!=null&&await t,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(let[i,a]of this._$Ep)this[i]=a;this._$Ep=void 0}let s=this.constructor.elementProperties;if(s.size>0)for(let[i,a]of s){let{wrapped:o}=a,l=this[i];o!==!0||this._$AL.has(i)||l===void 0||this.C(i,void 0,a,l)}}let t=!1,n=this._$AL;try{t=this.shouldUpdate(n),t?(this.willUpdate(n),this._$EO?.forEach(s=>s.hostUpdate?.()),this.update(n)):this._$EM()}catch(s){throw t=!1,this._$EM(),s}t&&this._$AE(n)}willUpdate(t){}_$AE(t){this._$EO?.forEach(n=>n.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(t)),this.updated(t)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(t){return!0}update(t){this._$Eq&&=this._$Eq.forEach(n=>this._$ET(n,this[n])),this._$EM()}updated(t){}firstUpdated(t){}};Y.elementStyles=[],Y.shadowRootOptions={mode:"open"},Y[Ee("elementProperties")]=new Map,Y[Ee("finalized")]=new Map,Ea?.({ReactiveElement:Y}),(et.reactiveElementVersions??=[]).push("2.1.2");var Ot=globalThis,ts=e=>e,tt=Ot.trustedTypes,ns=tt?tt.createPolicy("lit-html",{createHTML:e=>e}):void 0,ls="$lit$",Q=`lit$${Math.random().toFixed(9).slice(2)}$`,cs="?"+Q,Da=`<${cs}>`,ce=document,We=()=>ce.createComment(""),Re=e=>e===null||typeof e!="object"&&typeof e!="function",Ut=Array.isArray,Wa=e=>Ut(e)||typeof e?.[Symbol.iterator]=="function",Rt=`[ 	
\f\r]`,De=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,ss=/-->/g,is=/>/g,re=RegExp(`>|${Rt}(?:([^\\s"'>=/]+)(${Rt}*=${Rt}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`,"g"),as=/'/g,os=/"/g,ds=/^(?:script|style|textarea|title)$/i,Ht=e=>(t,...n)=>({_$litType$:e,strings:t,values:n}),r=Ht(1),b=Ht(2),gl=Ht(3),de=Symbol.for("lit-noChange"),f=Symbol.for("lit-nothing"),rs=new WeakMap,le=ce.createTreeWalker(ce,129);function us(e,t){if(!Ut(e)||!e.hasOwnProperty("raw"))throw Error("invalid template strings array");return ns!==void 0?ns.createHTML(t):t}var Ra=(e,t)=>{let n=e.length-1,s=[],i,a=t===2?"<svg>":t===3?"<math>":"",o=De;for(let l=0;l<n;l++){let c=e[l],d,h,u=-1,m=0;for(;m<c.length&&(o.lastIndex=m,h=o.exec(c),h!==null);)m=o.lastIndex,o===De?h[1]==="!--"?o=ss:h[1]!==void 0?o=is:h[2]!==void 0?(ds.test(h[2])&&(i=RegExp("</"+h[2],"g")),o=re):h[3]!==void 0&&(o=re):o===re?h[0]===">"?(o=i??De,u=-1):h[1]===void 0?u=-2:(u=o.lastIndex-h[2].length,d=h[1],o=h[3]===void 0?re:h[3]==='"'?os:as):o===os||o===as?o=re:o===ss||o===is?o=De:(o=re,i=void 0);let g=o===re&&e[l+1].startsWith("/>")?" ":"";a+=o===De?c+Da:u>=0?(s.push(d),c.slice(0,u)+ls+c.slice(u)+Q+g):c+Q+(u===-2?l:g)}return[us(e,a+(e[n]||"<?>")+(t===2?"</svg>":t===3?"</math>":"")),s]},Ne=class e{constructor({strings:t,_$litType$:n},s){let i;this.parts=[];let a=0,o=0,l=t.length-1,c=this.parts,[d,h]=Ra(t,n);if(this.el=e.createElement(d,s),le.currentNode=this.el.content,n===2||n===3){let u=this.el.content.firstChild;u.replaceWith(...u.childNodes)}for(;(i=le.nextNode())!==null&&c.length<l;){if(i.nodeType===1){if(i.hasAttributes())for(let u of i.getAttributeNames())if(u.endsWith(ls)){let m=h[o++],g=i.getAttribute(u).split(Q),v=/([.?@])?(.*)/.exec(m);c.push({type:1,index:a,name:v[2],strings:g,ctor:v[1]==="."?Mt:v[1]==="?"?zt:v[1]==="@"?It:ke}),i.removeAttribute(u)}else u.startsWith(Q)&&(c.push({type:6,index:a}),i.removeAttribute(u));if(ds.test(i.tagName)){let u=i.textContent.split(Q),m=u.length-1;if(m>0){i.textContent=tt?tt.emptyScript:"";for(let g=0;g<m;g++)i.append(u[g],We()),le.nextNode(),c.push({type:2,index:++a});i.append(u[m],We())}}}else if(i.nodeType===8)if(i.data===cs)c.push({type:2,index:a});else{let u=-1;for(;(u=i.data.indexOf(Q,u+1))!==-1;)c.push({type:7,index:a}),u+=Q.length-1}a++}}static createElement(t,n){let s=ce.createElement("template");return s.innerHTML=t,s}};function we(e,t,n=e,s){if(t===de)return t;let i=s!==void 0?n._$Co?.[s]:n._$Cl,a=Re(t)?void 0:t._$litDirective$;return i?.constructor!==a&&(i?._$AO?.(!1),a===void 0?i=void 0:(i=new a(e),i._$AT(e,n,s)),s!==void 0?(n._$Co??=[])[s]=i:n._$Cl=i),i!==void 0&&(t=we(e,i._$AS(e,t.values),i,s)),t}var Nt=class{constructor(t,n){this._$AV=[],this._$AN=void 0,this._$AD=t,this._$AM=n}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(t){let{el:{content:n},parts:s}=this._$AD,i=(t?.creationScope??ce).importNode(n,!0);le.currentNode=i;let a=le.nextNode(),o=0,l=0,c=s[0];for(;c!==void 0;){if(o===c.index){let d;c.type===2?d=new Me(a,a.nextSibling,this,t):c.type===1?d=new c.ctor(a,c.name,c.strings,this,t):c.type===6&&(d=new Lt(a,this,t)),this._$AV.push(d),c=s[++l]}o!==c?.index&&(a=le.nextNode(),o++)}return le.currentNode=ce,i}p(t){let n=0;for(let s of this._$AV)s!==void 0&&(s.strings!==void 0?(s._$AI(t,s,n),n+=s.strings.length-2):s._$AI(t[n])),n++}},Me=class e{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(t,n,s,i){this.type=2,this._$AH=f,this._$AN=void 0,this._$AA=t,this._$AB=n,this._$AM=s,this.options=i,this._$Cv=i?.isConnected??!0}get parentNode(){let t=this._$AA.parentNode,n=this._$AM;return n!==void 0&&t?.nodeType===11&&(t=n.parentNode),t}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(t,n=this){t=we(this,t,n),Re(t)?t===f||t==null||t===""?(this._$AH!==f&&this._$AR(),this._$AH=f):t!==this._$AH&&t!==de&&this._(t):t._$litType$!==void 0?this.$(t):t.nodeType!==void 0?this.T(t):Wa(t)?this.k(t):this._(t)}O(t){return this._$AA.parentNode.insertBefore(t,this._$AB)}T(t){this._$AH!==t&&(this._$AR(),this._$AH=this.O(t))}_(t){this._$AH!==f&&Re(this._$AH)?this._$AA.nextSibling.data=t:this.T(ce.createTextNode(t)),this._$AH=t}$(t){let{values:n,_$litType$:s}=t,i=typeof s=="number"?this._$AC(t):(s.el===void 0&&(s.el=Ne.createElement(us(s.h,s.h[0]),this.options)),s);if(this._$AH?._$AD===i)this._$AH.p(n);else{let a=new Nt(i,this),o=a.u(this.options);a.p(n),this.T(o),this._$AH=a}}_$AC(t){let n=rs.get(t.strings);return n===void 0&&rs.set(t.strings,n=new Ne(t)),n}k(t){Ut(this._$AH)||(this._$AH=[],this._$AR());let n=this._$AH,s,i=0;for(let a of t)i===n.length?n.push(s=new e(this.O(We()),this.O(We()),this,this.options)):s=n[i],s._$AI(a),i++;i<n.length&&(this._$AR(s&&s._$AB.nextSibling,i),n.length=i)}_$AR(t=this._$AA.nextSibling,n){for(this._$AP?.(!1,!0,n);t!==this._$AB;){let s=ts(t).nextSibling;ts(t).remove(),t=s}}setConnected(t){this._$AM===void 0&&(this._$Cv=t,this._$AP?.(t))}},ke=class{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(t,n,s,i,a){this.type=1,this._$AH=f,this._$AN=void 0,this.element=t,this.name=n,this._$AM=i,this.options=a,s.length>2||s[0]!==""||s[1]!==""?(this._$AH=Array(s.length-1).fill(new String),this.strings=s):this._$AH=f}_$AI(t,n=this,s,i){let a=this.strings,o=!1;if(a===void 0)t=we(this,t,n,0),o=!Re(t)||t!==this._$AH&&t!==de,o&&(this._$AH=t);else{let l=t,c,d;for(t=a[0],c=0;c<a.length-1;c++)d=we(this,l[s+c],n,c),d===de&&(d=this._$AH[c]),o||=!Re(d)||d!==this._$AH[c],d===f?t=f:t!==f&&(t+=(d??"")+a[c+1]),this._$AH[c]=d}o&&!i&&this.j(t)}j(t){t===f?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,t??"")}},Mt=class extends ke{constructor(){super(...arguments),this.type=3}j(t){this.element[this.name]=t===f?void 0:t}},zt=class extends ke{constructor(){super(...arguments),this.type=4}j(t){this.element.toggleAttribute(this.name,!!t&&t!==f)}},It=class extends ke{constructor(t,n,s,i,a){super(t,n,s,i,a),this.type=5}_$AI(t,n=this){if((t=we(this,t,n,0)??f)===de)return;let s=this._$AH,i=t===f&&s!==f||t.capture!==s.capture||t.once!==s.once||t.passive!==s.passive,a=t!==f&&(s===f||i);i&&this.element.removeEventListener(this.name,this,s),a&&this.element.addEventListener(this.name,this,t),this._$AH=t}handleEvent(t){typeof this._$AH=="function"?this._$AH.call(this.options?.host??this.element,t):this._$AH.handleEvent(t)}},Lt=class{constructor(t,n,s){this.element=t,this.type=6,this._$AN=void 0,this._$AM=n,this.options=s}get _$AU(){return this._$AM._$AU}_$AI(t){we(this,t)}};var Na=Ot.litHtmlPolyfillSupport;Na?.(Ne,Me),(Ot.litHtmlVersions??=[]).push("3.3.3");var fs=(e,t,n)=>{let s=n?.renderBefore??t,i=s._$litPart$;if(i===void 0){let a=n?.renderBefore??null;s._$litPart$=i=new Me(t.insertBefore(We(),a),a,void 0,n??{})}return i._$AI(e),i};var Ft=globalThis,K=class extends Y{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){let t=super.createRenderRoot();return this.renderOptions.renderBefore??=t.firstChild,t}update(t){let n=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(t),this._$Do=fs(n,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return de}};K._$litElement$=!0,K.finalized=!0,Ft.litElementHydrateSupport?.({LitElement:K});var Ma=Ft.litElementPolyfillSupport;Ma?.({LitElement:K});(Ft.litElementVersions??=[]).push("4.2.2");var hs=oe`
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
  /* P5.S3: the device panel's Notification row and sheet, the editor's volume per device. */
  .nrow {
    display: flex;
    align-items: center;
    gap: var(--wk-s2);
    width: 100%;
    margin-top: var(--wk-s3);
    padding: var(--wk-s3) 0 0;
    border-top: var(--wk-hair) solid var(--wk-divider);
    text-align: left;
    color: var(--wk-text);
  }
  .nrow .rl {
    flex: 1;
    min-width: 0;
  }
  .nrow svg {
    color: var(--wk-text-2);
    flex: none;
  }
  .f0.tw {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--wk-s3);
    margin-top: var(--wk-s2);
  }
  .lbl.m0,
  .s.m0 {
    margin: 0;
  }
  .npv {
    background: var(--wk-surface-2);
    border-radius: var(--wk-radius-s);
    padding: var(--wk-s3);
    font-size: var(--wk-fs-body);
    color: var(--wk-text);
  }
  .npv .nh {
    display: flex;
    align-items: center;
    gap: var(--wk-s2);
    font-size: var(--wk-fs-xs);
    color: var(--wk-text-2);
  }
  .npv .nh b {
    font-weight: 600;
    letter-spacing: var(--wk-caps);
  }
  .npv .nh .s {
    margin-left: auto;
    font-size: var(--wk-fs-xs);
  }
  .npv .ap {
    width: var(--wk-icon);
    height: var(--wk-icon);
    border-radius: var(--wk-s1);
    background: var(--wk-accent);
    color: var(--wk-accent-text);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    font-weight: 600;
  }
  .npv .nt {
    font-weight: 600;
    margin-top: var(--wk-s2);
    overflow-wrap: anywhere;
  }
  .npv .nm {
    margin-top: var(--wk-s1);
    overflow-wrap: anywhere;
  }
  .npv .nb {
    display: flex;
    gap: var(--wk-s2);
    margin-top: var(--wk-s2);
  }
  .npv .nb span {
    flex: 1;
    text-align: center;
    padding: var(--wk-s2);
    border-radius: var(--wk-radius-s);
    background: var(--wk-surface);
    font-weight: 500;
  }
  .vol {
    display: flex;
    flex-direction: column;
    gap: var(--wk-s1);
  }
  .vol .row0 {
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: var(--wk-s1) var(--wk-s2);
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
  .snd > .snd-acts {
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
  .devpick > .s,
  .devpick > .vol {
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
  /* "Any action" (P4.S8): one field of the action's description per block. */
  .anyf {
    display: flex;
    flex-direction: column;
    gap: var(--wk-s1);
  }
  .anyf > .lbl {
    margin-top: var(--wk-s2);
  }
  .anyf .f.row0.tight {
    padding-top: var(--wk-s2);
  }
  .numunit {
    display: inline-flex;
    align-items: center;
    gap: var(--wk-s1);
    flex: none;
  }
  .durrow {
    display: flex;
    flex-wrap: wrap;
    gap: var(--wk-s2);
  }
  .durrow .in.short {
    width: calc(var(--wk-touch) * 1.4);
  }
  .lnk.start {
    align-self: flex-start;
  }
  textarea.in.area {
    min-height: calc(var(--wk-touch) * 2);
    padding: var(--wk-s2) var(--wk-s3);
    font: inherit;
    color: inherit;
    resize: vertical;
  }
  textarea.in:focus {
    outline: none;
    border-color: var(--wk-accent);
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
  /* Light actions (DESIGN.md v0.5, Action form): swatches, the fade's ramp, the custom colour. */
  .dot {
    display: inline-block;
    flex: none;
    width: 14px;
    height: 14px;
    border-radius: 50%;
    border: 1px solid var(--wk-divider);
  }
  .dot.big {
    width: 28px;
    height: 28px;
    border-radius: var(--wk-s2);
  }
  .sw-l {
    display: inline-flex;
    align-items: center;
    gap: var(--wk-s2);
  }
  .ramp {
    position: relative;
    height: 10px;
    border-radius: 5px;
    overflow: hidden;
    margin: var(--wk-s2) 0;
    border: 1px solid var(--wk-divider);
  }
  .ramp i {
    position: absolute;
    inset: 0;
  }
  .hexrow {
    justify-content: flex-start;
    gap: var(--wk-s3);
  }
  .hexrow .pn {
    flex: 1;
  }
  .hexrow .in.short {
    width: 7.5em;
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

  /* ----- v0.5 fixes (P5.S2) ----- */
  .look-card {
    margin-top: var(--wk-s3);
  }
  .su-see {
    padding-bottom: var(--wk-s4);
  }
  .chips.kinds {
    margin: var(--wk-s3) 0 var(--wk-s4);
  }
  .chips.kinds + .hint {
    margin-top: 0;
  }
  .rep .pe {
    width: var(--wk-icon-s);
    height: var(--wk-icon-s);
    margin-inline-start: var(--wk-s1);
    opacity: 0.8;
  }
  /* 320 px rows line up (v0.4 notes): the next line reads as one text, the sound row keeps its
     name wide with Rename and Delete stacked, the usual-sound select ends with an ellipsis. */
  .trow .s2 {
    display: block;
  }
  .snd-acts {
    display: flex;
    flex: none;
  }
  :host([tight]) .snd-acts {
    flex-direction: column;
  }
  .snd .lnk.small {
    display: inline-flex;
    align-items: center;
    gap: var(--wk-s1);
    white-space: nowrap;
  }
  .snd .pn {
    overflow-wrap: anywhere;
  }
  .selwrap select {
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
  }
  .anyro {
    display: flex;
    flex-direction: column;
    gap: var(--wk-s1);
  }
  .anyro .lbl {
    margin-top: var(--wk-s2);
  }
  .pick-help {
    margin-top: var(--wk-s2);
  }
  .sec > .lnk {
    flex: none;
    white-space: nowrap;
  }
  /* ----- v0.5 (P5.S6): folding editor sections (Q17), groups by place, Settings sub-cards ----- */
  .fold {
    margin-top: var(--wk-s3);
    text-align: left;
    color: inherit;
  }
  .fold .ic {
    flex: none;
    color: var(--wk-text-2);
  }
  .fh {
    font-size: var(--wk-fs-2);
    font-weight: 600;
    color: var(--wk-text-2);
    text-transform: uppercase;
    letter-spacing: var(--wk-caps);
  }
  .foldh {
    display: inline-flex;
    align-items: center;
    gap: var(--wk-s2);
    min-height: var(--wk-touch);
    color: var(--wk-text-2);
  }
  .foldh .ic {
    width: var(--wk-icon-s);
    height: var(--wk-icon-s);
  }
  .row.grp {
    padding-top: var(--wk-s2);
    padding-bottom: var(--wk-s1);
    background: var(--wk-surface-2);
  }
  .row.grp .s {
    margin: 0;
    font-weight: 500;
  }
  .row.grp.off .s {
    color: var(--wk-text-2);
    font-style: italic;
  }
  .card.sub {
    margin-top: var(--wk-s3);
  }
  .row.subh {
    padding-bottom: var(--wk-s2);
  }
  .row > .f.row0 {
    flex: 1;
    min-width: 0;
  }
  .chk.gate {
    align-items: flex-start;
    text-align: left;
    padding: var(--wk-s1) 0;
  }
  .chk.gate .ic {
    flex: none;
    margin-top: var(--wk-line);
  }
  .card .row .lnk {
    align-self: flex-start;
  }

  /* ----- big screens (RULES.md 20, P5.S7): folds and tablets 600 px and up, desktops 1024 px and up ----- */
  /* The content column grows; lists go two columns where the column has room (a container query, so
     the bedside layout's right side follows its own width). Container widths cannot be tokens. */
  .content,
  .br-body {
    container: wk-list / inline-size;
  }
  :host([layout="wide"]) .content {
    max-width: var(--wk-content-wide);
  }
  @container wk-list (min-width: 680px) {
    .card.list2 {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
    /* Lines between the cells: each cell draws its right and bottom edge; the card clips the outer ones. */
    .card.list2 > .row,
    .card.list2 > .item,
    .card.list2 > .exp {
      border-bottom: 0;
      box-shadow: var(--wk-hair) var(--wk-hair) 0 var(--wk-divider);
    }
    .card.list2 > .row.open,
    .card.list2 > .exp,
    .card.list2 > .row.s {
      grid-column: 1 / -1;
    }
  }
  @container wk-list (min-width: 900px) {
    .setcols {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 0 var(--wk-s5);
      align-items: start;
    }
  }
  /* The alarm editor: when on the left, the open sections on the right (app.cols, app.desk). */
  :host([cols]) .editor .ebar {
    max-width: var(--wk-content-wide);
  }
  .ecols {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: var(--wk-s5);
    align-items: start;
    max-width: var(--wk-content-wide);
    margin: 0 auto;
  }
  .ecols {
    grid-template-rows: auto 1fr;
    row-gap: 0;
  }
  .ecols.desk {
    grid-template-columns: minmax(0, 1fr) minmax(0, 2fr);
  }
  .ecol-r {
    grid-column: 2;
    grid-row: 1 / span 2;
  }
  .ecol-end {
    grid-column: 1;
    grid-row: 2;
    align-self: start;
  }
  .ecol-r.two {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: var(--wk-s5);
    align-items: start;
  }
  .ecol {
    min-width: 0;
  }
  .ecol > .sec:first-child {
    margin-top: 0;
  }
  /* Denser fields in the columns, so a whole alarm fits a desktop screen. */
  :host([cols]) .editor .form .f {
    padding-top: var(--wk-s2);
    padding-bottom: var(--wk-s2);
  }
  :host([cols]) .editor .ecol .sec {
    margin-top: var(--wk-s2);
  }
  /* The devices not chosen: the label and its chips flow as one wrapping row. */
  .devmore {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--wk-s2);
  }
  .devmore .chips {
    display: contents;
  }
  .devmore .lbl {
    margin: 0;
  }
  :host([cols]) .editor {
    padding-bottom: var(--wk-s3);
  }
  /* Sheets open as dialogs centred on the view's box (the panel beside Home Assistant's sidebar). */
  :host([layout="wide"]) .sheet,
  :host([layout="bedside"]) .sheet {
    top: 0;
    bottom: 0;
    left: calc(var(--wk-view-l) + (var(--wk-view-w) - var(--wk-dlg-w)) / 2);
    right: auto;
    width: var(--wk-dlg-w);
    height: -webkit-fit-content;
    height: fit-content;
    max-height: var(--wk-dlg-max-h);
    margin: auto 0;
    border-radius: var(--wk-radius-l);
  }
  /* The snackbar follows the view's box too (review 56a, 6). */
  :host([layout="wide"]) .snack,
  :host([layout="bedside"]) .snack {
    left: calc(var(--wk-view-l) + (var(--wk-view-w) - var(--wk-snack-w)) / 2);
    right: auto;
    width: var(--wk-snack-w);
    margin: 0;
  }
  :host([layout="wide"]) .sheet > .grab,
  :host([layout="bedside"]) .sheet > .grab {
    visibility: hidden;
  }
  /* The setup flow: a card centred on the view, its Back and Next at the card's foot. */
  .su-wrap {
    display: flex;
    flex-direction: column;
    min-height: var(--wk-full-h);
    padding: var(--wk-s5);
    background: var(--wk-bg);
  }
  :host(:not([panel])) .su-wrap {
    min-height: 0;
    border-radius: var(--wk-radius);
  }
  :host .su-wrap > .setup.app {
    width: 100%;
    min-height: 0;
    margin: auto;
    padding: var(--wk-s5) var(--wk-s5) 0;
    border-radius: var(--wk-radius-l);
    background: var(--wk-surface);
    box-shadow: var(--wk-shadow);
  }
  .su-wrap .su-foot {
    margin: 0 calc(var(--wk-s5) * -1);
    padding: var(--wk-s3) var(--wk-s5) var(--wk-s4);
    border-radius: 0 0 var(--wk-radius-l) var(--wk-radius-l);
    background: var(--wk-surface);
  }
  .su-wrap .card,
  .su-wrap .su-opt {
    background: var(--wk-bg);
    box-shadow: none;
  }
`;var za=[["--wk-bg","--primary-background-color","#f4f5f7","#111111"],["--wk-surface","--card-background-color","#ffffff","#1c1c1c"],["--wk-surface-2","--secondary-background-color","#eef1f4","#2a2a2a"],["--wk-text","--primary-text-color","#141414","#e1e1e1"],["--wk-text-2","--secondary-text-color","#646a73","#9b9b9b"],["--wk-off","--disabled-color","#c7ccd3","#4a4a4a"],["--wk-divider","--divider-color","#e3e6ea","#2c2c2c"],["--wk-danger","--error-color","#db4437","#ef5350"],["--wk-radius","--ha-card-border-radius","12px","12px"],["--wk-shadow","--ha-card-box-shadow","0 1px 2px rgba(0,0,0,.08), 0 0 0 1px #e3e6ea","0 0 0 1px #2c2c2c"],["--wk-knob-off",null,"#ffffff","#e1e1e1"],["--wk-scrim",null,"rgba(0,0,0,.45)","rgba(0,0,0,.6)"],["--wk-elevation",null,"0 4px 18px rgba(0,0,0,.18)","0 4px 18px rgba(0,0,0,.6)"]],jt="#03a9f4",st="#ffffff",Bt="#000000";function nt(e,t){return za.map(([n,s,i,a])=>{let o=e==="light"?i:a;return`${n}: ${t&&s?`var(${s}, ${o})`:o};`}).join(`
`)}var Ia=`
  --wk-accent: var(--wk-chosen-accent, var(--primary-color, ${jt}));
  --wk-accent-text: var(--wk-chosen-accent-text, var(--text-primary-color, ${st}));
  --wk-ring-bg: var(--wk-accent);
  --wk-ring-text: var(--wk-accent-text);
  --wk-snooze-bg: var(--wk-accent-text);
  --wk-snooze-text: var(--wk-chosen-snooze-text, color-mix(in srgb, var(--wk-accent) 72%, ${Bt}));
  --wk-stop-bg: color-mix(in srgb, var(--wk-accent-text) 14%, transparent);
  --wk-stop-border: color-mix(in srgb, var(--wk-accent-text) 30%, transparent);
  --wk-knob: ${st};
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
  /* Big screens (P5.S7): the content column grows to this; sheets become dialogs centred on the
     view's own box, which the element measures (--wk-view-l, --wk-view-w; the window until then). */
  --wk-content-wide: 1200px;
  --wk-view-l: 0px;
  --wk-view-w: 100vw;
  --wk-dlg-w: min(var(--wk-form-max), calc(var(--wk-view-w) - var(--wk-s5) * 2));
  --wk-snack-w: min(var(--wk-snack-max), calc(var(--wk-view-w) - var(--wk-s4) * 2));
  --wk-dlg-max-h: calc(100dvh - var(--wk-s7) * 2);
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
`,ms=oe`
  :host {
    ${Z(Ia)}
    ${Z(nt("light",!0))}
    --wk-font: var(--wk-font-auto);
  }
  :host([scheme="dark"]) {
    ${Z(nt("dark",!0))}
  }
  :host([fixed][scheme="light"]) {
    ${Z(nt("light",!1))}
    --wk-font: var(--wk-font-fixed);
  }
  :host([fixed][scheme="dark"]) {
    ${Z(nt("dark",!1))}
    --wk-font: var(--wk-font-fixed);
  }
`,it=[{label:"Theme",accent:"theme",color:`var(--primary-color, ${jt})`},{label:"Orange",accent:"#ff9f0a",color:"#ff9f0a"},{label:"Green",accent:"#34c759",color:"#34c759"},{label:"Teal",accent:"#30b0c7",color:"#30b0c7"},{label:"Purple",accent:"#af52de",color:"#af52de"},{label:"Pink",accent:"#ff375f",color:"#ff375f"},{label:"Red",accent:"#ff453a",color:"#ff453a"},{label:"Amber",accent:"#ffcc00",color:"#ffcc00"}],ze=/^#[0-9a-fA-F]{6}$/;function La(e){let t=n=>{let s=parseInt(e.slice(n,n+2),16)/255;return s<=.03928?s/12.92:((s+.055)/1.055)**2.4};return .2126*t(1)+.7152*t(3)+.0722*t(5)}function Oa(e){let t=La(e);return 1.05/(t+.05)>=(t+.05)/.05?st:Bt}function ps(e){let t=e.accent;if(!ze.test(t))return"";let n=Oa(t),s=n===st?`color-mix(in srgb, ${t} 72%, ${Bt})`:t;return`--wk-chosen-accent: ${t}; --wk-chosen-accent-text: ${n}; --wk-chosen-snooze-text: ${s};`}var gs=jt;var Ua={check:b`<path d="M5 12l5 5 9-10"/>`,search:b`<circle cx="11" cy="11" r="6"/><path d="M20 20l-4.5-4.5"/>`,bolt:b`<path d="M13 3L5 14h6l-1 7 8-11h-6z"/>`,clock:b`<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>`,help:b`<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 015 .5c0 1.5-2.5 2-2.5 3.5M12 17h.01"/>`,copy:b`<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M4 16V5a1 1 0 011-1h11"/>`,blinds:b`<path d="M4 4h16M5 4v16M19 4v16M5 9h14M5 14h14"/>`,snow:b`<path d="M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9M9 4l3 2 3-2M9 20l3-2 3 2"/>`,power:b`<path d="M12 3v9M6.3 6.3a8 8 0 1011.4 0"/>`,box:b`<rect x="5" y="5" width="14" height="14" rx="3"/>`,pin:b`<path d="M12 21s-7-6.2-7-11a7 7 0 0114 0c0 4.8-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>`,bed:b`<path d="M3 18V7M3 14h18v4M21 14v-2a3 3 0 00-3-3h-7v5M7 11.5h.01"/>`,gauge:b`<path d="M4 16a8 8 0 1116 0M12 16l4-5"/>`,button:b`<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/>`,plus:b`<path d="M12 5v14M5 12h14"/>`,play:b`<path d="M8 5l11 7-11 7z" fill="currentColor" stroke="none"/>`,pause:b`<path d="M8 5v14M16 5v14"/>`,chev:b`<path d="M9 6l6 6-6 6"/>`,down:b`<path d="M6 9l6 6 6-6"/>`,up:b`<path d="M6 15l6-6 6 6"/>`,trash:b`<path d="M4 7h16M10 11v6M14 11v6M6 7l1 12h10l1-12M9 7V4h6v3"/>`,edit:b`<path d="M4 20h4L19 9l-4-4L4 16z"/>`,upload:b`<path d="M12 16V4M6 10l6-6 6 6M4 20h16"/>`,phone:b`<rect x="7" y="3" width="10" height="18" rx="2"/><path d="M11 18h2"/>`,bell:b`<path d="M6 16V11a6 6 0 0112 0v5l2 2H4zM10 21h4"/>`,sun:b`<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4 12H2M22 12h-2M5 5l1.5 1.5M17.5 17.5L19 19M5 19l1.5-1.5M17.5 6.5L19 5"/>`,speaker:b`<rect x="6" y="3" width="12" height="18" rx="2"/><circle cx="12" cy="14" r="3"/><path d="M12 7h.01"/>`,music:b`<path d="M9 18V6l10-2v12"/><circle cx="7" cy="18" r="2"/><circle cx="17" cy="16" r="2"/>`,alarm:b`<circle cx="12" cy="13" r="7"/><path d="M12 9v4l2 2M5 4L2 7M19 4l3 3"/>`,siren:b`<path d="M7 18v-6a5 5 0 0110 0v6M5 18h14v3H5zM12 3v2M4.5 6.5L6 8M19.5 6.5L18 8"/>`,script:b`<path d="M8 7l-5 5 5 5M16 7l5 5-5 5M14 4l-4 16"/>`,voice:b`<path d="M4 10v4M8 7v10M12 4v16M16 7v10M20 10v4"/>`,person:b`<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0116 0"/>`,cog:b`<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 00.3 1.8l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.7 1.7 0 00-1.8-.3 1.7 1.7 0 00-1 1.5V21a2 2 0 11-4 0v-.1a1.7 1.7 0 00-1.1-1.5 1.7 1.7 0 00-1.8.3l-.1.1a2 2 0 11-2.8-2.8l.1-.1a1.7 1.7 0 00.3-1.8 1.7 1.7 0 00-1.5-1H3a2 2 0 110-4h.1a1.7 1.7 0 001.5-1.1 1.7 1.7 0 00-.3-1.8l-.1-.1a2 2 0 112.8-2.8l.1.1a1.7 1.7 0 001.8.3H9a1.7 1.7 0 001-1.5V3a2 2 0 114 0v.1a1.7 1.7 0 001 1.5 1.7 1.7 0 001.8-.3l.1-.1a2 2 0 112.8 2.8l-.1.1a1.7 1.7 0 00-.3 1.8V9a1.7 1.7 0 001.5 1H21a2 2 0 110 4h-.1a1.7 1.7 0 00-1.5 1z"/>`,info:b`<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>`,download:b`<path d="M12 4v12M6 10l6 6 6-6M4 20h16"/>`,close:b`<path d="M6 6l12 12M18 6L6 18"/>`,minus:b`<path d="M5 12h14"/>`,restore:b`<path d="M4 12a8 8 0 108-8 8 8 0 00-6 2.7L4 9M4 4v5h5"/>`,moon:b`<path d="M20 14A8 8 0 1110 4a6 6 0 0010 10z"/>`};function p(e,t=""){return b`<svg class="ic ${t}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
    stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${Ua[e]}</svg>`}function M(e,t,n,s=!1){return r`<button
    class="tg ${e?"on":""}"
    role="switch"
    aria-checked=${e?"true":"false"}
    aria-label=${t}
    ?disabled=${s}
    @click=${i=>{i.stopPropagation(),n(!e)}}
  >
    <i></i>
  </button>`}function ee(e,t,n=!1){let s=(e.trim()[0]??"?").toUpperCase();return r`<span class="av ${n?"big":""}" aria-hidden="true"
    >${t?r`<img src=${t} alt="" />`:s}</span
  >`}function P(e,t,n,s,i,a,o=""){let l=c=>a(Math.min(s,Math.max(n,c)));return r`<div class="stepper" role="group" aria-label=${t}>
    <button class="ib" aria-label="Less" ?disabled=${e<=n} @click=${()=>l(e-i)}>
      ${p("minus")}
    </button>
    <span class="sv num" aria-live="polite">${e}${o?r`<small>${o}</small>`:f}</span>
    <button class="ib" aria-label="More" ?disabled=${e>=s} @click=${()=>l(e+i)}>
      ${p("plus")}
    </button>
  </div>`}function A(e,t,n,s){return r`<div class="segpick" role="radiogroup" aria-label=${s}>
    ${e.map(i=>r`<button
          role="radio"
          class=${i.value===t?"on":""}
          aria-checked=${i.value===t?"true":"false"}
          ?disabled=${i.disabled??!1}
          @click=${()=>n(i.value)}
        >
          ${i.label}
        </button>`)}
  </div>`}function W(e,t=f){return r`<div class="sec"><h3>${e}</h3>${t}</div>`}function I(e,t,n,s,i=!1){return r`<div class="selwrap">
    <select
      aria-label=${s}
      ?disabled=${i}
      @change=${a=>n(a.target.value)}
    >
      ${t.map(a=>r`<option value=${a.value} ?selected=${a.value===e}>${a.label}</option>`)}
    </select>
    ${p("down")}
  </div>`}var Ha=24,Fa=1500,ue={key:null,startY:0,startValue:0},fe={key:"",text:"",at:0};function vs(e,t){return(e%t+t)%t}function be(e){return String(e).padStart(2,"0")}function Ie(e,t,n,s,i=!1){let a=u=>s(vs(u,t)),o=u=>{let m=t===60?5:3,g={ArrowUp:1,ArrowDown:-1,PageUp:m,PageDown:-m};if(u.key in g)u.preventDefault(),a(e+g[u.key]);else if(u.key==="Home"||u.key==="End")u.preventDefault(),a(u.key==="Home"?0:t-1);else if(/^[0-9]$/.test(u.key)){u.preventDefault();let v=fe.key!==n||Date.now()-fe.at>Fa;fe.text=v?u.key:(fe.text+u.key).slice(-2),fe.key=n,fe.at=Date.now();let w=parseInt(fe.text,10);w<t&&a(w)}},l=u=>{ue.key=n,ue.startY=u.clientY,ue.startValue=e,u.currentTarget.setPointerCapture(u.pointerId)},c=u=>{if(ue.key!==n)return;let m=vs(ue.startValue+Math.round((ue.startY-u.clientY)/Ha),t);m!==e&&s(m)},d=()=>{ue.key=null},h=u=>{u.preventDefault(),a(e+(u.deltaY<0?1:-1))};return r`<span
    class="tbox num ${i?"sm":""}"
    role="spinbutton"
    tabindex="0"
    aria-label=${n}
    aria-valuemin="0"
    aria-valuemax=${t-1}
    aria-valuenow=${e}
    aria-valuetext=${be(e)}
    @keydown=${o}
    @pointerdown=${l}
    @pointermove=${c}
    @pointerup=${d}
    @pointercancel=${d}
    @wheel=${h}
    >${be(e)}</span
  >`}function ja(e){let t=/^(\d{1,2}):(\d{2})/.exec(e??"");return t?[Math.min(23,parseInt(t[1],10)),Math.min(59,parseInt(t[2],10))]:[0,0]}function te(e,t,n){let[s,i]=ja(t);return r`<div class="trow24" role="group" aria-label=${e}>
    <span class="lbl">${e}</span>
    <span class="tboxes sm">
      ${Ie(s,24,`${e}, hour`,a=>n(`${be(a)}:${be(i)}`),!0)}<span class="tsep sm num" aria-hidden="true">:</span>${Ie(i,60,`${e}, minute`,a=>n(`${be(s)}:${be(a)}`),!0)}
    </span>
  </div>`}var Vt=50,ws="wakeup-recent-entities",ks=20;function bs(){try{let e=JSON.parse(window.localStorage.getItem(ws)??"[]");return Array.isArray(e)?e.filter(t=>typeof t=="string"):[]}catch{return[]}}function Ba(e){try{let t=[e,...bs().filter(n=>n!==e)].slice(0,ks);window.localStorage.setItem(ws,JSON.stringify(t))}catch{}}function C(e,t){let n=e?.states?.[t]?.attributes.friendly_name;return typeof n=="string"&&n?n:t}function Va(e,t){let n=e?.entities?.[t],s=n?.area_id??(n?.device_id?e?.devices?.[n.device_id]?.area_id:null);return s?e?.areas?.[s]?.name??"":""}function Kt(e,t){let n=e?.states??{},s=[];for(let[i,a]of Object.entries(n)){if(t&&!t(i,a.attributes,a.state))continue;let o=Va(e,i);s.push({value:i,name:C(e,i),detail:`${i} \xB7 ${a.state}`,words:`${i} ${o}`})}return s}var Le=class extends K{constructor(){super(...arguments);this.filter=null;this.value="";this.label="Entity";this.placeholder="Search";this.plain=!1;this.exclude=[];this.always=!1;this.query="";this.open=!1}all(){return(this.items??Kt(this.source?.(),this.filter)).filter(s=>s.value===this.value||!this.exclude.includes(s.value))}found(n){let s=this.query.toLowerCase().split(/\s+/).filter(Boolean),i=n.filter(l=>{let c=`${l.name} ${l.value} ${l.words??""}`.toLowerCase();return s.every(d=>c.includes(d))}),a=bs(),o=l=>{if(l.value===this.value)return-1;let c=a.indexOf(l.value);return c<0?ks:c};return i.sort((l,c)=>o(l)-o(c)||l.name.localeCompare(c.name))}closeLater(){window.setTimeout(()=>{this.renderRoot.activeElement||(this.open=!1)},200)}choose(n){Ba(n.value),this.value=n.value,this.query="",this.open=!1,this.dispatchEvent(new CustomEvent("picked",{detail:{value:n.value},bubbles:!0,composed:!0}))}row(n){let s=n.value===this.value;return r`<button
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
      ${s?p("check"):f}
    </button>`}render(){let n=this.all(),s=n.find(c=>c.value===this.value),i=this.open||!!this.query||this.always,a=i?this.found(n):[],o=a.slice(0,Vt),l=c=>{c.key==="Escape"&&i?(c.stopPropagation(),this.query="",this.open=!1):c.key==="Enter"&&o.length?(c.preventDefault(),this.choose(o[0])):c.key==="ArrowDown"&&(c.preventDefault(),this.open=!0,this.updateComplete.then(()=>this.renderRoot.querySelector(".list button")?.focus()))};return r`<div class="field ${this.open?"focus":""}">
        ${p("search")}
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
            ${a.length>Vt?r`<div class="none">${a.length-Vt} more: type more of the name.</div>`:f}
            ${a.length?f:r`<div class="none">Nothing matches.</div>`}
          </div>`:s&&!this.items?r`<div class="list">${this.row(s)}</div>`:f}`}};Le.properties={source:{attribute:!1},items:{attribute:!1},filter:{attribute:!1},value:{},label:{},placeholder:{},exclude:{attribute:!1},always:{type:Boolean},plain:{type:Boolean},query:{state:!0},open:{state:!0}},Le.styles=oe`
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
  `;customElements.get("wk-entity-picker")||customElements.define("wk-entity-picker",Le);var $s=new Map;function ys(e,t){let n=`${e}|${t}`,s=$s.get(n);if(!s){let i={hour:"2-digit",minute:"2-digit",hourCycle:"h23",timeZone:e};t&&(i.weekday="short");try{s=new Intl.DateTimeFormat("en-GB",i)}catch{delete i.timeZone,s=new Intl.DateTimeFormat("en-GB",i)}$s.set(n,s)}return s}function R(e,t){let n=typeof e=="string"?Date.parse(e):e;return Number.isNaN(n)?"--:--":ys(t,!1).format(n)}function Gt(e,t){let n=typeof e=="string"?Date.parse(e):e;return ys(t,!0).formatToParts(n).find(i=>i.type==="weekday")?.value??""}function at(e,t){try{return new Intl.DateTimeFormat("en-CA",{timeZone:t}).format(e)}catch{return new Intl.DateTimeFormat("en-CA").format(e)}}function $e(e,t,n){let s=Date.parse(e);return Number.isNaN(s)?"":at(s,n)===at(t,n)?"today":at(s,n)===at(t+864e5,n)?"tomorrow":Gt(s,n)}function Ka(e){let t=Math.max(0,Math.round(e/6e4));if(t<1)return"less than a minute";if(t<60)return`${t} min`;let n=Math.floor(t/60);if(n<24)return t%60?`${n} h ${t%60} min`:`${n} h`;let s=Math.floor(n/24);return n%24?`${s} d ${n%24} h`:`${s} d`}function qt(e,t){let n=Date.parse(e);return Number.isNaN(n)?"":`in ${Ka(n-t)}`}function xs(e,t){let n=Date.parse(e);return Number.isNaN(n)?0:Math.max(0,Math.floor((t-n)/6e4))}var ot=[{day:"sun",letter:"S",short:"Sun"},{day:"mon",letter:"M",short:"Mon"},{day:"tue",letter:"T",short:"Tue"},{day:"wed",letter:"W",short:"Wed"},{day:"thu",letter:"T",short:"Thu"},{day:"fri",letter:"F",short:"Fri"},{day:"sat",letter:"S",short:"Sat"}],Oe=[{repeat:"every_day",label:"Every day",days:["sun","mon","tue","wed","thu","fri","sat"]},{repeat:"sun_thu",label:"Sun to Thu",days:["sun","mon","tue","wed","thu"]},{repeat:"fri_sat",label:"Fri, Sat",days:["fri","sat"]},{repeat:"mon_fri",label:"Mon to Fri",days:["mon","tue","wed","thu","fri"]},{repeat:"sat_sun",label:"Sat, Sun",days:["sat","sun"]},{repeat:"once",label:"Once",days:[]}];function ye(e,t){return e==="custom"?t:Oe.find(n=>n.repeat===e)?.days??[]}function rt(e,t,n){if(e.repeat==="custom"){let i=new Set(e.days),a=ot.filter(o=>i.has(o.day)).map(o=>o.short);return a.length?a.join(", "):"No days"}let s=Oe.find(i=>i.repeat===e.repeat);return e.repeat==="once"&&e.next?`Once, ${$e(e.next,t,n)}`:s?.label??e.repeat}var As=["mon","tue","wed","thu","fri","sat","sun"];function lt(e){return e.filter(t=>t>=0&&t<7).map(t=>As[t])}function ct(e){return e.map(t=>As.indexOf(t)).filter(t=>t>=0).sort((t,n)=>t-n)}function F(e){let t=Math.abs(Math.round(e));return t<60?`${t} min`:t%60?`${Math.floor(t/60)} h ${t%60} min`:`${Math.floor(t/60)} h`}function Ue(e,t){return e?`${F(e)} ${e<0?"before":"after"} ${t}`:`At ${t}`}function xe(e,t,n){let s=Date.parse(e);if(Number.isNaN(s))return"";let i=$e(e,t,n),a=R(s,n);return i==="today"?`${parseInt(a.slice(0,2),10)>=18?"Tonight":"Today"} ${a}`:`${i.charAt(0).toUpperCase()}${i.slice(1)} ${a}`}function _s(e,t){try{return new Intl.DateTimeFormat("en-GB",{weekday:"long",timeZone:t}).format(e)}catch{return new Intl.DateTimeFormat("en-GB",{weekday:"long"}).format(e)}}var Ga=/\.(mp3|wav|caf|aiff?|aifc|ogg|oga|opus|flac|m4a|aac)$/i;function B(e){return!e||e==="random"?"Random":e.replace(Ga,"")}function Ss(e){if(e===null)return"length unknown";let t=Math.round(e);return`${Math.floor(t/60)}:${String(t%60).padStart(2,"0")}`}function Ts(e){return e>=1e6?`${(e/1e6).toFixed(1)} MB`:`${Math.max(1,Math.round(e/1e3))} KB`}function V(e){return String(e).padStart(2,"0")}function _(e){return e.endsWith("s")?`${e}'`:`${e}'s`}function S(e){return e.length<=1?e.join(""):`${e.slice(0,-1).join(", ")} and ${e[e.length-1]}`}function O(e,t){return`${e} ${t}${e===1?"":"s"}`}function z(e){return e.snapshot?.hub.triggers??[]}function T(e,t){return t?z(e).find(n=>n.config.id===t):void 0}function X(e,t){return t?e.snapshot?.hub.places.find(n=>n.id===t)?.name??null:null}function Ps(e){return e.kind==="event"?"bolt":e.entity.startsWith("sun.")?"sun":"clock"}function Yt(e){return e.platform==="timer.finished"||e.platform==="timer_list.timer_finished"}function Es(e,t){if(t.kind==="entity_time")return`Time from ${t.entity}${t.attribute?`, ${t.attribute}`:""}`;let n=t.trigger;if(Yt(n))return`When ${n.target.entity_id.map(d=>C(e.hass,d)).join(" or ")} finishes`;let s=Array.isArray(n.entity_id)?n.entity_id[0]:n.entity_id,i=C(e.hass,s??""),a=e.hass?.states?.[s??""]?.attributes.unit_of_measurement,o=typeof a=="string"&&a?` ${a}`:"",l;if(n.platform==="numeric_state")l=n.above!==void 0?`goes above ${n.above}${o}`:`goes below ${n.below}${o}`;else{let d=Array.isArray(n.to)?n.to.join(" or "):n.to;l=d?`changes to ${d}`:"changes"}let c=(n.for?.hours??0)*60+(n.for?.minutes??0);return`When ${i} ${l}${c?` for ${F(c)}`:""}`}function Ae(e){let t=e.split(".")[0];return t==="light"?"light":t==="cover"?"cover":t==="climate"?"climate":t==="button"||t==="input_button"?"press":t==="script"?"script":t==="scene"?"scene":"on"}function He(e){switch(e.kind){case"light":return"sun";case"cover":return"blinds";case"climate":return"snow";case"press":return"button";case"script":return"script";case"scene":return"sun";case"service":return"bolt";default:return"power"}}function Fe(e){let t=e.config.kind==="light"?e.config.fade:null;return(t&&!t.minutes?e.summary.replace(/ over \d+ min$/,""):e.summary).replace(/(\d) (%|K|min)\b/g,"$1\xA0$2").replace(/(\d) %/g,"$1\xA0%")}function _e(e){return e?`${F(e)} ${e<0?"before":"after"}`:"at the alarm"}function Ds(e,t){let n=t.config.when;if(n.kind==="clock")return"Set time";if(n.kind==="countdown")return`Countdown, ${n.minutes} min`;if(t.held)return Ue(t.offset??n.offset,T(e,n.trigger)?.config.label??"its trigger");let s=t.effective.trigger_name??T(e,n.trigger)?.name??"a deleted trigger",i=t.effective.trigger&&t.effective.trigger!==n.trigger?" (your place)":"";return Ue(t.offset??n.offset,`${s}${i}`)}function je(e,t,n,s=t.place){let i=T(e,n),a=i?.config;if(!a||!a.place||!s||a.place===s)return{trigger:i,held:null};let o=a.label.trim().toLowerCase(),l=z(e).find(c=>c.config.place===s&&c.config.kind===a.kind&&c.config.label.trim().toLowerCase()===o);return l?{trigger:l,held:null}:{trigger:void 0,held:`Off in ${X(e,s)??"this place"}: no ${a.label} trigger there`}}function Ws(e,t,n){return t.alarms.filter(s=>s.config.when.kind==="trigger"&&!!je(e,t,s.config.when.trigger,n).held)}function Xt(e,t){let n=t.config.when;return n.kind==="trigger"&&T(e,n.trigger)?.config.kind==="event"}function Rs(e,t){let n=t.config.actions.map(i=>e.actions.find(a=>a.config.id===i.action)?.config.name).filter(i=>!!i),s=t.effective.devices_text.replace(/^Rings on /,"");return n.length?`${s} \xB7 ${n.length===1?n[0]:O(n.length,"action")}`:s}function Ns(e,t,n){if(!n.held)return null;let s=n.config.when,i=s.kind==="trigger"?T(e,s.trigger)?.config.label:void 0,a=X(e,t.place);return i&&a?`Off in ${a}: no ${i} trigger there`:`Off: ${n.held}`}var dt=6e4,Cs=864e5;function ut(e,t,n){let s=n.id?t.alarms.find(d=>d.config.id===n.id):void 0;if(n.whenKind==="clock"){let d=`${V(n.hour)}:${V(n.minute)}`,h=ye(n.repeat,n.days),u=s&&s.repeat===n.repeat&&h.join()===ye(s.repeat,s.days).join();if(s?.next&&s.config.when.kind==="clock"&&s.time===d&&u)return Date.parse(s.next);let m=Math.ceil((e.now+1)/dt)*dt,g=!1;for(let w=0;w<1500&&!g;w++)R(m,e.zone)===d?g=!0:m+=dt;if(!g)return null;if(!h.length)return m;let v=new Set(h);for(let w=0;w<8;w++,m+=Cs)if(v.has(Gt(m,e.zone).toLowerCase().slice(0,3)))return m;return null}let{trigger:i,held:a}=je(e,t,n.trigger);if(a||!i||i.config.kind==="event"||!i.next)return null;let o=n.before?-n.offset:n.offset,c=s&&s.config.when.kind==="trigger"&&s.config.when.trigger===n.trigger&&s.offset===o&&s.next?Date.parse(s.next):Date.parse(i.next)+o*dt;for(;c<e.now;)c+=Cs;return c}function qa(e,t){let n=t.next;if(!n)return"No alarm set";let s=[n.name,`${n.estimated?"about ":""}${qt(n.time,e.now)}`];return n.devices.length&&s.push(n.devices.join(", ")),s.join(" \xB7 ")}function Ya(e,t){let n=t.next;return r`<div class="hero">
    <div class="hero-l">Next alarm</div>
    <div class="hero-t num">${n?R(n.time,e.zone):"--:--"}</div>
    <div class="hero-s">${qa(e,t)}</div>
  </div>`}function Xa(e,t){if(t.held)return"--:--";if(t.config.when.kind==="clock")return t.time;if(Xt(e,t))return"On event";if(t.next)return R(t.next,e.zone);let n=T(e,t.effective.trigger??t.trigger);return n?.next?R(Date.parse(n.next)+t.offset*6e4,e.zone):"--:--"}function Ja(e,t){let n=rt(t,e.now,e.zone);if(!Xt(e,t))return n;let s=t.config.window;return s?`${s.after} to ${s.before}`:n}function Ms(e,t,n,s=!1){let i=`alarm:${n.config.id}`,a=e.val(i,n.enabled),o=n.config.name||"Alarm",l=Xa(e,n),c=l==="On event",d=n.config.when,h=d.kind==="trigger"&&!T(e,d.trigger),u=n.error??Ns(e,t,n)??(h?"Its trigger was deleted: choose another one.":null);return r`<div class="row al ${a&&!n.held?"":"off"}">
    <button
      class="rl rowbtn"
      data-alarm=${n.config.id}
      aria-label="Edit ${o} ${l}"
      @click=${()=>e.openEditor(n.config.id)}
    >
      <span class="t num ${c?"ev":""}">${l}${n.estimated&&!c?r`<small> about</small>`:f}</span>
      <span class="s"><b class="nm">${o}</b> · ${Ja(e,n)}</span>
      ${s?f:r`<span class="s2">${p(d.kind==="clock"?"clock":"bolt")} ${Ds(e,n)}</span>
            <span class="s2">${p("bell")} ${Rs(t,n)}</span>`}
      ${u?r`<span class="s2 warn">${p("info")} ${u}</span>`:f}
    </button>
    ${M(a,`${o} on`,m=>{e.pending={...e.pending,[i]:m},e.call("wakeup/alarm/update",{person:t.id,alarm:n.config.id,changes:{enabled:m}})})}
  </div>`}function ft(e,t){let n=t.trash.length,s=e.val("alarms_on",t.defaults.alarms_on);return r`
    ${Ya(e,t)}
    ${W("Alarms",r`<span class="links">
        ${n?r`<button class="lnk" data-action="restore" @click=${()=>e.sheet="restore"}>Restore</button
              ><span class="dot-sep" aria-hidden="true">·</span>`:f}
        <button class="lnk" data-action="add-alarm" @click=${()=>e.openEditor(null)}>+ Add alarm</button>
      </span>`)}
    ${s?f:r`<div class="hint warnbox">All of ${t.name}'s alarms are switched off (Settings).</div>`}
    ${t.alarms.length?r`<div class="card list2">${t.alarms.map(i=>Ms(e,t,i))}</div>`:r`<div class="card pad s">No alarms yet. An alarm rings at a clock time or at a trigger, such as a prayer time.</div>`}
  `}function zs(e,t){let n=t.next;return r`<div class="bed">
    <section class="bl" aria-label="Clock">
      <div class="prow">
        ${e.people.map(s=>r`<button
              class="pc ${s.id===t.id?"sel":""}"
              aria-pressed=${s.id===t.id?"true":"false"}
              @click=${()=>e.pick(s.id)}
            >
              ${ee(s.name,s.picture)}<b>${s.name}</b>
            </button>`)}
      </div>
      <div class="b-clock num">${R(e.now,e.zone)}</div>
      <div class="b-next">
        ${n?`Next: ${n.name} ${R(n.time,e.zone)} \xB7 ${qt(n.time,e.now)}`:"No alarm set"}
      </div>
      <div class="b-acts">
        <button class="btn" @click=${()=>e.openEditor(null)}>${p("plus")} Alarm</button>
        <button class="btn ghost" @click=${()=>{e.testRing()}}>${p("bell")} Test ring</button>
      </div>
    </section>
    <section class="br" aria-label="Wake-up">
      ${e.renderTabs()}
      <div class="br-body" role="tabpanel">
        ${e.tab==="alarms"?r`<div class="card">
              ${t.alarms.map(s=>Ms(e,t,s,!0))}
              ${t.alarms.length?f:r`<div class="row s">No alarms yet.</div>`}
            </div>`:e.renderTab(t)}
      </div>
    </section>
  </div>`}var Is=new Set(["unavailable","unknown"]),Za=400;function L(e){return typeof e=="string"?e:typeof e=="number"?String(e):""}function ne(e){let t=e.entity_id;return Array.isArray(t)?L(t[0]):L(t)}function Jt(e){let t=e.for;return t?(t.hours??0)*60+(t.minutes??0):0}function Zt(e){return(Array.isArray(e.state)?e.state:[e.state]).map(L).filter(Boolean)}function Qt(e,t,n){let s=e.hass?.states?.[t];if(!s||!e.hass?.formatEntityState)return n;try{return e.hass.formatEntityState(s,n)||n}catch{return n}}function nn(e){return e.condition_sets.filter(t=>t.default)}function sn(e){return e?{condition:e.config.condition,conditions:e.config.conditions}:{condition:"and",conditions:[]}}function Qa(e){return e&&"conditions"in e?e:{condition:"and",conditions:[]}}function G(e,t){let n=i=>C(e.hass,i),s=i=>Jt(i)?` for ${F(Jt(i))}`:"";switch(t.condition){case"state":{let i=ne(t);return`${n(i)} is ${Zt(t).map(a=>Qt(e,i,a)).join(" or ")}${s(t)}`}case"not":{let i=t.conditions?.[0];if(i?.condition==="state"){let a=ne(i);return`${n(a)} is not ${Zt(i).map(o=>Qt(e,a,o)).join(" or ")}${s(i)}`}return"Not: a condition"}case"numeric_state":{let i=[];return t.above!==void 0&&i.push(`above ${L(t.above)}`),t.below!==void 0&&i.push(`below ${L(t.below)}`),`${n(ne(t))} is ${i.join(" and ")}`}case"zone":return`${n(ne(t))} is at ${n(L(t.zone))}`;case"time":{let i=(l,c)=>{let d=L(l);return d?/^\d\d:\d\d/.test(d)?d.slice(0,5):`the time of ${n(d)}`:c},a=Array.isArray(t.weekday)?t.weekday.map(L):t.weekday?[L(t.weekday)]:[],o=a.length?` on ${a.map(l=>l.charAt(0).toUpperCase()+l.slice(1,3)).join(", ")}`:"";return`Between ${i(t.after,"00:00")} and ${i(t.before,"24:00")}${o}`}default:return`A ${t.condition} condition`}}function eo(e){if(e.condition==="time")return"clock";if(e.condition==="zone")return"pin";let t=e.condition==="not"?e.conditions?.[0]:e,n=t?ne(t):"";return n.startsWith("climate.")?"snow":e.condition==="numeric_state"?"gauge":n.includes("bed")?"bed":"moon"}function Hs(e){if(e.condition==="not")return e.conditions?.flatMap(Hs)??[];let t=e.entity_id;return(Array.isArray(t)?t:[t]).map(L).filter(Boolean)}function to(e,t,n,s){let i=Hs(n);if(!i.length)return null;for(let a of s){let o=t.actions.find(l=>l.config.id===a)?.config;if(o&&i.every(l=>o.entities.includes(l))){let l=C(e.hass,i[0]);return`${o.name} changes ${l}, so ${l} is checked once, just before ${o.name} runs.`}}return null}function j(e,t,n,s,i,a=[],o="No conditions: always counts as asleep."){let l=!i,c=[];return r`<div class="conds ${l?"greyed":""}">
    ${l?n.conditions.length>1?r`<div class="s">${n.condition==="and"?"All of these:":"Any of these:"}</div>`:f:A([{value:"and",label:"All of these"},{value:"or",label:"Any of these"}],n.condition,d=>i?.({...n,condition:d}),"All or any")}
    ${n.conditions.map((d,h)=>{let u=to(e,t,d,a);return u&&c.push(u),r`<div class="crow">
        <button
          class="rowbtn crow-b"
          ?disabled=${l}
          aria-label="Change: ${G(e,d)}"
          @click=${()=>Ls(e,s,d,h)}
        >
          ${p(eo(d),"acc")}
          <span class="pn">${G(e,d)}</span>
          ${u?r`<span class="tag">checked once</span>`:f}
        </button>
        ${l?f:r`<button
              class="ib"
              aria-label="Remove: ${G(e,d)}"
              @click=${()=>i?.({...n,conditions:n.conditions.filter((m,g)=>g!==h)})}
            >
              ${p("close")}
            </button>`}
      </div>`})}
    ${n.conditions.length?f:r`<div class="s pad-v">${o}</div>`}
    ${l?f:r`<button class="lnk" data-action="add-condition" @click=${()=>Ls(e,s,null,null)}>
          ${p("plus")} Add a condition
        </button>`}
    ${c.map(d=>r`<div class="s">${d}</div>`)}
  </div>`}function Ls(e,t,n,s){let i=e.person,a={where:t,index:s,kind:"state",entity:"",negate:!1,states:[],other:null,known:null,forMinutes:0,above:"",below:"",person:i?.person??"",zone:e.snapshot?.hub.home_zone??"zone.home",after:"21:00",before:"12:00",check:null,foreign:null};if(n){let o=n.condition==="not"?n.conditions?.[0]??n:n;o.condition==="state"?Object.assign(a,{kind:"state",entity:ne(o),negate:n.condition==="not",states:Zt(o),forMinutes:Jt(o)}):n.condition==="numeric_state"?Object.assign(a,{kind:"numeric",entity:ne(n),above:L(n.above),below:L(n.below)}):n.condition==="zone"?Object.assign(a,{kind:"zone",person:ne(n),zone:L(n.zone)}):n.condition==="time"&&(n.weekday!==void 0||![n.after,n.before].every(l=>l===void 0||/^\d\d:\d\d/.test(L(l))))?(a.kind="time",a.foreign=G(e,n)):n.condition==="time"?Object.assign(a,{kind:"time",after:L(n.after).slice(0,5)||"00:00",before:L(n.before).slice(0,5)||"23:59"}):a.foreign=G(e,n)}e.condDraft=a,e.sheet="condition",Bs(e),a.entity&&a.kind==="state"&&Fs(e,a.entity)}var en=new Map;async function Fs(e,t){let n=en.get(t);if(!n)try{let i=await e.hass?.callWS({type:"wakeup/entity/states",entity_id:t});n=i?.states??tn(e,t),i&&en.set(t,n)}catch{n=tn(e,t)}let s=e.condDraft;s&&s.entity===t&&(e.condDraft={...s,known:n})}function no(e){let t=e.other?.trim();return[...new Set([...e.states,...t?[t]:[]])]}function js(e){switch(e.kind){case"state":{let t=no(e);if(!e.entity||!t.length)return null;let n={condition:"state",entity_id:e.entity,state:t.length===1?t[0]:t};return e.forMinutes>0&&(n.for={minutes:e.forMinutes}),e.negate?{condition:"not",conditions:[n]}:n}case"numeric":{if(!e.entity||e.above===""&&e.below==="")return null;let t={condition:"numeric_state",entity_id:e.entity};return e.above!==""&&!Number.isNaN(Number(e.above))&&(t.above=Number(e.above)),e.below!==""&&!Number.isNaN(Number(e.below))&&(t.below=Number(e.below)),"above"in t||"below"in t?t:null}case"zone":return e.person&&e.zone?{condition:"zone",entity_id:e.person,zone:e.zone}:null;case"time":return e.after&&e.before&&e.after!==e.before?{condition:"time",after:e.after,before:e.before}:null}}var Os;function Bs(e){return window.clearTimeout(Os),new Promise(t=>{Os=window.setTimeout(async()=>{let n=e.condDraft,s=e.person,i=n?js(n):null;if(!n||!s||!i){n&&(e.condDraft={...n,check:null}),t();return}try{let o=(await e.hass?.callWS({type:"wakeup/conditions/check",person:s.id,conditions:{condition:"and",conditions:[i]}}))?.items[0],l=o?.result,c=l==null?"unknown (left out)":l?"true":"false";e.condDraft===n&&(e.condDraft={...n,check:`Right now: ${o?.text??G(e,i)}: ${c}.`})}catch(a){let o=a&&typeof a=="object"&&"message"in a?String(a.message):"";e.condDraft===n&&(e.condDraft={...n,check:`Home Assistant refuses it: ${o}`})}t()},Za)})}function U(e,t){e.condDraft&&(e.condDraft={...e.condDraft,...t},Bs(e))}function tn(e,t){let n=e.hass?.states?.[t];if(!n)return["on","off"];let s=t.split(".")[0],i=n.attributes,a;return s==="climate"&&Array.isArray(i.hvac_modes)?a=i.hvac_modes.map(L):(s==="input_select"||s==="select")&&Array.isArray(i.options)?a=i.options.map(L):s==="person"||s==="device_tracker"?a=["home","not_home"]:s==="media_player"?a=["playing","paused","idle","off"]:s==="cover"?a=["open","closed"]:s==="lock"?a=["locked","unlocked"]:a=["on","off"],!Is.has(n.state)&&!a.includes(n.state)&&(a=[...a,n.state]),a.filter(o=>o&&!Is.has(o))}var so=(e,t,n)=>!Number.isNaN(Number(n))||typeof t.unit_of_measurement=="string";function Us(e,t=!1){let n=e.condDraft,s=e.person;if(!n||!s)return;let i=t?null:js(n);if(!t&&!i){e.toast("Fill in the condition first");return}let a=o=>{let l=[...o.conditions];return n.index===null?i&&l.push(i):i?l[n.index]=i:l.splice(n.index,1),{...o,conditions:l}};if(n.where==="alarm"&&e.draft)e.draft={...e.draft,conditions:a(Qa(e.draft.conditions))};else if(n.where==="entry"&&e.entDraft){let o=e.entDraft.entry,l=o.conditions&&!("set"in o.conditions)?o.conditions:{condition:"and",conditions:[]};e.entDraft={...e.entDraft,entry:{...o,conditions:a(l)}}}else if(n.where==="set"&&e.setDraft){let o=a(e.setDraft);e.setDraft={...e.setDraft,conditions:o.conditions}}else if(n.where==="asleep"&&e.asleepDraft){let o=a(e.asleepDraft);e.asleepDraft={...e.asleepDraft,conditions:o.conditions}}e.closeSheet()}function io(e){e.closeSheet()}function Vs(e){let t=e.condDraft;if(!t)return r``;let n=e.person,s=[{value:"state",label:"Entity state"},{value:"numeric",label:"Number"},{value:"zone",label:"At a place (zone)"},{value:"time",label:"Time window"}].filter(a=>t.where!=="asleep"||a.value==="state"||a.value==="numeric"),i;if(t.kind==="state"){let a=t.entity?t.known??tn(e,t.entity):[],o=[...new Set([...a,...t.states])],l=h=>U(e,{states:t.states.includes(h)?t.states.filter(u=>u!==h):[...t.states,h]}),c=e.hass?.states?.[t.entity],d=!!c&&typeof c.attributes.unit_of_measurement=="string"&&!Number.isNaN(Number(c.state));i=r`<span class="lbl">Entity</span>
      <wk-entity-picker
        label="Entity"
        .source=${e.states}
        .filter=${null}
        .value=${t.entity}
        @picked=${h=>{let u=h.detail.value;U(e,{entity:u,states:[],other:null,known:en.get(u)??null}),Fs(e,u)}}
      ></wk-entity-picker>
      ${d?r`<div class="s">${C(e.hass,t.entity)} is a number:
            <button class="lnk inl" @click=${()=>U(e,{kind:"numeric"})}>compare it as a Number</button>.</div>`:f}
      <span class="lbl">Is</span>
      ${A([{value:"is",label:"is"},{value:"not",label:"is not"}],t.negate?"not":"is",h=>U(e,{negate:h==="not"}),"Is or is not")}
      ${t.entity?r`<div class="chips" role="group" aria-label="States">
              ${o.map(h=>{let u=t.states.includes(h);return r`<button class="rep ${u?"on":""}" aria-pressed=${u?"true":"false"} data-state=${h} @click=${()=>l(h)}>
                  ${Qt(e,t.entity,h)}
                </button>`})}
              <button
                class="rep dash ${t.other!==null?"on":""}"
                aria-pressed=${t.other!==null?"true":"false"}
                data-action="other-value"
                @click=${()=>U(e,{other:t.other===null?"":null})}
              >
                Other value
              </button>
            </div>
            ${t.other!==null?r`<input class="in" aria-label="Other value" placeholder="The state as Home Assistant stores it" .value=${t.other}
                  @input=${h=>U(e,{other:h.target.value})} />`:f}
            <div class="s">
              ${t.known===null?"Reading the entity's states\u2026 ":""}States from the entity's own list and the last 10 days. Pick more than
              one for "any of these".
            </div>`:r`<div class="s">Choose an entity: its states show here.</div>`}
      <span class="lbl">For at least</span>
      ${P(t.forMinutes,"For at least, minutes",0,240,1,h=>U(e,{forMinutes:h}),"min")}`}else if(t.kind==="numeric")i=r`<span class="lbl">Entity</span>
      <wk-entity-picker
        label="Entity with a number"
        .source=${e.states}
        .filter=${so}
        .value=${t.entity}
        @picked=${a=>U(e,{entity:a.detail.value})}
      ></wk-entity-picker>
      <div class="grid2">
        <label class="f"
          ><span class="lbl">Above</span
          ><input class="in" inputmode="decimal" .value=${t.above} @input=${a=>U(e,{above:a.target.value.trim()})}
        /></label>
        <label class="f"
          ><span class="lbl">Below</span
          ><input class="in" inputmode="decimal" .value=${t.below} @input=${a=>U(e,{below:a.target.value.trim()})}
        /></label>
      </div>
      <div class="s">Fill in one or both.</div>`;else if(t.kind==="zone")i=r`<span class="lbl">Person</span>
      <wk-entity-picker
        label="Person"
        .source=${e.states}
        .filter=${a=>a.startsWith("person.")||a.startsWith("device_tracker.")}
        .value=${t.person}
        @picked=${a=>U(e,{person:a.detail.value})}
      ></wk-entity-picker>
      <span class="lbl">Zone</span>
      <wk-entity-picker
        label="Zone"
        .source=${e.states}
        .filter=${a=>a.startsWith("zone.")}
        .value=${t.zone}
        @picked=${a=>U(e,{zone:a.detail.value})}
      ></wk-entity-picker>
      <div class="s">For example ${n?_(n.name):"the person's"} phone at Home: away means no ring.</div>`;else{let a=t.before<t.after;i=r`${te("From",t.after,o=>U(e,{after:o}))} ${te("Until",t.before,o=>U(e,{before:o}))}
      <div class="s">
        ${t.after===t.before?"From and Until must differ.":a?`Crosses midnight: from ${t.after} in the evening until ${t.before} the next day.`:`From ${t.after} until ${t.before} the same day.`}
      </div>`}return r`<div class="ebar sh">
      <button class="lnk" @click=${()=>io(e)}>Cancel</button>
      <h2>${t.index===null?"Add condition":"Change condition"}</h2>
      <button class="lnk strong" data-action="save-condition" @click=${()=>Us(e)}>${t.index===null?"Add":"Done"}</button>
    </div>
    <div class="form-sheet">
      <span class="lbl">Kind</span>
      <div class="chips" role="radiogroup" aria-label="Kind">
        ${s.map(a=>r`<button
              class="rep ${t.kind===a.value?"on":""}"
              role="radio"
              aria-checked=${t.kind===a.value?"true":"false"}
              @click=${()=>U(e,{kind:a.value})}
            >
              ${a.label}
            </button>`)}
      </div>
      ${t.foreign?r`<div class="hint warnbox">"${t.foreign}" was made outside this view and cannot be shown here. Saving replaces it with the condition below; Cancel keeps it.</div>`:f}
      ${i}
      ${t.check?r`<div class="s now">${t.check}</div>`:f}
      ${t.index!==null?r`<button class="danger" @click=${()=>Us(e,!0)}>${p("trash")} Remove condition</button>`:f}
    </div>`}var ao=40,oo=30,ro=400;function qs(){let e=crypto.getRandomValues(new Uint8Array(4));return Array.from(e,t=>t.toString(16).padStart(2,"0")).join("")}function lo(e){let t=e.used_by.filter(i=>!i.action).length,n=e.used_by.filter(i=>i.action).length,s=[t?O(t,"alarm"):"",n?O(n,"alarm action"):""].filter(Boolean);return s.length?`Used by ${s.join(" and ")}`:"Not used"}function co(e){return[...new Set(e.used_by.map(t=>t.name||"Alarm"))]}function on(e){return e.condition_sets.map(t=>structuredClone(t.config))}async function rn(e,t,n,s,i){let a=await e.call("wakeup/condition_sets/set",{person:t.id,sets:n,default_conditions:s});if(!a)return!1;uo(e,t,n);let o=Array.isArray(a.copied)?a.copied:[];return e.toast(o.length?`${i}. ${S(o)} keep${o.length===1?"s":""} a copy of it.`:i),!0}function uo(e,t,n){let s=new Map(t.condition_sets.filter(a=>!n.some(o=>o.id===a.config.id)).map(a=>[a.config.id,a.config]));if(!s.size)return;let i=a=>{let o=a&&"set"in a?s.get(a.set):void 0;return o?{condition:o.condition,conditions:structuredClone(o.conditions)}:a};e.draft&&(e.draft={...e.draft,conditions:i(e.draft.conditions),actions:e.draft.actions.map(a=>({...a,conditions:i(a.conditions)}))}),e.entDraft&&(e.entDraft={...e.entDraft,entry:{...e.entDraft.entry,conditions:i(e.entDraft.entry.conditions)}})}async function mt(e,t,n,s){let i=n.trim();if(!i)return e.toast("Give the set a name first"),null;if(t.condition_sets.some(l=>l.config.name.toLowerCase()===i.toLowerCase()))return e.toast(`There is a set called ${i} already`),null;let a=qs(),o=[...on(t),{id:a,name:i,condition:s.condition,conditions:structuredClone(s.conditions)}];return await rn(e,t,o,t.default_conditions,`Saved ${i}`)?a:null}async function fo(e,t,n,s){let i=t.default_conditions.filter(o=>o!==n),a=t.condition_sets.find(o=>o.config.id===n)?.config.name??"It";await rn(e,t,on(t),s?[...i,n]:i,s?`${a} is a default condition`:`${a} is no longer a default condition`)}function Ys(e,t){let n=e.mayChange(t),s=t.condition_sets.length>=oo,i=e.ui.defaultsOpen===!0,a=t.condition_sets.filter(l=>l.default),o=a.length?a.map(l=>l.config.name).join(", "):"None";return r`<button class="row rowbtn" data-action="default-conditions" aria-expanded=${i?"true":"false"}
      @click=${()=>e.setUi("defaultsOpen",!i)}>
      <span class="dk">${p("check","acc")}</span>
      <span class="rl"><span class="pn">Default conditions</span><span class="s">${o}</span></span>
      ${p(i?"up":"down")}
    </button>
    ${i?r`<div class="row s">Alarms that keep the default also need these to hold. Each alarm can choose others, or none.</div>
          ${t.condition_sets.map(l=>r`<div class="row dev" data-set=${l.config.id}>
                <button class="rowbtn devbtn" ?disabled=${!n} @click=${()=>ht(e,l.config.id)}>
                  <span class="rl">
                    <span class="pn">${l.config.name}</span>
                    <span class="s">${l.config.conditions.length?l.text:"No conditions: always true"}</span>
                    ${l.error?r`<span class="s2 warn">${l.error}</span>`:r`<span class="s2">${lo(l)}</span>`}
                  </span>
                </button>
                ${M(l.default,`${l.config.name}: a default condition`,c=>{fo(e,t,l.config.id,c)},!n)}
              </div>`)}
          ${t.condition_sets.length?f:r`<div class="row s">No saved conditions yet: at home, a time window, a helper that is off.</div>`}
          ${n&&!s?r`<div class="row"><button class="lnk" data-action="new-set" @click=${()=>ht(e,null)}>${p("plus")} New condition</button></div>`:f}`:f}`}function ht(e,t){let n=e.person;if(!n||!e.mayChange(n))return;let s=t?n.condition_sets.find(i=>i.config.id===t):void 0;t&&!s||(e.setDraft=s?{id:s.config.id,name:s.config.name,condition:s.config.condition,conditions:structuredClone(s.config.conditions),makeDefault:s.default,check:null}:{id:null,name:"",condition:"and",conditions:[],makeDefault:!1,check:null},e.sheet="set",pt(e))}function an(e,t){e.setDraft&&(e.setDraft={...e.setDraft,...t},("condition"in t||"conditions"in t)&&pt(e))}var Ks;function pt(e){return window.clearTimeout(Ks),new Promise(t=>{Ks=window.setTimeout(async()=>{let n=e.setDraft,s=e.person;if(!n||!s)return t();if(!n.conditions.length)return e.setDraft={...n,check:"Right now: true (no conditions)."},t();try{let i=await e.hass?.callWS({type:"wakeup/conditions/check",person:s.id,conditions:{condition:n.condition,conditions:n.conditions}});if(i&&e.setDraft?.conditions===n.conditions&&e.setDraft.condition===n.condition){let a=i.items.filter(c=>c.result===!1).map(c=>c.text),o=i.items.filter(c=>c.result===null).map(c=>c.text),l=i.result?o.length?`. Unknown, left out: ${S(o)}`:"":a.length?`. False now: ${S(a)}`:"";e.setDraft={...e.setDraft,check:`Right now: ${i.result?"true":"false"}${i.assumed?" (assumed)":""}${l}.`}}}catch(i){let a=i&&typeof i=="object"&&"message"in i?String(i.message):"";e.setDraft&&(e.setDraft={...e.setDraft,check:`Home Assistant refuses it: ${a}`})}t()},ro)})}async function Gs(e,t=!1){let n=e.setDraft,s=e.person;if(!n||!s)return;let i=n.name.trim();if(!t){if(!i)return e.toast("Give the set a name first");if(s.condition_sets.some(m=>m.config.id!==n.id&&m.config.name.toLowerCase()===i.toLowerCase()))return e.toast(`There is a set called ${i} already`)}let a=n.id??qs(),o={id:a,name:i,condition:n.condition,conditions:structuredClone(n.conditions)},l=on(s),c;t?c=l.filter(m=>m.id!==n.id):n.id?c=l.map(m=>m.id===n.id?o:m):c=[...l,o];let d=s.default_conditions.filter(m=>m!==a),h=!t&&n.makeDefault?s.default_conditions.includes(a)?s.default_conditions:[...d,a]:d,u=t?`Deleted ${i||"the set"}`:n.id?`Saved ${i}`:`Added ${i}`;await rn(e,s,c,h,u)&&e.closeSheet()}function Xs(e){let t=e.setDraft,n=e.person;if(!t||!n)return r``;let s=t.id?n.condition_sets.find(l=>l.config.id===t.id):void 0,i=!!s?.default,a=s?co(s):[],o={condition:t.condition,conditions:t.conditions};return r`<div class="ebar sh">
      <button class="lnk" @click=${()=>e.closeSheet()}>Cancel</button>
      <h2>${t.id?"Saved condition":"New condition"}</h2>
      <button class="lnk strong" data-action="save-set" @click=${()=>{Gs(e)}}>Save</button>
    </div>
    <div class="form-sheet">
      <label class="lbl" for="wk-setname">Name</label>
      <input id="wk-setname" class="in" maxlength=${ao} placeholder="At home, Weekdays, Lie-in off" .value=${t.name}
        @input=${l=>an(e,{name:l.target.value})} />
      <div class="f row0 tight">
        <span class="rl"><span class="pn">A default condition</span>
          <span class="s">Alarms that keep ${_(n.name)} default conditions also need this to hold.</span></span>
        ${M(t.makeDefault,"A default condition",l=>an(e,{makeDefault:l}))}
      </div>
      ${j(e,n,o,"set",l=>an(e,{condition:l.condition,conditions:l.conditions}),[],"No conditions: always true.")}
      ${s?.error?r`<div class="s warn">${s.error}</div>`:f}
      ${t.check?r`<div class="s now" data-check>${t.check}</div>`:f}
      ${s?r`<div class="s">
            ${a.length?`Used by ${S(a)}. A change here changes ${a.length===1?"it":a.length===2?"both":`all ${a.length}`}.`:"Not used by any alarm yet."}
          </div>`:f}
      ${t.id?r`<button class="danger" data-action="delete-set" @click=${()=>{Gs(e,!0)}}>
              ${p("trash")} Delete
            </button>
            ${i?r`<div class="hint c">Deleting it takes it out of the default conditions; an alarm that chose it by name keeps its own copy.</div>`:a.length?r`<div class="hint c">Deleting it gives ${S(a)} ${a.length===1?"its own copy":"their own copies"}, so nothing rings differently.</div>`:f}`:f}
    </div>`}function gt(e){return e===null?"default":"none"in e?"none":"set"in e?"set":"own"}function Js(e,t,n){let s=i=>n.find(a=>a.config.id===i)?.config.conditions.length??0;switch(gt(e)){case"default":return t.some(i=>s(i)>0);case"none":return!1;case"set":return s(e.set)>0;default:return(e.conditions??[]).length>0}}function Zs(e,t,n,s=!1){let i=s?" and the alarm rang":"";return t?{label:`${e} is asleep${i}`,detail:n?"and this alarm's conditions hold, as for its ring":null,always:!1}:n?{label:`This alarm's conditions hold${i}`,detail:"as for its ring (it does not ask for asleep)",always:!1}:s?{label:"The alarm rang",detail:"This alarm rings awake or asleep; unticked, it runs even when the alarm does not ring.",always:!1}:{label:"Only when the alarm would ring",detail:"This alarm rings awake or asleep, so this is always true.",always:!0}}function ho(e,t){return[...e].sort((n,s)=>+(s.id===t)-+(n.id===t))}function Qs(e,t,n,s){let i=new Set(n.map(o=>o.id)),a=o=>(t(o)??[]).filter(l=>i.has(l));return[...ho(n,s).map(o=>({place:o.id,title:o.name,items:e.filter(l=>a(l).includes(o.id))})),{place:null,title:"Every place",items:e.filter(o=>!a(o).length)}]}function ei(e,t,n,s){let i=n.map(c=>c.id),a=c=>(t(c)??[]).filter(d=>i.includes(d)).sort((d,h)=>i.indexOf(d)-i.indexOf(h)),o=new Map;for(let c of e){let d=a(c),h=d.join(","),u=o.get(h);if(!u){let m=d.map(v=>n.find(w=>w.id===v)?.name??v),g=d.length?`In ${m.length===1?m[0]:`${m.slice(0,-1).join(", ")} and ${m[m.length-1]}`}`:"Every place";u={place:d[0]??null,title:g,items:[]},o.set(h,u)}u.items.push(c)}let l=c=>{if(!c)return i.length+1;let d=c.split(",");return s&&d.includes(s)?-1:i.indexOf(d[0])};return[...o.entries()].sort(([c],[d])=>l(c)-l(d)).map(([,c])=>c)}function ti(e,t){return!e||!e.length||!t||e.includes(t)}var mo=400;function vt(e,t){return e.join(t.condition==="or"?" or ":" and ")}function cn(e,t){let n=e.asleep_config,s=t?n.config.places[t]:void 0;return t&&s?{entry:s,text:vt(n.places[t]?.text??[],s),own:!0}:{entry:n.config,text:vt(n.text,n.config),own:!t}}function wt(e,t){let n=e.val("place",t.defaults.place)??null,s=n?e.snapshot?.hub.places.find(l=>l.id===n)?.name:void 0,{text:i,own:a}=cn(t,s?n:null),o=i||`no sensors, so ${t.name} counts as asleep`;return s?a?`In ${s}: ${o}.`:`In ${s}, the same as Everywhere: ${o}.`:`${o}.`}function si(e,t){let n=e.mayChange(t),s=t.asleep_config,i=e.snapshot?.hub.places??[],a=e.val("place",t.defaults.place)??null,o=[...i].sort((d,h)=>+(h.id===a)-+(d.id===a)),l=(d,h,u,m,g)=>r`<button class="row rowbtn" data-asleep=${d??"everywhere"} ?disabled=${!n} @click=${()=>dn(e,t,d)}>
      <span class="dk">${p(d?"pin":"bed","acc")}</span>
      <span class="rl">
        <span class="pn">${h} ${g?r`<span class="tag on">${g}</span>`:f}</span>
        <span class="s">${u}</span>
        ${m?r`<span class="s2 warn">${m}</span>`:f}
      </span>
      ${n?p("chev"):f}
    </button>`,c=vt(s.text,s.config)||`No sensors: ${t.name} counts as asleep`;return r`${l(null,"Everywhere",c,s.error,a&&s.config.places[a]?"":"In use")}
    ${o.map(d=>{let h=s.config.places[d.id],u=h?vt(s.places[d.id]?.text??[],h)||`No sensors: ${t.name} counts as asleep here`:"Same as Everywhere";return l(d.id,d.name,u,h?s.places[d.id]?.error??null:null,d.id===a?`${t.name} is here`:"")})}`}function dn(e,t,n){if(!e.mayChange(t))return;let s=t.asleep_config.config,i=n?s.places[n]:void 0,a=i??s;e.asleepDraft={person:t.id,place:n,own:!n||!!i,condition:a.condition,conditions:structuredClone(a.conditions),check:null},e.sheet="asleep",kt(e)}function un(e){let t=e.asleepDraft?.person;return t?e.people.find(n=>n.id===t):void 0}function ln(e,t){e.asleepDraft&&(e.asleepDraft={...e.asleepDraft,...t},kt(e))}function ii(e,t){let n=un(e);if(t.own||!n)return{condition:t.condition,conditions:t.conditions};let s=n.asleep_config.config;return{condition:s.condition,conditions:s.conditions}}var ni;function kt(e){return window.clearTimeout(ni),new Promise(t=>{ni=window.setTimeout(async()=>{let n=e.asleepDraft;if(!n)return t();let s=ii(e,n);if(!s.conditions.length)return e.asleepDraft={...n,check:"Right now: asleep (no sensors)."},t();try{let i=await e.hass?.callWS({type:"wakeup/conditions/check",person:n.person,conditions:s}),a=e.asleepDraft;if(i&&a&&a.conditions===n.conditions&&a.condition===n.condition&&a.own===n.own){let o=i.items.filter(d=>d.result===null).map(d=>d.text),l=i.result?"asleep":"not asleep",c=o.length?`. Unknown, left out: ${S(o)}`:"";e.asleepDraft={...a,check:`Right now: ${l}${i.assumed?" (assumed)":""}${c}.`}}}catch(i){let a=i&&typeof i=="object"&&"message"in i?String(i.message):"";e.asleepDraft&&(e.asleepDraft={...e.asleepDraft,check:`Home Assistant refuses it: ${a}`})}t()},mo)})}function po(e,t){let n={condition:t.condition,conditions:structuredClone(t.conditions)},s=structuredClone(e.places);return t.place?(t.own?s[t.place]=n:delete s[t.place],{condition:e.condition,conditions:structuredClone(e.conditions),places:s}):{...n,places:s}}async function go(e){let t=e.asleepDraft,n=un(e);if(!t||!n)return;let s=po(n.asleep_config.config,t);await e.call("wakeup/asleep/set",{person:n.id,asleep:s})&&(e.closeSheet(),e.toast("Asleep saved"))}function ai(e){let t=e.asleepDraft,n=un(e);if(!t||!n)return r``;let s=t.place?e.snapshot?.hub.places.find(o=>o.id===t.place):void 0,i=s?` in ${s.name}`:"",a=ii(e,t);return r`<div class="ebar sh">
      <button class="lnk" @click=${()=>e.closeSheet()}>Cancel</button>
      <h2 class="clip">${s?`Asleep in ${s.name}`:"Asleep everywhere"}</h2>
      <button class="lnk strong" data-action="save-asleep" @click=${()=>{go(e)}}>Save</button>
    </div>
    <div class="form-sheet">
      <div class="s">
        ${s?`While ${n.name} is in ${s.name}, these say ${n.name} is asleep.`:`These say ${n.name} is asleep wherever no place has its own.`}
        Alarms ring only while asleep, unless an alarm says otherwise.
      </div>
      ${s?A([{value:"same",label:"Same as Everywhere"},{value:"own",label:"Its own sensors"}],t.own?"own":"same",o=>{let l=n.asleep_config.config;o==="own"&&!t.own?ln(e,{own:!0,condition:l.condition,conditions:structuredClone(l.conditions)}):o==="same"&&ln(e,{own:!1})},"Which sensors"):f}
      ${t.own?j(e,n,a,"asleep",o=>ln(e,{condition:o.condition,conditions:o.conditions}),[],`No sensors: ${n.name} counts as asleep${i}, so alarms ring.`):j(e,n,a,"asleep",null,[],`No sensors: ${n.name} counts as asleep, so alarms ring.`)}
      <div class="s">Entity states only: a focus, a bed sensor, a helper. A zone or a time belongs in conditions.</div>
      ${t.check?r`<div class="s now" data-check>${t.check}</div>`:f}
      <div class="s">When no sensor can be read, ${_(n.name)} "Ring when asleep is unknown" decides.</div>
    </div>`}var fn=new Set(["entity","number","boolean","select","text","time","duration","color_temp"]),vo=6,pn={action:"",target:{},data:{}};function Ve(e,t){let[n,s]=t.split(".");return n&&s?e.hass?.services?.[n]?.[s]:void 0}function Be(e,t){try{return e.hass?.localize?.(t)||""}catch{return""}}var oi=!1;function wo(e){oi||!e.hass?.loadBackendTranslation||(oi=!0,e.hass.loadBackendTranslation("services").then(()=>e.requestUpdate(),()=>{}))}function gn(e,t){let[n,s]=t.split(".");return Ve(e,t)?.name||Be(e,`component.${n}.services.${s}.name`)||t}function hn(e,t){let[n,s]=t.split(".");return Ve(e,t)?.description||Be(e,`component.${n}.services.${s}.description`)}function ko(e){return!!e.response&&e.response.optional===!1}function bo(e){let t=[];for(let[n,s]of Object.entries(e.hass?.services??{}))for(let[i,a]of Object.entries(s)){if(ko(a))continue;let o=`${n}.${i}`;t.push({value:o,name:gn(e,o),detail:o,words:`${n} ${hn(e,o)}`})}return t}function bt(e,t){let[n,s]=t.split("."),i=`component.${n}.services.${s}.fields`,a=[],o=l=>{for(let[c,d]of Object.entries(l??{}))d.fields&&!d.selector?o(d.fields):a.push({...d,key:c,name:d.name||Be(e,`${i}.${c}.name`)||c.replace(/_/g," "),description:d.description||Be(e,`${i}.${c}.description`)})};return o(Ve(e,t)?.fields),a}function $t(e){return Object.keys(e.selector??{})[0]??""}function $o(e,t){return e.selector?.[t]??{}}function li(e){return(Array.isArray(e)?e:e?[e]:[]).flatMap(n=>{let s=n?.domain;return Array.isArray(s)?s:s?[s]:[]})}function ci(e){if(e.kind!=="service")return e.entities;let t=[e.call?.target.entity_id,e.call?.data.entity_id].flatMap(n=>Array.isArray(n)?n:n?[n]:[]);return[...new Set(t.filter(n=>typeof n=="string"))]}function di(e,t){if(!t?.action)return"Choose an action first";let n=Ve(e,t.action);if(!n)return`${t.action} is not an action in this home`;let s=Object.values(t.target).flat();if(n.target&&!s.length&&n.target.entity)return"Choose what it acts on";for(let i of bt(e,t.action)){if(!i.required)continue;if(!fn.has($t(i)))return`${i.name??i.key} cannot be set here: use a script for this action`;let a=t.data[i.key];if(a===void 0||a===""||Array.isArray(a)&&!a.length)return`Fill in ${i.name??i.key}`}return""}function mn(e,t,n){let s=e.actDraft;s&&(e.actDraft={...s,config:{...s.config,call:t,...n!==void 0?{name:n}:{}}})}function yo(e,t,n,s){let i={...t.data};s===void 0||s===""||Array.isArray(s)&&!s.length?delete i[n]:i[n]=s,mn(e,{...t,data:i})}function ui(e,t,n,s,i,a){let o=l=>!s.length||s.includes(l.split(".")[0]);return r`${n.length&&i?r`<div class="chips">
          ${n.map(l=>r`<button class="rep on" aria-label="Remove ${C(e.hass,l)}" @click=${()=>a(n.filter(c=>c!==l))}>
                ${C(e.hass,l)}<span class="x">${p("close")}</span>
              </button>`)}
        </div>`:f}
    <wk-entity-picker
      label=${t}
      .source=${e.states}
      .filter=${o}
      .exclude=${i?n:[]}
      .value=${i?"":n[0]??""}
      placeholder=${i&&n.length?"Add another":"Search"}
      @picked=${l=>{i&&(l.target.value=""),a(i?[...n.filter(c=>c!==l.detail.value),l.detail.value]:[l.detail.value])}}
    ></wk-entity-picker>`}function ri(e,t,n,s,i,a){return r`<span class="numunit">
    <input class="in short num" inputmode="decimal" aria-label=${e} placeholder=${i!==void 0&&a!==void 0?`${i}\u2013${a}`:""}
      .value=${typeof t=="number"?String(t):""}
      @change=${o=>{let l=o.target.value.trim(),c=Number(l);l===""||Number.isNaN(c)?s(void 0):s(Math.min(a??1/0,Math.max(i??-1/0,c)))}} />${n?r`<span class="s">${n}</span>`:f}</span>`}function xo(e,t,n){let s=$t(n),i=$o(n,s),a=n.name??n.key,o=t.data[n.key],l=o??n.default,c=u=>yo(e,t,n.key,u),d=r`<span class="lbl">${a}${n.required?"":" (optional)"}</span>`,h=n.description?r`<div class="s">${n.description}</div>`:f;switch(s){case"entity":{let u=!!i.multiple,m=(Array.isArray(o)?o:o?[o]:[]).map(String);return r`<div class="anyf">${d}${ui(e,a,m,li(i.filter??(i.domain?[{domain:i.domain}]:[])),u,g=>c(u?g:g[0]))}
        ${!u&&!n.required&&m.length?r`<button class="lnk start" @click=${()=>c(void 0)}>Clear ${a}</button>`:f}${h}</div>`}case"boolean":return r`<div class="anyf"><div class="f row0 tight"><span class="pn">${a}</span>${M(l===!0,a,u=>c(u))}</div>${h}</div>`;case"number":case"color_temp":{let u=s==="color_temp"?i.unit==="mired"?"mired":"K":String(i.unit_of_measurement??""),m=typeof i.min=="number"?i.min:typeof i.min_kelvin=="number"?i.min_kelvin:void 0,g=typeof i.max=="number"?i.max:typeof i.max_kelvin=="number"?i.max_kelvin:void 0;return r`<div class="anyf">${d}${ri(a,o,u,c,m,g)}${h}</div>`}case"select":{let u=typeof i.translation_key=="string"?i.translation_key:"",m=t.action.split(".")[0],g=w=>u&&Be(e,`component.${m}.selector.${u}.options.${w}`)||w.replace(/_/g," "),v=(i.options??[]).map(w=>typeof w=="object"&&w?{value:String(w.value),label:String(w.label??w.value)}:{value:String(w),label:g(String(w))});if(i.multiple){let w=Array.isArray(o)?o.map(String):[];return r`<div class="anyf">${d}<div class="chips">
            ${v.map(k=>{let N=w.includes(k.value);return r`<button class="rep ${N?"on":""}" aria-pressed=${N?"true":"false"} @click=${()=>c(N?w.filter($=>$!==k.value):[...w,k.value])}>${k.label}</button>`})}
          </div>${h}</div>`}return v.length<=vo?r`<div class="anyf">${d}<div class="chips" role="radiogroup" aria-label=${a}>
            ${v.map(w=>{let k=o===w.value;return r`<button class="rep ${k?"on":""}" role="radio" aria-checked=${k?"true":"false"} @click=${()=>c(k&&!n.required?void 0:w.value)}>${w.label}</button>`})}
          </div>${h}</div>`:r`<div class="anyf">${d}${I(typeof o=="string"?o:"",[{value:"",label:n.required?"Choose":"Not set"},...v],w=>c(w||void 0),a)}${h}</div>`}case"time":{let u=`${a}${n.required?"":" (optional)"}`;return r`<div class="anyf">${te(u,typeof o=="string"?o:"07:00",m=>c(`${m}:00`))}
        ${o===void 0?r`<div class="s">Not set: change the time to send one.</div>`:n.required?f:r`<button class="lnk start" @click=${()=>c(void 0)}>Clear the time</button>`}${h}</div>`}case"duration":{let u=o&&typeof o=="object"?o:{},m=(g,v,w)=>ri(`${a}, ${g}`,u[g]??(o?0:void 0),v,k=>{let N={hours:u.hours??0,minutes:u.minutes??0,seconds:u.seconds??0,[g]:Math.min(w,Math.max(0,Math.round(k??0)))};c(N.hours||N.minutes||N.seconds?N:void 0)});return r`<div class="anyf">${d}<div class="durrow">${m("hours","h",999)}${m("minutes","min",59)}${m("seconds","s",59)}</div>${h}</div>`}case"text":{let u=typeof o=="string"?o:"",m=typeof n.example=="string"?n.example:"",g=v=>c(v.target.value);return r`<div class="anyf">${d}${i.multiline?r`<textarea class="in area" aria-label=${a} placeholder=${m} .value=${u} @input=${g}></textarea>`:r`<input class="in" aria-label=${a} placeholder=${m} .value=${u} @input=${g} />`}${h}</div>`}default:return f}}function Ao(e,t){let n=t.action?bt(e,t.action):[],s=t.target.entity_id??[],i=l=>typeof l=="string"&&e.hass?.states?.[l]?C(e.hass,l):typeof l=="object"?JSON.stringify(l):String(l),a=l=>Array.isArray(l)?l.map(i).join(", "):i(l),o=Object.entries(t.data).filter(([,l])=>l!=null&&l!=="");return r`<div class="anyro" data-readonly="any-action">
    <span class="lbl">Action</span>
    <div class="pn">${t.action?gn(e,t.action):"None"}</div>
    ${t.action?r`<div class="s"><span class="num">${t.action}</span></div>`:f}
    ${s.length?r`<span class="lbl">Acts on</span><div class="s">${s.map(l=>C(e.hass,l)).join(", ")}</div>`:f}
    ${o.map(([l,c])=>r`<span class="lbl">${n.find(d=>d.key===l)?.name??l}</span><div class="s">${a(c)}</div>`)}
  </div>`}function fi(e,t){wo(e);let n=t.config.call??pn;if(!e.admin)return Ao(e,n);let s=n.action?Ve(e,n.action):void 0,i=n.action?bt(e,n.action):[],a=i.filter(u=>!fn.has($t(u))),o=a.filter(u=>u.required),l=li(s?.target?.entity),c=n.target.entity_id??[],d=Object.entries(n.target).filter(([u,m])=>u!=="entity_id"&&m?.length),h=s?Object.keys(n.data).filter(u=>!i.some(m=>m.key===u)):[];return r`<span class="lbl">Action</span>
    <wk-entity-picker
      label="Action"
      .items=${bo(e)}
      .value=${n.action}
      placeholder="Search actions"
      @picked=${u=>{let m=u.detail.value;if(m===n.action)return;let g=gn(e,m),v=Object.fromEntries(bt(e,m).filter(w=>w.required&&w.default!==void 0).map(w=>[w.key,w.default]));mn(e,{action:m,target:{},data:v},t.config.name.trim()?void 0:g.slice(0,40))}}
    ></wk-entity-picker>
    ${n.action&&!s?r`<div class="s warn">${n.action} is not an action in this home now.</div>`:f}
    ${s?r`<div class="s"><span class="num">${n.action}</span>${hn(e,n.action)?` \xB7 ${hn(e,n.action)}`:""}</div>`:f}
    ${s?.target?r`<div class="anyf"><span class="lbl">Acts on</span>
          ${ui(e,"Acts on",c,l,!0,u=>mn(e,{...n,target:{...n.target,entity_id:u}}))}
          ${d.length?r`<div class="s">Also ${d.map(([u,m])=>`${m?.length} ${u.replace("_id","")}${m?.length===1?"":"s"}`).join(", ")}, set elsewhere.</div>`:f}
        </div>`:f}
    ${i.filter(u=>fn.has($t(u))).map(u=>xo(e,n,u))}
    ${o.length?r`<div class="s warn">${o.map(u=>u.name??u.key).join(", ")} cannot be set here: use a script for this action.</div>`:f}
    ${a.length&&!o.length?r`<div class="s">Not shown: ${a.map(u=>u.name??u.key).join(", ")}. Use a script to set ${a.length===1?"it":"them"}.</div>`:f}
    ${h.length?r`<div class="s">Kept as saved: ${h.join(", ")}.</div>`:f}`}var _o=720,vn="__custom";function wn(e){return e.when??(e.offset>0?"always":"asleep")}function kn(e,t){return t.whenKind==="trigger"&&T(e,t.trigger)?.config.kind==="event"}function So(e,t,n){return n?"set"in n?t.condition_sets.find(s=>s.config.id===n.set)?.config.name??"a deleted set":n.conditions.length>1?O(n.conditions.length,"condition"):n.conditions[0]?G(e,n.conditions[0]):"":""}function To(e,t,n,s=!1){let i=wn(n)==="asleep"?"only while asleep":"always",a=So(e,t,n.conditions);return[_e(s&&n.offset<0?0:n.offset),i,a].filter(Boolean).join(" \xB7 ")}function mi(e,t){return t.actions.map(n=>({entry:n,view:e.actions.find(s=>s.config.id===n.action)})).filter(n=>!!n.view)}function pi(e,t){let n=mi(e,t).map(s=>s.view.config.name);return n.length?n.join(", "):"No actions"}function gi(e,t,n){let s=t.actions.filter(a=>!n.actions.some(o=>o.action===a.config.id)),i=s.length?r`<button class="lnk" data-action="add-alarm-action" @click=${()=>e.sheet="pick-action"}>+ Add action</button>`:f;return!e.cols||!bn(t,n).length?i:r`<span class="links">
    <button class="lnk" data-action="copy-actions" aria-label="Copy actions from another alarm" @click=${()=>e.sheet="copy-actions"}>
      Copy
    </button>
    ${s.length?r`<span class="dot-sep" aria-hidden="true">·</span>${i}`:f}
  </span>`}function bn(e,t){return e.alarms.filter(n=>n.config.id!==t.id&&n.config.actions.length)}function vi(e,t,n){let s=mi(t,n),i=e.cols?[]:bn(t,n),a=e.snapshot?.hub.places??[],o=e.val("place",t.defaults.place)??null,l=ei(s,u=>u.view.config.places,a,o),c=l.length>1||l.some(u=>u.place!==null),d=({entry:u,view:m})=>r`<button class="row rowbtn" data-entry=${u.action} @click=${()=>$n(e,u,!1)}>
      <span class="dk">${p(He(m.config),"acc")}</span>
      <span class="rl">
        <span class="pn">${m.config.name}</span>
        <span class="s">${To(e,t,u,kn(e,n))}</span>
        ${m.on?f:r`<span class="s2 warn">Paused for every alarm (Actions)</span>`}
      </span>
      ${p("chev")}
    </button>`,h=o?a.find(u=>u.id===o)?.name:void 0;return r`<div class="card" data-section="actions">
      ${l.map(u=>{let m=o&&h&&!ti(u.items[0]?.view.config.places,o);return r`${c?r`<div class="row grp ${m?"off":""}" data-group=${u.place??"every"}>
                <span class="s">${u.title}${o&&h&&!m&&u.place?` \xB7 ${t.name} is here`:""}${m?` \xB7 skipped while ${t.name} is in ${h}`:""}</span>
              </div>`:f}
          ${u.items.map(d)}`})}
      ${s.length?f:r`<div class="row s">
            ${t.actions.length?"No actions for this alarm.":"No actions yet: make them in Actions (lights, covers, heating)."}
          </div>`}
    </div>
    ${i.length?r`<button class="lnk below" data-action="copy-actions" @click=${()=>e.sheet="copy-actions"}>
          ${p("copy")} Copy actions from another alarm
        </button>`:f}`}function $n(e,t,n){e.entDraft={entry:structuredClone(t),added:n},e.sheet="alarm-action"}function Se(e,t){let n=e.entDraft;n&&(e.entDraft={...n,entry:{...n.entry,...t}})}function hi(e,t=!1){let n=e.entDraft,s=e.draft;if(!n||!s)return;let i=n.entry.action,a;t?a=s.actions.filter(o=>o.action!==i):s.actions.some(o=>o.action===i)?a=s.actions.map(o=>o.action===i?n.entry:o):a=[...s.actions,n.entry],e.draft={...s,actions:a},e.closeSheet()}function Co(e,t,n,s,i){let a=wn(s)==="asleep",o=s.conditions,l=o?"set"in o?`the set ${t.condition_sets.find($=>$.config.id===o.set)?.config.name??"(deleted)"} holds`:o.conditions.length?o.conditions.length===1?G(e,o.conditions[0]):o.condition==="and"?"its conditions hold":"one of its conditions holds":"":"",c=wi(t,n,s),d=c.always?"":c.label.replace(/^This alarm's/,"this alarm's").replace(/^The alarm/,"the alarm"),h=[a?d:"",l].filter(Boolean),u=h.length?` if ${h.join(" and ")}`:"",m=kn(e,n),g=m&&s.offset<0?0:s.offset,v=m?null:ut(e,t,n),w;if(v===null)w=g?`Runs ${_e(g)}`:"Runs when the alarm rings";else{let $=v+g*6e4;w=`Runs at ${R($,e.zone)} ${$e(new Date($).toISOString(),e.now,e.zone)}`}let k=i?.config,N=k?.kind==="light"&&k.fade?k.fade.minutes?` The fade takes ${F(k.fade.minutes)}.`:g<0?` The fade takes the ${F(-g)}.`:" The fade takes 15 min.":"";return`${w}${u}.${N}${a&&!c.always?"":" It runs even when the alarm does not ring."}`}function wi(e,t,n){let s=Js(t.conditions,e.default_conditions,e.condition_sets);return Zs(e.name,t.ring_asleep,s,n.offset>0)}function Po(e,t,n,s){if(!s)return[];let i=n.conditions,a=i===null?t.condition_sets.filter(h=>h.default).flatMap(h=>h.config.conditions):"none"in i?[]:"set"in i?t.condition_sets.find(h=>h.config.id===i.set)?.config.conditions??[]:i.conditions,o=[...n.ring_asleep?cn(t,e.val("place",t.defaults.place)??null).entry.conditions:[],...a],l=h=>{if(h.condition==="not")return(h.conditions??[]).flatMap(l);let u=h.entity_id;return(Array.isArray(u)?u:[u]).filter(m=>typeof m=="string"&&!!m)},c=ci(s.config),d=o.flatMap(l).filter(h=>c.includes(h));return[...new Set(d)].map(h=>C(e.hass,h))}function ki(e){let t=e.entDraft,n=e.person,s=e.draft;if(!t||!n||!s)return r``;let i=t.entry,a=n.actions.find($=>$.config.id===i.action),o=a?.config.name??"Action",l=s.name.trim()||(s.whenKind==="trigger"?T(e,s.trigger)?.config.label??"this alarm":"this alarm"),c=kn(e,s),d=i.offset<0?"before":i.offset>0?"after":"at",h=Math.abs(i.offset)||15,u=i.conditions,m=u?"set"in u?u.set:vn:"",g=u&&!("set"in u)?u:null,v=u&&"set"in u?n.condition_sets.find($=>$.config.id===u.set):void 0,w=s.actions.map($=>$.action),k=Po(e,n,s,a),N=e.ui.entrySetName;return r`<div class="ebar sh">
      <button class="lnk" @click=${()=>e.closeSheet()}>Cancel</button>
      <h2 class="clip">${o} in ${l}</h2>
      <button class="lnk strong" data-action="done-entry" @click=${()=>hi(e)}>${t.added?"Add":"Done"}</button>
    </div>
    <div class="form-sheet">
      <div class="s">${a?Fe(a):"This action was deleted."} (set in Actions).</div>
      <span class="lbl">When</span>
      ${A([{value:"before",label:"Before",disabled:c},{value:"at",label:"At the alarm"},{value:"after",label:"After"}],c&&d==="before"?"at":d,$=>Se(e,{offset:$==="at"?0:$==="before"?-h:h}),"When it runs")}
      ${d!=="at"&&!(c&&d==="before")?P(Math.abs(i.offset),`${o}: minutes ${d} the alarm`,1,_o,5,$=>Se(e,{offset:d==="before"?-$:$}),"min"):f}
      ${c?r`<div class="s">The alarm waits for an event, so nothing can run before it.</div>`:f}
      <span class="lbl">Only when</span>
      ${(()=>{let $=wi(n,s,i),ae=wn(i)==="asleep";return r`<button class="chk gate" role="checkbox" aria-checked=${ae?"true":"false"} data-action="entry-asleep"
          @click=${()=>Se(e,{when:ae?"always":"asleep"})}>
          ${p(ae?"check":"box",ae?"acc":"")}
          <span class="rl"><span class="pn">${$.label}</span>${$.detail?r`<span class="s">${$.detail}</span>`:f}</span>
        </button>`})()}
      ${k.length?r`<div class="s">${p("info")} ${o} changes ${S(k)}, so the alarm checks ${k.length===1?"it":"them"} once, just
            before ${o} runs.</div>`:f}
      ${I(m,[{value:"",label:"No extra conditions"},...n.condition_sets.map($=>({value:$.config.id,label:$.config.name})),{value:vn,label:"Custom for this action"},...u&&"set"in u&&!v?[{value:u.set,label:"A deleted set"}]:[]],$=>Se(e,{conditions:$===""?null:$===vn?structuredClone(g??{condition:"and",conditions:v?.config.conditions??[]}):{set:$}}),"Extra conditions")}
      ${u&&"set"in u&&!v?r`<div class="s warn">${p("info")} This set was deleted: choose another one.</div>`:f}
      ${v?j(e,n,v.config,"entry",null,w,"No conditions: always true."):f}
      ${g?r`${j(e,n,g,"entry",$=>Se(e,{conditions:$}),w,"No extra conditions yet.")}
            ${g.conditions.length?N==null?r`<button class="lnk" data-action="entry-save-set" @click=${()=>e.setUi("entrySetName","")}>Save as a named set</button>`:r`<div class="namerow">
                    <input class="in" maxlength="40" aria-label="Name of the new set" placeholder="Name of the set" .value=${N}
                      @input=${$=>e.setUi("entrySetName",$.target.value)} />
                    <button class="btn" @click=${async()=>{let $=await mt(e,n,N,g);$&&(Se(e,{conditions:{set:$}}),e.setUi("entrySetName",null))}}>Save</button>
                  </div>`:f}`:f}
      <div class="s now">${Co(e,n,s,i,a)}</div>
      ${t.added?f:r`<button class="danger" data-action="remove-entry" @click=${()=>hi(e,!0)}>${p("trash")} Remove from this alarm</button>`}
    </div>`}function bi(e){let t=e.person,n=e.draft;if(!t||!n)return r``;let s=bn(t,n),i=a=>{let o=a.config.actions.filter(d=>t.actions.some(h=>h.config.id===d.action)),l=new Set(o.map(d=>d.action)),c=e.draft;c&&(e.draft={...c,actions:[...c.actions.filter(d=>!l.has(d.action)),...structuredClone(o)]},e.closeSheet(),e.toast(`Copied ${O(o.length,"action")} from ${a.config.name||"the alarm"}`))};return r`<div class="card flat picklist">
      ${s.map(a=>{let o=a.config.actions.map(l=>{let c=t.actions.find(d=>d.config.id===l.action);return c?`${c.config.name} (${_e(l.offset)})`:null}).filter(l=>!!l);return r`<button class="row rowbtn" data-copy=${a.config.id} @click=${()=>i(a)}>
          <span class="dk">${p("alarm")}</span>
          <span class="rl"><span class="pn">${a.config.name||"Alarm"}</span><span class="s">${o.join(", ")}</span></span>
          ${p("copy")}
        </button>`})}
    </div>
    <div class="hint">Each action comes with its time, whether it runs only while asleep, and its conditions. An action this alarm has
      already is replaced by the copy.</div>`}var Eo={critical:!0,title:"{alarm}",message:"Wake up, it is {time}",buttons:["snooze","stop"],final_note:!0,awake_text:"Finally! Good morning.",timeout_text:"No response after {minutes} min"},$i=30;function Ke(e){let t=Eo;return{critical:e?.critical??t.critical,title:e?.title||t.title,message:e?.message||t.message,buttons:e?.buttons??t.buttons,final_note:e?.final_note??t.final_note,awake_text:e?.awake_text||t.awake_text,timeout_text:e?.timeout_text||t.timeout_text}}function yn(e,t){return e.replace(/\{(\w+)\}/g,(n,s)=>t[s]??n)}function yi(e){let t=e.filter(s=>typeof s=="number"&&s>0),n=t.length?Math.max(...t):0;return n<=$i?$i:Math.ceil(n)}function xi(e,t,n,s){if(e&&e!=="random")return[e];for(let i of[t,n,s]){let a=i.filter(o=>o);if(a.length)return[...new Set(a)]}return[]}function xn(e,t,n){let s=[];return e.includes("snooze")&&n&&t>0&&s.push(`Snooze ${t} min`),e.includes("stop")&&s.push("Stop"),s}function Ai(e,t){let n=xn(e.buttons,1,!0).map(i=>i.replace(/ \d+ min$/,"")),s=[e.critical?"Critical alert":"Not critical",n.length?n.join(" and "):"No buttons",t];return e.final_note||s.push("No final note"),s.join(" \xB7 ")}var An="/api/media_source/local_source/upload",Do=20*1024*1024;function Ge(e){if(typeof e=="string")return r`<p>${e}</p>`;if(Array.isArray(e))return r`<ol>
      ${e.filter(t=>typeof t=="string").map(t=>r`<li>${t}</li>`)}
    </ol>`;if(e&&typeof e=="object"){let t=Object.entries(e),n=t.filter(([i,a])=>i==="steps"&&Array.isArray(a)),s=t.filter(([,i])=>typeof i=="string");return r`${n.map(([,i])=>Ge(i))}${s.map(([,i])=>Ge(i))}`}return f}async function Wo(e,t){let n=e.hass;if(!n)throw new Error("Not connected");if(n.fetchWithAuth)return n.fetchWithAuth(An,{method:"POST",body:t});let s=n.hassUrl?n.hassUrl(An):An,i=n.auth?.data?.access_token??"";return fetch(s,{method:"POST",body:t,headers:{Authorization:`Bearer ${i}`}})}async function Ro(e,t,n){if(!t.folder_id)return;for(let i of n){let a=i.name.lastIndexOf("."),o=a>=0?t.types[i.name.slice(a).toLowerCase()]:void 0;if(!o){e.toast(`${i.name} is not a sound file Wake-up knows`);continue}if(i.size>Do){e.toast(`${i.name} is larger than 20 MB`);continue}e.setUi("uploading",i.name);let l=new FormData;l.append("media_content_id",t.folder_id),l.append("file",new File([i],i.name,{type:o}));try{let c=await Wo(e,l);c.ok?e.toast(`Uploaded ${i.name}`):e.toast(`Upload of ${i.name} failed (${c.status})`)}catch(c){e.toast(`Upload of ${i.name} failed: ${he(c)}`)}}e.setUi("uploading",null),await e.loadSounds();let s=e.sounds;if(s?.ffmpeg_ok)for(let i of n){let a=s.files.find(o=>o.name===i.name);a&&!a.iphone_ok&&await Ti(e,a,!0)}}async function Ti(e,t,n=!1){e.setUi("copying",t.name);let s=await e.call("wakeup/sounds/iphone_copy",{name:t.name});e.setUi("copying",null),s&&e.toast(`${n?"Uploaded; made":"Made"} ${typeof s.name=="string"?s.name:"an iPhone copy"}`),await e.loadSounds()}async function No(e,t){e.setUi("confirm",null);try{await e.hass?.callWS({type:"media_source/local_source/remove",media_content_id:t.media_id}),e.toast(`Deleted ${t.name}`)}catch(n){e.toast(he(n))}await e.loadSounds()}async function _i(e,t,n){let s=n.trim();if(!s||s===t.name){e.setUi("rename",null);return}let i=await e.call("wakeup/sounds/rename",{name:t.name,new_name:s});i&&(e.setUi("rename",null),e.toast(`Renamed to ${typeof i.name=="string"?i.name:s}`),await e.loadSounds())}function Mo(e){let t=[r`${Ss(e.seconds)}`,r`${Ts(e.size)}`];return e.iphone_ok&&t.push(r`iPhone ready`),e.playable?e.iphone_ok||t.push(r`Speakers only`):t.push(r`iPhones only`),r`${t.map((n,s)=>r`${s?" \xB7 ":""}${n}`)}`}function Ci(e,t){let n=t.name.replace(/\.[^.]+$/,"");return e.files.find(s=>s.name===`${n} iPhone.wav`)}async function zo(e,t,n){if(e.ui.help===n.name){e.setUi("help",null);return}!n.iphone_ok&&!Ci(t,n)&&e.admin&&t.ffmpeg_ok&&await Ti(e,n),e.setUi("help",n.name)}function Io(e,t,n,s){let i=n.iphone_ok?n:Ci(t,n);return r`<div class="help">
    <b>For iPhone</b>
    ${i?r`${i===n?f:r`<p>An iPhone cannot play ${n.name.replace(/^.*\./,"")}: import <strong>${i.name}</strong>, the whole sound as .wav.</p>`}
          <a class="btn small" href=${i.url} download=${i.name}>${p("download")} Download ${i.name}</a>
          ${Ge(s)}
          <p>Then choose ${i.name} as the sound for the iPhone here.</p>`:r`<p class="warn">This format plays the default sound on an iPhone.</p>
          <p>
            ${e.admin?t.ffmpeg_ok?"The iPhone copy could not be made; try again.":"No ffmpeg in Home Assistant: convert it to .wav on a computer, then upload it.":"An admin can make an iPhone copy here."}
          </p>`}
  </div>`}function Lo(e,t,n){let s=e.admin,i=e.ui.playing===n.name,a=e.ui.help===n.name,o=e.ui.rename===n.name,l=e.ui.confirm===n.name,c=t.help.iphone;return r`<div class="item"><div class="row snd">
      <button
        class="pl"
        aria-label="${i?"Stop":"Play"} ${n.name}"
        ?disabled=${!n.url}
        @click=${()=>e.play(n.name,n.url)}
      >
        ${p(i?"pause":"play")}
      </button>
      <div class="rl">
        ${o?r`<input
              class="in"
              aria-label="New name for ${n.name}"
              .value=${n.name}
              @keydown=${d=>{d.key==="Enter"&&_i(e,n,d.target.value),d.key==="Escape"&&e.setUi("rename",null)}}
            />
            <div class="exp-btns">
              <button
                class="btn"
                @click=${d=>{let h=d.target.closest(".rl")?.querySelector("input");_i(e,n,h?.value??"")}}
              >
                Rename
              </button>
              <button class="btn ghost" @click=${()=>e.setUi("rename",null)}>Cancel</button>
            </div>
            ${c?r`<div class="s">${Ge(c.rename_note)}</div>`:f}`:r`<span class="pn">${n.name}</span>
              <span class="s">${Mo(n)}</span>
`}
        ${l?r`<div class="exp-btns">
              <button class="btn danger-btn" @click=${()=>{No(e,n)}}>Delete the file</button>
              <button class="btn ghost" @click=${()=>e.setUi("confirm",null)}>Keep</button>
            </div>`:f}
        ${c&&!o?r`<button
              class="lnk small"
              data-action="for-iphone"
              aria-expanded=${a?"true":"false"}
              ?disabled=${e.ui.copying===n.name}
              @click=${()=>{zo(e,t,n)}}
            >
              ${p("phone")} ${e.ui.copying===n.name?"Making an iPhone copy\u2026":"For iPhone"}
              ${e.ui.copying===n.name?f:p(a?"up":"down")}
            </button>`:f}
      </div>
      ${s&&!o?r`<span class="snd-acts">
            <button class="ib" aria-label="Rename ${n.name}" @click=${()=>e.setUi("rename",n.name)}>
              ${p("edit")}
            </button>
            <button class="ib" aria-label="Delete ${n.name}" @click=${()=>e.setUi("confirm",n.name)}>
              ${p("trash")}
            </button>
          </span>`:f}
    </div>
    ${a&&c&&!o?Io(e,t,n,c):f}</div>`}function Oo(e,t){let n=Object.keys(t.types).map(o=>o.replace(".","")),s=[...Object.keys(t.types),"audio/*"].join(","),i=typeof e.ui.uploading=="string",a=o=>{o?.length&&Ro(e,t,[...o])};return r`<label
    class="up ${e.ui.drag?"drag":""}"
    @dragover=${o=>{o.preventDefault(),e.ui.drag||e.setUi("drag",!0)}}
    @dragleave=${()=>e.setUi("drag",!1)}
    @drop=${o=>{o.preventDefault(),e.setUi("drag",!1),a(o.dataTransfer?.files)}}
  >
    ${p("upload")}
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
  </label>`}async function Si(e,t){await e.call("wakeup/hub/update",{changes:{typed:t}})}function Uo(e,t){let n=e.snapshot?.hub.typed??t.typed,s=e.ui.addTyped===!0,i=o=>{let l=o?.value.trim();l&&!n.includes(l)&&Si(e,[...n,l]),e.setUi("addTyped",!1)},a=Object.entries(t.help).filter(([o])=>o==="android");return r`${W("Sounds already on the devices",e.admin?r`<button class="lnk" @click=${()=>e.setUi("addTyped",!s)}>${p("plus")} Add name</button>`:f)}
    <div class="card pad">
      <div class="chips">
        ${n.map(o=>r`<span class="rep">
              ${o}
              ${e.admin?r`<button
                    class="x"
                    aria-label="Remove ${o}"
                    @click=${()=>{Si(e,n.filter(l=>l!==o))}}
                  >
                    ${p("close")}
                  </button>`:f}
            </span>`)}
        ${n.length?f:r`<span class="s">None yet.</span>`}
      </div>
      ${s?r`<div class="addline">
            <input
              class="in"
              aria-label="Name of a sound on the devices"
              placeholder="Name as on the device"
              @keydown=${o=>{o.key==="Enter"&&i(o.target),o.key==="Escape"&&e.setUi("addTyped",!1)}}
            />
            <button
              class="btn"
              @click=${o=>i(o.target.parentElement?.querySelector("input"))}
            >
              Add
            </button>
          </div>`:f}
      <div class="s helptext">${a.map(([,o])=>Ge(o))}</div>
    </div>`}function Pi(e,t){let n=e.sounds,s=r`<div id="wk-sounds">
    ${W("Sounds",r`<span class="links"
        >${n?.media_ok?r`<span class="lnk plain">${n.files.length} ${n.files.length===1?"file":"files"}</span>`:f}
        <button
          class="ib acc"
          data-action="sounds-help"
          aria-label="About sounds"
          ?disabled=${!n}
          @click=${()=>e.sheet="sounds-help"}
        >
          ${p("help")}
        </button></span
      >`)}
  </div>`;return n?r`
    ${s}
    ${n.reason_text?r`<div class="hint warnbox">${n.reason_text}</div>`:f}
    ${e.admin&&n.media_ok&&n.folder_id?Oo(e,n):f}
    ${n.media_ok?r`<div class="card list2">
          ${n.files.map(i=>Lo(e,n,i))}
          ${n.files.length?f:r`<div class="row s">No sounds in the Wake-up folder yet.</div>`}
        </div>`:f}
    ${Uo(e,n)}
  `:r`${s}<div class="card pad s">Loading sounds…</div>`}function Ei(e){let t=e.sounds,n=t?.help??{},s=n.iphone??{},i=Array.isArray(s.formats)?s.formats.map(String).join(", "):".wav, .caf or .aiff",a=typeof n.not_converted=="string"?n.not_converted:"Uploads are stored as they are: Wake-up does not convert them, except the iPhone copy.";return r`<div class="helpsheet">
    <p><b>${a}</b>${t?.ffmpeg_ok?" Home Assistant has ffmpeg, so a sound an iPhone cannot play gets an iPhone copy.":" Home Assistant has no ffmpeg now, so convert sounds for an iPhone on a computer."}</p>
    <p><b>iPhone</b> plays ${i} for critical alerts, at full length. Import custom sounds in the Companion app, under Notifications, Sounds.</p>
    <p>${typeof n.android=="string"?n.android:"Android phones play the sound chosen for the alarm channel on the phone."}</p>
    <p><b>Speakers</b> play the uploaded file as it is (mp3, wav, ogg, flac, m4a).</p>
    <p><b>Echo</b> plays Alexa's own sounds, not uploads (Devices, Alexa sound).</p>
    <button class="btn wide" @click=${()=>e.closeSheet()}>Got it</button>
  </div>`}var Ho={phone:"phone",media:"speaker",tts:"voice",siren:"siren",alexa:"speaker",script:"script"},Wi="Good morning {name}. It is {time}.",se=[{id:"amzn_sfx_church_bell_1x_02",label:"Church bell"},{id:"amzn_sfx_doorbell_chime_01",label:"Doorbell chime"},{id:"amzn_sfx_bell_short_chime_02",label:"Short chime"},{id:"amzn_sfx_trumpet_bugle_04",label:"Bugle"},{id:"amzn_sfx_rooster_crow_01",label:"Rooster"},{id:"amzn_sfx_birds_chirping_01",label:"Birds"},{id:"amzn_sfx_buzzer_small_01",label:"Buzzer"},{id:"amzn_sfx_clock_ticking_01",label:"Clock ticking"}];function Te(e){return e.config.way==="alexa"&&e.config.alexa_type==="sound"}function _n(e){return se.find(t=>t.id===e)?.label??e}function qe(e){return e.config.way==="phone"&&e.os==="android"}function Ri(e){let t=e.config.way;return t==="media"||t==="script"||t==="phone"&&e.os!=="android"}function Fo(e){return e.config.way==="phone"}function xt(e){let t=e.config.way;return t==="phone"?e.os==="ios"&&Ke(e.config.notify).critical:t==="media"||t==="tts"||t==="siren"||t==="alexa"}function Ni(e){if(e.config.way==="script")return"Volume: set in the script.";let t=Ke(e.config.notify).critical;return qe(e)?t?e.config.alarm_stream_max??!0?"Volume: alarm volume to full (Devices).":"Volume: the device's alarm volume.":"Volume: the phone's notification volume.":e.config.way==="phone"&&e.os==="ios"?"Volume: the phone's ringer (not a critical alert).":e.config.way==="phone"?"Volume: iPhones full, Android its alarm volume (add a phone itself for a slider).":"Volume: the device's own."}function Mi(e,t,n){if(qe(n))return{seconds:30,why:"Android plays the sound set on the device"};let s=e.snapshot?.hub,i=e.val(`ring_sound:${n.key}`,n.sound),a=s?.sounds??[],o=a.filter(u=>e.val(`sound_on:${u}`,t.sound_on[u]??!0)),l=xi(i,n.config.sounds??[],o,a),c=e.sounds?.files??[],d=yi(l.map(u=>c.find(m=>m.name===u)?.seconds??null)),h=l.length===1?`the length of ${B(l[0])}`:"the longest of the sounds it picks from (each ring waits for the sound it picked)";return{seconds:d,why:h}}function jo(e,t,n){let s=n.config.repeat_seconds;return`every ${s||Mi(e,t,n).seconds}\xA0s`}function Bo(e){switch(e.config.way){case"phone":return e.os==="ios"?"iPhone critical alert":e.os==="android"?e.config.open_view==="sound"?"Android alarm":"Android alarm, opens this view":e.target==="person"?"Every device of the person with the Companion app":"Phone notification";case"media":return"Media player plays a sound";case"tts":return"Speaks a message";case"siren":return"Siren";case"alexa":return e.config.alexa_type==="sound"?"Alexa sound":e.config.alexa_type==="tts"?"Alexa speaks":"Alexa announcement";case"script":return"Runs a script"}}function Vo(e,t){let n=[];qe(t)&&n.push("Sound set on the device");let s=e.val(`ring_sound:${t.key}`,t.sound);Ri(t)&&n.push(s==="random"?"Random sound":B(s));let i=e.val(`volume:${t.key}`,t.volume);return xt(t)&&i!==null&&n.push(`volume ${Math.round(i*100)}\xA0%`),t.config.way==="siren"&&t.config.tone&&n.push(`Tone: ${t.config.tone}`),Te(t)?n.push(_n(t.config.sounds?.[0]??se[0].id)):(t.config.way==="tts"||t.config.way==="alexa")&&n.push(`"${t.config.message??Wi}"`),n.join(" \xB7 ")}async function yt(e,t,n){return!!await e.call("wakeup/devices/set",{person:t.id,devices:n})}function J(e,t,n,s){let i=t.devices.map(a=>a.id===n.id?{...a.config,...s}:a.config);yt(e,t,i)}async function Ko(e,t,n){let s=t.devices.map(a=>a.config),i=t.devices.filter(a=>a.id!==n.id).map(a=>a.config);await yt(e,t,i)&&(e.setUi("device",null),e.undo(`Removed ${n.label}`,()=>{yt(e,t,s)}))}function Go(e,t,n){let s=e.admin,i=e.val(`volume:${n.key}`,n.volume),a=i===null?100:Math.round(i*100),o=e.snapshot?.hub,l=[{value:"random",label:"Random"},...(o?.sounds??[]).map(u=>({value:u,label:B(u)}))],c=e.val(`ring_sound:${n.key}`,n.sound),d=e.targets?.sirens.find(u=>u.entity===n.config.entity)?.tones??[],h=e.mayChange(t);return r`<div class="exp" id="dev-${n.id}">
    ${h?r`<label class="lbl" for="name-${n.id}">Name</label>
          <input
            id="name-${n.id}"
            class="in"
            maxlength="40"
            .value=${n.config.name??n.label}
            @change=${u=>{let m=u.target.value.trim();J(e,t,n,{name:m&&m!==n.label?m:m?n.config.name??null:null})}}
          />
          <div class="s">Wake-up's own name for this device; Home Assistant's name stays.${n.config.name?r` <button class="lnk inl" @click=${()=>J(e,t,n,{name:null})}>Use the usual name</button>`:f}</div>`:f}
    ${qe(n)&&s?r`<span class="lbl">When it rings</span>
          ${A([{value:"sound",label:"Sound only"},{value:"sound_view",label:"Sound and open the view"}],n.config.open_view??"sound_view",u=>J(e,t,n,{open_view:u}),"When it rings")}
          <div class="f row0 tight">
            <span class="s">Alarm volume to full before it rings</span>
            ${M(n.config.alarm_stream_max??!0,"Alarm volume to full",u=>J(e,t,n,{alarm_stream_max:u}))}
          </div>`:f}
    ${xt(n)?r`<label class="lbl" for="vol-${n.id}">Volume <span class="num">${a} %</span></label>
          <input
            id="vol-${n.id}"
            class="slider"
            type="range"
            min="0"
            max="100"
            step="5"
            .value=${String(a)}
            style="--val: ${a}%"
            @input=${u=>{let m=u.target;m.style.setProperty("--val",`${m.value}%`)}}
            @change=${u=>{let m=parseInt(u.target.value,10)/100;e.setSettings({volume:{[n.key]:m}},`volume:${n.key}`,m)}}
          />`:f}
    ${Ri(n)?r`<span class="lbl">Sound</span>
          ${I(c,l,u=>{e.setSettings({ring_sound:{[n.key]:u}},`ring_sound:${n.key}`,u)},"Sound")}`:f}
    ${s&&(n.config.way==="tts"||n.config.way==="alexa"&&!Te(n))?r`<label class="lbl" for="msg-${n.id}">Message</label>
          <input
            id="msg-${n.id}"
            class="in"
            .value=${n.config.message??Wi}
            @change=${u=>J(e,t,n,{message:u.target.value})}
          />
          <div class="s">{name}, {alarm} and {time} are filled in.</div>`:f}
    ${s&&n.config.way==="alexa"?r`<span class="lbl">Alexa</span>
          ${A([{value:"announce",label:"Announce"},{value:"tts",label:"Speak"},{value:"sound",label:"Alexa sound"}],n.config.alexa_type??"announce",u=>J(e,t,n,{alexa_type:u}),"Alexa")}
          ${Te(n)?r`<span class="lbl">Sound</span>
                ${I(n.config.sounds?.[0]??se[0].id,[...se.map(u=>({value:u.id,label:u.label})),...n.config.sounds?.[0]&&!se.some(u=>u.id===n.config.sounds?.[0])?[{value:n.config.sounds[0],label:n.config.sounds[0]}]:[]],u=>J(e,t,n,{sounds:[u]}),"Alexa sound")}
                <div class="s">An Echo plays Alexa's own sounds (Amazon's built-in ones), not the sounds you upload. Each alarm can pick another.</div>`:r`<div class="s">An Echo cannot play uploaded sounds; choose Alexa sound for one of Amazon's built-in sounds.</div>`}`:f}
    ${s&&n.config.way==="siren"&&d.length?r`<span class="lbl">Tone</span>
          ${I(n.config.tone??"",[{value:"",label:"The siren's default"},...d.map(u=>({value:u,label:u}))],u=>J(e,t,n,{tone:u||void 0}),"Tone")}`:f}
    ${Fo(n)&&h?r`<button class="rowbtn nrow" data-action="notify" @click=${()=>Yo(e,n)}>
          <span class="rl">
            <span class="pn">Notification</span>
            <span class="s">${Ai(Ke(n.config.notify),jo(e,t,n))}</span>
          </span>
          ${p("chev")}
        </button>`:f}
    <div class="exp-btns">
      <button class="btn" data-action="test-device" @click=${()=>{e.testRing(n.id)}}>Test this device</button>
      ${e.mayChange(t)?r`<button class="btn ghost" @click=${()=>{Ko(e,t,n)}}>Remove</button>`:f}
    </div>
  </div>`}function qo(e,t,n){let s=`ring_on:${n.key}`,i=e.val(s,n.on),a=e.ui.device===n.id,o=n.result&&n.result!=="ok"?n.result:null;return r`<div class="row dev ${i?"":"off"} ${a?"open":""}">
      <button
        class="rowbtn devbtn"
        data-device=${n.id}
        aria-expanded=${a?"true":"false"}
        aria-controls="dev-${n.id}"
        @click=${()=>{e.setUi("device",a?null:n.id),!a&&e.mayChange(t)&&e.loadTargets()}}
      >
        <span class="dk">${p(Ho[n.config.way])}</span>
        <span class="rl">
          <span class="pn">${n.label}</span>
          <span class="s">${Bo(n)}</span>
          <span class="s2">${Vo(e,n)}</span>
          ${o?r`<span class="s2 warn">Last ring: ${o}</span>`:f}
        </span>
      </button>
      ${M(i,`${n.label} rings`,l=>{e.setSettings({ring_on:{[n.key]:l}},s,l)})}
    </div>
    ${a?Go(e,t,n):f}`}function zi(e,t){let n=()=>{e.sheet="add-device",e.loadTargets(!0)};return r`
    ${W(`Ring devices for ${t.name}`,e.mayChange(t)?r`<button class="lnk" data-action="add-device" @click=${n}>+ Add a device</button>`:f)}
    ${t.devices.length?r`<div class="card list2">${t.devices.map(s=>qo(e,t,s))}</div>`:r`<div class="card pad s">
          No ring device chosen: Wake-up rings all of ${_(t.name)} devices with the Companion app.
          ${e.mayChange(t)?r`<button class="lnk inl" @click=${n}>Add a phone, speaker, TTS, siren, Alexa or script.</button>`:f}
        </div>`}
    <div class="hint">These are the devices an alarm can ring. Each alarm picks which ones, and a sound for each.
      If nothing can ring, Wake-up shows a notification in Home Assistant.</div>
    ${Pi(e,t)}
  `}var Di=[{value:"phone",label:"Phone"},{value:"speaker",label:"Speaker"},{value:"tts",label:"TTS"},{value:"siren",label:"Siren"},{value:"alexa",label:"Alexa"},{value:"script",label:"Script"}];function Ii(e){let t=e.person,n=e.targets;if(!t)return r``;if(!n)return r`<div class="hint">Loading the home's devices…</div>`;let s=e.ui.addKind??"phone",i=t.devices.map(u=>u.config),a=u=>i.some(m=>m.way===u.way&&(u.device_id?m.device_id===u.device_id:m.entity===u.entity)),o=e.snapshot?.hub.tts_engine??null,l;if(s==="phone")l=[{label:`All of ${_(t.name)} devices`,config:{entity:t.person,way:"phone"}},...n.phones.map(u=>({label:`${u.name}${u.os==="ios"?" (iPhone)":u.os==="android"?" (Android)":""}`,config:{device_id:u.device_id,way:"phone"}}))];else if(s==="speaker")l=n.media_players.filter(u=>!u.alexa).map(u=>({label:u.name,config:{entity:u.entity,way:"media"}}));else if(s==="tts"){let u=o??n.tts[0]?.entity;l=n.media_players.filter(m=>!m.alexa).map(m=>({label:m.name,config:{entity:m.entity,way:"tts",...u&&!o?{tts_engine:u}:{}}}))}else s==="alexa"?l=n.media_players.filter(u=>u.alexa).map(u=>({label:u.name,config:{entity:u.entity,way:"alexa"}})):s==="siren"?l=n.sirens.map(u=>({label:u.name,config:{entity:u.entity,way:"siren"}})):l=n.scripts.map(u=>({label:u.name,config:{entity:u.entity,way:"script",script:u.entity}}));let c=l.filter(u=>!a(u.config)),d=async u=>{await yt(e,t,[...i,u.config])&&(e.sheet=null,e.toast(`Added ${u.label}`))},h=c.map((u,m)=>({value:String(m),name:u.label,detail:u.config.entity??(u.config.device_id?"Phone with the Companion app":""),words:u.config.entity??""}));return r`
    <div class="chips kinds" role="radiogroup" aria-label="Kind of device">
      ${Di.map(u=>r`<button class="rep ${u.value===s?"on":""}" role="radio" aria-checked=${u.value===s?"true":"false"}
            @click=${()=>e.setUi("addKind",u.value)}>${u.label}</button>`)}
    </div>
    ${s==="tts"&&!o&&!n.tts.length?r`<div class="hint warnbox">Home Assistant has no text-to-speech engine yet.</div>`:f}
    ${s==="alexa"?r`<div class="hint">An Echo announces, speaks a message, or plays one of Alexa's own sounds (not uploads).</div>`:f}
    ${c.length?r`<wk-entity-picker
          label="Device to add"
          placeholder="Search ${Di.find(u=>u.value===s)?.label.toLowerCase()??"devices"}"
          .items=${h}
          .value=${""}
          always
          @picked=${u=>{let m=c[parseInt(u.detail.value,10)];m&&d(m)}}
        ></wk-entity-picker>
        <div class="s pad-v">${c.length} to choose from: type to search, then tap one to add it.</div>`:r`<div class="card flat pad s">Nothing of this kind to add.</div>`}
  `}function Yo(e,t){e.notifyDraft={device:t.id,notify:{...t.config.notify??{}},repeat:t.config.repeat_seconds||null},e.sheet="notify",e.loadSounds()}function Xo(e){let t=e.notifyDraft,n=e.person,s=n?.devices.find(a=>a.id===t?.device);if(!t||!n||!s)return;let i={};for(let[a,o]of Object.entries(t.notify))o!=null&&o!==""&&(i[a]=typeof o=="string"?o.trim():o);J(e,n,s,{notify:Object.keys(i).length?i:null,repeat_seconds:t.repeat}),e.closeSheet()}function Li(e){let t=e.notifyDraft,n=e.person,s=n?.devices.find(v=>v.id===t?.device);if(!t||!n||!s)return r``;let i=Ke(t.notify),a=v=>{e.notifyDraft={...t,notify:{...t.notify,...v}}},o=(v,w,k)=>r`<label class="lbl" for="wk-n-${v}">${w}</label>
      <input
        id="wk-n-${v}"
        class="in"
        maxlength="120"
        .value=${i[v]}
        @input=${N=>a({[v]:N.target.value})}
      />
      ${k?r`<div class="s">${k}</div>`:f}`,l=new Date,c={alarm:n.alarms[0]?.config.name??"Alarm",time:`${String(l.getHours()).padStart(2,"0")}:${String(l.getMinutes()).padStart(2,"0")}`,person:n.name,minutes:String(n.defaults.ring_duration==="indefinite"?30:n.defaults.ring_duration)},d=xn(i.buttons,n.defaults.snooze_minutes,n.defaults.snooze_on),h=v=>a({buttons:i.buttons.includes(v)?i.buttons.filter(w=>w!==v):["snooze","stop"].filter(w=>w===v||i.buttons.includes(w))}),u=Mi(e,n,s),m=qe(s),g=s.os==="ios";return r`<div class="ebar sh">
      <button class="lnk" @click=${()=>e.closeSheet()}>Cancel</button>
      <h2>Notification on ${s.label}</h2>
      <button class="lnk strong" data-action="save-notify" @click=${()=>Xo(e)}>Done</button>
    </div>
    <div class="form-sheet">
      <div class="f0 tw">
        <span class="lbl m0">Critical alert</span>
        ${M(i.critical,"Critical alert",v=>a({critical:v}))}
      </div>
      <div class="s">
        ${i.critical?m?"Rings on the alarm channel, through silent mode and Do Not Disturb.":"Rings through silent mode and Focus at its own volume.":m?"A normal notification with high importance: it follows silent mode and Do Not Disturb.":g?"A time-sensitive notification: it follows silent mode and the ringer volume.":"A time-sensitive notification (iPhone) or a normal high-importance one (Android); it follows silent mode."}
      </div>
      ${o("title","Title")}
      ${o("message","Message","{alarm}, {time} and {person} are filled in.")}
      <span class="lbl">Preview</span>
      <div class="npv" aria-label="Preview">
        <div class="nh"><span class="ap">W</span><b>WAKE-UP</b><span class="s m0">${i.critical?"Critical alert":g?"Time sensitive":"Notification"} · now</span></div>
        <div class="nt">${yn(i.title,c)}</div>
        <div class="nm">${yn(i.message,c)}</div>
        ${d.length?r`<div class="nb">${d.map(v=>r`<span>${v}</span>`)}</div>`:f}
      </div>
      <span class="lbl">Buttons</span>
      <div class="chips" role="group" aria-label="Buttons">
        ${["snooze","stop"].map(v=>{let w=i.buttons.includes(v);return r`<button class="rep ${w?"on":""}" role="checkbox" aria-checked=${w?"true":"false"} @click=${()=>h(v)}>
            ${v==="snooze"?"Snooze":"Stop"}
          </button>`})}
      </div>
      <div class="s">Snooze shows only while snoozes are left.${i.buttons.length?"":" Without buttons, stop it from this view or by waking up."}</div>
      <span class="lbl">Repeat every</span>
      ${A([{value:"auto",label:m?"Every 30 s":"Sound length"},{value:"set",label:"Set time"}],t.repeat?"set":"auto",v=>e.notifyDraft={...t,repeat:v==="set"?t.repeat||u.seconds:null},"Repeat every")}
      ${t.repeat?r`<div class="f0 tw">
              <span class="s m0">A new notification every</span>
              ${P(t.repeat,"Seconds between notifications",15,300,5,v=>e.notifyDraft={...t,repeat:v},"s")}
            </div>
            <div class="s">Each one replaces the last; on an iPhone that starts its sound again.</div>`:m?r`<div class="s">A new notification every <b class="acc">30\u00a0s</b>: Android plays the sound set on the device.</div>`:r`<div class="s">
              A new notification every <b class="acc">${u.seconds}\u00a0s</b>: ${u.why}, at least 30\u00a0s, so a
              long sound is not cut by the next one.${s.os===null?" Android phones: every 30\xA0s.":""}
            </div>`}
      <div class="f0 tw">
        <span class="lbl m0">Final note</span>
        ${M(i.final_note,"Final note",v=>a({final_note:v}))}
      </div>
      ${i.final_note?r`${o("awake_text","When awake")}
            ${o("timeout_text","When nobody answered","{minutes} is the ring's length. A quiet note when the ring ends.")}`:f}
      <div class="s">${m?"When the ring ends, Android's alarm notification is cleared, so its sound stops.":"An iPhone's critical alert plays its sound to the end."}</div>
    </div>`}var Jo=720,Zo=["asleep","devices","ring","actions"],Qo=[5,10,15,20,25,30,35,40,45,50,55,60,"indefinite"];function E(e,t){e.draft&&(e.draft={...e.draft,...t})}function Oi(e,t,n){let s=n?t.alarms.find(d=>d.config.id===n):void 0;if(n&&!s)return null;if(!s)return{id:null,name:"",whenKind:"clock",hour:7,minute:0,trigger:null,offset:0,before:!1,repeat:"once",days:[],window:null,ring_asleep:!0,conditions:null,devices:null,ring_minutes:null,snooze:null,actions:[],sound:"random",enabled:!0,open:[...Zo]};let i=s.config,a=i.when.kind==="clock"?s.time||i.when.time:"07:00",[o,l]=a.split(":").map(d=>parseInt(d,10)),c=i.when.kind==="trigger"?s.offset:0;return{id:i.id,name:i.name,whenKind:i.when.kind==="countdown"?"clock":i.when.kind,hour:o||0,minute:l||0,trigger:i.when.kind==="trigger"?i.when.trigger:null,offset:Math.abs(c),before:c<0,repeat:s.repeat,days:s.repeat==="custom"?lt(i.days):[],window:i.window,ring_asleep:i.ring_asleep??!0,conditions:i.conditions,devices:i.devices,ring_minutes:i.ring_minutes,snooze:i.snooze,actions:i.actions.map(d=>({...d})),sound:s.sound,enabled:s.enabled,open:[]}}function Pn(e,t,n=s=>E(e,s)){return r`<div class="tboxes" role="group" aria-label="Time">
      ${Ie(t.hour,24,"Hour",s=>n({hour:s}))}<span class="tsep num" aria-hidden="true">:</span>${Ie(t.minute,60,"Minute",s=>n({minute:s}))}
    </div>
    <div class="s c">Swipe up or down, or use the arrow keys, to change it.</div>`}function er(e,t,n){let{trigger:s,held:i}=je(e,t,n.trigger);if(i)return f;if(!s)return f;if(s.config.kind==="event")return r`<div class="s">Rings ${n.offset?`${F(n.offset)} after`:"when"} ${s.name} happens; its time is not known ahead.</div>`;let a=n.before?-n.offset:n.offset,o=ut(e,t,n);if(!s.next||o===null)return r`<div class="s warn">${s.name} has no time now${s.error?`: ${s.error}`:""}.</div>`;let l=new Date(o).toISOString(),c=$e(l,e.now,e.zone),d=a<0?"\u2212":"+";return r`<div class="s">
    Rings at <b class="acc">${R(o,e.zone)} ${c}, ${_s(o,e.zone)}</b>
    (${s.config.label} ${R(s.next,e.zone)}${a?` ${d} ${F(a)}`:""}).
  </div>`}function tr(e,t,n){let s=T(e,n.trigger);if(n.trigger&&!s)return r`<div class="s warn">The chosen trigger was deleted: choose another one.</div>`;if(!s)return f;let{trigger:i,held:a}=je(e,t,n.trigger);if(a)return r`<div class="s warn">${p("info")} ${a}. It rings again when ${_(t.name)} place changes back, or when
      that trigger is added there.</div>`;if(!i||i===s)return f;let o=i.next?`, ${xe(i.next,e.now,e.zone).replace(/^(Tonight|Today|Tomorrow)/,l=>l.toLowerCase())}`:"";return r`<div class="s">Follows your place: <b>${i.name}</b>${o}.</div>`}function nr(e,t){let n=z(e),s=i=>!i.config.place||!t.place||i.config.place===t.place;return[...n.filter(s),...n.filter(i=>!s(i))].map(i=>({value:i.config.id,name:i.name,detail:`${s(i)?"":"Other place \xB7 "}${i.config.kind==="event"?"When something happens":i.error?i.error:`Time from ${i.config.entity}`}`,aside:i.config.kind==="event"?"On event":i.next?xe(i.next,e.now,e.zone):""}))}function sr(e,t,n){let s=z(e),a=T(e,n.trigger)?.config.kind==="event";return s.length?r`<div class="f">
      <span class="lbl">Trigger</span>
      <wk-entity-picker
        label="Trigger"
        placeholder="Search triggers"
        plain
        .items=${nr(e,t)}
        .value=${n.trigger??""}
        @picked=${o=>{let c=T(e,o.detail.value)?.config.kind==="event";E(e,{trigger:o.detail.value,before:c?!1:n.before,window:c?n.window:null})}}
      ></wk-entity-picker>
      ${tr(e,t,n)}
    </div>
    <div class="f">
      <span class="lbl">Offset</span>
      ${P(n.offset,"Minutes from the trigger",0,Jo,5,o=>E(e,{offset:o}),"min")}
      ${A([{value:"before",label:"Before",disabled:a},{value:"after",label:"After"}],n.before&&!a?"before":"after",o=>E(e,{before:o==="before"}),"Before or after")}
      ${er(e,t,n)}
    </div>
    ${a?r`<div class="f">
          <div class="row0 tight">
            <span class="pn">Only between</span>
            ${M(!!n.window,"Only within a time window",o=>E(e,{window:o?{after:"05:00",before:"10:00"}:null}))}
          </div>
          ${n.window?r`${te("From",n.window.after,o=>E(e,{window:{...n.window,after:o}}))}
                ${te("Until",n.window.before,o=>E(e,{window:{...n.window,before:o}}))}
                <div class="s ${n.window.after===n.window.before?"warn":""}">
                  ${n.window.after===n.window.before?"From and Until must differ.":"It rings only when the trigger happens in this window."}
                </div>`:r`<div class="s">Off: it rings whenever the trigger happens.</div>`}
        </div>`:f}`:r`<div class="f s">
      No triggers yet. Add one in <button class="lnk inl" @click=${()=>{e.draft=null,e.openTab("triggers")}}>Triggers</button>.
    </div>`}function ir(e){if(!e.length)return{repeat:"once",days:[]};let t=new Set(e),n=Oe.find(s=>s.days.length===t.size&&s.days.every(i=>t.has(i)));return n?{repeat:n.repeat,days:[]}:{repeat:"custom",days:e}}function En(e,t,n=s=>E(e,s)){let s=new Set(ye(t.repeat,t.days));return r`<div class="chips" role="radiogroup" aria-label="Repeat">
      ${[...Oe,{repeat:"custom",label:"Custom",days:[]}].map(i=>r`<button
            class="rep ${t.repeat===i.repeat?"on":""}"
            role="radio"
            aria-checked=${t.repeat===i.repeat?"true":"false"}
            @click=${()=>n(i.repeat==="custom"?{repeat:"custom",days:ye(t.repeat,t.days)}:{repeat:i.repeat,days:[]})}
          >
            ${i.label}
          </button>`)}
    </div>
    <div class="days" role="group" aria-label="Days">
      ${ot.map(i=>r`<button
            class="day ${s.has(i.day)?"on":""}"
            aria-pressed=${s.has(i.day)?"true":"false"}
            aria-label=${i.short}
            @click=${()=>{let a=new Set(s);a.has(i.day)?a.delete(i.day):a.add(i.day),n(ir(ot.map(o=>o.day).filter(o=>a.has(o))))}}
          >
            <span>${i.letter}</span>
          </button>`)}
    </div>`}function Ui(e,t){return t.devices.filter(n=>e.val(`ring_on:${n.key}`,n.on)).map(n=>({device:n.id,sound:null,volume:null}))}function Cn(e,t){if(Te(t))return _n(t.config.sounds?.[0]??se[0].id);let n=e.val(`ring_sound:${t.key}`,t.sound);return n?n==="random"?"Random":B(n):null}function ar(e,t){let n=Cn(e,t),s={value:"",label:n?`Device's usual sound (${n})`:"Device's usual sound"};if(Te(t))return[s,...se.map(l=>({value:l.id,label:l.label}))];let i=t.config.way;if(!(i==="media"||i==="script"||i==="phone"&&t.os!=="android"))return null;let o=e.snapshot?.hub;return[s,{value:"random",label:"Random"},...(o?.sounds??[]).map(l=>({value:l,label:B(l)}))]}function or(e,t,n){if(!t.devices.length)return r`<div class="card pad s">No ring device chosen: this alarm rings all of ${_(t.name)} devices with the Companion app.</div>`;let s=n.devices===null,i=n.devices??Ui(e,t),a=(d,h)=>{let u=h?[...i,{device:d.id,sound:null,volume:null}]:i.filter(g=>g.device!==d.id),m=t.devices.map(g=>g.id);E(e,{devices:u.sort((g,v)=>m.indexOf(g.device)-m.indexOf(v.device))})},o=i.map(d=>t.devices.find(h=>h.id===d.device)?.label).filter(d=>!!d),l=o.length?o.length<=2?`Rings on ${S(o)}.`:`Rings on ${o.length} devices: ${S(o)}.`:"Rings on no device: choose at least one.",c=e.cols?t.devices.filter(d=>!i.some(h=>h.device===d.id)):[];return r`<div class="card form">
    ${t.devices.map(d=>{let h=i.find(m=>m.device===d.id);if(!h&&e.cols)return f;let u=ar(e,d);return r`<div class="f devpick ${h?"":"off"}">
        <div class="row0">
          <button
            class="chk"
            role="checkbox"
            aria-checked=${h?"true":"false"}
            aria-label="${d.label} rings for this alarm"
            data-device-pick=${d.id}
            @click=${()=>a(d,!h)}
          >
            ${p(h?"check":"box",h?"acc":"")}<span class="pn">${d.label}</span>
          </button>
          ${h?f:r`<span class="s">not for this alarm</span>`}
        </div>
        ${h?u?I(h.sound??"",h.sound&&!u.some(m=>m.value===h.sound)?[...u,{value:h.sound,label:`${B(h.sound)} (missing)`}]:u,m=>E(e,{devices:i.map(g=>g.device===d.id?{...g,sound:m||null}:g)}),`Sound on ${d.label}`):r`<span class="s">Plays the sound set on the device.</span>`:f}
        ${h&&u&&!h.sound&&Cn(e,d)&&!e.cols?r`<span class="s">Plays ${Cn(e,d)}, the sound set for ${d.label} in Devices.</span>`:f}
        ${h?rr(e,d,h,m=>E(e,{devices:i.map(g=>g.device===d.id?{...g,volume:m}:g)})):f}
      </div>`})}
    ${c.length?r`<div class="f devmore">
          <span class="lbl">Also ring on</span>
          <div class="chips">
            ${c.map(d=>r`<button
                  class="rep"
                  aria-label="Add ${d.label} to this alarm"
                  data-device-add=${d.id}
                  @click=${()=>{a(d,!0),e.updateComplete.then(()=>e.renderRoot.querySelector(`[data-device-pick="${d.id}"]`)?.focus())}}
                >
                  ${p("plus")}${d.label}
                </button>`)}
          </div>
        </div>`:f}
    <div class="f s">
      ${l}
      ${s?r`<span class="tag">Default</span> ${_(t.name)} devices that are on.`:r`<button class="lnk inl" @click=${()=>E(e,{devices:null})}>Use ${_(t.name)} devices</button>`}
    </div>
  </div>`}function rr(e,t,n,s){if(!xt(t))return r`<span class="s">${Ni(t)}</span>`;let i=e.val(`volume:${t.key}`,t.volume),a=i===null?t.config.way==="phone"?"100\xA0%":"as it is set":`${Math.round(i*100)}\xA0%`,o=Math.round((n.volume??i??1)*100);return r`<div class="vol">
    <div class="row0">
      <label class="s m0" for="avol-${t.id}">
        ${n.volume===null?`Device's volume (${a})`:`Volume ${o}\xA0% for this alarm`}
      </label>
      ${n.volume!==null?r`<button class="lnk inl" @click=${()=>s(null)}>Use the device's</button>`:f}
    </div>
    <input
      id="avol-${t.id}"
      class="slider"
      type="range"
      min="0"
      max="100"
      step="5"
      .value=${String(o)}
      style="--val: ${o}%"
      @input=${l=>{let c=l.target;c.style.setProperty("--val",`${c.value}%`)}}
      @change=${l=>s(parseInt(l.target.value,10)/100)}
    />
  </div>`}function lr(e,t,n){if(!t.devices.length)return`All of ${_(t.name)} devices`;let i=(n.devices??Ui(e,t)).map(o=>t.devices.find(l=>l.id===o.device)?.label).filter(o=>!!o),a=n.sound==="random"?"Random":B(n.sound);return`${i.length?i.join(", "):"No device"} \xB7 ${a}`}function cr(e,t){let n=e.defaults,s=t.ring_minutes??(n.ring_duration==="indefinite"?"indefinite":parseInt(n.ring_duration,10)),i=t.snooze??{enabled:n.snooze_on,minutes:n.snooze_minutes,count:n.snooze_limit},a=s==="indefinite"?"Indefinite":`${s} min`,o=i.enabled?`snooze ${i.minutes} min \xD7 ${i.count}`:"no snooze";return`${a} \xB7 ${o}${t.ring_minutes===null&&t.snooze===null?" (defaults)":""}`}function dr(e){return e?r`<span class="tag">Default</span>`:f}function ur(e,t,n){let s=t.defaults,i=s.ring_duration==="indefinite"?"indefinite":parseInt(s.ring_duration,10),a=n.ring_minutes??i,o=n.snooze??{enabled:s.snooze_on,minutes:s.snooze_minutes,count:s.snooze_limit},l=m=>E(e,{snooze:{...o,...m}}),c=m=>m==="indefinite"?"Indefinite":`${m} min`,d=e.snapshot?.hub,h=new Set(d?.typed??[]),u=[{value:"random",label:"Random"},...(d?.sounds??[]).map(m=>({value:m,label:h.has(m)?`${m} (on the devices)`:B(m)}))];return u.some(m=>m.value===n.sound)||u.push({value:n.sound,label:`${B(n.sound)} (missing)`}),r`<div class="card form">
    <div class="f row0">
      <span class="pn">Ring for</span>
      ${I(n.ring_minutes===null?"":String(a),[{value:"",label:`${c(i)} (default)`},...Qo.map(m=>({value:String(m),label:c(m)}))],m=>E(e,{ring_minutes:m===""?null:m==="indefinite"?"indefinite":parseInt(m,10)}),"Ring for")}
    </div>
    <div class="f row0">
      <span class="pn">Snooze ${dr(n.snooze===null)}</span>
      ${M(o.enabled,"Snooze",m=>l({enabled:m}))}
    </div>
    ${o.enabled?r`<div class="f row0">
            <span class="pn">Snooze length</span>
            ${P(o.minutes,"Snooze length",1,30,1,m=>l({minutes:m}),"min")}
          </div>
          <div class="f row0">
            <span class="pn">Snooze times</span>
            ${P(o.count,"Snooze times",0,10,1,m=>l({count:m}))}
          </div>`:f}
    ${n.snooze!==null?r`<div class="f"><button class="lnk inl" @click=${()=>E(e,{snooze:null})}>Use ${_(t.name)} snooze defaults</button></div>`:f}
    <div class="f row0">
      <span class="pn">Sound</span>
      ${I(n.sound,u,m=>E(e,{sound:m}),"Sound")}
    </div>
    <div class="f s">Devices given their own sound above keep it.</div>
  </div>`}function At(e,t,n,s,i,a,o=f){if(e.cols)return r`<div class="sec" data-section-head=${n}><h3>${s}</h3>${o}</div>
      ${a()}`;let l=t.open.includes(n),c=()=>E(e,{open:l?t.open.filter(d=>d!==n):[...t.open,n]});return l?r`<div class="sec">
      <button class="foldh" data-fold=${n} aria-expanded="true" aria-label="${s}: fold" @click=${c}><h3>${s}</h3>${p("up")}</button>
      ${o}
    </div>
    ${a()}`:r`<button class="card row rowbtn fold" data-fold=${n} aria-expanded="false" @click=${c}>
      <span class="rl"><span class="fh">${s}</span><span class="s">${i}</span></span>
      ${p("down")}
    </button>`}var Sn="__custom",Tn="__none";function fr(e,t){let n=t.conditions;switch(gt(n)){case"default":{let s=nn(e).filter(i=>i.config.conditions.length);return s.length?`${S(s.map(i=>i.config.name))} (default)`:"no extra conditions"}case"none":return"no extra conditions";case"set":return e.condition_sets.find(s=>n&&"set"in n&&s.config.id===n.set)?.config.name??"a deleted set";default:{let s=n&&"conditions"in n?n.conditions.length:0;return s?`Custom: ${O(s,"condition")}`:"no extra conditions"}}}function hr(e,t){return`${t.ring_asleep?"While asleep":"Awake or asleep"} \xB7 ${fr(e,t)}`}function mr(e,t,n){let s=n.conditions,i=gt(s),a=nn(t),o=s&&"set"in s?t.condition_sets.find(x=>x.config.id===s.set):void 0,l=s&&"conditions"in s?s:null,c=i==="default"?"":i==="none"?Tn:i==="set"?s.set:Sn,d=n.actions.map(x=>x.action),h=a.length?S(a.map(x=>x.config.name)):"none",u=[{value:"",label:`${_(t.name)} default conditions (${h})`},{value:Tn,label:"No extra conditions"},...t.condition_sets.filter(x=>!x.default||c===x.config.id).map(x=>({value:x.config.id,label:x.config.name})),{value:Sn,label:"Custom for this alarm"}],m=i==="set"&&!o;m&&u.push({value:c,label:"A deleted set"});let g=e.ui.alarmSetName,v=o?o.used_by.filter(x=>!x.action&&x.alarm!==n.id).length:0,w=()=>o?sn(o):i!=="default"||!a.length?{condition:"and",conditions:[]}:a.length===1?sn(a[0]):{condition:"and",conditions:a.every(Je=>Je.config.condition==="and"||Je.config.conditions.length<=1)?a.flatMap(Je=>Je.config.conditions):[]},k=x=>{E(e,{conditions:x===""?null:x===Tn?{none:!0}:x===Sn?structuredClone(l??w()):{set:x}})},N=e.mayChange(t),$=()=>r`<div class="card form" data-section="asleep">
    <div class="f row0">
      <span class="pn">Ring only while asleep</span>
      ${M(n.ring_asleep,"Ring only while asleep",x=>E(e,{ring_asleep:x}))}
    </div>
    <div class="f s ${n.ring_asleep?"":"warn"}" data-asleep-line>
      ${n.ring_asleep?r`${wt(e,t)} Change it in Settings, Asleep.`:r`${p("info")} Off: it rings even when ${t.name} is awake.`}
    </div>
    <div class="f">
      <span class="lbl">Also only when</span>
      ${I(c,u,k,"Also only when")}
      ${m?r`<div class="s warn">${p("info")} This set was deleted: choose another one, or Custom.</div>`:f}
      ${i==="default"?a.length?a.map(x=>r`${a.length>1?r`<div class="s">${x.config.name}:</div>`:f}
                ${j(e,t,x.config,"alarm",null,d,"No conditions: always true.")}`):r`<div class="s">${_(t.name)} default conditions are empty: nothing more is checked. Set them in Settings.</div>`:f}
      ${i==="none"?r`<div class="s">Only ${n.ring_asleep?"asleep":"the time"} decides, not even ${_(t.name)} default conditions.</div>`:f}
      ${o?r`${j(e,t,o.config,"alarm",null,d,"No conditions: always true.")}
            <div class="s">
              ${v?`${o.config.name} is used by ${O(v,"other alarm")} too: Edit set changes ${v===1?"both":"them all"}.`:`Edit set changes ${o.config.name}; Custom gives this alarm its own conditions.`}
            </div>`:f}
      ${l?r`${j(e,t,l,"alarm",x=>E(e,{conditions:x}),d,"No conditions yet: nothing more is checked.")}
            ${l.conditions.length?g==null?r`<button class="lnk" data-action="save-named-set" @click=${()=>e.setUi("alarmSetName","")}>Save as a named set</button>`:r`<div class="namerow">
                    <input class="in" maxlength="40" aria-label="Name of the new set" placeholder="Name of the set" .value=${g}
                      @input=${x=>e.setUi("alarmSetName",x.target.value)} />
                    <button class="btn" data-action="save-named-set-ok" @click=${async()=>{let x=await mt(e,t,g,l);x&&(E(e,{conditions:{set:x}}),e.setUi("alarmSetName",null))}}>Save</button>
                  </div>`:f}`:f}
    </div>
    <div class="f s">${n.ring_asleep?"Not asleep, or a condition false,":"A condition false"} at the alarm time: it does not ring.</div>
  </div>`,ae=o??(i==="default"&&a.length===1?a[0]:void 0);return At(e,n,"asleep","Rings only when",hr(t,n),$,ae&&N?r`<button class="lnk" data-action="edit-set" @click=${()=>ht(e,ae.config.id)}>Edit set</button>`:f)}function pr(e,t){let n=T(e,t.trigger)?.config.kind==="event",s=t.before?-t.offset:t.offset;return{name:t.name.trim(),when:t.whenKind==="clock"?{kind:"clock",time:`${V(t.hour)}:${V(t.minute)}`}:{kind:"trigger",trigger:t.trigger??"",offset:s},repeat:t.repeat,days:t.repeat==="custom"?ct(t.days):[],window:t.whenKind==="trigger"&&n?t.window:null,ring_asleep:t.ring_asleep,conditions:t.conditions,devices:t.devices,ring_minutes:t.ring_minutes,snooze:t.snooze,actions:t.actions,sound:t.sound}}async function gr(e,t,n){if(n.whenKind==="trigger"&&!T(e,n.trigger)){e.toast("Choose a trigger first");return}if(n.whenKind==="trigger"&&n.window&&n.window.after===n.window.before){e.toast("The time window's From and Until must differ");return}if(n.devices&&!n.devices.length){e.toast("Choose at least one device, or use the person's devices");return}let s=pr(e,n);!(s.name??"")&&n.whenKind==="trigger"&&(s.name=T(e,n.trigger)?.config.label??"Alarm");let a;if(n.id)a=await e.call("wakeup/alarm/update",{person:t.id,alarm:n.id,changes:s});else{let o={...s,name:s.name??"",when:s.when,enabled:!0};a=await e.call("wakeup/alarm/add",{person:t.id,alarm:o})}a&&(e.draft=null,e.setUi("alarmSetName",null),e.toast(n.id?"Alarm saved":n.whenKind==="clock"?`Alarm set for ${V(n.hour)}:${V(n.minute)}`:"Alarm added"))}async function vr(e,t,n){if(!n.id)return;let s=await e.call("wakeup/alarm/delete",{person:t.id,alarm:n.id});if(!s)return;e.draft=null;let i=typeof s.alarm=="string"?s.alarm:n.id,a=n.name.trim()||"the alarm";e.undo(`Deleted ${a}`,()=>{e.call("wakeup/alarm/restore",{person:t.id,alarm:i})})}function wr(e,t,n){return r`<div class="card form" data-section="when">
    <div class="f">
      <label class="lbl" for="wk-name">Name</label>
      <input
        id="wk-name"
        class="in"
        .value=${n.name}
        placeholder=${n.whenKind==="trigger"?T(e,n.trigger)?.config.label??"Alarm":"Alarm"}
        maxlength="40"
        @input=${s=>E(e,{name:s.target.value})}
      />
    </div>
    <div class="f">
      <span class="lbl">When</span>
      ${A([{value:"clock",label:"Time"},{value:"trigger",label:"Trigger"}],n.whenKind,s=>E(e,{whenKind:s}),"When")}
      ${n.whenKind==="clock"?Pn(e,n):f}
    </div>
    ${n.whenKind==="trigger"?sr(e,t,n):f}
    <div class="f">
      <span class="lbl">Repeat</span>
      ${En(e,n)}
      ${n.whenKind==="trigger"?r`<div class="s">Repeat days count the day it rings.</div>`:f}
    </div>
  </div>`}function kr(e,t,n,s){if(!e.cols)return r`<div class="form-wrap">${t} ${n} ${s}</div>`;let i=e.desk?r`<div class="ecol-r two">
        <div class="ecol">${n[0]} ${n[2]}</div>
        <div class="ecol">${n[1]} ${n[3]}</div>
      </div>`:r`<div class="ecol-r"><div class="ecol">${n}</div></div>`;return r`<div class="ecols ${e.desk?"desk":""}">
    <div class="ecol ecol-l">${t}</div>
    ${i}
    <div class="ecol ecol-end">${s}</div>
  </div>`}function Hi(e,t,n){let s=()=>{e.draft=null,e.setUi("alarmSetName",null)},i=n.id?t.alarms.find(a=>a.config.id===n.id):void 0;return r`<div
    class="app editor"
    role="dialog"
    aria-label=${n.id?"Edit alarm":"New alarm"}
    @keydown=${a=>a.key==="Escape"&&!e.sheet&&s()}
  >
    <header class="ebar">
      <button class="lnk" @click=${s}>Cancel</button>
      <h2>${n.id?"Edit alarm":"New alarm"}</h2>
      <button class="lnk strong" data-action="save" @click=${()=>{gr(e,t,n)}}>Save</button>
    </header>
    ${kr(e,r`${i?.error?r`<div class="hint warnbox">${i.error}</div>`:f} ${wr(e,t,n)}`,[mr(e,t,n),At(e,n,"devices","Rings on",lr(e,t,n),()=>or(e,t,n)),At(e,n,"ring","Ring and snooze",cr(t,n),()=>ur(e,t,n)),At(e,n,"actions","Actions",pi(t,n),()=>vi(e,t,n),gi(e,t,n))],n.id?r`<button class="danger" data-action="delete" @click=${()=>{vr(e,t,n)}}>${p("trash")} Delete alarm</button>
            <div class="hint c">Deleted alarms can be restored from the list.</div>`:f)}
  </div>`}function Fi(e,t){return`${e} ${t}${e===1?"":"s"}`}function ji(e,t){let n=t.ring;if(!n)return r``;let s=t.state==="snoozed",i=n.snoozes_left,a=s?`Snoozed until ${n.snoozed_until?R(n.snoozed_until,e.zone):"later"} \xB7 ${Fi(i,"snooze")} left`:`Ringing for ${xs(n.started,e.now)} min${n.snooze_on===!1?"":` \xB7 ${Fi(i,"snooze")} left`}`,o=n.snooze_on!==!1,l=o&&!s&&i>0,c=()=>{e.call("wakeup/ring/stop",{person:t.id})},d=async()=>{let h=await e.call("wakeup/ring/snooze",{person:t.id});h&&h.done===!1&&e.toast("No snoozes left")};return r`<div
    class="ring ${e.layout==="bedside"?"wide":""} ${e.isPanel?"in-panel":""}"
    role="alertdialog"
    aria-label="${n.name} for ${t.name}"
  >
    <div class="r-top">${p("alarm")} <span>${t.name} · ${n.name}</span></div>
    <div class="r-time num">${R(e.now,e.zone)}</div>
    <div class="r-sub">${a}</div>
    <div class="r-btns">
      ${o&&i>0||s?r`<button class="r-snz" data-action="snooze" ?disabled=${!l} @click=${d}>
            ${s?"Snoozed":"Snooze"}
            <small>${s?"Stop ends the alarm":`${n.snooze_minutes} min`}</small>
          </button>`:f}
      <button class="r-stop ${o&&i>0||s?"":"big"}" data-action="stop" @click=${c}>Stop</button>
    </div>
    <div class="r-foot">${n.devices.length?`Ringing on: ${n.devices.join(", ")}`:f}</div>
  </div>`}function Ce(e){return(e??"").trim().toLowerCase()}function Bi(e,t,n,s){let i=Ce(n);return e.some(a=>a.config.place===t&&a.config.kind===s&&Ce(a.config.label)===i)}function Vi(e,t,n,s){let i=Ce(s);return e.flatMap(a=>a.place!==n?[]:a.alarms.filter(o=>{let l=o.config.when;if(!o.held||l.kind!=="trigger")return!1;let c=t.find(d=>d.config.id===l.trigger)?.config;return!!c&&Ce(c.label)===i&&!Bi(t,n,c.label,c.kind)}).map(o=>({alarm:o.config.name||"Alarm",person:a.name})))}function Ki(e,t,n){let s=Ce(n);return e.find(i=>i.config.place&&i.config.place!==t&&Ce(i.config.label)===s&&!Bi(e,t,i.config.label,i.config.kind))}var br=500,$r=/^\d{4}-\d{2}-\d{2}[T ]\d{2}:\d{2}|^\d{2}:\d{2}(:\d{2})?$/,Wn=(e,t)=>{let n=e.split(".")[0];return n==="sun"||n==="input_datetime"||n==="time"?!0:n==="sensor"&&t.device_class==="timestamp"};function yr(e,t){let n=e.hass?.states?.[t]?.attributes??{};return Object.entries(n).filter(([,s])=>typeof s=="string"&&$r.test(s)).map(([s])=>s)}function xr(e,t){let n=t.used_by.length?`Used by ${O(t.used_by.length,"alarm")}`:"Not used";return t.config.kind==="event"?r`<span class="acc">When it happens</span> · ${n}`:t.error?r`<span class="warn">${t.error}</span> · ${n}`:t.next?r`<span class="acc">${t.estimated?"About ":""}${xe(t.next,e.now,e.zone)}</span> · ${n}`:r`No time yet · ${n}`}function Dn(e,t,n){let s=e.admin,i=z(e).indexOf(t);return r`<button class="row rowbtn trow" data-trigger=${t.config.id} ?disabled=${!s} @click=${()=>Rn(e,i)}>
    <span class="dk">${p(Ps(t.config))}</span>
    <span class="rl">
      <span class="pn">${n?t.config.label:t.name}</span>
      <span class="s">${Es(e,t.config)}</span>
      <span class="s2">${xr(e,t)}</span>
    </span>
    ${s?p("chev"):f}
  </button>`}function Ar(e,t,n){let s=Vi(e.people,z(e),t.id,n),i=[...new Set(s.map(o=>o.person))],a=s.length?`${S(s.map(o=>o.alarm))} ${s.length===1?"is":"are"} off while ${S(i)} ${i.length===1?"is":"are"} here.`:`Alarms on ${n} are off while their person is here.`;return r`<div class="row mrow" data-missing=${n}>
    <span class="mi">${p("info","warn")}</span>
    <span class="rl">
      <span class="pn">Not in ${t.name} yet: ${n}</span>
      <span class="s">${a}</span>
    </span>
    <button class="lnk" aria-label="Add ${n} in ${t.name}" @click=${()=>Rn(e,null,{place:t.id,label:n})}>+ Add</button>
  </div>`}function Gi(e,t,n){return r`${W("Places")}
    <div class="card pad">
      <div class="chips" role="list" aria-label="Places">
        ${n.map(s=>{let i=s.id===t.place;return r`<button role="listitem" class="rep ${i?"on":""}" data-place=${s.id}
            aria-label="${s.name}${e.admin?": rename or delete":""}" @click=${()=>qi(e,s.id)}>
            ${s.name} · ${s.triggers}${i?` \xB7 ${t.name}`:""}${e.admin?p("edit","pe"):f}
          </button>`})}
        <button class="rep dash" data-action="add-place" @click=${()=>qi(e,null)}>${p("plus")} Add place</button>
      </div>
      <div class="s">
        ${e.admin?"Tap a place to rename or delete it. ":""}A person's place swaps each alarm to the trigger with the same name there.
      </div>
    </div>`}function Zi(e,t){let n=z(e),s=e.snapshot?.hub.places??[],i=(l,c)=>r`<button class="lnk" data-action="add-trigger" aria-label=${c} @click=${()=>Rn(e,null,{place:l??""})}>+ Add trigger</button>`;if(!s.length)return r`
      ${Gi(e,t,s)}
      ${W("Triggers",i(null,"Add trigger"))}
      <div class="card list2">
        ${n.map(l=>Dn(e,l,!1))}
        ${n.length?f:r`<div class="row s">No triggers yet. A trigger is a time from an entity, such as a prayer time or sunrise, or something that happens.</div>`}
      </div>
      <div class="hint">Make a place for each city whose times differ; its triggers then follow each person's place.</div>
    `;let a=[...s].sort((l,c)=>+(c.id===t.place)-+(l.id===t.place)),o=n.filter(l=>!l.config.place||!s.some(c=>c.id===l.config.place));return r`
    ${Gi(e,t,s)}
    ${a.map(l=>{let c=n.filter(h=>h.config.place===l.id),d=l.people.length?` (${S(l.people)} ${l.people.length===1?"is":"are"} here)`:"";return r`<section class="place" data-place-section=${l.id}>
        ${W(`${l.name}${d}`,i(l.id,`Add trigger in ${l.name}`))}
        <div class="card list2">
          ${c.map(h=>Dn(e,h,!0))} ${l.missing.map(h=>Ar(e,l,h))}
          ${c.length||l.missing.length?f:r`<div class="row s">No triggers here yet.</div>`}
        </div>
      </section>`})}
    ${W("Every place",i(null,"Add trigger for every place"))}
    <div class="card list2">
      ${o.map(l=>Dn(e,l,!1))}
      ${o.length?f:r`<div class="row s">None yet.</div>`}
    </div>
    <div class="hint" data-hint="every-place">
      A trigger without a place is used wherever the person is, such as a time helper or a phone's next-alarm sensor. Sunrise follows Home
      Assistant's home location, not the person.
    </div>
    ${e.admin?f:r`<div class="hint">An admin changes and deletes triggers and places; anyone can add them.</div>`}
  `}function qi(e,t){let n=t?e.snapshot?.hub.places.find(s=>s.id===t):void 0;e.placeDraft={id:n?.id??null,name:n?.name??""},e.sheet="place"}async function Yi(e,t=!1){let n=e.placeDraft,s=e.snapshot?.hub.places??[];if(!n)return;let i=n.name.trim();if(!t&&!i){e.toast("Give the place a name first");return}if(n.id===null){await e.call("wakeup/places/add",{name:i})&&(e.closeSheet(),e.toast(`Added ${i}`));return}let a=s.find(l=>l.id===n.id),o=t?s.filter(l=>l.id!==n.id).map(l=>({id:l.id,name:l.name})):s.map(l=>({id:l.id,name:l.id===n.id?i:l.name}));await e.call("wakeup/places/set",{places:o})&&(e.closeSheet(),e.toast(t?`Deleted ${a?.name??"the place"}`:"Place saved"))}function Qi(e){let t=e.placeDraft;if(!t)return r``;let n=e.snapshot?.hub.places??[],s=t.id?n.find(d=>d.id===t.id):void 0,i=t.id===null,a=i||e.admin,o=s?z(e).filter(d=>d.config.place===s.id):[],l=s?.missing??[],c=n.filter(d=>d.id!==t.id&&z(e).some(h=>h.config.place===d.id&&l.includes(h.config.label)));return r`<div class="ebar sh">
      <button class="lnk" @click=${()=>e.closeSheet()}>${a?"Cancel":"Close"}</button>
      <h2>${i?"Add place":"Place"}</h2>
      ${a?r`<button class="lnk strong" data-action="save-place" @click=${()=>{Yi(e)}}>${i?"Add":"Save"}</button>`:r`<span></span>`}
    </div>
    <div class="form-sheet">
      <label class="lbl" for="wk-pname">Name</label>
      <input id="wk-pname" class="in" maxlength="40" placeholder="City A" .value=${t.name} ?disabled=${!a}
        @input=${d=>e.placeDraft={...t,name:d.target.value}} />
      ${i?r`<div class="s">Then add its triggers with the same names as in the other places, such as Fajr, so alarms find them.</div>`:r`<span class="lbl">Triggers here</span>
            <div class="pn plain">${o.length?o.map(d=>d.config.label).join(" \xB7 "):"None yet"}</div>
            ${l.length?r`<div class="s">
                  Missing compared with ${c.length?S(c.map(d=>d.name)):"the other places"}:
                  <b>${S(l)}</b>. Alarms on a missing one are off while a person is here.
                </div>`:f}
            <span class="lbl">People here</span>
            <div class="pn plain">${s?.people.length?S(s.people):"Nobody"}</div>
            ${e.admin?r`<button class="danger" data-action="delete-place" ?disabled=${o.length>0} @click=${()=>{Yi(e,!0)}}>
                    ${p("trash")} Delete place
                  </button>
                  ${o.length?r`<div class="hint c">Move or delete its ${O(o.length,"trigger")} first.</div>`:f}`:r`<div class="hint c">An admin renames and deletes places.</div>`}`}
    </div>`}function Rn(e,t,n={}){if(t!==null&&!e.admin)return;let s=t===null?void 0:z(e)[t],i=n.label?Ki(z(e),n.place??"",n.label):void 0,a={index:t,label:n.label??"",place:n.place??"",newPlace:null,kind:i?.config.kind??"entity_time",entity:"",attribute:"",op:"to",value:"on",forMinutes:0,preview:null},o=s?.config;if(o)if(a.id=o.id,a.label=o.label,a.place=o.place&&X(e,o.place)?o.place:"",a.kind=o.kind,o.kind==="entity_time")a.entity=o.entity,a.attribute=o.attribute??"";else if(Yt(o.trigger))a.entity=o.trigger.target.entity_id[0]??"",a.timer=o.trigger;else{let l=o.trigger;a.orig=l,a.entity=(Array.isArray(l.entity_id)?l.entity_id[0]:l.entity_id)??"",a.forMinutes=(l.for?.hours??0)*60+(l.for?.minutes??0),l.platform==="numeric_state"?(a.op=l.above!==void 0?"above":"below",a.value=String(l.above??l.below??"")):(a.op="to",a.value=String((Array.isArray(l.to)?l.to[0]:l.to)??""))}e.trigDraft=a,e.sheet="trigger",ta(e)}function ea(e,t){let n=e.label.trim();if(!n||!e.entity)return null;let s={...e.id?{id:e.id}:{},label:n,place:t};if(e.kind==="entity_time")return{...s,kind:"entity_time",entity:e.entity,attribute:e.attribute||null};if(e.timer&&e.timer.target.entity_id[0]===e.entity)return{...s,kind:"event",trigger:e.timer};let i,o=(e.orig?Array.isArray(e.orig.entity_id)?e.orig.entity_id[0]:e.orig.entity_id:void 0)===e.entity?e.orig:void 0,l=o?.for?(o.for.hours??0)*60+(o.for.minutes??0):0,c=e.forMinutes===l&&o?.for?{for:o.for}:e.forMinutes>0?{for:{minutes:e.forMinutes}}:{},d=o&&Array.isArray(o.entity_id)&&o.entity_id[0]===e.entity?o.entity_id:e.entity;if(e.op==="to"){if(!e.value)return null;let h=o?.platform==="state"?o:void 0,u=h&&Array.isArray(h.to)&&h.to[0]===e.value?h.to:e.value;i={...h??{},platform:"state",entity_id:d,to:u,...c},"for"in c||delete i.for}else{let h=Number(e.value);if(e.value===""||Number.isNaN(h))return null;let u=o?.platform==="numeric_state"?o:void 0,m=e.op==="above"?"below":"above";i={platform:"numeric_state",entity_id:d,[e.op]:h,...u&&u[e.op]!==void 0&&u[m]!==void 0?{[m]:u[m]}:{},...c}}return{...s,kind:"event",trigger:i}}var Xi;function ta(e){window.clearTimeout(Xi),Xi=window.setTimeout(async()=>{let t=e.trigDraft;if(!t)return;let n=ea({...t,label:t.label||"Preview"},null);if(!n||n.kind==="event"){e.trigDraft={...t,preview:null};return}try{let s=await e.hass?.callWS({type:"wakeup/trigger/preview",trigger:n}),i;!s?.ok||!s.next?i=`No time: ${s?.error??"unknown"}`:i=`Reads ${xe(s.next,e.now,e.zone).replace(/^(Tonight|Today|Tomorrow)/,a=>a.toLowerCase())}.`,e.trigDraft===t&&(e.trigDraft={...t,preview:i})}catch(s){let i=s&&typeof s=="object"&&"message"in s?String(s.message):String(s);e.trigDraft===t&&(e.trigDraft={...t,preview:`No time: ${i}`})}},br)}function q(e,t){e.trigDraft&&(e.trigDraft={...e.trigDraft,...t},ta(e))}async function Ji(e,t=!1){let n=e.trigDraft;if(!n)return;let s=t?null:ea(n,n.place||null);if(!t&&!s){e.toast("Give it a name, an entity and a value first");return}let i=n.newPlace?.trim();if(s&&n.newPlace!==null){if(!i){e.toast("Give the new place a name first");return}let o=await e.call("wakeup/places/add",{name:i});if(!o||typeof o.place!="string")return;s={...s,place:o.place},e.trigDraft={...n,place:o.place,newPlace:null}}let a;if(n.index===null&&s)a=await e.call("wakeup/triggers/add",{trigger:s});else{let o=z(e).map(l=>l.config);s&&n.index!==null?o[n.index]=s:n.index!==null&&o.splice(n.index,1),a=await e.call("wakeup/triggers/set",{triggers:o})}a&&(e.closeSheet(),e.toast(t?`Deleted ${n.label}`:n.index===null?`Added ${n.label}`:"Trigger saved"))}function _r(e,t){let n=e.snapshot?.hub.places??[],s=i=>q(e,{place:i,newPlace:null});return r`<div class="chips" role="radiogroup" aria-label="Place">
      ${[{id:"",name:"No place"},...n].map(i=>{let a=t.newPlace===null&&t.place===i.id;return r`<button class="rep ${a?"on":""}" role="radio" aria-checked=${a?"true":"false"} @click=${()=>s(i.id)}>
          ${i.name}
        </button>`})}
      <button
        class="rep dash ${t.newPlace!==null?"on":""}"
        role="radio"
        aria-checked=${t.newPlace!==null?"true":"false"}
        data-action="new-place"
        @click=${()=>q(e,{newPlace:t.newPlace??""})}
      >
        ${p("plus")} New place
      </button>
    </div>
    ${t.newPlace!==null?r`<input class="in" aria-label="New place name" maxlength="40" placeholder="City C" .value=${t.newPlace}
          @input=${i=>q(e,{newPlace:i.target.value})} />`:f}`}function Sr(e,t){let n=t.label.trim()||"this name",s=t.newPlace!==null?t.newPlace.trim()||"the new place":X(e,t.place),i=t.index===null?void 0:z(e)[t.index],a=i?.used_by.length?` Chosen by ${S([...new Set(i.used_by.map(o=>o.name))])}.`:"";return s?`Alarms on ${n} use this one while their person is in ${s}.${a}`:`The same wherever a person is.${a}`}function na(e){let t=e.trigDraft;if(!t)return r``;let n=t.kind==="entity_time"&&t.entity?yr(e,t.entity):[],s=e.hass?.states?.[t.entity]?.attributes.unit_of_measurement,i=t.index===null?0:z(e)[t.index]?.used_by.length??0;return r`<div class="ebar sh">
      <button class="lnk" @click=${()=>e.closeSheet()}>Cancel</button>
      <h2>${t.index===null?"Add trigger":"Change trigger"}</h2>
      <button class="lnk strong" data-action="save-trigger" @click=${()=>{Ji(e)}}>${t.index===null?"Add":"Save"}</button>
    </div>
    <div class="form-sheet">
      <label class="lbl" for="wk-tname">Name</label>
      <input id="wk-tname" class="in" maxlength="40" placeholder="Fajr, Sunrise, Door opened" .value=${t.label}
        @input=${a=>q(e,{label:a.target.value})} />
      <span class="lbl">Kind</span>
      ${A([{value:"entity_time",label:"Time from an entity"},{value:"event",label:"When something happens"}],t.kind,a=>q(e,{kind:a,entity:"",attribute:"",preview:null}),"Kind")}
      <span class="lbl">Entity</span>
      <wk-entity-picker
        label="Entity"
        .source=${e.states}
        .filter=${t.kind==="entity_time"?Wn:null}
        .value=${t.entity}
        @picked=${a=>{let o=a.detail.value,l={entity:o,attribute:""};o.startsWith("sun.")&&t.kind==="entity_time"&&(l.attribute="next_rising"),t.label.trim()||(l.label=C(e.hass,o)),q(e,l)}}
      ></wk-entity-picker>
      ${t.kind==="entity_time"?r`<label class="lbl" for="wk-tattr">Use an attribute (optional)</label>
            <div class="selwrap">
              <select id="wk-tattr" @change=${a=>q(e,{attribute:a.target.value})}>
                <option value="" ?selected=${!t.attribute}>The state</option>
                ${[...new Set([...n,...t.attribute?[t.attribute]:[]])].map(a=>r`<option value=${a} ?selected=${a===t.attribute}>${a}</option>`)}
              </select>
              ${p("down")}
            </div>`:r`<span class="lbl">When it</span>
            ${A([{value:"to",label:"changes to"},{value:"above",label:"goes above"},{value:"below",label:"goes below"}],t.op,a=>q(e,{op:a,value:a==="to"?"on":""}),"When it")}
            <input class="in" aria-label="Value" inputmode=${t.op==="to"?"text":"decimal"}
              placeholder=${t.op==="to"?"on":typeof s=="string"?`a number in ${s}`:"a number"}
              .value=${t.value} @input=${a=>q(e,{value:a.target.value.trim()})} />
            <span class="lbl">For at least</span>
            ${P(t.forMinutes,"For at least, minutes",0,240,1,a=>q(e,{forMinutes:a}),"min")}
            <div class="s">Its time is not known ahead: alarms on it ring after it happens, inside their own time window.</div>`}
      <span class="lbl">Place</span>
      ${_r(e,t)}
      <div class="s now">${t.preview?`${t.preview} `:""}${Sr(e,t)}</div>
      ${t.index!==null?r`<button class="danger" ?disabled=${i>0} @click=${()=>{Ji(e,!0)}}>${p("trash")} Delete trigger</button>
            ${i?r`<div class="hint c">Used by ${O(i,"alarm")}: change those alarms first.</div>`:f}`:f}
    </div>`}var Tr=new Set(["hs","xy","rgb","rgbw","rgbww"]);function sa(e){let t=e?.supported_color_modes;if(!Array.isArray(t)||!t.length)return null;let n=t.map(String),s=n.some(i=>Tr.has(i));return{kelvin:s||n.includes("color_temp"),colour:s}}function ia(e){return e.color_temp_kelvin?"temperature":e.rgb_color?"colour":"none"}function aa(e,t,n){return t?t.kelvin?t.colour?null:n==="colour"?`${e} has no colour, only white: it gets the brightness and the temperature.`:`${e} has white only, no colour.`:n==="none"?`${e} only dims: it takes no temperature or colour.`:`${e} only dims: it gets the brightness only.`:null}var _t=[{name:"Red",rgb:[255,59,48]},{name:"Orange",rgb:[255,149,0]},{name:"Yellow",rgb:[255,214,10]},{name:"Green",rgb:[52,199,89]},{name:"Blue",rgb:[10,132,255]},{name:"Purple",rgb:[191,90,242]},{name:"Pink",rgb:[255,100,130]}],oa=[{name:"Warm",kelvin:2700},{name:"Neutral",kelvin:4e3},{name:"Daylight",kelvin:6500}];function ra(e){let t=/^#?([0-9a-f]{6})$/i.exec(e.trim());if(!t)return null;let n=parseInt(t[1],16);return[n>>16&255,n>>8&255,n&255]}function Nn(e){return"#"+e.map(t=>Math.round(t).toString(16).padStart(2,"0")).join("").toUpperCase()}function me(e){let t=e/100,n=t<=66?255:329.7*(t-60)**-.1332,s=t<=66?99.47*Math.log(t)-161.12:288.12*(t-60)**-.0755,i=t>=66?255:t<=19?0:138.52*Math.log(t-10)-305.04,a=[n,s,i].map(o=>Math.max(0,Math.min(255,Math.round(o))));return`rgb(${a[0]}, ${a[1]}, ${a[2]})`}var Cr=new Set(["light","cover","climate","button","input_button","script","scene","switch","fan","input_boolean","media_player","humidifier","siren","valve","water_heater","vacuum"]),Ln=e=>Cr.has(e.split(".")[0]),Pr=2e4,Er={minutes:null,start_pct:1,end_pct:100,start_kelvin:2200,end_kelvin:5e3};function ca(e,t,n,s,i){let a=`action_on:${n.config.id}`,o=e.val(a,n.on),l=t.actions.indexOf(n),c=n.last&&n.last.result!=="ok"&&!n.last.result.startsWith("skipped")?n.last.result:null;return r`<div class="row dev ${o?"":"off"}" data-in=${i}>
    <button class="rowbtn devbtn" data-actionrow=${n.config.id} ?disabled=${!s} @click=${()=>fa(e,l)}>
      <span class="dk">${p(He(n.config))}</span>
      <span class="rl">
        <span class="pn">${n.config.name}</span>
        <span class="s">${Fe(n)}</span>
        <span class="s2">${Dr(n.used_by)}</span>
        <span class="s2 ${o?"":"warn"}" data-switchword>${o?"On for every alarm":"Paused for every alarm"}</span>
        ${c?r`<span class="s2 warn">Last run: ${c}</span>`:f}
      </span>
    </button>
    ${M(o,`${n.config.name}: on for every alarm`,d=>{e.setSettings({action_on:{[n.config.id]:d}},a,d)})}
  </div>`}function ua(e,t){let n=e.mayChange(t),s=e.snapshot?.hub.places??[],i=e.val("place",t.defaults.place)??null,a=(c,d)=>n?r`<button class="lnk" data-action="add-action" aria-label=${d} @click=${()=>fa(e,null,c?[c]:null)}>+ Add action</button>`:f,o=r`<div class="row s">No actions yet. An action turns on a light (with a sunrise fade), opens covers slowly, starts the heating, runs a script or any Home Assistant action.</div>`,l=r`<div class="hint">
    An action says what to do. Each alarm sets when it runs, whether only while asleep, and its conditions. The switch pauses an action
    for every alarm; it is an entity too, so an automation can pause it.
  </div>`;return s.length?r`
    ${Qs(t.actions,c=>c.config.places,s,i).map(c=>r`<section class="place" data-place-section=${c.place??"every"}>
        ${W(c.place===i&&c.place?`${c.title} (${t.name} is here)`:c.title,a(c.place,c.place?`Add action in ${c.title}`:"Add action for every place"))}
        <div class="card list2">
          ${c.items.map(d=>ca(e,t,d,n,c.place??"every"))}
          ${c.items.length?f:r`<div class="row s">${c.place?"None here yet.":"None yet."}</div>`}
        </div>
      </section>`)}
    <div class="hint" data-hint="action-places">An action in a place runs only while ${t.name} is there; in another place the alarm rings without it.</div>
    ${l}
  `:r`
      ${W(`${_(t.name)} actions`,a(null,"Add action"))}
      <div class="card list2">${t.actions.map(c=>ca(e,t,c,n,"every"))} ${t.actions.length?f:o}</div>
      ${l}
    `}function Dr(e){return e.length?`Used by ${S([...new Set(e.map(t=>t.name||"Alarm"))])}`:"Not in an alarm yet"}function fa(e,t,n=null){if(!e.mayChange())return;let s=e.person,i=t===null?void 0:s?.actions[t],a=i?structuredClone(i.config):{name:"",kind:"on",entities:[],areas:[],places:n};e.actDraft={index:t,config:a,newPlace:null},e.sheet="action"}function D(e,t){let n=e.actDraft;n&&(e.actDraft={...n,config:{...n.config,...t}})}function Tt(e,t,n){let s={brightness_pct:void 0,color_temp_kelvin:void 0,rgb_color:void 0,transition:void 0,fade:void 0,hvac_mode:void 0,temperature:void 0,position:void 0,ramp_minutes:void 0};if(e==="light")return{...s,kind:e,brightness_pct:100};if(e==="cover")return{...s,kind:e,position:100,ramp_minutes:0};if(e==="climate"){let i=n.hass?.states?.[t]?.attributes.hvac_modes,a=Array.isArray(i)?String(i.find(o=>o!=="off")??i[0]??"heat"):"heat";return{...s,kind:e,hvac_mode:a,temperature:null}}return{...s,kind:e}}function On(e,t){let n=t.config,s=n.entities[0]??"",i=(a,o,l)=>r`<button class="rep ${o?"on":""}" role="radio" aria-checked=${o?"true":"false"} @click=${l}>${a}</button>`;switch(Ae(s||"switch.x")){case"light":return r`<div class="chips" role="radiogroup" aria-label="Do">
          ${i("On",!n.fade,()=>D(e,{fade:null,brightness_pct:n.brightness_pct??100}))}
          ${i("Fade like a sunrise",!!n.fade,()=>D(e,{fade:{...Er}}))}
        </div>
        ${n.fade?Rr(e,n.fade):Wr(e,t)}`;case"cover":{let a=n.position??100,o=a===100?"open":a===0?"close":"set";return r`<div class="chips" role="radiogroup" aria-label="Do">
          ${i("Open",o==="open",()=>D(e,{position:100}))}
          ${i("Close",o==="close",()=>D(e,{position:0}))}
          ${i("Set position",o==="set",()=>D(e,{position:50}))}
        </div>
        ${o==="set"?r`<div class="f row0 tight"><span class="pn">Position</span>
              ${P(a,"Position",5,95,5,l=>D(e,{position:l}),"%")}</div>`:f}
        <div class="f row0 tight"><span class="pn">Slowly over</span>
          ${P(n.ramp_minutes??0,"Slowly over, minutes",0,120,1,l=>D(e,{ramp_minutes:l}),"min")}</div>
        <div class="s">0 min: at once.</div>`}case"climate":{let a=e.hass?.states?.[s]?.attributes.hvac_modes,o=Array.isArray(a)?a.map(String):["heat","cool","auto","off"];return r`<div class="chips" role="radiogroup" aria-label="Do">
          ${o.map(l=>i(l,n.hvac_mode===l,()=>D(e,{hvac_mode:l})))}
        </div>
        <label class="f row0 tight"><span class="pn">Temperature (optional)</span>
          <input class="in short num" inputmode="decimal" .value=${n.temperature===null||n.temperature===void 0?"":String(n.temperature)}
            @change=${l=>{let c=l.target.value.trim();D(e,{temperature:c===""||Number.isNaN(Number(c))?null:Number(c)})}} /></label>`}case"press":return r`<div class="chips">${i("Press",!0,()=>{})}</div>`;case"script":case"scene":return r`<div class="chips">${i("Run",!0,()=>{})}</div>`;default:return r`<div class="chips" role="radiogroup" aria-label="Do">
        ${i("Turn on",n.kind==="on",()=>D(e,{kind:"on"}))}
        ${i("Turn off",n.kind==="off",()=>D(e,{kind:"off"}))}
      </div>`}}var St=(e,t=!1)=>r`<i class="dot ${t?"big":""}" style="background:${e}"></i>`,In=e=>Math.max(1,Math.min(100,Math.round(e/5)*5));function Wr(e,t){let n=t.config,s=n.entities[0]??"",i=s&&n.entities.length===1&&!n.areas.length?sa(e.hass?.states?.[s]?.attributes):null,a=ia(n),o=g=>{g!==a&&(g==="none"?D(e,{color_temp_kelvin:null,rgb_color:null}):g==="temperature"?D(e,{color_temp_kelvin:3e3,rgb_color:null}):D(e,{color_temp_kelvin:null,rgb_color:[..._t[1].rgb]}))},l=n.color_temp_kelvin??3e3,c=n.rgb_color??_t[1].rgb,d=Nn(c),h=aa(C(e.hass,s),i,a),u=!!i&&(a==="colour"&&!i.colour||a!=="none"&&!i.kelvin),m=(g,v,w,k)=>r`<button class="rep cc ${w?"on":""}" role="radio" aria-checked=${w?"true":"false"} @click=${k}>${St(v)}${g}</button>`;return r`<div class="f row0 tight"><span class="pn">Brightness</span>
      ${P(n.brightness_pct??100,"Brightness",1,100,5,g=>D(e,{brightness_pct:In(g)}),"%")}</div>
    <span class="lbl">Colour</span>
    ${A([{value:"none",label:"Unchanged"},{value:"temperature",label:"Temperature",disabled:i?.kelvin===!1&&a!=="temperature"},{value:"colour",label:"Colour",disabled:i?.colour===!1&&a!=="colour"}],a,o,"Colour")}
    ${a==="temperature"?r`<div class="f row0 tight"><span class="pn sw-l">${St(me(l))}Temperature</span>
            ${P(l,"Temperature",2e3,6500,100,g=>D(e,{color_temp_kelvin:g}),"K")}</div>
          <div class="chips" role="radiogroup" aria-label="White">
            ${oa.map(g=>m(g.name,me(g.kelvin),l===g.kelvin,()=>D(e,{color_temp_kelvin:g.kelvin})))}
          </div>
          <div class="s">2000 K is candle-warm, 6500 K is daylight.</div>`:f}
    ${a==="colour"?r`<div class="chips" role="radiogroup" aria-label="Colour">
            ${_t.map(g=>m(g.name,`rgb(${g.rgb.join(", ")})`,d===Nn(g.rgb),()=>D(e,{rgb_color:[...g.rgb]})))}
          </div>
          <label class="f row0 tight hexrow"><span class="pn">Custom</span>${St(d,!0)}
            <input class="in short num" maxlength="7" aria-label="Custom colour, #RRGGBB" .value=${d}
              @change=${g=>{let v=g.target,w=ra(v.value);w?D(e,{rgb_color:w}):(v.value=d,e.toast("Type a colour as #RRGGBB, for example #FF9500"))}} /></label>`:f}
    ${h?r`<div class="s ${u?"warn":""}">${h}</div>`:f}`}function Rr(e,t){let n=i=>D(e,{fade:{...t,...i}}),s=(i,a,o,l,c,d,h,u="")=>r`<div class="f row0 tight"><span class="pn sw-l">${u?St(u):f}${i}</span>${P(a,i,o,l,c,h,d)}</div>`;return r`<div class="ramp" style="background:linear-gradient(90deg, ${me(t.start_kelvin)} 0%, ${me(t.end_kelvin)} 100%)"
      aria-hidden="true"><i style="background:linear-gradient(90deg, rgba(0,0,0,${(1-t.start_pct/100).toFixed(2)}), rgba(0,0,0,${(1-t.end_pct/100).toFixed(2)}))"></i></div>
    <span class="lbl">Over</span>
    ${A([{value:"auto",label:"Until the alarm"},{value:"set",label:"Set time"}],t.minutes===null||t.minutes===void 0?"auto":"set",i=>n({minutes:i==="set"?t.minutes??15:null}),"Fade over")}
    ${t.minutes!==null&&t.minutes!==void 0?s("Minutes",t.minutes,5,240,5,"min",i=>n({minutes:i})):r`<div class="s">The time from the action to the alarm (an action 20 min before fades for 20 min); 15 min when it runs at or after the alarm.</div>`}
    <span class="lbl">Start</span>
    ${s("Brightness",t.start_pct,1,100,5,"%",i=>n({start_pct:In(i)}))}
    ${s("Temperature",t.start_kelvin,2e3,6500,100,"K",i=>n({start_kelvin:i}),me(t.start_kelvin))}
    <span class="lbl">End</span>
    ${s("Brightness",t.end_pct,1,100,5,"%",i=>n({end_pct:In(i)}))}
    ${s("Temperature",t.end_kelvin,2e3,6500,100,"K",i=>n({end_kelvin:i}),me(t.end_kelvin))}
    <div class="s">A light without colour temperature fades its brightness only. Changing the light by hand ends its fade.</div>`}async function da(e,t=!1){let n=e.actDraft,s=e.person;if(!n||!s)return;let i=n.config;if(!t&&i.kind==="service"){let c=i.name.trim()?di(e,i.call):"Give it a name first";if(c){e.toast(c);return}}else if(!t&&(!i.name.trim()||!i.entities.length)){e.toast("Give it a name and an entity first");return}let a=t?i.places??null:await Nr(e,n);if(a===void 0)return;let o=s.actions.map(c=>c.config),l=JSON.parse(JSON.stringify({...i,name:i.name.trim(),places:a}));n.index===null?o.push(l):t?o.splice(n.index,1):o[n.index]=l,await e.call("wakeup/actions/set",{person:s.id,actions:o})&&(e.closeSheet(),e.toast(t?`Deleted ${i.name}`:n.index===null?`Added ${i.name}`:"Action saved"))}async function Nr(e,t){let n=t.config.places?.length?t.config.places:null,s=t.newPlace?.trim();if(t.newPlace===null||t.newPlace===void 0)return n;if(!s){e.toast("Name the new place first");return}let i=await e.call("wakeup/places/add",{name:s});if(!i||typeof i.place!="string")return;let a=i.place,o=Date.now()+Pr;for(;!e.snapshot?.hub.places.some(c=>c.id===a);){if(Date.now()>o){e.toast(`${s} is made; Wake-up did not show it yet: press Save again`),e.actDraft&&(e.actDraft={...e.actDraft,config:{...e.actDraft.config,places:[...n??[],a]},newPlace:null});return}await new Promise(c=>window.setTimeout(c,150))}let l=[...n??[],a];return e.actDraft&&(e.actDraft={...e.actDraft,config:{...e.actDraft.config,places:l},newPlace:null}),l}function Mr(e,t,n){let s=e.snapshot?.hub.places??[],i=t.config.places??[],a=!i.length&&(t.newPlace===null||t.newPlace===void 0),o=c=>D(e,{places:c.length?c:null}),l=[...i.map(c=>s.find(d=>d.id===c)?.name??c),...t.newPlace!=null?[t.newPlace.trim()||"the new place"]:[]];return r`<span class="lbl">Places</span>
    <div class="chips" role="group" aria-label="Places">
      <button class="rep ${a?"on":""}" aria-pressed=${a?"true":"false"} data-place-chip="every"
        @click=${()=>{e.actDraft&&(e.actDraft={...e.actDraft,config:{...e.actDraft.config,places:null},newPlace:null})}}>Every place</button>
      ${s.map(c=>{let d=i.includes(c.id);return r`<button class="rep ${d?"on":""}" aria-pressed=${d?"true":"false"} data-place-chip=${c.id}
          @click=${()=>o(d?i.filter(h=>h!==c.id):[...i,c.id])}>${c.name}</button>`})}
      <button class="rep dash ${t.newPlace!=null?"on":""}" aria-pressed=${t.newPlace!=null?"true":"false"} data-action="new-place"
        @click=${()=>e.actDraft&&(e.actDraft={...e.actDraft,newPlace:t.newPlace!=null?null:""})}>${p("plus")} New place</button>
    </div>
    ${t.newPlace!=null?r`<input class="in" aria-label="New place name" maxlength="40" placeholder="City C" .value=${t.newPlace}
          @input=${c=>e.actDraft&&(e.actDraft={...e.actDraft,newPlace:c.target.value})} />`:f}
    <div class="s" data-places-line>
      ${a?`Runs wherever ${n.name} is.`:`Runs only while ${n.name} is in ${S(l)}; elsewhere the alarm rings without it.`}
    </div>`}async function zr(e){let t=e.actDraft,n=e.person;if(!t?.config.id||!n)return;let s=await e.call("wakeup/action/test",{person:n.id,action:t.config.id});s&&e.toast(`Test: ${typeof s.result=="string"?s.result:"sent"}`)}function Ir(e,t){let n=t.config,s=n.entities[0]??"";return r`<span class="lbl">Entity</span>
    <wk-entity-picker
      label="Entity"
      .source=${e.states}
      .filter=${Ln}
      .value=${s}
      @picked=${i=>{let a=i.detail.value,o=Ae(a),l=Ae(s||"x.x")===o&&s;D(e,{entities:[a],areas:o==="light"?n.areas:[],...l?{}:Tt(o,a,e),...n.name.trim()?{}:{name:C(e.hass,a)}})}}
    ></wk-entity-picker>
    ${n.entities.length>1||n.areas.length?r`<div class="s">Also: ${[...n.entities.slice(1).map(i=>C(e.hass,i)),...n.areas.map(i=>e.hass?.areas?.[i]?.name??i)].join(", ")}</div>`:f}
    ${s?r`<span class="lbl">Do</span>${On(e,t)}`:f}`}function ha(e){let t=e.actDraft,n=e.person;if(!t||!n)return r``;let s=t.config,i=t.index===null?0:n.actions[t.index]?.used_by.length??0,a=s.kind==="service",o=l=>{l==="any"!==a&&(e.actDraft={...t,config:{...s,...Tt("on","",e),kind:l==="any"?"service":"on",entities:[],areas:[],call:l==="any"?structuredClone(pn):void 0}})};return r`<div class="ebar sh">
      <button class="lnk" @click=${()=>e.closeSheet()}>Cancel</button>
      <h2>${t.index===null?"Add action":"Edit action"}</h2>
      <button class="lnk strong" data-action="save-action" @click=${()=>{da(e)}}>${t.index===null?"Add":"Save"}</button>
    </div>
    <div class="form-sheet">
      ${A([{value:"entity",label:"An entity"},{value:"any",label:"Any action",disabled:!e.admin&&!a}],a?"any":"entity",o,"What the action uses")}
      ${e.admin?f:r`<div class="s">${a?"Only an admin can change what this action calls.":"Any action is for admins: it runs without a user, so Home Assistant's admin-only actions would pass."}</div>`}
      <label class="lbl" for="wk-aname">Name</label>
      <input id="wk-aname" class="in" maxlength="40" placeholder=${a?"Announce wake-up, Start vacuum":"Lights on, Turn AC off"} .value=${s.name}
        @input=${l=>D(e,{name:l.target.value})} />
      ${(e.snapshot?.hub.places??[]).length||t.newPlace!=null||t.config.places?.length?Mr(e,t,n):f}
      ${a?fi(e,t):Ir(e,t)}
      <div class="s">When it runs, only while asleep or always, and its conditions are set in each alarm.</div>
      ${t.index!==null?r`<button class="btn wide" data-action="test-action" @click=${()=>{zr(e)}}>${p("play")} Test now</button>
            <button class="danger" @click=${()=>{da(e,!0)}}>${p("trash")} Delete action</button>
            ${i?r`<div class="hint c">Deleting it removes it from ${i} alarm${i===1?"":"s"}.</div>`:f}`:f}
    </div>`}function ma(e){let t=e.person,n=e.draft;if(!t||!n)return r``;let s=new Set(n.actions.map(a=>a.action)),i=t.actions.filter(a=>!s.has(a.config.id));return r`<div class="card flat picklist">
      ${i.map(a=>r`<button
            class="row rowbtn"
            @click=${()=>$n(e,{action:a.config.id,offset:0,when:null,conditions:null},!0)}
          >
            <span class="dk">${p(He(a.config))}</span>
            <span class="rl"><span class="pn">${a.config.name}</span><span class="s">${Fe(a)}</span></span>
            ${p("plus")}
          </button>`)}
      ${i.length?f:r`<div class="row s">Every action is in this alarm already.</div>`}
    </div>
    <div class="hint">New actions are made in the Actions tab. Each one comes in at the alarm; set its time next.</div>`}var Ct=6,Fn=720,Lr=2e4,Or=150;function pa(e){let t=e.snapshot;return!t?.loaded||t.me.setup!==null?!1:t.admin?t.people.length===0:!t.me.person}function Ur(e,t){let n=e.hass?.user?.id;return t?.people.find(s=>s.user_id&&s.user_id===n)?.entity??null}function Xe(e){let t=e.snapshot?.me.person?e.people.find(n=>n.id===e.snapshot?.me.person):void 0;e.flow={page:1,sub:"choose",entity:t?.person??null,person:t?.id??null,busy:!1,kind:"clock",hour:6,minute:0,repeat:"every_day",days:[],source:"",name:"",differs:!1,place:"",newPlace:null,offset:0,before:!0,trigger:null,made:"",alarm:null,action:null,madeActions:[],placeName:null,actWhen:"before",actMinutes:15},e.closeSheet(),e.draft=null,e.loadTargets(!0).then(n=>{let s=e.flow;if(!s||s.entity)return;let i=Ur(e,n),a=e.admin?n?.people.find(o=>!o.added)?.entity:null;y(e,{entity:i??a??null})})}function y(e,t){e.flow&&(e.flow={...e.flow,...t})}function H(e){let t=e.flow?.person;return t?e.people.find(n=>n.id===t):void 0}async function pe(e,t){let n=Date.now()+Lr;for(;!t();){if(Date.now()>n||!e.isConnected)return!1;await new Promise(s=>window.setTimeout(s,Or))}return!0}async function jn(e,t){let n=e.flow;n&&(y(e,{busy:!0}),await e.call("wakeup/setup/set",{state:t}),e.flowClosed=!0,e.flow=null,e.actDraft=null,n.person&&(e.chosen=n.person),e.openTab("alarms"),e.toast(t==="done"?"Wake-up is set up":"Setup skipped: Settings can run it again"))}async function Hr(e){let t=e.flow;if(!t?.entity)return e.toast("Choose who the alarms are for"),!1;let n=e.people.find(l=>l.person===t.entity);if(n)return y(e,{person:n.id}),e.chosen=n.id,!0;let s=await e.call("wakeup/person/add",e.admin?{entity:t.entity}:{}),i=s&&typeof s.person=="string"?s.person:null;if(!i)return!1;if(y(e,{person:i}),e.chosen=i,e.targets=null,!await pe(e,()=>!!H(e)))return e.toast("Wake-up did not show the new person yet: try Next again"),!1;let a=(await e.loadTargets(!0))?.people.find(l=>l.entity===t.entity)?.phones??[],o=H(e);if(o&&a.length&&!o.devices.length){let l=a.map(c=>({device_id:c,way:"phone"}));await e.call("wakeup/devices/set",{person:o.id,devices:l})&&await pe(e,()=>!!H(e)?.devices.length)}return!0}async function Fr(e,t){let n=e.flow;if(!n)return null;if(n.source.startsWith("trigger:"))return n.source.slice(8);let s=n.source,i=n.trigger?T(e,n.trigger):void 0;if(n.trigger&&n.made===`${s}|${n.name.trim()}|${n.differs?n.place:""}|${n.newPlace??""}`)return i||!e.isConnected||await pe(e,()=>!!T(e,n.trigger)),n.trigger;let a=n.name.trim()||C(e.hass,s),o=n.differs&&n.place||null;if(n.differs&&n.newPlace!==null){let g=n.newPlace.trim();if(!g)return e.toast("Give the new place a name first"),null;let v=await e.call("wakeup/places/add",{name:g});if(!v||typeof v.place!="string")return null;o=v.place,y(e,{place:o,newPlace:null})}if(n.differs&&!o)return e.toast("Choose the place this time belongs to"),null;let l=s.startsWith("sun.")?"next_rising":null,c=z(e).find(g=>g.config.kind==="entity_time"&&g.config.entity===s&&(g.config.attribute??null)===l&&(g.config.place??null)===o&&g.config.label.trim().toLowerCase()===a.toLowerCase());if(c)return c.config.id;let d=`${s}|${n.name.trim()}|${n.differs?o??"":""}|`,h={label:a,place:o,kind:"entity_time",entity:s,attribute:l},u=await e.call("wakeup/triggers/add",{trigger:h}),m=u&&typeof u.trigger=="string"?u.trigger:null;return m&&y(e,{trigger:m,made:d}),m&&o&&!t.place&&await e.call("wakeup/person/update",{person:t.id,changes:{place:o}}),m}async function jr(e){let t=e.flow,n=H(e);if(!t||!n)return!1;let s;if(t.kind==="clock")s={name:t.name.trim(),when:{kind:"clock",time:`${V(t.hour)}:${V(t.minute)}`},repeat:t.repeat,days:t.repeat==="custom"?ct(t.days):[]};else{if(!t.source)return e.toast("Choose where the time comes from"),!1;let o=await Fr(e,n);if(!o)return!1;y(e,{trigger:o});let l=T(e,o)?.config.label??(t.name.trim()||"Alarm");s={name:t.name.trim()||l,when:{kind:"trigger",trigger:o,offset:t.before?-t.offset:t.offset},repeat:"every_day",days:[]}}if(t.alarm){let o=t.alarm;return await pe(e,()=>!!H(e)?.alarms.some(l=>l.config.id===o))?!!await e.call("wakeup/alarm/update",{person:n.id,alarm:o,changes:s}):(e.toast("Wake-up did not show the first alarm yet: try Next again"),!1)}let i=await e.call("wakeup/alarm/add",{person:n.id,alarm:{...s,enabled:!0}}),a=i&&typeof i.alarm=="string"?i.alarm:null;return a?(y(e,{alarm:a}),!0):!1}function Br(e,t){let n=e.kind==="off"||e.kind==="climate"&&e.hvac_mode==="off"||e.kind==="cover"&&e.position===0;return(e.kind==="cover"?`${n?"Close":"Open"} ${t}`:e.kind==="press"?`Press ${t}`:e.kind==="script"?`Run ${t}`:e.kind==="scene"?`Scene ${t}`:`${t} ${n?"off":"on"}`).slice(0,40)}async function ga(e){let t=e.flow,n=H(e),s=e.actDraft;if(!t||!n)return!1;let i=s?.config.entities[0];if(!s||!i)return!0;let a={...s.config,name:s.config.name.trim()||Br(s.config,C(e.hass,i))},o=n.actions.map(k=>k.config),l=new Set(n.actions.map(k=>k.config.id)),c=t.action?o.findIndex(k=>k.id===t.action):-1;if(c>=0?o[c]={...a,id:t.action}:o.push(JSON.parse(JSON.stringify(a))),!await e.call("wakeup/actions/set",{person:n.id,actions:o}))return!1;let d=c>=0?t.action:null;if(!d){let k=()=>H(e)?.actions.find(N=>!l.has(N.config.id));if(await pe(e,()=>!!k()),d=k()?.config.id??null,!d)return e.toast("Wake-up did not show the new action yet: try Next again"),!1;y(e,{action:d})}t.alarm&&await pe(e,()=>!!H(e)?.alarms.some(k=>k.config.id===t.alarm));let h=H(e)?.alarms.find(k=>k.config.id===t.alarm);if(!h)return!0;let u=Math.min(Fn,Math.max(0,t.actMinutes)),m=t.actWhen==="before"?-u:t.actWhen==="after"?u:0,g={action:d,offset:m,when:null,conditions:null},v=[...h.config.actions.filter(k=>k.action!==d),g];return await e.call("wakeup/alarm/update",{person:n.id,alarm:h.config.id,changes:{actions:v}})?await pe(e,()=>!!H(e)?.alarms.find(k=>k.config.id===h.config.id)?.config.actions.some(k=>k.action===d&&k.offset===m))?!0:(e.toast("Wake-up did not show the action in the alarm yet: try again"),!1):!1}async function va(e){let t=e.flow;if(!t||t.busy)return;if(t.page===3&&t.sub==="choose"&&t.kind==="trigger"){y(e,{sub:"changing"});return}y(e,{busy:!0});let n=!0;try{t.page===1?n=await Hr(e):t.page===3?n=await jr(e):t.page===5&&(n=await ga(e))}finally{y(e,{busy:!1})}if(!n||!e.flow)return;if(t.page>=Ct){await jn(e,"done");return}let s=t.page+1;y(e,{page:s,sub:"choose"}),s===4&&e.loadTargets(!0),s===5&&Kr(e),e.renderRoot.querySelector(".setup")?.scrollTo?.({top:0})}function wa(e){let t=e.flow;!t||t.busy||(t.page===3&&t.sub==="changing"?y(e,{sub:"choose"}):t.page>1&&y(e,{page:t.page-1,sub:t.page-1===3&&t.kind==="trigger"?"changing":"choose"}))}var Bn=()=>({name:"",kind:"on",entities:[],areas:[]});async function Vr(e){if(!e.flow||e.flow.busy)return;if(!e.actDraft?.config.entities[0]){e.toast("Choose what the first action changes, or press Next");return}y(e,{busy:!0});let t=await ga(e).finally(()=>y(e,{busy:!1})),n=e.flow;!t||!n?.action||(y(e,{madeActions:[...n.madeActions.filter(s=>s!==n.action),n.action],action:null,actWhen:"before",actMinutes:15}),e.actDraft={index:null,config:Bn()})}function Kr(e){let t=H(e)?.actions.find(n=>n.config.id===e.flow?.action);t?e.actDraft={index:null,config:structuredClone(t.config)}:e.actDraft||(e.actDraft={index:null,config:Bn()})}function ie(e,t,n,s,i="Next",a=!0){let o=e.flow;return r`<div class="app setup" role="dialog" aria-label="Set up Wake-up">
    <div class="su-top">
      <span class="s">Set up Wake-up · step ${o.page} of ${Ct}</span>
      <button class="lnk strong" data-action="skip-setup" ?disabled=${o.busy} @click=${()=>{jn(e,"skipped")}}>Skip setup</button>
    </div>
    <div class="su-bars" aria-hidden="true">
      ${Array.from({length:Ct},(l,c)=>r`<i class=${c<o.page?"on":""}></i>`)}
    </div>
    <h2 class="su-t">${t}</h2>
    <div class="s su-sub">${n}</div>
    <div class="su-body">${s}</div>
    <div class="su-foot">
      <button class="lnk strong" data-action="setup-back" ?disabled=${o.busy||o.page===1&&o.sub==="choose"} @click=${()=>wa(e)}>
        Back
      </button>
      <button class="btn" data-action="setup-next" ?disabled=${o.busy||!a} @click=${()=>{va(e)}}>
        ${o.busy?"Saving\u2026":i}
      </button>
    </div>
  </div>`}function Un(e,t,n,s,i,a=""){return r`<button class="su-opt ${s?"on":""}" role="radio" aria-checked=${s?"true":"false"} data-option=${a} @click=${i}>
    ${e}
    <span class="rl"><span class="pn">${t}</span><span class="s">${n}</span></span>
    ${s?p("check","acc"):f}
  </button>`}function Hn(e){return r`<span class="dk">${p(e)}</span>`}function Gr(e){let t=e.flow,n=e.targets,s=e.hass?.user?.id,i=(n?.people??[]).filter(d=>e.admin||d.user_id&&d.user_id===s),a=d=>n?.phones.find(h=>h.device_id===d)?.name??"a phone",o=d=>{if(d.added)return`${d.entity} \xB7 in Wake-up already`;let h=d.phones.map(a);return h.length?`${d.entity} \xB7 ${h.join(", ")} found, ${h.length===1?"it":"they"} will ring`:`${d.entity} \xB7 no phone found yet: add a device in step 4`},l=[...i].sort((d,h)=>Number(d.added)-Number(h.added)||+(h.user_id===s)-+(d.user_id===s)),c;return n?l.length?c=r`<div class="su-opts" role="radiogroup" aria-label="Who is it for?">
        ${l.map(d=>Un(d.picture?ee(d.name,d.picture,!0):Hn("alarm"),`${d.name}${d.user_id&&d.user_id===s?" (you)":""}`,o(d),t.entity===d.entity,()=>y(e,{entity:d.entity}),d.entity))}
      </div>
      <div class="s su-note">
        ${e.admin?"Only admins see other people. Everyone else can set up their own alarms when they open Wake-up.":"You see and change only your own alarms; an admin sees everyone's."}
      </div>`:c=r`<div class="card pad s" data-empty="person">
      ${e.admin?"Home Assistant has no person yet. Add one in Settings, People, then run this setup again.":"No Home Assistant person is linked to your user: an admin has to create a Home Assistant person for you first. Skip setup for now, and press Set up my alarms once that is done."}
    </div>`:c=r`<div class="hint">Loading the people of Home Assistant…</div>`,ie(e,"Who is it for?","Who are these alarms for? Each person has their own alarms, devices and actions.",c,"Next",!!t.entity)}function qr(e){let t=e.flow,n=H(e);return r`<div class="app su-over">
    <div class="su-dim" aria-hidden="true" inert>
      ${e.renderAppBar()} ${e.renderTabs()}
      <main class="content">${n?ft(e,n):f}</main>
    </div>
    <div class="su-card" role="dialog" aria-label="Your alarms">
      <div class="su-top">
        <h2 class="pn">Your alarms</h2>
        <button class="lnk strong" data-action="skip-setup" ?disabled=${t.busy} @click=${()=>{jn(e,"skipped")}}>Skip setup</button>
      </div>
      <p class="s">
        The next alarm is at the top. Each alarm has its own switch, devices and actions. Tap an alarm to change it; Restore brings
        back one you deleted.
      </p>
      <div class="su-cfoot">
        <span class="s">step ${t.page} of ${Ct}</span>
        <span class="grow"></span>
        <button class="lnk strong" data-action="setup-back" ?disabled=${t.busy} @click=${()=>wa(e)}>Back</button>
        <button class="btn" data-action="setup-next" ?disabled=${t.busy} @click=${()=>{va(e)}}>Next</button>
      </div>
    </div>
  </div>`}function Yr(e){let t=e.flow,n=i=>y(e,i),s=r`<div class="su-opts" role="radiogroup" aria-label="Your first alarm">
      ${Un(Hn("clock"),"At a set time","For example 06:00 on work days",t.kind==="clock",()=>n({kind:"clock"}),"clock")}
      ${Un(Hn("bolt"),"At a changing time","A time from an entity, plus or minus minutes: a prayer time, sunrise, a phone's next alarm",t.kind==="trigger",()=>n({kind:"trigger"}),"trigger")}
    </div>
    ${t.kind==="clock"?r`<div class="card form su-clock">
          <div class="f">${Pn(e,t,n)}</div>
          <div class="f"><span class="lbl">Repeat</span>${En(e,t,n)}</div>
        </div>`:f}`;return ie(e,"Your first alarm","When should your first alarm ring?",s)}function Xr(e){let t=z(e).filter(s=>s.config.kind==="entity_time").map(s=>({value:`trigger:${s.config.id}`,name:s.name,detail:`Trigger \xB7 ${s.config.kind==="entity_time"?s.config.entity:""}`,words:s.config.kind==="entity_time"?s.config.entity:"",aside:s.next?R(s.next,e.zone):void 0})),n=Kt(e.hass,Wn).map(s=>{let i=e.hass?.states?.[s.value],a=s.value.startsWith("sun.")?i?.attributes.next_rising:i?.state,o=typeof a=="string"&&!Number.isNaN(Date.parse(a))?R(a,e.zone):null;return{...s,detail:o?`${s.value} \xB7 ${o}`:s.detail}});return[...t,...n]}function Jr(e){let t=e.flow,n=e.snapshot?.hub.places??[],s=t.source.startsWith("trigger:")?T(e,t.source.slice(8)):void 0,i=t.name.trim()||"this time",a=n.find(d=>d.id!==t.place)?.name,o=t.newPlace!==null?t.newPlace.trim()||"the new place":X(e,t.place),l=d=>y(e,{place:d,newPlace:null}),c=r`<div class="form-sheet su-form">
    <span class="lbl">The time comes from</span>
    <wk-entity-picker
      label="The time comes from"
      placeholder="Search triggers and time entities"
      .items=${Xr(e)}
      .value=${t.source}
      @picked=${d=>{let h=d.detail.value,u=h.startsWith("trigger:")?T(e,h.slice(8)):void 0;y(e,{source:h,name:u?u.config.label:t.name.trim()||C(e.hass,h)})}}
    ></wk-entity-picker>
    <label class="lbl" for="wk-su-name">Name</label>
    <input id="wk-su-name" class="in" maxlength="40" placeholder="Fajr, Sunrise" .value=${t.name}
      @input=${d=>y(e,{name:d.target.value})} />
    ${s?r`<div class="s">${s.config.place?`${s.name} belongs to a place: the alarm moves to the trigger with the same name in another place when your place changes.`:`${s.name} is the same wherever you are.`}</div>`:r`<span class="lbl">Is this time different in another city?</span>
          ${A([{value:"no",label:"No"},{value:"yes",label:"Yes"}],t.differs?"yes":"no",d=>y(e,{differs:d==="yes",newPlace:d==="yes"&&!n.length?t.newPlace??"":t.newPlace}),"Is this time different in another city?")}
          ${t.differs?r`<span class="lbl">Then it belongs to a place</span>
                <div class="chips" role="radiogroup" aria-label="Place">
                  ${n.map(d=>{let h=t.newPlace===null&&t.place===d.id;return r`<button class="rep ${h?"on":""}" role="radio" aria-checked=${h?"true":"false"} @click=${()=>l(d.id)}>${d.name}</button>`})}
                  <button class="rep dash ${t.newPlace!==null?"on":""}" role="radio" aria-checked=${t.newPlace!==null?"true":"false"}
                    data-action="new-place" @click=${()=>y(e,{newPlace:t.newPlace??""})}>${p("plus")} New place</button>
                </div>
                ${t.newPlace!==null?r`<input class="in" aria-label="New place name" maxlength="40" placeholder="City A" .value=${t.newPlace}
                      @input=${d=>y(e,{newPlace:d.target.value})} />`:f}
                <div class="s">
                  ${o?`Add ${a?`${_(a)}`:"another city's"} ${i} later; your alarm moves to it when your place is ${a??"that city"}.`:"Choose the place this time is for."}
                </div>`:r`<div class="s">The same wherever you are: no place needed.</div>`}`}
    <span class="lbl">Ring</span>
    ${P(t.offset,"Ring, minutes from the time",0,Fn,5,d=>y(e,{offset:d}),"min")}
    ${A([{value:"before",label:"Before"},{value:"after",label:"After"}],t.before?"before":"after",d=>y(e,{before:d==="before"}),"Before or after")}
    <div class="s">${t.offset?`${F(t.offset)} ${t.before?"before":"after"} ${i}.`:`At ${i}.`}</div>
  </div>`;return ie(e,"A changing time","",c,"Next",!!t.source)}function Zr(e){let t=H(e),n=e.targets;if(!t)return ie(e,"Where it rings","",r`<div class="hint">Loading…</div>`);let i=(n?.people.find(l=>l.entity===t.person)?.phones??[]).filter(l=>!t.devices.some(c=>c.config.device_id===l)),a=async l=>{let c=[...t.devices.map(d=>d.config),{device_id:l,way:"phone"}];await e.call("wakeup/devices/set",{person:t.id,devices:c})},o=r`
    ${W(`${_(t.name)} devices`)}
    <div class="card">
      ${t.devices.map(l=>{let c=`ring_on:${l.key}`,d=e.val(c,l.on);return r`<div class="row su-dev" data-device=${l.id}>
          <span class="dk">${p(l.target==="phone"||l.target==="person"?"phone":"speaker")}</span>
          <span class="rl"><span class="pn">${l.label}</span><span class="s">${d?"Rings":"Does not ring"}</span></span>
          <button class="su-check ${d?"on":""}" role="checkbox" aria-checked=${d?"true":"false"} aria-label="${l.label} rings"
            @click=${()=>{e.setSettings({ring_on:{[l.key]:!d}},c,!d)}}>${d?p("check"):f}</button>
        </div>`})}
      ${i.map(l=>{let c=n?.phones.find(d=>d.device_id===l)?.name??"Phone";return r`<div class="row su-dev">
          <span class="dk">${p("phone")}</span>
          <span class="rl"><span class="pn">${c}</span><span class="s">Found, not added</span></span>
          <button class="su-check" role="checkbox" aria-checked="false" aria-label="${c} rings" @click=${()=>{a(l)}}></button>
        </div>`})}
      ${t.devices.length||i.length?f:r`<div class="row"><span class="rl"><span class="s">No device found for ${t.name}: Wake-up rings all of
            ${_(t.name)} devices with the Companion app. Add a phone, speaker or other device.</span></span></div>`}
      <button class="row rowbtn" data-action="add-device" @click=${()=>{e.sheet="add-device",e.loadTargets(!0)}}>
        <span class="dk">${p("plus")}</span><span class="rl"><span class="pn acc">Add a device</span></span>
      </button>
    </div>
    <div class="s su-note">These ring every alarm unless an alarm picks its own: each alarm can choose its devices and a sound for each.</div>`;return ie(e,"Where it rings","The devices that ring your alarms.",o)}function Qr(e){let t=e.flow,n=H(e),s=n?.alarms.find(d=>d.config.id===t.alarm),i=e.actDraft,a=i?.config.entities[0]??"",o=d=>{if(!e.actDraft)return;let h=e.actDraft.config,u=Ae(d);e.actDraft={...e.actDraft,config:{...h,entities:[d],areas:[],...Tt(u,d,e),name:""}}},l=t.madeActions.filter(d=>d!==t.action).map(d=>({view:n?.actions.find(h=>h.config.id===d),entry:s?.config.actions.find(h=>h.action===d)})).filter(d=>!!d.view),c=r`${l.length?r`<div class="s">Made for ${s?.config.name||"your alarm"}:</div>
          <div class="card" data-made-actions>
            ${l.map(d=>r`<div class="row"><span class="dk">${p("check","acc")}</span>
                <span class="rl"><span class="pn">${d.view.config.name}</span><span class="s">${d.entry?_e(d.entry.offset):""}</span></span></div>`)}
          </div>`:f}
    <div class="form-sheet su-form">
    <span class="lbl">${l.length?"Another one (optional)":`Add one to ${s?.config.name||"your alarm"} (optional)`}</span>
    <wk-entity-picker label="Entity" placeholder="Search a lamp, the AC, a switch" .source=${e.states} .filter=${Ln} .value=${a}
      @picked=${d=>o(d.detail.value)}></wk-entity-picker>
    ${a&&i?r`<span class="lbl">Do</span>${On(e,i)}
          <span class="lbl">When</span>
          ${A([{value:"before",label:"Before"},{value:"at",label:"At the alarm"},{value:"after",label:"After"}],t.actWhen,d=>y(e,{actWhen:d}),"When")}
          ${t.actWhen==="at"?f:r`<div class="f row0 tight"><span class="pn">${t.actWhen==="before"?"Before the alarm":"After the alarm"}</span>
                ${P(t.actMinutes,"Minutes",1,Fn,5,d=>y(e,{actMinutes:d}),"min")}</div>`}
          <div class="links">
            <button class="lnk" data-action="add-another" ?disabled=${t.busy} @click=${()=>{Vr(e)}}>${p("plus")} Add another</button>
            <button class="lnk" data-action="clear-action" @click=${()=>{e.actDraft={index:null,config:Bn()},y(e,{action:null})}}>
              ${l.length?"No more":"No action now"}
            </button>
          </div>`:f}
    <div class="s">Not now is fine: the Actions tab is always there.</div>
  </div>`;return ie(e,"Actions","Actions run around the alarm: a lamp that fades on before it, the AC off at the alarm, the coffee maker after it. Each alarm sets when its actions run.",c)}async function el(e){let t=e.flow?.placeName?.trim();if(!t){e.toast("Name the new place first");return}let n=await e.call("wakeup/places/add",{name:t});!n||typeof n.place!="string"||(y(e,{placeName:null}),await e.setSettings({place:n.place},"place",n.place))}function tl(e){let t=e.flow,n=H(e);if(!n)return ie(e,"Settings","",r`<div class="hint">Loading…</div>`,"Finish");let s=e.snapshot?.hub.places??[],i=e.val("place",n.defaults.place)??"",a=e.val("snooze_on",n.defaults.snooze_on),o=(c,d)=>{let h=t.placeName===null&&i===c;return r`<button class="rep ${h?"on":""}" role="radio" aria-checked=${h?"true":"false"} data-place-chip=${c||"none"}
      @click=${()=>{y(e,{placeName:null}),e.setSettings({place:c||null},"place",c||null)}}>${d}</button>`},l=r`<div class="card form">
      <div class="f">
        <span class="pn">Place</span>
        <div class="chips" role="radiogroup" aria-label="Place">
          ${o("","No place")} ${s.map(c=>o(c.id,c.name))}
          <button class="rep dash ${t.placeName!==null?"on":""}" data-action="new-place"
            @click=${()=>y(e,{placeName:t.placeName===null?"":null})}>${p("plus")} New place</button>
        </div>
        ${t.placeName!==null?r`<div class="namerow">
              <input class="in" aria-label="New place name" maxlength="40" placeholder="City C" .value=${t.placeName}
                @input=${c=>y(e,{placeName:c.target.value})} />
              <button class="btn" data-action="add-place" @click=${()=>{el(e)}}>Add</button>
            </div>`:f}
        <div class="s">A place for each city whose times differ; alarms on a trigger follow it.</div>
      </div>
      <div class="f">
        <div class="row0">
          <span class="pn">Asleep</span>
          <button class="lnk" data-action="setup-asleep" @click=${()=>dn(e,n,i&&s.some(c=>c.id===i)?i:null)}>Change</button>
        </div>
        <span class="s acc su-val" data-asleep-now>${wt(e,n)}</span>
      </div>
      <div class="f row0">
        <span class="pn">Ring for</span>
        ${I(e.val("ring_duration",n.defaults.ring_duration),Kn,c=>{e.setSettings({ring_duration:c},"ring_duration",c)},"Ring for")}
      </div>
      ${a?r`${Ye(e,n,"snooze_minutes","Snooze length",1,30,"min")} ${Ye(e,n,"snooze_limit","Snooze times",0,10,"")}`:f}
    </div>
    <div class="s su-note">
      Asleep: the sensors that say ${n.name} is asleep (a focus, a bed sensor). Alarms ring only while asleep unless an alarm says
      otherwise; no sensors counts as asleep. Run this setup again from Settings.
    </div>`;return ie(e,"Settings",`Last, the settings that apply to all of ${_(n.name)} alarms.`,l,"Finish")}function Vn(e){let t=e.flow;switch(t.page){case 2:return qr(e);case 3:return t.sub==="changing"?Jr(e):Yr(e);case 4:return Zr(e);case 5:return Qr(e);case 6:return tl(e);default:return Gr(e)}}var Kn=[...Array.from({length:12},(e,t)=>String((t+1)*5)).map(e=>({value:e,label:`${e} min`})),{value:"indefinite",label:"Indefinite"}];function Pt(e,t,n){return e.val(n,t.defaults[n])}function Gn(e,t,n,s,i=""){let a=Pt(e,t,n);return r`<div class="f row0">
    <span class="rl"><span class="pn">${s}</span>${i?r`<span class="s">${i}</span>`:f}</span>
    ${M(a,s,o=>{e.setSettings({[n]:o},n,o)})}
  </div>`}function Ye(e,t,n,s,i,a,o){let l=Pt(e,t,n);return r`<div class="f row0">
    <span class="pn">${s}</span>
    ${P(l,s,i,a,1,c=>{e.setSettings({[n]:c},n,c)},o)}
  </div>`}function nl(e){if(e.asleep===null)return"unknown";let t=e.asleep?"asleep":"not asleep";return e.asleep_assumed?`${t} (assumed: no sensor could be read)`:t}function ka(e,t){let n=e.snapshot?.hub.places??[],s=e.val("place",t.defaults.place)??"",i=s?Ws(e,t,s):[],a=e.ui.removePerson===!0,o=e.appearance,l=`${it.find(c=>c.accent===o.accent)?.label??o.accent.toUpperCase()} \xB7 ${o.mode[0].toUpperCase()}${o.mode.slice(1)}`;return r`<div class="setcols"><div class="setcol">
    ${W("Place")}
    <div class="card form">
      <div class="f">
        ${I(s,[{value:"",label:n.length?"No place: alarms use their own trigger":"No places yet"},...n.map(c=>({value:c.id,label:c.name}))],c=>{e.setSettings({place:c||null},"place",c||null)},"Place",!n.length)}
        <div class="s">Alarms on a trigger with a place follow this. An automation can set it too (the Place select of ${t.name}).</div>
        ${i.length?r`<div class="s warn">
              ${p("info")} In ${X(e,s)}, ${S(i.map(c=>c.config.name||"Alarm"))}
              ${i.length===1?"is":"are"} off: no trigger with ${i.length===1?"its":"their"} name there. Add it in Triggers.
            </div>`:f}
      </div>
    </div>
    ${W("Defaults for alarms")}
    <div class="card form">
      <div class="f row0">
        <span class="pn">Ring for</span>
        ${I(Pt(e,t,"ring_duration"),Kn,c=>{e.setSettings({ring_duration:c},"ring_duration",c)},"Ring for")}
      </div>
      ${Gn(e,t,"snooze_on","Snooze")}
      ${Pt(e,t,"snooze_on")?r`${Ye(e,t,"snooze_minutes","Snooze length",1,30,"min")}
          ${Ye(e,t,"snooze_limit","Snooze times",0,10,"")}`:f}
      ${Gn(e,t,"alarms_on",`All of ${_(t.name)} alarms`)}
    </div>
    <div class="card sub" data-card="asleep">
      <div class="row subh"><span class="rl"><span class="lbl m0">Asleep</span>
        <span class="s">Alarms ring only while ${t.name} is asleep, unless an alarm says otherwise.</span></span></div>
      ${si(e,t)}
      <div class="row">${Gn(e,t,"ring_when_unknown","Ring when asleep is unknown","When no asleep sensor can be read")}</div>
      <div class="row s" data-now>Right now: <b class="acc">&nbsp;${nl(t)}</b></div>
    </div>
    <div class="card sub" data-card="default-conditions">${Ys(e,t)}</div>
    <div class="hint">Each alarm can use these or its own.</div>
    <div class="actions">
      <button class="btn" data-action="test-ring" @click=${()=>{e.testRing()}}>${p("bell")} Test ring</button>
    </div>
    </div><div class="setcol">
    ${W("Setup and sharing")}
    <div class="card">
      <button
        class="row rowbtn"
        data-action="run-setup"
        @click=${async()=>{await e.call("wakeup/setup/set",{state:null})&&(e.flowClosed=!1,Xe(e))}}
      >
        <span class="rl"><span class="pn">Run the setup again</span><span class="s">Add a person or an alarm step by step</span></span>
        ${p("chev")}
      </button>
      ${e.admin?sl(e):f}
    </div>
    <div class="card look-card">
      <button class="row rowbtn" data-action="look" @click=${()=>e.sheet="look"}>
        <span class="rl"><span class="pn">Look of the view</span></span>
        <span class="s acc">${l}</span>${p("chev")}
      </button>
    </div>
    ${e.admin?r`<div class="actions">
          ${a?r`<button
                  class="btn danger-btn"
                  data-action="confirm-remove-person"
                  @click=${async()=>{await e.call("wakeup/person/remove",{person:t.id})&&(e.chosen=null,e.setUi("removePerson",!1),e.toast(`Removed ${t.name}`))}}
                >
                  Remove ${t.name} and their alarms
                </button>
                <button class="btn ghost" data-action="keep-person" @click=${()=>e.setUi("removePerson",!1)}>Keep</button>`:r`<button class="btn danger-btn" data-action="remove-person" @click=${()=>e.setUi("removePerson",!0)}>
                ${p("trash")} Remove from Wake-up
              </button>`}
        </div>`:f}
  </div></div>`}function sl(e){let t=e.snapshot?.hub.see_everyone??[],n=e.users,s=o=>n?.find(l=>l.id===o)?.name??"Unknown user",i=o=>{e.call("wakeup/hub/update",{changes:{see_everyone:o}})},a=(n??[]).filter(o=>!t.includes(o.id)).map(o=>({value:o.id,name:o.name,detail:"Home Assistant user"}));return r`<div class="f su-see">
    <span class="pn">These users see everyone</span>
    <span class="s">For shared screens such as a bedside tablet: they see every person and can stop or snooze any alarm; they still change
      only their own.</span>
    ${t.length?r`<div class="chips" role="list" aria-label="Users who see everyone">
          ${t.map(o=>r`<span class="rep on" role="listitem">${s(o)}
              <button class="x" aria-label="Remove ${s(o)}" @click=${()=>i(t.filter(l=>l!==o))}>${p("close")}</button></span>`)}
        </div>`:f}
    ${n?a.length?r`<wk-entity-picker label="Add a user" placeholder="Search users" .items=${a} .value=${""}
            @picked=${o=>i([...t,o.detail.value])}></wk-entity-picker>`:r`<span class="s">Every user is in the list.</span>`:r`<span class="s">Loading the users…</span>`}
  </div>`}function ba(e){let t=e.snapshot;if(!t)return r``;let n=e.admin,s=e.ui.scope??(t.appearance.me||!n?"me":"home"),i=e.pending.appearance??(s==="me"?t.appearance.me??t.appearance.home:t.appearance.home),a=(c,d)=>{let h={accent:c,mode:d};(s==="me"||!t.appearance.me)&&(e.pending={...e.pending,appearance:h}),e.call("wakeup/appearance/set",{scope:s,accent:c,mode:d})},o=ze.test(i.accent)&&!it.some(c=>c.accent===i.accent),l=ze.test(i.accent)?i.accent:gs;return r`<div class="card flat form">
      <div class="f">
        <span class="lbl">Colour</span>
        <div class="sws" role="radiogroup" aria-label="Colour">
          ${it.map(c=>r`<button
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
            @change=${c=>{let d=c.target.value.trim(),h=d.startsWith("#")?d:`#${d}`;ze.test(h)?a(h.toLowerCase(),i.mode):e.toast("Use a colour like #03A9F4")}}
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
        ${A([{value:"home",label:"Everyone (home default)",disabled:!n},{value:"me",label:"Only me"}],s,c=>e.setUi("scope",c),"Use it for")}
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
        ${A([{value:"auto",label:"Auto"},{value:"light",label:"Light"},{value:"dark",label:"Dark"}],i.mode,c=>a(i.accent,c),"Mode")}
        <div class="s">Auto follows the device, like Home Assistant: light by day, dark when the device is dark.</div>
      </div>
    </div>
    ${W("Preview")}
    <div class="card">
      <div class="row al">
        <span class="rl"><span class="t num sm">06:00</span><span class="s">Work · Sun to Thu</span></span>
        ${M(!0,"Preview switch",()=>{})}
      </div>
    </div>`}function $a(e){let t=e.person,n=(e.targets?.people??[]).filter(i=>!i.added),s=e.ui.addPerson===!0;return r`
    <div class="plist" role="listbox" aria-label="People">
      ${e.people.map(i=>{let a=i.id===t?.id,o=i.next?`Next: ${i.next.name} ${R(i.next.time,e.zone)}`:"Next: No alarm set";return r`<button
          class="prow2 ${a?"sel":""}"
          role="option"
          aria-selected=${a?"true":"false"}
          @click=${()=>e.pick(i.id)}
        >
          ${ee(i.name,i.picture,!0)}
          <span class="rl"><span class="pn">${i.name}</span><span class="s">${o}</span></span>
          ${a?r`<span class="dot" aria-hidden="true"></span>`:f}
        </button>`})}
    </div>
    ${s?f:r`<div class="hint pick-help">Opened from a ringing device or the bedside screen, the view shows the person whose alarm rings.</div>`}
    ${e.admin?r`<button
            class="prow2 add"
            aria-expanded=${s?"true":"false"}
            @click=${()=>e.setUi("addPerson",!s)}
          >
            <span class="av big ghost">${p("plus")}</span>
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
  `}function ya(e){let t=e.person;if(!t)return r``;let n=[...t.trash].reverse();return r`<div class="card flat">
      ${n.map(s=>{let i=s.config,a=i.when,o=a?.kind==="trigger"?Ue(a.offset,T(e,a.trigger)?.name??"a trigger"):s.time,l=rt({repeat:s.repeat,days:lt(i.days??[])},e.now,e.zone);return r`<div class="row">
            <span class="rl">
              <span class="t num sm ${a?.kind==="trigger"?"ev":""}">${o}</span>
              <span class="s">${i.name||"Alarm"} · ${l}</span>
            </span>
            <button
              class="btn ghost"
              @click=${async()=>{await e.call("wakeup/alarm/restore",{person:t.id,alarm:i.id})&&(e.sheet=t.trash.length>1?"restore":null,e.toast(`Restored ${i.name||o}`))}}
            >
              ${p("restore")} Restore
            </button>
          </div>`})}
    </div>
    ${n.length?f:r`<div class="hint">No deleted alarms.</div>`}`}var ge=[{tab:"alarms",label:"Alarms"},{tab:"devices",label:"Devices"},{tab:"triggers",label:"Triggers"},{tab:"actions",label:"Actions"},{tab:"settings",label:"Settings"}],il=8e3,al=5e3,ol=3e4,rl=600,ll=560,cl=380,dl=720,ul=1024,ve=class extends K{constructor(){super(...arguments);this.narrow=!1;this.isPanel=!1;this.config=null;this.snapshot=null;this.error=null;this.tab="alarms";this.chosen=null;this.sheet=null;this.draft=null;this.snack=null;this.layout="phone";this.cols=!1;this.desk=!1;this.now=Date.now();this.pending={};this.targets=null;this.sounds=null;this.ui={};this.condDraft=null;this.trigDraft=null;this.actDraft=null;this.placeDraft=null;this.notifyDraft=null;this.entDraft=null;this.setDraft=null;this.asleepDraft=null;this.flow=null;this.flowClosed=!1;this.users=null;this.onReady=()=>{this.unsubscribe||this.subscribe()};this.onWindowResize=()=>this.measure();this.onVisibility=()=>this.schedule();this.onLocation=()=>this.requestUpdate();this.audio=null;this.states=()=>this.hass}connectedCallback(){super.connectedCallback(),this.resize=new ResizeObserver(()=>this.measure()),this.resize.observe(this),window.addEventListener("resize",this.onWindowResize),window.addEventListener("location-changed",this.onLocation),window.addEventListener("popstate",this.onLocation),document.addEventListener("visibilitychange",this.onVisibility),this.subscribe(),this.schedule()}tabFromUrl(){let n=new URLSearchParams(window.location.search).get("tab");n&&(n==="sounds"||ge.some(s=>s.tab===n))&&this.openTab(n)}disconnectedCallback(){super.disconnectedCallback(),this.resize?.disconnect(),window.removeEventListener("resize",this.onWindowResize),window.removeEventListener("location-changed",this.onLocation),window.removeEventListener("popstate",this.onLocation),document.removeEventListener("visibilitychange",this.onVisibility),window.clearTimeout(this.timer),window.clearTimeout(this.snackTimer),this.unsubscribeAll(),this.stopAudio()}willUpdate(n){n.has("hass")&&this.hass&&this.hass.connection!==this.connection&&this.subscribe(),this.applyLook()}measure(){let n=this.getBoundingClientRect().width||window.innerWidth,s=window.innerHeight,i=n<rl?"phone":s<ll?"bedside":"wide";i!==this.layout&&(this.layout=i),this.setAttribute("layout",i);let a=n>=dl,o=n>=ul;a!==this.cols&&(this.cols=a),o!==this.desk&&(this.desk=o),this.toggleAttribute("cols",a),this.placeSheet(),this.toggleAttribute("tight",n<cl)}schedule(){if(window.clearTimeout(this.timer),!this.isConnected||document.visibilityState==="hidden")return;this.now=Date.now();let n=6e4-this.now%6e4+50;this.timer=window.setTimeout(()=>this.schedule(),Math.min(ol,n))}subscribe(){if(!this.hass||!this.isConnected)return;let n=this.hass.connection;if(n===this.connection&&this.unsubscribe)return;this.unsubscribeAll(),this.connection=n,n.addEventListener("ready",this.onReady);let s=n.subscribeMessage(i=>this.onSnapshot(i),{type:"wakeup/subscribe"},{resubscribe:!0});this.unsubscribe=s,s.catch(i=>{this.unsubscribe===s&&(this.unsubscribe=void 0),this.error=`Wake-up is not available: ${he(i)}`})}unsubscribeAll(){let n=this.unsubscribe;this.unsubscribe=void 0,this.connection?.removeEventListener("ready",this.onReady),this.connection=void 0,n?.then(s=>s()).catch(()=>{})}onSnapshot(n){if(n.failed){this.snapshot=null,this.sheet=null,this.flow=null,this.error=`Wake-up failed to load: ${n.failed}. Settings, Devices & services, Wake-up shows more.`;return}if(this.error=null,!n.loaded&&this.snapshot)return;let s=!this.snapshot;this.snapshot=n,this.pending={},s&&this.tabFromUrl(),!this.flow&&!this.flowClosed&&pa(this)&&Xe(this)}async call(n,s){if(!this.hass)return null;try{return await this.hass.callWS({type:n,...s})??{}}catch(i){return this.pending={},this.toast(he(i)),null}}async setSettings(n,s,i){let a=this.person;a&&(s&&(this.pending={...this.pending,[s]:i}),await this.call("wakeup/person/update",{person:a.id,changes:n}))}val(n,s){return n in this.pending?this.pending[n]:s}setUi(n,s){this.ui={...this.ui,[n]:s}}async loadTargets(n=!1){if(!this.snapshot)return null;if(this.targets&&!n)return this.targets;let s=await this.call("wakeup/targets",{});return s&&(this.targets=s),this.targets}async loadUsers(){if(!(!this.admin||!this.hass))try{let n=await this.hass.callWS({type:"config/auth/list"});this.users=n.filter(s=>!s.system_generated&&s.is_active).map(s=>({id:s.id,name:s.name||s.id}))}catch(n){this.toast(`Cannot read the users: ${he(n)}`)}}async loadSounds(){let n=await this.call("wakeup/sounds/list",{});n&&(this.sounds=n)}toast(n,s,i=al){window.clearTimeout(this.snackTimer),this.snack={text:n,action:s},this.snackTimer=window.setTimeout(()=>this.snack=null,i)}undo(n,s){this.toast(n,{label:"Undo",run:s},il)}play(n,s){if(this.ui.playing===n){this.stopAudio();return}this.stopAudio();let i=new Audio(s);i.addEventListener("ended",()=>this.stopAudio()),i.play().catch(a=>{this.stopAudio(),this.toast(`Cannot play ${n}: ${he(a)}`)}),this.audio=i,this.setUi("playing",n)}stopAudio(){this.audio&&(this.audio.pause(),this.audio=null),this.ui.playing&&this.setUi("playing",null)}get people(){return this.snapshot?.people??[]}get person(){let n=this.people;if(!n.length)return;let s=new URLSearchParams(window.location.search).get("person");for(let i of[this.chosen,s,this.config?.person??null,this.snapshot?.me.person??null]){let a=i?n.find(o=>o.id===i):void 0;if(a)return a}return n[0]}get ringing(){let n=a=>!!a&&a.state!=="idle"&&!!a.ring;if(!this.isPanel&&!this.config?.person)return this.people.find(a=>n(a)&&a.state==="ringing")??this.people.find(a=>n(a));let i=this.person;return n(i)?i:void 0}get zone(){return this.snapshot?.hub.time_zone??Intl.DateTimeFormat().resolvedOptions().timeZone}get admin(){return!!this.snapshot?.admin}mayChange(n=this.person){return!!n&&(this.admin||this.snapshot?.me.person===n.id)}get appearance(){let n=this.snapshot?.appearance;return n?.me??n?.home??{accent:"theme",mode:"auto"}}applyLook(){let n=this.pending.appearance??this.appearance,s=n.mode==="auto"?!!this.hass?.themes?.darkMode:n.mode==="dark";this.setAttribute("scheme",s?"dark":"light"),this.toggleAttribute("fixed",n.mode!=="auto");let i=ps(n);for(let a of["--wk-chosen-accent","--wk-chosen-accent-text","--wk-chosen-snooze-text"])this.style.removeProperty(a);for(let a of i.split(";")){let[o,...l]=a.split(":");o.trim()&&l.length&&this.style.setProperty(o.trim(),l.join(":").trim())}}pick(n){this.chosen=n,this.closeSheet(),this.draft=null,this.ui={}}openTab(n){let s=n==="sounds";this.tab=s?"devices":n,this.ui={},this.tab==="settings"&&this.loadUsers(),this.tab==="devices"&&(this.loadSounds(),this.admin&&this.loadTargets()),s&&this.updateComplete.then(()=>this.renderRoot.querySelector("#wk-sounds")?.scrollIntoView({block:"start"}))}openEditor(n){let s=this.person;if(!s)return;let i=Oi(this,s,n);i&&(this.draft=i),this.admin&&this.loadTargets()}closeSheet(){let n=this.sheet==="condition"?this.condDraft?.where:void 0;if(n==="entry"&&this.entDraft){this.condDraft=null,this.sheet="alarm-action";return}if(n==="set"&&this.setDraft){this.condDraft=null,this.sheet="set",pt(this);return}if(n==="asleep"&&this.asleepDraft){this.condDraft=null,this.sheet="asleep",kt(this);return}this.sheet=null,this.entDraft=null,this.setDraft=null,this.asleepDraft=null,this.condDraft=null,this.trigDraft=null,this.actDraft=null,this.placeDraft=null,this.notifyDraft=null,this.ui={...this.ui,addKind:null}}async testRing(n){let s=this.person;if(!s)return;let i={person:s.id};n&&(i.device=n),await this.call("wakeup/ring/test",i)&&this.toast("Test ring sent")}render(){let n=this.snapshot,s=this.config?.mode==="ringing";if(!n)return s&&!this.error?f:r`<div class="app"><div class="empty">${this.error??"Loading Wake-up\u2026"}</div></div>`;let i=this.ringing;if(i)return r`${ji(this,i)}${this.renderSnack()}`;if(s)return f;if(this.flow){let l=this.layout!=="phone"&&this.flow.page!==2?r`<div class="su-wrap">${Vn(this)}</div>`:Vn(this);return r`${l}${this.renderSheet()}${this.renderSnack()}`}let a=this.person;return a?this.draft?r`${Hi(this,a,this.draft)}${this.renderSheet()}${this.renderSnack()}`:this.layout==="bedside"?r`${zs(this,a)}${this.renderSheet()}${this.renderSnack()}`:r`<div class="app">
        ${this.renderAppBar()} ${this.renderTabs()}
        <main class="content" role="tabpanel" aria-label=${ge.find(o=>o.tab===this.tab)?.label??""}>
          ${this.renderTab(a)}
        </main>
      </div>
      ${this.renderSheet()} ${this.renderSnack()}`:r`<div class="app">
          ${this.renderAppBar()}
          <div class="empty">
            ${this.admin?"No person has alarms yet.":"You have no alarms yet."}
            <button class="btn" data-action="run-setup" @click=${()=>Xe(this)}>
              ${p("alarm")} ${this.admin?"Set up Wake-up":"Set up my alarms"}
            </button>
            ${this.admin?r`<button class="btn ghost" @click=${()=>this.openPicker()}>${p("plus")} Add a person</button>`:f}
          </div>
        </div>
        ${this.renderSheet()} ${this.renderSnack()}`}renderTab(n){switch(this.tab){case"triggers":return Zi(this,n);case"actions":return ua(this,n);case"devices":return zi(this,n);case"settings":return ka(this,n);default:return ft(this,n)}}openPicker(){this.sheet="picker",this.admin&&this.loadTargets(!0)}renderAppBar(){let n=this.person;return r`<header class="appbar">
      ${this.isPanel&&this.narrow?r`<ha-menu-button .hass=${this.hass} .narrow=${this.narrow}></ha-menu-button>`:f}
      <h1 class="appttl">Wake-up</h1>
      ${n||this.admin?r`<button
            class="chip-sel"
            data-action="picker"
            aria-haspopup="dialog"
            aria-label="Whose alarms: ${n?.name??"nobody"}"
            @click=${()=>this.openPicker()}
          >
            ${n?ee(n.name,n.picture):f}
            <span>${n?.name??"People"}</span>${p("down")}
          </button>`:f}
    </header>`}renderTabs(){return r`<nav class="tabs" role="tablist" aria-label="Wake-up" @keydown=${s=>{let i=ge.findIndex(o=>o.tab===this.tab),a=s.key==="ArrowRight"?1:s.key==="ArrowLeft"?-1:0;a&&(s.preventDefault(),this.openTab(ge[(i+a+ge.length)%ge.length].tab),this.updateComplete.then(()=>this.renderRoot.querySelector(".tab[aria-selected='true']")?.focus({preventScroll:!0})))}}>
      ${ge.map(s=>r`<button
            role="tab"
            class="tab ${s.tab===this.tab?"act":""}"
            data-tab=${s.tab}
            aria-selected=${s.tab===this.tab?"true":"false"}
            tabindex=${s.tab===this.tab?0:-1}
            @click=${()=>this.openTab(s.tab)}
          >
            ${s.label}
          </button>`)}
    </nav>`}renderSheet(){let n=this.sheet;if(!n)return f;let s=()=>this.closeSheet(),i={picker:()=>({title:"Whose alarms?",body:$a(this)}),restore:()=>({title:"Restore an alarm",body:ya(this)}),"add-device":()=>({title:"Add a device",body:Ii(this)}),condition:()=>({title:this.condDraft?.index===null?"Add condition":"Change condition",body:Vs(this),form:!0}),trigger:()=>({title:this.trigDraft?.index===null?"Add trigger":"Change trigger",body:na(this),form:!0}),action:()=>({title:this.actDraft?.index===null?"Add action":"Change action",body:ha(this),form:!0}),"pick-action":()=>({title:"Add an action to this alarm",body:ma(this)}),"alarm-action":()=>({title:"An action in this alarm",body:ki(this),form:!0}),"copy-actions":()=>({title:"Copy actions from another alarm",body:bi(this)}),set:()=>({title:"Condition set",body:Xs(this),form:!0}),"sounds-help":()=>({title:"About sounds",body:Ei(this)}),place:()=>({title:"Place",body:Qi(this),form:!0}),look:()=>({title:"Look of the view",body:ba(this)}),notify:()=>({title:"Notification",body:Li(this),form:!0}),asleep:()=>({title:"Asleep",body:ai(this),form:!0})},{title:a,body:o,form:l}=i[n]();return r`<div class="scrim" @click=${s}></div>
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
                <button class="ib" aria-label="Close" @click=${s}>${p("close")}</button>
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
    </div>`:f}updated(n){n.has("sheet")&&this.sheet&&(this.placeSheet(),this.renderRoot.querySelector(".sheet")?.focus({preventScroll:!0}))}placeSheet(){if(!this.renderRoot)return;let n=this.renderRoot.querySelector(".scrim"),s=this.getBoundingClientRect(),i=n?.getBoundingClientRect()??{left:0,width:window.innerWidth};if(!s.width||!i.width)return;let a=Math.max(0,s.left-i.left),o=Math.min(s.width,i.width-a);this.style.setProperty("--wk-view-l",`${Math.round(a)}px`),this.style.setProperty("--wk-view-w",`${Math.round(o)}px`)}setConfig(n){if(!n||typeof n!="object")throw new Error("Invalid configuration");if(n.mode&&n.mode!=="full"&&n.mode!=="ringing")throw new Error('mode must be "full" or "ringing"');this.config={...n}}getCardSize(){return this.config?.mode==="ringing"?1:10}getGridOptions(){return{columns:"full",rows:"auto",min_columns:6}}static getStubConfig(){return{type:"custom:wakeup-card"}}};ve.styles=[ms,hs],ve.properties={hass:{attribute:!1,hasChanged:(n,s)=>!s||n?.connection!==s.connection||n?.themes?.darkMode!==s.themes?.darkMode||n?.user?.id!==s.user?.id||n?.localize!==s.localize},narrow:{type:Boolean},panel:{attribute:!1},snapshot:{state:!0},error:{state:!0},tab:{state:!0},chosen:{state:!0},sheet:{state:!0},draft:{state:!0},snack:{state:!0},layout:{state:!0},cols:{state:!0},desk:{state:!0},now:{state:!0},pending:{state:!0},targets:{state:!0},sounds:{state:!0},ui:{state:!0},condDraft:{state:!0},trigDraft:{state:!0},actDraft:{state:!0},placeDraft:{state:!0},notifyDraft:{state:!0},entDraft:{state:!0},setDraft:{state:!0},asleepDraft:{state:!0},config:{state:!0},flow:{state:!0},users:{state:!0}};function he(e){if(e&&typeof e=="object"){let t=e;if(typeof t.message=="string"&&t.message)return t.message;if(typeof t.code=="string")return t.code}return String(e)}var qn=class extends ve{},Yn=class extends ve{constructor(){super(...arguments);this.isPanel=!0}connectedCallback(){this.setAttribute("panel",""),super.connectedCallback()}};customElements.get("wakeup-card")||customElements.define("wakeup-card",qn);customElements.get("wakeup-panel")||customElements.define("wakeup-panel",Yn);window.customCards=window.customCards??[];window.customCards.some(e=>e.type==="wakeup-card")||window.customCards.push({type:"wakeup-card",name:"Wake-up",description:"Wake-up alarms: clock and prayer alarms, devices, sounds and wake lights per person.",preview:!1,documentationURL:"https://github.com/The-HBA/ha-wakeup"});export{qn as WakeupCard,Yn as WakeupPanel};
