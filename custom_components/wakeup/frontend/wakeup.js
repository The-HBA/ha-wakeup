var Te=globalThis,Ee=Te.ShadowRoot&&(Te.ShadyCSS===void 0||Te.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,Ve=Symbol(),St=new WeakMap,de=class{constructor(t,n,s){if(this._$cssResult$=!0,s!==Ve)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=t,this.t=n}get styleSheet(){let t=this.o,n=this.t;if(Ee&&t===void 0){let s=n!==void 0&&n.length===1;s&&(t=St.get(n)),t===void 0&&((this.o=t=new CSSStyleSheet).replaceSync(this.cssText),s&&St.set(n,t))}return t}toString(){return this.cssText}},L=e=>new de(typeof e=="string"?e:e+"",void 0,Ve),F=(e,...t)=>{let n=e.length===1?e[0]:t.reduce((s,i,a)=>s+(o=>{if(o._$cssResult$===!0)return o.cssText;if(typeof o=="number")return o;throw Error("Value passed to 'css' function must be a 'css' function result: "+o+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(i)+e[a+1],e[0]);return new de(n,e,Ve)},Tt=(e,t)=>{if(Ee)e.adoptedStyleSheets=t.map(n=>n instanceof CSSStyleSheet?n:n.styleSheet);else for(let n of t){let s=document.createElement("style"),i=Te.litNonce;i!==void 0&&s.setAttribute("nonce",i),s.textContent=n.cssText,e.appendChild(s)}},Ke=Ee?e=>e:e=>e instanceof CSSStyleSheet?(t=>{let n="";for(let s of t.cssRules)n+=s.cssText;return L(n)})(e):e;var{is:rs,defineProperty:ls,getOwnPropertyDescriptor:cs,getOwnPropertyNames:ds,getOwnPropertySymbols:us,getPrototypeOf:hs}=Object,Pe=globalThis,Et=Pe.trustedTypes,ps=Et?Et.emptyScript:"",fs=Pe.reactiveElementPolyfillSupport,ue=(e,t)=>e,qe={toAttribute(e,t){switch(t){case Boolean:e=e?ps:null;break;case Object:case Array:e=e==null?e:JSON.stringify(e)}return e},fromAttribute(e,t){let n=e;switch(t){case Boolean:n=e!==null;break;case Number:n=e===null?null:Number(e);break;case Object:case Array:try{n=JSON.parse(e)}catch{n=null}}return n}},Ct=(e,t)=>!rs(e,t),Pt={attribute:!0,type:String,converter:qe,reflect:!1,useDefault:!1,hasChanged:Ct};Symbol.metadata??=Symbol("metadata"),Pe.litPropertyMetadata??=new WeakMap;var W=class extends HTMLElement{static addInitializer(t){this._$Ei(),(this.l??=[]).push(t)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(t,n=Pt){if(n.state&&(n.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(t)&&((n=Object.create(n)).wrapped=!0),this.elementProperties.set(t,n),!n.noAccessor){let s=Symbol(),i=this.getPropertyDescriptor(t,s,n);i!==void 0&&ls(this.prototype,t,i)}}static getPropertyDescriptor(t,n,s){let{get:i,set:a}=cs(this.prototype,t)??{get(){return this[n]},set(o){this[n]=o}};return{get:i,set(o){let l=i?.call(this);a?.call(this,o),this.requestUpdate(t,l,s)},configurable:!0,enumerable:!0}}static getPropertyOptions(t){return this.elementProperties.get(t)??Pt}static _$Ei(){if(this.hasOwnProperty(ue("elementProperties")))return;let t=hs(this);t.finalize(),t.l!==void 0&&(this.l=[...t.l]),this.elementProperties=new Map(t.elementProperties)}static finalize(){if(this.hasOwnProperty(ue("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(ue("properties"))){let n=this.properties,s=[...ds(n),...us(n)];for(let i of s)this.createProperty(i,n[i])}let t=this[Symbol.metadata];if(t!==null){let n=litPropertyMetadata.get(t);if(n!==void 0)for(let[s,i]of n)this.elementProperties.set(s,i)}this._$Eh=new Map;for(let[n,s]of this.elementProperties){let i=this._$Eu(n,s);i!==void 0&&this._$Eh.set(i,n)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(t){let n=[];if(Array.isArray(t)){let s=new Set(t.flat(1/0).reverse());for(let i of s)n.unshift(Ke(i))}else t!==void 0&&n.push(Ke(t));return n}static _$Eu(t,n){let s=n.attribute;return s===!1?void 0:typeof s=="string"?s:typeof t=="string"?t.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(t=>this.enableUpdating=t),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(t=>t(this))}addController(t){(this._$EO??=new Set).add(t),this.renderRoot!==void 0&&this.isConnected&&t.hostConnected?.()}removeController(t){this._$EO?.delete(t)}_$E_(){let t=new Map,n=this.constructor.elementProperties;for(let s of n.keys())this.hasOwnProperty(s)&&(t.set(s,this[s]),delete this[s]);t.size>0&&(this._$Ep=t)}createRenderRoot(){let t=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return Tt(t,this.constructor.elementStyles),t}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(t=>t.hostConnected?.())}enableUpdating(t){}disconnectedCallback(){this._$EO?.forEach(t=>t.hostDisconnected?.())}attributeChangedCallback(t,n,s){this._$AK(t,s)}_$ET(t,n){let s=this.constructor.elementProperties.get(t),i=this.constructor._$Eu(t,s);if(i!==void 0&&s.reflect===!0){let a=(s.converter?.toAttribute!==void 0?s.converter:qe).toAttribute(n,s.type);this._$Em=t,a==null?this.removeAttribute(i):this.setAttribute(i,a),this._$Em=null}}_$AK(t,n){let s=this.constructor,i=s._$Eh.get(t);if(i!==void 0&&this._$Em!==i){let a=s.getPropertyOptions(i),o=typeof a.converter=="function"?{fromAttribute:a.converter}:a.converter?.fromAttribute!==void 0?a.converter:qe;this._$Em=i;let l=o.fromAttribute(n,a.type);this[i]=l??this._$Ej?.get(i)??l,this._$Em=null}}requestUpdate(t,n,s,i=!1,a){if(t!==void 0){let o=this.constructor;if(i===!1&&(a=this[t]),s??=o.getPropertyOptions(t),!((s.hasChanged??Ct)(a,n)||s.useDefault&&s.reflect&&a===this._$Ej?.get(t)&&!this.hasAttribute(o._$Eu(t,s))))return;this.C(t,n,s)}this.isUpdatePending===!1&&(this._$ES=this._$EP())}C(t,n,{useDefault:s,reflect:i,wrapped:a},o){s&&!(this._$Ej??=new Map).has(t)&&(this._$Ej.set(t,o??n??this[t]),a!==!0||o!==void 0)||(this._$AL.has(t)||(this.hasUpdated||s||(n=void 0),this._$AL.set(t,n)),i===!0&&this._$Em!==t&&(this._$Eq??=new Set).add(t))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(n){Promise.reject(n)}let t=this.scheduleUpdate();return t!=null&&await t,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(let[i,a]of this._$Ep)this[i]=a;this._$Ep=void 0}let s=this.constructor.elementProperties;if(s.size>0)for(let[i,a]of s){let{wrapped:o}=a,l=this[i];o!==!0||this._$AL.has(i)||l===void 0||this.C(i,void 0,a,l)}}let t=!1,n=this._$AL;try{t=this.shouldUpdate(n),t?(this.willUpdate(n),this._$EO?.forEach(s=>s.hostUpdate?.()),this.update(n)):this._$EM()}catch(s){throw t=!1,this._$EM(),s}t&&this._$AE(n)}willUpdate(t){}_$AE(t){this._$EO?.forEach(n=>n.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(t)),this.updated(t)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(t){return!0}update(t){this._$Eq&&=this._$Eq.forEach(n=>this._$ET(n,this[n])),this._$EM()}updated(t){}firstUpdated(t){}};W.elementStyles=[],W.shadowRootOptions={mode:"open"},W[ue("elementProperties")]=new Map,W[ue("finalized")]=new Map,fs?.({ReactiveElement:W}),(Pe.reactiveElementVersions??=[]).push("2.1.2");var et=globalThis,Rt=e=>e,Ce=et.trustedTypes,Mt=Ce?Ce.createPolicy("lit-html",{createHTML:e=>e}):void 0,Lt="$lit$",U=`lit$${Math.random().toFixed(9).slice(2)}$`,Ut="?"+U,gs=`<${Ut}>`,V=document,pe=()=>V.createComment(""),fe=e=>e===null||typeof e!="object"&&typeof e!="function",tt=Array.isArray,ms=e=>tt(e)||typeof e?.[Symbol.iterator]=="function",Ge=`[ 	
\f\r]`,he=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,zt=/-->/g,Dt=/>/g,j=RegExp(`>|${Ge}(?:([^\\s"'>=/]+)(${Ge}*=${Ge}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`,"g"),Wt=/'/g,Nt=/"/g,Ht=/^(?:script|style|textarea|title)$/i,nt=e=>(t,...n)=>({_$litType$:e,strings:t,values:n}),r=nt(1),m=nt(2),Yi=nt(3),K=Symbol.for("lit-noChange"),d=Symbol.for("lit-nothing"),It=new WeakMap,B=V.createTreeWalker(V,129);function Ot(e,t){if(!tt(e)||!e.hasOwnProperty("raw"))throw Error("invalid template strings array");return Mt!==void 0?Mt.createHTML(t):t}var vs=(e,t)=>{let n=e.length-1,s=[],i,a=t===2?"<svg>":t===3?"<math>":"",o=he;for(let l=0;l<n;l++){let c=e[l],u,p,h=-1,f=0;for(;f<c.length&&(o.lastIndex=f,p=o.exec(c),p!==null);)f=o.lastIndex,o===he?p[1]==="!--"?o=zt:p[1]!==void 0?o=Dt:p[2]!==void 0?(Ht.test(p[2])&&(i=RegExp("</"+p[2],"g")),o=j):p[3]!==void 0&&(o=j):o===j?p[0]===">"?(o=i??he,h=-1):p[1]===void 0?h=-2:(h=o.lastIndex-p[2].length,u=p[1],o=p[3]===void 0?j:p[3]==='"'?Nt:Wt):o===Nt||o===Wt?o=j:o===zt||o===Dt?o=he:(o=j,i=void 0);let k=o===j&&e[l+1].startsWith("/>")?" ":"";a+=o===he?c+gs:h>=0?(s.push(u),c.slice(0,h)+Lt+c.slice(h)+U+k):c+U+(h===-2?l:k)}return[Ot(e,a+(e[n]||"<?>")+(t===2?"</svg>":t===3?"</math>":"")),s]},ge=class e{constructor({strings:t,_$litType$:n},s){let i;this.parts=[];let a=0,o=0,l=t.length-1,c=this.parts,[u,p]=vs(t,n);if(this.el=e.createElement(u,s),B.currentNode=this.el.content,n===2||n===3){let h=this.el.content.firstChild;h.replaceWith(...h.childNodes)}for(;(i=B.nextNode())!==null&&c.length<l;){if(i.nodeType===1){if(i.hasAttributes())for(let h of i.getAttributeNames())if(h.endsWith(Lt)){let f=p[o++],k=i.getAttribute(h).split(U),J=/([.?@])?(.*)/.exec(f);c.push({type:1,index:a,name:J[2],strings:k,ctor:J[1]==="."?Ye:J[1]==="?"?Ze:J[1]==="@"?Je:ee}),i.removeAttribute(h)}else h.startsWith(U)&&(c.push({type:6,index:a}),i.removeAttribute(h));if(Ht.test(i.tagName)){let h=i.textContent.split(U),f=h.length-1;if(f>0){i.textContent=Ce?Ce.emptyScript:"";for(let k=0;k<f;k++)i.append(h[k],pe()),B.nextNode(),c.push({type:2,index:++a});i.append(h[f],pe())}}}else if(i.nodeType===8)if(i.data===Ut)c.push({type:2,index:a});else{let h=-1;for(;(h=i.data.indexOf(U,h+1))!==-1;)c.push({type:7,index:a}),h+=U.length-1}a++}}static createElement(t,n){let s=V.createElement("template");return s.innerHTML=t,s}};function Q(e,t,n=e,s){if(t===K)return t;let i=s!==void 0?n._$Co?.[s]:n._$Cl,a=fe(t)?void 0:t._$litDirective$;return i?.constructor!==a&&(i?._$AO?.(!1),a===void 0?i=void 0:(i=new a(e),i._$AT(e,n,s)),s!==void 0?(n._$Co??=[])[s]=i:n._$Cl=i),i!==void 0&&(t=Q(e,i._$AS(e,t.values),i,s)),t}var Xe=class{constructor(t,n){this._$AV=[],this._$AN=void 0,this._$AD=t,this._$AM=n}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(t){let{el:{content:n},parts:s}=this._$AD,i=(t?.creationScope??V).importNode(n,!0);B.currentNode=i;let a=B.nextNode(),o=0,l=0,c=s[0];for(;c!==void 0;){if(o===c.index){let u;c.type===2?u=new me(a,a.nextSibling,this,t):c.type===1?u=new c.ctor(a,c.name,c.strings,this,t):c.type===6&&(u=new Qe(a,this,t)),this._$AV.push(u),c=s[++l]}o!==c?.index&&(a=B.nextNode(),o++)}return B.currentNode=V,i}p(t){let n=0;for(let s of this._$AV)s!==void 0&&(s.strings!==void 0?(s._$AI(t,s,n),n+=s.strings.length-2):s._$AI(t[n])),n++}},me=class e{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(t,n,s,i){this.type=2,this._$AH=d,this._$AN=void 0,this._$AA=t,this._$AB=n,this._$AM=s,this.options=i,this._$Cv=i?.isConnected??!0}get parentNode(){let t=this._$AA.parentNode,n=this._$AM;return n!==void 0&&t?.nodeType===11&&(t=n.parentNode),t}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(t,n=this){t=Q(this,t,n),fe(t)?t===d||t==null||t===""?(this._$AH!==d&&this._$AR(),this._$AH=d):t!==this._$AH&&t!==K&&this._(t):t._$litType$!==void 0?this.$(t):t.nodeType!==void 0?this.T(t):ms(t)?this.k(t):this._(t)}O(t){return this._$AA.parentNode.insertBefore(t,this._$AB)}T(t){this._$AH!==t&&(this._$AR(),this._$AH=this.O(t))}_(t){this._$AH!==d&&fe(this._$AH)?this._$AA.nextSibling.data=t:this.T(V.createTextNode(t)),this._$AH=t}$(t){let{values:n,_$litType$:s}=t,i=typeof s=="number"?this._$AC(t):(s.el===void 0&&(s.el=ge.createElement(Ot(s.h,s.h[0]),this.options)),s);if(this._$AH?._$AD===i)this._$AH.p(n);else{let a=new Xe(i,this),o=a.u(this.options);a.p(n),this.T(o),this._$AH=a}}_$AC(t){let n=It.get(t.strings);return n===void 0&&It.set(t.strings,n=new ge(t)),n}k(t){tt(this._$AH)||(this._$AH=[],this._$AR());let n=this._$AH,s,i=0;for(let a of t)i===n.length?n.push(s=new e(this.O(pe()),this.O(pe()),this,this.options)):s=n[i],s._$AI(a),i++;i<n.length&&(this._$AR(s&&s._$AB.nextSibling,i),n.length=i)}_$AR(t=this._$AA.nextSibling,n){for(this._$AP?.(!1,!0,n);t!==this._$AB;){let s=Rt(t).nextSibling;Rt(t).remove(),t=s}}setConnected(t){this._$AM===void 0&&(this._$Cv=t,this._$AP?.(t))}},ee=class{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(t,n,s,i,a){this.type=1,this._$AH=d,this._$AN=void 0,this.element=t,this.name=n,this._$AM=i,this.options=a,s.length>2||s[0]!==""||s[1]!==""?(this._$AH=Array(s.length-1).fill(new String),this.strings=s):this._$AH=d}_$AI(t,n=this,s,i){let a=this.strings,o=!1;if(a===void 0)t=Q(this,t,n,0),o=!fe(t)||t!==this._$AH&&t!==K,o&&(this._$AH=t);else{let l=t,c,u;for(t=a[0],c=0;c<a.length-1;c++)u=Q(this,l[s+c],n,c),u===K&&(u=this._$AH[c]),o||=!fe(u)||u!==this._$AH[c],u===d?t=d:t!==d&&(t+=(u??"")+a[c+1]),this._$AH[c]=u}o&&!i&&this.j(t)}j(t){t===d?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,t??"")}},Ye=class extends ee{constructor(){super(...arguments),this.type=3}j(t){this.element[this.name]=t===d?void 0:t}},Ze=class extends ee{constructor(){super(...arguments),this.type=4}j(t){this.element.toggleAttribute(this.name,!!t&&t!==d)}},Je=class extends ee{constructor(t,n,s,i,a){super(t,n,s,i,a),this.type=5}_$AI(t,n=this){if((t=Q(this,t,n,0)??d)===K)return;let s=this._$AH,i=t===d&&s!==d||t.capture!==s.capture||t.once!==s.once||t.passive!==s.passive,a=t!==d&&(s===d||i);i&&this.element.removeEventListener(this.name,this,s),a&&this.element.addEventListener(this.name,this,t),this._$AH=t}handleEvent(t){typeof this._$AH=="function"?this._$AH.call(this.options?.host??this.element,t):this._$AH.handleEvent(t)}},Qe=class{constructor(t,n,s){this.element=t,this.type=6,this._$AN=void 0,this._$AM=n,this.options=s}get _$AU(){return this._$AM._$AU}_$AI(t){Q(this,t)}};var ws=et.litHtmlPolyfillSupport;ws?.(ge,me),(et.litHtmlVersions??=[]).push("3.3.3");var Ft=(e,t,n)=>{let s=n?.renderBefore??t,i=s._$litPart$;if(i===void 0){let a=n?.renderBefore??null;s._$litPart$=i=new me(t.insertBefore(pe(),a),a,void 0,n??{})}return i._$AI(e),i};var st=globalThis,z=class extends W{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){let t=super.createRenderRoot();return this.renderOptions.renderBefore??=t.firstChild,t}update(t){let n=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(t),this._$Do=Ft(n,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return K}};z._$litElement$=!0,z.finalized=!0,st.litElementHydrateSupport?.({LitElement:z});var ks=st.litElementPolyfillSupport;ks?.({LitElement:z});(st.litElementVersions??=[]).push("4.2.2");var jt=F`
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
`;var bs=[["--wk-bg","--primary-background-color","#f4f5f7","#111111"],["--wk-surface","--card-background-color","#ffffff","#1c1c1c"],["--wk-surface-2","--secondary-background-color","#eef1f4","#2a2a2a"],["--wk-text","--primary-text-color","#141414","#e1e1e1"],["--wk-text-2","--secondary-text-color","#646a73","#9b9b9b"],["--wk-off","--disabled-color","#c7ccd3","#4a4a4a"],["--wk-divider","--divider-color","#e3e6ea","#2c2c2c"],["--wk-danger","--error-color","#db4437","#ef5350"],["--wk-radius","--ha-card-border-radius","12px","12px"],["--wk-shadow","--ha-card-box-shadow","0 1px 2px rgba(0,0,0,.08), 0 0 0 1px #e3e6ea","0 0 0 1px #2c2c2c"],["--wk-knob-off",null,"#ffffff","#e1e1e1"],["--wk-scrim",null,"rgba(0,0,0,.45)","rgba(0,0,0,.6)"],["--wk-elevation",null,"0 4px 18px rgba(0,0,0,.18)","0 4px 18px rgba(0,0,0,.6)"]],it="#03a9f4",Me="#ffffff",at="#000000";function Re(e,t){return bs.map(([n,s,i,a])=>{let o=e==="light"?i:a;return`${n}: ${t&&s?`var(${s}, ${o})`:o};`}).join(`
`)}var $s=`
  --wk-accent: var(--wk-chosen-accent, var(--primary-color, ${it}));
  --wk-accent-text: var(--wk-chosen-accent-text, var(--text-primary-color, ${Me}));
  --wk-ring-bg: var(--wk-accent);
  --wk-ring-text: var(--wk-accent-text);
  --wk-snooze-bg: var(--wk-accent-text);
  --wk-snooze-text: var(--wk-chosen-snooze-text, color-mix(in srgb, var(--wk-accent) 72%, ${at}));
  --wk-stop-bg: color-mix(in srgb, var(--wk-accent-text) 14%, transparent);
  --wk-stop-border: color-mix(in srgb, var(--wk-accent-text) 30%, transparent);
  --wk-knob: ${Me};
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
`,Bt=F`
  :host {
    ${L($s)}
    ${L(Re("light",!0))}
    --wk-font: var(--wk-font-auto);
  }
  :host([scheme="dark"]) {
    ${L(Re("dark",!0))}
  }
  :host([fixed][scheme="light"]) {
    ${L(Re("light",!1))}
    --wk-font: var(--wk-font-fixed);
  }
  :host([fixed][scheme="dark"]) {
    ${L(Re("dark",!1))}
    --wk-font: var(--wk-font-fixed);
  }
`,ze=[{label:"Theme",accent:"theme",color:`var(--primary-color, ${it})`},{label:"Orange",accent:"#ff9f0a",color:"#ff9f0a"},{label:"Green",accent:"#34c759",color:"#34c759"},{label:"Teal",accent:"#30b0c7",color:"#30b0c7"},{label:"Purple",accent:"#af52de",color:"#af52de"},{label:"Pink",accent:"#ff375f",color:"#ff375f"},{label:"Red",accent:"#ff453a",color:"#ff453a"},{label:"Amber",accent:"#ffcc00",color:"#ffcc00"}],ve=/^#[0-9a-fA-F]{6}$/;function ys(e){let t=n=>{let s=parseInt(e.slice(n,n+2),16)/255;return s<=.03928?s/12.92:((s+.055)/1.055)**2.4};return .2126*t(1)+.7152*t(3)+.0722*t(5)}function xs(e){let t=ys(e);return 1.05/(t+.05)>=(t+.05)/.05?Me:at}function Vt(e){let t=e.accent;if(!ve.test(t))return"";let n=xs(t),s=n===Me?`color-mix(in srgb, ${t} 72%, ${at})`:t;return`--wk-chosen-accent: ${t}; --wk-chosen-accent-text: ${n}; --wk-chosen-snooze-text: ${s};`}var Kt=it;var As={check:m`<path d="M5 12l5 5 9-10"/>`,search:m`<circle cx="11" cy="11" r="6"/><path d="M20 20l-4.5-4.5"/>`,bolt:m`<path d="M13 3L5 14h6l-1 7 8-11h-6z"/>`,clock:m`<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>`,help:m`<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 015 .5c0 1.5-2.5 2-2.5 3.5M12 17h.01"/>`,copy:m`<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M4 16V5a1 1 0 011-1h11"/>`,blinds:m`<path d="M4 4h16M5 4v16M19 4v16M5 9h14M5 14h14"/>`,snow:m`<path d="M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9M9 4l3 2 3-2M9 20l3-2 3 2"/>`,power:m`<path d="M12 3v9M6.3 6.3a8 8 0 1011.4 0"/>`,box:m`<rect x="5" y="5" width="14" height="14" rx="3"/>`,pin:m`<path d="M12 21s-7-6.2-7-11a7 7 0 0114 0c0 4.8-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>`,bed:m`<path d="M3 18V7M3 14h18v4M21 14v-2a3 3 0 00-3-3h-7v5M7 11.5h.01"/>`,gauge:m`<path d="M4 16a8 8 0 1116 0M12 16l4-5"/>`,button:m`<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/>`,plus:m`<path d="M12 5v14M5 12h14"/>`,play:m`<path d="M8 5l11 7-11 7z" fill="currentColor" stroke="none"/>`,pause:m`<path d="M8 5v14M16 5v14"/>`,chev:m`<path d="M9 6l6 6-6 6"/>`,down:m`<path d="M6 9l6 6 6-6"/>`,up:m`<path d="M6 15l6-6 6 6"/>`,trash:m`<path d="M4 7h16M10 11v6M14 11v6M6 7l1 12h10l1-12M9 7V4h6v3"/>`,edit:m`<path d="M4 20h4L19 9l-4-4L4 16z"/>`,upload:m`<path d="M12 16V4M6 10l6-6 6 6M4 20h16"/>`,phone:m`<rect x="7" y="3" width="10" height="18" rx="2"/><path d="M11 18h2"/>`,bell:m`<path d="M6 16V11a6 6 0 0112 0v5l2 2H4zM10 21h4"/>`,sun:m`<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4 12H2M22 12h-2M5 5l1.5 1.5M17.5 17.5L19 19M5 19l1.5-1.5M17.5 6.5L19 5"/>`,speaker:m`<rect x="6" y="3" width="12" height="18" rx="2"/><circle cx="12" cy="14" r="3"/><path d="M12 7h.01"/>`,music:m`<path d="M9 18V6l10-2v12"/><circle cx="7" cy="18" r="2"/><circle cx="17" cy="16" r="2"/>`,alarm:m`<circle cx="12" cy="13" r="7"/><path d="M12 9v4l2 2M5 4L2 7M19 4l3 3"/>`,siren:m`<path d="M7 18v-6a5 5 0 0110 0v6M5 18h14v3H5zM12 3v2M4.5 6.5L6 8M19.5 6.5L18 8"/>`,script:m`<path d="M8 7l-5 5 5 5M16 7l5 5-5 5M14 4l-4 16"/>`,voice:m`<path d="M4 10v4M8 7v10M12 4v16M16 7v10M20 10v4"/>`,person:m`<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0116 0"/>`,cog:m`<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 00.3 1.8l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.7 1.7 0 00-1.8-.3 1.7 1.7 0 00-1 1.5V21a2 2 0 11-4 0v-.1a1.7 1.7 0 00-1.1-1.5 1.7 1.7 0 00-1.8.3l-.1.1a2 2 0 11-2.8-2.8l.1-.1a1.7 1.7 0 00.3-1.8 1.7 1.7 0 00-1.5-1H3a2 2 0 110-4h.1a1.7 1.7 0 001.5-1.1 1.7 1.7 0 00-.3-1.8l-.1-.1a2 2 0 112.8-2.8l.1.1a1.7 1.7 0 001.8.3H9a1.7 1.7 0 001-1.5V3a2 2 0 114 0v.1a1.7 1.7 0 001 1.5 1.7 1.7 0 001.8-.3l.1-.1a2 2 0 112.8 2.8l-.1.1a1.7 1.7 0 00-.3 1.8V9a1.7 1.7 0 001.5 1H21a2 2 0 110 4h-.1a1.7 1.7 0 00-1.5 1z"/>`,info:m`<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>`,download:m`<path d="M12 4v12M6 10l6 6 6-6M4 20h16"/>`,close:m`<path d="M6 6l12 12M18 6L6 18"/>`,minus:m`<path d="M5 12h14"/>`,restore:m`<path d="M4 12a8 8 0 108-8 8 8 0 00-6 2.7L4 9M4 4v5h5"/>`,moon:m`<path d="M20 14A8 8 0 1110 4a6 6 0 0010 10z"/>`};function g(e,t=""){return m`<svg class="ic ${t}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
    stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${As[e]}</svg>`}function E(e,t,n,s=!1){return r`<button
    class="tg ${e?"on":""}"
    role="switch"
    aria-checked=${e?"true":"false"}
    aria-label=${t}
    ?disabled=${s}
    @click=${i=>{i.stopPropagation(),n(!e)}}
  >
    <i></i>
  </button>`}function ne(e,t,n=!1){let s=(e.trim()[0]??"?").toUpperCase();return r`<span class="av ${n?"big":""}" aria-hidden="true"
    >${t?r`<img src=${t} alt="" />`:s}</span
  >`}function A(e,t,n,s,i,a,o=""){let l=c=>a(Math.min(s,Math.max(n,c)));return r`<div class="stepper" role="group" aria-label=${t}>
    <button class="ib" aria-label="Less" ?disabled=${e<=n} @click=${()=>l(e-i)}>
      ${g("minus")}
    </button>
    <span class="sv num" aria-live="polite">${e}${o?r`<small>${o}</small>`:d}</span>
    <button class="ib" aria-label="More" ?disabled=${e>=s} @click=${()=>l(e+i)}>
      ${g("plus")}
    </button>
  </div>`}function y(e,t,n,s){return r`<div class="segpick" role="radiogroup" aria-label=${s}>
    ${e.map(i=>r`<button
          role="radio"
          class=${i.value===t?"on":""}
          aria-checked=${i.value===t?"true":"false"}
          ?disabled=${i.disabled??!1}
          @click=${()=>n(i.value)}
        >
          ${i.label}
        </button>`)}
  </div>`}function w(e,t=d){return r`<div class="sec"><h3>${e}</h3>${t}</div>`}function M(e,t,n,s,i=!1){return r`<div class="selwrap">
    <select
      aria-label=${s}
      ?disabled=${i}
      @change=${a=>n(a.target.value)}
    >
      ${t.map(a=>r`<option value=${a.value} ?selected=${a.value===e}>${a.label}</option>`)}
    </select>
    ${g("down")}
  </div>`}var _s=24,Ss=1500,q={key:null,startY:0,startValue:0},G={key:"",text:"",at:0};function qt(e,t){return(e%t+t)%t}function te(e){return String(e).padStart(2,"0")}function we(e,t,n,s,i=!1){let a=h=>s(qt(h,t)),o=h=>{let f=t===60?5:3,k={ArrowUp:1,ArrowDown:-1,PageUp:f,PageDown:-f};if(h.key in k)h.preventDefault(),a(e+k[h.key]);else if(h.key==="Home"||h.key==="End")h.preventDefault(),a(h.key==="Home"?0:t-1);else if(/^[0-9]$/.test(h.key)){h.preventDefault();let J=G.key!==n||Date.now()-G.at>Ss;G.text=J?h.key:(G.text+h.key).slice(-2),G.key=n,G.at=Date.now();let _t=parseInt(G.text,10);_t<t&&a(_t)}},l=h=>{q.key=n,q.startY=h.clientY,q.startValue=e,h.currentTarget.setPointerCapture(h.pointerId)},c=h=>{if(q.key!==n)return;let f=qt(q.startValue+Math.round((q.startY-h.clientY)/_s),t);f!==e&&s(f)},u=()=>{q.key=null},p=h=>{h.preventDefault(),a(e+(h.deltaY<0?1:-1))};return r`<span
    class="tbox num ${i?"sm":""}"
    role="spinbutton"
    tabindex="0"
    aria-label=${n}
    aria-valuemin="0"
    aria-valuemax=${t-1}
    aria-valuenow=${e}
    aria-valuetext=${te(e)}
    @keydown=${o}
    @pointerdown=${l}
    @pointermove=${c}
    @pointerup=${u}
    @pointercancel=${u}
    @wheel=${p}
    >${te(e)}</span
  >`}function Ts(e){let t=/^(\d{1,2}):(\d{2})/.exec(e??"");return t?[Math.min(23,parseInt(t[1],10)),Math.min(59,parseInt(t[2],10))]:[0,0]}function se(e,t,n){let[s,i]=Ts(t);return r`<div class="trow24" role="group" aria-label=${e}>
    <span class="lbl">${e}</span>
    <span class="tboxes sm">
      ${we(s,24,`${e}, hour`,a=>n(`${te(a)}:${te(i)}`),!0)}<span class="tsep sm num" aria-hidden="true">:</span>${we(i,60,`${e}, minute`,a=>n(`${te(s)}:${te(a)}`),!0)}
    </span>
  </div>`}var ot=50,Gt="wakeup-recent-entities",Xt=20;function Yt(){try{let e=JSON.parse(window.localStorage.getItem(Gt)??"[]");return Array.isArray(e)?e.filter(t=>typeof t=="string"):[]}catch{return[]}}function Es(e){try{let t=[e,...Yt().filter(n=>n!==e)].slice(0,Xt);window.localStorage.setItem(Gt,JSON.stringify(t))}catch{}}function R(e,t){let n=e?.states?.[t]?.attributes.friendly_name;return typeof n=="string"&&n?n:t}function Ps(e,t){let n=e?.entities?.[t],s=n?.area_id??(n?.device_id?e?.devices?.[n.device_id]?.area_id:null);return s?e?.areas?.[s]?.name??"":""}function Cs(e,t){let n=e?.states??{},s=[];for(let[i,a]of Object.entries(n)){if(t&&!t(i,a.attributes,a.state))continue;let o=Ps(e,i);s.push({value:i,name:R(e,i),detail:`${i} \xB7 ${a.state}`,words:`${i} ${o}`})}return s}var ke=class extends z{constructor(){super(...arguments);this.filter=null;this.value="";this.label="Entity";this.placeholder="Search";this.plain=!1;this.exclude=[];this.always=!1;this.query="";this.open=!1}all(){return(this.items??Cs(this.source?.(),this.filter)).filter(s=>s.value===this.value||!this.exclude.includes(s.value))}found(n){let s=this.query.toLowerCase().split(/\s+/).filter(Boolean),i=n.filter(l=>{let c=`${l.name} ${l.value} ${l.words??""}`.toLowerCase();return s.every(u=>c.includes(u))}),a=Yt(),o=l=>{if(l.value===this.value)return-1;let c=a.indexOf(l.value);return c<0?Xt:c};return i.sort((l,c)=>o(l)-o(c)||l.name.localeCompare(c.name))}closeLater(){window.setTimeout(()=>{this.renderRoot.activeElement||(this.open=!1)},200)}choose(n){Es(n.value),this.value=n.value,this.query="",this.open=!1,this.dispatchEvent(new CustomEvent("picked",{detail:{value:n.value},bubbles:!0,composed:!0}))}row(n){let s=n.value===this.value;return r`<button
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
      ${s?g("check"):d}
    </button>`}render(){let n=this.all(),s=n.find(c=>c.value===this.value),i=this.open||!!this.query||this.always,a=i?this.found(n):[],o=a.slice(0,ot),l=c=>{c.key==="Escape"&&i?(c.stopPropagation(),this.query="",this.open=!1):c.key==="Enter"&&o.length?(c.preventDefault(),this.choose(o[0])):c.key==="ArrowDown"&&(c.preventDefault(),this.open=!0,this.updateComplete.then(()=>this.renderRoot.querySelector(".list button")?.focus()))};return r`<div class="field ${this.open?"focus":""}">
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
        ${i?r`<span class="count">${a.length} of ${n.length}</span>`:s?.aside&&!this.plain?r`<span class="aside">${s.aside}</span>`:d}
      </div>
      ${i?r`<div class="list" role="listbox" aria-label=${this.label}>
            ${o.map(c=>this.row(c))}
            ${a.length>ot?r`<div class="none">${a.length-ot} more: type more of the name.</div>`:d}
            ${a.length?d:r`<div class="none">Nothing matches.</div>`}
          </div>`:s&&!this.items?r`<div class="list">${this.row(s)}</div>`:d}`}};ke.properties={source:{attribute:!1},items:{attribute:!1},filter:{attribute:!1},value:{},label:{},placeholder:{},exclude:{attribute:!1},always:{type:Boolean},plain:{type:Boolean},query:{state:!0},open:{state:!0}},ke.styles=F`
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
  `;customElements.get("wk-entity-picker")||customElements.define("wk-entity-picker",ke);var Zt=new Map;function Jt(e,t){let n=`${e}|${t}`,s=Zt.get(n);if(!s){let i={hour:"2-digit",minute:"2-digit",hourCycle:"h23",timeZone:e};t&&(i.weekday="short");try{s=new Intl.DateTimeFormat("en-GB",i)}catch{delete i.timeZone,s=new Intl.DateTimeFormat("en-GB",i)}Zt.set(n,s)}return s}function _(e,t){let n=typeof e=="string"?Date.parse(e):e;return Number.isNaN(n)?"--:--":Jt(t,!1).format(n)}function Rs(e,t){let n=typeof e=="string"?Date.parse(e):e;return Jt(t,!0).formatToParts(n).find(i=>i.type==="weekday")?.value??""}function De(e,t){try{return new Intl.DateTimeFormat("en-CA",{timeZone:t}).format(e)}catch{return new Intl.DateTimeFormat("en-CA").format(e)}}function We(e,t,n){let s=Date.parse(e);return Number.isNaN(s)?"":De(s,n)===De(t,n)?"today":De(s,n)===De(t+864e5,n)?"tomorrow":Rs(s,n)}function Ms(e){let t=Math.max(0,Math.round(e/6e4));if(t<1)return"less than a minute";if(t<60)return`${t} min`;let n=Math.floor(t/60);if(n<24)return t%60?`${n} h ${t%60} min`:`${n} h`;let s=Math.floor(n/24);return n%24?`${s} d ${n%24} h`:`${s} d`}function rt(e,t){let n=Date.parse(e);return Number.isNaN(n)?"":`in ${Ms(n-t)}`}function Qt(e,t){let n=Date.parse(e);return Number.isNaN(n)?0:Math.max(0,Math.floor((t-n)/6e4))}var Ne=[{day:"sun",letter:"S",short:"Sun"},{day:"mon",letter:"M",short:"Mon"},{day:"tue",letter:"T",short:"Tue"},{day:"wed",letter:"W",short:"Wed"},{day:"thu",letter:"T",short:"Thu"},{day:"fri",letter:"F",short:"Fri"},{day:"sat",letter:"S",short:"Sat"}],be=[{repeat:"every_day",label:"Every day",days:["sun","mon","tue","wed","thu","fri","sat"]},{repeat:"sun_thu",label:"Sun to Thu",days:["sun","mon","tue","wed","thu"]},{repeat:"fri_sat",label:"Fri, Sat",days:["fri","sat"]},{repeat:"mon_fri",label:"Mon to Fri",days:["mon","tue","wed","thu","fri"]},{repeat:"sat_sun",label:"Sat, Sun",days:["sat","sun"]},{repeat:"once",label:"Once",days:[]}];function lt(e,t){return e==="custom"?t:be.find(n=>n.repeat===e)?.days??[]}function Ie(e,t,n){if(e.repeat==="custom"){let i=new Set(e.days),a=Ne.filter(o=>i.has(o.day)).map(o=>o.short);return a.length?a.join(", "):"No days"}let s=be.find(i=>i.repeat===e.repeat);return e.repeat==="once"&&e.next?`Once, ${We(e.next,t,n)}`:s?.label??e.repeat}var en=["mon","tue","wed","thu","fri","sat","sun"];function Le(e){return e.filter(t=>t>=0&&t<7).map(t=>en[t])}function tn(e){return e.map(t=>en.indexOf(t)).filter(t=>t>=0).sort((t,n)=>t-n)}function N(e){let t=Math.abs(Math.round(e));return t<60?`${t} min`:t%60?`${Math.floor(t/60)} h ${t%60} min`:`${Math.floor(t/60)} h`}function $e(e,t){return e?`${N(e)} ${e<0?"before":"after"} ${t}`:`At ${t}`}function ie(e,t,n){let s=Date.parse(e);if(Number.isNaN(s))return"";let i=We(e,t,n),a=_(s,n);return i==="today"?`${parseInt(a.slice(0,2),10)>=18?"Tonight":"Today"} ${a}`:`${i.charAt(0).toUpperCase()}${i.slice(1)} ${a}`}function nn(e,t){try{return new Intl.DateTimeFormat("en-GB",{weekday:"long",timeZone:t}).format(e)}catch{return new Intl.DateTimeFormat("en-GB",{weekday:"long"}).format(e)}}var zs=/\.(mp3|wav|caf|aiff?|aifc|ogg|oga|opus|flac|m4a|aac)$/i;function I(e){return!e||e==="random"?"Random":e.replace(zs,"")}function sn(e){if(e===null)return"length unknown";let t=Math.round(e);return`${Math.floor(t/60)}:${String(t%60).padStart(2,"0")}`}function an(e){return e>=1e6?`${(e/1e6).toFixed(1)} MB`:`${Math.max(1,Math.round(e/1e3))} KB`}function ye(e){return String(e).padStart(2,"0")}function $(e){return e.endsWith("s")?`${e}'`:`${e}'s`}function C(e){return e.length<=1?e.join(""):`${e.slice(0,-1).join(", ")} and ${e[e.length-1]}`}function ae(e,t){return`${e} ${t}${e===1?"":"s"}`}function S(e){return e.snapshot?.hub.triggers??[]}function b(e,t){return t?S(e).find(n=>n.config.id===t):void 0}function X(e,t){return t?e.snapshot?.hub.places.find(n=>n.id===t)?.name??null:null}function on(e){return e.kind==="event"?"bolt":e.entity.startsWith("sun.")?"sun":"clock"}function rn(e,t){if(t.kind==="entity_time")return`Time from ${t.entity}${t.attribute?`, ${t.attribute}`:""}`;let n=t.trigger,s=Array.isArray(n.entity_id)?n.entity_id[0]:n.entity_id,i=R(e.hass,s??""),a=e.hass?.states?.[s??""]?.attributes.unit_of_measurement,o=typeof a=="string"&&a?` ${a}`:"",l;if(n.platform==="numeric_state")l=n.above!==void 0?`goes above ${n.above}${o}`:`goes below ${n.below}${o}`;else{let u=Array.isArray(n.to)?n.to.join(" or "):n.to;l=u?`changes to ${u}`:"changes"}let c=(n.for?.hours??0)*60+(n.for?.minutes??0);return`When ${i} ${l}${c?` for ${N(c)}`:""}`}function Ue(e){let t=e.split(".")[0];return t==="light"?"light":t==="cover"?"cover":t==="climate"?"climate":t==="button"||t==="input_button"?"press":t==="script"?"script":t==="scene"?"scene":"on"}function xe(e){switch(e.kind){case"light":return"sun";case"cover":return"blinds";case"climate":return"snow";case"press":return"button";case"script":return"script";case"scene":return"sun";default:return"power"}}function He(e){return e?`${N(e)} ${e<0?"before":"after"}`:"at the alarm"}function ln(e,t){let n=t.config.when;if(n.kind==="clock")return"Set time";if(t.held)return $e(t.offset??n.offset,b(e,n.trigger)?.config.label??"its trigger");let s=t.effective.trigger_name??b(e,n.trigger)?.name??"a deleted trigger",i=t.effective.trigger&&t.effective.trigger!==n.trigger?" (your place)":"";return $e(t.offset??n.offset,`${s}${i}`)}function Oe(e,t,n,s=t.place){let i=b(e,n),a=i?.config;if(!a||!a.place||!s||a.place===s)return{trigger:i,held:null};let o=a.label.trim().toLowerCase(),l=S(e).find(c=>c.config.place===s&&c.config.kind===a.kind&&c.config.label.trim().toLowerCase()===o);return l?{trigger:l,held:null}:{trigger:void 0,held:`Off in ${X(e,s)??"this place"}: no ${a.label} trigger there`}}function cn(e,t,n){return t.alarms.filter(s=>s.config.when.kind==="trigger"&&!!Oe(e,t,s.config.when.trigger,n).held)}function ct(e,t){let n=t.config.when;return n.kind==="trigger"&&b(e,n.trigger)?.config.kind==="event"}function dn(e,t){let n=t.config.actions.map(i=>e.actions.find(a=>a.config.id===i.action)?.config.name).filter(i=>!!i),s=t.effective.devices_text.replace(/^Rings on /,"");return n.length?`${s} \xB7 ${n.length===1?n[0]:ae(n.length,"action")}`:s}function un(e,t,n){if(!n.held)return null;let s=n.config.when,i=s.kind==="trigger"?b(e,s.trigger)?.config.label:void 0,a=X(e,t.place);return i&&a?`Off in ${a}: no ${i} trigger there`:`Off: ${n.held}`}function Ds(e,t){let n=t.next;if(!n)return"No alarm set";let s=[n.name,`${n.estimated?"about ":""}${rt(n.time,e.now)}`];return n.devices.length&&s.push(n.devices.join(", ")),s.join(" \xB7 ")}function Ws(e,t){let n=t.next;return r`<div class="hero">
    <div class="hero-l">Next alarm</div>
    <div class="hero-t num">${n?_(n.time,e.zone):"--:--"}</div>
    <div class="hero-s">${Ds(e,t)}</div>
  </div>`}function Ns(e,t){if(t.held)return"--:--";if(t.config.when.kind==="clock")return t.time;if(ct(e,t))return"On event";if(t.next)return _(t.next,e.zone);let n=b(e,t.effective.trigger??t.trigger);return n?.next?_(Date.parse(n.next)+t.offset*6e4,e.zone):"--:--"}function Is(e,t){let n=Ie(t,e.now,e.zone);if(!ct(e,t))return n;let s=t.config.window;return s?`${s.after} to ${s.before}`:n}function hn(e,t,n,s=!1){let i=`alarm:${n.config.id}`,a=e.val(i,n.enabled),o=n.config.name||"Alarm",l=Ns(e,n),c=l==="On event",u=n.config.when,p=u.kind==="trigger"&&!b(e,u.trigger),h=n.error??un(e,t,n)??(p?"Its trigger was deleted: choose another one.":null);return r`<div class="row al ${a&&!n.held?"":"off"}">
    <button
      class="rl rowbtn"
      data-alarm=${n.config.id}
      aria-label="Edit ${o} ${l}"
      @click=${()=>e.openEditor(n.config.id)}
    >
      <span class="t num ${c?"ev":""}">${l}${n.estimated&&!c?r`<small> about</small>`:d}</span>
      <span class="s"><b class="nm">${o}</b> · ${Is(e,n)}</span>
      ${s?d:r`<span class="s2">${g(u.kind==="clock"?"clock":"bolt")} ${ln(e,n)}</span>
            <span class="s2">${g("bell")} ${dn(t,n)}</span>`}
      ${h?r`<span class="s2 warn">${g("info")} ${h}</span>`:d}
    </button>
    ${E(a,`${o} on`,f=>{e.pending={...e.pending,[i]:f},e.call("wakeup/alarm/update",{person:t.id,alarm:n.config.id,changes:{enabled:f}})})}
  </div>`}function pn(e,t){let n=t.trash.length,s=e.val("alarms_on",t.defaults.alarms_on);return r`
    ${Ws(e,t)}
    ${w("Alarms",r`<span class="links">
        ${n?r`<button class="lnk" data-action="restore" @click=${()=>e.sheet="restore"}>Restore</button
              ><span class="dot-sep" aria-hidden="true">·</span>`:d}
        <button class="lnk" data-action="add-alarm" @click=${()=>e.openEditor(null)}>+ Add alarm</button>
      </span>`)}
    ${s?d:r`<div class="hint warnbox">All of ${t.name}'s alarms are switched off (Settings).</div>`}
    ${t.alarms.length?r`<div class="card">${t.alarms.map(i=>hn(e,t,i))}</div>`:r`<div class="card pad s">No alarms yet. An alarm rings at a clock time or at a trigger, such as a prayer time.</div>`}
  `}function fn(e,t){let n=t.next;return r`<div class="bed">
    <section class="bl" aria-label="Clock">
      <div class="prow">
        ${e.people.map(s=>r`<button
              class="pc ${s.id===t.id?"sel":""}"
              aria-pressed=${s.id===t.id?"true":"false"}
              @click=${()=>e.pick(s.id)}
            >
              ${ne(s.name,s.picture)}<b>${s.name}</b>
            </button>`)}
      </div>
      <div class="b-clock num">${_(e.now,e.zone)}</div>
      <div class="b-next">
        ${n?`Next: ${n.name} ${_(n.time,e.zone)} \xB7 ${rt(n.time,e.now)}`:"No alarm set"}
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
              ${t.alarms.map(s=>hn(e,t,s,!0))}
              ${t.alarms.length?d:r`<div class="row s">No alarms yet.</div>`}
            </div>`:e.renderTab(t)}
      </div>
    </section>
  </div>`}var gn=new Set(["unavailable","unknown"]),Ls=400;function x(e){return typeof e=="string"?e:typeof e=="number"?String(e):""}function H(e){let t=e.entity_id;return Array.isArray(t)?x(t[0]):x(t)}function dt(e){let t=e.for;return t?(t.hours??0)*60+(t.minutes??0):0}function ut(e){return(Array.isArray(e.state)?e.state:[e.state]).map(x).filter(Boolean)}function ht(e,t,n){let s=e.hass?.states?.[t];if(!s||!e.hass?.formatEntityState)return n;try{return e.hass.formatEntityState(s,n)||n}catch{return n}}function _e(e){return e.condition_sets.find(t=>t.default)??e.condition_sets.find(t=>t.config.id===e.default_set)}function pt(e){return e?{condition:e.config.condition,conditions:e.config.conditions}:{condition:"and",conditions:[]}}function oe(e,t){return t&&"set"in t?pt(e.condition_sets.find(n=>n.config.id===t.set)??_e(e)):t??pt(_e(e))}async function mt(e,t,n){let s=t.condition_sets.map(i=>i.config.id===t.default_set?{...i.config,condition:n.condition,conditions:n.conditions}:i.config);return!!await e.call("wakeup/condition_sets/set",{person:t.id,sets:s,default_set:t.default_set})}function Ae(e,t){let n=i=>R(e.hass,i),s=i=>dt(i)?` for ${N(dt(i))}`:"";switch(t.condition){case"state":{let i=H(t);return`${n(i)} is ${ut(t).map(a=>ht(e,i,a)).join(" or ")}${s(t)}`}case"not":{let i=t.conditions?.[0];if(i?.condition==="state"){let a=H(i);return`${n(a)} is not ${ut(i).map(o=>ht(e,a,o)).join(" or ")}${s(i)}`}return"Not: a condition"}case"numeric_state":{let i=[];return t.above!==void 0&&i.push(`above ${x(t.above)}`),t.below!==void 0&&i.push(`below ${x(t.below)}`),`${n(H(t))} is ${i.join(" and ")}`}case"zone":return`${n(H(t))} is at ${n(x(t.zone))}`;case"time":return`Between ${x(t.after)||"00:00"} and ${x(t.before)||"24:00"}`;default:return`A ${t.condition} condition`}}function Us(e){if(e.condition==="time")return"clock";if(e.condition==="zone")return"pin";let t=e.condition==="not"?e.conditions?.[0]:e,n=t?H(t):"";return n.startsWith("climate.")?"snow":e.condition==="numeric_state"?"gauge":n.includes("bed")?"bed":"moon"}function kn(e){if(e.condition==="not")return e.conditions?.flatMap(kn)??[];let t=e.entity_id;return(Array.isArray(t)?t:[t]).map(x).filter(Boolean)}function Hs(e,t,n,s){let i=kn(n);if(!i.length)return null;for(let a of s){let o=t.actions.find(l=>l.config.id===a)?.config;if(o&&i.every(l=>o.entities.includes(l))){let l=R(e.hass,i[0]);return`${o.name} changes ${l}, so ${l} is checked once, when the alarm starts.`}}return null}function Fe(e,t,n,s,i,a=[]){let o=!i,l=[];return r`<div class="conds ${o?"greyed":""}">
    ${y([{value:"and",label:"All of these",disabled:o},{value:"or",label:"Any of these",disabled:o}],n.condition,c=>i?.({...n,condition:c}),"All or any")}
    ${n.conditions.map((c,u)=>{let p=Hs(e,t,c,a);return p&&l.push(p),r`<div class="crow">
        <button
          class="rowbtn crow-b"
          ?disabled=${o}
          aria-label="Change: ${Ae(e,c)}"
          @click=${()=>mn(e,s,c,u)}
        >
          ${g(Us(c),"acc")}
          <span class="pn">${Ae(e,c)}</span>
          ${p?r`<span class="tag">checked once</span>`:d}
        </button>
        ${o?d:r`<button
              class="ib"
              aria-label="Remove: ${Ae(e,c)}"
              @click=${()=>i?.({...n,conditions:n.conditions.filter((h,f)=>f!==u)})}
            >
              ${g("close")}
            </button>`}
      </div>`})}
    ${n.conditions.length?d:r`<div class="s pad-v">No conditions: always counts as asleep.</div>`}
    ${o?d:r`<button class="lnk" data-action="add-condition" @click=${()=>mn(e,s,null,null)}>
          ${g("plus")} Add a condition
        </button>`}
    ${l.map(c=>r`<div class="s">${c}</div>`)}
  </div>`}function mn(e,t,n,s){let i=e.person,a={where:t,index:s,kind:"state",entity:"",negate:!1,states:[],other:null,known:null,forMinutes:0,above:"",below:"",person:i?.person??"",zone:e.snapshot?.hub.home_zone??"zone.home",after:"21:00",before:"12:00",check:null,foreign:null};if(n){let o=n.condition==="not"?n.conditions?.[0]??n:n;o.condition==="state"?Object.assign(a,{kind:"state",entity:H(o),negate:n.condition==="not",states:ut(o),forMinutes:dt(o)}):n.condition==="numeric_state"?Object.assign(a,{kind:"numeric",entity:H(n),above:x(n.above),below:x(n.below)}):n.condition==="zone"?Object.assign(a,{kind:"zone",person:H(n),zone:x(n.zone)}):n.condition==="time"?Object.assign(a,{kind:"time",after:x(n.after).slice(0,5)||"00:00",before:x(n.before).slice(0,5)||"23:59"}):a.foreign=Ae(e,n)}e.condDraft=a,e.sheet="condition",yn(e),a.entity&&a.kind==="state"&&bn(e,a.entity)}var ft=new Map;async function bn(e,t){let n=ft.get(t);if(!n)try{let i=await e.hass?.callWS({type:"wakeup/entity/states",entity_id:t});n=i?.states??gt(e,t),i&&ft.set(t,n)}catch{n=gt(e,t)}let s=e.condDraft;s&&s.entity===t&&(e.condDraft={...s,known:n})}function Os(e){let t=e.other?.trim();return[...new Set([...e.states,...t?[t]:[]])]}function $n(e){switch(e.kind){case"state":{let t=Os(e);if(!e.entity||!t.length)return null;let n={condition:"state",entity_id:e.entity,state:t.length===1?t[0]:t};return e.forMinutes>0&&(n.for={minutes:e.forMinutes}),e.negate?{condition:"not",conditions:[n]}:n}case"numeric":{if(!e.entity||e.above===""&&e.below==="")return null;let t={condition:"numeric_state",entity_id:e.entity};return e.above!==""&&!Number.isNaN(Number(e.above))&&(t.above=Number(e.above)),e.below!==""&&!Number.isNaN(Number(e.below))&&(t.below=Number(e.below)),"above"in t||"below"in t?t:null}case"zone":return e.person&&e.zone?{condition:"zone",entity_id:e.person,zone:e.zone}:null;case"time":return e.after&&e.before&&e.after!==e.before?{condition:"time",after:e.after,before:e.before}:null}}var vn;function yn(e){return window.clearTimeout(vn),new Promise(t=>{vn=window.setTimeout(async()=>{let n=e.condDraft,s=e.person,i=n?$n(n):null;if(!n||!s||!i){n&&(e.condDraft={...n,check:null}),t();return}try{let o=(await e.hass?.callWS({type:"wakeup/conditions/check",person:s.id,conditions:{condition:"and",conditions:[i]}}))?.items[0],l=o?.result,c=l==null?"unknown (left out)":l?"true":"false";e.condDraft===n&&(e.condDraft={...n,check:`Right now: ${o?.text??Ae(e,i)}: ${c}.`})}catch(a){let o=a&&typeof a=="object"&&"message"in a?String(a.message):"";e.condDraft===n&&(e.condDraft={...n,check:`Home Assistant refuses it: ${o}`})}t()},Ls)})}function T(e,t){e.condDraft&&(e.condDraft={...e.condDraft,...t},yn(e))}function gt(e,t){let n=e.hass?.states?.[t];if(!n)return["on","off"];let s=t.split(".")[0],i=n.attributes,a;return s==="climate"&&Array.isArray(i.hvac_modes)?a=i.hvac_modes.map(x):(s==="input_select"||s==="select")&&Array.isArray(i.options)?a=i.options.map(x):s==="person"||s==="device_tracker"?a=["home","not_home"]:s==="media_player"?a=["playing","paused","idle","off"]:s==="cover"?a=["open","closed"]:s==="lock"?a=["locked","unlocked"]:a=["on","off"],!gn.has(n.state)&&!a.includes(n.state)&&(a=[...a,n.state]),a.filter(o=>o&&!gn.has(o))}var Fs=(e,t,n)=>!Number.isNaN(Number(n))||typeof t.unit_of_measurement=="string";async function wn(e,t=!1){let n=e.condDraft,s=e.person;if(!n||!s)return;let i=t?null:$n(n);if(!t&&!i){e.toast("Fill in the condition first");return}let a=o=>{let l=[...o.conditions];return n.index===null?i&&l.push(i):i?l[n.index]=i:l.splice(n.index,1),{...o,conditions:l}};n.where==="alarm"&&e.draft?(e.draft={...e.draft,conditions:a(oe(s,e.draft.conditions))},e.closeSheet()):n.where==="person"&&await mt(e,s,a(pt(_e(s))))&&e.closeSheet()}function js(e){e.closeSheet()}function xn(e){let t=e.condDraft;if(!t)return r``;let n=e.person,s=[{value:"state",label:"Entity state"},{value:"numeric",label:"Number"},{value:"zone",label:"At a place (zone)"},{value:"time",label:"Time window"}],i;if(t.kind==="state"){let a=t.entity?t.known??gt(e,t.entity):[],o=[...new Set([...a,...t.states])],l=p=>T(e,{states:t.states.includes(p)?t.states.filter(h=>h!==p):[...t.states,p]}),c=e.hass?.states?.[t.entity],u=!!c&&typeof c.attributes.unit_of_measurement=="string"&&!Number.isNaN(Number(c.state));i=r`<span class="lbl">Entity</span>
      <wk-entity-picker
        label="Entity"
        .source=${e.states}
        .filter=${null}
        .value=${t.entity}
        @picked=${p=>{let h=p.detail.value;T(e,{entity:h,states:[],other:null,known:ft.get(h)??null}),bn(e,h)}}
      ></wk-entity-picker>
      ${u?r`<div class="s">${R(e.hass,t.entity)} is a number:
            <button class="lnk inl" @click=${()=>T(e,{kind:"numeric"})}>compare it as a Number</button>.</div>`:d}
      <span class="lbl">Is</span>
      ${y([{value:"is",label:"is"},{value:"not",label:"is not"}],t.negate?"not":"is",p=>T(e,{negate:p==="not"}),"Is or is not")}
      ${t.entity?r`<div class="chips" role="group" aria-label="States">
              ${o.map(p=>{let h=t.states.includes(p);return r`<button class="rep ${h?"on":""}" aria-pressed=${h?"true":"false"} data-state=${p} @click=${()=>l(p)}>
                  ${ht(e,t.entity,p)}
                </button>`})}
              <button
                class="rep dash ${t.other!==null?"on":""}"
                aria-pressed=${t.other!==null?"true":"false"}
                data-action="other-value"
                @click=${()=>T(e,{other:t.other===null?"":null})}
              >
                Other value
              </button>
            </div>
            ${t.other!==null?r`<input class="in" aria-label="Other value" placeholder="The state as Home Assistant stores it" .value=${t.other}
                  @input=${p=>T(e,{other:p.target.value})} />`:d}
            <div class="s">
              ${t.known===null?"Reading the entity's states\u2026 ":""}States from the entity's own list and the last 10 days. Pick more than
              one for "any of these".
            </div>`:r`<div class="s">Choose an entity: its states show here.</div>`}
      <span class="lbl">For at least</span>
      ${A(t.forMinutes,"For at least, minutes",0,240,1,p=>T(e,{forMinutes:p}),"min")}`}else if(t.kind==="numeric")i=r`<span class="lbl">Entity</span>
      <wk-entity-picker
        label="Entity with a number"
        .source=${e.states}
        .filter=${Fs}
        .value=${t.entity}
        @picked=${a=>T(e,{entity:a.detail.value})}
      ></wk-entity-picker>
      <div class="grid2">
        <label class="f"
          ><span class="lbl">Above</span
          ><input class="in" inputmode="decimal" .value=${t.above} @input=${a=>T(e,{above:a.target.value.trim()})}
        /></label>
        <label class="f"
          ><span class="lbl">Below</span
          ><input class="in" inputmode="decimal" .value=${t.below} @input=${a=>T(e,{below:a.target.value.trim()})}
        /></label>
      </div>
      <div class="s">Fill in one or both.</div>`;else if(t.kind==="zone")i=r`<span class="lbl">Person</span>
      <wk-entity-picker
        label="Person"
        .source=${e.states}
        .filter=${a=>a.startsWith("person.")||a.startsWith("device_tracker.")}
        .value=${t.person}
        @picked=${a=>T(e,{person:a.detail.value})}
      ></wk-entity-picker>
      <span class="lbl">Zone</span>
      <wk-entity-picker
        label="Zone"
        .source=${e.states}
        .filter=${a=>a.startsWith("zone.")}
        .value=${t.zone}
        @picked=${a=>T(e,{zone:a.detail.value})}
      ></wk-entity-picker>
      <div class="s">For example ${n?$(n.name):"the person's"} phone at Home: away means no ring.</div>`;else{let a=t.before<t.after;i=r`${se("From",t.after,o=>T(e,{after:o}))} ${se("Until",t.before,o=>T(e,{before:o}))}
      <div class="s">
        ${t.after===t.before?"From and Until must differ.":a?`Crosses midnight: from ${t.after} in the evening until ${t.before} the next day.`:`From ${t.after} until ${t.before} the same day.`}
      </div>`}return r`<div class="ebar sh">
      <button class="lnk" @click=${()=>js(e)}>Cancel</button>
      <h2>${t.index===null?"Add condition":"Change condition"}</h2>
      <button class="lnk strong" data-action="save-condition" @click=${()=>{wn(e)}}>${t.index===null?"Add":"Save"}</button>
    </div>
    <div class="form-sheet">
      <span class="lbl">Kind</span>
      <div class="chips" role="radiogroup" aria-label="Kind">
        ${s.map(a=>r`<button
              class="rep ${t.kind===a.value?"on":""}"
              role="radio"
              aria-checked=${t.kind===a.value?"true":"false"}
              @click=${()=>T(e,{kind:a.value})}
            >
              ${a.label}
            </button>`)}
      </div>
      ${t.foreign?r`<div class="hint warnbox">"${t.foreign}" was made outside this view and cannot be shown here. Saving replaces it with the condition below; Cancel keeps it.</div>`:d}
      ${i}
      ${t.check?r`<div class="s now">${t.check}</div>`:d}
      ${t.index!==null?r`<button class="danger" @click=${()=>{wn(e,!0)}}>${g("trash")} Remove condition</button>`:d}
    </div>`}var vt="/api/media_source/local_source/upload",Bs=20*1024*1024;function Se(e){if(typeof e=="string")return r`<p>${e}</p>`;if(Array.isArray(e))return r`<ol>
      ${e.filter(t=>typeof t=="string").map(t=>r`<li>${t}</li>`)}
    </ol>`;if(e&&typeof e=="object"){let t=Object.entries(e),n=t.filter(([i,a])=>i==="steps"&&Array.isArray(a)),s=t.filter(([,i])=>typeof i=="string");return r`${n.map(([,i])=>Se(i))}${s.map(([,i])=>Se(i))}`}return d}async function Vs(e,t){let n=e.hass;if(!n)throw new Error("Not connected");if(n.fetchWithAuth)return n.fetchWithAuth(vt,{method:"POST",body:t});let s=n.hassUrl?n.hassUrl(vt):vt,i=n.auth?.data?.access_token??"";return fetch(s,{method:"POST",body:t,headers:{Authorization:`Bearer ${i}`}})}async function Ks(e,t,n){if(!t.folder_id)return;for(let i of n){let a=i.name.lastIndexOf("."),o=a>=0?t.types[i.name.slice(a).toLowerCase()]:void 0;if(!o){e.toast(`${i.name} is not a sound file Wake-up knows`);continue}if(i.size>Bs){e.toast(`${i.name} is larger than 20 MB`);continue}e.setUi("uploading",i.name);let l=new FormData;l.append("media_content_id",t.folder_id),l.append("file",new File([i],i.name,{type:o}));try{let c=await Vs(e,l);c.ok?e.toast(`Uploaded ${i.name}`):e.toast(`Upload of ${i.name} failed (${c.status})`)}catch(c){e.toast(`Upload of ${i.name} failed: ${re(c)}`)}}e.setUi("uploading",null),await e.loadSounds();let s=e.sounds;if(s?.ffmpeg_ok)for(let i of n){let a=s.files.find(o=>o.name===i.name);a&&(!a.iphone_ok||a.too_long)&&await Sn(e,a,!0)}}async function Sn(e,t,n=!1){e.setUi("copying",t.name);let s=await e.call("wakeup/sounds/iphone_copy",{name:t.name});e.setUi("copying",null),s&&e.toast(`${n?"Uploaded; made":"Made"} ${typeof s.name=="string"?s.name:"an iPhone copy"}`),await e.loadSounds()}async function qs(e,t){e.setUi("confirm",null);try{await e.hass?.callWS({type:"media_source/local_source/remove",media_content_id:t.media_id}),e.toast(`Deleted ${t.name}`)}catch(n){e.toast(re(n))}await e.loadSounds()}async function An(e,t,n){let s=n.trim();if(!s||s===t.name){e.setUi("rename",null);return}let i=await e.call("wakeup/sounds/rename",{name:t.name,new_name:s});i&&(e.setUi("rename",null),e.toast(`Renamed to ${typeof i.name=="string"?i.name:s}`),await e.loadSounds())}function Gs(e,t){let n=[r`${sn(e.seconds)}`,r`${an(e.size)}`];return e.too_long?n.push(r`<span class="warn">Too long for iPhone (${t.iphone_max_seconds} s)</span>`):e.iphone_ok&&n.push(r`iPhone ready`),e.playable?e.iphone_ok||n.push(r`Speakers only`):n.push(r`Phones only`),r`${n.map((s,i)=>r`${i?" \xB7 ":""}${s}`)}`}function Xs(e,t){let n=t.name.replace(/\.[^.]+$/,"");return e.files.some(s=>s.name===`${n} iPhone.wav`)}function Ys(e,t,n){let s=e.admin,i=e.ui.playing===n.name,a=e.ui.help===n.name,o=e.ui.rename===n.name,l=e.ui.confirm===n.name,c=t.help.iphone;return r`<div class="item"><div class="row snd">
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
              @keydown=${u=>{u.key==="Enter"&&An(e,n,u.target.value),u.key==="Escape"&&e.setUi("rename",null)}}
            />
            <div class="exp-btns">
              <button
                class="btn"
                @click=${u=>{let p=u.target.closest(".rl")?.querySelector("input");An(e,n,p?.value??"")}}
              >
                Rename
              </button>
              <button class="btn ghost" @click=${()=>e.setUi("rename",null)}>Cancel</button>
            </div>
            ${c?r`<div class="s">${Se(c.rename_note)}</div>`:d}`:r`<span class="pn">${n.name}</span>
              <span class="s">${Gs(n,t)}</span>
              ${s&&(!n.iphone_ok||n.too_long)&&!Xs(t,n)?t.ffmpeg_ok?r`<button
                      class="lnk small-lnk"
                      data-action="iphone-copy"
                      ?disabled=${e.ui.copying===n.name}
                      @click=${()=>{Sn(e,n)}}
                    >
                      ${g("copy")} ${e.ui.copying===n.name?"Making an iPhone copy\u2026":"Make an iPhone copy"}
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
              Put it on an iPhone ${g(a?"up":"down")}
            </button>`:d}
      </div>
      ${s&&!o?r`<button class="ib" aria-label="Rename ${n.name}" @click=${()=>e.setUi("rename",n.name)}>
              ${g("edit")}
            </button>
            <button class="ib" aria-label="Delete ${n.name}" @click=${()=>e.setUi("confirm",n.name)}>
              ${g("trash")}
            </button>`:d}
    </div>
    ${a&&c&&!o?r`<div class="help">
          <b>Put it on an iPhone</b>
          ${n.iphone_ok?d:r`<p class="warn">This format plays the default sound on an iPhone.</p>`}
          <a class="btn small" href=${n.url} download=${n.name}>${g("download")} Download</a>
          ${Se(c)}
        </div>`:d}</div>`}function Zs(e,t){let n=Object.keys(t.types).map(o=>o.replace(".","")),s=[...Object.keys(t.types),"audio/*"].join(","),i=typeof e.ui.uploading=="string",a=o=>{o?.length&&Ks(e,t,[...o])};return r`<label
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
  </label>`}async function _n(e,t){await e.call("wakeup/hub/update",{changes:{typed:t}})}function Js(e,t){let n=e.snapshot?.hub.typed??t.typed,s=e.ui.addTyped===!0,i=o=>{let l=o?.value.trim();l&&!n.includes(l)&&_n(e,[...n,l]),e.setUi("addTyped",!1)},a=Object.entries(t.help).filter(([o])=>o==="android");return r`${w("Sounds already on the phones",e.admin?r`<button class="lnk" @click=${()=>e.setUi("addTyped",!s)}>${g("plus")} Add name</button>`:d)}
    <div class="card pad">
      <div class="chips">
        ${n.map(o=>r`<span class="rep">
              ${o}
              ${e.admin?r`<button
                    class="x"
                    aria-label="Remove ${o}"
                    @click=${()=>{_n(e,n.filter(l=>l!==o))}}
                  >
                    ${g("close")}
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
      <div class="s helptext">${a.map(([,o])=>Se(o))}</div>
    </div>`}function Tn(e,t){let n=e.sounds,s=r`<div id="wk-sounds">
    ${w("Sounds",r`<span class="links"
        >${n?.media_ok?r`<span class="lnk plain">${n.files.length} ${n.files.length===1?"file":"files"}</span>`:d}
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
    ${n.reason_text?r`<div class="hint warnbox">${n.reason_text}</div>`:d}
    ${e.admin&&n.media_ok&&n.folder_id?Zs(e,n):d}
    ${n.media_ok?r`<div class="card">
          ${n.files.map(i=>Ys(e,n,i))}
          ${n.files.length?d:r`<div class="row s">No sounds in the Wake-up folder yet.</div>`}
        </div>`:d}
    ${Js(e,n)}
  `:r`${s}<div class="card pad s">Loading sounds…</div>`}function En(e){let t=e.sounds,n=t?.help??{},s=n.iphone??{},i=Array.isArray(s.formats)?s.formats.map(String).join(", "):".wav, .caf or .aiff",a=typeof s.max_seconds=="number"?s.max_seconds:t?.iphone_max_seconds??30,o=typeof n.not_converted=="string"?n.not_converted:"Uploads are stored as they are: Wake-up does not convert them, except the iPhone copy.";return r`<div class="helpsheet">
    <p><b>${o}</b>${t?.ffmpeg_ok?" Home Assistant has ffmpeg, so a sound an iPhone cannot play gets an iPhone copy.":" Home Assistant has no ffmpeg now, so convert sounds for an iPhone on a computer."}</p>
    <p><b>iPhone</b> plays ${i}, up to ${a} s, for critical alerts. Import the file in the Companion app, under Notifications, Sounds.</p>
    <p>${typeof n.android=="string"?n.android:"Android phones play the sound chosen for the alarm channel on the phone."}</p>
    <p><b>Speakers</b> play the uploaded file as it is (mp3, wav, ogg, flac, m4a).</p>
    <p><b>Echo</b> plays Alexa's own sounds, not uploads (Devices, Alexa sound).</p>
    <button class="btn wide" @click=${()=>e.closeSheet()}>Got it</button>
  </div>`}var Qs={phone:"phone",media:"speaker",tts:"voice",siren:"siren",alexa:"speaker",script:"script"},Cn="Good morning {name}. It is {time}.",O=[{id:"amzn_sfx_church_bell_1x_02",label:"Church bell"},{id:"amzn_sfx_doorbell_chime_01",label:"Doorbell chime"},{id:"amzn_sfx_bell_short_chime_02",label:"Short chime"},{id:"amzn_sfx_trumpet_bugle_04",label:"Bugle"},{id:"amzn_sfx_rooster_crow_01",label:"Rooster"},{id:"amzn_sfx_birds_chirping_01",label:"Birds"},{id:"amzn_sfx_buzzer_small_01",label:"Buzzer"},{id:"amzn_sfx_clock_ticking_01",label:"Clock ticking"}];function ce(e){return e.config.way==="alexa"&&e.config.alexa_type==="sound"}function wt(e){return O.find(t=>t.id===e)?.label??e}function Rn(e){return e.config.way==="phone"&&e.os==="android"}function Mn(e){let t=e.config.way;return t==="media"||t==="script"||t==="phone"&&e.os!=="android"}function zn(e){let t=e.config.way;return t==="media"||t==="tts"||t==="siren"||t==="phone"&&e.os==="ios"}function ei(e){switch(e.config.way){case"phone":return e.os==="ios"?"iPhone critical alert":e.os==="android"?e.config.open_view==="sound"?"Android alarm":"Android alarm, opens this view":e.target==="person"?"Every Companion phone of the person":"Phone notification";case"media":return"Media player plays a sound";case"tts":return"Speaks a message";case"siren":return"Siren";case"alexa":return e.config.alexa_type==="sound"?"Alexa sound":e.config.alexa_type==="tts"?"Alexa speaks":"Alexa announcement";case"script":return"Runs a script"}}function ti(e,t){let n=[];Rn(t)&&n.push("Sound set on the device");let s=e.val(`ring_sound:${t.key}`,t.sound);Mn(t)&&n.push(s==="random"?"Random sound":I(s));let i=e.val(`volume:${t.key}`,t.volume);return zn(t)&&i!==null&&n.push(`volume ${Math.round(i*100)} %`),t.config.way==="siren"&&t.config.tone&&n.push(`Tone: ${t.config.tone}`),ce(t)?n.push(wt(t.config.sounds?.[0]??O[0].id)):(t.config.way==="tts"||t.config.way==="alexa")&&n.push(`"${t.config.message??Cn}"`),n.join(" \xB7 ")}async function je(e,t,n){return!!await e.call("wakeup/devices/set",{person:t.id,devices:n})}function le(e,t,n,s){let i=t.devices.map(a=>a.id===n.id?{...a.config,...s}:a.config);je(e,t,i)}async function ni(e,t,n){let s=t.devices.map(a=>a.config),i=t.devices.filter(a=>a.id!==n.id).map(a=>a.config);await je(e,t,i)&&(e.setUi("device",null),e.undo(`Removed ${n.label}`,()=>{je(e,t,s)}))}function si(e,t,n){let s=e.admin,i=e.val(`volume:${n.key}`,n.volume),a=i===null?100:Math.round(i*100),o=e.snapshot?.hub,l=[{value:"random",label:"Random"},...(o?.sounds??[]).map(p=>({value:p,label:I(p)}))],c=e.val(`ring_sound:${n.key}`,n.sound),u=e.targets?.sirens.find(p=>p.entity===n.config.entity)?.tones??[];return r`<div class="exp" id="dev-${n.id}">
    ${Rn(n)&&s?r`<span class="lbl">When it rings</span>
          ${y([{value:"sound",label:"Sound only"},{value:"sound_view",label:"Sound and open the view"}],n.config.open_view??"sound_view",p=>le(e,t,n,{open_view:p}),"When it rings")}
          <div class="f row0 tight">
            <span class="s">Alarm volume to full before it rings</span>
            ${E(n.config.alarm_stream_max??!0,"Alarm volume to full",p=>le(e,t,n,{alarm_stream_max:p}))}
          </div>`:d}
    ${zn(n)?r`<label class="lbl" for="vol-${n.id}">Volume <span class="num">${a} %</span></label>
          <input
            id="vol-${n.id}"
            class="slider"
            type="range"
            min="0"
            max="100"
            step="5"
            .value=${String(a)}
            style="--val: ${a}%"
            @input=${p=>{let h=p.target;h.style.setProperty("--val",`${h.value}%`)}}
            @change=${p=>{let h=parseInt(p.target.value,10)/100;e.setSettings({volume:{[n.key]:h}},`volume:${n.key}`,h)}}
          />`:d}
    ${Mn(n)?r`<span class="lbl">Sound</span>
          ${M(c,l,p=>{e.setSettings({ring_sound:{[n.key]:p}},`ring_sound:${n.key}`,p)},"Sound")}`:d}
    ${s&&(n.config.way==="tts"||n.config.way==="alexa"&&!ce(n))?r`<label class="lbl" for="msg-${n.id}">Message</label>
          <input
            id="msg-${n.id}"
            class="in"
            .value=${n.config.message??Cn}
            @change=${p=>le(e,t,n,{message:p.target.value})}
          />
          <div class="s">{name}, {alarm} and {time} are filled in.</div>`:d}
    ${s&&n.config.way==="alexa"?r`<span class="lbl">Alexa</span>
          ${y([{value:"announce",label:"Announce"},{value:"tts",label:"Speak"},{value:"sound",label:"Alexa sound"}],n.config.alexa_type??"announce",p=>le(e,t,n,{alexa_type:p}),"Alexa")}
          ${ce(n)?r`<span class="lbl">Sound</span>
                ${M(n.config.sounds?.[0]??O[0].id,[...O.map(p=>({value:p.id,label:p.label})),...n.config.sounds?.[0]&&!O.some(p=>p.id===n.config.sounds?.[0])?[{value:n.config.sounds[0],label:n.config.sounds[0]}]:[]],p=>le(e,t,n,{sounds:[p]}),"Alexa sound")}
                <div class="s">An Echo plays Alexa's own sounds (Amazon's built-in ones), not the sounds you upload. Each alarm can pick another.</div>`:r`<div class="s">An Echo cannot play uploaded sounds; choose Alexa sound for one of Amazon's built-in sounds.</div>`}`:d}
    ${s&&n.config.way==="siren"&&u.length?r`<span class="lbl">Tone</span>
          ${M(n.config.tone??"",[{value:"",label:"The siren's default"},...u.map(p=>({value:p,label:p}))],p=>le(e,t,n,{tone:p||void 0}),"Tone")}`:d}
    <div class="exp-btns">
      <button class="btn" data-action="test-device" @click=${()=>{e.testRing(n.id)}}>Test this device</button>
      ${s?r`<button class="btn ghost" @click=${()=>{ni(e,t,n)}}>Remove</button>`:d}
    </div>
  </div>`}function ii(e,t,n){let s=`ring_on:${n.key}`,i=e.val(s,n.on),a=e.ui.device===n.id,o=n.result&&n.result!=="ok"?n.result:null;return r`<div class="row dev ${i?"":"off"} ${a?"open":""}">
      <button
        class="rowbtn devbtn"
        data-device=${n.id}
        aria-expanded=${a?"true":"false"}
        aria-controls="dev-${n.id}"
        @click=${()=>{e.setUi("device",a?null:n.id),!a&&e.admin&&e.loadTargets()}}
      >
        <span class="dk">${g(Qs[n.config.way])}</span>
        <span class="rl">
          <span class="pn">${n.label}</span>
          <span class="s">${ei(n)}</span>
          <span class="s2">${ti(e,n)}</span>
          ${o?r`<span class="s2 warn">Last ring: ${o}</span>`:d}
        </span>
      </button>
      ${E(i,`${n.label} rings`,l=>{e.setSettings({ring_on:{[n.key]:l}},s,l)})}
    </div>
    ${a?si(e,t,n):d}`}function Dn(e,t){let n=()=>{e.sheet="add-device",e.loadTargets(!0)};return r`
    ${w(`Ring devices for ${t.name}`,e.admin?r`<button class="lnk" data-action="add-device" @click=${n}>+ Add a device</button>`:d)}
    ${t.devices.length?r`<div class="card">${t.devices.map(s=>ii(e,t,s))}</div>`:r`<div class="card pad s">
          No ring device chosen: Wake-up rings ${$(t.name)} Companion phones.
          ${e.admin?r`<button class="lnk inl" @click=${n}>Add a phone, speaker, TTS, siren, Alexa or script.</button>`:d}
        </div>`}
    <div class="hint">These are the devices an alarm can ring. Each alarm picks which ones, and a sound for each.
      If nothing can ring, Wake-up shows a notification in Home Assistant.</div>
    ${Tn(e,t)}
  `}var Pn=[{value:"phone",label:"Phone"},{value:"speaker",label:"Speaker"},{value:"tts",label:"TTS"},{value:"siren",label:"Siren"},{value:"alexa",label:"Alexa"},{value:"script",label:"Script"}];function Wn(e){let t=e.person,n=e.targets;if(!t)return r``;if(!n)return r`<div class="hint">Loading the home's devices…</div>`;let s=e.ui.addKind??"phone",i=t.devices.map(h=>h.config),a=h=>i.some(f=>f.way===h.way&&(h.device_id?f.device_id===h.device_id:f.entity===h.entity)),o=e.snapshot?.hub.tts_engine??null,l;if(s==="phone")l=[{label:`All of ${$(t.name)} phones`,config:{entity:t.person,way:"phone"}},...n.phones.map(h=>({label:`${h.name}${h.os==="ios"?" (iPhone)":h.os==="android"?" (Android)":""}`,config:{device_id:h.device_id,way:"phone"}}))];else if(s==="speaker")l=n.media_players.filter(h=>!h.alexa).map(h=>({label:h.name,config:{entity:h.entity,way:"media"}}));else if(s==="tts"){let h=o??n.tts[0]?.entity;l=n.media_players.filter(f=>!f.alexa).map(f=>({label:f.name,config:{entity:f.entity,way:"tts",...h&&!o?{tts_engine:h}:{}}}))}else s==="alexa"?l=n.media_players.filter(h=>h.alexa).map(h=>({label:h.name,config:{entity:h.entity,way:"alexa"}})):s==="siren"?l=n.sirens.map(h=>({label:h.name,config:{entity:h.entity,way:"siren"}})):l=n.scripts.map(h=>({label:h.name,config:{entity:h.entity,way:"script",script:h.entity}}));let c=l.filter(h=>!a(h.config)),u=async h=>{await je(e,t,[...i,h.config])&&(e.sheet=null,e.toast(`Added ${h.label}`))},p=c.map((h,f)=>({value:String(f),name:h.label,detail:h.config.entity??(h.config.device_id?"Phone with the Companion app":""),words:h.config.entity??""}));return r`
    <div class="chips" role="radiogroup" aria-label="Kind of device">
      ${Pn.map(h=>r`<button class="rep ${h.value===s?"on":""}" role="radio" aria-checked=${h.value===s?"true":"false"}
            @click=${()=>e.setUi("addKind",h.value)}>${h.label}</button>`)}
    </div>
    ${s==="tts"&&!o&&!n.tts.length?r`<div class="hint warnbox">Home Assistant has no text-to-speech engine yet.</div>`:d}
    ${s==="alexa"?r`<div class="hint">An Echo announces, speaks a message, or plays one of Alexa's own sounds (not uploads).</div>`:d}
    ${c.length?r`<wk-entity-picker
          label="Device to add"
          placeholder="Search ${Pn.find(h=>h.value===s)?.label.toLowerCase()??"devices"}"
          .items=${p}
          .value=${""}
          always
          @picked=${h=>{let f=c[parseInt(h.detail.value,10)];f&&u(f)}}
        ></wk-entity-picker>
        <div class="s pad-v">${c.length} to choose from: type to search, then tap one to add it.</div>`:r`<div class="card flat pad s">Nothing of this kind to add.</div>`}
  `}var Nn=720,ai=[5,10,15,20,25,30,35,40,45,50,55,60,"indefinite"];function v(e,t){e.draft&&(e.draft={...e.draft,...t})}function In(e,t,n){let s=n?t.alarms.find(u=>u.config.id===n):void 0;if(n&&!s)return null;if(!s)return{id:null,name:"",whenKind:"clock",hour:7,minute:0,trigger:null,offset:0,before:!1,repeat:"once",days:[],window:null,conditions:null,devices:null,ring_minutes:null,snooze:null,actions:[],sound:"random",enabled:!0};let i=s.config,a=i.when.kind==="clock"?s.time||i.when.time:"07:00",[o,l]=a.split(":").map(u=>parseInt(u,10)),c=i.when.kind==="trigger"?s.offset:0;return{id:i.id,name:i.name,whenKind:i.when.kind,hour:o||0,minute:l||0,trigger:i.when.kind==="trigger"?i.when.trigger:null,offset:Math.abs(c),before:c<0,repeat:s.repeat,days:s.repeat==="custom"?Le(i.days):[],window:i.window,conditions:i.conditions,devices:i.devices,ring_minutes:i.ring_minutes,snooze:i.snooze,actions:i.actions.map(u=>({...u})),sound:s.sound,enabled:s.enabled}}function oi(e,t){return r`<div class="tboxes" role="group" aria-label="Time">
      ${we(t.hour,24,"Hour",n=>v(e,{hour:n}))}<span class="tsep num" aria-hidden="true">:</span>${we(t.minute,60,"Minute",n=>v(e,{minute:n}))}
    </div>
    <div class="s c">Swipe up or down, or use the arrow keys, to change it.</div>`}function ri(e,t,n){let{trigger:s,held:i}=Oe(e,t,n.trigger);if(i)return d;if(!s)return d;if(s.config.kind==="event")return r`<div class="s">Rings ${n.offset?`${N(n.offset)} after`:"when"} ${s.name} happens; its time is not known ahead.</div>`;if(!s.next)return r`<div class="s warn">${s.name} has no time now${s.error?`: ${s.error}`:""}.</div>`;let a=n.before?-n.offset:n.offset,o=n.id?t.alarms.find(f=>f.config.id===n.id):void 0,c=o&&o.config.when.kind==="trigger"&&o.config.when.trigger===n.trigger&&o.offset===a&&o.next?Date.parse(o.next):Date.parse(s.next)+a*6e4;for(;c<e.now;)c+=864e5;let u=new Date(c).toISOString(),p=We(u,e.now,e.zone),h=a<0?"\u2212":"+";return r`<div class="s">
    Rings at <b class="acc">${_(c,e.zone)} ${p}, ${nn(c,e.zone)}</b>
    (${s.config.label} ${_(s.next,e.zone)}${a?` ${h} ${N(a)}`:""}).
  </div>`}function li(e,t,n){let s=b(e,n.trigger);if(n.trigger&&!s)return r`<div class="s warn">The chosen trigger was deleted: choose another one.</div>`;if(!s)return d;let{trigger:i,held:a}=Oe(e,t,n.trigger);if(a)return r`<div class="s warn">${g("info")} ${a}. It rings again when ${$(t.name)} place changes back, or when
      that trigger is added there.</div>`;if(!i||i===s)return d;let o=i.next?`, ${ie(i.next,e.now,e.zone).replace(/^(Tonight|Today|Tomorrow)/,l=>l.toLowerCase())}`:"";return r`<div class="s">Follows your place: <b>${i.name}</b>${o}.</div>`}function ci(e,t){let n=S(e),s=i=>!i.config.place||!t.place||i.config.place===t.place;return[...n.filter(s),...n.filter(i=>!s(i))].map(i=>({value:i.config.id,name:i.name,detail:`${s(i)?"":"Other place \xB7 "}${i.config.kind==="event"?"When something happens":i.error?i.error:`Time from ${i.config.entity}`}`,aside:i.config.kind==="event"?"On event":i.next?ie(i.next,e.now,e.zone):""}))}function di(e,t,n){let s=S(e),a=b(e,n.trigger)?.config.kind==="event";return s.length?r`<div class="f">
      <span class="lbl">Trigger</span>
      <wk-entity-picker
        label="Trigger"
        placeholder="Search triggers"
        plain
        .items=${ci(e,t)}
        .value=${n.trigger??""}
        @picked=${o=>{let c=b(e,o.detail.value)?.config.kind==="event";v(e,{trigger:o.detail.value,before:c?!1:n.before,window:c?n.window:null})}}
      ></wk-entity-picker>
      ${li(e,t,n)}
    </div>
    <div class="f">
      <span class="lbl">Offset</span>
      ${A(n.offset,"Minutes from the trigger",0,Nn,5,o=>v(e,{offset:o}),"min")}
      ${y([{value:"before",label:"Before",disabled:a},{value:"after",label:"After"}],n.before&&!a?"before":"after",o=>v(e,{before:o==="before"}),"Before or after")}
      ${ri(e,t,n)}
    </div>
    ${a?r`<div class="f">
          <div class="row0 tight">
            <span class="pn">Only between</span>
            ${E(!!n.window,"Only within a time window",o=>v(e,{window:o?{after:"05:00",before:"10:00"}:null}))}
          </div>
          ${n.window?r`${se("From",n.window.after,o=>v(e,{window:{...n.window,after:o}}))}
                ${se("Until",n.window.before,o=>v(e,{window:{...n.window,before:o}}))}
                <div class="s ${n.window.after===n.window.before?"warn":""}">
                  ${n.window.after===n.window.before?"From and Until must differ.":"It rings only when the trigger happens in this window."}
                </div>`:r`<div class="s">Off: it rings whenever the trigger happens.</div>`}
        </div>`:d}`:r`<div class="f s">
      No triggers yet. Add one in <button class="lnk inl" @click=${()=>{e.draft=null,e.openTab("triggers")}}>Triggers</button>.
    </div>`}function ui(e){if(!e.length)return{repeat:"once",days:[]};let t=new Set(e),n=be.find(s=>s.days.length===t.size&&s.days.every(i=>t.has(i)));return n?{repeat:n.repeat,days:[]}:{repeat:"custom",days:e}}function hi(e,t){let n=new Set(lt(t.repeat,t.days));return r`<div class="chips" role="radiogroup" aria-label="Repeat">
      ${[...be,{repeat:"custom",label:"Custom",days:[]}].map(s=>r`<button
            class="rep ${t.repeat===s.repeat?"on":""}"
            role="radio"
            aria-checked=${t.repeat===s.repeat?"true":"false"}
            @click=${()=>v(e,s.repeat==="custom"?{repeat:"custom",days:lt(t.repeat,t.days)}:{repeat:s.repeat,days:[]})}
          >
            ${s.label}
          </button>`)}
    </div>
    <div class="days" role="group" aria-label="Days">
      ${Ne.map(s=>r`<button
            class="day ${n.has(s.day)?"on":""}"
            aria-pressed=${n.has(s.day)?"true":"false"}
            aria-label=${s.short}
            @click=${()=>{let i=new Set(n);i.has(s.day)?i.delete(s.day):i.add(s.day),v(e,ui(Ne.map(a=>a.day).filter(a=>i.has(a))))}}
          >
            <span>${s.letter}</span>
          </button>`)}
    </div>`}function pi(e,t){return t.devices.filter(n=>e.val(`ring_on:${n.key}`,n.on)).map(n=>({device:n.id,sound:null,volume:null}))}function kt(e,t){if(ce(t))return wt(t.config.sounds?.[0]??O[0].id);let n=e.val(`ring_sound:${t.key}`,t.sound);return n?n==="random"?"Random":I(n):null}function fi(e,t){let n=kt(e,t),s={value:"",label:n?`Device's usual sound (${n})`:"Device's usual sound"};if(ce(t))return[s,...O.map(l=>({value:l.id,label:l.label}))];let i=t.config.way;if(!(i==="media"||i==="script"||i==="phone"&&t.os!=="android"))return null;let o=e.snapshot?.hub;return[s,{value:"random",label:"Random"},...(o?.sounds??[]).map(l=>({value:l,label:I(l)}))]}function gi(e,t,n){if(!t.devices.length)return r`<div class="card pad s">No ring device chosen: this alarm rings ${$(t.name)} Companion phones.</div>`;let s=n.devices===null,i=n.devices??pi(e,t),a=(c,u)=>{let p=u?[...i,{device:c.id,sound:null,volume:null}]:i.filter(f=>f.device!==c.id),h=t.devices.map(f=>f.id);v(e,{devices:p.sort((f,k)=>h.indexOf(f.device)-h.indexOf(k.device))})},o=i.map(c=>t.devices.find(u=>u.id===c.device)?.label).filter(c=>!!c),l=o.length?o.length<=2?`Rings on ${C(o)}.`:`Rings on ${o.length} devices: ${C(o)}.`:"Rings on no device: choose at least one.";return r`<div class="card form">
    ${t.devices.map(c=>{let u=i.find(h=>h.device===c.id),p=fi(e,c);return r`<div class="f devpick ${u?"":"off"}">
        <div class="row0">
          <button
            class="chk"
            role="checkbox"
            aria-checked=${u?"true":"false"}
            aria-label="${c.label} rings for this alarm"
            @click=${()=>a(c,!u)}
          >
            ${g(u?"check":"box",u?"acc":"")}<span class="pn">${c.label}</span>
          </button>
          ${u?d:r`<span class="s">not for this alarm</span>`}
        </div>
        ${u?p?M(u.sound??"",u.sound&&!p.some(h=>h.value===u.sound)?[...p,{value:u.sound,label:`${I(u.sound)} (missing)`}]:p,h=>v(e,{devices:i.map(f=>f.device===c.id?{...f,sound:h||null}:f)}),`Sound on ${c.label}`):r`<span class="s">Plays the sound set on the device.</span>`:d}
        ${u&&p&&!u.sound&&kt(e,c)?r`<span class="s">Plays ${kt(e,c)}, the sound set for ${c.label} in Devices.</span>`:d}
      </div>`})}
    <div class="f s">
      ${l}
      ${s?r`<span class="tag">Default</span> ${$(t.name)} devices that are on.`:r`<button class="lnk inl" @click=${()=>v(e,{devices:null})}>Use ${$(t.name)} devices</button>`}
    </div>
  </div>`}function mi(e){return e?r`<span class="tag">Default</span>`:d}function vi(e,t,n){let s=t.defaults,i=s.ring_duration==="indefinite"?"indefinite":parseInt(s.ring_duration,10),a=n.ring_minutes??i,o=n.snooze??{enabled:s.snooze_on,minutes:s.snooze_minutes,count:s.snooze_limit},l=f=>v(e,{snooze:{...o,...f}}),c=f=>f==="indefinite"?"Indefinite":`${f} min`,u=e.snapshot?.hub,p=new Set(u?.typed??[]),h=[{value:"random",label:"Random"},...(u?.sounds??[]).map(f=>({value:f,label:p.has(f)?`${f} (on the phones)`:I(f)}))];return h.some(f=>f.value===n.sound)||h.push({value:n.sound,label:`${I(n.sound)} (missing)`}),r`<div class="card form">
    <div class="f row0">
      <span class="pn">Ring for</span>
      ${M(n.ring_minutes===null?"":String(a),[{value:"",label:`${c(i)} (default)`},...ai.map(f=>({value:String(f),label:c(f)}))],f=>v(e,{ring_minutes:f===""?null:f==="indefinite"?"indefinite":parseInt(f,10)}),"Ring for")}
    </div>
    <div class="f row0">
      <span class="pn">Snooze ${mi(n.snooze===null)}</span>
      ${E(o.enabled,"Snooze",f=>l({enabled:f}))}
    </div>
    ${o.enabled?r`<div class="f row0">
            <span class="pn">Snooze length</span>
            ${A(o.minutes,"Snooze length",1,30,1,f=>l({minutes:f}),"min")}
          </div>
          <div class="f row0">
            <span class="pn">Snooze times</span>
            ${A(o.count,"Snooze times",0,10,1,f=>l({count:f}))}
          </div>`:d}
    ${n.snooze!==null?r`<div class="f"><button class="lnk inl" @click=${()=>v(e,{snooze:null})}>Use ${$(t.name)} snooze defaults</button></div>`:d}
    <div class="f row0">
      <span class="pn">Sound</span>
      ${M(n.sound,h,f=>v(e,{sound:f}),"Sound")}
    </div>
    <div class="f s">Devices given their own sound above keep it.</div>
  </div>`}function wi(e,t,n){let s=e.ui.alarmAction,i=n.actions.map(l=>({a:l,view:t.actions.find(c=>c.config.id===l.action)})).filter(l=>l.view),a=(l,c)=>v(e,{actions:n.actions.map(u=>u.action===l?{...u,...c}:u)}),o=t.actions.filter(l=>e.val(`action_on:${l.config.id}`,l.on));return r`${w("Actions",t.actions.length?r`<button class="lnk" data-action="add-alarm-action" @click=${()=>e.sheet="pick-action"}>+ Add action</button>`:d)}
    <div class="card">
      ${i.map(({a:l,view:c})=>{let u=c.config,p=l.offset,h=l.when??(p>0?"always":"asleep"),f=s===l.action;return r`<button
            class="row rowbtn arow"
            aria-expanded=${f?"true":"false"}
            @click=${()=>e.setUi("alarmAction",f?null:l.action)}
          >
            ${g(xe(u),"acc")}
            <span class="pn grow">${u.name}</span>
            <span class="s">${He(p)}</span>
          </button>
          ${f?r`<div class="exp inline wrap">
                ${A(Math.abs(p),`${u.name}: minutes`,0,Nn,5,k=>a(l.action,{offset:p<0?-k:k}),"min")}
                ${y([{value:"before",label:"Before"},{value:"after",label:"After"}],p<0?"before":"after",k=>a(l.action,{offset:k==="before"?-Math.abs(p):Math.abs(p)}),"Before or after the alarm")}
                <span class="pn">Only when asleep</span>
                ${E(h==="asleep",`${u.name}: only when asleep`,k=>a(l.action,{when:k?"asleep":"always"}))}
                <span class="links">
                  <button
                    class="lnk danger-text"
                    @click=${()=>{e.setUi("alarmAction",null),v(e,{actions:n.actions.filter(k=>k.action!==l.action)})}}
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
                        @click=${()=>v(e,{actions:o.map(l=>({action:l.config.id,offset:0,when:null,conditions:null}))})}
                      >
                        Add the usual actions (${o.length})
                      </button>`:d}`:"No actions yet: add them in Actions (lights, covers, heating)."}
          </div>`}
    </div>`}function ki(e,t){let n=b(e,t.trigger)?.config.kind==="event",s=t.before?-t.offset:t.offset;return{name:t.name.trim(),when:t.whenKind==="clock"?{kind:"clock",time:`${ye(t.hour)}:${ye(t.minute)}`}:{kind:"trigger",trigger:t.trigger??"",offset:s},repeat:t.repeat,days:t.repeat==="custom"?tn(t.days):[],window:t.whenKind==="trigger"&&n?t.window:null,conditions:t.conditions,devices:t.devices,ring_minutes:t.ring_minutes,snooze:t.snooze,actions:t.actions,sound:t.sound}}async function bi(e,t,n){if(n.whenKind==="trigger"&&!b(e,n.trigger)){e.toast("Choose a trigger first");return}if(n.whenKind==="trigger"&&n.window&&n.window.after===n.window.before){e.toast("The time window's From and Until must differ");return}if(n.devices&&!n.devices.length){e.toast("Choose at least one device, or use the person's devices");return}let s=ki(e,n);!(s.name??"")&&n.whenKind==="trigger"&&(s.name=b(e,n.trigger)?.config.label??"Alarm");let a;if(n.id)a=await e.call("wakeup/alarm/update",{person:t.id,alarm:n.id,changes:s});else{let o={...s,name:s.name??"",when:s.when,enabled:!0};a=await e.call("wakeup/alarm/add",{person:t.id,alarm:o})}a&&(e.draft=null,e.setUi("alarmAction",null),e.toast(n.id?"Alarm saved":n.whenKind==="clock"?`Alarm set for ${ye(n.hour)}:${ye(n.minute)}`:"Alarm added"))}async function $i(e,t,n){if(!n.id)return;let s=await e.call("wakeup/alarm/delete",{person:t.id,alarm:n.id});if(!s)return;e.draft=null;let i=typeof s.alarm=="string"?s.alarm:n.id,a=n.name.trim()||"the alarm";e.undo(`Deleted ${a}`,()=>{e.call("wakeup/alarm/restore",{person:t.id,alarm:i})})}function Ln(e,t,n){let s=()=>{e.draft=null,e.setUi("alarmAction",null)},i=n.id?t.alarms.find(u=>u.config.id===n.id):void 0,a=oe(t,n.conditions),o=n.conditions&&"set"in n.conditions?n.conditions.set:null,l=o?t.condition_sets.find(u=>u.config.id===o):void 0,c=n.actions.map(u=>u.action);return r`<div
    class="app editor"
    role="dialog"
    aria-label=${n.id?"Edit alarm":"New alarm"}
    @keydown=${u=>u.key==="Escape"&&!e.sheet&&s()}
  >
    <header class="ebar">
      <button class="lnk" @click=${s}>Cancel</button>
      <h2>${n.id?"Edit alarm":"New alarm"}</h2>
      <button class="lnk strong" data-action="save" @click=${()=>{bi(e,t,n)}}>Save</button>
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
            placeholder=${n.whenKind==="trigger"?b(e,n.trigger)?.config.label??"Alarm":"Alarm"}
            maxlength="40"
            @input=${u=>v(e,{name:u.target.value})}
          />
        </div>
        <div class="f">
          <span class="lbl">When</span>
          ${y([{value:"clock",label:"Time"},{value:"trigger",label:"Trigger"}],n.whenKind,u=>v(e,{whenKind:u}),"When")}
          ${n.whenKind==="clock"?oi(e,n):d}
        </div>
        ${n.whenKind==="trigger"?di(e,t,n):d}
        <div class="f">
          <span class="lbl">Repeat</span>
          ${hi(e,n)}
          ${n.whenKind==="trigger"?r`<div class="s">Repeat days count the day it rings.</div>`:d}
        </div>
      </div>
      ${w("Asleep when",n.conditions===null?r`<button class="lnk" data-action="customise" @click=${()=>v(e,{conditions:structuredClone(oe(t,null))})}>Customise</button>`:r`<button class="lnk" @click=${()=>v(e,{conditions:null})}>Use ${$(t.name)} default</button>`)}
      <div class="card pad">
        ${n.conditions===null?r`<div class="s">${$(t.name)} default:</div>`:d}
        ${l?r`<div class="s">The set "${l.config.name}" (a change here makes it this alarm's own):</div>`:d}
        ${Fe(e,t,a,"alarm",n.conditions===null?null:u=>v(e,{conditions:u}),c)}
        <div class="s">Not asleep at the alarm time: it does not ring.</div>
      </div>
      ${w("Rings on")} ${gi(e,t,n)}
      ${w("Ring and snooze")} ${vi(e,t,n)}
      ${wi(e,t,n)}
      ${n.id?r`<button class="danger" data-action="delete" @click=${()=>{$i(e,t,n)}}>
              ${g("trash")} Delete alarm
            </button>
            <div class="hint c">Deleted alarms can be restored from the list.</div>`:d}
    </div>
  </div>`}function Un(e,t){return`${e} ${t}${e===1?"":"s"}`}function Hn(e,t){let n=t.ring;if(!n)return r``;let s=t.state==="snoozed",i=n.snoozes_left,a=s?`Snoozed until ${n.snoozed_until?_(n.snoozed_until,e.zone):"later"} \xB7 ${Un(i,"snooze")} left`:`Ringing for ${Qt(n.started,e.now)} min${n.snooze_on===!1?"":` \xB7 ${Un(i,"snooze")} left`}`,o=n.snooze_on!==!1,l=o&&!s&&i>0,c=()=>{e.call("wakeup/ring/stop",{person:t.id})},u=async()=>{let p=await e.call("wakeup/ring/snooze",{person:t.id});p&&p.done===!1&&e.toast("No snoozes left")};return r`<div
    class="ring ${e.layout==="bedside"?"wide":""} ${e.isPanel?"in-panel":""}"
    role="alertdialog"
    aria-label="${n.name} for ${t.name}"
  >
    <div class="r-top">${g("alarm")} <span>${t.name} · ${n.name}</span></div>
    <div class="r-time num">${_(e.now,e.zone)}</div>
    <div class="r-sub">${a}</div>
    <div class="r-btns">
      ${o&&i>0||s?r`<button class="r-snz" data-action="snooze" ?disabled=${!l} @click=${u}>
            ${s?"Snoozed":"Snooze"}
            <small>${s?"Stop ends the alarm":`${n.snooze_minutes} min`}</small>
          </button>`:d}
      <button class="r-stop ${o&&i>0||s?"":"big"}" data-action="stop" @click=${c}>Stop</button>
    </div>
    <div class="r-foot">${n.devices.length?`Ringing on: ${n.devices.join(", ")}`:d}</div>
  </div>`}var yi=500,xi=/^\d{4}-\d{2}-\d{2}[T ]\d{2}:\d{2}|^\d{2}:\d{2}(:\d{2})?$/,Ai=(e,t)=>{let n=e.split(".")[0];return n==="sun"||n==="input_datetime"||n==="time"?!0:n==="sensor"&&t.device_class==="timestamp"};function _i(e,t){let n=e.hass?.states?.[t]?.attributes??{};return Object.entries(n).filter(([,s])=>typeof s=="string"&&xi.test(s)).map(([s])=>s)}function Si(e,t){let n=t.used_by.length?`Used by ${ae(t.used_by.length,"alarm")}`:"Not used";return t.config.kind==="event"?r`<span class="acc">When it happens</span> · ${n}`:t.error?r`<span class="warn">${t.error}</span> · ${n}`:t.next?r`<span class="acc">${t.estimated?"About ":""}${ie(t.next,e.now,e.zone)}</span> · ${n}`:r`No time yet · ${n}`}function bt(e,t,n){let s=e.admin,i=S(e).indexOf(t);return r`<button class="row rowbtn trow" data-trigger=${t.config.id} ?disabled=${!s} @click=${()=>$t(e,i)}>
    <span class="dk">${g(on(t.config))}</span>
    <span class="rl">
      <span class="pn">${n?t.config.label:t.name}</span>
      <span class="s">${rn(e,t.config)}</span>
      <span class="s2">${Si(e,t)}</span>
    </span>
    ${s?g("chev"):d}
  </button>`}function Ti(e,t,n){let s=n.trim().toLowerCase();return e.people.flatMap(i=>i.place!==t.id?[]:i.alarms.filter(a=>{let o=a.config.when;return!!a.held&&o.kind==="trigger"&&b(e,o.trigger)?.config.label.trim().toLowerCase()===s}).map(a=>({alarm:a.config.name||"Alarm",person:i.name})))}function Ei(e,t,n){let s=Ti(e,t,n),i=[...new Set(s.map(o=>o.person))],a=s.length?`${C(s.map(o=>o.alarm))} ${s.length===1?"is":"are"} off while ${C(i)} ${i.length===1?"is":"are"} here.`:`Alarms on ${n} are off while their person is here.`;return r`<div class="row mrow" data-missing=${n}>
    <span class="mi">${g("info","warn")}</span>
    <span class="rl">
      <span class="pn">Not in ${t.name} yet: ${n}</span>
      <span class="s">${a}</span>
    </span>
    <button class="lnk" aria-label="Add ${n} in ${t.name}" @click=${()=>$t(e,null,{place:t.id,label:n})}>+ Add</button>
  </div>`}function On(e,t,n){return r`${w("Places")}
    <div class="card pad">
      <div class="chips" role="list" aria-label="Places">
        ${n.map(s=>{let i=s.id===t.place;return r`<button role="listitem" class="rep ${i?"on":""}" data-place=${s.id} @click=${()=>Fn(e,s.id)}>
            ${s.name} · ${s.triggers}${i?` \xB7 ${t.name}`:""}
          </button>`})}
        <button class="rep dash" data-action="add-place" @click=${()=>Fn(e,null)}>${g("plus")} Add place</button>
      </div>
      <div class="s">
        ${e.admin?"Tap a place to rename it. ":""}A person's place swaps each alarm to the trigger with the same name there.
      </div>
    </div>`}function Kn(e,t){let n=S(e),s=e.snapshot?.hub.places??[],i=(l,c)=>r`<button class="lnk" data-action="add-trigger" aria-label=${c} @click=${()=>$t(e,null,{place:l??""})}>+ Add trigger</button>`;if(!s.length)return r`
      ${On(e,t,s)}
      ${w("Triggers",i(null,"Add trigger"))}
      <div class="card">
        ${n.map(l=>bt(e,l,!1))}
        ${n.length?d:r`<div class="row s">No triggers yet. A trigger is a time from an entity, such as a prayer time or sunrise, or something that happens.</div>`}
      </div>
      <div class="hint">Make a place for each city whose times differ; its triggers then follow each person's place.</div>
    `;let a=[...s].sort((l,c)=>+(c.id===t.place)-+(l.id===t.place)),o=n.filter(l=>!l.config.place||!s.some(c=>c.id===l.config.place));return r`
    ${On(e,t,s)}
    ${a.map(l=>{let c=n.filter(p=>p.config.place===l.id),u=l.people.length?` (${C(l.people)} ${l.people.length===1?"is":"are"} here)`:"";return r`<section class="place" data-place-section=${l.id}>
        ${w(`${l.name}${u}`,i(l.id,`Add trigger in ${l.name}`))}
        <div class="card">
          ${c.map(p=>bt(e,p,!0))} ${l.missing.map(p=>Ei(e,l,p))}
          ${c.length||l.missing.length?d:r`<div class="row s">No triggers here yet.</div>`}
        </div>
      </section>`})}
    ${w("Every place",i(null,"Add trigger for every place"))}
    <div class="card">
      ${o.map(l=>bt(e,l,!1))}
      ${o.length?d:r`<div class="row s">None. A trigger without a place, such as sunrise, is the same wherever a person is.</div>`}
    </div>
    ${e.admin?d:r`<div class="hint">An admin changes and deletes triggers and places; anyone can add them.</div>`}
  `}function Fn(e,t){let n=t?e.snapshot?.hub.places.find(s=>s.id===t):void 0;e.placeDraft={id:n?.id??null,name:n?.name??""},e.sheet="place"}async function jn(e,t=!1){let n=e.placeDraft,s=e.snapshot?.hub.places??[];if(!n)return;let i=n.name.trim();if(!t&&!i){e.toast("Give the place a name first");return}if(n.id===null){await e.call("wakeup/places/add",{name:i})&&(e.closeSheet(),e.toast(`Added ${i}`));return}let a=s.find(l=>l.id===n.id),o=t?s.filter(l=>l.id!==n.id).map(l=>({id:l.id,name:l.name})):s.map(l=>({id:l.id,name:l.id===n.id?i:l.name}));await e.call("wakeup/places/set",{places:o})&&(e.closeSheet(),e.toast(t?`Deleted ${a?.name??"the place"}`:"Place saved"))}function qn(e){let t=e.placeDraft;if(!t)return r``;let n=e.snapshot?.hub.places??[],s=t.id?n.find(u=>u.id===t.id):void 0,i=t.id===null,a=i||e.admin,o=s?S(e).filter(u=>u.config.place===s.id):[],l=s?.missing??[],c=n.filter(u=>u.id!==t.id&&S(e).some(p=>p.config.place===u.id&&l.includes(p.config.label)));return r`<div class="ebar sh">
      <button class="lnk" @click=${()=>e.closeSheet()}>${a?"Cancel":"Close"}</button>
      <h2>${i?"Add place":"Place"}</h2>
      ${a?r`<button class="lnk strong" data-action="save-place" @click=${()=>{jn(e)}}>${i?"Add":"Save"}</button>`:r`<span></span>`}
    </div>
    <div class="form-sheet">
      <label class="lbl" for="wk-pname">Name</label>
      <input id="wk-pname" class="in" maxlength="40" placeholder="City A" .value=${t.name} ?disabled=${!a}
        @input=${u=>e.placeDraft={...t,name:u.target.value}} />
      ${i?r`<div class="s">Then add its triggers with the same names as in the other places, such as Fajr, so alarms find them.</div>`:r`<span class="lbl">Triggers here</span>
            <div class="pn plain">${o.length?o.map(u=>u.config.label).join(" \xB7 "):"None yet"}</div>
            ${l.length?r`<div class="s">
                  Missing compared with ${c.length?C(c.map(u=>u.name)):"the other places"}:
                  <b>${C(l)}</b>. Alarms on a missing one are off while a person is here.
                </div>`:d}
            <span class="lbl">People here</span>
            <div class="pn plain">${s?.people.length?C(s.people):"Nobody"}</div>
            ${e.admin?r`<button class="danger" data-action="delete-place" ?disabled=${o.length>0} @click=${()=>{jn(e,!0)}}>
                    ${g("trash")} Delete place
                  </button>
                  ${o.length?r`<div class="hint c">Move or delete its ${ae(o.length,"trigger")} first.</div>`:d}`:r`<div class="hint c">An admin renames and deletes places.</div>`}`}
    </div>`}function $t(e,t,n={}){if(t!==null&&!e.admin)return;let s=t===null?void 0:S(e)[t],i=n.label?.trim().toLowerCase(),a=i?S(e).find(c=>c.config.label.trim().toLowerCase()===i&&c.config.place):void 0,o={index:t,label:n.label??"",place:n.place??"",newPlace:null,kind:a?.config.kind??"entity_time",entity:"",attribute:"",op:"to",value:"on",forMinutes:0,preview:null},l=s?.config;if(l)if(o.id=l.id,o.label=l.label,o.place=l.place&&X(e,l.place)?l.place:"",o.kind=l.kind,l.kind==="entity_time")o.entity=l.entity,o.attribute=l.attribute??"";else{let c=l.trigger;o.orig=c,o.entity=(Array.isArray(c.entity_id)?c.entity_id[0]:c.entity_id)??"",o.forMinutes=(c.for?.hours??0)*60+(c.for?.minutes??0),c.platform==="numeric_state"?(o.op=c.above!==void 0?"above":"below",o.value=String(c.above??c.below??"")):(o.op="to",o.value=String((Array.isArray(c.to)?c.to[0]:c.to)??""))}e.trigDraft=o,e.sheet="trigger",Xn(e)}function Gn(e,t){let n=e.label.trim();if(!n||!e.entity)return null;let s={...e.id?{id:e.id}:{},label:n,place:t};if(e.kind==="entity_time")return{...s,kind:"entity_time",entity:e.entity,attribute:e.attribute||null};let i,o=(e.orig?Array.isArray(e.orig.entity_id)?e.orig.entity_id[0]:e.orig.entity_id:void 0)===e.entity?e.orig:void 0,l=o?.for?(o.for.hours??0)*60+(o.for.minutes??0):0,c=e.forMinutes===l&&o?.for?{for:o.for}:e.forMinutes>0?{for:{minutes:e.forMinutes}}:{},u=o&&Array.isArray(o.entity_id)&&o.entity_id[0]===e.entity?o.entity_id:e.entity;if(e.op==="to"){if(!e.value)return null;let p=o?.platform==="state"?o:void 0,h=p&&Array.isArray(p.to)&&p.to[0]===e.value?p.to:e.value;i={...p??{},platform:"state",entity_id:u,to:h,...c},"for"in c||delete i.for}else{let p=Number(e.value);if(e.value===""||Number.isNaN(p))return null;let h=o?.platform==="numeric_state"?o:void 0,f=e.op==="above"?"below":"above";i={platform:"numeric_state",entity_id:u,[e.op]:p,...h&&h[e.op]!==void 0&&h[f]!==void 0?{[f]:h[f]}:{},...c}}return{...s,kind:"event",trigger:i}}var Bn;function Xn(e){window.clearTimeout(Bn),Bn=window.setTimeout(async()=>{let t=e.trigDraft;if(!t)return;let n=Gn({...t,label:t.label||"Preview"},null);if(!n||n.kind==="event"){e.trigDraft={...t,preview:null};return}try{let s=await e.hass?.callWS({type:"wakeup/trigger/preview",trigger:n}),i;!s?.ok||!s.next?i=`No time: ${s?.error??"unknown"}`:i=`Reads ${ie(s.next,e.now,e.zone).replace(/^(Tonight|Today|Tomorrow)/,a=>a.toLowerCase())}.`,e.trigDraft===t&&(e.trigDraft={...t,preview:i})}catch(s){let i=s&&typeof s=="object"&&"message"in s?String(s.message):String(s);e.trigDraft===t&&(e.trigDraft={...t,preview:`No time: ${i}`})}},yi)}function D(e,t){e.trigDraft&&(e.trigDraft={...e.trigDraft,...t},Xn(e))}async function Vn(e,t=!1){let n=e.trigDraft;if(!n)return;let s=t?null:Gn(n,n.place||null);if(!t&&!s){e.toast("Give it a name, an entity and a value first");return}let i=n.newPlace?.trim();if(s&&n.newPlace!==null){if(!i){e.toast("Give the new place a name first");return}let o=await e.call("wakeup/places/add",{name:i});if(!o||typeof o.place!="string")return;s={...s,place:o.place},e.trigDraft={...n,place:o.place,newPlace:null}}let a;if(n.index===null&&s)a=await e.call("wakeup/triggers/add",{trigger:s});else{let o=S(e).map(l=>l.config);s&&n.index!==null?o[n.index]=s:n.index!==null&&o.splice(n.index,1),a=await e.call("wakeup/triggers/set",{triggers:o})}a&&(e.closeSheet(),e.toast(t?`Deleted ${n.label}`:n.index===null?`Added ${n.label}`:"Trigger saved"))}function Pi(e,t){let n=e.snapshot?.hub.places??[],s=i=>D(e,{place:i,newPlace:null});return r`<div class="chips" role="radiogroup" aria-label="Place">
      ${[{id:"",name:"No place"},...n].map(i=>{let a=t.newPlace===null&&t.place===i.id;return r`<button class="rep ${a?"on":""}" role="radio" aria-checked=${a?"true":"false"} @click=${()=>s(i.id)}>
          ${i.name}
        </button>`})}
      <button
        class="rep dash ${t.newPlace!==null?"on":""}"
        role="radio"
        aria-checked=${t.newPlace!==null?"true":"false"}
        data-action="new-place"
        @click=${()=>D(e,{newPlace:t.newPlace??""})}
      >
        ${g("plus")} New place
      </button>
    </div>
    ${t.newPlace!==null?r`<input class="in" aria-label="New place name" maxlength="40" placeholder="City C" .value=${t.newPlace}
          @input=${i=>D(e,{newPlace:i.target.value})} />`:d}`}function Ci(e,t){let n=t.label.trim()||"this name",s=t.newPlace!==null?t.newPlace.trim()||"the new place":X(e,t.place),i=t.index===null?void 0:S(e)[t.index],a=i?.used_by.length?` Chosen by ${C([...new Set(i.used_by.map(o=>o.name))])}.`:"";return s?`Alarms on ${n} use this one while their person is in ${s}.${a}`:`The same wherever a person is.${a}`}function Yn(e){let t=e.trigDraft;if(!t)return r``;let n=t.kind==="entity_time"&&t.entity?_i(e,t.entity):[],s=e.hass?.states?.[t.entity]?.attributes.unit_of_measurement,i=t.index===null?0:S(e)[t.index]?.used_by.length??0;return r`<div class="ebar sh">
      <button class="lnk" @click=${()=>e.closeSheet()}>Cancel</button>
      <h2>${t.index===null?"Add trigger":"Change trigger"}</h2>
      <button class="lnk strong" data-action="save-trigger" @click=${()=>{Vn(e)}}>${t.index===null?"Add":"Save"}</button>
    </div>
    <div class="form-sheet">
      <label class="lbl" for="wk-tname">Name</label>
      <input id="wk-tname" class="in" maxlength="40" placeholder="Fajr, Sunrise, Door opened" .value=${t.label}
        @input=${a=>D(e,{label:a.target.value})} />
      <span class="lbl">Kind</span>
      ${y([{value:"entity_time",label:"Time from an entity"},{value:"event",label:"When something happens"}],t.kind,a=>D(e,{kind:a,entity:"",attribute:"",preview:null}),"Kind")}
      <span class="lbl">Entity</span>
      <wk-entity-picker
        label="Entity"
        .source=${e.states}
        .filter=${t.kind==="entity_time"?Ai:null}
        .value=${t.entity}
        @picked=${a=>{let o=a.detail.value,l={entity:o,attribute:""};o.startsWith("sun.")&&t.kind==="entity_time"&&(l.attribute="next_rising"),t.label.trim()||(l.label=R(e.hass,o)),D(e,l)}}
      ></wk-entity-picker>
      ${t.kind==="entity_time"?r`<label class="lbl" for="wk-tattr">Use an attribute (optional)</label>
            <div class="selwrap">
              <select id="wk-tattr" @change=${a=>D(e,{attribute:a.target.value})}>
                <option value="" ?selected=${!t.attribute}>The state</option>
                ${[...new Set([...n,...t.attribute?[t.attribute]:[]])].map(a=>r`<option value=${a} ?selected=${a===t.attribute}>${a}</option>`)}
              </select>
              ${g("down")}
            </div>`:r`<span class="lbl">When it</span>
            ${y([{value:"to",label:"changes to"},{value:"above",label:"goes above"},{value:"below",label:"goes below"}],t.op,a=>D(e,{op:a,value:a==="to"?"on":""}),"When it")}
            <input class="in" aria-label="Value" inputmode=${t.op==="to"?"text":"decimal"}
              placeholder=${t.op==="to"?"on":typeof s=="string"?`a number in ${s}`:"a number"}
              .value=${t.value} @input=${a=>D(e,{value:a.target.value.trim()})} />
            <span class="lbl">For at least</span>
            ${A(t.forMinutes,"For at least, minutes",0,240,1,a=>D(e,{forMinutes:a}),"min")}
            <div class="s">Its time is not known ahead: alarms on it ring after it happens, inside their own time window.</div>`}
      <span class="lbl">Place</span>
      ${Pi(e,t)}
      <div class="s now">${t.preview?`${t.preview} `:""}${Ci(e,t)}</div>
      ${t.index!==null?r`<button class="danger" ?disabled=${i>0} @click=${()=>{Vn(e,!0)}}>${g("trash")} Delete trigger</button>
            ${i?r`<div class="hint c">Used by ${ae(i,"alarm")}: change those alarms first.</div>`:d}`:d}
    </div>`}var Ri=new Set(["light","cover","climate","button","input_button","script","scene","switch","fan","input_boolean","media_player","humidifier","siren","valve","water_heater","vacuum"]),Mi=e=>Ri.has(e.split(".")[0]),zi={minutes:null,start_pct:1,end_pct:100,start_kelvin:2200,end_kelvin:5e3};function Qn(e,t){let n=e.admin;return r`
    ${w(`${$(t.name)} actions`,n?r`<button class="lnk" data-action="add-action" @click=${()=>Zn(e,null)}>+ Add action</button>`:d)}
    <div class="card">
      ${t.actions.map((s,i)=>{let a=`action_on:${s.config.id}`,o=e.val(a,s.on),l=s.last&&s.last.result!=="ok"&&!s.last.result.startsWith("skipped")?s.last.result:null;return r`<div class="row dev ${o?"":"off"}">
          <button class="rowbtn devbtn" data-actionrow=${s.config.id} ?disabled=${!n} @click=${()=>Zn(e,i)}>
            <span class="dk">${g(xe(s.config))}</span>
            <span class="rl">
              <span class="pn">${s.config.name}</span>
              <span class="s">${s.summary}</span>
              <span class="s2">${Di(s.used_by)}</span>
              ${l?r`<span class="s2 warn">Last run: ${l}</span>`:d}
            </span>
          </button>
          ${E(o,`${s.config.name} on for every alarm`,c=>{e.setSettings({action_on:{[s.config.id]:c}},a,c)})}
        </div>`})}
      ${t.actions.length?d:r`<div class="row s">No actions yet. An action turns on a light (with a sunrise fade), opens covers slowly, starts the heating or runs a script, before or after an alarm.</div>`}
    </div>
    <div class="hint">Each alarm picks its own actions and sets their times. The switch turns an action off for every alarm.</div>
  `}function Di(e){return e.length?`In ${e.map(t=>`${t.name} (${He(t.offset)})`).join(", ")}`:"Not in an alarm yet"}function Zn(e,t){if(!e.admin)return;let n=e.person,s=t===null?void 0:n?.actions[t],i=s?structuredClone(s.config):{name:"",kind:"on",entities:[],areas:[]};e.actDraft={index:t,config:i},e.sheet="action"}function P(e,t){let n=e.actDraft;n&&(e.actDraft={...n,config:{...n.config,...t}})}function Wi(e,t,n){let s={brightness_pct:void 0,color_temp_kelvin:void 0,transition:void 0,fade:void 0,hvac_mode:void 0,temperature:void 0,position:void 0,ramp_minutes:void 0};if(e==="light")return{...s,kind:e,brightness_pct:100};if(e==="cover")return{...s,kind:e,position:100,ramp_minutes:0};if(e==="climate"){let i=n.hass?.states?.[t]?.attributes.hvac_modes,a=Array.isArray(i)?String(i.find(o=>o!=="off")??i[0]??"heat"):"heat";return{...s,kind:e,hvac_mode:a,temperature:null}}return{...s,kind:e}}function Ni(e,t){let n=t.config,s=n.entities[0]??"",i=(a,o,l)=>r`<button class="rep ${o?"on":""}" role="radio" aria-checked=${o?"true":"false"} @click=${l}>${a}</button>`;switch(Ue(s||"switch.x")){case"light":return r`<div class="chips" role="radiogroup" aria-label="Do">
          ${i("On",!n.fade,()=>P(e,{fade:null,brightness_pct:n.brightness_pct??100}))}
          ${i("Fade like a sunrise",!!n.fade,()=>P(e,{fade:{...zi}}))}
        </div>
        ${n.fade?r`<div class="s">From ${n.fade.start_pct} % to ${n.fade.end_pct} %, warm to cool white, over the minutes before the alarm (15 min when it runs at or after the alarm).</div>`:r`<div class="f row0 tight"><span class="pn">Brightness</span>
              ${A(n.brightness_pct??100,"Brightness",1,100,5,a=>P(e,{brightness_pct:a}),"%")}</div>`}`;case"cover":{let a=n.position??100,o=a===100?"open":a===0?"close":"set";return r`<div class="chips" role="radiogroup" aria-label="Do">
          ${i("Open",o==="open",()=>P(e,{position:100}))}
          ${i("Close",o==="close",()=>P(e,{position:0}))}
          ${i("Set position",o==="set",()=>P(e,{position:50}))}
        </div>
        ${o==="set"?r`<div class="f row0 tight"><span class="pn">Position</span>
              ${A(a,"Position",5,95,5,l=>P(e,{position:l}),"%")}</div>`:d}
        <div class="f row0 tight"><span class="pn">Slowly over</span>
          ${A(n.ramp_minutes??0,"Slowly over, minutes",0,120,1,l=>P(e,{ramp_minutes:l}),"min")}</div>
        <div class="s">0 min: at once.</div>`}case"climate":{let a=e.hass?.states?.[s]?.attributes.hvac_modes,o=Array.isArray(a)?a.map(String):["heat","cool","auto","off"];return r`<div class="chips" role="radiogroup" aria-label="Do">
          ${o.map(l=>i(l,n.hvac_mode===l,()=>P(e,{hvac_mode:l})))}
        </div>
        <label class="f row0 tight"><span class="pn">Temperature (optional)</span>
          <input class="in short num" inputmode="decimal" .value=${n.temperature===null||n.temperature===void 0?"":String(n.temperature)}
            @change=${l=>{let c=l.target.value.trim();P(e,{temperature:c===""||Number.isNaN(Number(c))?null:Number(c)})}} /></label>`}case"press":return r`<div class="chips">${i("Press",!0,()=>{})}</div>`;case"script":case"scene":return r`<div class="chips">${i("Run",!0,()=>{})}</div>`;default:return r`<div class="chips" role="radiogroup" aria-label="Do">
        ${i("Turn on",n.kind==="on",()=>P(e,{kind:"on"}))}
        ${i("Turn off",n.kind==="off",()=>P(e,{kind:"off"}))}
      </div>`}}async function Jn(e,t=!1){let n=e.actDraft,s=e.person;if(!n||!s)return;let i=n.config;if(!t&&(!i.name.trim()||!i.entities.length)){e.toast("Give it a name and an entity first");return}let a=s.actions.map(l=>l.config),o=JSON.parse(JSON.stringify({...i,name:i.name.trim()}));n.index===null?a.push(o):t?a.splice(n.index,1):a[n.index]=o,await e.call("wakeup/actions/set",{person:s.id,actions:a})&&(e.closeSheet(),e.toast(t?`Deleted ${i.name}`:n.index===null?`Added ${i.name}`:"Action saved"))}async function Ii(e){let t=e.actDraft,n=e.person;if(!t?.config.id||!n)return;let s=await e.call("wakeup/action/test",{person:n.id,action:t.config.id});s&&e.toast(`Test: ${typeof s.result=="string"?s.result:"sent"}`)}function es(e){let t=e.actDraft,n=e.person;if(!t||!n)return r``;let s=t.config,i=s.entities[0]??"",a=t.index===null?0:n.actions[t.index]?.used_by.length??0;return r`<div class="ebar sh">
      <button class="lnk" @click=${()=>e.closeSheet()}>Cancel</button>
      <h2>${t.index===null?"Add action":"Change action"}</h2>
      <button class="lnk strong" data-action="save-action" @click=${()=>{Jn(e)}}>${t.index===null?"Add":"Save"}</button>
    </div>
    <div class="form-sheet">
      <label class="lbl" for="wk-aname">Name</label>
      <input id="wk-aname" class="in" maxlength="40" placeholder="Bedside lamp, Open shades" .value=${s.name}
        @input=${o=>P(e,{name:o.target.value})} />
      <span class="lbl">Entity</span>
      <wk-entity-picker
        label="Entity"
        .source=${e.states}
        .filter=${Mi}
        .value=${i}
        @picked=${o=>{let l=o.detail.value,c=Ue(l),u=Ue(i||"x.x")===c&&i;P(e,{entities:[l],areas:c==="light"?s.areas:[],...u?{}:Wi(c,l,e),...s.name.trim()?{}:{name:R(e.hass,l)}})}}
      ></wk-entity-picker>
      ${s.entities.length>1||s.areas.length?r`<div class="s">Also: ${[...s.entities.slice(1).map(o=>R(e.hass,o)),...s.areas.map(o=>e.hass?.areas?.[o]?.name??o)].join(", ")}</div>`:d}
      ${i?r`<span class="lbl">Do</span>${Ni(e,t)}`:d}
      <div class="s">Each alarm that picks it sets its time (before or after the alarm) and when it runs.</div>
      ${t.index!==null?r`<div class="exp-btns">
              <button class="btn" data-action="test-action" @click=${()=>{Ii(e)}}>Test now</button>
            </div>
            <button class="danger" @click=${()=>{Jn(e,!0)}}>${g("trash")} Delete action</button>
            ${a?r`<div class="hint c">Deleting it removes it from ${a} alarm${a===1?"":"s"}.</div>`:d}`:d}
    </div>`}function ts(e){let t=e.person,n=e.draft;if(!t||!n)return r``;let s=new Set(n.actions.map(a=>a.action)),i=t.actions.filter(a=>!s.has(a.config.id));return r`<div class="card flat picklist">
      ${i.map(a=>r`<button
            class="row rowbtn"
            @click=${()=>{e.draft&&(e.draft={...e.draft,actions:[...e.draft.actions,{action:a.config.id,offset:0,when:null,conditions:null}]}),e.closeSheet()}}
          >
            <span class="dk">${g(xe(a.config))}</span>
            <span class="rl"><span class="pn">${a.config.name}</span><span class="s">${a.summary}</span></span>
            ${g("plus")}
          </button>`)}
      ${i.length?d:r`<div class="row s">Every action is in this alarm already.</div>`}
    </div>
    ${e.admin?r`<div class="hint">New actions are made in the Actions tab.</div>`:d}`}var Li=[...Array.from({length:12},(e,t)=>String((t+1)*5)).map(e=>({value:e,label:`${e} min`})),{value:"indefinite",label:"Indefinite"}];function Be(e,t,n){return e.val(n,t.defaults[n])}function yt(e,t,n,s,i=""){let a=Be(e,t,n);return r`<div class="f row0">
    <span class="rl"><span class="pn">${s}</span>${i?r`<span class="s">${i}</span>`:d}</span>
    ${E(a,s,o=>{e.setSettings({[n]:o},n,o)})}
  </div>`}function ns(e,t,n,s,i,a,o){let l=Be(e,t,n);return r`<div class="f row0">
    <span class="pn">${s}</span>
    ${A(l,s,i,a,1,c=>{e.setSettings({[n]:c},n,c)},o)}
  </div>`}function Ui(e){if(e.asleep===null)return"unknown";let t=e.asleep?"asleep":"not asleep";return e.asleep_assumed?`${t} (assumed: no condition could be read)`:t}function ss(e,t){let n=e.snapshot?.hub.places??[],s=e.val("place",t.defaults.place)??"",i=s?cn(e,t,s):[],a=e.ui.removePerson===!0,o=_e(t),l=e.appearance,c=`${ze.find(u=>u.accent===l.accent)?.label??l.accent.toUpperCase()} \xB7 ${l.mode[0].toUpperCase()}${l.mode.slice(1)}`;return r`
    ${w("Place")}
    <div class="card form">
      <div class="f">
        ${M(s,[{value:"",label:n.length?"No place: alarms use their own trigger":"No places yet"},...n.map(u=>({value:u.id,label:u.name}))],u=>{e.setSettings({place:u||null},"place",u||null)},"Place",!n.length)}
        <div class="s">Alarms on a trigger with a place follow this. An automation can set it too (the Place select of ${t.name}).</div>
        ${i.length?r`<div class="s warn">
              ${g("info")} In ${X(e,s)}, ${C(i.map(u=>u.config.name||"Alarm"))}
              ${i.length===1?"is":"are"} off: no trigger with ${i.length===1?"its":"their"} name there. Add it in Triggers.
            </div>`:d}
      </div>
    </div>
    ${w("Asleep when (default)")}
    <div class="card pad">
      ${Fe(e,t,oe(t,null),"person",u=>{mt(e,t,u)})}
      ${o?.error?r`<div class="s warn">${o.error}</div>`:d}
      <div class="s now">Right now: <b class="acc">${Ui(t)}</b>${o?.config.conditions.length?r` (${o.text})`:d}</div>
    </div>
    ${w("Defaults for alarms")}
    <div class="card form">
      <div class="f row0">
        <span class="pn">Ring for</span>
        ${M(Be(e,t,"ring_duration"),Li,u=>{e.setSettings({ring_duration:u},"ring_duration",u)},"Ring for")}
      </div>
      ${yt(e,t,"snooze_on","Snooze")}
      ${Be(e,t,"snooze_on")?r`${ns(e,t,"snooze_minutes","Snooze length",1,30,"min")}
          ${ns(e,t,"snooze_limit","Snooze times",0,10,"")}`:d}
      ${yt(e,t,"ring_when_unknown","Ring when asleep is unknown","When no condition can be read")}
      ${yt(e,t,"alarms_on",`All of ${$(t.name)} alarms`)}
    </div>
    <div class="hint">Each alarm can use these or its own.</div>
    <div class="actions">
      <button class="btn" data-action="test-ring" @click=${()=>{e.testRing()}}>${g("bell")} Test ring</button>
    </div>
    <div class="card">
      <button class="row rowbtn" data-action="look" @click=${()=>e.sheet="look"}>
        <span class="rl"><span class="pn">Look of the view</span></span>
        <span class="s acc">${c}</span>${g("chev")}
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
        </div>`:d}
  `}function is(e){let t=e.snapshot;if(!t)return r``;let n=e.admin,s=e.ui.scope??(t.appearance.me||!n?"me":"home"),i=e.pending.appearance??(s==="me"?t.appearance.me??t.appearance.home:t.appearance.home),a=(c,u)=>{let p={accent:c,mode:u};(s==="me"||!t.appearance.me)&&(e.pending={...e.pending,appearance:p}),e.call("wakeup/appearance/set",{scope:s,accent:c,mode:u})},o=ve.test(i.accent)&&!ze.some(c=>c.accent===i.accent),l=ve.test(i.accent)?i.accent:Kt;return r`<div class="card flat form">
      <div class="f">
        <span class="lbl">Colour</span>
        <div class="sws" role="radiogroup" aria-label="Colour">
          ${ze.map(c=>r`<button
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
            @change=${c=>{let u=c.target.value.trim(),p=u.startsWith("#")?u:`#${u}`;ve.test(p)?a(p.toLowerCase(),i.mode):e.toast("Use a colour like #03A9F4")}}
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
        ${y([{value:"home",label:"Everyone (home default)",disabled:!n},{value:"me",label:"Only me"}],s,c=>e.setUi("scope",c),"Use it for")}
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
        ${y([{value:"auto",label:"Auto"},{value:"light",label:"Light"},{value:"dark",label:"Dark"}],i.mode,c=>a(i.accent,c),"Mode")}
        <div class="s">Auto follows the device, like Home Assistant: light by day, dark when the phone or screen is dark.</div>
      </div>
    </div>
    ${w("Preview")}
    <div class="card">
      <div class="row al">
        <span class="rl"><span class="t num sm">06:00</span><span class="s">Work · Sun to Thu</span></span>
        ${E(!0,"Preview switch",()=>{})}
      </div>
    </div>`}function as(e){let t=e.person,n=(e.targets?.people??[]).filter(i=>!i.added),s=e.ui.addPerson===!0;return r`
    <div class="plist" role="listbox" aria-label="People">
      ${e.people.map(i=>{let a=i.id===t?.id,o=i.next?`Next: ${i.next.name} ${_(i.next.time,e.zone)}`:"Next: No alarm set";return r`<button
          class="prow2 ${a?"sel":""}"
          role="option"
          aria-selected=${a?"true":"false"}
          @click=${()=>e.pick(i.id)}
        >
          ${ne(i.name,i.picture,!0)}
          <span class="rl"><span class="pn">${i.name}</span><span class="s">${o}</span></span>
          ${a?r`<span class="dot" aria-hidden="true"></span>`:d}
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
                </div>`:r`<div class="hint">Every person of Home Assistant has alarms already.</div>`:d}`:d}
    <div class="hint">Opened from a ringing phone or the bedside screen, the view picks the person who rings.</div>
  `}function os(e){let t=e.person;if(!t)return r``;let n=[...t.trash].reverse();return r`<div class="card flat">
      ${n.map(s=>{let i=s.config,a=i.when,o=a?.kind==="trigger"?$e(a.offset,b(e,a.trigger)?.name??"a trigger"):s.time,l=Ie({repeat:s.repeat,days:Le(i.days??[])},e.now,e.zone);return r`<div class="row">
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
    ${n.length?d:r`<div class="hint">No deleted alarms.</div>`}`}var Y=[{tab:"alarms",label:"Alarms"},{tab:"devices",label:"Devices"},{tab:"triggers",label:"Triggers"},{tab:"actions",label:"Actions"},{tab:"settings",label:"Settings"}],Hi=8e3,Oi=5e3,Fi=3e4,ji=600,Bi=560,Vi=380,Z=class extends z{constructor(){super(...arguments);this.narrow=!1;this.isPanel=!1;this.config=null;this.snapshot=null;this.error=null;this.tab="alarms";this.chosen=null;this.sheet=null;this.draft=null;this.snack=null;this.layout="phone";this.now=Date.now();this.pending={};this.targets=null;this.sounds=null;this.ui={};this.condDraft=null;this.trigDraft=null;this.actDraft=null;this.placeDraft=null;this.onReady=()=>{this.unsubscribe||this.subscribe()};this.onWindowResize=()=>this.measure();this.onVisibility=()=>this.schedule();this.onLocation=()=>this.requestUpdate();this.audio=null;this.states=()=>this.hass}connectedCallback(){super.connectedCallback(),this.resize=new ResizeObserver(()=>this.measure()),this.resize.observe(this),window.addEventListener("resize",this.onWindowResize),window.addEventListener("location-changed",this.onLocation),window.addEventListener("popstate",this.onLocation),document.addEventListener("visibilitychange",this.onVisibility),this.subscribe(),this.schedule()}tabFromUrl(){let n=new URLSearchParams(window.location.search).get("tab");n&&(n==="sounds"||Y.some(s=>s.tab===n))&&this.openTab(n)}disconnectedCallback(){super.disconnectedCallback(),this.resize?.disconnect(),window.removeEventListener("resize",this.onWindowResize),window.removeEventListener("location-changed",this.onLocation),window.removeEventListener("popstate",this.onLocation),document.removeEventListener("visibilitychange",this.onVisibility),window.clearTimeout(this.timer),window.clearTimeout(this.snackTimer),this.unsubscribeAll(),this.stopAudio()}willUpdate(n){n.has("hass")&&this.hass&&this.hass.connection!==this.connection&&this.subscribe(),this.applyLook()}measure(){let n=this.getBoundingClientRect().width||window.innerWidth,s=window.innerHeight,i=n<ji?"phone":s<Bi?"bedside":"wide";i!==this.layout&&(this.layout=i),this.setAttribute("layout",i),this.toggleAttribute("tight",n<Vi)}schedule(){if(window.clearTimeout(this.timer),!this.isConnected||document.visibilityState==="hidden")return;this.now=Date.now();let n=6e4-this.now%6e4+50;this.timer=window.setTimeout(()=>this.schedule(),Math.min(Fi,n))}subscribe(){if(!this.hass||!this.isConnected)return;let n=this.hass.connection;if(n===this.connection&&this.unsubscribe)return;this.unsubscribeAll(),this.connection=n,n.addEventListener("ready",this.onReady);let s=n.subscribeMessage(i=>this.onSnapshot(i),{type:"wakeup/subscribe"},{resubscribe:!0});this.unsubscribe=s,s.catch(i=>{this.unsubscribe===s&&(this.unsubscribe=void 0),this.error=`Wake-up is not available: ${re(i)}`})}unsubscribeAll(){let n=this.unsubscribe;this.unsubscribe=void 0,this.connection?.removeEventListener("ready",this.onReady),this.connection=void 0,n?.then(s=>s()).catch(()=>{})}onSnapshot(n){if(this.error=null,!n.loaded&&this.snapshot)return;let s=!this.snapshot;this.snapshot=n,this.pending={},s&&this.tabFromUrl()}async call(n,s){if(!this.hass)return null;try{return await this.hass.callWS({type:n,...s})??{}}catch(i){return this.pending={},this.toast(re(i)),null}}async setSettings(n,s,i){let a=this.person;a&&(s&&(this.pending={...this.pending,[s]:i}),await this.call("wakeup/person/update",{person:a.id,changes:n}))}val(n,s){return n in this.pending?this.pending[n]:s}setUi(n,s){this.ui={...this.ui,[n]:s}}async loadTargets(n=!1){if(!this.snapshot?.admin)return null;if(this.targets&&!n)return this.targets;let s=await this.call("wakeup/targets",{});return s&&(this.targets=s),this.targets}async loadSounds(){let n=await this.call("wakeup/sounds/list",{});n&&(this.sounds=n)}toast(n,s,i=Oi){window.clearTimeout(this.snackTimer),this.snack={text:n,action:s},this.snackTimer=window.setTimeout(()=>this.snack=null,i)}undo(n,s){this.toast(n,{label:"Undo",run:s},Hi)}play(n,s){if(this.ui.playing===n){this.stopAudio();return}this.stopAudio();let i=new Audio(s);i.addEventListener("ended",()=>this.stopAudio()),i.play().catch(a=>{this.stopAudio(),this.toast(`Cannot play ${n}: ${re(a)}`)}),this.audio=i,this.setUi("playing",n)}stopAudio(){this.audio&&(this.audio.pause(),this.audio=null),this.ui.playing&&this.setUi("playing",null)}get people(){return this.snapshot?.people??[]}get person(){let n=this.people;if(!n.length)return;let s=new URLSearchParams(window.location.search).get("person");for(let i of[this.chosen,s,this.config?.person??null,this.snapshot?.me.person??null]){let a=i?n.find(o=>o.id===i):void 0;if(a)return a}return n[0]}get ringing(){let n=a=>!!a&&a.state!=="idle"&&!!a.ring;if(!this.isPanel&&!this.config?.person)return this.people.find(a=>n(a)&&a.state==="ringing")??this.people.find(a=>n(a));let i=this.person;return n(i)?i:void 0}get zone(){return this.snapshot?.hub.time_zone??Intl.DateTimeFormat().resolvedOptions().timeZone}get admin(){return!!this.snapshot?.admin}get appearance(){let n=this.snapshot?.appearance;return n?.me??n?.home??{accent:"theme",mode:"auto"}}applyLook(){let n=this.pending.appearance??this.appearance,s=n.mode==="auto"?!!this.hass?.themes?.darkMode:n.mode==="dark";this.setAttribute("scheme",s?"dark":"light"),this.toggleAttribute("fixed",n.mode!=="auto");let i=Vt(n);for(let a of["--wk-chosen-accent","--wk-chosen-accent-text","--wk-chosen-snooze-text"])this.style.removeProperty(a);for(let a of i.split(";")){let[o,...l]=a.split(":");o.trim()&&l.length&&this.style.setProperty(o.trim(),l.join(":").trim())}}pick(n){this.chosen=n,this.closeSheet(),this.draft=null,this.ui={}}openTab(n){let s=n==="sounds";this.tab=s?"devices":n,this.ui={},this.tab==="devices"&&(this.loadSounds(),this.admin&&this.loadTargets()),s&&this.updateComplete.then(()=>this.renderRoot.querySelector("#wk-sounds")?.scrollIntoView({block:"start"}))}openEditor(n){let s=this.person;if(!s)return;let i=In(this,s,n);i&&(this.draft=i),this.admin&&this.loadTargets()}closeSheet(){this.sheet=null,this.condDraft=null,this.trigDraft=null,this.actDraft=null,this.placeDraft=null,this.ui={...this.ui,addKind:null}}async testRing(n){let s=this.person;if(!s)return;let i={person:s.id};n&&(i.device=n),await this.call("wakeup/ring/test",i)&&this.toast("Test ring sent")}render(){let n=this.snapshot,s=this.config?.mode==="ringing";if(!n)return s&&!this.error?d:r`<div class="app"><div class="empty">${this.error??"Loading Wake-up\u2026"}</div></div>`;let i=this.ringing;if(i)return r`${Hn(this,i)}${this.renderSnack()}`;if(s)return d;let a=this.person;return a?this.draft?r`${Ln(this,a,this.draft)}${this.renderSheet()}${this.renderSnack()}`:this.layout==="bedside"?r`${fn(this,a)}${this.renderSheet()}${this.renderSnack()}`:r`<div class="app">
        ${this.renderAppBar()} ${this.renderTabs()}
        <main class="content" role="tabpanel" aria-label=${Y.find(o=>o.tab===this.tab)?.label??""}>
          ${this.renderTab(a)}
        </main>
      </div>
      ${this.renderSheet()} ${this.renderSnack()}`:r`<div class="app">
          ${this.renderAppBar()}
          <div class="empty">
            No person has alarms yet.
            ${this.admin?r`<button class="btn" @click=${()=>this.openPicker()}>${g("plus")} Add a person</button>`:r`<span>An admin can add people.</span>`}
          </div>
        </div>
        ${this.renderSheet()} ${this.renderSnack()}`}renderTab(n){switch(this.tab){case"triggers":return Kn(this,n);case"actions":return Qn(this,n);case"devices":return Dn(this,n);case"settings":return ss(this,n);default:return pn(this,n)}}openPicker(){this.sheet="picker",this.admin&&this.loadTargets(!0)}renderAppBar(){let n=this.person;return r`<header class="appbar">
      ${this.isPanel&&this.narrow?r`<ha-menu-button .hass=${this.hass} .narrow=${this.narrow}></ha-menu-button>`:d}
      <h1 class="appttl">Wake-up</h1>
      ${n||this.admin?r`<button
            class="chip-sel"
            data-action="picker"
            aria-haspopup="dialog"
            aria-label="Whose alarms: ${n?.name??"nobody"}"
            @click=${()=>this.openPicker()}
          >
            ${n?ne(n.name,n.picture):d}
            <span>${n?.name??"People"}</span>${g("down")}
          </button>`:d}
    </header>`}renderTabs(){return r`<nav class="tabs" role="tablist" aria-label="Wake-up" @keydown=${s=>{let i=Y.findIndex(o=>o.tab===this.tab),a=s.key==="ArrowRight"?1:s.key==="ArrowLeft"?-1:0;a&&(s.preventDefault(),this.openTab(Y[(i+a+Y.length)%Y.length].tab),this.updateComplete.then(()=>this.renderRoot.querySelector(".tab[aria-selected='true']")?.focus({preventScroll:!0})))}}>
      ${Y.map(s=>r`<button
            role="tab"
            class="tab ${s.tab===this.tab?"act":""}"
            data-tab=${s.tab}
            aria-selected=${s.tab===this.tab?"true":"false"}
            tabindex=${s.tab===this.tab?0:-1}
            @click=${()=>this.openTab(s.tab)}
          >
            ${s.label}
          </button>`)}
    </nav>`}renderSheet(){let n=this.sheet;if(!n)return d;let s=()=>this.closeSheet(),i={picker:()=>({title:"Whose alarms?",body:as(this)}),restore:()=>({title:"Restore an alarm",body:os(this)}),"add-device":()=>({title:"Add a device",body:Wn(this)}),condition:()=>({title:this.condDraft?.index===null?"Add condition":"Change condition",body:xn(this),form:!0}),trigger:()=>({title:this.trigDraft?.index===null?"Add trigger":"Change trigger",body:Yn(this),form:!0}),action:()=>({title:this.actDraft?.index===null?"Add action":"Change action",body:es(this),form:!0}),"pick-action":()=>({title:"Add an action to this alarm",body:ts(this)}),"sounds-help":()=>({title:"About sounds",body:En(this)}),place:()=>({title:"Place",body:qn(this),form:!0}),look:()=>({title:"Look of the view",body:is(this)})},{title:a,body:o,form:l}=i[n]();return r`<div class="scrim" @click=${s}></div>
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
          </button>`:d}
    </div>`:d}updated(n){n.has("sheet")&&this.sheet&&this.renderRoot.querySelector(".sheet")?.focus({preventScroll:!0})}setConfig(n){if(!n||typeof n!="object")throw new Error("Invalid configuration");if(n.mode&&n.mode!=="full"&&n.mode!=="ringing")throw new Error('mode must be "full" or "ringing"');this.config={...n}}getCardSize(){return this.config?.mode==="ringing"?1:10}getGridOptions(){return{columns:"full",rows:"auto",min_columns:6}}static getStubConfig(){return{type:"custom:wakeup-card"}}};Z.styles=[Bt,jt],Z.properties={hass:{attribute:!1,hasChanged:(n,s)=>!s||n?.connection!==s.connection||n?.themes?.darkMode!==s.themes?.darkMode||n?.user?.id!==s.user?.id},narrow:{type:Boolean},panel:{attribute:!1},snapshot:{state:!0},error:{state:!0},tab:{state:!0},chosen:{state:!0},sheet:{state:!0},draft:{state:!0},snack:{state:!0},layout:{state:!0},now:{state:!0},pending:{state:!0},targets:{state:!0},sounds:{state:!0},ui:{state:!0},condDraft:{state:!0},trigDraft:{state:!0},actDraft:{state:!0},placeDraft:{state:!0},config:{state:!0}};function re(e){if(e&&typeof e=="object"){let t=e;if(typeof t.message=="string"&&t.message)return t.message;if(typeof t.code=="string")return t.code}return String(e)}var xt=class extends Z{},At=class extends Z{constructor(){super(...arguments);this.isPanel=!0}connectedCallback(){this.setAttribute("panel",""),super.connectedCallback()}};customElements.get("wakeup-card")||customElements.define("wakeup-card",xt);customElements.get("wakeup-panel")||customElements.define("wakeup-panel",At);window.customCards=window.customCards??[];window.customCards.some(e=>e.type==="wakeup-card")||window.customCards.push({type:"wakeup-card",name:"Wake-up",description:"Wake-up alarms: clock and prayer alarms, devices, sounds and wake lights per person.",preview:!1,documentationURL:"https://github.com/The-HBA/ha-wakeup"});export{xt as WakeupCard,At as WakeupPanel};
