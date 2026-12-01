var re=globalThis,oe=re.ShadowRoot&&(re.ShadyCSS===void 0||re.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,ke=Symbol(),Ke=new WeakMap,K=class{constructor(t,e,n){if(this._$cssResult$=!0,n!==ke)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=t,this.t=e}get styleSheet(){let t=this.o,e=this.t;if(oe&&t===void 0){let n=e!==void 0&&e.length===1;n&&(t=Ke.get(e)),t===void 0&&((this.o=t=new CSSStyleSheet).replaceSync(this.cssText),n&&Ke.set(e,t))}return t}toString(){return this.cssText}},T=s=>new K(typeof s=="string"?s:s+"",void 0,ke),V=(s,...t)=>{let e=s.length===1?s[0]:t.reduce((n,a,i)=>n+(r=>{if(r._$cssResult$===!0)return r.cssText;if(typeof r=="number")return r;throw Error("Value passed to 'css' function must be a 'css' function result: "+r+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(a)+s[i+1],s[0]);return new K(e,s,ke)},Ve=(s,t)=>{if(oe)s.adoptedStyleSheets=t.map(e=>e instanceof CSSStyleSheet?e:e.styleSheet);else for(let e of t){let n=document.createElement("style"),a=re.litNonce;a!==void 0&&n.setAttribute("nonce",a),n.textContent=e.cssText,s.appendChild(n)}},be=oe?s=>s:s=>s instanceof CSSStyleSheet?(t=>{let e="";for(let n of t.cssRules)e+=n.cssText;return T(e)})(s):s;var{is:Ot,defineProperty:jt,getOwnPropertyDescriptor:It,getOwnPropertyNames:Ft,getOwnPropertySymbols:Bt,getPrototypeOf:Kt}=Object,le=globalThis,Ge=le.trustedTypes,Vt=Ge?Ge.emptyScript:"",Gt=le.reactiveElementPolyfillSupport,G=(s,t)=>s,$e={toAttribute(s,t){switch(t){case Boolean:s=s?Vt:null;break;case Object:case Array:s=s==null?s:JSON.stringify(s)}return s},fromAttribute(s,t){let e=s;switch(t){case Boolean:e=s!==null;break;case Number:e=s===null?null:Number(s);break;case Object:case Array:try{e=JSON.parse(s)}catch{e=null}}return e}},Ye=(s,t)=>!Ot(s,t),qe={attribute:!0,type:String,converter:$e,reflect:!1,useDefault:!1,hasChanged:Ye};Symbol.metadata??=Symbol("metadata"),le.litPropertyMetadata??=new WeakMap;var A=class extends HTMLElement{static addInitializer(t){this._$Ei(),(this.l??=[]).push(t)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(t,e=qe){if(e.state&&(e.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(t)&&((e=Object.create(e)).wrapped=!0),this.elementProperties.set(t,e),!e.noAccessor){let n=Symbol(),a=this.getPropertyDescriptor(t,n,e);a!==void 0&&jt(this.prototype,t,a)}}static getPropertyDescriptor(t,e,n){let{get:a,set:i}=It(this.prototype,t)??{get(){return this[e]},set(r){this[e]=r}};return{get:a,set(r){let p=a?.call(this);i?.call(this,r),this.requestUpdate(t,p,n)},configurable:!0,enumerable:!0}}static getPropertyOptions(t){return this.elementProperties.get(t)??qe}static _$Ei(){if(this.hasOwnProperty(G("elementProperties")))return;let t=Kt(this);t.finalize(),t.l!==void 0&&(this.l=[...t.l]),this.elementProperties=new Map(t.elementProperties)}static finalize(){if(this.hasOwnProperty(G("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(G("properties"))){let e=this.properties,n=[...Ft(e),...Bt(e)];for(let a of n)this.createProperty(a,e[a])}let t=this[Symbol.metadata];if(t!==null){let e=litPropertyMetadata.get(t);if(e!==void 0)for(let[n,a]of e)this.elementProperties.set(n,a)}this._$Eh=new Map;for(let[e,n]of this.elementProperties){let a=this._$Eu(e,n);a!==void 0&&this._$Eh.set(a,e)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(t){let e=[];if(Array.isArray(t)){let n=new Set(t.flat(1/0).reverse());for(let a of n)e.unshift(be(a))}else t!==void 0&&e.push(be(t));return e}static _$Eu(t,e){let n=e.attribute;return n===!1?void 0:typeof n=="string"?n:typeof t=="string"?t.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(t=>this.enableUpdating=t),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(t=>t(this))}addController(t){(this._$EO??=new Set).add(t),this.renderRoot!==void 0&&this.isConnected&&t.hostConnected?.()}removeController(t){this._$EO?.delete(t)}_$E_(){let t=new Map,e=this.constructor.elementProperties;for(let n of e.keys())this.hasOwnProperty(n)&&(t.set(n,this[n]),delete this[n]);t.size>0&&(this._$Ep=t)}createRenderRoot(){let t=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return Ve(t,this.constructor.elementStyles),t}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(t=>t.hostConnected?.())}enableUpdating(t){}disconnectedCallback(){this._$EO?.forEach(t=>t.hostDisconnected?.())}attributeChangedCallback(t,e,n){this._$AK(t,n)}_$ET(t,e){let n=this.constructor.elementProperties.get(t),a=this.constructor._$Eu(t,n);if(a!==void 0&&n.reflect===!0){let i=(n.converter?.toAttribute!==void 0?n.converter:$e).toAttribute(e,n.type);this._$Em=t,i==null?this.removeAttribute(a):this.setAttribute(a,i),this._$Em=null}}_$AK(t,e){let n=this.constructor,a=n._$Eh.get(t);if(a!==void 0&&this._$Em!==a){let i=n.getPropertyOptions(a),r=typeof i.converter=="function"?{fromAttribute:i.converter}:i.converter?.fromAttribute!==void 0?i.converter:$e;this._$Em=a;let p=r.fromAttribute(e,i.type);this[a]=p??this._$Ej?.get(a)??p,this._$Em=null}}requestUpdate(t,e,n,a=!1,i){if(t!==void 0){let r=this.constructor;if(a===!1&&(i=this[t]),n??=r.getPropertyOptions(t),!((n.hasChanged??Ye)(i,e)||n.useDefault&&n.reflect&&i===this._$Ej?.get(t)&&!this.hasAttribute(r._$Eu(t,n))))return;this.C(t,e,n)}this.isUpdatePending===!1&&(this._$ES=this._$EP())}C(t,e,{useDefault:n,reflect:a,wrapped:i},r){n&&!(this._$Ej??=new Map).has(t)&&(this._$Ej.set(t,r??e??this[t]),i!==!0||r!==void 0)||(this._$AL.has(t)||(this.hasUpdated||n||(e=void 0),this._$AL.set(t,e)),a===!0&&this._$Em!==t&&(this._$Eq??=new Set).add(t))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(e){Promise.reject(e)}let t=this.scheduleUpdate();return t!=null&&await t,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(let[a,i]of this._$Ep)this[a]=i;this._$Ep=void 0}let n=this.constructor.elementProperties;if(n.size>0)for(let[a,i]of n){let{wrapped:r}=i,p=this[a];r!==!0||this._$AL.has(a)||p===void 0||this.C(a,void 0,i,p)}}let t=!1,e=this._$AL;try{t=this.shouldUpdate(e),t?(this.willUpdate(e),this._$EO?.forEach(n=>n.hostUpdate?.()),this.update(e)):this._$EM()}catch(n){throw t=!1,this._$EM(),n}t&&this._$AE(e)}willUpdate(t){}_$AE(t){this._$EO?.forEach(e=>e.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(t)),this.updated(t)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(t){return!0}update(t){this._$Eq&&=this._$Eq.forEach(e=>this._$ET(e,this[e])),this._$EM()}updated(t){}firstUpdated(t){}};A.elementStyles=[],A.shadowRootOptions={mode:"open"},A[G("elementProperties")]=new Map,A[G("finalized")]=new Map,Gt?.({ReactiveElement:A}),(le.reactiveElementVersions??=[]).push("2.1.2");var Ee=globalThis,Xe=s=>s,ce=Ee.trustedTypes,Ze=ce?ce.createPolicy("lit-html",{createHTML:s=>s}):void 0,nt="$lit$",E=`lit$${Math.random().toFixed(9).slice(2)}$`,at="?"+E,qt=`<${at}>`,z=document,Y=()=>z.createComment(""),X=s=>s===null||typeof s!="object"&&typeof s!="function",Pe=Array.isArray,Yt=s=>Pe(s)||typeof s?.[Symbol.iterator]=="function",ye=`[ 	
\f\r]`,q=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,Je=/-->/g,Qe=/>/g,C=RegExp(`>|${ye}(?:([^\\s"'>=/]+)(${ye}*=${ye}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`,"g"),et=/'/g,tt=/"/g,it=/^(?:script|style|textarea|title)$/i,Re=s=>(t,...e)=>({_$litType$:s,strings:t,values:e}),o=Re(1),m=Re(2),Xs=Re(3),W=Symbol.for("lit-noChange"),u=Symbol.for("lit-nothing"),st=new WeakMap,M=z.createTreeWalker(z,129);function rt(s,t){if(!Pe(s)||!s.hasOwnProperty("raw"))throw Error("invalid template strings array");return Ze!==void 0?Ze.createHTML(t):t}var Xt=(s,t)=>{let e=s.length-1,n=[],a,i=t===2?"<svg>":t===3?"<math>":"",r=q;for(let p=0;p<e;p++){let c=s[p],d,l,h=-1,g=0;for(;g<c.length&&(r.lastIndex=g,l=r.exec(c),l!==null);)g=r.lastIndex,r===q?l[1]==="!--"?r=Je:l[1]!==void 0?r=Qe:l[2]!==void 0?(it.test(l[2])&&(a=RegExp("</"+l[2],"g")),r=C):l[3]!==void 0&&(r=C):r===C?l[0]===">"?(r=a??q,h=-1):l[1]===void 0?h=-2:(h=r.lastIndex-l[2].length,d=l[1],r=l[3]===void 0?C:l[3]==='"'?tt:et):r===tt||r===et?r=C:r===Je||r===Qe?r=q:(r=C,a=void 0);let k=r===C&&s[p+1].startsWith("/>")?" ":"";i+=r===q?c+qt:h>=0?(n.push(d),c.slice(0,h)+nt+c.slice(h)+E+k):c+E+(h===-2?p:k)}return[rt(s,i+(s[e]||"<?>")+(t===2?"</svg>":t===3?"</math>":"")),n]},Z=class s{constructor({strings:t,_$litType$:e},n){let a;this.parts=[];let i=0,r=0,p=t.length-1,c=this.parts,[d,l]=Xt(t,e);if(this.el=s.createElement(d,n),M.currentNode=this.el.content,e===2||e===3){let h=this.el.content.firstChild;h.replaceWith(...h.childNodes)}for(;(a=M.nextNode())!==null&&c.length<p;){if(a.nodeType===1){if(a.hasAttributes())for(let h of a.getAttributeNames())if(h.endsWith(nt)){let g=l[r++],k=a.getAttribute(h).split(E),U=/([.?@])?(.*)/.exec(g);c.push({type:1,index:i,name:U[2],strings:k,ctor:U[1]==="."?_e:U[1]==="?"?Ae:U[1]==="@"?Se:H}),a.removeAttribute(h)}else h.startsWith(E)&&(c.push({type:6,index:i}),a.removeAttribute(h));if(it.test(a.tagName)){let h=a.textContent.split(E),g=h.length-1;if(g>0){a.textContent=ce?ce.emptyScript:"";for(let k=0;k<g;k++)a.append(h[k],Y()),M.nextNode(),c.push({type:2,index:++i});a.append(h[g],Y())}}}else if(a.nodeType===8)if(a.data===at)c.push({type:2,index:i});else{let h=-1;for(;(h=a.data.indexOf(E,h+1))!==-1;)c.push({type:7,index:i}),h+=E.length-1}i++}}static createElement(t,e){let n=z.createElement("template");return n.innerHTML=t,n}};function N(s,t,e=s,n){if(t===W)return t;let a=n!==void 0?e._$Co?.[n]:e._$Cl,i=X(t)?void 0:t._$litDirective$;return a?.constructor!==i&&(a?._$AO?.(!1),i===void 0?a=void 0:(a=new i(s),a._$AT(s,e,n)),n!==void 0?(e._$Co??=[])[n]=a:e._$Cl=a),a!==void 0&&(t=N(s,a._$AS(s,t.values),a,n)),t}var xe=class{constructor(t,e){this._$AV=[],this._$AN=void 0,this._$AD=t,this._$AM=e}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(t){let{el:{content:e},parts:n}=this._$AD,a=(t?.creationScope??z).importNode(e,!0);M.currentNode=a;let i=M.nextNode(),r=0,p=0,c=n[0];for(;c!==void 0;){if(r===c.index){let d;c.type===2?d=new J(i,i.nextSibling,this,t):c.type===1?d=new c.ctor(i,c.name,c.strings,this,t):c.type===6&&(d=new Te(i,this,t)),this._$AV.push(d),c=n[++p]}r!==c?.index&&(i=M.nextNode(),r++)}return M.currentNode=z,a}p(t){let e=0;for(let n of this._$AV)n!==void 0&&(n.strings!==void 0?(n._$AI(t,n,e),e+=n.strings.length-2):n._$AI(t[e])),e++}},J=class s{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(t,e,n,a){this.type=2,this._$AH=u,this._$AN=void 0,this._$AA=t,this._$AB=e,this._$AM=n,this.options=a,this._$Cv=a?.isConnected??!0}get parentNode(){let t=this._$AA.parentNode,e=this._$AM;return e!==void 0&&t?.nodeType===11&&(t=e.parentNode),t}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(t,e=this){t=N(this,t,e),X(t)?t===u||t==null||t===""?(this._$AH!==u&&this._$AR(),this._$AH=u):t!==this._$AH&&t!==W&&this._(t):t._$litType$!==void 0?this.$(t):t.nodeType!==void 0?this.T(t):Yt(t)?this.k(t):this._(t)}O(t){return this._$AA.parentNode.insertBefore(t,this._$AB)}T(t){this._$AH!==t&&(this._$AR(),this._$AH=this.O(t))}_(t){this._$AH!==u&&X(this._$AH)?this._$AA.nextSibling.data=t:this.T(z.createTextNode(t)),this._$AH=t}$(t){let{values:e,_$litType$:n}=t,a=typeof n=="number"?this._$AC(t):(n.el===void 0&&(n.el=Z.createElement(rt(n.h,n.h[0]),this.options)),n);if(this._$AH?._$AD===a)this._$AH.p(e);else{let i=new xe(a,this),r=i.u(this.options);i.p(e),this.T(r),this._$AH=i}}_$AC(t){let e=st.get(t.strings);return e===void 0&&st.set(t.strings,e=new Z(t)),e}k(t){Pe(this._$AH)||(this._$AH=[],this._$AR());let e=this._$AH,n,a=0;for(let i of t)a===e.length?e.push(n=new s(this.O(Y()),this.O(Y()),this,this.options)):n=e[a],n._$AI(i),a++;a<e.length&&(this._$AR(n&&n._$AB.nextSibling,a),e.length=a)}_$AR(t=this._$AA.nextSibling,e){for(this._$AP?.(!1,!0,e);t!==this._$AB;){let n=Xe(t).nextSibling;Xe(t).remove(),t=n}}setConnected(t){this._$AM===void 0&&(this._$Cv=t,this._$AP?.(t))}},H=class{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(t,e,n,a,i){this.type=1,this._$AH=u,this._$AN=void 0,this.element=t,this.name=e,this._$AM=a,this.options=i,n.length>2||n[0]!==""||n[1]!==""?(this._$AH=Array(n.length-1).fill(new String),this.strings=n):this._$AH=u}_$AI(t,e=this,n,a){let i=this.strings,r=!1;if(i===void 0)t=N(this,t,e,0),r=!X(t)||t!==this._$AH&&t!==W,r&&(this._$AH=t);else{let p=t,c,d;for(t=i[0],c=0;c<i.length-1;c++)d=N(this,p[n+c],e,c),d===W&&(d=this._$AH[c]),r||=!X(d)||d!==this._$AH[c],d===u?t=u:t!==u&&(t+=(d??"")+i[c+1]),this._$AH[c]=d}r&&!a&&this.j(t)}j(t){t===u?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,t??"")}},_e=class extends H{constructor(){super(...arguments),this.type=3}j(t){this.element[this.name]=t===u?void 0:t}},Ae=class extends H{constructor(){super(...arguments),this.type=4}j(t){this.element.toggleAttribute(this.name,!!t&&t!==u)}},Se=class extends H{constructor(t,e,n,a,i){super(t,e,n,a,i),this.type=5}_$AI(t,e=this){if((t=N(this,t,e,0)??u)===W)return;let n=this._$AH,a=t===u&&n!==u||t.capture!==n.capture||t.once!==n.once||t.passive!==n.passive,i=t!==u&&(n===u||a);a&&this.element.removeEventListener(this.name,this,n),i&&this.element.addEventListener(this.name,this,t),this._$AH=t}handleEvent(t){typeof this._$AH=="function"?this._$AH.call(this.options?.host??this.element,t):this._$AH.handleEvent(t)}},Te=class{constructor(t,e,n){this.element=t,this.type=6,this._$AN=void 0,this._$AM=e,this.options=n}get _$AU(){return this._$AM._$AU}_$AI(t){N(this,t)}};var Zt=Ee.litHtmlPolyfillSupport;Zt?.(Z,J),(Ee.litHtmlVersions??=[]).push("3.3.3");var ot=(s,t,e)=>{let n=e?.renderBefore??t,a=n._$litPart$;if(a===void 0){let i=e?.renderBefore??null;n._$litPart$=a=new J(t.insertBefore(Y(),i),i,void 0,e??{})}return a._$AI(s),a};var Ce=globalThis,P=class extends A{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){let t=super.createRenderRoot();return this.renderOptions.renderBefore??=t.firstChild,t}update(t){let e=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(t),this._$Do=ot(e,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return W}};P._$litElement$=!0,P.finalized=!0,Ce.litElementHydrateSupport?.({LitElement:P});var Jt=Ce.litElementPolyfillSupport;Jt?.({LitElement:P});(Ce.litElementVersions??=[]).push("4.2.2");var lt=V`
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
    overflow-x: auto;
    scrollbar-width: none;
  }
  .tab {
    flex: 1;
    min-height: var(--wk-tab-h);
    text-align: center;
    padding: 0 var(--wk-s2);
    font-size: var(--wk-fs-body);
    font-weight: 500;
    color: var(--wk-text-2);
    border-bottom: var(--wk-line) solid transparent;
    border-radius: 0;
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
  .wheel {
    display: flex;
    justify-content: center;
    align-items: center;
    gap: var(--wk-s2);
    height: var(--wk-wheel-h);
    user-select: none;
  }
  .spin {
    display: flex;
    flex-direction: column;
    align-items: center;
  }
  .spin-b {
    color: var(--wk-text-2);
  }
  .w-cur {
    font-size: var(--wk-fs-wheel);
    line-height: 1;
    padding: 0 var(--wk-s1);
    touch-action: none;
    cursor: ns-resize;
    border-radius: var(--wk-radius-s);
  }
  .w-sep {
    font-size: var(--wk-fs-wheel-sep);
    line-height: 1;
    color: var(--wk-text-2);
    padding-bottom: var(--wk-s2);
  }
  .w-dim {
    font-size: var(--wk-fs-wheel-dim);
    color: var(--wk-text-2);
    opacity: 0.55;
    min-width: var(--wk-touch);
    min-height: var(--wk-touch);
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
`;var Qt=[["--wk-bg","--primary-background-color","#f4f5f7","#111111"],["--wk-surface","--card-background-color","#ffffff","#1c1c1c"],["--wk-surface-2","--secondary-background-color","#eef1f4","#2a2a2a"],["--wk-text","--primary-text-color","#141414","#e1e1e1"],["--wk-text-2","--secondary-text-color","#646a73","#9b9b9b"],["--wk-off","--disabled-color","#c7ccd3","#4a4a4a"],["--wk-divider","--divider-color","#e3e6ea","#2c2c2c"],["--wk-danger","--error-color","#db4437","#ef5350"],["--wk-radius","--ha-card-border-radius","12px","12px"],["--wk-shadow","--ha-card-box-shadow","0 1px 2px rgba(0,0,0,.08), 0 0 0 1px #e3e6ea","0 0 0 1px #2c2c2c"],["--wk-knob-off",null,"#ffffff","#e1e1e1"],["--wk-scrim",null,"rgba(0,0,0,.45)","rgba(0,0,0,.6)"],["--wk-elevation",null,"0 4px 18px rgba(0,0,0,.18)","0 4px 18px rgba(0,0,0,.6)"]],Me="#03a9f4",ue="#ffffff",ze="#000000";function de(s,t){return Qt.map(([e,n,a,i])=>{let r=s==="light"?a:i;return`${e}: ${t&&n?`var(${n}, ${r})`:r};`}).join(`
`)}var es=`
  --wk-accent: var(--wk-chosen-accent, var(--primary-color, ${Me}));
  --wk-accent-text: var(--wk-chosen-accent-text, var(--text-primary-color, ${ue}));
  --wk-ring-bg: var(--wk-accent);
  --wk-ring-text: var(--wk-accent-text);
  --wk-snooze-bg: var(--wk-accent-text);
  --wk-snooze-text: var(--wk-chosen-snooze-text, color-mix(in srgb, var(--wk-accent) 72%, ${ze}));
  --wk-stop-bg: color-mix(in srgb, var(--wk-accent-text) 14%, transparent);
  --wk-stop-border: color-mix(in srgb, var(--wk-accent-text) 30%, transparent);
  --wk-knob: ${ue};
  --wk-hover: color-mix(in srgb, var(--wk-text) 6%, transparent);
  --wk-num-weight: 500;
  --wk-font-auto: var(--ha-font-family-body, Roboto, "Noto Sans", sans-serif);
  --wk-font-fixed: Roboto, "Noto Sans", sans-serif;

  --wk-fs-alarm: 40px;
  --wk-fs-prayer: 28px;
  --wk-fs-next: 40px;
  --wk-fs-wheel: 84px;
  --wk-fs-wheel-sep: 70px;
  --wk-fs-wheel-dim: 28px;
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
  --wk-wheel-h: 190px;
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
  --wk-full-h: 100dvh;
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
`,ct=V`
  :host {
    ${T(es)}
    ${T(de("light",!0))}
    --wk-font: var(--wk-font-auto);
  }
  :host([scheme="dark"]) {
    ${T(de("dark",!0))}
  }
  :host([fixed][scheme="light"]) {
    ${T(de("light",!1))}
    --wk-font: var(--wk-font-fixed);
  }
  :host([fixed][scheme="dark"]) {
    ${T(de("dark",!1))}
    --wk-font: var(--wk-font-fixed);
  }
`,We=[{label:"Theme",accent:"theme",color:`var(--primary-color, ${Me})`},{label:"Orange",accent:"#ff9f0a",color:"#ff9f0a"},{label:"Green",accent:"#34c759",color:"#34c759"},{label:"Teal",accent:"#30b0c7",color:"#30b0c7"},{label:"Purple",accent:"#af52de",color:"#af52de"},{label:"Pink",accent:"#ff375f",color:"#ff375f"},{label:"Red",accent:"#ff453a",color:"#ff453a"},{label:"Amber",accent:"#ffcc00",color:"#ffcc00"}],Q=/^#[0-9a-fA-F]{6}$/;function ts(s){let t=e=>{let n=parseInt(s.slice(e,e+2),16)/255;return n<=.03928?n/12.92:((n+.055)/1.055)**2.4};return .2126*t(1)+.7152*t(3)+.0722*t(5)}function ss(s){let t=ts(s);return 1.05/(t+.05)>=(t+.05)/.05?ue:ze}function dt(s){let t=s.accent;if(!Q.test(t))return"";let e=ss(t),n=e===ue?`color-mix(in srgb, ${t} 72%, ${ze})`:t;return`--wk-chosen-accent: ${t}; --wk-chosen-accent-text: ${e}; --wk-chosen-snooze-text: ${n};`}var ut=Me;var ns={plus:m`<path d="M12 5v14M5 12h14"/>`,play:m`<path d="M8 5l11 7-11 7z" fill="currentColor" stroke="none"/>`,pause:m`<path d="M8 5v14M16 5v14"/>`,chev:m`<path d="M9 6l6 6-6 6"/>`,down:m`<path d="M6 9l6 6 6-6"/>`,up:m`<path d="M6 15l6-6 6 6"/>`,trash:m`<path d="M4 7h16M10 11v6M14 11v6M6 7l1 12h10l1-12M9 7V4h6v3"/>`,edit:m`<path d="M4 20h4L19 9l-4-4L4 16z"/>`,upload:m`<path d="M12 16V4M6 10l6-6 6 6M4 20h16"/>`,phone:m`<rect x="7" y="3" width="10" height="18" rx="2"/><path d="M11 18h2"/>`,bell:m`<path d="M6 16V11a6 6 0 0112 0v5l2 2H4zM10 21h4"/>`,sun:m`<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4 12H2M22 12h-2M5 5l1.5 1.5M17.5 17.5L19 19M5 19l1.5-1.5M17.5 6.5L19 5"/>`,speaker:m`<rect x="6" y="3" width="12" height="18" rx="2"/><circle cx="12" cy="14" r="3"/><path d="M12 7h.01"/>`,music:m`<path d="M9 18V6l10-2v12"/><circle cx="7" cy="18" r="2"/><circle cx="17" cy="16" r="2"/>`,alarm:m`<circle cx="12" cy="13" r="7"/><path d="M12 9v4l2 2M5 4L2 7M19 4l3 3"/>`,siren:m`<path d="M7 18v-6a5 5 0 0110 0v6M5 18h14v3H5zM12 3v2M4.5 6.5L6 8M19.5 6.5L18 8"/>`,script:m`<path d="M8 7l-5 5 5 5M16 7l5 5-5 5M14 4l-4 16"/>`,voice:m`<path d="M4 10v4M8 7v10M12 4v16M16 7v10M20 10v4"/>`,person:m`<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0116 0"/>`,cog:m`<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 00.3 1.8l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.7 1.7 0 00-1.8-.3 1.7 1.7 0 00-1 1.5V21a2 2 0 11-4 0v-.1a1.7 1.7 0 00-1.1-1.5 1.7 1.7 0 00-1.8.3l-.1.1a2 2 0 11-2.8-2.8l.1-.1a1.7 1.7 0 00.3-1.8 1.7 1.7 0 00-1.5-1H3a2 2 0 110-4h.1a1.7 1.7 0 001.5-1.1 1.7 1.7 0 00-.3-1.8l-.1-.1a2 2 0 112.8-2.8l.1.1a1.7 1.7 0 001.8.3H9a1.7 1.7 0 001-1.5V3a2 2 0 114 0v.1a1.7 1.7 0 001 1.5 1.7 1.7 0 001.8-.3l.1-.1a2 2 0 112.8 2.8l-.1.1a1.7 1.7 0 00-.3 1.8V9a1.7 1.7 0 001.5 1H21a2 2 0 110 4h-.1a1.7 1.7 0 00-1.5 1z"/>`,info:m`<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>`,download:m`<path d="M12 4v12M6 10l6 6 6-6M4 20h16"/>`,close:m`<path d="M6 6l12 12M18 6L6 18"/>`,minus:m`<path d="M5 12h14"/>`,restore:m`<path d="M4 12a8 8 0 108-8 8 8 0 00-6 2.7L4 9M4 4v5h5"/>`,moon:m`<path d="M20 14A8 8 0 1110 4a6 6 0 0010 10z"/>`};function v(s,t=""){return m`<svg class="ic ${t}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
    stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ns[s]}</svg>`}function w(s,t,e,n=!1){return o`<button
    class="tg ${s?"on":""}"
    role="switch"
    aria-checked=${s?"true":"false"}
    aria-label=${t}
    ?disabled=${n}
    @click=${a=>{a.stopPropagation(),e(!s)}}
  >
    <i></i>
  </button>`}function O(s,t,e=!1){let n=(s.trim()[0]??"?").toUpperCase();return o`<span class="av ${e?"big":""}" aria-hidden="true"
    >${t?o`<img src=${t} alt="" />`:n}</span
  >`}function b(s,t,e,n,a,i,r=""){let p=c=>i(Math.min(n,Math.max(e,c)));return o`<div class="stepper" role="group" aria-label=${t}>
    <button class="ib" aria-label="Less" ?disabled=${s<=e} @click=${()=>p(s-a)}>
      ${v("minus")}
    </button>
    <span class="sv num" aria-live="polite">${s}${r?o`<small>${r}</small>`:u}</span>
    <button class="ib" aria-label="More" ?disabled=${s>=n} @click=${()=>p(s+a)}>
      ${v("plus")}
    </button>
  </div>`}function x(s,t,e,n){return o`<div class="segpick" role="radiogroup" aria-label=${n}>
    ${s.map(a=>o`<button
          role="radio"
          class=${a.value===t?"on":""}
          aria-checked=${a.value===t?"true":"false"}
          ?disabled=${a.disabled??!1}
          @click=${()=>e(a.value)}
        >
          ${a.label}
        </button>`)}
  </div>`}function f(s,t=u){return o`<div class="sec"><h3>${s}</h3>${t}</div>`}function $(s,t,e,n,a=!1){return o`<div class="selwrap">
    <select
      aria-label=${n}
      ?disabled=${a}
      @change=${i=>e(i.target.value)}
    >
      ${t.map(i=>o`<option value=${i.value} ?selected=${i.value===s}>${i.label}</option>`)}
    </select>
    ${v("down")}
  </div>`}var pt=new Map;function ht(s,t){let e=`${s}|${t}`,n=pt.get(e);if(!n){let a={hour:"2-digit",minute:"2-digit",hourCycle:"h23",timeZone:s};t&&(a.weekday="short");try{n=new Intl.DateTimeFormat("en-GB",a)}catch{delete a.timeZone,n=new Intl.DateTimeFormat("en-GB",a)}pt.set(e,n)}return n}function y(s,t){let e=typeof s=="string"?Date.parse(s):s;return Number.isNaN(e)?"--:--":ht(t,!1).format(e)}function as(s,t){let e=typeof s=="string"?Date.parse(s):s;return ht(t,!0).formatToParts(e).find(a=>a.type==="weekday")?.value??""}function pe(s,t){try{return new Intl.DateTimeFormat("en-CA",{timeZone:t}).format(s)}catch{return new Intl.DateTimeFormat("en-CA").format(s)}}function is(s,t,e){let n=Date.parse(s);return Number.isNaN(n)?"":pe(n,e)===pe(t,e)?"today":pe(n,e)===pe(t+864e5,e)?"tomorrow":as(n,e)}function rs(s){let t=Math.max(0,Math.round(s/6e4));if(t<1)return"less than a minute";if(t<60)return`${t} min`;let e=Math.floor(t/60);if(e<24)return t%60?`${e} h ${t%60} min`:`${e} h`;let n=Math.floor(e/24);return e%24?`${n} d ${e%24} h`:`${n} d`}function De(s,t){let e=Date.parse(s);return Number.isNaN(e)?"":`in ${rs(e-t)}`}function vt(s,t){let e=Date.parse(s);return Number.isNaN(e)?0:Math.max(0,Math.floor((t-e)/6e4))}var he=[{day:"sun",letter:"S",short:"Sun"},{day:"mon",letter:"M",short:"Mon"},{day:"tue",letter:"T",short:"Tue"},{day:"wed",letter:"W",short:"Wed"},{day:"thu",letter:"T",short:"Thu"},{day:"fri",letter:"F",short:"Fri"},{day:"sat",letter:"S",short:"Sat"}],ee=[{repeat:"every_day",label:"Every day",days:["sun","mon","tue","wed","thu","fri","sat"]},{repeat:"sun_thu",label:"Sun to Thu",days:["sun","mon","tue","wed","thu"]},{repeat:"fri_sat",label:"Fri, Sat",days:["fri","sat"]},{repeat:"mon_fri",label:"Mon to Fri",days:["mon","tue","wed","thu","fri"]},{repeat:"sat_sun",label:"Sat, Sun",days:["sat","sun"]},{repeat:"once",label:"Once",days:[]}];function Le(s,t){return s==="custom"?t:ee.find(e=>e.repeat===s)?.days??[]}function ve(s,t,e){if(s.repeat==="custom"){let a=new Set(s.days),i=he.filter(r=>a.has(r.day)).map(r=>r.short);return i.length?i.join(", "):"No days"}let n=ee.find(a=>a.repeat===s.repeat);return s.repeat==="once"&&"next"in s&&s.next?`Once, ${is(s.next,t,e)}`:n?.label??s.repeat}var os=/\.(mp3|wav|caf|aiff?|aifc|ogg|oga|opus|flac|m4a|aac)$/i;function R(s){return!s||s==="random"?"Random":s.replace(os,"")}var me={fajr:"Fajr",dhuhr:"Dhuhr",jummah:"Jummah"};function mt(s,t){return s.alarm_time?y(s.alarm_time,t):s.prayer_time?y(Date.parse(s.prayer_time)-s.offset*6e4,t):"--:--"}function ft(s){if(s===null)return"length unknown";let t=Math.round(s);return`${Math.floor(t/60)}:${String(t%60).padStart(2,"0")}`}function gt(s){return s>=1e6?`${(s/1e6).toFixed(1)} MB`:`${Math.max(1,Math.round(s/1e3))} KB`}function S(s){return String(s).padStart(2,"0")}function j(s){return s.endsWith("s")?`${s}'`:`${s}'s`}var ls=120,cs=5;function ds(s,t,e){let n=t.next;if(!n)return"No alarm set";let a=[n.name,`${n.estimated?"about ":""}${De(n.time,s.now)}`];return e&&n.devices.length&&a.push(n.devices.join(", ")),a.join(" \xB7 ")}function us(s,t){let e=t.next;return o`<div class="hero">
    <div class="hero-l">Next alarm</div>
    <div class="hero-t num">${e?y(e.time,s.zone):"--:--"}</div>
    <div class="hero-s">${ds(s,t,!0)}</div>
  </div>`}function wt(s,t,e,n=!1){let a=`alarm:${e.id}`,i=s.val(a,e.enabled);return o`<div class="row al ${i?"":"off"}">
    <button
      class="rl rowbtn"
      data-alarm=${e.id}
      aria-label="Edit ${e.name||"alarm"} ${e.time}"
      @click=${()=>s.openEditor(e.id)}
    >
      <span class="t num ${n?"sm":""}">${e.time}</span>
      <span class="s">${e.name||"Alarm"} · ${ve(e,s.now,s.zone)}</span>
      ${n?u:o`<span class="s2">${v("music")} ${R(e.sound)}</span>`}
    </button>
    ${w(i,`${e.name||"Alarm"} ${e.time} on`,r=>{s.pending={...s.pending,[a]:r},s.call("wakeup/alarm/update",{person:t.id,alarm:e.id,changes:{enabled:r}})})}
  </div>`}function te(s){let t=s.snapshot?.hub;return!!t&&(!!t.prayer_entry||t.cities.length>0)}function ps(s,t){if(!t.prayer_time)return`${t.offset} min before; prayer time not known yet`;let e=`${t.offset} min before ${y(t.prayer_time,s.zone)}`,n=t.estimated?"about ":"";return t.prayer==="jummah"?`Fridays, ${n}${e}`:`${n}${e}`}function kt(s,t,e,n=!1){let a=`prayer_${e.prayer}`,i=s.val(a,t.settings[a]),r=me[e.prayer],p=!n&&s.ui.prayer===e.prayer,c=`offset_${e.prayer}`,d=s.val(c,e.offset);return o`<div class="row al ${i?"":"off"}">
      <button
        class="rl rowbtn"
        aria-expanded=${p?"true":"false"}
        aria-label="${r}: minutes before"
        ?disabled=${n}
        @click=${()=>s.setUi("prayer",p?null:e.prayer)}
      >
        <span class="t num sm">${mt({...e,offset:d},s.zone)}</span>
        <span class="s">${r} · ${ps(s,{...e,offset:d})}</span>
      </button>
      ${w(i,`${r} alarm on`,l=>{s.setSettings({[a]:l},a,l)})}
    </div>
    ${p?o`<div class="exp inline">
          <span class="s">Ring before ${r}</span>
          ${b(d,`${r}: minutes before`,0,ls,cs,l=>{s.setPrayerOffset(e.prayer,l)},"min")}
        </div>`:u}`}function bt(s,t){let e=t.settings,n=t.trash.length,a=t.prayer;return o`
    ${us(s,t)}
    ${f("Clock alarms",o`<span class="links">
        ${n?o`<button class="lnk" data-action="restore" @click=${()=>s.sheet="restore"}>Restore</button
              ><span class="dot-sep" aria-hidden="true">·</span>`:u}
        <button class="lnk" data-action="add-alarm" @click=${()=>s.openEditor(null)}>+ Add alarm</button>
      </span>`)}
    ${e.clock_alarms_on?u:o`<div class="hint warnbox">Clock alarms are switched off for ${t.name} (Person tab).</div>`}
    ${t.alarms.length?o`<div class="card">${t.alarms.map(i=>wt(s,t,i))}</div>`:o`<div class="card pad s">No clock alarms yet.</div>`}
    ${te(s)?a.rows.length?o`${f("Prayer alarms",o`<span class="lnk plain">${a.city_name??"Home city"}</span>`)}
          ${e.prayer_alarms_on?u:o`<div class="hint warnbox">Prayer alarms are switched off for ${t.name} (Person tab).</div>`}
          ${a.home_city?u:o`<div class="hint warnbox">
                Prayer alarms ring only in the home city; ${t.name} is elsewhere now.
              </div>`}
          <div class="card">${a.rows.map(i=>kt(s,t,i))}</div>
          <div class="hint">Tap a prayer alarm to change how many minutes before it rings.</div>`:u:o`${f("Prayer alarms")}
          <div class="card pad s">
            ${s.admin?"Add the Islamic Prayer Times integration to use prayer alarms.":"Prayer alarms need the Islamic Prayer Times integration; an admin can add it."}
          </div>`}
  `}function $t(s,t){let e=t.next;return o`<div class="bed">
    <section class="bl" aria-label="Clock">
      <div class="prow">
        ${s.people.map(n=>o`<button
              class="pc ${n.id===t.id?"sel":""}"
              aria-pressed=${n.id===t.id?"true":"false"}
              @click=${()=>s.pick(n.id)}
            >
              ${O(n.name,n.picture)}<b>${n.name}</b>
            </button>`)}
        <span class="grow"></span>
        <button class="ib" aria-label="Settings" data-action="settings" @click=${()=>s.openTab("person")}>
          ${v("cog")}
        </button>
      </div>
      <div class="b-clock num">${y(s.now,s.zone)}</div>
      <div class="b-next">
        ${e?`Next: ${e.name} ${y(e.time,s.zone)} \xB7 ${De(e.time,s.now)}`:"No alarm set"}
      </div>
      <div class="b-acts">
        <button class="btn" @click=${()=>s.openEditor(null)}>${v("plus")} Alarm</button>
        <button class="btn ghost" @click=${()=>{s.testRing()}}>${v("bell")} Test ring</button>
      </div>
    </section>
    <section class="br" aria-label="Alarms">
      <div class="card">
        ${t.alarms.map(n=>wt(s,t,n,!0))}
        ${te(s)?t.prayer.rows.map(n=>kt(s,t,n,!0)):u}
        ${t.alarms.length||te(s)&&t.prayer.rows.length?u:o`<div class="row s">No alarms yet.</div>`}
      </div>
    </section>
  </div>`}var hs=24,vs=1500,D={part:null,startY:0,startValue:0},se={text:"",at:0};function _(s,t){s.draft&&(s.draft={...s.draft,...t})}function I(s,t){return(s%t+t)%t}function yt(s,t,e,n){let a=t==="hour"?"Hour":"Minute",i=h=>_(s,{[t]:I(h,n)}),r=h=>{let g=t==="minute"?5:3,k={ArrowUp:1,ArrowDown:-1,PageUp:g,PageDown:-g};if(h.key in k)h.preventDefault(),i(e+k[h.key]);else if(h.key==="Home"||h.key==="End")h.preventDefault(),i(h.key==="Home"?0:n-1);else if(/^[0-9]$/.test(h.key)){h.preventDefault();let U=Date.now()-se.at>vs;se.text=U?h.key:(se.text+h.key).slice(-2),se.at=Date.now();let Be=parseInt(se.text,10);Be<n&&i(Be)}},p=h=>{D.part=t,D.startY=h.clientY,D.startValue=e,h.currentTarget.setPointerCapture(h.pointerId)},c=h=>{if(D.part!==t)return;let g=Math.round((D.startY-h.clientY)/hs),k=I(D.startValue+g,n);k!==e&&_(s,{[t]:k})},d=()=>{D.part=null},l=h=>{h.preventDefault(),i(e+(h.deltaY<0?1:-1))};return o`<div class="spin">
    <button class="ib spin-b" aria-label="${a} up" tabindex="-1" @click=${()=>i(e+1)}>
      ${v("up")}
    </button>
    <span
      class="w-cur num"
      role="spinbutton"
      tabindex="0"
      data-part=${t}
      aria-label=${a}
      aria-valuemin="0"
      aria-valuemax=${n-1}
      aria-valuenow=${e}
      aria-valuetext=${S(e)}
      @keydown=${r}
      @pointerdown=${p}
      @pointermove=${c}
      @pointerup=${d}
      @pointercancel=${d}
      @wheel=${l}
      >${S(e)}</span
    >
    <button class="ib spin-b" aria-label="${a} down" tabindex="-1" @click=${()=>i(e-1)}>
      ${v("down")}
    </button>
  </div>`}function ms(s,t){return o`<div class="wheel" role="group" aria-label="Time">
    <button class="w-dim num" tabindex="-1" aria-hidden="true" @click=${()=>_(s,{hour:I(t.hour-1,24)})}>
      ${S(I(t.hour-1,24))}
    </button>
    ${yt(s,"hour",t.hour,24)}
    <span class="w-sep num" aria-hidden="true">:</span>
    ${yt(s,"minute",t.minute,60)}
    <button class="w-dim num" tabindex="-1" aria-hidden="true" @click=${()=>_(s,{minute:I(t.minute+1,60)})}>
      ${S(I(t.minute+1,60))}
    </button>
  </div>`}function fs(s){if(!s.length)return{repeat:"once",days:[]};let t=new Set(s),e=ee.find(n=>n.days.length===t.size&&n.days.every(a=>t.has(a)));return e?{repeat:e.repeat,days:[]}:{repeat:"custom",days:s}}async function gs(s,t,e){let n=`${S(e.hour)}:${S(e.minute)}`,a={time:n,name:e.name.trim(),repeat:e.repeat,days:e.repeat==="custom"?e.days:[],sound:e.sound,enabled:e.enabled},i;if(e.id){let r=a;i=await s.call("wakeup/alarm/update",{person:t.id,alarm:e.id,changes:r})}else i=await s.call("wakeup/alarm/add",{person:t.id,...a});i&&(s.draft=null,s.toast(e.id?"Alarm saved":`Alarm set for ${n}`))}async function ws(s,t,e){if(!e.id)return;let n=await s.call("wakeup/alarm/delete",{person:t.id,alarm:e.id});if(!n)return;s.draft=null;let a=typeof n.alarm=="string"?n.alarm:e.id,i=e.name.trim()||`${S(e.hour)}:${S(e.minute)}`;s.undo(`Deleted ${i}`,()=>{s.call("wakeup/alarm/restore",{person:t.id,alarm:a})})}function xt(s,t,e){let n=new Set(Le(e.repeat,e.days)),a=s.snapshot?.hub,i=new Set(a?.typed??[]),r=[{value:"random",label:"Random"},...(a?.sounds??[]).map(d=>({value:d,label:i.has(d)?`${d} (on the phones)`:R(d)}))];r.some(d=>d.value===e.sound)||r.push({value:e.sound,label:`${R(e.sound)} (missing)`});let p=t.devices.filter(d=>s.val(`ring_on:${d.key}`,d.on)).length,c=()=>{s.draft=null};return o`<div
    class="app editor"
    role="dialog"
    aria-label=${e.id?"Edit alarm":"New alarm"}
    @keydown=${d=>d.key==="Escape"&&c()}
  >
    <header class="ebar">
      <button class="lnk" @click=${c}>Cancel</button>
      <h2>${e.id?"Edit alarm":"New alarm"}</h2>
      <button class="lnk strong" data-action="save" @click=${()=>{gs(s,t,e)}}>Save</button>
    </header>
    <div class="form-wrap">
      ${ms(s,e)}
      <div class="card form">
        <div class="f">
          <label for="wk-name">Name</label>
          <input
            id="wk-name"
            class="in"
            .value=${e.name}
            placeholder="Alarm"
            maxlength="40"
            @input=${d=>_(s,{name:d.target.value})}
          />
        </div>
        <div class="f">
          <span class="lbl" id="wk-rep">Repeat</span>
          <div class="chips" role="radiogroup" aria-labelledby="wk-rep">
            ${[...ee,{repeat:"custom",label:"Custom",days:[]}].map(d=>o`<button
                  class="rep ${e.repeat===d.repeat?"on":""}"
                  role="radio"
                  aria-checked=${e.repeat===d.repeat?"true":"false"}
                  @click=${()=>_(s,d.repeat==="custom"?{repeat:"custom",days:Le(e.repeat,e.days)}:{repeat:d.repeat,days:[]})}
                >
                  ${d.label}
                </button>`)}
          </div>
          <div class="days" role="group" aria-label="Days">
            ${he.map(d=>o`<button
                  class="day ${n.has(d.day)?"on":""}"
                  aria-pressed=${n.has(d.day)?"true":"false"}
                  aria-label=${d.short}
                  @click=${()=>{let l=new Set(n);l.has(d.day)?l.delete(d.day):l.add(d.day),_(s,fs(he.map(h=>h.day).filter(h=>l.has(h))))}}
                >
                  <span>${d.letter}</span>
                </button>`)}
          </div>
        </div>
        <div class="f">
          <span class="lbl">Sound</span>
          ${$(e.sound,r,d=>_(s,{sound:d}),"Sound")}
          <div class="s">Phones and speakers that have their own sound keep it.</div>
        </div>
        <div class="f">
          <span class="lbl">Rings on</span>
          <button
            class="in sel"
            aria-expanded=${e.devicesOpen?"true":"false"}
            @click=${()=>_(s,{devicesOpen:!e.devicesOpen})}
          >
            <span
              >${t.devices.length?`${j(t.name)} devices (${p} on)`:`${j(t.name)} Companion phones`}</span
            >
            ${v(e.devicesOpen?"down":"chev")}
          </button>
          ${e.devicesOpen?o`<ul class="devlist">
                  ${t.devices.map(d=>o`<li>
                        <span>${d.label}</span
                        ><span class="s">${s.val(`ring_on:${d.key}`,d.on)?"on":"off"}</span>
                      </li>`)}
                </ul>
                <div class="s">Devices ring for every alarm of ${t.name}; change them in Devices.</div>`:u}
        </div>
        <div class="f row0">
          <span class="lbl">On</span>
          ${w(e.enabled,"Alarm on",d=>_(s,{enabled:d}))}
        </div>
      </div>
      ${e.id?o`<button class="danger" data-action="delete" @click=${()=>{ws(s,t,e)}}>
              ${v("trash")} Delete alarm
            </button>
            <div class="hint c">Deleted alarms can be restored from the list.</div>`:u}
    </div>
  </div>`}function _t(s,t){return`${s} ${t}${s===1?"":"s"}`}function At(s,t){let e=t.ring;if(!e)return o``;let n=t.state==="snoozed",a=e.snoozes_left,i=n?`Snoozed until ${e.snoozed_until?y(e.snoozed_until,s.zone):"later"} \xB7 ${_t(a,"snooze")} left`:`Ringing for ${vt(e.started,s.now)} min \xB7 ${_t(a,"snooze")} left`,r=!n&&a>0,p=()=>{s.call("wakeup/ring/stop",{person:t.id})},c=async()=>{let d=await s.call("wakeup/ring/snooze",{person:t.id});d&&d.done===!1&&s.toast("No snoozes left")};return o`<div
    class="ring ${s.layout==="bedside"?"wide":""} ${s.isPanel?"in-panel":""}"
    role="alertdialog"
    aria-label="${e.alarm} for ${t.name}"
  >
    <div class="r-top">${v("alarm")} <span>${t.name} · ${e.alarm}</span></div>
    <div class="r-time num">${y(s.now,s.zone)}</div>
    <div class="r-sub">${i}</div>
    <div class="r-btns">
      ${a>0||n?o`<button class="r-snz" data-action="snooze" ?disabled=${!r} @click=${c}>
            ${n?"Snoozed":"Snooze"}
            <small>${n?"Stop ends the alarm":`${e.snooze_minutes} min`}</small>
          </button>`:u}
      <button class="r-stop ${a>0||n?"":"big"}" data-action="stop" @click=${p}>Stop</button>
    </div>
    <div class="r-foot">${e.devices.length?`Ringing on: ${e.devices.join(", ")}`:u}</div>
  </div>`}var St={phone:"phone",media:"speaker",tts:"voice",siren:"siren",alexa:"speaker",script:"script"},Tt="Good morning {name}. It is {time}.";function Et(s){return s.config.way==="phone"&&s.os==="android"}function Pt(s){let t=s.config.way;return t==="media"||t==="script"||t==="phone"&&s.os!=="android"}function Rt(s){let t=s.config.way;return t==="media"||t==="tts"||t==="siren"||t==="phone"&&s.os==="ios"}function ks(s){switch(s.config.way){case"phone":return s.os==="ios"?"iPhone critical alert":s.os==="android"?s.config.open_view==="sound"?"Android alarm":"Android alarm, opens this view":s.target==="person"?"Every Companion phone of the person":"Phone notification";case"media":return"Media player plays a sound";case"tts":return"Speaks a message";case"siren":return"Siren";case"alexa":return s.config.alexa_type==="tts"?"Alexa speaks":"Alexa announcement";case"script":return"Runs a script"}}function bs(s,t){let e=[];Et(t)&&e.push("Sound set on the device");let n=s.val(`ring_sound:${t.key}`,t.sound);Pt(t)&&e.push(n==="random"?"Random sound":R(n));let a=s.val(`volume:${t.key}`,t.volume);return Rt(t)&&a!==null&&e.push(`volume ${Math.round(a*100)} %`),t.config.way==="siren"&&t.config.tone&&e.push(`Tone: ${t.config.tone}`),(t.config.way==="tts"||t.config.way==="alexa")&&e.push(`"${t.config.message??Tt}"`),e.join(" \xB7 ")}async function fe(s,t,e){return!!await s.call("wakeup/devices/set",{person:t.id,devices:e})}function ne(s,t,e,n){let a=t.devices.map(i=>i.id===e.id?{...i.config,...n}:i.config);fe(s,t,a)}async function $s(s,t,e){let n=t.devices.map(i=>i.config),a=t.devices.filter(i=>i.id!==e.id).map(i=>i.config);await fe(s,t,a)&&(s.setUi("device",null),s.undo(`Removed ${e.label}`,()=>{fe(s,t,n)}))}function ys(s,t,e){let n=s.admin,a=s.val(`volume:${e.key}`,e.volume),i=a===null?100:Math.round(a*100),r=s.snapshot?.hub,p=[{value:"random",label:"Random"},...(r?.sounds??[]).map(l=>({value:l,label:R(l)}))],c=s.val(`ring_sound:${e.key}`,e.sound),d=s.targets?.sirens.find(l=>l.entity===e.config.entity)?.tones??[];return o`<div class="exp" id="dev-${e.id}">
    ${Et(e)&&n?o`<span class="lbl">When it rings</span>
          ${x([{value:"sound",label:"Sound only"},{value:"sound_view",label:"Sound and open the view"}],e.config.open_view??"sound_view",l=>ne(s,t,e,{open_view:l}),"When it rings")}
          <div class="f row0 tight">
            <span class="s">Alarm volume to full before it rings</span>
            ${w(e.config.alarm_stream_max??!0,"Alarm volume to full",l=>ne(s,t,e,{alarm_stream_max:l}))}
          </div>`:u}
    ${Rt(e)?o`<label class="lbl" for="vol-${e.id}">Volume <span class="num">${i} %</span></label>
          <input
            id="vol-${e.id}"
            class="slider"
            type="range"
            min="0"
            max="100"
            step="5"
            .value=${String(i)}
            style="--val: ${i}%"
            @input=${l=>{let h=l.target;h.style.setProperty("--val",`${h.value}%`)}}
            @change=${l=>{let h=parseInt(l.target.value,10)/100;s.setSettings({volume:{[e.key]:h}},`volume:${e.key}`,h)}}
          />`:u}
    ${Pt(e)?o`<span class="lbl">Sound</span>
          ${$(c,p,l=>{s.setSettings({ring_sound:{[e.key]:l}},`ring_sound:${e.key}`,l)},"Sound")}`:u}
    ${n&&(e.config.way==="tts"||e.config.way==="alexa")?o`<label class="lbl" for="msg-${e.id}">Message</label>
          <input
            id="msg-${e.id}"
            class="in"
            .value=${e.config.message??Tt}
            @change=${l=>ne(s,t,e,{message:l.target.value})}
          />
          <div class="s">{name}, {alarm} and {time} are filled in.</div>`:u}
    ${n&&e.config.way==="alexa"?o`<span class="lbl">Alexa</span>
          ${x([{value:"announce",label:"Announce"},{value:"tts",label:"Speak"}],e.config.alexa_type??"announce",l=>ne(s,t,e,{alexa_type:l}),"Alexa")}`:u}
    ${n&&e.config.way==="siren"&&d.length?o`<span class="lbl">Tone</span>
          ${$(e.config.tone??"",[{value:"",label:"The siren's default"},...d.map(l=>({value:l,label:l}))],l=>ne(s,t,e,{tone:l||void 0}),"Tone")}`:u}
    <div class="exp-btns">
      <button class="btn" data-action="test-device" @click=${()=>{s.testRing(e.id)}}>Test this device</button>
      ${n?o`<button class="btn ghost" @click=${()=>{$s(s,t,e)}}>Remove</button>`:u}
    </div>
  </div>`}function xs(s,t,e){let n=`ring_on:${e.key}`,a=s.val(n,e.on),i=s.ui.device===e.id,r=e.result&&e.result!=="ok"?e.result:null;return o`<div class="row dev ${a?"":"off"} ${i?"open":""}">
      <button
        class="rowbtn devbtn"
        data-device=${e.id}
        aria-expanded=${i?"true":"false"}
        aria-controls="dev-${e.id}"
        @click=${()=>{s.setUi("device",i?null:e.id),!i&&s.admin&&s.loadTargets()}}
      >
        <span class="dk">${v(St[e.config.way])}</span>
        <span class="rl">
          <span class="pn">${e.label}</span>
          <span class="s">${ks(e)}</span>
          <span class="s2">${bs(s,e)}</span>
          ${r?o`<span class="s2 warn">Last ring: ${r}</span>`:u}
        </span>
      </button>
      ${w(a,`${e.label} rings`,p=>{s.setSettings({ring_on:{[e.key]:p}},n,p)})}
    </div>
    ${i?ys(s,t,e):u}`}function Ct(s,t){return o`
    ${f(`Ring devices for ${t.name}`)}
    ${t.devices.length?o`<div class="card">${t.devices.map(e=>xs(s,t,e))}</div>`:o`<div class="card pad s">
          No ring device chosen: Wake-up rings ${j(t.name)} Companion phones.
        </div>`}
    ${s.admin?o`<button
          class="addrow"
          data-action="add-device"
          @click=${()=>{s.sheet="add-device",s.loadTargets(!0)}}
        >
          ${v("plus")} Add a device <span class="s">phone, speaker, TTS, siren, Alexa, script</span>
        </button>`:u}
    <div class="hint">If nothing can ring, Wake-up shows a notification in Home Assistant.</div>
  `}var _s=[{value:"phone",label:"Phone"},{value:"speaker",label:"Speaker"},{value:"tts",label:"TTS"},{value:"siren",label:"Siren"},{value:"alexa",label:"Alexa"},{value:"script",label:"Script"}];function Mt(s){let t=s.person,e=s.targets;if(!t)return o``;if(!e)return o`<div class="hint">Loading the home's devices…</div>`;let n=s.ui.addKind??"phone",a=t.devices.map(l=>l.config),i=l=>a.some(h=>h.way===l.way&&(l.device_id?h.device_id===l.device_id:h.entity===l.entity)),r=s.snapshot?.hub.tts_engine??null,p;if(n==="phone")p=[{label:`All of ${j(t.name)} phones`,config:{entity:t.person,way:"phone"}},...e.phones.map(l=>({label:`${l.name}${l.os==="ios"?" (iPhone)":l.os==="android"?" (Android)":""}`,config:{device_id:l.device_id,way:"phone"}}))];else if(n==="speaker")p=e.media_players.filter(l=>!l.alexa).map(l=>({label:l.name,config:{entity:l.entity,way:"media"}}));else if(n==="tts"){let l=r??e.tts[0]?.entity;p=e.media_players.filter(h=>!h.alexa).map(h=>({label:h.name,config:{entity:h.entity,way:"tts",...l&&!r?{tts_engine:l}:{}}}))}else n==="alexa"?p=e.media_players.filter(l=>l.alexa).map(l=>({label:l.name,config:{entity:l.entity,way:"alexa"}})):n==="siren"?p=e.sirens.map(l=>({label:l.name,config:{entity:l.entity,way:"siren"}})):p=e.scripts.map(l=>({label:l.name,config:{entity:l.entity,way:"script",script:l.entity}}));let c=p.filter(l=>!i(l.config)),d=async l=>{await fe(s,t,[...a,l.config])&&(s.sheet=null,s.toast(`Added ${l.label}`))};return o`
    ${x(_s,n,l=>s.setUi("addKind",l),"Kind of device")}
    ${n==="tts"&&!r&&!e.tts.length?o`<div class="hint warnbox">Home Assistant has no text-to-speech engine yet.</div>`:u}
    <div class="card flat picklist">
      ${c.map(l=>o`<button class="row rowbtn" @click=${()=>{d(l)}}>
            <span class="dk">${v(St[l.config.way])}</span>
            <span class="rl"><span class="pn">${l.label}</span></span>
            ${v("plus")}
          </button>`)}
      ${c.length?u:o`<div class="row s">Nothing of this kind to add.</div>`}
    </div>
  `}var Ue="/api/media_source/local_source/upload",As=20*1024*1024;function ae(s){if(typeof s=="string")return o`<p>${s}</p>`;if(Array.isArray(s))return o`<ol>
      ${s.filter(t=>typeof t=="string").map(t=>o`<li>${t}</li>`)}
    </ol>`;if(s&&typeof s=="object"){let t=Object.entries(s),e=t.filter(([a,i])=>a==="steps"&&Array.isArray(i)),n=t.filter(([,a])=>typeof a=="string");return o`${e.map(([,a])=>ae(a))}${n.map(([,a])=>ae(a))}`}return u}async function Ss(s,t){let e=s.hass;if(!e)throw new Error("Not connected");if(e.fetchWithAuth)return e.fetchWithAuth(Ue,{method:"POST",body:t});let n=e.hassUrl?e.hassUrl(Ue):Ue,a=e.auth?.data?.access_token??"";return fetch(n,{method:"POST",body:t,headers:{Authorization:`Bearer ${a}`}})}async function Ts(s,t,e){if(t.folder_id){for(let n of e){let a=n.name.lastIndexOf("."),i=a>=0?t.types[n.name.slice(a).toLowerCase()]:void 0;if(!i){s.toast(`${n.name} is not a sound file Wake-up knows`);continue}if(n.size>As){s.toast(`${n.name} is larger than 20 MB`);continue}s.setUi("uploading",n.name);let r=new FormData;r.append("media_content_id",t.folder_id),r.append("file",new File([n],n.name,{type:i}));try{let p=await Ss(s,r);p.ok?s.toast(`Uploaded ${n.name}`):s.toast(`Upload of ${n.name} failed (${p.status})`)}catch(p){s.toast(`Upload of ${n.name} failed: ${F(p)}`)}}s.setUi("uploading",null),await s.loadSounds()}}async function Es(s,t){s.setUi("confirm",null);try{await s.hass?.callWS({type:"media_source/local_source/remove",media_content_id:t.media_id}),s.toast(`Deleted ${t.name}`)}catch(e){s.toast(F(e))}await s.loadSounds()}async function zt(s,t,e){let n=e.trim();if(!n||n===t.name){s.setUi("rename",null);return}let a=await s.call("wakeup/sounds/rename",{name:t.name,new_name:n});a&&(s.setUi("rename",null),s.toast(`Renamed to ${typeof a.name=="string"?a.name:n}`),await s.loadSounds())}function Ps(s,t){let e=[o`${ft(s.seconds)}`,o`${gt(s.size)}`];return s.too_long?e.push(o`<span class="warn">Too long for iPhone (${t.iphone_max_seconds} s)</span>`):s.iphone_ok&&e.push(o`iPhone ready`),s.playable?s.iphone_ok||e.push(o`Speakers only`):e.push(o`Phones only`),o`${e.map((n,a)=>o`${a?" \xB7 ":""}${n}`)}`}function Rs(s,t,e){let n=s.admin,a=s.ui.playing===e.name,i=s.ui.help===e.name,r=s.ui.rename===e.name,p=s.ui.confirm===e.name,c=t.help.iphone;return o`<div class="item"><div class="row snd">
      <button
        class="pl"
        aria-label="${a?"Stop":"Play"} ${e.name}"
        ?disabled=${!e.url}
        @click=${()=>s.play(e.name,e.url)}
      >
        ${v(a?"pause":"play")}
      </button>
      <div class="rl">
        ${r?o`<input
              class="in"
              aria-label="New name for ${e.name}"
              .value=${e.name}
              @keydown=${d=>{d.key==="Enter"&&zt(s,e,d.target.value),d.key==="Escape"&&s.setUi("rename",null)}}
            />
            <div class="exp-btns">
              <button
                class="btn"
                @click=${d=>{let l=d.target.closest(".rl")?.querySelector("input");zt(s,e,l?.value??"")}}
              >
                Rename
              </button>
              <button class="btn ghost" @click=${()=>s.setUi("rename",null)}>Cancel</button>
            </div>
            ${c?o`<div class="s">${ae(c.rename_note)}</div>`:u}`:o`<span class="pn">${e.name}</span>
              <span class="s">${Ps(e,t)}</span>`}
        ${p?o`<div class="exp-btns">
              <button class="btn danger-btn" @click=${()=>{Es(s,e)}}>Delete the file</button>
              <button class="btn ghost" @click=${()=>s.setUi("confirm",null)}>Keep</button>
            </div>`:u}
        ${c&&!r?o`<button
              class="lnk small"
              aria-expanded=${i?"true":"false"}
              @click=${()=>s.setUi("help",i?null:e.name)}
            >
              Put it on an iPhone ${v(i?"up":"down")}
            </button>`:u}
      </div>
      ${n&&!r?o`<button class="ib" aria-label="Rename ${e.name}" @click=${()=>s.setUi("rename",e.name)}>
              ${v("edit")}
            </button>
            <button class="ib" aria-label="Delete ${e.name}" @click=${()=>s.setUi("confirm",e.name)}>
              ${v("trash")}
            </button>`:u}
    </div>
    ${i&&c&&!r?o`<div class="help">
          <b>Put it on an iPhone</b>
          ${e.iphone_ok?u:o`<p class="warn">This format plays the default sound on an iPhone.</p>`}
          <a class="btn small" href=${e.url} download=${e.name}>${v("download")} Download</a>
          ${ae(c)}
        </div>`:u}</div>`}function Cs(s,t){let e=Object.keys(t.types).map(r=>r.replace(".","")),n=[...Object.keys(t.types),"audio/*"].join(","),a=typeof s.ui.uploading=="string",i=r=>{r?.length&&Ts(s,t,[...r])};return o`<label
    class="up ${s.ui.drag?"drag":""}"
    @dragover=${r=>{r.preventDefault(),s.ui.drag||s.setUi("drag",!0)}}
    @dragleave=${()=>s.setUi("drag",!1)}
    @drop=${r=>{r.preventDefault(),s.setUi("drag",!1),i(r.dataTransfer?.files)}}
  >
    ${v("upload")}
    <span class="rl">
      <b>${a?`Uploading ${s.ui.uploading}\u2026`:"Upload a sound"}</b>
      <span class="s">${e.join(", ")} · up to 20 MB</span>
    </span>
    <input
      type="file"
      class="vh"
      accept=${n}
      multiple
      ?disabled=${a}
      @change=${r=>{let p=r.target;i(p.files),p.value=""}}
    />
  </label>`}async function Wt(s,t){await s.call("wakeup/hub/update",{changes:{typed:t}})}function Ms(s,t){let e=s.snapshot?.hub.typed??t.typed,n=s.ui.addTyped===!0,a=r=>{let p=r?.value.trim();p&&!e.includes(p)&&Wt(s,[...e,p]),s.setUi("addTyped",!1)},i=Object.entries(t.help).filter(([r])=>r!=="iphone");return o`${f("Sounds already on the phones",s.admin?o`<button class="lnk" @click=${()=>s.setUi("addTyped",!n)}>${v("plus")} Add name</button>`:u)}
    <div class="card pad">
      <div class="chips">
        ${e.map(r=>o`<span class="rep">
              ${r}
              ${s.admin?o`<button
                    class="x"
                    aria-label="Remove ${r}"
                    @click=${()=>{Wt(s,e.filter(p=>p!==r))}}
                  >
                    ${v("close")}
                  </button>`:u}
            </span>`)}
        ${e.length?u:o`<span class="s">None yet.</span>`}
      </div>
      ${n?o`<div class="addline">
            <input
              class="in"
              aria-label="Name of a sound on the phones"
              placeholder="Name as on the phone"
              @keydown=${r=>{r.key==="Enter"&&a(r.target),r.key==="Escape"&&s.setUi("addTyped",!1)}}
            />
            <button
              class="btn"
              @click=${r=>a(r.target.parentElement?.querySelector("input"))}
            >
              Add
            </button>
          </div>`:u}
      <div class="s helptext">${i.map(([,r])=>ae(r))}</div>
    </div>`}function Dt(s,t){let e=s.sounds;return e?o`
    ${e.reason_text?o`<div class="hint warnbox">${e.reason_text}</div>`:u}
    ${s.admin&&e.media_ok&&e.folder_id?Cs(s,e):u}
    ${e.media_ok?o`${f("In the Wake-up folder",o`<span class="lnk plain">${e.files.length} ${e.files.length===1?"sound":"sounds"}</span>`)}
          <div class="card">
            ${e.files.map(n=>Rs(s,e,n))}
            ${e.files.length?u:o`<div class="row s">No sounds in the folder yet.</div>`}
          </div>`:u}
    ${Ms(s,e)}
  `:o`<div class="empty">Loading sounds…</div>`}var zs={name:"Wake lights",way:"lights",lights:[],light_areas:[],turn_off:[],only_when:[],brightness_pct:100,color_temp_kelvin:4e3,transition:30,fade:!0,fade_start_pct:1,fade_end_pct:100,fade_start_kelvin:2200,fade_end_kelvin:4e3,fade_minutes:30};function ie(s,t){let e=s.targets;return e?t==="areas"?e.areas.map(n=>({value:n.id,label:n.name})):e[t].map(n=>({value:n.entity,label:n.name})):[]}function He(s,t){return s.find(e=>e.value===t)?.label??t}function Ws(s,t){if(t.way==="script")return`Runs ${He(ie(s,"scripts"),t.script??"a script")}`;let e=t.lights?.length??0,n=t.light_areas?.length??0,a=[[e?`${e} light${e===1?"":"s"}`:"",n?`${n} area${n===1?"":"s"}`:""].filter(Boolean).join(", ")||"No lights yet"];return a.push(t.fade?`sunrise ${t.fade_minutes??30} min`:`${t.brightness_pct??100} %`),a.join(" \xB7 ")}function ge(s,t,e,n){let a=e.filter(i=>!t.includes(i.value));return o`<span class="lbl">${s}</span>
    <div class="chips">
      ${t.map(i=>o`<span class="rep">
            ${He(e,i)}
            <button class="x" aria-label="Remove ${He(e,i)}" @click=${()=>n(t.filter(r=>r!==i))}>
              ${v("close")}
            </button>
          </span>`)}
    </div>
    ${a.length?$("",[{value:"",label:`Add to ${s.toLowerCase()}\u2026`},...a],i=>i&&n([...t,i]),s):u}`}function Ds(s,t,e){s.groupDraft={...t,config:{...t.config,...e}}}async function Ne(s,t,e){return!!await s.call("wakeup/groups/set",{person:t.id,groups:e})}function Ls(s,t,e){let n=e.config,a=l=>Ds(s,e,l),i=t.groups.map(l=>l.config),r=async()=>{let l=e.index===null?[...i,n]:i.map((h,g)=>g===e.index?n:h);await Ne(s,t,l)&&(s.groupDraft=null,s.toast(`Saved ${n.name}`))},p=async()=>{e.index!==null&&await Ne(s,t,i.filter((l,h)=>h!==e.index))&&(s.groupDraft=null,s.undo(`Removed ${n.name}`,()=>{Ne(s,t,i)}))},c=ie(s,"lights"),d=ie(s,"entities");return o`<div class="card form" role="group" aria-label="Wake group">
    <div class="f">
      <label class="lbl" for="g-name">Name</label>
      <input id="g-name" class="in" .value=${n.name} @input=${l=>a({name:l.target.value})} />
    </div>
    <div class="f">
      <span class="lbl">Way</span>
      ${x([{value:"lights",label:"Wake-up sets the lights"},{value:"script",label:"A script"}],n.way,l=>a({way:l}),"Way")}
    </div>
    ${n.way==="script"?o`<div class="f">
          <span class="lbl">Script</span>
          ${$(n.script??"",[{value:"",label:"Choose a script"},...ie(s,"scripts")],l=>a({script:l}),"Script")}
        </div>`:o`<div class="f">
            ${ge("Lights",n.lights??[],c,l=>a({lights:l}))}
            ${ge("Areas",n.light_areas??[],ie(s,"areas"),l=>a({light_areas:l}))}
          </div>
          <div class="f row0">
            <span class="lbl">Sunrise fade</span>
            ${w(!!n.fade,"Sunrise fade",l=>a({fade:l}))}
          </div>
          ${n.fade?o`<div class="f grid2">
                <span class="s">Start brightness</span>
                ${b(n.fade_start_pct??1,"Start brightness",1,100,5,l=>a({fade_start_pct:l}),"%")}
                <span class="s">End brightness</span>
                ${b(n.fade_end_pct??100,"End brightness",1,100,5,l=>a({fade_end_pct:l}),"%")}
                <span class="s">Start colour</span>
                ${b(n.fade_start_kelvin??2200,"Start colour",2e3,6500,100,l=>a({fade_start_kelvin:l}),"K")}
                <span class="s">End colour</span>
                ${b(n.fade_end_kelvin??4e3,"End colour",2e3,6500,100,l=>a({fade_end_kelvin:l}),"K")}
                <span class="s">Fade over</span>
                ${b(n.fade_minutes??30,"Fade minutes",1,120,5,l=>a({fade_minutes:l}),"min")}
              </div>`:o`<div class="f grid2">
                <span class="s">Brightness</span>
                ${b(n.brightness_pct??100,"Brightness",1,100,5,l=>a({brightness_pct:l}),"%")}
                <span class="s">Colour</span>
                ${b(n.color_temp_kelvin??4e3,"Colour",2e3,6500,100,l=>a({color_temp_kelvin:l}),"K")}
                <span class="s">Transition</span>
                ${b(n.transition??30,"Transition",0,600,10,l=>a({transition:l}),"s")}
              </div>`}`}
    <div class="f">
      ${ge("Turn off",n.turn_off??[],d,l=>a({turn_off:l}))}
      ${ge("Only when",n.only_when??[],d,l=>a({only_when:l}))}
      <div class="s">Only when: the group wakes only while each of these is on.</div>
    </div>
    <div class="f exp-btns">
      <button class="btn" @click=${()=>{r()}}>Save</button>
      <button class="btn ghost" @click=${()=>s.groupDraft=null}>Cancel</button>
      ${e.index!==null?o`<span class="grow"></span><button class="btn ghost danger-text" @click=${()=>{p()}}>Remove</button>`:u}
    </div>
  </div>`}function Us(s,t,e){let n=`wake_on:${t.id}`,a=s.val(n,t.on);return o`<div class="row dev ${a?"":"off"}">
    <button
      class="rowbtn devbtn"
      ?disabled=${!s.admin}
      aria-label="Edit ${t.config.name}"
      @click=${()=>{s.groupDraft={index:e,config:{...t.config}},s.loadTargets()}}
    >
      <span class="dk">${v(t.config.way==="script"?"script":"sun")}</span>
      <span class="rl">
        <span class="pn">${t.config.name}</span>
        <span class="s">${Ws(s,t.config)}</span>
        ${t.fading?o`<span class="s2 acc">Sunrise fade running now</span>`:u}
      </span>
    </button>
    ${w(a,`${t.config.name} wakes`,i=>{s.setSettings({wake_on:{[t.id]:i}},n,i)})}
  </div>`}function Ns(s,t){let e=t.sensors,n=s.admin,a=e.sensors.map(c=>c.entity),i=(c,d)=>{s.call("wakeup/sensors/set",{person:t.id,asleep_sensors:c,asleep_mode:d})},r=t.asleep===null?"unknown":t.asleep?"yes":"no",p=(s.targets?.binary_sensors??[]).filter(c=>!a.includes(c.entity));return o`${f("Asleep sensors",o`<span class="note">Asleep now: ${r}${t.asleep_assumed?" (assumed)":""}</span>`)}
    <div class="card form">
      ${e.sensors.map(c=>{let d=`use_sensor:${c.entity}`,l=s.val(d,c.use);return o`<div class="row ${l?"":"off"}">
          <span class="rl"><span class="pn">${c.name}</span><span class="s">${c.state??"unknown"}</span></span>
          ${n?o`<button class="ib" aria-label="Remove ${c.name}" @click=${()=>i(a.filter(h=>h!==c.entity),e.asleep_mode)}>
                ${v("close")}
              </button>`:u}
          ${w(l,`Use ${c.name}`,h=>{s.setSettings({use_sensor:{[c.entity]:h}},d,h)})}
        </div>`})}
      ${e.sensors.length?u:o`<div class="row s">No asleep sensor: alarms ring as if asleep.</div>`}
      <div class="f">
        <span class="lbl">Asleep when</span>
        ${x([{value:"any",label:"Any sensor says asleep",disabled:!n},{value:"all",label:"All sensors say asleep",disabled:!n}],e.asleep_mode,c=>i(a,c),"Asleep when")}
      </div>
      ${n&&p.length?o`<div class="f">
            ${$("",[{value:"",label:"Add a sensor\u2026"},...p.map(c=>({value:c.entity,label:c.name}))],c=>c&&i([...a,c],e.asleep_mode),"Add a sensor")}
          </div>`:u}
    </div>`}function Lt(s,t){let e=s.groupDraft;return o`
    ${f(`Wake groups for ${t.name}`,s.admin&&!e?o`<button
            class="lnk"
            @click=${()=>{s.groupDraft={index:null,config:{...zs}},s.loadTargets()}}
          >
            + Add group
          </button>`:u)}
    ${e?Ls(s,t,e):t.groups.length?o`<div class="card">${t.groups.map((n,a)=>Us(s,n,a))}</div>`:o`<div class="card pad s">No wake group: alarms do not change any light.</div>`}
    <div class="hint">
      Wake groups start ${t.settings.lights_lead} min before an alarm (Person tab, lights lead).
    </div>
    ${Ns(s,t)}
  `}var Hs=[...Array.from({length:12},(s,t)=>String((t+1)*5)).map(s=>({value:s,label:`${s} min`})),{value:"indefinite",label:"Indefinite"}];function je(s,t,e){return s.val(e,t.settings[e])}function Oe(s,t,e,n,a=""){let i=je(s,t,e);return o`<div class="f row0">
    <span class="rl"><span class="pn">${n}</span>${a?o`<span class="s">${a}</span>`:u}</span>
    ${w(i,n,r=>{s.setSettings({[e]:r},e,r)})}
  </div>`}function we(s,t,e,n,a,i,r,p){let c=je(s,t,e);return o`<div class="f row0">
    <span class="pn">${n}</span>
    ${b(c,n,a,i,r,d=>{s.setSettings({[e]:d},e,d)},p)}
  </div>`}function Os(s){let t=s.snapshot;if(!t)return o``;let e=s.admin,n=s.ui.scope??(t.appearance.me||!e?"me":"home"),a=s.pending.appearance??(n==="me"?t.appearance.me??t.appearance.home:t.appearance.home),i=(c,d)=>{let l={accent:c,mode:d};(n==="me"||!t.appearance.me)&&(s.pending={...s.pending,appearance:l}),s.call("wakeup/appearance/set",{scope:n,accent:c,mode:d})},r=Q.test(a.accent)&&!We.some(c=>c.accent===a.accent),p=Q.test(a.accent)?a.accent:ut;return o`${f("Look of the view")}
    <div class="card form">
      <div class="f">
        <span class="lbl">Colour</span>
        <div class="sws" role="radiogroup" aria-label="Colour">
          ${We.map(c=>o`<button
                class="sw ${c.accent===a.accent?"on":""}"
                role="radio"
                aria-checked=${c.accent===a.accent?"true":"false"}
                @click=${()=>i(c.accent,a.mode)}
              >
                <i style="background: ${c.color}"></i><b>${c.label}</b>
              </button>`)}
        </div>
        <div class="in custom ${r?"on":""}">
          <label for="wk-hex">Custom</label>
          <span class="grow"></span>
          <input
            id="wk-hex"
            class="hex num"
            .value=${p.toUpperCase()}
            maxlength="7"
            spellcheck="false"
            aria-label="Custom colour, hex"
            @change=${c=>{let d=c.target.value.trim(),l=d.startsWith("#")?d:`#${d}`;Q.test(l)?i(l.toLowerCase(),a.mode):s.toast("Use a colour like #03A9F4")}}
          />
          <input
            type="color"
            class="colorpick"
            .value=${p}
            aria-label="Pick a custom colour"
            @change=${c=>i(c.target.value,a.mode)}
          />
        </div>
        <div class="s">Theme follows the primary colour of your Home Assistant theme.</div>
      </div>
      <div class="f">
        <span class="lbl">Use it for</span>
        ${x([{value:"home",label:"Everyone (home default)",disabled:!e},{value:"me",label:"Only me"}],n,c=>s.setUi("scope",c),"Use it for")}
        <div class="s">The home default is set by an admin; anyone can pick their own.</div>
        ${t.appearance.me&&n==="me"?o`<button
              class="lnk"
              data-action="clear-look"
              @click=${()=>{s.pending={...s.pending,appearance:t.appearance.home},s.setUi("scope",null),s.call("wakeup/appearance/set",{scope:"me",clear:!0})}}
            >
              Use the home's colours
            </button>`:u}
      </div>
      <div class="f">
        <span class="lbl">Mode</span>
        ${x([{value:"auto",label:"Auto"},{value:"light",label:"Light"},{value:"dark",label:"Dark"}],a.mode,c=>i(a.accent,c),"Mode")}
        <div class="s">Auto follows the device, like Home Assistant: light by day, dark when the phone or screen is dark.</div>
      </div>
    </div>
    ${f("Preview")}
    <div class="card">
      <div class="row al">
        <span class="rl"><span class="t num sm">06:00</span><span class="s">Work · Sun to Thu</span></span>
        ${w(!0,"Preview switch",()=>{})}
      </div>
    </div>`}function Ut(s,t){let e=s.snapshot?.hub,n=[{value:"",label:"Home city"},...(e?.cities??[]).map(r=>({value:r.id,label:r.title}))],a=s.val("city",t.settings.city)??"",i=s.ui.removePerson===!0;return o`
    ${f(`Ringing for ${t.name}`)}
    <div class="card form">
      <div class="f row0">
        <span class="pn">Ring for</span>
        ${$(je(s,t,"ring_duration"),Hs,r=>{s.setSettings({ring_duration:r},"ring_duration",r)},"Ring for")}
      </div>
      ${we(s,t,"snooze_minutes","Snooze",1,30,1,"min")}
      ${we(s,t,"snooze_limit","Snoozes allowed",0,10,1,"")}
      ${Oe(s,t,"ring_when_unknown","Ring when asleep is unknown","When no sensor knows whether the person sleeps")}
    </div>
    ${f("Alarms on")}
    <div class="card form">
      ${Oe(s,t,"clock_alarms_on","Clock alarms")}
      ${Oe(s,t,"prayer_alarms_on","Prayer alarms")}
    </div>
    ${te(s)?o`${f("Prayer times")}
          <div class="card form">
            <div class="f row0">
              <span class="pn">City</span>
              ${$(a,n,r=>{s.setSettings({city:r||null},"city",r||null)},"City")}
            </div>
            ${["fajr","dhuhr","jummah"].map(r=>we(s,t,`offset_${r}`,`${me[r]}, minutes before`,0,120,5,"min"))}
          </div>`:u}
    ${f("Wake lights")}
    <div class="card form">${we(s,t,"lights_lead","Start before the alarm",0,60,5,"min")}</div>
    <div class="actions">
      <button class="btn" data-action="test-ring" @click=${()=>{s.testRing()}}>${v("bell")} Test ring</button>
    </div>
    ${Os(s)}
    ${s.admin?o`<div class="actions">
          ${i?o`<button
                  class="btn danger-btn"
                  @click=${async()=>{await s.call("wakeup/person/remove",{person:t.id})&&(s.chosen=null,s.setUi("removePerson",!1),s.toast(`Removed ${t.name}`))}}
                >
                  Remove ${t.name} and their alarms
                </button>
                <button class="btn ghost" @click=${()=>s.setUi("removePerson",!1)}>Keep</button>`:o`<button class="btn ghost danger-text" @click=${()=>s.setUi("removePerson",!0)}>
                ${v("trash")} Remove ${t.name} from Wake-up
              </button>`}
        </div>`:u}
  `}function Nt(s){let t=s.person,e=(s.targets?.people??[]).filter(a=>!a.added),n=s.ui.addPerson===!0;return o`
    <div class="plist" role="listbox" aria-label="People">
      ${s.people.map(a=>{let i=a.id===t?.id,r=a.next?`Next: ${a.next.name} ${y(a.next.time,s.zone)}`:"Next: No alarm set";return o`<button
          class="prow2 ${i?"sel":""}"
          role="option"
          aria-selected=${i?"true":"false"}
          @click=${()=>s.pick(a.id)}
        >
          ${O(a.name,a.picture,!0)}
          <span class="rl"><span class="pn">${a.name}</span><span class="s">${r}</span></span>
          ${i?o`<span class="dot" aria-hidden="true"></span>`:u}
        </button>`})}
    </div>
    ${s.admin?o`<button
            class="prow2 add"
            aria-expanded=${n?"true":"false"}
            @click=${()=>s.setUi("addPerson",!n)}
          >
            <span class="av big ghost">${v("plus")}</span>
            <span class="rl"><span class="pn">Add a person</span><span class="s">Admins only</span></span>
          </button>
          ${n?e.length?o`<div class="chips pad-l">
                  ${e.map(a=>o`<button
                        class="rep"
                        @click=${async()=>{let i=await s.call("wakeup/person/add",{entity:a.entity});i&&typeof i.person=="string"&&(s.targets=null,s.pick(i.person))}}
                      >
                        ${a.name}
                      </button>`)}
                </div>`:o`<div class="hint">Every person of Home Assistant has alarms already.</div>`:u}`:u}
    <div class="hint">Opened from a ringing phone or the bedside screen, the view picks the person who rings.</div>
  `}function Ht(s){let t=s.person;if(!t)return o``;let e=[...t.trash].reverse();return o`<div class="card flat">
      ${e.map(n=>o`<div class="row">
            <span class="rl">
              <span class="t num sm">${n.time}</span>
              <span class="s">${n.name||"Alarm"} · ${ve(n,s.now,s.zone)}</span>
            </span>
            <button
              class="btn ghost"
              @click=${async()=>{await s.call("wakeup/alarm/restore",{person:t.id,alarm:n.id})&&(s.sheet=t.trash.length>1?"restore":null,s.toast(`Restored ${n.name||n.time}`))}}
            >
              ${v("restore")} Restore
            </button>
          </div>`)}
    </div>
    ${e.length?u:o`<div class="hint">No deleted alarms.</div>`}`}var B=[{tab:"alarms",label:"Alarms"},{tab:"devices",label:"Devices"},{tab:"sounds",label:"Sounds"},{tab:"wake",label:"Wake"},{tab:"person",label:"Person"}],js=8e3,Is=5e3,Fs=3e4,Bs=600,Ks=560,L=class extends P{constructor(){super(...arguments);this.narrow=!1;this.isPanel=!1;this.config=null;this.snapshot=null;this.error=null;this.tab="alarms";this.chosen=null;this.sheet=null;this.draft=null;this.snack=null;this.layout="phone";this.now=Date.now();this.pending={};this.targets=null;this.sounds=null;this.ui={};this.groupDraft=null;this.onReady=()=>{this.unsubscribe||this.subscribe()};this.onWindowResize=()=>this.measure();this.onVisibility=()=>this.schedule();this.onLocation=()=>this.requestUpdate();this.audio=null}connectedCallback(){super.connectedCallback(),this.resize=new ResizeObserver(()=>this.measure()),this.resize.observe(this),window.addEventListener("resize",this.onWindowResize),window.addEventListener("location-changed",this.onLocation),window.addEventListener("popstate",this.onLocation),document.addEventListener("visibilitychange",this.onVisibility),this.subscribe(),this.schedule()}disconnectedCallback(){super.disconnectedCallback(),this.resize?.disconnect(),window.removeEventListener("resize",this.onWindowResize),window.removeEventListener("location-changed",this.onLocation),window.removeEventListener("popstate",this.onLocation),document.removeEventListener("visibilitychange",this.onVisibility),window.clearTimeout(this.timer),window.clearTimeout(this.snackTimer),this.unsubscribeAll(),this.stopAudio()}willUpdate(e){e.has("hass")&&this.hass&&this.hass.connection!==this.connection&&this.subscribe(),this.applyLook()}measure(){let e=this.getBoundingClientRect().width||window.innerWidth,n=window.innerHeight,a=e<Bs?"phone":n<Ks?"bedside":"wide";a!==this.layout&&(this.layout=a),this.setAttribute("layout",a)}schedule(){if(window.clearTimeout(this.timer),!this.isConnected||document.visibilityState==="hidden")return;this.now=Date.now();let e=6e4-this.now%6e4+50;this.timer=window.setTimeout(()=>this.schedule(),Math.min(Fs,e))}subscribe(){if(!this.hass||!this.isConnected)return;let e=this.hass.connection;if(e===this.connection&&this.unsubscribe)return;this.unsubscribeAll(),this.connection=e,e.addEventListener("ready",this.onReady);let n=e.subscribeMessage(a=>this.onSnapshot(a),{type:"wakeup/subscribe"},{resubscribe:!0});this.unsubscribe=n,n.catch(a=>{this.unsubscribe===n&&(this.unsubscribe=void 0),this.error=`Wake-up is not available: ${F(a)}`})}unsubscribeAll(){let e=this.unsubscribe;this.unsubscribe=void 0,this.connection?.removeEventListener("ready",this.onReady),this.connection=void 0,e?.then(n=>n()).catch(()=>{})}onSnapshot(e){this.error=null,!(!e.loaded&&this.snapshot)&&(this.snapshot=e,this.pending={})}async call(e,n){if(!this.hass)return null;try{return await this.hass.callWS({type:e,...n})??{}}catch(a){return this.pending={},this.toast(F(a)),null}}async setSettings(e,n,a){let i=this.person;i&&(n&&(this.pending={...this.pending,[n]:a}),await this.call("wakeup/person/update",{person:i.id,changes:e}))}val(e,n){return e in this.pending?this.pending[e]:n}setUi(e,n){this.ui={...this.ui,[e]:n}}async loadTargets(e=!1){if(!this.snapshot?.admin)return null;if(this.targets&&!e)return this.targets;let n=await this.call("wakeup/targets",{});return n&&(this.targets=n),this.targets}async loadSounds(){let e=await this.call("wakeup/sounds/list",{});e&&(this.sounds=e)}toast(e,n,a=Is){window.clearTimeout(this.snackTimer),this.snack={text:e,action:n},this.snackTimer=window.setTimeout(()=>this.snack=null,a)}undo(e,n){this.toast(e,{label:"Undo",run:n},js)}play(e,n){if(this.ui.playing===e){this.stopAudio();return}this.stopAudio();let a=new Audio(n);a.addEventListener("ended",()=>this.stopAudio()),a.play().catch(i=>{this.stopAudio(),this.toast(`Cannot play ${e}: ${F(i)}`)}),this.audio=a,this.setUi("playing",e)}stopAudio(){this.audio&&(this.audio.pause(),this.audio=null),this.ui.playing&&this.setUi("playing",null)}get people(){return this.snapshot?.people??[]}get person(){let e=this.people;if(!e.length)return;let n=new URLSearchParams(window.location.search).get("person");for(let a of[this.chosen,n,this.config?.person??null,this.snapshot?.me??null]){let i=a?e.find(r=>r.id===a):void 0;if(i)return i}return e[0]}get ringing(){let e=i=>!!i&&i.state!=="idle"&&!!i.ring;if(!this.isPanel&&!this.config?.person)return this.people.find(i=>e(i)&&i.state==="ringing")??this.people.find(i=>e(i));let a=this.person;return e(a)?a:void 0}get zone(){return this.snapshot?.hub.time_zone??Intl.DateTimeFormat().resolvedOptions().timeZone}get admin(){return!!this.snapshot?.admin}get appearance(){let e=this.snapshot?.appearance;return e?.me??e?.home??{accent:"theme",mode:"auto"}}applyLook(){let e=this.pending.appearance??this.appearance,n=e.mode==="auto"?!!this.hass?.themes?.darkMode:e.mode==="dark";this.setAttribute("scheme",n?"dark":"light"),this.toggleAttribute("fixed",e.mode!=="auto");let a=dt(e);for(let i of["--wk-chosen-accent","--wk-chosen-accent-text","--wk-chosen-snooze-text"])this.style.removeProperty(i);for(let i of a.split(";")){let[r,...p]=i.split(":");r.trim()&&p.length&&this.style.setProperty(r.trim(),p.join(":").trim())}}pick(e){this.chosen=e,this.sheet=null,this.draft=null,this.groupDraft=null,this.ui={}}openTab(e){this.tab=e,this.ui={},this.groupDraft=null,e==="sounds"&&this.loadSounds(),(e==="devices"||e==="wake")&&this.admin&&this.loadTargets()}openEditor(e){let n=this.person;if(!n)return;let a=e?n.alarms.find(p=>p.id===e):void 0,[i,r]=(a?.time??"07:00").split(":").map(p=>parseInt(p,10));this.draft={id:a?.id??null,name:a?.name??"",hour:i||0,minute:r||0,repeat:a?.repeat??"once",days:a?.days??[],sound:a?.sound??"random",enabled:a?.enabled??!0,devicesOpen:!1}}async testRing(e){let n=this.person;if(!n)return;let a={person:n.id};e&&(a.device=e),await this.call("wakeup/ring/test",a)&&this.toast("Test ring sent")}async setPrayerOffset(e,n){let a=`offset_${e}`;await this.setSettings({[a]:n},a,n)}render(){let e=this.snapshot,n=this.config?.mode==="ringing";if(!e)return n&&!this.error?u:o`<div class="app"><div class="empty">${this.error??"Loading Wake-up\u2026"}</div></div>`;let a=this.ringing;if(a)return o`${At(this,a)}${this.renderSnack()}`;if(n)return u;let i=this.person;return i?this.draft?o`${xt(this,i,this.draft)}${this.renderSnack()}`:this.layout==="bedside"&&this.tab==="alarms"?o`${$t(this,i)}${this.renderSheet()}${this.renderSnack()}`:o`<div class="app">
        ${this.renderAppBar()} ${this.renderTabs()}
        <main class="content" role="tabpanel" aria-label=${B.find(r=>r.tab===this.tab)?.label??""}>
          ${this.renderTab(i)}
        </main>
      </div>
      ${this.renderSheet()} ${this.renderSnack()}`:o`<div class="app">
          ${this.renderAppBar()}
          <div class="empty">
            No person has alarms yet.
            ${this.admin?o`<button class="btn" @click=${()=>this.openPicker()}>${v("plus")} Add a person</button>`:o`<span>An admin can add people.</span>`}
          </div>
        </div>
        ${this.renderSheet()} ${this.renderSnack()}`}renderTab(e){switch(this.tab){case"devices":return Ct(this,e);case"sounds":return Dt(this,e);case"wake":return Lt(this,e);case"person":return Ut(this,e);default:return bt(this,e)}}openPicker(){this.sheet="picker",this.admin&&this.loadTargets(!0)}renderAppBar(){let e=this.person;return o`<header class="appbar">
      ${this.isPanel&&this.narrow?o`<ha-menu-button .hass=${this.hass} .narrow=${this.narrow}></ha-menu-button>`:u}
      <h1 class="appttl">Wake-up</h1>
      ${e||this.admin?o`<button
            class="chip-sel"
            data-action="picker"
            aria-haspopup="dialog"
            aria-label="Whose alarms: ${e?.name??"nobody"}"
            @click=${()=>this.openPicker()}
          >
            ${e?O(e.name,e.picture):u}
            <span>${e?.name??"People"}</span>${v("down")}
          </button>`:u}
    </header>`}renderTabs(){return o`<nav class="tabs" role="tablist" aria-label="Wake-up" @keydown=${n=>{let a=B.findIndex(r=>r.tab===this.tab),i=n.key==="ArrowRight"?1:n.key==="ArrowLeft"?-1:0;i&&(n.preventDefault(),this.openTab(B[(a+i+B.length)%B.length].tab),this.updateComplete.then(()=>this.renderRoot.querySelector(".tab[aria-selected='true']")?.focus()))}}>
      ${B.map(n=>o`<button
            role="tab"
            class="tab ${n.tab===this.tab?"act":""}"
            data-tab=${n.tab}
            aria-selected=${n.tab===this.tab?"true":"false"}
            tabindex=${n.tab===this.tab?0:-1}
            @click=${()=>this.openTab(n.tab)}
          >
            ${n.label}
          </button>`)}
    </nav>`}renderSheet(){if(!this.sheet)return u;let e=()=>{this.sheet=null,this.ui={...this.ui,addKind:null}},n,a;return this.sheet==="picker"?(a="Whose alarms?",n=Nt(this)):this.sheet==="restore"?(a="Restore an alarm",n=Ht(this)):(a="Add a device",n=Mt(this)),o`<div class="scrim" @click=${e}></div>
      <div
        class="sheet"
        tabindex="-1"
        role="dialog"
        aria-modal="true"
        aria-label=${a}
        @keydown=${i=>i.key==="Escape"&&e()}
      >
        <div class="grab"></div>
        <div class="sh-head">
          <h2 class="sh-t">${a}</h2>
          <button class="ib" aria-label="Close" @click=${e}>${v("close")}</button>
        </div>
        ${n}
      </div>`}renderSnack(){let e=this.snack;return e?o`<div class="snack" role="status" aria-live="polite">
      <span>${e.text}</span>
      ${e.action?o`<button
            class="lnk"
            @click=${()=>{let n=e.action;this.snack=null,n?.run()}}
          >
            ${e.action.label}
          </button>`:u}
    </div>`:u}updated(e){e.has("sheet")&&this.sheet&&this.renderRoot.querySelector(".sheet")?.focus()}setConfig(e){if(!e||typeof e!="object")throw new Error("Invalid configuration");if(e.mode&&e.mode!=="full"&&e.mode!=="ringing")throw new Error('mode must be "full" or "ringing"');this.config={...e}}getCardSize(){return this.config?.mode==="ringing"?1:10}getGridOptions(){return{columns:"full",rows:"auto",min_columns:6}}static getStubConfig(){return{type:"custom:wakeup-card"}}};L.styles=[ct,lt],L.properties={hass:{attribute:!1,hasChanged:(e,n)=>!n||e?.connection!==n.connection||e?.themes?.darkMode!==n.themes?.darkMode||e?.user?.id!==n.user?.id},narrow:{type:Boolean},panel:{attribute:!1},snapshot:{state:!0},error:{state:!0},tab:{state:!0},chosen:{state:!0},sheet:{state:!0},draft:{state:!0},snack:{state:!0},layout:{state:!0},now:{state:!0},pending:{state:!0},targets:{state:!0},sounds:{state:!0},ui:{state:!0},groupDraft:{state:!0},config:{state:!0}};function F(s){if(s&&typeof s=="object"){let t=s;if(typeof t.message=="string"&&t.message)return t.message;if(typeof t.code=="string")return t.code}return String(s)}var Ie=class extends L{},Fe=class extends L{constructor(){super(...arguments);this.isPanel=!0}connectedCallback(){this.setAttribute("panel",""),super.connectedCallback()}};customElements.get("wakeup-card")||customElements.define("wakeup-card",Ie);customElements.get("wakeup-panel")||customElements.define("wakeup-panel",Fe);window.customCards=window.customCards??[];window.customCards.some(s=>s.type==="wakeup-card")||window.customCards.push({type:"wakeup-card",name:"Wake-up",description:"Wake-up alarms: clock and prayer alarms, devices, sounds and wake lights per person.",preview:!1,documentationURL:"https://github.com/The-HBA/ha-wakeup"});export{Ie as WakeupCard,Fe as WakeupPanel};
