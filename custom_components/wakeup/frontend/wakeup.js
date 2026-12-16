var ft=globalThis,ht=ft.ShadowRoot&&(ft.ShadyCSS===void 0||ft.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,Qt=Symbol(),As=new WeakMap,Ne=class{constructor(t,n,s){if(this._$cssResult$=!0,s!==Qt)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=t,this.t=n}get styleSheet(){let t=this.o,n=this.t;if(ht&&t===void 0){let s=n!==void 0&&n.length===1;s&&(t=As.get(n)),t===void 0&&((this.o=t=new CSSStyleSheet).replaceSync(this.cssText),s&&As.set(n,t))}return t}toString(){return this.cssText}},te=e=>new Ne(typeof e=="string"?e:e+"",void 0,Qt),X=(e,...t)=>{let n=e.length===1?e[0]:t.reduce((s,i,o)=>s+(a=>{if(a._$cssResult$===!0)return a.cssText;if(typeof a=="number")return a;throw Error("Value passed to 'css' function must be a 'css' function result: "+a+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(i)+e[o+1],e[0]);return new Ne(n,e,Qt)},_s=(e,t)=>{if(ht)e.adoptedStyleSheets=t.map(n=>n instanceof CSSStyleSheet?n:n.styleSheet);else for(let n of t){let s=document.createElement("style"),i=ft.litNonce;i!==void 0&&s.setAttribute("nonce",i),s.textContent=n.cssText,e.appendChild(s)}},en=ht?e=>e:e=>e instanceof CSSStyleSheet?(t=>{let n="";for(let s of t.cssRules)n+=s.cssText;return te(n)})(e):e;var{is:la,defineProperty:ca,getOwnPropertyDescriptor:da,getOwnPropertyNames:ua,getOwnPropertySymbols:fa,getPrototypeOf:ha}=Object,mt=globalThis,Ss=mt.trustedTypes,ma=Ss?Ss.emptyScript:"",pa=mt.reactiveElementPolyfillSupport,Me=(e,t)=>e,tn={toAttribute(e,t){switch(t){case Boolean:e=e?ma:null;break;case Object:case Array:e=e==null?e:JSON.stringify(e)}return e},fromAttribute(e,t){let n=e;switch(t){case Boolean:n=e!==null;break;case Number:n=e===null?null:Number(e);break;case Object:case Array:try{n=JSON.parse(e)}catch{n=null}}return n}},Cs=(e,t)=>!la(e,t),Ts={attribute:!0,type:String,converter:tn,reflect:!1,useDefault:!1,hasChanged:Cs};Symbol.metadata??=Symbol("metadata"),mt.litPropertyMetadata??=new WeakMap;var J=class extends HTMLElement{static addInitializer(t){this._$Ei(),(this.l??=[]).push(t)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(t,n=Ts){if(n.state&&(n.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(t)&&((n=Object.create(n)).wrapped=!0),this.elementProperties.set(t,n),!n.noAccessor){let s=Symbol(),i=this.getPropertyDescriptor(t,s,n);i!==void 0&&ca(this.prototype,t,i)}}static getPropertyDescriptor(t,n,s){let{get:i,set:o}=da(this.prototype,t)??{get(){return this[n]},set(a){this[n]=a}};return{get:i,set(a){let l=i?.call(this);o?.call(this,a),this.requestUpdate(t,l,s)},configurable:!0,enumerable:!0}}static getPropertyOptions(t){return this.elementProperties.get(t)??Ts}static _$Ei(){if(this.hasOwnProperty(Me("elementProperties")))return;let t=ha(this);t.finalize(),t.l!==void 0&&(this.l=[...t.l]),this.elementProperties=new Map(t.elementProperties)}static finalize(){if(this.hasOwnProperty(Me("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(Me("properties"))){let n=this.properties,s=[...ua(n),...fa(n)];for(let i of s)this.createProperty(i,n[i])}let t=this[Symbol.metadata];if(t!==null){let n=litPropertyMetadata.get(t);if(n!==void 0)for(let[s,i]of n)this.elementProperties.set(s,i)}this._$Eh=new Map;for(let[n,s]of this.elementProperties){let i=this._$Eu(n,s);i!==void 0&&this._$Eh.set(i,n)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(t){let n=[];if(Array.isArray(t)){let s=new Set(t.flat(1/0).reverse());for(let i of s)n.unshift(en(i))}else t!==void 0&&n.push(en(t));return n}static _$Eu(t,n){let s=n.attribute;return s===!1?void 0:typeof s=="string"?s:typeof t=="string"?t.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(t=>this.enableUpdating=t),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(t=>t(this))}addController(t){(this._$EO??=new Set).add(t),this.renderRoot!==void 0&&this.isConnected&&t.hostConnected?.()}removeController(t){this._$EO?.delete(t)}_$E_(){let t=new Map,n=this.constructor.elementProperties;for(let s of n.keys())this.hasOwnProperty(s)&&(t.set(s,this[s]),delete this[s]);t.size>0&&(this._$Ep=t)}createRenderRoot(){let t=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return _s(t,this.constructor.elementStyles),t}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(t=>t.hostConnected?.())}enableUpdating(t){}disconnectedCallback(){this._$EO?.forEach(t=>t.hostDisconnected?.())}attributeChangedCallback(t,n,s){this._$AK(t,s)}_$ET(t,n){let s=this.constructor.elementProperties.get(t),i=this.constructor._$Eu(t,s);if(i!==void 0&&s.reflect===!0){let o=(s.converter?.toAttribute!==void 0?s.converter:tn).toAttribute(n,s.type);this._$Em=t,o==null?this.removeAttribute(i):this.setAttribute(i,o),this._$Em=null}}_$AK(t,n){let s=this.constructor,i=s._$Eh.get(t);if(i!==void 0&&this._$Em!==i){let o=s.getPropertyOptions(i),a=typeof o.converter=="function"?{fromAttribute:o.converter}:o.converter?.fromAttribute!==void 0?o.converter:tn;this._$Em=i;let l=a.fromAttribute(n,o.type);this[i]=l??this._$Ej?.get(i)??l,this._$Em=null}}requestUpdate(t,n,s,i=!1,o){if(t!==void 0){let a=this.constructor;if(i===!1&&(o=this[t]),s??=a.getPropertyOptions(t),!((s.hasChanged??Cs)(o,n)||s.useDefault&&s.reflect&&o===this._$Ej?.get(t)&&!this.hasAttribute(a._$Eu(t,s))))return;this.C(t,n,s)}this.isUpdatePending===!1&&(this._$ES=this._$EP())}C(t,n,{useDefault:s,reflect:i,wrapped:o},a){s&&!(this._$Ej??=new Map).has(t)&&(this._$Ej.set(t,a??n??this[t]),o!==!0||a!==void 0)||(this._$AL.has(t)||(this.hasUpdated||s||(n=void 0),this._$AL.set(t,n)),i===!0&&this._$Em!==t&&(this._$Eq??=new Set).add(t))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(n){Promise.reject(n)}let t=this.scheduleUpdate();return t!=null&&await t,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(let[i,o]of this._$Ep)this[i]=o;this._$Ep=void 0}let s=this.constructor.elementProperties;if(s.size>0)for(let[i,o]of s){let{wrapped:a}=o,l=this[i];a!==!0||this._$AL.has(i)||l===void 0||this.C(i,void 0,o,l)}}let t=!1,n=this._$AL;try{t=this.shouldUpdate(n),t?(this.willUpdate(n),this._$EO?.forEach(s=>s.hostUpdate?.()),this.update(n)):this._$EM()}catch(s){throw t=!1,this._$EM(),s}t&&this._$AE(n)}willUpdate(t){}_$AE(t){this._$EO?.forEach(n=>n.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(t)),this.updated(t)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(t){return!0}update(t){this._$Eq&&=this._$Eq.forEach(n=>this._$ET(n,this[n])),this._$EM()}updated(t){}firstUpdated(t){}};J.elementStyles=[],J.shadowRootOptions={mode:"open"},J[Me("elementProperties")]=new Map,J[Me("finalized")]=new Map,pa?.({ReactiveElement:J}),(mt.reactiveElementVersions??=[]).push("2.1.2");var cn=globalThis,Es=e=>e,pt=cn.trustedTypes,Ps=pt?pt.createPolicy("lit-html",{createHTML:e=>e}):void 0,zs="$lit$",ne=`lit$${Math.random().toFixed(9).slice(2)}$`,Is="?"+ne,ga=`<${Is}>`,he=document,Ie=()=>he.createComment(""),Le=e=>e===null||typeof e!="object"&&typeof e!="function",dn=Array.isArray,va=e=>dn(e)||typeof e?.[Symbol.iterator]=="function",nn=`[ 	
\f\r]`,ze=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,Ds=/-->/g,Ws=/>/g,ue=RegExp(`>|${nn}(?:([^\\s"'>=/]+)(${nn}*=${nn}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`,"g"),Rs=/'/g,Ns=/"/g,Ls=/^(?:script|style|textarea|title)$/i,un=e=>(t,...n)=>({_$litType$:e,strings:t,values:n}),r=un(1),b=un(2),wc=un(3),me=Symbol.for("lit-noChange"),f=Symbol.for("lit-nothing"),Ms=new WeakMap,fe=he.createTreeWalker(he,129);function Os(e,t){if(!dn(e)||!e.hasOwnProperty("raw"))throw Error("invalid template strings array");return Ps!==void 0?Ps.createHTML(t):t}var wa=(e,t)=>{let n=e.length-1,s=[],i,o=t===2?"<svg>":t===3?"<math>":"",a=ze;for(let l=0;l<n;l++){let c=e[l],d,h,u=-1,m=0;for(;m<c.length&&(a.lastIndex=m,h=a.exec(c),h!==null);)m=a.lastIndex,a===ze?h[1]==="!--"?a=Ds:h[1]!==void 0?a=Ws:h[2]!==void 0?(Ls.test(h[2])&&(i=RegExp("</"+h[2],"g")),a=ue):h[3]!==void 0&&(a=ue):a===ue?h[0]===">"?(a=i??ze,u=-1):h[1]===void 0?u=-2:(u=a.lastIndex-h[2].length,d=h[1],a=h[3]===void 0?ue:h[3]==='"'?Ns:Rs):a===Ns||a===Rs?a=ue:a===Ds||a===Ws?a=ze:(a=ue,i=void 0);let p=a===ue&&e[l+1].startsWith("/>")?" ":"";o+=a===ze?c+ga:u>=0?(s.push(d),c.slice(0,u)+zs+c.slice(u)+ne+p):c+ne+(u===-2?l:p)}return[Os(e,o+(e[n]||"<?>")+(t===2?"</svg>":t===3?"</math>":"")),s]},Oe=class e{constructor({strings:t,_$litType$:n},s){let i;this.parts=[];let o=0,a=0,l=t.length-1,c=this.parts,[d,h]=wa(t,n);if(this.el=e.createElement(d,s),fe.currentNode=this.el.content,n===2||n===3){let u=this.el.content.firstChild;u.replaceWith(...u.childNodes)}for(;(i=fe.nextNode())!==null&&c.length<l;){if(i.nodeType===1){if(i.hasAttributes())for(let u of i.getAttributeNames())if(u.endsWith(zs)){let m=h[a++],p=i.getAttribute(u).split(ne),v=/([.?@])?(.*)/.exec(m);c.push({type:1,index:o,name:v[2],strings:p,ctor:v[1]==="."?on:v[1]==="?"?an:v[1]==="@"?rn:xe}),i.removeAttribute(u)}else u.startsWith(ne)&&(c.push({type:6,index:o}),i.removeAttribute(u));if(Ls.test(i.tagName)){let u=i.textContent.split(ne),m=u.length-1;if(m>0){i.textContent=pt?pt.emptyScript:"";for(let p=0;p<m;p++)i.append(u[p],Ie()),fe.nextNode(),c.push({type:2,index:++o});i.append(u[m],Ie())}}}else if(i.nodeType===8)if(i.data===Is)c.push({type:2,index:o});else{let u=-1;for(;(u=i.data.indexOf(ne,u+1))!==-1;)c.push({type:7,index:o}),u+=ne.length-1}o++}}static createElement(t,n){let s=he.createElement("template");return s.innerHTML=t,s}};function ye(e,t,n=e,s){if(t===me)return t;let i=s!==void 0?n._$Co?.[s]:n._$Cl,o=Le(t)?void 0:t._$litDirective$;return i?.constructor!==o&&(i?._$AO?.(!1),o===void 0?i=void 0:(i=new o(e),i._$AT(e,n,s)),s!==void 0?(n._$Co??=[])[s]=i:n._$Cl=i),i!==void 0&&(t=ye(e,i._$AS(e,t.values),i,s)),t}var sn=class{constructor(t,n){this._$AV=[],this._$AN=void 0,this._$AD=t,this._$AM=n}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(t){let{el:{content:n},parts:s}=this._$AD,i=(t?.creationScope??he).importNode(n,!0);fe.currentNode=i;let o=fe.nextNode(),a=0,l=0,c=s[0];for(;c!==void 0;){if(a===c.index){let d;c.type===2?d=new Ue(o,o.nextSibling,this,t):c.type===1?d=new c.ctor(o,c.name,c.strings,this,t):c.type===6&&(d=new ln(o,this,t)),this._$AV.push(d),c=s[++l]}a!==c?.index&&(o=fe.nextNode(),a++)}return fe.currentNode=he,i}p(t){let n=0;for(let s of this._$AV)s!==void 0&&(s.strings!==void 0?(s._$AI(t,s,n),n+=s.strings.length-2):s._$AI(t[n])),n++}},Ue=class e{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(t,n,s,i){this.type=2,this._$AH=f,this._$AN=void 0,this._$AA=t,this._$AB=n,this._$AM=s,this.options=i,this._$Cv=i?.isConnected??!0}get parentNode(){let t=this._$AA.parentNode,n=this._$AM;return n!==void 0&&t?.nodeType===11&&(t=n.parentNode),t}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(t,n=this){t=ye(this,t,n),Le(t)?t===f||t==null||t===""?(this._$AH!==f&&this._$AR(),this._$AH=f):t!==this._$AH&&t!==me&&this._(t):t._$litType$!==void 0?this.$(t):t.nodeType!==void 0?this.T(t):va(t)?this.k(t):this._(t)}O(t){return this._$AA.parentNode.insertBefore(t,this._$AB)}T(t){this._$AH!==t&&(this._$AR(),this._$AH=this.O(t))}_(t){this._$AH!==f&&Le(this._$AH)?this._$AA.nextSibling.data=t:this.T(he.createTextNode(t)),this._$AH=t}$(t){let{values:n,_$litType$:s}=t,i=typeof s=="number"?this._$AC(t):(s.el===void 0&&(s.el=Oe.createElement(Os(s.h,s.h[0]),this.options)),s);if(this._$AH?._$AD===i)this._$AH.p(n);else{let o=new sn(i,this),a=o.u(this.options);o.p(n),this.T(a),this._$AH=o}}_$AC(t){let n=Ms.get(t.strings);return n===void 0&&Ms.set(t.strings,n=new Oe(t)),n}k(t){dn(this._$AH)||(this._$AH=[],this._$AR());let n=this._$AH,s,i=0;for(let o of t)i===n.length?n.push(s=new e(this.O(Ie()),this.O(Ie()),this,this.options)):s=n[i],s._$AI(o),i++;i<n.length&&(this._$AR(s&&s._$AB.nextSibling,i),n.length=i)}_$AR(t=this._$AA.nextSibling,n){for(this._$AP?.(!1,!0,n);t!==this._$AB;){let s=Es(t).nextSibling;Es(t).remove(),t=s}}setConnected(t){this._$AM===void 0&&(this._$Cv=t,this._$AP?.(t))}},xe=class{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(t,n,s,i,o){this.type=1,this._$AH=f,this._$AN=void 0,this.element=t,this.name=n,this._$AM=i,this.options=o,s.length>2||s[0]!==""||s[1]!==""?(this._$AH=Array(s.length-1).fill(new String),this.strings=s):this._$AH=f}_$AI(t,n=this,s,i){let o=this.strings,a=!1;if(o===void 0)t=ye(this,t,n,0),a=!Le(t)||t!==this._$AH&&t!==me,a&&(this._$AH=t);else{let l=t,c,d;for(t=o[0],c=0;c<o.length-1;c++)d=ye(this,l[s+c],n,c),d===me&&(d=this._$AH[c]),a||=!Le(d)||d!==this._$AH[c],d===f?t=f:t!==f&&(t+=(d??"")+o[c+1]),this._$AH[c]=d}a&&!i&&this.j(t)}j(t){t===f?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,t??"")}},on=class extends xe{constructor(){super(...arguments),this.type=3}j(t){this.element[this.name]=t===f?void 0:t}},an=class extends xe{constructor(){super(...arguments),this.type=4}j(t){this.element.toggleAttribute(this.name,!!t&&t!==f)}},rn=class extends xe{constructor(t,n,s,i,o){super(t,n,s,i,o),this.type=5}_$AI(t,n=this){if((t=ye(this,t,n,0)??f)===me)return;let s=this._$AH,i=t===f&&s!==f||t.capture!==s.capture||t.once!==s.once||t.passive!==s.passive,o=t!==f&&(s===f||i);i&&this.element.removeEventListener(this.name,this,s),o&&this.element.addEventListener(this.name,this,t),this._$AH=t}handleEvent(t){typeof this._$AH=="function"?this._$AH.call(this.options?.host??this.element,t):this._$AH.handleEvent(t)}},ln=class{constructor(t,n,s){this.element=t,this.type=6,this._$AN=void 0,this._$AM=n,this.options=s}get _$AU(){return this._$AM._$AU}_$AI(t){ye(this,t)}};var ka=cn.litHtmlPolyfillSupport;ka?.(Oe,Ue),(cn.litHtmlVersions??=[]).push("3.3.3");var Us=(e,t,n)=>{let s=n?.renderBefore??t,i=s._$litPart$;if(i===void 0){let o=n?.renderBefore??null;s._$litPart$=i=new Ue(t.insertBefore(Ie(),o),o,void 0,n??{})}return i._$AI(e),i};var fn=globalThis,j=class extends J{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){let t=super.createRenderRoot();return this.renderOptions.renderBefore??=t.firstChild,t}update(t){let n=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(t),this._$Do=Us(n,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return me}};j._$litElement$=!0,j.finalized=!0,fn.litElementHydrateSupport?.({LitElement:j});var ba=fn.litElementPolyfillSupport;ba?.({LitElement:j});(fn.litElementVersions??=[]).push("4.2.2");var gt=X`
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
  .links.su-add {
    gap: var(--wk-s4);
    margin-top: var(--wk-s2);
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
  /* v0.6 (P6.S6): a skipped ring under the next alarm ("Skipped: Fajr 04:31 tomorrow  Undo"). */
  .hero-k {
    grid-column: 1 / 3;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--wk-s2);
    margin-top: var(--wk-s2);
    font-size: var(--wk-fs-2);
    color: var(--wk-text-2);
  }
  .hero-k .lnk {
    flex: none;
  }
  /* v0.6: a running countdown's chips under the time ("18:42 left", "+ 5 min", "Cancel"). */
  .cdchips {
    grid-column: 1 / 3;
    margin-top: var(--wk-s2);
  }
  .cdleft {
    font-variant-numeric: tabular-nums;
  }
  .cdleft svg {
    width: var(--wk-icon-s);
    height: var(--wk-icon-s);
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
  /* v0.6: what rang a timer alarm ("Pasta: Kitchen speaker finished"). */
  .r-det {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: var(--wk-s2);
    margin-top: var(--wk-s2);
    font-size: var(--wk-fs-name);
    font-weight: 500;
    text-align: center;
  }
  .r-det svg {
    flex: none;
    width: var(--wk-icon);
    height: var(--wk-icon);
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
  /* v0.6 (P6.S6): the Ringing dashboard card: the ringing screen inside the card, smaller. */
  .ring.in-card {
    position: relative;
    inset: auto;
    z-index: auto;
    padding: var(--wk-s4);
    border-radius: var(--wk-radius);
    box-shadow: var(--wk-shadow);
  }
  .ring.in-card .r-time {
    font-size: var(--wk-fs-ring-card);
    margin-top: var(--wk-s3);
  }
  .ring.in-card .r-btns {
    gap: var(--wk-s3);
    padding-top: var(--wk-s4);
  }
  .ring.in-card .r-snz,
  .ring.in-card .r-stop.big {
    height: var(--wk-h-snooze-card);
  }
  .ring.in-card .r-stop {
    height: var(--wk-h-stop-card);
  }
  .ring.in-card .r-foot {
    margin-top: var(--wk-s3);
  }
  .ring :focus-visible {
    outline-color: var(--wk-ring-text);
  }
  .ring.wide {
    display: grid;
    container-type: inline-size;
    grid-template-columns: minmax(0, 1fr) min(var(--wk-ring-btns-bed), var(--wk-ring-btns-share));
    grid-template-rows: auto 1fr auto auto auto;
    column-gap: var(--wk-s6);
    align-items: center;
    padding: var(--wk-s5) var(--wk-s6);
  }
  .ring.wide .r-top,
  .ring.wide .r-time,
  .ring.wide .r-sub,
  .ring.wide .r-det,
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
  .ring.wide .r-det {
    justify-content: flex-start;
  }
  .ring.wide .r-btns {
    grid-column: 2;
    grid-row: 1 / 6;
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
  /* v0.6.2: a time box with arrows above and below for a mouse or trackpad (hidden on touch). */
  .tcol {
    display: inline-flex;
    flex-direction: column;
    align-items: center;
  }
  .tarrow {
    display: none;
    width: var(--wk-box-w);
    justify-content: center;
    padding: var(--wk-s1) 0;
    color: var(--wk-text-2);
    border-radius: var(--wk-radius-s);
  }
  .tarrow:hover {
    color: var(--wk-text);
    background: var(--wk-surface-2);
  }
  .mouse-only {
    display: none;
  }
  @media (hover: hover) and (pointer: fine) {
    .tarrow {
      display: flex;
    }
    .mouse-only {
      display: block;
    }
    .touch-only {
      display: none;
    }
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
  /* v0.6.1: a label that never wraps beside its select */
  .pn.keep {
    flex: none;
    white-space: nowrap;
  }
  /* v0.6.1: sounds only on the devices, each with its length. */
  .typedrows {
    display: flex;
    flex-direction: column;
    gap: var(--wk-s2);
    margin-bottom: var(--wk-s2);
  }
  .typedrow {
    display: flex;
    align-items: center;
    gap: var(--wk-s3);
    min-height: var(--wk-touch);
  }
  .typedrow .pn {
    flex: 1;
    min-width: 0;
    overflow-wrap: anywhere;
  }
  .typedlen {
    display: inline-flex;
    align-items: center;
    gap: var(--wk-s2);
  }
  .typedlen .in.num {
    width: 5.5em;
  }
  /* v0.6.1: an open section is one card: its title row, then its body with the inner cards flat. */
  .foldbox {
    margin-top: var(--wk-s3);
  }
  .foldbox > .foldtop {
    padding-top: var(--wk-s2);
    padding-bottom: var(--wk-s2);
    border-bottom: var(--wk-hair) solid var(--wk-divider);
  }
  .foldbox > .foldtop .foldh {
    justify-content: center;
    align-items: flex-start;
    text-align: left;
    color: inherit;
  }
  .foldbox > .foldtop .foldi {
    flex: none;
    color: var(--wk-text-2);
    background: none;
  }
  .foldbox > .card {
    box-shadow: none;
    border-radius: 0;
    background: transparent;
    margin: 0;
  }
  .foldbox > .card + .card,
  .foldbox > .card + .hint + .card {
    border-top: var(--wk-hair) solid var(--wk-divider);
  }
  .foldbox > .hint {
    margin: var(--wk-s2) var(--wk-s4) var(--wk-s3);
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
  /* v0.6.2: a section title followed by a card is that card's header, not text on the background. */
  .sec:has(+ .card) {
    margin: var(--wk-s4) 0 0;
    min-height: 0;
    padding: var(--wk-s2) var(--wk-s4);
    background: var(--wk-surface);
    border-radius: var(--wk-radius) var(--wk-radius) 0 0;
    border-bottom: var(--wk-hair) solid var(--wk-divider);
    box-shadow: var(--wk-shadow);
  }
  :host([cols]) .editor .ecol .sec:has(+ .card) {
    margin-top: var(--wk-s2);
  }
  /* A section title folds its card on a phone (v0.6.2); big screens show every card. */
  .sech {
    flex: 1;
    display: flex;
  }
  .secfold {
    font: inherit;
    letter-spacing: inherit;
    text-transform: inherit;
    display: inline-flex;
    align-items: center;
    gap: var(--wk-s2);
    flex: 1;
    text-align: left;
    color: inherit;
  }
  .secfold .ic {
    width: var(--wk-icon-s);
    height: var(--wk-icon-s);
    color: var(--wk-text-2);
    transform: rotate(180deg);
    transition: transform 0.15s;
  }
  :host(:not([cols])) .sec:has(+ .card) .secfold {
    min-height: var(--wk-touch);
  }
  .sec.closed .secfold .ic {
    transform: none;
  }
  .sec:not(:has(+ .card)) .secfold .ic,
  .sec:has(+ .card :is(.warn, .mrow, .warnbox)) .secfold .ic {
    display: none;
  }
  .sec.closed:has(+ .card):not(:has(+ .card :is(.warn, .mrow, .warnbox))) {
    border-radius: var(--wk-radius);
    border-bottom: none;
  }
  .sec.closed + .card:not(:has(.warn, .mrow, .warnbox)) {
    display: none;
  }
  .sec + .card {
    margin-top: 0;
    border-top-left-radius: 0;
    border-top-right-radius: 0;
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

  /* ----- the small dashboard cards (v0.6, P6.S6; DESIGN.md "v0.6 cards") ----- */
  .sc-next {
    container-type: inline-size;
  }
  .sc-next .hero {
    margin-top: 0;
  }
  /* A narrow card (a half-width column on a phone): the words go under the time. */
  @container (max-width: 300px) {
    .sc-next .hero-s {
      grid-column: 1 / 3;
      margin-top: var(--wk-s1);
    }
  }
  .sc-head {
    padding: var(--wk-s3) var(--wk-s4) 0;
    font-size: var(--wk-fs-xs);
    color: var(--wk-text-2);
    text-transform: uppercase;
    letter-spacing: var(--wk-caps-wide);
  }
  .sc-warn {
    margin: var(--wk-s2) var(--wk-s4) 0;
  }
  .sc-line {
    font-size: var(--wk-fs-2);
    color: var(--wk-text-2);
  }
`;var $a=[["--wk-bg","--primary-background-color","#f4f5f7","#111111"],["--wk-surface","--card-background-color","#ffffff","#1c1c1c"],["--wk-surface-2","--secondary-background-color","#eef1f4","#2a2a2a"],["--wk-text","--primary-text-color","#141414","#e1e1e1"],["--wk-text-2","--secondary-text-color","#646a73","#9b9b9b"],["--wk-off","--disabled-color","#c7ccd3","#4a4a4a"],["--wk-divider","--divider-color","#e3e6ea","#2c2c2c"],["--wk-danger","--error-color","#db4437","#ef5350"],["--wk-radius","--ha-card-border-radius","12px","12px"],["--wk-shadow","--ha-card-box-shadow","0 1px 2px rgba(0,0,0,.08), 0 0 0 1px #e3e6ea","0 0 0 1px #2c2c2c"],["--wk-knob-off",null,"#ffffff","#e1e1e1"],["--wk-scrim",null,"rgba(0,0,0,.45)","rgba(0,0,0,.6)"],["--wk-elevation",null,"0 4px 18px rgba(0,0,0,.18)","0 4px 18px rgba(0,0,0,.6)"]],hn="#03a9f4",wt="#ffffff",mn="#000000";function vt(e,t){return $a.map(([n,s,i,o])=>{let a=e==="light"?i:o;return`${n}: ${t&&s?`var(${s}, ${a})`:a};`}).join(`
`)}var ya=`
  --wk-accent: var(--wk-chosen-accent, var(--primary-color, ${hn}));
  --wk-accent-text: var(--wk-chosen-accent-text, var(--text-primary-color, ${wt}));
  --wk-ring-bg: var(--wk-accent);
  --wk-ring-text: var(--wk-accent-text);
  --wk-snooze-bg: var(--wk-accent-text);
  --wk-snooze-text: var(--wk-chosen-snooze-text, color-mix(in srgb, var(--wk-accent) 72%, ${mn}));
  --wk-stop-bg: color-mix(in srgb, var(--wk-accent-text) 14%, transparent);
  --wk-stop-border: color-mix(in srgb, var(--wk-accent-text) 30%, transparent);
  --wk-knob: ${wt};
  --wk-hover: color-mix(in srgb, var(--wk-text) 6%, transparent);
  --wk-num-weight: 500;
  --wk-font-auto: var(--ha-font-family-body, Roboto, "Noto Sans", sans-serif);
  --wk-font-fixed: Roboto, "Noto Sans", sans-serif;

  --wk-fs-alarm: 40px;
  --wk-fs-prayer: 28px;
  --wk-fs-next: 40px;
  --wk-fs-ring: 118px;
  --wk-fs-ring-bed: 190px;
  --wk-fs-ring-card: 64px;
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
  --wk-h-snooze-card: 110px;
  --wk-h-stop-card: 60px;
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
`,kt=X`
  :host {
    ${te(ya)}
    ${te(vt("light",!0))}
    --wk-font: var(--wk-font-auto);
  }
  :host([scheme="dark"]) {
    ${te(vt("dark",!0))}
  }
  :host([fixed][scheme="light"]) {
    ${te(vt("light",!1))}
    --wk-font: var(--wk-font-fixed);
  }
  :host([fixed][scheme="dark"]) {
    ${te(vt("dark",!1))}
    --wk-font: var(--wk-font-fixed);
  }
`,bt=[{label:"Theme",accent:"theme",color:`var(--primary-color, ${hn})`},{label:"Orange",accent:"#ff9f0a",color:"#ff9f0a"},{label:"Green",accent:"#34c759",color:"#34c759"},{label:"Teal",accent:"#30b0c7",color:"#30b0c7"},{label:"Purple",accent:"#af52de",color:"#af52de"},{label:"Pink",accent:"#ff375f",color:"#ff375f"},{label:"Red",accent:"#ff453a",color:"#ff453a"},{label:"Amber",accent:"#ffcc00",color:"#ffcc00"}],He=/^#[0-9a-fA-F]{6}$/;function xa(e){let t=n=>{let s=parseInt(e.slice(n,n+2),16)/255;return s<=.03928?s/12.92:((s+.055)/1.055)**2.4};return .2126*t(1)+.7152*t(3)+.0722*t(5)}function Aa(e){let t=xa(e);return 1.05/(t+.05)>=(t+.05)/.05?wt:mn}function Hs(e){let t=e.accent;if(!He.test(t))return"";let n=Aa(t),s=n===wt?`color-mix(in srgb, ${t} 72%, ${mn})`:t;return`--wk-chosen-accent: ${t}; --wk-chosen-accent-text: ${n}; --wk-chosen-snooze-text: ${s};`}var Fs=hn;var _a={check:b`<path d="M5 12l5 5 9-10"/>`,search:b`<circle cx="11" cy="11" r="6"/><path d="M20 20l-4.5-4.5"/>`,bolt:b`<path d="M13 3L5 14h6l-1 7 8-11h-6z"/>`,clock:b`<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>`,skip:b`<path d="M5 5l10 7-10 7z"/><path d="M19 5v14"/>`,timer:b`<circle cx="12" cy="13.5" r="7.5"/><path d="M12 9.5v4l2.5 1.5M9.5 2.5h5M12 2.5V6M18.5 6.5l1.5-1.5"/>`,help:b`<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 015 .5c0 1.5-2.5 2-2.5 3.5M12 17h.01"/>`,copy:b`<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M4 16V5a1 1 0 011-1h11"/>`,blinds:b`<path d="M4 4h16M5 4v16M19 4v16M5 9h14M5 14h14"/>`,snow:b`<path d="M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9M9 4l3 2 3-2M9 20l3-2 3 2"/>`,power:b`<path d="M12 3v9M6.3 6.3a8 8 0 1011.4 0"/>`,box:b`<rect x="5" y="5" width="14" height="14" rx="3"/>`,pin:b`<path d="M12 21s-7-6.2-7-11a7 7 0 0114 0c0 4.8-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>`,bed:b`<path d="M3 18V7M3 14h18v4M21 14v-2a3 3 0 00-3-3h-7v5M7 11.5h.01"/>`,gauge:b`<path d="M4 16a8 8 0 1116 0M12 16l4-5"/>`,button:b`<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/>`,plus:b`<path d="M12 5v14M5 12h14"/>`,play:b`<path d="M8 5l11 7-11 7z" fill="currentColor" stroke="none"/>`,pause:b`<path d="M8 5v14M16 5v14"/>`,chev:b`<path d="M9 6l6 6-6 6"/>`,down:b`<path d="M6 9l6 6 6-6"/>`,up:b`<path d="M6 15l6-6 6 6"/>`,trash:b`<path d="M4 7h16M10 11v6M14 11v6M6 7l1 12h10l1-12M9 7V4h6v3"/>`,edit:b`<path d="M4 20h4L19 9l-4-4L4 16z"/>`,upload:b`<path d="M12 16V4M6 10l6-6 6 6M4 20h16"/>`,phone:b`<rect x="7" y="3" width="10" height="18" rx="2"/><path d="M11 18h2"/>`,bell:b`<path d="M6 16V11a6 6 0 0112 0v5l2 2H4zM10 21h4"/>`,sun:b`<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4 12H2M22 12h-2M5 5l1.5 1.5M17.5 17.5L19 19M5 19l1.5-1.5M17.5 6.5L19 5"/>`,speaker:b`<rect x="6" y="3" width="12" height="18" rx="2"/><circle cx="12" cy="14" r="3"/><path d="M12 7h.01"/>`,music:b`<path d="M9 18V6l10-2v12"/><circle cx="7" cy="18" r="2"/><circle cx="17" cy="16" r="2"/>`,alarm:b`<circle cx="12" cy="13" r="7"/><path d="M12 9v4l2 2M5 4L2 7M19 4l3 3"/>`,siren:b`<path d="M7 18v-6a5 5 0 0110 0v6M5 18h14v3H5zM12 3v2M4.5 6.5L6 8M19.5 6.5L18 8"/>`,script:b`<path d="M8 7l-5 5 5 5M16 7l5 5-5 5M14 4l-4 16"/>`,voice:b`<path d="M4 10v4M8 7v10M12 4v16M16 7v10M20 10v4"/>`,person:b`<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0116 0"/>`,cog:b`<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 00.3 1.8l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.7 1.7 0 00-1.8-.3 1.7 1.7 0 00-1 1.5V21a2 2 0 11-4 0v-.1a1.7 1.7 0 00-1.1-1.5 1.7 1.7 0 00-1.8.3l-.1.1a2 2 0 11-2.8-2.8l.1-.1a1.7 1.7 0 00.3-1.8 1.7 1.7 0 00-1.5-1H3a2 2 0 110-4h.1a1.7 1.7 0 001.5-1.1 1.7 1.7 0 00-.3-1.8l-.1-.1a2 2 0 112.8-2.8l.1.1a1.7 1.7 0 001.8.3H9a1.7 1.7 0 001-1.5V3a2 2 0 114 0v.1a1.7 1.7 0 001 1.5 1.7 1.7 0 001.8-.3l.1-.1a2 2 0 112.8 2.8l-.1.1a1.7 1.7 0 00-.3 1.8V9a1.7 1.7 0 001.5 1H21a2 2 0 110 4h-.1a1.7 1.7 0 00-1.5 1z"/>`,info:b`<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>`,download:b`<path d="M12 4v12M6 10l6 6 6-6M4 20h16"/>`,close:b`<path d="M6 6l12 12M18 6L6 18"/>`,minus:b`<path d="M5 12h14"/>`,restore:b`<path d="M4 12a8 8 0 108-8 8 8 0 00-6 2.7L4 9M4 4v5h5"/>`,moon:b`<path d="M20 14A8 8 0 1110 4a6 6 0 0010 10z"/>`};function g(e,t=""){return b`<svg class="ic ${t}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
    stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${_a[e]}</svg>`}function M(e,t,n,s=!1){return r`<button
    class="tg ${e?"on":""}"
    role="switch"
    aria-checked=${e?"true":"false"}
    aria-label=${t}
    ?disabled=${s}
    @click=${i=>{i.stopPropagation(),n(!e)}}
  >
    <i></i>
  </button>`}function ie(e,t,n=!1){let s=(e.trim()[0]??"?").toUpperCase();return r`<span class="av ${n?"big":""}" aria-hidden="true"
    >${t?r`<img src=${t} alt="" />`:s}</span
  >`}function D(e,t,n,s,i,o,a=""){let l=c=>o(Math.min(s,Math.max(n,c)));return r`<div class="stepper" role="group" aria-label=${t}>
    <button class="ib" aria-label="Less" ?disabled=${e<=n} @click=${()=>l(e-i)}>
      ${g("minus")}
    </button>
    <span class="sv num" aria-live="polite">${e}${a?r`<small>${a}</small>`:f}</span>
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
  </div>`}var Gs="wakeup-folded-sections",Fe=(()=>{try{return new Set(JSON.parse(localStorage.getItem(Gs)??"[]"))}catch{return new Set}})(),qs=!0;function Ys(e){qs=e}var Sa=".warn, .mrow, .warnbox";function R(e,t=f,n=e){if(!qs)return r`<div class="sec"><h3>${e}</h3>${t}</div>`;let s=Fe.has(n);return r`<div class="sec ${s?"closed":""}">
    <h3 class="sech"><button class="secfold" aria-expanded=${s?"false":"true"} @click=${o=>{let a=o.currentTarget,l=a.closest(".sec"),c=l?.nextElementSibling;if(!c?.classList.contains("card")||c.querySelector(Sa))return;let d=!Fe.has(n);d?Fe.add(n):Fe.delete(n);try{localStorage.setItem(Gs,JSON.stringify([...Fe]))}catch{}l?.classList.toggle("closed",d),a.setAttribute("aria-expanded",d?"false":"true")}}>${e}${g("down")}</button></h3>
    ${t}
  </div>`}function z(e,t,n,s,i=!1){return r`<div class="selwrap">
    <select
      aria-label=${s}
      ?disabled=${i}
      @change=${o=>n(o.target.value)}
    >
      ${t.map(o=>r`<option value=${o.value} ?selected=${o.value===e}>${o.label}</option>`)}
    </select>
    ${g("down")}
  </div>`}var Ta=24,js=50,se={key:"",sum:0};function Bs(e){e.preventDefault()}function Vs(e,t="selection"){e?.dispatchEvent(new CustomEvent("haptic",{detail:t,bubbles:!0,composed:!0}))}var Ca=1500,pe={key:null,startY:0,startValue:0},ge={key:"",text:"",at:0};function Ks(e,t){return(e%t+t)%t}function Ae(e){return String(e).padStart(2,"0")}function je(e,t,n,s,i=!1){let o=(m,p=null)=>{let v=Ks(m,t);v!==e&&p&&Vs(p),s(v)},a=m=>{let p=t===60?5:3,v={ArrowUp:1,ArrowDown:-1,PageUp:p,PageDown:-p};if(m.key in v)m.preventDefault(),o(e+v[m.key]);else if(m.key==="Home"||m.key==="End")m.preventDefault(),o(m.key==="Home"?0:t-1);else if(/^[0-9]$/.test(m.key)){m.preventDefault();let w=ge.key!==n||Date.now()-ge.at>Ca;ge.text=w?m.key:(ge.text+m.key).slice(-2),ge.key=n,ge.at=Date.now();let k=parseInt(ge.text,10);k<t&&o(k)}},l=m=>{pe.key=n,pe.startY=m.clientY,pe.startValue=e,m.currentTarget.setPointerCapture(m.pointerId)},c=m=>{if(pe.key!==n)return;let p=Ks(pe.startValue+Math.round((pe.startY-m.clientY)/Ta),t);p!==e&&(Vs(m.currentTarget),s(p))},d=()=>{pe.key=null},h=m=>{if(m.preventDefault(),!m.deltaY)return;let p=m.wheelDeltaY,w=typeof p=="number"&&p!==0&&p%120===0||m.deltaMode!==0?Math.sign(m.deltaY)*js:m.deltaY;if((se.key!==n||Math.sign(se.sum)===-Math.sign(w))&&(se.sum=0),se.key=n,se.sum+=w,Math.abs(se.sum)<js)return;let k=se.sum<0?1:-1;se.sum=0,o(e+k,m.currentTarget)},u=r`<span
    class="tbox num ${i?"sm":""}"
    role="spinbutton"
    tabindex="0"
    aria-label=${n}
    aria-valuemin="0"
    aria-valuemax=${t-1}
    aria-valuenow=${e}
    aria-valuetext=${Ae(e)}
    @keydown=${a}
    @pointerdown=${l}
    @pointermove=${c}
    @pointerup=${d}
    @pointercancel=${d}
    @wheel=${h}
    >${Ae(e)}</span
  >`;return i?u:r`<span class="tcol">
    <button class="tarrow" tabindex="-1" aria-hidden="true" @mousedown=${Bs} @click=${m=>o(e+1,m.currentTarget)}>
      ${g("up")}
    </button>
    ${u}
    <button class="tarrow" tabindex="-1" aria-hidden="true" @mousedown=${Bs} @click=${m=>o(e-1,m.currentTarget)}>
      ${g("down")}
    </button>
  </span>`}function Ea(e){let t=/^(\d{1,2}):(\d{2})/.exec(e??"");return t?[Math.min(23,parseInt(t[1],10)),Math.min(59,parseInt(t[2],10))]:[0,0]}function oe(e,t,n){let[s,i]=Ea(t);return r`<div class="trow24" role="group" aria-label=${e}>
    <span class="lbl">${e}</span>
    <span class="tboxes sm">
      ${je(s,24,`${e}, hour`,o=>n(`${Ae(o)}:${Ae(i)}`),!0)}<span class="tsep sm num" aria-hidden="true">:</span>${je(i,60,`${e}, minute`,o=>n(`${Ae(s)}:${Ae(o)}`),!0)}
    </span>
  </div>`}var pn=50,Xs="wakeup-recent-entities",Js=20;function Zs(){try{let e=JSON.parse(window.localStorage.getItem(Xs)??"[]");return Array.isArray(e)?e.filter(t=>typeof t=="string"):[]}catch{return[]}}function Pa(e){try{let t=[e,...Zs().filter(n=>n!==e)].slice(0,Js);window.localStorage.setItem(Xs,JSON.stringify(t))}catch{}}function E(e,t){let n=e?.states?.[t]?.attributes.friendly_name;return typeof n=="string"&&n?n:t}function Da(e,t){let n=e?.entities?.[t],s=n?.area_id??(n?.device_id?e?.devices?.[n.device_id]?.area_id:null);return s?e?.areas?.[s]?.name??"":""}function gn(e,t){let n=e?.states??{},s=[];for(let[i,o]of Object.entries(n)){if(t&&!t(i,o.attributes,o.state))continue;let a=Da(e,i);s.push({value:i,name:E(e,i),detail:`${i} \xB7 ${o.state}`,words:`${i} ${a}`})}return s}var Be=class extends j{constructor(){super(...arguments);this.filter=null;this.value="";this.label="Entity";this.placeholder="Search";this.plain=!1;this.exclude=[];this.always=!1;this.query="";this.open=!1}all(){return(this.items??gn(this.source?.(),this.filter)).filter(s=>s.value===this.value||!this.exclude.includes(s.value))}found(n){let s=this.query.toLowerCase().split(/\s+/).filter(Boolean),i=n.filter(l=>{let c=`${l.name} ${l.value} ${l.words??""}`.toLowerCase();return s.every(d=>c.includes(d))}),o=Zs(),a=l=>{if(l.value===this.value)return-1;let c=o.indexOf(l.value);return c<0?Js:c};return i.sort((l,c)=>a(l)-a(c)||l.name.localeCompare(c.name))}closeLater(){window.setTimeout(()=>{this.renderRoot.activeElement||(this.open=!1)},200)}choose(n){Pa(n.value),this.value=n.value,this.query="",this.open=!1,this.dispatchEvent(new CustomEvent("picked",{detail:{value:n.value},bubbles:!0,composed:!0}))}row(n){let s=n.value===this.value;return r`<button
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
    </button>`}render(){let n=this.all(),s=n.find(c=>c.value===this.value),i=this.open||!!this.query||this.always,o=i?this.found(n):[],a=o.slice(0,pn),l=c=>{c.key==="Escape"&&i?(c.stopPropagation(),this.query="",this.open=!1):c.key==="Enter"&&a.length?(c.preventDefault(),this.choose(a[0])):c.key==="ArrowDown"&&(c.preventDefault(),this.open=!0,this.updateComplete.then(()=>this.renderRoot.querySelector(".list button")?.focus()))};return r`<div class="field ${this.open?"focus":""}">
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
        ${i?r`<span class="count">${o.length} of ${n.length}</span>`:s?.aside&&!this.plain?r`<span class="aside">${s.aside}</span>`:f}
      </div>
      ${i?r`<div class="list" role="listbox" aria-label=${this.label}>
            ${a.map(c=>this.row(c))}
            ${o.length>pn?r`<div class="none">${o.length-pn} more: type more of the name.</div>`:f}
            ${o.length?f:r`<div class="none">Nothing matches.</div>`}
          </div>`:s&&!this.items?r`<div class="list">${this.row(s)}</div>`:f}`}};Be.properties={source:{attribute:!1},items:{attribute:!1},filter:{attribute:!1},value:{},label:{},placeholder:{},exclude:{attribute:!1},always:{type:Boolean},plain:{type:Boolean},query:{state:!0},open:{state:!0}},Be.styles=X`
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
  `;customElements.get("wk-entity-picker")||customElements.define("wk-entity-picker",Be);var Qs=new Map;function ei(e,t){let n=`${e}|${t}`,s=Qs.get(n);if(!s){let i={hour:"2-digit",minute:"2-digit",hourCycle:"h23",timeZone:e};t&&(i.weekday="short");try{s=new Intl.DateTimeFormat("en-GB",i)}catch{delete i.timeZone,s=new Intl.DateTimeFormat("en-GB",i)}Qs.set(n,s)}return s}function A(e,t){let n=typeof e=="string"?Date.parse(e):e;return Number.isNaN(n)?"--:--":ei(t,!1).format(n)}function vn(e,t){let n=typeof e=="string"?Date.parse(e):e;return ei(t,!0).formatToParts(n).find(i=>i.type==="weekday")?.value??""}function $t(e,t){try{return new Intl.DateTimeFormat("en-CA",{timeZone:t}).format(e)}catch{return new Intl.DateTimeFormat("en-CA").format(e)}}function ae(e,t,n){let s=Date.parse(e);return Number.isNaN(s)?"":$t(s,n)===$t(t,n)?"today":$t(s,n)===$t(t+864e5,n)?"tomorrow":vn(s,n)}function Wa(e){let t=Math.max(0,Math.round(e/6e4));if(t<1)return"less than a minute";if(t<60)return`${t} min`;let n=Math.floor(t/60);if(n<24)return t%60?`${n} h ${t%60} min`:`${n} h`;let s=Math.floor(n/24);return n%24?`${s} d ${n%24} h`:`${s} d`}function Ve(e,t){let n=Date.parse(e);return Number.isNaN(n)?"":`in ${Wa(n-t)}`}function ti(e,t){let n=Date.parse(e);return Number.isNaN(n)?0:Math.max(0,Math.floor((t-n)/6e4))}var yt=[{day:"sun",letter:"S",short:"Sun"},{day:"mon",letter:"M",short:"Mon"},{day:"tue",letter:"T",short:"Tue"},{day:"wed",letter:"W",short:"Wed"},{day:"thu",letter:"T",short:"Thu"},{day:"fri",letter:"F",short:"Fri"},{day:"sat",letter:"S",short:"Sat"}],Ke=[{repeat:"every_day",label:"Every day",days:["sun","mon","tue","wed","thu","fri","sat"]},{repeat:"sun_thu",label:"Sun to Thu",days:["sun","mon","tue","wed","thu"]},{repeat:"fri_sat",label:"Fri, Sat",days:["fri","sat"]},{repeat:"mon_fri",label:"Mon to Fri",days:["mon","tue","wed","thu","fri"]},{repeat:"sat_sun",label:"Sat, Sun",days:["sat","sun"]},{repeat:"once",label:"Once",days:[]}];function _e(e,t){return e==="custom"?t:Ke.find(n=>n.repeat===e)?.days??[]}function xt(e,t,n){if(e.repeat==="custom"){let i=new Set(e.days),o=yt.filter(a=>i.has(a.day)).map(a=>a.short);return o.length?o.join(", "):"No days"}let s=Ke.find(i=>i.repeat===e.repeat);return e.repeat==="once"&&e.next?`Once, ${ae(e.next,t,n)}`:s?.label??e.repeat}var ni=["mon","tue","wed","thu","fri","sat","sun"];function At(e){return e.filter(t=>t>=0&&t<7).map(t=>ni[t])}function _t(e){return e.map(t=>ni.indexOf(t)).filter(t=>t>=0).sort((t,n)=>t-n)}function O(e){let t=Math.abs(Math.round(e));return t<60?`${t} min`:t%60?`${Math.floor(t/60)} h ${t%60} min`:`${Math.floor(t/60)} h`}function Ge(e,t){return e?`${O(e)} ${e<0?"before":"after"} ${t}`:`At ${t}`}function Se(e,t,n){let s=Date.parse(e);if(Number.isNaN(s))return"";let i=ae(e,t,n),o=A(s,n);return i==="today"?`${parseInt(o.slice(0,2),10)>=18?"Tonight":"Today"} ${o}`:`${i.charAt(0).toUpperCase()}${i.slice(1)} ${o}`}function si(e,t){try{return new Intl.DateTimeFormat("en-GB",{weekday:"long",timeZone:t}).format(e)}catch{return new Intl.DateTimeFormat("en-GB",{weekday:"long"}).format(e)}}var Ra=/\.(mp3|wav|caf|aiff?|aifc|ogg|oga|opus|flac|m4a|aac)$/i;function V(e){return!e||e==="random"?"Random":e.replace(Ra,"")}function ii(e){if(e===null)return"length unknown";let t=Math.round(e);return`${Math.floor(t/60)}:${String(t%60).padStart(2,"0")}`}function oi(e){return e>=1e6?`${(e/1e6).toFixed(1)} MB`:`${Math.max(1,Math.round(e/1e3))} KB`}function K(e){return String(e).padStart(2,"0")}function _(e){return e.endsWith("s")?`${e}'`:`${e}'s`}function T(e){return e.length<=1?e.join(""):`${e.slice(0,-1).join(", ")} and ${e[e.length-1]}`}function U(e,t){return`${e} ${t}${e===1?"":"s"}`}function wn(e){return String(e).padStart(2,"0")}function kn(e,t){let n=Date.parse(e);if(Number.isNaN(n))return"";let s=Math.max(0,Math.ceil((n-t)/1e3)),i=Math.floor(s/3600),o=Math.floor(s%3600/60),a=s%60;return i?`${i}:${wn(o)}:${wn(a)} left`:`${o}:${wn(a)} left`}function St(e){let t=Math.max(0,Math.round(e));return t<60?`${t} min`:t%60?`${Math.floor(t/60)} h ${t%60} min`:`${Math.floor(t/60)} h`}function Te(e,t){if(e.config.when.kind!=="countdown"||!e.ends)return null;let n=Date.parse(e.ends);return Number.isNaN(n)||n<=t?null:e.ends}function Tt(e){return e.config.when.kind==="countdown"&&e.enabled&&e.ends?e.ends:null}function Na(e,t){return Math.max(1,Math.ceil((Date.parse(e)-t)/6e4))}function ai(e,t,n){let s=`Countdown ${St(e)}`;if(!t)return`${s} \xB7 switch on to start`;if(Date.parse(t)<=n)return`${s} \xB7 ringing now`;let i=Na(t,n);return`${s} \xB7 rings in ${i<60?`${i} min`:St(i)}`}function ri(e,t,n){if(!e)return null;let s=t.find(o=>o.config.id===e.alarm_id),i=s?Te(s,n):null;return s&&i?{alarm:s,ends:i}:null}function Ct(e,t){return e.some(n=>Te(n,t)!==null)}function I(e){return e.snapshot?.hub.triggers??[]}function C(e,t){return t?I(e).find(n=>n.config.id===t):void 0}function Z(e,t){return t?e.snapshot?.hub.places.find(n=>n.id===t)?.name??null:null}function ci(e){return e.kind==="event"?re(e.trigger)?"timer":"bolt":e.entity.startsWith("sun.")?"sun":"clock"}function re(e){return e.platform==="timer.finished"||e.platform==="timer_list.timer_finished"}function Xe(e,t){if(t.kind==="entity_time")return`Time from ${t.entity}${t.attribute?`, ${t.attribute}`:""}`;let n=t.trigger;if(re(n)){let d=n.target.entity_id.map(h=>E(e.hass,h)).join(" or ");return n.platform==="timer_list.timer_finished"?`When a timer of ${d} finishes`:`When ${d} finishes`}let s=Array.isArray(n.entity_id)?n.entity_id[0]:n.entity_id,i=E(e.hass,s??""),o=e.hass?.states?.[s??""]?.attributes.unit_of_measurement,a=typeof o=="string"&&o?` ${o}`:"",l;if(n.platform==="numeric_state")l=n.above!==void 0?`goes above ${n.above}${a}`:`goes below ${n.below}${a}`;else{let d=Array.isArray(n.to)?n.to.join(" or "):n.to;l=d?`changes to ${d}`:"changes"}let c=(n.for?.hours??0)*60+(n.for?.minutes??0);return`When ${i} ${l}${c?` for ${O(c)}`:""}`}function Ce(e){let t=e.split(".")[0];return t==="light"?"light":t==="cover"?"cover":t==="climate"?"climate":t==="button"||t==="input_button"?"press":t==="script"?"script":t==="scene"?"scene":"on"}function Je(e){switch(e.kind){case"light":return"sun";case"cover":return"blinds";case"climate":return"snow";case"press":return"button";case"script":return"script";case"scene":return"sun";case"service":return"bolt";default:return"power"}}function Ze(e){let t=e.config.kind==="light"?e.config.fade:null;return(t&&!t.minutes?e.summary.replace(/ over \d+ min$/,""):e.summary).replace(/(\d) (%|K|min)\b/g,"$1\xA0$2").replace(/(\d) %/g,"$1\xA0%")}function Ee(e){return e?`${O(e)} ${e<0?"before":"after"}`:"with the alarm"}function di(e,t){let n=t.config.when;if(n.kind==="clock")return"Set time";if(n.kind==="countdown")return ai(t.minutes??n.minutes,Tt(t),e.now);if(t.held)return Ge(t.offset??n.offset,C(e,n.trigger)?.config.label??"its trigger");let s=et(e,t);if(s){let a=Xe(e,s.config),l=t.offset??n.offset;return l?`${O(l)} after ${a.replace(/^When /,"")}`:a}let i=t.effective.trigger_name??C(e,n.trigger)?.name??"a deleted trigger",o=t.effective.trigger&&t.effective.trigger!==n.trigger?" (your place)":"";return Ge(t.offset??n.offset,`${i}${o}`)}function Qe(e,t,n,s=t.place){let i=C(e,n),o=i?.config;if(!o||!o.place||!s||o.place===s)return{trigger:i,held:null};let a=o.label.trim().toLowerCase(),l=I(e).find(c=>c.config.place===s&&c.config.kind===o.kind&&c.config.label.trim().toLowerCase()===a);return l?{trigger:l,held:null}:{trigger:void 0,held:`Off in ${Z(e,s)??"this place"}: no ${o.label} trigger there`}}function ui(e,t,n){return t.alarms.filter(s=>s.config.when.kind==="trigger"&&!!Qe(e,t,s.config.when.trigger,n).held)}function et(e,t){let n=t.config.when;if(n.kind!=="trigger")return;let s=C(e,t.effective.trigger??n.trigger);return s?.config.kind==="event"&&re(s.config.trigger)?s:void 0}function bn(e,t){let n=t.config.when;return n.kind==="trigger"&&C(e,n.trigger)?.config.kind==="event"}function fi(e,t){let n=t.config.actions.map(i=>e.actions.find(o=>o.config.id===i.action)?.config.name).filter(i=>!!i),s=t.effective.devices_text.replace(/^Rings on /,"");return n.length?`${s} \xB7 ${n.length===1?n[0]:U(n.length,"action")}`:s}function hi(e,t,n){if(!n.held)return null;let s=n.config.when,i=s.kind==="trigger"?C(e,s.trigger)?.config.label:void 0,o=Z(e,t.place);return i&&o?`Off in ${o}: no ${i} trigger there`:`Off: ${n.held}`}var qe=6e4,li=864e5;function Et(e,t,n){let s=n.id?t.alarms.find(d=>d.config.id===n.id):void 0;if(n.whenKind==="countdown"){let d=s?Te(s,e.now):null;return d?Date.parse(d):e.now+n.minutes*qe}if(n.whenKind==="clock"){let d=`${K(n.hour)}:${K(n.minute)}`,h=_e(n.repeat,n.days),u=s&&s.repeat===n.repeat&&h.join()===_e(s.repeat,s.days).join();if(s?.next&&s.config.when.kind==="clock"&&s.time===d&&u)return Date.parse(s.next);let m=Math.ceil((e.now+1)/qe)*qe,p=!1;for(let w=0;w<1500&&!p;w++)A(m,e.zone)===d?p=!0:m+=qe;if(!p)return null;if(!h.length)return m;let v=new Set(h);for(let w=0;w<8;w++,m+=li)if(v.has(vn(m,e.zone).toLowerCase().slice(0,3)))return m;return null}let{trigger:i,held:o}=Qe(e,t,n.trigger);if(o||!i||i.config.kind==="event"||!i.next)return null;let a=n.before?-n.offset:n.offset,c=s&&s.config.when.kind==="trigger"&&s.config.when.trigger===n.trigger&&s.offset===a&&s.next?Date.parse(s.next):Date.parse(i.next)+a*qe;for(;c<e.now;)c+=li;return c}var Ma=[15,20,30,45,60,90,120,180,240,300];function Ye(e){let t=typeof e=="number"?e:parseInt(e,10);return e==="sound"||!t?"When the sound ends":t%60===0?`Every ${t/60} min`:`Every ${t} s`}function Pt(){return[{value:"sound",label:Ye("sound")},...Ma.map(e=>({value:String(e),label:Ye(e)}))]}function za(e,t){if(e.config.when.kind!=="countdown"||!e.ends)return!1;let n=Date.parse(e.ends);return!Number.isNaN(n)&&n>t}function mi(e,t,n){if(!e)return null;let s=t.find(i=>i.config.id===e.alarm_id);return s&&!za(s,n)?s:null}function pi(e){return e.config.when.kind==="countdown"||e.repeat==="once"?"off":"skip"}function $n(e,t){return typeof e=="string"&&Date.parse(e)>t}function gi(e,t){return e.filter(n=>$n(n.skipped,t)).map(n=>({alarm:n,at:n.skipped})).sort((n,s)=>Date.parse(n.at)-Date.parse(s.at))}function Ia(e,t){let n=t.next;if(!n)return"No alarm set";let s=[n.name,`${n.estimated?"about ":""}${Ve(n.time,e.now)}`];return n.devices.length&&s.push(n.devices.join(", ")),s.join(" \xB7 ")}function yn(e,t){return`${A(t,e.zone)} ${ae(t,e.now,e.zone)}`}async function La(e,t,n){let s=n.config.name||"Alarm",i={person:t.id,alarm:n.config.id},o=await e.call("wakeup/alarm/skip",i);if(!o)return;if(o.off===!0){n.config.when.kind==="countdown"?e.toast(`${s} cancelled`):e.undo(`${s} switched off`,()=>{e.call("wakeup/alarm/update",{...i,changes:{enabled:!0}})});return}let a=typeof o.skipped=="string"?` at ${yn(e,o.skipped)}`:"";if(o.undo===!1){e.toast(`${s}${a} skipped`);return}e.undo(`${s}${a} skipped`,()=>{e.call("wakeup/alarm/skip",{...i,skip:!1})})}function Oa(e,t){let n=e.mayChange(t)?mi(t.next,t.alarms,e.now):null;if(!n)return f;let s=pi(n)==="off",i=n.config.name||"Alarm";return r`<div class="chips cdchips">
    <button class="rep" data-action="skip-next" aria-label="Skip ${i}${s?" (it switches off)":""}" @click=${()=>{La(e,t,n)}}>
      ${g("skip")} Skip next
    </button>
  </div>`}function Ua(e,t){let n=gi(t.alarms,e.now);return n.length?r`${n.map(({alarm:s,at:i})=>{let o=s.config.name||"Alarm",a=()=>{e.snack=null,e.call("wakeup/alarm/skip",{person:t.id,alarm:s.config.id,skip:!1})};return r`<div class="hero-k" data-skipped=${s.config.id}>
      <span>Skipped: ${o} ${yn(e,i)}</span>
      ${e.mayChange(t)?r`<button class="lnk" data-action="unskip" aria-label="Undo skipping ${o}" @click=${a}>Undo</button>`:f}
    </div>`})}`:f}function Ha(e,t){let n=ri(t.next,t.alarms,e.now);if(!n)return f;let{alarm:s,ends:i}=n,o=s.config.name||"Countdown",a=async()=>{let c=await e.call("wakeup/countdown/extend",{person:t.id,alarm:s.config.id,minutes:5});c&&typeof c.ends=="string"&&e.toast(`${o} rings at ${A(c.ends,e.zone)}`)},l=async()=>{let c=`alarm:${s.config.id}`;e.pending={...e.pending,[c]:!1},await e.call("wakeup/alarm/update",{person:t.id,alarm:s.config.id,changes:{enabled:!1}})&&e.toast(`${o} cancelled`)};return r`<div class="chips cdchips" role="group" aria-label="${o} countdown">
    <span class="rep on cdleft num" role="timer" aria-label="${o}: ${kn(i,e.now)}">${g("timer")} ${kn(i,e.now)}</span>
    <button class="rep" data-action="extend" @click=${a}>+ 5 min</button>
    <button class="rep" data-action="cancel-countdown" @click=${l}>Cancel</button>
  </div>`}function xn(e,t,n="Next alarm"){let s=t.next;return r`<div class="hero">
    <div class="hero-l">${n}</div>
    <div class="hero-t num">${s?A(s.time,e.zone):"--:--"}</div>
    <div class="hero-s">${Ia(e,t)}</div>
    ${Ha(e,t)} ${Oa(e,t)} ${Ua(e,t)}
  </div>`}function Fa(e,t){let n=t.config.when.kind;return n==="clock"?g("clock"):g(n==="countdown"||et(e,t)?"timer":"bolt")}function ja(e,t){if(t.held)return"--:--";let n=t.config.when;if(n.kind==="clock")return t.time;if(n.kind==="countdown"){let i=Tt(t);return i?A(i,e.zone):St(t.minutes??n.minutes)}if(et(e,t))return"On timer";if(bn(e,t))return"On event";if(t.next)return A(t.next,e.zone);let s=C(e,t.effective.trigger??t.trigger);return s?.next?A(Date.parse(s.next)+t.offset*6e4,e.zone):"--:--"}function Ba(e,t){if(t.config.when.kind==="countdown")return"Once";let n=xt(t,e.now,e.zone);if(!bn(e,t))return n;let s=t.config.window;return s?`${s.after} to ${s.before}`:et(e,t)&&t.repeat==="every_day"?"Every time":n}function Dt(e,t,n,s=!1){let i=`alarm:${n.config.id}`,o=e.val(i,n.enabled),a=n.config.name||"Alarm",l=ja(e,n),c=l==="On event"||l==="On timer",d=n.config.when,h=d.kind==="trigger"&&!C(e,d.trigger),u=n.error??hi(e,t,n)??(h?"Its trigger was deleted: choose another one.":null);return r`<div class="row al ${o&&!n.held?"":"off"}">
    <button
      class="rl rowbtn"
      data-alarm=${n.config.id}
      aria-label="Edit ${a} ${l}"
      @click=${()=>e.openEditor(n.config.id)}
    >
      <span class="t num ${c?"ev":""}">${l}${n.estimated&&!c?r`<small> about</small>`:f}</span>
      <span class="s"><b class="nm">${a}</b> · ${Ba(e,n)}</span>
      ${s?f:r`<span class="s2">${Fa(e,n)} ${di(e,n)}</span>
            <span class="s2">${g("bell")} ${fi(t,n)}</span>`}
      ${$n(n.skipped,e.now)&&!u?r`<span class="s2" data-skipped>${g("skip")} Next ring skipped (${yn(e,n.skipped)})</span>`:f}
      ${u?r`<span class="s2 warn">${g("info")} ${u}</span>`:f}
    </button>
    ${M(o,`${a} on`,m=>{e.pending={...e.pending,[i]:m},e.call("wakeup/alarm/update",{person:t.id,alarm:n.config.id,changes:{enabled:m}})})}
  </div>`}function Wt(e,t){let n=t.trash.length,s=e.val("alarms_on",t.defaults.alarms_on);return r`
    ${xn(e,t)}
    ${R("Alarms",r`<span class="links">
        ${n?r`<button class="lnk" data-action="restore" @click=${()=>e.sheet="restore"}>Restore</button
              ><span class="dot-sep" aria-hidden="true">·</span>`:f}
        <button class="lnk" data-action="add-alarm" @click=${()=>e.openEditor(null)}>+ Add alarm</button>
      </span>`)}
    ${s?f:r`<div class="hint warnbox">All of ${t.name}'s alarms are switched off (Settings).</div>`}
    ${t.alarms.length?r`<div class="card list2">${t.alarms.map(i=>Dt(e,t,i))}</div>`:r`<div class="card pad s">No alarms yet. An alarm rings at a clock time or at a trigger, such as a prayer time.</div>`}
  `}function vi(e,t){let n=t.next;return r`<div class="bed">
    <section class="bl" aria-label="Clock">
      <div class="prow">
        ${e.people.map(s=>r`<button
              class="pc ${s.id===t.id?"sel":""}"
              aria-pressed=${s.id===t.id?"true":"false"}
              @click=${()=>e.pick(s.id)}
            >
              ${ie(s.name,s.picture)}<b>${s.name}</b>
            </button>`)}
      </div>
      <div class="b-clock num">${A(e.now,e.zone)}</div>
      <div class="b-next">
        ${n?`Next: ${n.name} ${A(n.time,e.zone)} \xB7 ${Ve(n.time,e.now)}`:"No alarm set"}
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
              ${t.alarms.map(s=>Dt(e,t,s,!0))}
              ${t.alarms.length?f:r`<div class="row s">No alarms yet.</div>`}
            </div>`:e.renderTab(t)}
      </div>
    </section>
  </div>`}var wi=new Set(["unavailable","unknown"]),Va=400;function L(e){return typeof e=="string"?e:typeof e=="number"?String(e):""}function le(e){let t=e.entity_id;return Array.isArray(t)?L(t[0]):L(t)}function An(e){let t=e.for;return t?(t.hours??0)*60+(t.minutes??0):0}function _n(e){return(Array.isArray(e.state)?e.state:[e.state]).map(L).filter(Boolean)}function Sn(e,t,n){let s=e.hass?.states?.[t];if(!s||!e.hass?.formatEntityState)return n;try{return e.hass.formatEntityState(s,n)||n}catch{return n}}function En(e){return e.condition_sets.filter(t=>t.default)}function Pn(e){return e?{condition:e.config.condition,conditions:e.config.conditions}:{condition:"and",conditions:[]}}function Ka(e){return e&&"conditions"in e?e:{condition:"and",conditions:[]}}function q(e,t){let n=i=>E(e.hass,i),s=i=>An(i)?` for ${O(An(i))}`:"";switch(t.condition){case"state":{let i=le(t);return`${n(i)} is ${_n(t).map(o=>Sn(e,i,o)).join(" or ")}${s(t)}`}case"not":{let i=t.conditions?.[0];if(i?.condition==="state"){let o=le(i);return`${n(o)} is not ${_n(i).map(a=>Sn(e,o,a)).join(" or ")}${s(i)}`}return"Not: a condition"}case"numeric_state":{let i=[];return t.above!==void 0&&i.push(`above ${L(t.above)}`),t.below!==void 0&&i.push(`below ${L(t.below)}`),`${n(le(t))} is ${i.join(" and ")}`}case"zone":return`${n(le(t))} is at ${n(L(t.zone))}`;case"time":{let i=(l,c)=>{let d=L(l);return d?/^\d\d:\d\d/.test(d)?d.slice(0,5):`the time of ${n(d)}`:c},o=Array.isArray(t.weekday)?t.weekday.map(L):t.weekday?[L(t.weekday)]:[],a=o.length?` on ${o.map(l=>l.charAt(0).toUpperCase()+l.slice(1,3)).join(", ")}`:"";return`Between ${i(t.after,"00:00")} and ${i(t.before,"24:00")}${a}`}default:return`A ${t.condition} condition`}}function Ga(e){if(e.condition==="time")return"clock";if(e.condition==="zone")return"pin";let t=e.condition==="not"?e.conditions?.[0]:e,n=t?le(t):"";return n.startsWith("climate.")?"snow":e.condition==="numeric_state"?"gauge":n.includes("bed")?"bed":"moon"}function yi(e){if(e.condition==="not")return e.conditions?.flatMap(yi)??[];let t=e.entity_id;return(Array.isArray(t)?t:[t]).map(L).filter(Boolean)}function qa(e,t,n,s){let i=yi(n);if(!i.length)return null;for(let o of s){let a=t.actions.find(l=>l.config.id===o)?.config;if(a&&i.every(l=>a.entities.includes(l))){let l=E(e.hass,i[0]);return`${a.name} changes ${l}, so ${l} is checked once, just before ${a.name} runs.`}}return null}function B(e,t,n,s,i,o=[],a="No conditions: always counts as asleep."){let l=!i,c=[];return r`<div class="conds ${l?"greyed":""}">
    ${l?n.conditions.length>1?r`<div class="s">${n.condition==="and"?"All of these:":"Any of these:"}</div>`:f:S([{value:"and",label:"All of these"},{value:"or",label:"Any of these"}],n.condition,d=>i?.({...n,condition:d}),"All or any")}
    ${n.conditions.map((d,h)=>{let u=qa(e,t,d,o);return u&&c.push(u),r`<div class="crow">
        <button
          class="rowbtn crow-b"
          ?disabled=${l}
          aria-label="Change: ${q(e,d)}"
          @click=${()=>ki(e,s,d,h)}
        >
          ${g(Ga(d),"acc")}
          <span class="pn">${q(e,d)}</span>
          ${u?r`<span class="tag">checked once</span>`:f}
        </button>
        ${l?f:r`<button
              class="ib"
              aria-label="Remove: ${q(e,d)}"
              @click=${()=>i?.({...n,conditions:n.conditions.filter((m,p)=>p!==h)})}
            >
              ${g("close")}
            </button>`}
      </div>`})}
    ${n.conditions.length?f:r`<div class="s pad-v">${a}</div>`}
    ${l?f:r`<button class="lnk" data-action="add-condition" @click=${()=>ki(e,s,null,null)}>
          ${g("plus")} Add a condition
        </button>`}
    ${c.map(d=>r`<div class="s">${d}</div>`)}
  </div>`}function ki(e,t,n,s){let i=e.person,o={where:t,index:s,kind:"state",entity:"",negate:!1,states:[],other:null,known:null,forMinutes:0,above:"",below:"",person:i?.person??"",zone:e.snapshot?.hub.home_zone??"zone.home",after:"21:00",before:"12:00",check:null,foreign:null};if(n){let a=n.condition==="not"?n.conditions?.[0]??n:n;a.condition==="state"?Object.assign(o,{kind:"state",entity:le(a),negate:n.condition==="not",states:_n(a),forMinutes:An(a)}):n.condition==="numeric_state"?Object.assign(o,{kind:"numeric",entity:le(n),above:L(n.above),below:L(n.below)}):n.condition==="zone"?Object.assign(o,{kind:"zone",person:le(n),zone:L(n.zone)}):n.condition==="time"&&(n.weekday!==void 0||![n.after,n.before].every(l=>l===void 0||/^\d\d:\d\d/.test(L(l))))?(o.kind="time",o.foreign=q(e,n)):n.condition==="time"?Object.assign(o,{kind:"time",after:L(n.after).slice(0,5)||"00:00",before:L(n.before).slice(0,5)||"23:59"}):o.foreign=q(e,n)}e.condDraft=o,e.sheet="condition",_i(e),o.entity&&o.kind==="state"&&xi(e,o.entity)}var Tn=new Map;async function xi(e,t){let n=Tn.get(t);if(!n)try{let i=await e.hass?.callWS({type:"wakeup/entity/states",entity_id:t});n=i?.states??Cn(e,t),i&&Tn.set(t,n)}catch{n=Cn(e,t)}let s=e.condDraft;s&&s.entity===t&&(e.condDraft={...s,known:n})}function Ya(e){let t=e.other?.trim();return[...new Set([...e.states,...t?[t]:[]])]}function Ai(e){switch(e.kind){case"state":{let t=Ya(e);if(!e.entity||!t.length)return null;let n={condition:"state",entity_id:e.entity,state:t.length===1?t[0]:t};return e.forMinutes>0&&(n.for={minutes:e.forMinutes}),e.negate?{condition:"not",conditions:[n]}:n}case"numeric":{if(!e.entity||e.above===""&&e.below==="")return null;let t={condition:"numeric_state",entity_id:e.entity};return e.above!==""&&!Number.isNaN(Number(e.above))&&(t.above=Number(e.above)),e.below!==""&&!Number.isNaN(Number(e.below))&&(t.below=Number(e.below)),"above"in t||"below"in t?t:null}case"zone":return e.person&&e.zone?{condition:"zone",entity_id:e.person,zone:e.zone}:null;case"time":return e.after&&e.before&&e.after!==e.before?{condition:"time",after:e.after,before:e.before}:null}}var bi;function _i(e){return window.clearTimeout(bi),new Promise(t=>{bi=window.setTimeout(async()=>{let n=e.condDraft,s=e.person,i=n?Ai(n):null;if(!n||!s||!i){n&&(e.condDraft={...n,check:null}),t();return}try{let a=(await e.hass?.callWS({type:"wakeup/conditions/check",person:s.id,conditions:{condition:"and",conditions:[i]}}))?.items[0],l=a?.result,c=l==null?"unknown (left out)":l?"true":"false";e.condDraft===n&&(e.condDraft={...n,check:`Right now: ${a?.text??q(e,i)}: ${c}.`})}catch(o){let a=o&&typeof o=="object"&&"message"in o?String(o.message):"";e.condDraft===n&&(e.condDraft={...n,check:`Home Assistant refuses it: ${a}`})}t()},Va)})}function H(e,t){e.condDraft&&(e.condDraft={...e.condDraft,...t},_i(e))}function Cn(e,t){let n=e.hass?.states?.[t];if(!n)return["on","off"];let s=t.split(".")[0],i=n.attributes,o;return s==="climate"&&Array.isArray(i.hvac_modes)?o=i.hvac_modes.map(L):(s==="input_select"||s==="select")&&Array.isArray(i.options)?o=i.options.map(L):s==="person"||s==="device_tracker"?o=["home","not_home"]:s==="media_player"?o=["playing","paused","idle","off"]:s==="cover"?o=["open","closed"]:s==="lock"?o=["locked","unlocked"]:o=["on","off"],!wi.has(n.state)&&!o.includes(n.state)&&(o=[...o,n.state]),o.filter(a=>a&&!wi.has(a))}var Xa=(e,t,n)=>!Number.isNaN(Number(n))||typeof t.unit_of_measurement=="string";function $i(e,t=!1){let n=e.condDraft,s=e.person;if(!n||!s)return;let i=t?null:Ai(n);if(!t&&!i){e.toast("Fill in the condition first");return}let o=a=>{let l=[...a.conditions];return n.index===null?i&&l.push(i):i?l[n.index]=i:l.splice(n.index,1),{...a,conditions:l}};if(n.where==="alarm"&&e.draft)e.draft={...e.draft,conditions:o(Ka(e.draft.conditions))};else if(n.where==="entry"&&e.entDraft){let a=e.entDraft.entry,l=a.conditions&&!("set"in a.conditions)?a.conditions:{condition:"and",conditions:[]};e.entDraft={...e.entDraft,entry:{...a,conditions:o(l)}}}else if(n.where==="set"&&e.setDraft){let a=o(e.setDraft);e.setDraft={...e.setDraft,conditions:a.conditions}}else if(n.where==="asleep"&&e.asleepDraft){let a=o(e.asleepDraft);e.asleepDraft={...e.asleepDraft,conditions:a.conditions}}e.closeSheet()}function Ja(e){e.closeSheet()}function Si(e){let t=e.condDraft;if(!t)return r``;let n=e.person,s=[{value:"state",label:"Entity state"},{value:"numeric",label:"Number"},{value:"zone",label:"At a place (zone)"},{value:"time",label:"Time window"}].filter(o=>t.where!=="asleep"||o.value==="state"||o.value==="numeric"),i;if(t.kind==="state"){let o=t.entity?t.known??Cn(e,t.entity):[],a=[...new Set([...o,...t.states])],l=h=>H(e,{states:t.states.includes(h)?t.states.filter(u=>u!==h):[...t.states,h]}),c=e.hass?.states?.[t.entity],d=!!c&&typeof c.attributes.unit_of_measurement=="string"&&!Number.isNaN(Number(c.state));i=r`<span class="lbl">Entity</span>
      <wk-entity-picker
        label="Entity"
        .source=${e.states}
        .filter=${null}
        .value=${t.entity}
        @picked=${h=>{let u=h.detail.value;H(e,{entity:u,states:[],other:null,known:Tn.get(u)??null}),xi(e,u)}}
      ></wk-entity-picker>
      ${d?r`<div class="s">${E(e.hass,t.entity)} is a number:
            <button class="lnk inl" @click=${()=>H(e,{kind:"numeric"})}>compare it as a Number</button>.</div>`:f}
      <span class="lbl">Is</span>
      ${S([{value:"is",label:"is"},{value:"not",label:"is not"}],t.negate?"not":"is",h=>H(e,{negate:h==="not"}),"Is or is not")}
      ${t.entity?r`<div class="chips" role="group" aria-label="States">
              ${a.map(h=>{let u=t.states.includes(h);return r`<button class="rep ${u?"on":""}" aria-pressed=${u?"true":"false"} data-state=${h} @click=${()=>l(h)}>
                  ${Sn(e,t.entity,h)}
                </button>`})}
              <button
                class="rep dash ${t.other!==null?"on":""}"
                aria-pressed=${t.other!==null?"true":"false"}
                data-action="other-value"
                @click=${()=>H(e,{other:t.other===null?"":null})}
              >
                Other value
              </button>
            </div>
            ${t.other!==null?r`<input class="in" aria-label="Other value" placeholder="The state as Home Assistant stores it" .value=${t.other}
                  @input=${h=>H(e,{other:h.target.value})} />`:f}
            <div class="s">
              ${t.known===null?"Reading the entity's states\u2026 ":""}States from the entity's own list and the last 10 days. Pick more than
              one for "any of these".
            </div>`:r`<div class="s">Choose an entity: its states show here.</div>`}
      <span class="lbl">For at least</span>
      ${D(t.forMinutes,"For at least, minutes",0,240,1,h=>H(e,{forMinutes:h}),"min")}`}else if(t.kind==="numeric")i=r`<span class="lbl">Entity</span>
      <wk-entity-picker
        label="Entity with a number"
        .source=${e.states}
        .filter=${Xa}
        .value=${t.entity}
        @picked=${o=>H(e,{entity:o.detail.value})}
      ></wk-entity-picker>
      <div class="grid2">
        <label class="f"
          ><span class="lbl">Above</span
          ><input class="in" inputmode="decimal" .value=${t.above} @input=${o=>H(e,{above:o.target.value.trim()})}
        /></label>
        <label class="f"
          ><span class="lbl">Below</span
          ><input class="in" inputmode="decimal" .value=${t.below} @input=${o=>H(e,{below:o.target.value.trim()})}
        /></label>
      </div>
      <div class="s">Fill in one or both.</div>`;else if(t.kind==="zone")i=r`<span class="lbl">Person</span>
      <wk-entity-picker
        label="Person"
        .source=${e.states}
        .filter=${o=>o.startsWith("person.")||o.startsWith("device_tracker.")}
        .value=${t.person}
        @picked=${o=>H(e,{person:o.detail.value})}
      ></wk-entity-picker>
      <span class="lbl">Zone</span>
      <wk-entity-picker
        label="Zone"
        .source=${e.states}
        .filter=${o=>o.startsWith("zone.")}
        .value=${t.zone}
        @picked=${o=>H(e,{zone:o.detail.value})}
      ></wk-entity-picker>
      <div class="s">For example ${n?_(n.name):"the person's"} phone at Home: away means no ring.</div>`;else{let o=t.before<t.after;i=r`${oe("From",t.after,a=>H(e,{after:a}))} ${oe("Until",t.before,a=>H(e,{before:a}))}
      <div class="s">
        ${t.after===t.before?"From and Until must differ.":o?`Crosses midnight: from ${t.after} in the evening until ${t.before} the next day.`:`From ${t.after} until ${t.before} the same day.`}
      </div>`}return r`<div class="ebar sh">
      <button class="lnk" @click=${()=>Ja(e)}>Cancel</button>
      <h2>${t.index===null?"Add condition":"Change condition"}</h2>
      <button class="lnk strong" data-action="save-condition" @click=${()=>$i(e)}>${t.index===null?"Add":"Done"}</button>
    </div>
    <div class="form-sheet">
      <span class="lbl">Kind</span>
      <div class="chips" role="radiogroup" aria-label="Kind">
        ${s.map(o=>r`<button
              class="rep ${t.kind===o.value?"on":""}"
              role="radio"
              aria-checked=${t.kind===o.value?"true":"false"}
              @click=${()=>H(e,{kind:o.value})}
            >
              ${o.label}
            </button>`)}
      </div>
      ${t.foreign?r`<div class="hint warnbox">"${t.foreign}" was made outside this view and cannot be shown here. Saving replaces it with the condition below; Cancel keeps it.</div>`:f}
      ${i}
      ${t.check?r`<div class="s now">${t.check}</div>`:f}
      ${t.index!==null?r`<button class="danger" @click=${()=>$i(e,!0)}>${g("trash")} Remove condition</button>`:f}
    </div>`}var Za=40,Qa=30,er=400;function Ei(){let e=crypto.getRandomValues(new Uint8Array(4));return Array.from(e,t=>t.toString(16).padStart(2,"0")).join("")}function tr(e){let t=e.used_by.filter(i=>!i.action).length,n=e.used_by.filter(i=>i.action).length,s=[t?U(t,"alarm"):"",n?U(n,"alarm action"):""].filter(Boolean);return s.length?`Used by ${s.join(" and ")}`:"Not used"}function nr(e){return[...new Set(e.used_by.map(t=>t.name||"Alarm"))]}function Wn(e){return e.condition_sets.map(t=>structuredClone(t.config))}async function Rn(e,t,n,s,i){let o=await e.call("wakeup/condition_sets/set",{person:t.id,sets:n,default_conditions:s});if(!o)return!1;sr(e,t,n);let a=Array.isArray(o.copied)?o.copied:[];return e.toast(a.length?`${i}. ${T(a)} keep${a.length===1?"s":""} a copy of it.`:i),!0}function sr(e,t,n){let s=new Map(t.condition_sets.filter(o=>!n.some(a=>a.id===o.config.id)).map(o=>[o.config.id,o.config]));if(!s.size)return;let i=o=>{let a=o&&"set"in o?s.get(o.set):void 0;return a?{condition:a.condition,conditions:structuredClone(a.conditions)}:o};e.draft&&(e.draft={...e.draft,conditions:i(e.draft.conditions),actions:e.draft.actions.map(o=>({...o,conditions:i(o.conditions)}))}),e.entDraft&&(e.entDraft={...e.entDraft,entry:{...e.entDraft.entry,conditions:i(e.entDraft.entry.conditions)}})}async function Nt(e,t,n,s){let i=n.trim();if(!i)return e.toast("Give the set a name first"),null;if(t.condition_sets.some(l=>l.config.name.toLowerCase()===i.toLowerCase()))return e.toast(`There is a set called ${i} already`),null;let o=Ei(),a=[...Wn(t),{id:o,name:i,condition:s.condition,conditions:structuredClone(s.conditions)}];return await Rn(e,t,a,t.default_conditions,`Saved ${i}`)?o:null}async function ir(e,t,n,s){let i=t.default_conditions.filter(a=>a!==n),o=t.condition_sets.find(a=>a.config.id===n)?.config.name??"It";await Rn(e,t,Wn(t),s?[...i,n]:i,s?`${o} is a default condition`:`${o} is no longer a default condition`)}function Pi(e,t){let n=e.mayChange(t),s=t.condition_sets.length>=Qa,i=e.ui.defaultsOpen===!0,o=t.condition_sets.filter(l=>l.default),a=o.length?o.map(l=>l.config.name).join(", "):"None";return r`<button class="row rowbtn" data-action="default-conditions" aria-expanded=${i?"true":"false"}
      @click=${()=>e.setUi("defaultsOpen",!i)}>
      <span class="dk">${g("check","acc")}</span>
      <span class="rl"><span class="pn">Default conditions</span><span class="s">${a}</span></span>
      ${g(i?"up":"down")}
    </button>
    ${i?r`<div class="row s">Alarms that keep the default also need these to hold. Each alarm can choose others, or none.</div>
          ${t.condition_sets.map(l=>r`<div class="row dev" data-set=${l.config.id}>
                <button class="rowbtn devbtn" ?disabled=${!n} @click=${()=>Rt(e,l.config.id)}>
                  <span class="rl">
                    <span class="pn">${l.config.name}</span>
                    <span class="s">${l.config.conditions.length?l.text:"No conditions: always true"}</span>
                    ${l.error?r`<span class="s2 warn">${l.error}</span>`:r`<span class="s2">${tr(l)}</span>`}
                  </span>
                </button>
                ${M(l.default,`${l.config.name}: a default condition`,c=>{ir(e,t,l.config.id,c)},!n)}
              </div>`)}
          ${t.condition_sets.length?f:r`<div class="row s">No saved conditions yet: at home, a time window, a helper that is off.</div>`}
          ${n&&!s?r`<div class="row"><button class="lnk" data-action="new-set" @click=${()=>Rt(e,null)}>${g("plus")} New condition</button></div>`:f}`:f}`}function Rt(e,t){let n=e.person;if(!n||!e.mayChange(n))return;let s=t?n.condition_sets.find(i=>i.config.id===t):void 0;t&&!s||(e.setDraft=s?{id:s.config.id,name:s.config.name,condition:s.config.condition,conditions:structuredClone(s.config.conditions),makeDefault:s.default,check:null}:{id:null,name:"",condition:"and",conditions:[],makeDefault:!1,check:null},e.sheet="set",Mt(e))}function Dn(e,t){e.setDraft&&(e.setDraft={...e.setDraft,...t},("condition"in t||"conditions"in t)&&Mt(e))}var Ti;function Mt(e){return window.clearTimeout(Ti),new Promise(t=>{Ti=window.setTimeout(async()=>{let n=e.setDraft,s=e.person;if(!n||!s)return t();if(!n.conditions.length)return e.setDraft={...n,check:"Right now: true (no conditions)."},t();try{let i=await e.hass?.callWS({type:"wakeup/conditions/check",person:s.id,conditions:{condition:n.condition,conditions:n.conditions}});if(i&&e.setDraft?.conditions===n.conditions&&e.setDraft.condition===n.condition){let o=i.items.filter(c=>c.result===!1).map(c=>c.text),a=i.items.filter(c=>c.result===null).map(c=>c.text),l=i.result?a.length?`. Unknown, left out: ${T(a)}`:"":o.length?`. False now: ${T(o)}`:"";e.setDraft={...e.setDraft,check:`Right now: ${i.result?"true":"false"}${i.assumed?" (assumed)":""}${l}.`}}}catch(i){let o=i&&typeof i=="object"&&"message"in i?String(i.message):"";e.setDraft&&(e.setDraft={...e.setDraft,check:`Home Assistant refuses it: ${o}`})}t()},er)})}async function Ci(e,t=!1){let n=e.setDraft,s=e.person;if(!n||!s)return;let i=n.name.trim();if(!t){if(!i)return e.toast("Give the set a name first");if(s.condition_sets.some(m=>m.config.id!==n.id&&m.config.name.toLowerCase()===i.toLowerCase()))return e.toast(`There is a set called ${i} already`)}let o=n.id??Ei(),a={id:o,name:i,condition:n.condition,conditions:structuredClone(n.conditions)},l=Wn(s),c;t?c=l.filter(m=>m.id!==n.id):n.id?c=l.map(m=>m.id===n.id?a:m):c=[...l,a];let d=s.default_conditions.filter(m=>m!==o),h=!t&&n.makeDefault?s.default_conditions.includes(o)?s.default_conditions:[...d,o]:d,u=t?`Deleted ${i||"the set"}`:n.id?`Saved ${i}`:`Added ${i}`;await Rn(e,s,c,h,u)&&e.closeSheet()}function Di(e){let t=e.setDraft,n=e.person;if(!t||!n)return r``;let s=t.id?n.condition_sets.find(l=>l.config.id===t.id):void 0,i=!!s?.default,o=s?nr(s):[],a={condition:t.condition,conditions:t.conditions};return r`<div class="ebar sh">
      <button class="lnk" @click=${()=>e.closeSheet()}>Cancel</button>
      <h2>${t.id?"Saved condition":"New condition"}</h2>
      <button class="lnk strong" data-action="save-set" @click=${()=>{Ci(e)}}>Save</button>
    </div>
    <div class="form-sheet">
      <label class="lbl" for="wk-setname">Name</label>
      <input id="wk-setname" class="in" maxlength=${Za} placeholder="At home, Weekdays, Lie-in off" .value=${t.name}
        @input=${l=>Dn(e,{name:l.target.value})} />
      <div class="f row0 tight">
        <span class="rl"><span class="pn">A default condition</span>
          <span class="s">Alarms that keep ${_(n.name)} default conditions also need this to hold.</span></span>
        ${M(t.makeDefault,"A default condition",l=>Dn(e,{makeDefault:l}))}
      </div>
      ${B(e,n,a,"set",l=>Dn(e,{condition:l.condition,conditions:l.conditions}),[],"No conditions: always true.")}
      ${s?.error?r`<div class="s warn">${s.error}</div>`:f}
      ${t.check?r`<div class="s now" data-check>${t.check}</div>`:f}
      ${s?r`<div class="s">
            ${o.length?`Used by ${T(o)}. A change here changes ${o.length===1?"it":o.length===2?"both":`all ${o.length}`}.`:"Not used by any alarm yet."}
          </div>`:f}
      ${t.id?r`<button class="danger" data-action="delete-set" @click=${()=>{Ci(e,!0)}}>
              ${g("trash")} Delete
            </button>
            ${i?r`<div class="hint c">Deleting it takes it out of the default conditions; an alarm that chose it by name keeps its own copy.</div>`:o.length?r`<div class="hint c">Deleting it gives ${T(o)} ${o.length===1?"its own copy":"their own copies"}, so nothing rings differently.</div>`:f}`:f}
    </div>`}function tt(e){return e===null?"default":"none"in e?"none":"set"in e?"set":"own"}function Wi(e,t,n){let s=i=>n.find(o=>o.config.id===i)?.config.conditions.length??0;switch(tt(e)){case"default":return t.some(i=>s(i)>0);case"none":return!1;case"set":return s(e.set)>0;default:return(e.conditions??[]).length>0}}function Ri(e,t,n,s=!1){let i=s?" and the alarm rang":"";return t?{label:`${e} is asleep${i}`,detail:n?"and this alarm's conditions hold, as for its ring":null,always:!1}:n?{label:`This alarm's conditions hold${i}`,detail:"as for its ring (it does not ask for asleep)",always:!1}:s?{label:"The alarm rang",detail:"This alarm rings awake or asleep; unticked, it runs even when the alarm does not ring.",always:!1}:{label:"Only when the alarm would ring",detail:"This alarm rings awake or asleep, so this is always true.",always:!0}}function or(e,t){return[...e].sort((n,s)=>+(s.id===t)-+(n.id===t))}function Ni(e,t,n,s){let i=new Set(n.map(a=>a.id)),o=a=>(t(a)??[]).filter(l=>i.has(l));return[...or(n,s).map(a=>({place:a.id,title:a.name,items:e.filter(l=>o(l).includes(a.id))})),{place:null,title:"Every place",items:e.filter(a=>!o(a).length)}]}function Mi(e,t,n,s){let i=n.map(c=>c.id),o=c=>(t(c)??[]).filter(d=>i.includes(d)).sort((d,h)=>i.indexOf(d)-i.indexOf(h)),a=new Map;for(let c of e){let d=o(c),h=d.join(","),u=a.get(h);if(!u){let m=d.map(v=>n.find(w=>w.id===v)?.name??v),p=d.length?`In ${m.length===1?m[0]:`${m.slice(0,-1).join(", ")} and ${m[m.length-1]}`}`:"Every place";u={place:d[0]??null,title:p,items:[]},a.set(h,u)}u.items.push(c)}let l=c=>{if(!c)return i.length+1;let d=c.split(",");return s&&d.includes(s)?-1:i.indexOf(d[0])};return[...a.entries()].sort(([c],[d])=>l(c)-l(d)).map(([,c])=>c)}function zi(e,t){return!e||!e.length||!t||e.includes(t)}var ar=400;function zt(e,t){return e.join(t.condition==="or"?" or ":" and ")}function Mn(e,t){let n=e.asleep_config,s=t?n.config.places[t]:void 0;return t&&s?{entry:s,text:zt(n.places[t]?.text??[],s),own:!0}:{entry:n.config,text:zt(n.text,n.config),own:!t}}function It(e,t){let n=e.val("place",t.defaults.place)??null,s=n?e.snapshot?.hub.places.find(l=>l.id===n)?.name:void 0,{text:i,own:o}=Mn(t,s?n:null),a=i||`no sensors, so ${t.name} counts as asleep`;return s?o?`In ${s}: ${a}.`:`In ${s}, the same as Everywhere: ${a}.`:`${a}.`}function Li(e,t){let n=e.mayChange(t),s=t.asleep_config,i=e.snapshot?.hub.places??[],o=e.val("place",t.defaults.place)??null,a=[...i].sort((d,h)=>+(h.id===o)-+(d.id===o)),l=(d,h,u,m,p)=>r`<button class="row rowbtn" data-asleep=${d??"everywhere"} ?disabled=${!n} @click=${()=>zn(e,t,d)}>
      <span class="dk">${g(d?"pin":"bed","acc")}</span>
      <span class="rl">
        <span class="pn">${h} ${p?r`<span class="tag on">${p}</span>`:f}</span>
        <span class="s">${u}</span>
        ${m?r`<span class="s2 warn">${m}</span>`:f}
      </span>
      ${n?g("chev"):f}
    </button>`,c=zt(s.text,s.config)||`No sensors: ${t.name} counts as asleep`;return r`${l(null,"Everywhere",c,s.error,o&&s.config.places[o]?"":"In use")}
    ${a.map(d=>{let h=s.config.places[d.id],u=h?zt(s.places[d.id]?.text??[],h)||`No sensors: ${t.name} counts as asleep here`:"Same as Everywhere";return l(d.id,d.name,u,h?s.places[d.id]?.error??null:null,d.id===o?`${t.name} is here`:"")})}`}function zn(e,t,n){if(!e.mayChange(t))return;let s=t.asleep_config.config,i=n?s.places[n]:void 0,o=i??s;e.asleepDraft={person:t.id,place:n,own:!n||!!i,condition:o.condition,conditions:structuredClone(o.conditions),check:null},e.sheet="asleep",Lt(e)}function In(e){let t=e.asleepDraft?.person;return t?e.people.find(n=>n.id===t):void 0}function Nn(e,t){e.asleepDraft&&(e.asleepDraft={...e.asleepDraft,...t},Lt(e))}function Oi(e,t){let n=In(e);if(t.own||!n)return{condition:t.condition,conditions:t.conditions};let s=n.asleep_config.config;return{condition:s.condition,conditions:s.conditions}}var Ii;function Lt(e){return window.clearTimeout(Ii),new Promise(t=>{Ii=window.setTimeout(async()=>{let n=e.asleepDraft;if(!n)return t();let s=Oi(e,n);if(!s.conditions.length)return e.asleepDraft={...n,check:"Right now: asleep (no sensors)."},t();try{let i=await e.hass?.callWS({type:"wakeup/conditions/check",person:n.person,conditions:s}),o=e.asleepDraft;if(i&&o&&o.conditions===n.conditions&&o.condition===n.condition&&o.own===n.own){let a=i.items.filter(d=>d.result===null).map(d=>d.text),l=i.result?"asleep":"not asleep",c=a.length?`. Unknown, left out: ${T(a)}`:"";e.asleepDraft={...o,check:`Right now: ${l}${i.assumed?" (assumed)":""}${c}.`}}}catch(i){let o=i&&typeof i=="object"&&"message"in i?String(i.message):"";e.asleepDraft&&(e.asleepDraft={...e.asleepDraft,check:`Home Assistant refuses it: ${o}`})}t()},ar)})}function rr(e,t){let n={condition:t.condition,conditions:structuredClone(t.conditions)},s=structuredClone(e.places);return t.place?(t.own?s[t.place]=n:delete s[t.place],{condition:e.condition,conditions:structuredClone(e.conditions),places:s}):{...n,places:s}}async function lr(e){let t=e.asleepDraft,n=In(e);if(!t||!n)return;let s=rr(n.asleep_config.config,t);await e.call("wakeup/asleep/set",{person:n.id,asleep:s})&&(e.closeSheet(),e.toast("Asleep saved"))}function Ui(e){let t=e.asleepDraft,n=In(e);if(!t||!n)return r``;let s=t.place?e.snapshot?.hub.places.find(a=>a.id===t.place):void 0,i=s?` in ${s.name}`:"",o=Oi(e,t);return r`<div class="ebar sh">
      <button class="lnk" @click=${()=>e.closeSheet()}>Cancel</button>
      <h2 class="clip">${s?`Asleep in ${s.name}`:"Asleep everywhere"}</h2>
      <button class="lnk strong" data-action="save-asleep" @click=${()=>{lr(e)}}>Save</button>
    </div>
    <div class="form-sheet">
      <div class="s">
        ${s?`While ${n.name} is in ${s.name}, these say ${n.name} is asleep.`:`These say ${n.name} is asleep wherever no place has its own.`}
        Alarms ring only while asleep, unless an alarm says otherwise.
      </div>
      ${s?S([{value:"same",label:"Same as Everywhere"},{value:"own",label:"Its own sensors"}],t.own?"own":"same",a=>{let l=n.asleep_config.config;a==="own"&&!t.own?Nn(e,{own:!0,condition:l.condition,conditions:structuredClone(l.conditions)}):a==="same"&&Nn(e,{own:!1})},"Which sensors"):f}
      ${t.own?B(e,n,o,"asleep",a=>Nn(e,{condition:a.condition,conditions:a.conditions}),[],`No sensors: ${n.name} counts as asleep${i}, so alarms ring.`):B(e,n,o,"asleep",null,[],`No sensors: ${n.name} counts as asleep, so alarms ring.`)}
      <div class="s">Entity states only: a focus, a bed sensor, a helper. A zone or a time belongs in conditions.</div>
      ${t.check?r`<div class="s now" data-check>${t.check}</div>`:f}
      <div class="s">When no sensor can be read, ${_(n.name)} "Ring when asleep is unknown" decides.</div>
    </div>`}var Ln=new Set(["entity","number","boolean","select","text","time","duration","color_temp"]),cr=6,Hn={action:"",target:{},data:{}};function st(e,t){let[n,s]=t.split(".");return n&&s?e.hass?.services?.[n]?.[s]:void 0}function nt(e,t){try{return e.hass?.localize?.(t)||""}catch{return""}}var Hi=!1;function dr(e){Hi||!e.hass?.loadBackendTranslation||(Hi=!0,e.hass.loadBackendTranslation("services").then(()=>e.requestUpdate(),()=>{}))}function Fn(e,t){let[n,s]=t.split(".");return st(e,t)?.name||nt(e,`component.${n}.services.${s}.name`)||t}function On(e,t){let[n,s]=t.split(".");return st(e,t)?.description||nt(e,`component.${n}.services.${s}.description`)}function ur(e){return!!e.response&&e.response.optional===!1}function fr(e){let t=[];for(let[n,s]of Object.entries(e.hass?.services??{}))for(let[i,o]of Object.entries(s)){if(ur(o))continue;let a=`${n}.${i}`;t.push({value:a,name:Fn(e,a),detail:a,words:`${n} ${On(e,a)}`})}return t}function Ot(e,t){let[n,s]=t.split("."),i=`component.${n}.services.${s}.fields`,o=[],a=l=>{for(let[c,d]of Object.entries(l??{}))d.fields&&!d.selector?a(d.fields):o.push({...d,key:c,name:d.name||nt(e,`${i}.${c}.name`)||c.replace(/_/g," "),description:d.description||nt(e,`${i}.${c}.description`)})};return a(st(e,t)?.fields),o}function Ut(e){return Object.keys(e.selector??{})[0]??""}function hr(e,t){return e.selector?.[t]??{}}function ji(e){return(Array.isArray(e)?e:e?[e]:[]).flatMap(n=>{let s=n?.domain;return Array.isArray(s)?s:s?[s]:[]})}function Bi(e){if(e.kind!=="service")return e.entities;let t=[e.call?.target.entity_id,e.call?.data.entity_id].flatMap(n=>Array.isArray(n)?n:n?[n]:[]);return[...new Set(t.filter(n=>typeof n=="string"))]}function Vi(e,t){if(!t?.action)return"Choose an action first";let n=st(e,t.action);if(!n)return`${t.action} is not an action in this home`;let s=Object.values(t.target).flat();if(n.target&&!s.length&&n.target.entity)return"Choose what it acts on";for(let i of Ot(e,t.action)){if(!i.required)continue;if(!Ln.has(Ut(i)))return`${i.name??i.key} cannot be set here: use a script for this action`;let o=t.data[i.key];if(o===void 0||o===""||Array.isArray(o)&&!o.length)return`Fill in ${i.name??i.key}`}return""}function Un(e,t,n){let s=e.actDraft;s&&(e.actDraft={...s,config:{...s.config,call:t,...n!==void 0?{name:n}:{}}})}function mr(e,t,n,s){let i={...t.data};s===void 0||s===""||Array.isArray(s)&&!s.length?delete i[n]:i[n]=s,Un(e,{...t,data:i})}function Ki(e,t,n,s,i,o){let a=l=>!s.length||s.includes(l.split(".")[0]);return r`${n.length&&i?r`<div class="chips">
          ${n.map(l=>r`<button class="rep on" aria-label="Remove ${E(e.hass,l)}" @click=${()=>o(n.filter(c=>c!==l))}>
                ${E(e.hass,l)}<span class="x">${g("close")}</span>
              </button>`)}
        </div>`:f}
    <wk-entity-picker
      label=${t}
      .source=${e.states}
      .filter=${a}
      .exclude=${i?n:[]}
      .value=${i?"":n[0]??""}
      placeholder=${i&&n.length?"Add another":"Search"}
      @picked=${l=>{i&&(l.target.value=""),o(i?[...n.filter(c=>c!==l.detail.value),l.detail.value]:[l.detail.value])}}
    ></wk-entity-picker>`}function Fi(e,t,n,s,i,o){return r`<span class="numunit">
    <input class="in short num" inputmode="decimal" aria-label=${e} placeholder=${i!==void 0&&o!==void 0?`${i}\u2013${o}`:""}
      .value=${typeof t=="number"?String(t):""}
      @change=${a=>{let l=a.target.value.trim(),c=Number(l);l===""||Number.isNaN(c)?s(void 0):s(Math.min(o??1/0,Math.max(i??-1/0,c)))}} />${n?r`<span class="s">${n}</span>`:f}</span>`}function pr(e,t,n){let s=Ut(n),i=hr(n,s),o=n.name??n.key,a=t.data[n.key],l=a??n.default,c=u=>mr(e,t,n.key,u),d=r`<span class="lbl">${o}${n.required?"":" (optional)"}</span>`,h=n.description?r`<div class="s">${n.description}</div>`:f;switch(s){case"entity":{let u=!!i.multiple,m=(Array.isArray(a)?a:a?[a]:[]).map(String);return r`<div class="anyf">${d}${Ki(e,o,m,ji(i.filter??(i.domain?[{domain:i.domain}]:[])),u,p=>c(u?p:p[0]))}
        ${!u&&!n.required&&m.length?r`<button class="lnk start" @click=${()=>c(void 0)}>Clear ${o}</button>`:f}${h}</div>`}case"boolean":return r`<div class="anyf"><div class="f row0 tight"><span class="pn">${o}</span>${M(l===!0,o,u=>c(u))}</div>${h}</div>`;case"number":case"color_temp":{let u=s==="color_temp"?i.unit==="mired"?"mired":"K":String(i.unit_of_measurement??""),m=typeof i.min=="number"?i.min:typeof i.min_kelvin=="number"?i.min_kelvin:void 0,p=typeof i.max=="number"?i.max:typeof i.max_kelvin=="number"?i.max_kelvin:void 0;return r`<div class="anyf">${d}${Fi(o,a,u,c,m,p)}${h}</div>`}case"select":{let u=typeof i.translation_key=="string"?i.translation_key:"",m=t.action.split(".")[0],p=w=>u&&nt(e,`component.${m}.selector.${u}.options.${w}`)||w.replace(/_/g," "),v=(i.options??[]).map(w=>typeof w=="object"&&w?{value:String(w.value),label:String(w.label??w.value)}:{value:String(w),label:p(String(w))});if(i.multiple){let w=Array.isArray(a)?a.map(String):[];return r`<div class="anyf">${d}<div class="chips">
            ${v.map(k=>{let N=w.includes(k.value);return r`<button class="rep ${N?"on":""}" aria-pressed=${N?"true":"false"} @click=${()=>c(N?w.filter($=>$!==k.value):[...w,k.value])}>${k.label}</button>`})}
          </div>${h}</div>`}return v.length<=cr?r`<div class="anyf">${d}<div class="chips" role="radiogroup" aria-label=${o}>
            ${v.map(w=>{let k=a===w.value;return r`<button class="rep ${k?"on":""}" role="radio" aria-checked=${k?"true":"false"} @click=${()=>c(k&&!n.required?void 0:w.value)}>${w.label}</button>`})}
          </div>${h}</div>`:r`<div class="anyf">${d}${z(typeof a=="string"?a:"",[{value:"",label:n.required?"Choose":"Not set"},...v],w=>c(w||void 0),o)}${h}</div>`}case"time":{let u=`${o}${n.required?"":" (optional)"}`;return r`<div class="anyf">${oe(u,typeof a=="string"?a:"07:00",m=>c(`${m}:00`))}
        ${a===void 0?r`<div class="s">Not set: change the time to send one.</div>`:n.required?f:r`<button class="lnk start" @click=${()=>c(void 0)}>Clear the time</button>`}${h}</div>`}case"duration":{let u=a&&typeof a=="object"?a:{},m=(p,v,w)=>Fi(`${o}, ${p}`,u[p]??(a?0:void 0),v,k=>{let N={hours:u.hours??0,minutes:u.minutes??0,seconds:u.seconds??0,[p]:Math.min(w,Math.max(0,Math.round(k??0)))};c(N.hours||N.minutes||N.seconds?N:void 0)});return r`<div class="anyf">${d}<div class="durrow">${m("hours","h",999)}${m("minutes","min",59)}${m("seconds","s",59)}</div>${h}</div>`}case"text":{let u=typeof a=="string"?a:"",m=typeof n.example=="string"?n.example:"",p=v=>c(v.target.value);return r`<div class="anyf">${d}${i.multiline?r`<textarea class="in area" aria-label=${o} placeholder=${m} .value=${u} @input=${p}></textarea>`:r`<input class="in" aria-label=${o} placeholder=${m} .value=${u} @input=${p} />`}${h}</div>`}default:return f}}function gr(e,t){let n=t.action?Ot(e,t.action):[],s=t.target.entity_id??[],i=l=>typeof l=="string"&&e.hass?.states?.[l]?E(e.hass,l):typeof l=="object"?JSON.stringify(l):String(l),o=l=>Array.isArray(l)?l.map(i).join(", "):i(l),a=Object.entries(t.data).filter(([,l])=>l!=null&&l!=="");return r`<div class="anyro" data-readonly="any-action">
    <span class="lbl">Action</span>
    <div class="pn">${t.action?Fn(e,t.action):"None"}</div>
    ${t.action?r`<div class="s"><span class="num">${t.action}</span></div>`:f}
    ${s.length?r`<span class="lbl">Acts on</span><div class="s">${s.map(l=>E(e.hass,l)).join(", ")}</div>`:f}
    ${a.map(([l,c])=>r`<span class="lbl">${n.find(d=>d.key===l)?.name??l}</span><div class="s">${o(c)}</div>`)}
  </div>`}function Gi(e,t){dr(e);let n=t.config.call??Hn;if(!e.admin)return gr(e,n);let s=n.action?st(e,n.action):void 0,i=n.action?Ot(e,n.action):[],o=i.filter(u=>!Ln.has(Ut(u))),a=o.filter(u=>u.required),l=ji(s?.target?.entity),c=n.target.entity_id??[],d=Object.entries(n.target).filter(([u,m])=>u!=="entity_id"&&m?.length),h=s?Object.keys(n.data).filter(u=>!i.some(m=>m.key===u)):[];return r`<span class="lbl">Action</span>
    <wk-entity-picker
      label="Action"
      .items=${fr(e)}
      .value=${n.action}
      placeholder="Search actions"
      @picked=${u=>{let m=u.detail.value;if(m===n.action)return;let p=Fn(e,m),v=Object.fromEntries(Ot(e,m).filter(w=>w.required&&w.default!==void 0).map(w=>[w.key,w.default]));Un(e,{action:m,target:{},data:v},t.config.name.trim()?void 0:p.slice(0,40))}}
    ></wk-entity-picker>
    ${n.action&&!s?r`<div class="s warn">${n.action} is not an action in this home now.</div>`:f}
    ${s?r`<div class="s"><span class="num">${n.action}</span>${On(e,n.action)?` \xB7 ${On(e,n.action)}`:""}</div>`:f}
    ${s?.target?r`<div class="anyf"><span class="lbl">Acts on</span>
          ${Ki(e,"Acts on",c,l,!0,u=>Un(e,{...n,target:{...n.target,entity_id:u}}))}
          ${d.length?r`<div class="s">Also ${d.map(([u,m])=>`${m?.length} ${u.replace("_id","")}${m?.length===1?"":"s"}`).join(", ")}, set elsewhere.</div>`:f}
        </div>`:f}
    ${i.filter(u=>Ln.has(Ut(u))).map(u=>pr(e,n,u))}
    ${a.length?r`<div class="s warn">${a.map(u=>u.name??u.key).join(", ")} cannot be set here: use a script for this action.</div>`:f}
    ${o.length&&!a.length?r`<div class="s">Not shown: ${o.map(u=>u.name??u.key).join(", ")}. Use a script to set ${o.length===1?"it":"them"}.</div>`:f}
    ${h.length?r`<div class="s">Kept as saved: ${h.join(", ")}.</div>`:f}`}var vr=720,jn="__custom";function Bn(e){return e.when??(e.offset>0?"always":"asleep")}function Vn(e,t){return t.whenKind==="trigger"&&C(e,t.trigger)?.config.kind==="event"}function wr(e,t,n){return n?"set"in n?t.condition_sets.find(s=>s.config.id===n.set)?.config.name??"a deleted set":n.conditions.length>1?U(n.conditions.length,"condition"):n.conditions[0]?q(e,n.conditions[0]):"":""}function kr(e,t,n,s=!1){let i=Bn(n)==="asleep"?"only while asleep":"always",o=wr(e,t,n.conditions);return[Ee(s&&n.offset<0?0:n.offset),i,o].filter(Boolean).join(" \xB7 ")}function Yi(e,t){return t.actions.map(n=>({entry:n,view:e.actions.find(s=>s.config.id===n.action)})).filter(n=>!!n.view)}function Xi(e,t){let n=Yi(e,t).map(s=>s.view.config.name);return n.length?n.join(", "):"No actions"}function Ji(e,t,n){let s=t.actions.filter(o=>!n.actions.some(a=>a.action===o.config.id)),i=s.length?r`<button class="lnk" data-action="add-alarm-action" @click=${()=>e.sheet="pick-action"}>+ Add action</button>`:f;return!e.cols||!Kn(t,n).length?i:r`<span class="links">
    <button class="lnk" data-action="copy-actions" aria-label="Copy actions from another alarm" @click=${()=>e.sheet="copy-actions"}>
      Copy
    </button>
    ${s.length?r`<span class="dot-sep" aria-hidden="true">·</span>${i}`:f}
  </span>`}function Kn(e,t){return e.alarms.filter(n=>n.config.id!==t.id&&n.config.actions.length)}function Zi(e,t,n){let s=Yi(t,n),i=e.cols?[]:Kn(t,n),o=e.snapshot?.hub.places??[],a=e.val("place",t.defaults.place)??null,l=Mi(s,u=>u.view.config.places,o,a),c=l.length>1||l.some(u=>u.place!==null),d=({entry:u,view:m})=>r`<button class="row rowbtn" data-entry=${u.action} @click=${()=>Gn(e,u,!1)}>
      <span class="dk">${g(Je(m.config),"acc")}</span>
      <span class="rl">
        <span class="pn">${m.config.name}</span>
        <span class="s">${kr(e,t,u,Vn(e,n))}</span>
        ${m.on?f:r`<span class="s2 warn">Paused for every alarm (Actions)</span>`}
      </span>
      ${g("chev")}
    </button>`,h=a?o.find(u=>u.id===a)?.name:void 0;return r`<div class="card" data-section="actions">
      ${l.map(u=>{let m=a&&h&&!zi(u.items[0]?.view.config.places,a);return r`${c?r`<div class="row grp ${m?"off":""}" data-group=${u.place??"every"}>
                <span class="s">${u.title}${a&&h&&!m&&u.place?` \xB7 ${t.name} is here`:""}${m?` \xB7 skipped while ${t.name} is in ${h}`:""}</span>
              </div>`:f}
          ${u.items.map(d)}`})}
      ${s.length?f:r`<div class="row s">
            ${t.actions.length?"No actions for this alarm.":"No actions yet: make them in Actions (lights, covers, heating)."}
          </div>`}
    </div>
    ${i.length?r`<button class="lnk below" data-action="copy-actions" @click=${()=>e.sheet="copy-actions"}>
          ${g("copy")} Copy actions from another alarm
        </button>`:f}`}function Gn(e,t,n){e.entDraft={entry:structuredClone(t),added:n},e.sheet="alarm-action"}function Pe(e,t){let n=e.entDraft;n&&(e.entDraft={...n,entry:{...n.entry,...t}})}function qi(e,t=!1){let n=e.entDraft,s=e.draft;if(!n||!s)return;let i=n.entry.action,o;t?o=s.actions.filter(a=>a.action!==i):s.actions.some(a=>a.action===i)?o=s.actions.map(a=>a.action===i?n.entry:a):o=[...s.actions,n.entry],e.draft={...s,actions:o},e.closeSheet()}function br(e,t,n,s,i){let o=Bn(s)==="asleep",a=s.conditions,l=a?"set"in a?`the set ${t.condition_sets.find($=>$.config.id===a.set)?.config.name??"(deleted)"} holds`:a.conditions.length?a.conditions.length===1?q(e,a.conditions[0]):a.condition==="and"?"its conditions hold":"one of its conditions holds":"":"",c=Qi(t,n,s),d=c.always?"":c.label.replace(/^This alarm's/,"this alarm's").replace(/^The alarm/,"the alarm"),h=[o?d:"",l].filter(Boolean),u=h.length?` if ${h.join(" and ")}`:"",m=Vn(e,n),p=m&&s.offset<0?0:s.offset,v=m?null:Et(e,t,n),w;if(v===null)w=p?`Runs ${Ee(p)}`:"Runs when the alarm rings";else{let $=v+p*6e4;w=`Runs at ${A($,e.zone)} ${ae(new Date($).toISOString(),e.now,e.zone)}`}let k=i?.config,N=k?.kind==="light"&&k.fade?k.fade.minutes?` The fade takes ${O(k.fade.minutes)}.`:p<0?` The fade takes the ${O(-p)}.`:" The fade takes 15 min.":"";return`${w}${u}.${N}${o&&!c.always?"":" It runs even when the alarm does not ring."}`}function Qi(e,t,n){let s=Wi(t.conditions,e.default_conditions,e.condition_sets);return Ri(e.name,t.ring_asleep,s,n.offset>0)}function $r(e,t,n,s){if(!s)return[];let i=n.conditions,o=i===null?t.condition_sets.filter(h=>h.default).flatMap(h=>h.config.conditions):"none"in i?[]:"set"in i?t.condition_sets.find(h=>h.config.id===i.set)?.config.conditions??[]:i.conditions,a=[...n.ring_asleep?Mn(t,e.val("place",t.defaults.place)??null).entry.conditions:[],...o],l=h=>{if(h.condition==="not")return(h.conditions??[]).flatMap(l);let u=h.entity_id;return(Array.isArray(u)?u:[u]).filter(m=>typeof m=="string"&&!!m)},c=Bi(s.config),d=a.flatMap(l).filter(h=>c.includes(h));return[...new Set(d)].map(h=>E(e.hass,h))}function eo(e){let t=e.entDraft,n=e.person,s=e.draft;if(!t||!n||!s)return r``;let i=t.entry,o=n.actions.find($=>$.config.id===i.action),a=o?.config.name??"Action",l=s.name.trim()||(s.whenKind==="trigger"?C(e,s.trigger)?.config.label??"this alarm":"this alarm"),c=Vn(e,s),d=i.offset<0?"before":i.offset>0?"after":"at",h=Math.abs(i.offset)||15,u=i.conditions,m=u?"set"in u?u.set:jn:"",p=u&&!("set"in u)?u:null,v=u&&"set"in u?n.condition_sets.find($=>$.config.id===u.set):void 0,w=s.actions.map($=>$.action),k=$r(e,n,s,o),N=e.ui.entrySetName;return r`<div class="ebar sh">
      <button class="lnk" @click=${()=>e.closeSheet()}>Cancel</button>
      <h2 class="clip">${a} in ${l}</h2>
      <button class="lnk strong" data-action="done-entry" @click=${()=>qi(e)}>${t.added?"Add":"Done"}</button>
    </div>
    <div class="form-sheet">
      <div class="s">${o?Ze(o):"This action was deleted."} (set in Actions).</div>
      <span class="lbl">When</span>
      ${S([{value:"before",label:"Before",disabled:c},{value:"at",label:"With the alarm"},{value:"after",label:"After"}],c&&d==="before"?"at":d,$=>Pe(e,{offset:$==="at"?0:$==="before"?-h:h}),"When it runs")}
      ${d!=="at"&&!(c&&d==="before")?D(Math.abs(i.offset),`${a}: minutes ${d} the alarm`,1,vr,5,$=>Pe(e,{offset:d==="before"?-$:$}),"min"):f}
      ${c?r`<div class="s">The alarm waits for an event, so nothing can run before it.</div>`:f}
      <span class="lbl">Only when</span>
      ${(()=>{let $=Qi(n,s,i),$e=Bn(i)==="asleep";return r`<button class="chk gate" role="checkbox" aria-checked=${$e?"true":"false"} data-action="entry-asleep"
          @click=${()=>Pe(e,{when:$e?"always":"asleep"})}>
          ${g($e?"check":"box",$e?"acc":"")}
          <span class="rl"><span class="pn">${$.label}</span>${$.detail?r`<span class="s">${$.detail}</span>`:f}</span>
        </button>`})()}
      ${k.length?r`<div class="s">${g("info")} ${a} changes ${T(k)}, so the alarm checks ${k.length===1?"it":"them"} once, just
            before ${a} runs.</div>`:f}
      ${z(m,[{value:"",label:"No extra conditions"},...n.condition_sets.map($=>({value:$.config.id,label:$.config.name})),{value:jn,label:"Custom for this action"},...u&&"set"in u&&!v?[{value:u.set,label:"A deleted set"}]:[]],$=>Pe(e,{conditions:$===""?null:$===jn?structuredClone(p??{condition:"and",conditions:v?.config.conditions??[]}):{set:$}}),"Extra conditions")}
      ${u&&"set"in u&&!v?r`<div class="s warn">${g("info")} This set was deleted: choose another one.</div>`:f}
      ${v?B(e,n,v.config,"entry",null,w,"No conditions: always true."):f}
      ${p?r`${B(e,n,p,"entry",$=>Pe(e,{conditions:$}),w,"No extra conditions yet.")}
            ${p.conditions.length?N==null?r`<button class="lnk" data-action="entry-save-set" @click=${()=>e.setUi("entrySetName","")}>Save as a named set</button>`:r`<div class="namerow">
                    <input class="in" maxlength="40" aria-label="Name of the new set" placeholder="Name of the set" .value=${N}
                      @input=${$=>e.setUi("entrySetName",$.target.value)} />
                    <button class="btn" @click=${async()=>{let $=await Nt(e,n,N,p);$&&(Pe(e,{conditions:{set:$}}),e.setUi("entrySetName",null))}}>Save</button>
                  </div>`:f}`:f}
      <div class="s now">${br(e,n,s,i,o)}</div>
      ${t.added?f:r`<button class="danger" data-action="remove-entry" @click=${()=>qi(e,!0)}>${g("trash")} Remove from this alarm</button>`}
    </div>`}function to(e){let t=e.person,n=e.draft;if(!t||!n)return r``;let s=Kn(t,n),i=o=>{let a=o.config.actions.filter(d=>t.actions.some(h=>h.config.id===d.action)),l=new Set(a.map(d=>d.action)),c=e.draft;c&&(e.draft={...c,actions:[...c.actions.filter(d=>!l.has(d.action)),...structuredClone(a)]},e.closeSheet(),e.toast(`Copied ${U(a.length,"action")} from ${o.config.name||"the alarm"}`))};return r`<div class="card flat picklist">
      ${s.map(o=>{let a=o.config.actions.map(l=>{let c=t.actions.find(d=>d.config.id===l.action);return c?`${c.config.name} (${Ee(l.offset)})`:null}).filter(l=>!!l);return r`<button class="row rowbtn" data-copy=${o.config.id} @click=${()=>i(o)}>
          <span class="dk">${g("alarm")}</span>
          <span class="rl"><span class="pn">${o.config.name||"Alarm"}</span><span class="s">${a.join(", ")}</span></span>
          ${g("copy")}
        </button>`})}
    </div>
    <div class="hint">Each action comes with its time, whether it runs only while asleep, and its conditions. An action this alarm has
      already is replaced by the copy.</div>`}var yr={critical:!0,title:"{alarm}",message:"Wake up, it is {time}",buttons:["snooze","stop"],final_note:!0,awake_text:"Finally! Good morning.",timeout_text:"No response after {minutes} min"},no=30;function it(e){let t=yr;return{critical:e?.critical??t.critical,title:e?.title||t.title,message:e?.message||t.message,buttons:e?.buttons??t.buttons,final_note:e?.final_note??t.final_note,awake_text:e?.awake_text||t.awake_text,timeout_text:e?.timeout_text||t.timeout_text}}function qn(e,t){return e.replace(/\{(\w+)\}/g,(n,s)=>t[s]??n)}function so(e){let t=e.filter(s=>typeof s=="number"&&s>0),n=t.length?Math.max(...t):0;return n<=no?no:Math.ceil(n)}function io(e,t,n,s){if(e&&e!=="random")return[e];for(let i of[t,n,s]){let o=i.filter(a=>a);if(o.length)return[...new Set(o)]}return[]}function Yn(e,t,n){let s=[];return e.includes("snooze")&&n&&t>0&&s.push(`Snooze ${t} min`),e.includes("stop")&&s.push("Stop"),s}function oo(e,t){let n=Yn(e.buttons,1,!0).map(i=>i.replace(/ \d+ min$/,"")),s=[e.critical?"Critical alert":"Not critical",n.length?n.join(" and "):"No buttons",t];return e.final_note||s.push("No final note"),s.join(" \xB7 ")}var Xn="/api/media_source/local_source/upload",xr=20*1024*1024;function ot(e){if(typeof e=="string")return r`<p>${e}</p>`;if(Array.isArray(e))return r`<ol>
      ${e.filter(t=>typeof t=="string").map(t=>r`<li>${t}</li>`)}
    </ol>`;if(e&&typeof e=="object"){let t=Object.entries(e),n=t.filter(([i,o])=>i==="steps"&&Array.isArray(o)),s=t.filter(([,i])=>typeof i=="string");return r`${n.map(([,i])=>ot(i))}${s.map(([,i])=>ot(i))}`}return f}async function Ar(e,t){let n=e.hass;if(!n)throw new Error("Not connected");if(n.fetchWithAuth)return n.fetchWithAuth(Xn,{method:"POST",body:t});let s=n.hassUrl?n.hassUrl(Xn):Xn,i=n.auth?.data?.access_token??"";return fetch(s,{method:"POST",body:t,headers:{Authorization:`Bearer ${i}`}})}async function _r(e,t,n){if(!t.folder_id)return;for(let i of n){let o=i.name.lastIndexOf("."),a=o>=0?t.types[i.name.slice(o).toLowerCase()]:void 0;if(!a){e.toast(`${i.name} is not a sound file Wake-up knows`);continue}if(i.size>xr){e.toast(`${i.name} is larger than 20 MB`);continue}e.setUi("uploading",i.name);let l=new FormData;l.append("media_content_id",t.folder_id),l.append("file",new File([i],i.name,{type:a}));try{let c=await Ar(e,l);c.ok?e.toast(`Uploaded ${i.name}`):e.toast(`Upload of ${i.name} failed (${c.status})`)}catch(c){e.toast(`Upload of ${i.name} failed: ${ve(c)}`)}}e.setUi("uploading",null),await e.loadSounds();let s=e.sounds;if(s?.ffmpeg_ok)for(let i of n){let o=s.files.find(a=>a.name===i.name);o&&!o.iphone_ok&&await lo(e,o,!0)}}async function lo(e,t,n=!1){e.setUi("copying",t.name);let s=await e.call("wakeup/sounds/iphone_copy",{name:t.name});e.setUi("copying",null),s&&e.toast(`${n?"Uploaded; made":"Made"} ${typeof s.name=="string"?s.name:"an iPhone copy"}`),await e.loadSounds()}async function Sr(e,t){e.setUi("confirm",null);try{await e.hass?.callWS({type:"media_source/local_source/remove",media_content_id:t.media_id}),e.toast(`Deleted ${t.name}`)}catch(n){e.toast(ve(n))}await e.loadSounds()}async function ao(e,t,n){let s=n.trim();if(!s||s===t.name){e.setUi("rename",null);return}let i=await e.call("wakeup/sounds/rename",{name:t.name,new_name:s});i&&(e.setUi("rename",null),e.toast(`Renamed to ${typeof i.name=="string"?i.name:s}`),await e.loadSounds())}function Tr(e){let t=[r`${ii(e.seconds)}`,r`${oi(e.size)}`];return e.iphone_ok&&t.push(r`iPhone ready`),e.playable?e.iphone_ok||t.push(r`Speakers only`):t.push(r`iPhones only`),r`${t.map((n,s)=>r`${s?" \xB7 ":""}${n}`)}`}function co(e,t){let n=t.name.replace(/\.[^.]+$/,"");return e.files.find(s=>s.name===`${n} iPhone.wav`)}async function Cr(e,t,n){if(e.ui.help===n.name){e.setUi("help",null);return}!n.iphone_ok&&!co(t,n)&&e.admin&&t.ffmpeg_ok&&await lo(e,n),e.setUi("help",n.name)}function Er(e,t,n,s){let i=n.iphone_ok?n:co(t,n);return r`<div class="help">
    <b>For iPhone</b>
    ${i?r`${i===n?f:r`<p>An iPhone cannot play ${n.name.replace(/^.*\./,"")}: import <strong>${i.name}</strong>, the whole sound as .wav.</p>`}
          <a class="btn small" href=${i.url} download=${i.name}>${g("download")} Download ${i.name}</a>
          ${ot(s)}
          <p>Then choose ${i.name} as the sound for the iPhone here.</p>`:r`<p class="warn">This format plays the default sound on an iPhone.</p>
          <p>
            ${e.admin?t.ffmpeg_ok?"The iPhone copy could not be made; try again.":"No ffmpeg in Home Assistant: convert it to .wav on a computer, then upload it.":"An admin can make an iPhone copy here."}
          </p>`}
  </div>`}function Pr(e,t,n){let s=e.admin,i=e.ui.playing===n.name,o=e.ui.help===n.name,a=e.ui.rename===n.name,l=e.ui.confirm===n.name,c=t.help.iphone;return r`<div class="item"><div class="row snd">
      <button
        class="pl"
        aria-label="${i?"Stop":"Play"} ${n.name}"
        ?disabled=${!n.url}
        @click=${()=>e.play(n.name,n.url)}
      >
        ${g(i?"pause":"play")}
      </button>
      <div class="rl">
        ${a?r`<input
              class="in"
              aria-label="New name for ${n.name}"
              .value=${n.name}
              @keydown=${d=>{d.key==="Enter"&&ao(e,n,d.target.value),d.key==="Escape"&&e.setUi("rename",null)}}
            />
            <div class="exp-btns">
              <button
                class="btn"
                @click=${d=>{let h=d.target.closest(".rl")?.querySelector("input");ao(e,n,h?.value??"")}}
              >
                Rename
              </button>
              <button class="btn ghost" @click=${()=>e.setUi("rename",null)}>Cancel</button>
            </div>
            ${c?r`<div class="s">${ot(c.rename_note)}</div>`:f}`:r`<span class="pn">${n.name}</span>
              <span class="s">${Tr(n)}</span>
`}
        ${l?r`<div class="exp-btns">
              <button class="btn danger-btn" @click=${()=>{Sr(e,n)}}>Delete the file</button>
              <button class="btn ghost" @click=${()=>e.setUi("confirm",null)}>Keep</button>
            </div>`:f}
        ${c&&!a?r`<button
              class="lnk small"
              data-action="for-iphone"
              aria-expanded=${o?"true":"false"}
              ?disabled=${e.ui.copying===n.name}
              @click=${()=>{Cr(e,t,n)}}
            >
              ${g("phone")} ${e.ui.copying===n.name?"Making an iPhone copy\u2026":"For iPhone"}
              ${e.ui.copying===n.name?f:g(o?"up":"down")}
            </button>`:f}
      </div>
      ${s&&!a?r`<span class="snd-acts">
            <button class="ib" aria-label="Rename ${n.name}" @click=${()=>e.setUi("rename",n.name)}>
              ${g("edit")}
            </button>
            <button class="ib" aria-label="Delete ${n.name}" @click=${()=>e.setUi("confirm",n.name)}>
              ${g("trash")}
            </button>
          </span>`:f}
    </div>
    ${o&&c&&!a?Er(e,t,n,c):f}</div>`}function Dr(e,t){let n=Object.keys(t.types).map(a=>a.replace(".","")),s=[...Object.keys(t.types),"audio/*"].join(","),i=typeof e.ui.uploading=="string",o=a=>{a?.length&&_r(e,t,[...a])};return r`<label
    class="up ${e.ui.drag?"drag":""}"
    @dragover=${a=>{a.preventDefault(),e.ui.drag||e.setUi("drag",!0)}}
    @dragleave=${()=>e.setUi("drag",!1)}
    @drop=${a=>{a.preventDefault(),e.setUi("drag",!1),o(a.dataTransfer?.files)}}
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
      @change=${a=>{let l=a.target;o(l.files),l.value=""}}
    />
  </label>`}async function ro(e,t){await e.call("wakeup/hub/update",{changes:{typed:t}})}async function Wr(e,t,n){await e.call("wakeup/hub/update",{changes:{typed_seconds:{[t]:n}}})}function Rr(e,t){let n=e.snapshot?.hub.typed??t.typed,s=e.snapshot?.hub.typed_seconds??t.typed_seconds??{},i=e.ui.addTyped===!0,o=l=>{let c=l?.value.trim();c&&!n.includes(c)&&ro(e,[...n,c]),e.setUi("addTyped",!1)},a=Object.entries(t.help).filter(([l])=>l==="android");return r`${R("Sounds already on the devices",e.admin?r`<button class="lnk" @click=${()=>e.setUi("addTyped",!i)}>${g("plus")} Add name</button>`:f)}
    <div class="card pad">
      ${n.length?r`<div class="typedrows">
            ${n.map(l=>{let d=t.files.find(h=>h.name===l)?.seconds??null;return r`<div class="typedrow" data-typed=${l}>
                <span class="pn">${l}</span>
                ${d!==null?r`<span class="s">${Math.round(d)} s (from the file in Home Assistant)</span>`:r`<label class="s typedlen">
                      Length
                      <input
                        class="in num"
                        type="number"
                        min="1"
                        max="3600"
                        inputmode="numeric"
                        placeholder="?"
                        aria-label="Length of ${l} in seconds"
                        .value=${String(s[l]??"")}
                        ?disabled=${!e.admin}
                        @change=${h=>{let u=parseInt(h.target.value,10);Wr(e,l,u>=1&&u<=3600?u:null)}}
                      />
                      s
                    </label>`}
                ${e.admin?r`<button class="x" aria-label="Remove ${l}" @click=${()=>{ro(e,n.filter(h=>h!==l))}}>
                      ${g("close")}
                    </button>`:f}
              </div>`})}
          </div>
          <div class="s">
            A phone set to notify again when the sound ends waits this long before the next notification; with no length, every 30 s.
          </div>`:r`<span class="s">None yet.</span>`}
      ${i?r`<div class="addline">
            <input
              class="in"
              aria-label="Name of a sound on the devices"
              placeholder="Name as on the device"
              @keydown=${l=>{l.key==="Enter"&&o(l.target),l.key==="Escape"&&e.setUi("addTyped",!1)}}
            />
            <button
              class="btn"
              @click=${l=>o(l.target.parentElement?.querySelector("input"))}
            >
              Add
            </button>
          </div>`:f}
      <div class="s helptext">${a.map(([,l])=>ot(l))}</div>
    </div>`}function uo(e,t){let n=e.sounds,s=r`<div id="wk-sounds">
    ${R("Sounds",r`<span class="links"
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
    ${e.admin&&n.media_ok&&n.folder_id?Dr(e,n):f}
    ${n.media_ok?r`<div class="card list2">
          ${n.files.map(i=>Pr(e,n,i))}
          ${n.files.length?f:r`<div class="row s">No sounds in the Wake-up folder yet.</div>`}
        </div>`:f}
    ${Rr(e,n)}
  `:r`${s}<div class="card pad s">Loading sounds…</div>`}function fo(e){let t=e.sounds,n=t?.help??{},s=n.iphone??{},i=Array.isArray(s.formats)?s.formats.map(String).join(", "):".wav, .caf or .aiff",o=typeof n.not_converted=="string"?n.not_converted:"Uploads are stored as they are: Wake-up does not convert them, except the iPhone copy.";return r`<div class="helpsheet">
    <p><b>${o}</b>${t?.ffmpeg_ok?" Home Assistant has ffmpeg, so a sound an iPhone cannot play gets an iPhone copy.":" Home Assistant has no ffmpeg now, so convert sounds for an iPhone on a computer."}</p>
    <p><b>iPhone</b> plays ${i} for critical alerts, at full length. Import custom sounds in the Companion app, under Notifications, Sounds.</p>
    <p>${typeof n.android=="string"?n.android:"Android phones play the sound chosen for the alarm channel on the phone."}</p>
    <p><b>Speakers</b> play the uploaded file as it is (mp3, wav, ogg, flac, m4a).</p>
    <p><b>Echo</b> plays Alexa's own sounds, not uploads (Devices, Alexa sound).</p>
    <button class="btn wide" @click=${()=>e.closeSheet()}>Got it</button>
  </div>`}var Nr={phone:"phone",media:"speaker",tts:"voice",siren:"siren",alexa:"speaker",script:"script"},mo="Good morning {name}. It is {time}.",ce=[{id:"amzn_sfx_church_bell_1x_02",label:"Church bell"},{id:"amzn_sfx_doorbell_chime_01",label:"Doorbell chime"},{id:"amzn_sfx_bell_short_chime_02",label:"Short chime"},{id:"amzn_sfx_trumpet_bugle_04",label:"Bugle"},{id:"amzn_sfx_rooster_crow_01",label:"Rooster"},{id:"amzn_sfx_birds_chirping_01",label:"Birds"},{id:"amzn_sfx_buzzer_small_01",label:"Buzzer"},{id:"amzn_sfx_clock_ticking_01",label:"Clock ticking"}];function De(e){return e.config.way==="alexa"&&e.config.alexa_type==="sound"}function Jn(e){return ce.find(t=>t.id===e)?.label??e}function at(e){return e.config.way==="phone"&&e.os==="android"}function po(e){let t=e.config.way;return t==="media"||t==="script"||t==="phone"&&e.os!=="android"}function Mr(e){return e.config.way==="phone"}function Ft(e){let t=e.config.way;return t==="phone"?e.os==="ios"&&it(e.config.notify).critical:t==="media"||t==="tts"||t==="siren"||t==="alexa"}function go(e){if(e.config.way==="script")return"Volume: set in the script.";let t=it(e.config.notify).critical;return at(e)?t?e.config.alarm_stream_max??!0?"Volume: alarm volume to full (Devices).":"Volume: the device's alarm volume.":"Volume: the phone's notification volume.":e.config.way==="phone"&&e.os==="ios"?"Volume: the phone's ringer (not a critical alert).":e.config.way==="phone"?"Volume: iPhones full, Android its alarm volume (add a phone itself for a slider).":"Volume: the device's own."}function vo(e,t,n){let s=e.val("notify_every",t.defaults.notify_every)??"sound";if(s!=="sound")return{seconds:parseInt(s,10)||30,why:"Notify again in Settings"};if(at(n))return{seconds:30,why:"Android plays the sound set on the device"};let i=e.snapshot?.hub,o=e.val(`ring_sound:${n.key}`,n.sound),a=i?.sounds??[],l=a.filter(p=>e.val(`sound_on:${p}`,t.sound_on[p]??!0)),c=io(o,n.config.sounds??[],l,a),d=e.sounds?.files??[],h=i?.typed_seconds??{},u=so(c.map(p=>d.find(v=>v.name===p)?.seconds??h[p]??null)),m=c.length===1?`the length of ${V(c[0])}`:"the longest of the sounds it picks from (each ring waits for the sound it picked)";return{seconds:u,why:m}}function zr(e,t,n){let s=n.config.repeat_seconds;return`every ${s||vo(e,t,n).seconds}\xA0s`}function Ir(e){switch(e.config.way){case"phone":return e.os==="ios"?"iPhone critical alert":e.os==="android"?e.config.open_view==="sound"?"Android alarm":"Android alarm, opens this view":e.target==="person"?"Every device of the person with the Companion app":"Phone notification";case"media":return"Media player plays a sound";case"tts":return"Speaks a message";case"siren":return"Siren";case"alexa":return e.config.alexa_type==="sound"?"Alexa sound":e.config.alexa_type==="tts"?"Alexa speaks":"Alexa announcement";case"script":return"Runs a script"}}function Lr(e,t){let n=[];at(t)&&n.push("Sound set on the device");let s=e.val(`ring_sound:${t.key}`,t.sound);po(t)&&n.push(s==="random"?"Random sound":V(s));let i=e.val(`volume:${t.key}`,t.volume);return Ft(t)&&i!==null&&n.push(`volume ${Math.round(i*100)}\xA0%`),t.config.way==="siren"&&t.config.tone&&n.push(`Tone: ${t.config.tone}`),De(t)?n.push(Jn(t.config.sounds?.[0]??ce[0].id)):(t.config.way==="tts"||t.config.way==="alexa")&&n.push(`"${t.config.message??mo}"`),n.join(" \xB7 ")}async function Ht(e,t,n){return!!await e.call("wakeup/devices/set",{person:t.id,devices:n})}function Q(e,t,n,s){let i=t.devices.map(o=>o.id===n.id?{...o.config,...s}:o.config);Ht(e,t,i)}async function Or(e,t,n){let s=t.devices.map(o=>o.config),i=t.devices.filter(o=>o.id!==n.id).map(o=>o.config);await Ht(e,t,i)&&(e.setUi("device",null),e.undo(`Removed ${n.label}`,()=>{Ht(e,t,s)}))}function Ur(e,t,n){let s=e.admin,i=e.val(`volume:${n.key}`,n.volume),o=i===null?100:Math.round(i*100),a=e.snapshot?.hub,l=[{value:"random",label:"Random"},...(a?.sounds??[]).map(u=>({value:u,label:V(u)}))],c=e.val(`ring_sound:${n.key}`,n.sound),d=e.targets?.sirens.find(u=>u.entity===n.config.entity)?.tones??[],h=e.mayChange(t);return r`<div class="exp" id="dev-${n.id}">
    ${h?r`<label class="lbl" for="name-${n.id}">Name</label>
          <input
            id="name-${n.id}"
            class="in"
            maxlength="40"
            .value=${n.config.name??n.label}
            @change=${u=>{let m=u.target.value.trim();Q(e,t,n,{name:m&&m!==n.label?m:m?n.config.name??null:null})}}
          />
          <div class="s">Wake-up's own name for this device; Home Assistant's name stays.${n.config.name?r` <button class="lnk inl" @click=${()=>Q(e,t,n,{name:null})}>Use the usual name</button>`:f}</div>`:f}
    ${at(n)&&s?r`<span class="lbl">When it rings</span>
          ${S([{value:"sound",label:"Sound only"},{value:"sound_view",label:"Sound and open the view"}],n.config.open_view??"sound_view",u=>Q(e,t,n,{open_view:u}),"When it rings")}
          <div class="f row0 tight">
            <span class="s">Alarm volume to full before it rings</span>
            ${M(n.config.alarm_stream_max??!0,"Alarm volume to full",u=>Q(e,t,n,{alarm_stream_max:u}))}
          </div>`:f}
    ${Ft(n)?r`<label class="lbl" for="vol-${n.id}">Volume <span class="num">${o} %</span></label>
          <input
            id="vol-${n.id}"
            class="slider"
            type="range"
            min="0"
            max="100"
            step="5"
            .value=${String(o)}
            style="--val: ${o}%"
            @input=${u=>{let m=u.target;m.style.setProperty("--val",`${m.value}%`)}}
            @change=${u=>{let m=parseInt(u.target.value,10)/100;e.setSettings({volume:{[n.key]:m}},`volume:${n.key}`,m)}}
          />`:f}
    ${po(n)?r`<span class="lbl">Sound</span>
          ${z(c,l,u=>{e.setSettings({ring_sound:{[n.key]:u}},`ring_sound:${n.key}`,u)},"Sound")}`:f}
    ${s&&(n.config.way==="tts"||n.config.way==="alexa"&&!De(n))?r`<label class="lbl" for="msg-${n.id}">Message</label>
          <input
            id="msg-${n.id}"
            class="in"
            .value=${n.config.message??mo}
            @change=${u=>Q(e,t,n,{message:u.target.value})}
          />
          <div class="s">{name}, {alarm} and {time} are filled in.</div>`:f}
    ${s&&n.config.way==="alexa"?r`<span class="lbl">Alexa</span>
          ${S([{value:"announce",label:"Announce"},{value:"tts",label:"Speak"},{value:"sound",label:"Alexa sound"}],n.config.alexa_type??"announce",u=>Q(e,t,n,{alexa_type:u}),"Alexa")}
          ${De(n)?r`<span class="lbl">Sound</span>
                ${z(n.config.sounds?.[0]??ce[0].id,[...ce.map(u=>({value:u.id,label:u.label})),...n.config.sounds?.[0]&&!ce.some(u=>u.id===n.config.sounds?.[0])?[{value:n.config.sounds[0],label:n.config.sounds[0]}]:[]],u=>Q(e,t,n,{sounds:[u]}),"Alexa sound")}
                <div class="s">An Echo plays Alexa's own sounds (Amazon's built-in ones), not the sounds you upload. Each alarm can pick another.</div>`:r`<div class="s">An Echo cannot play uploaded sounds; choose Alexa sound for one of Amazon's built-in sounds.</div>`}`:f}
    ${s&&n.config.way==="siren"&&d.length?r`<span class="lbl">Tone</span>
          ${z(n.config.tone??"",[{value:"",label:"The siren's default"},...d.map(u=>({value:u,label:u}))],u=>Q(e,t,n,{tone:u||void 0}),"Tone")}`:f}
    ${Mr(n)&&h?r`<button class="rowbtn nrow" data-action="notify" @click=${()=>Fr(e,n)}>
          <span class="rl">
            <span class="pn">Notification</span>
            <span class="s">${oo(it(n.config.notify),zr(e,t,n))}</span>
          </span>
          ${g("chev")}
        </button>`:f}
    <div class="exp-btns">
      <button class="btn" data-action="test-device" @click=${()=>{e.testRing(n.id)}}>Test this device</button>
      ${e.mayChange(t)?r`<button class="btn ghost" @click=${()=>{Or(e,t,n)}}>Remove</button>`:f}
    </div>
  </div>`}function Hr(e,t,n){let s=`ring_on:${n.key}`,i=e.val(s,n.on),o=e.ui.device===n.id,a=n.result&&n.result!=="ok"?n.result:null;return r`<div class="row dev ${i?"":"off"} ${o?"open":""}">
      <button
        class="rowbtn devbtn"
        data-device=${n.id}
        aria-expanded=${o?"true":"false"}
        aria-controls="dev-${n.id}"
        @click=${()=>{e.setUi("device",o?null:n.id),!o&&e.mayChange(t)&&e.loadTargets()}}
      >
        <span class="dk">${g(Nr[n.config.way])}</span>
        <span class="rl">
          <span class="pn">${n.label}</span>
          <span class="s">${Ir(n)}</span>
          <span class="s2">${Lr(e,n)}</span>
          ${a?r`<span class="s2 warn">Last ring: ${a}</span>`:f}
        </span>
      </button>
      ${M(i,`${n.label} rings`,l=>{e.setSettings({ring_on:{[n.key]:l}},s,l)})}
    </div>
    ${o?Ur(e,t,n):f}`}function wo(e,t){let n=()=>{e.sheet="add-device",e.loadTargets(!0)};return r`
    ${R(`Ring devices for ${t.name}`,e.mayChange(t)?r`<button class="lnk" data-action="add-device" @click=${n}>+ Add a device</button>`:f,"devices")}
    ${t.devices.length?r`<div class="card list2">${t.devices.map(s=>Hr(e,t,s))}</div>`:r`<div class="card pad s">
          No ring device chosen: Wake-up rings all of ${_(t.name)} devices with the Companion app.
          ${e.mayChange(t)?r`<button class="lnk inl" @click=${n}>Add a phone, speaker, TTS, siren, Alexa or script.</button>`:f}
        </div>`}
    <div class="hint">These are the devices an alarm can ring. Each alarm picks which ones, and a sound for each.
      If nothing can ring, Wake-up shows a notification in Home Assistant.</div>
    ${uo(e,t)}
  `}var ho=[{value:"phone",label:"Phone"},{value:"speaker",label:"Speaker"},{value:"tts",label:"TTS"},{value:"siren",label:"Siren"},{value:"alexa",label:"Alexa"},{value:"script",label:"Script"}];function ko(e){let t=e.person,n=e.targets;if(!t)return r``;if(!n)return r`<div class="hint">Loading the home's devices…</div>`;let s=e.ui.addKind??"phone",i=t.devices.map(u=>u.config),o=u=>i.some(m=>m.way===u.way&&(u.device_id?m.device_id===u.device_id:m.entity===u.entity)),a=e.snapshot?.hub.tts_engine??null,l;if(s==="phone")l=[{label:`All of ${_(t.name)} devices`,config:{entity:t.person,way:"phone"}},...n.phones.map(u=>({label:`${u.name}${u.os==="ios"?" (iPhone)":u.os==="android"?" (Android)":""}`,config:{device_id:u.device_id,way:"phone"}}))];else if(s==="speaker")l=n.media_players.filter(u=>!u.alexa).map(u=>({label:u.name,config:{entity:u.entity,way:"media"}}));else if(s==="tts"){let u=a??n.tts[0]?.entity;l=n.media_players.filter(m=>!m.alexa).map(m=>({label:m.name,config:{entity:m.entity,way:"tts",...u&&!a?{tts_engine:u}:{}}}))}else s==="alexa"?l=n.media_players.filter(u=>u.alexa).map(u=>({label:u.name,config:{entity:u.entity,way:"alexa"}})):s==="siren"?l=n.sirens.map(u=>({label:u.name,config:{entity:u.entity,way:"siren"}})):l=n.scripts.map(u=>({label:u.name,config:{entity:u.entity,way:"script",script:u.entity}}));let c=l.filter(u=>!o(u.config)),d=async u=>{await Ht(e,t,[...i,u.config])&&(e.sheet=null,e.toast(`Added ${u.label}`))},h=c.map((u,m)=>({value:String(m),name:u.label,detail:u.config.entity??(u.config.device_id?"Phone with the Companion app":""),words:u.config.entity??""}));return r`
    <div class="chips kinds" role="radiogroup" aria-label="Kind of device">
      ${ho.map(u=>r`<button class="rep ${u.value===s?"on":""}" role="radio" aria-checked=${u.value===s?"true":"false"}
            @click=${()=>e.setUi("addKind",u.value)}>${u.label}</button>`)}
    </div>
    ${s==="tts"&&!a&&!n.tts.length?r`<div class="hint warnbox">Home Assistant has no text-to-speech engine yet.</div>`:f}
    ${s==="alexa"?r`<div class="hint">An Echo announces, speaks a message, or plays one of Alexa's own sounds (not uploads).</div>`:f}
    ${c.length?r`<wk-entity-picker
          label="Device to add"
          placeholder="Search ${ho.find(u=>u.value===s)?.label.toLowerCase()??"devices"}"
          .items=${h}
          .value=${""}
          always
          @picked=${u=>{let m=c[parseInt(u.detail.value,10)];m&&d(m)}}
        ></wk-entity-picker>
        <div class="s pad-v">${c.length} to choose from: type to search, then tap one to add it.</div>`:r`<div class="card flat pad s">Nothing of this kind to add.</div>`}
  `}function Fr(e,t){e.notifyDraft={device:t.id,notify:{...t.config.notify??{}},repeat:t.config.repeat_seconds||null},e.sheet="notify",e.loadSounds()}function jr(e){let t=e.notifyDraft,n=e.person,s=n?.devices.find(o=>o.id===t?.device);if(!t||!n||!s)return;let i={};for(let[o,a]of Object.entries(t.notify))a!=null&&a!==""&&(i[o]=typeof a=="string"?a.trim():a);Q(e,n,s,{notify:Object.keys(i).length?i:null,repeat_seconds:t.repeat}),e.closeSheet()}function bo(e){let t=e.notifyDraft,n=e.person,s=n?.devices.find(v=>v.id===t?.device);if(!t||!n||!s)return r``;let i=it(t.notify),o=v=>{e.notifyDraft={...t,notify:{...t.notify,...v}}},a=(v,w,k)=>r`<label class="lbl" for="wk-n-${v}">${w}</label>
      <input
        id="wk-n-${v}"
        class="in"
        maxlength="120"
        .value=${i[v]}
        @input=${N=>o({[v]:N.target.value})}
      />
      ${k?r`<div class="s">${k}</div>`:f}`,l=new Date,c={alarm:n.alarms[0]?.config.name??"Alarm",time:`${String(l.getHours()).padStart(2,"0")}:${String(l.getMinutes()).padStart(2,"0")}`,person:n.name,minutes:String(n.defaults.ring_duration==="indefinite"?30:n.defaults.ring_duration)},d=Yn(i.buttons,n.defaults.snooze_minutes,n.defaults.snooze_on),h=v=>o({buttons:i.buttons.includes(v)?i.buttons.filter(w=>w!==v):["snooze","stop"].filter(w=>w===v||i.buttons.includes(w))}),u=vo(e,n,s),m=at(s),p=s.os==="ios";return r`<div class="ebar sh">
      <button class="lnk" @click=${()=>e.closeSheet()}>Cancel</button>
      <h2>Notification on ${s.label}</h2>
      <button class="lnk strong" data-action="save-notify" @click=${()=>jr(e)}>Done</button>
    </div>
    <div class="form-sheet">
      <div class="f0 tw">
        <span class="lbl m0">Critical alert</span>
        ${M(i.critical,"Critical alert",v=>o({critical:v}))}
      </div>
      <div class="s">
        ${i.critical?m?"Rings on the alarm channel, through silent mode and Do Not Disturb.":"Rings through silent mode and Focus at its own volume.":m?"A normal notification with high importance: it follows silent mode and Do Not Disturb.":p?"A time-sensitive notification: it follows silent mode and the ringer volume.":"A time-sensitive notification (iPhone) or a normal high-importance one (Android); it follows silent mode."}
      </div>
      ${a("title","Title")}
      ${a("message","Message","{alarm}, {time} and {person} are filled in.")}
      <span class="lbl">Preview</span>
      <div class="npv" aria-label="Preview">
        <div class="nh"><span class="ap">W</span><b>WAKE-UP</b><span class="s m0">${i.critical?"Critical alert":p?"Time sensitive":"Notification"} · now</span></div>
        <div class="nt">${qn(i.title,c)}</div>
        <div class="nm">${qn(i.message,c)}</div>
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
      ${S([{value:"auto",label:"Default"},{value:"set",label:"Set time"}],t.repeat?"set":"auto",v=>e.notifyDraft={...t,repeat:v==="set"?t.repeat||u.seconds:null},"Repeat every")}
      ${t.repeat?r`<div class="f0 tw">
              <span class="s m0">A new notification every</span>
              ${D(t.repeat,"Seconds between notifications",15,300,5,v=>e.notifyDraft={...t,repeat:v},"s")}
            </div>
            <div class="s">Each one replaces the last; on an iPhone that starts its sound again.</div>`:m||u.why==="Notify again in Settings"?r`<div class="s">
              A new notification every <b class="acc">${u.seconds}\u00a0s</b>: ${u.why}. Set by Notify again in Settings; an
              alarm can choose its own.
            </div>`:r`<div class="s">
              A new notification every <b class="acc">${u.seconds}\u00a0s</b>: ${u.why}, at least 30\u00a0s, so a
              long sound is not cut by the next one.${s.os===null?" Android phones: every 30\xA0s.":""} Set by Notify again
              in Settings; an alarm can choose its own.
            </div>`}
      <div class="f0 tw">
        <span class="lbl m0">Final note</span>
        ${M(i.final_note,"Final note",v=>o({final_note:v}))}
      </div>
      ${i.final_note?r`${a("awake_text","When awake")}
            ${a("timeout_text","When nobody answered","{minutes} is the ring's length. A quiet note when the ring ends.")}`:f}
      <div class="s">${m?"When the ring ends, Android's alarm notification is cleared, so its sound stops.":"An iPhone's critical alert plays its sound to the end."}</div>
    </div>`}var Br=720,Vr=["asleep","devices","ring","actions"],Kr=[5,10,15,20,25,30,35,40,45,50,55,60,"indefinite"],$o=20,yo=720,Gr=[10,20,30,45,60,90];function P(e,t){e.draft&&(e.draft={...e.draft,...t})}function xo(e,t,n){let s=n?t.alarms.find(d=>d.config.id===n):void 0;if(n&&!s)return null;if(!s)return{id:null,name:"",whenKind:"clock",hour:7,minute:0,trigger:null,offset:0,before:!1,minutes:$o,repeat:"once",days:[],window:null,ring_asleep:!0,conditions:null,devices:null,ring_minutes:null,snooze:null,notify_every:null,actions:[],sound:"random",enabled:!0,open:[...Vr]};let i=s.config,o=i.when.kind==="clock"?s.time||i.when.time:"07:00",[a,l]=o.split(":").map(d=>parseInt(d,10)),c=i.when.kind==="trigger"?s.offset:0;return{id:i.id,name:i.name,whenKind:i.when.kind,hour:a||0,minute:l||0,trigger:i.when.kind==="trigger"?i.when.trigger:null,offset:Math.abs(c),before:c<0,minutes:i.when.kind==="countdown"?s.minutes??i.when.minutes:$o,repeat:s.repeat,days:s.repeat==="custom"?At(i.days):[],window:i.window,ring_asleep:i.ring_asleep??!0,conditions:i.conditions,devices:i.devices,ring_minutes:i.ring_minutes,snooze:i.snooze,notify_every:i.notify_every??null,actions:i.actions.map(d=>({...d})),sound:s.sound,enabled:s.enabled,open:[]}}function ts(e,t,n=s=>P(e,s)){return r`<div class="tboxes" role="group" aria-label="Time">
      ${je(t.hour,24,"Hour",s=>n({hour:s}))}<span class="tsep num" aria-hidden="true">:</span>${je(t.minute,60,"Minute",s=>n({minute:s}))}
    </div>
    <div class="s c touch-only">Swipe up or down to change it.</div>
    <div class="s c mouse-only">Scroll, click the arrows or use the arrow keys to change it.</div>`}function qr(e,t,n){let{trigger:s,held:i}=Qe(e,t,n.trigger);if(i)return f;if(!s)return f;if(s.config.kind==="event"&&re(s.config.trigger)){let h=Xe(e,s.config).replace(/^When /,"");return r`<div class="s">Rings ${n.offset?`${O(n.offset)} after`:"each time"} ${h}${n.offset?", each time":""}; a
      cancelled timer never rings.</div>`}if(s.config.kind==="event")return r`<div class="s">Rings ${n.offset?`${O(n.offset)} after`:"when"} ${s.name} happens; its time is not known ahead.</div>`;let o=n.before?-n.offset:n.offset,a=Et(e,t,n);if(!s.next||a===null)return r`<div class="s warn">${s.name} has no time now${s.error?`: ${s.error}`:""}.</div>`;let l=new Date(a).toISOString(),c=ae(l,e.now,e.zone),d=o<0?"\u2212":"+";return r`<div class="s">
    Rings at <b class="acc">${A(a,e.zone)} ${c}, ${si(a,e.zone)}</b>
    (${s.config.label} ${A(s.next,e.zone)}${o?` ${d} ${O(o)}`:""}).
  </div>`}function Yr(e,t,n){let s=C(e,n.trigger);if(n.trigger&&!s)return r`<div class="s warn">The chosen trigger was deleted: choose another one.</div>`;if(!s)return f;let{trigger:i,held:o}=Qe(e,t,n.trigger);if(o)return r`<div class="s warn">${g("info")} ${o}. It rings again when ${_(t.name)} place changes back, or when
      that trigger is added there.</div>`;if(!i||i===s)return f;let a=i.next?`, ${Se(i.next,e.now,e.zone).replace(/^(Tonight|Today|Tomorrow)/,l=>l.toLowerCase())}`:"";return r`<div class="s">Follows your place: <b>${i.name}</b>${a}.</div>`}function Xr(e,t){let n=I(e),s=i=>!i.config.place||!t.place||i.config.place===t.place;return[...n.filter(s),...n.filter(i=>!s(i))].map(i=>({value:i.config.id,name:i.name,detail:`${s(i)?"":"Other place \xB7 "}${i.config.kind==="event"?"When something happens":i.error?i.error:`Time from ${i.config.entity}`}`,aside:i.config.kind==="event"?"On event":i.next?Se(i.next,e.now,e.zone):""}))}function Jr(e,t,n){let s=I(e),o=C(e,n.trigger)?.config.kind==="event";return s.length?r`<div class="f">
      <span class="lbl">Trigger</span>
      <wk-entity-picker
        label="Trigger"
        placeholder="Search triggers"
        plain
        .items=${Xr(e,t)}
        .value=${n.trigger??""}
        @picked=${a=>{let c=C(e,a.detail.value)?.config.kind==="event";P(e,{trigger:a.detail.value,before:c?!1:n.before,window:c?n.window:null})}}
      ></wk-entity-picker>
      ${Yr(e,t,n)}
    </div>
    <div class="f">
      <span class="lbl">Offset</span>
      ${D(n.offset,"Minutes from the trigger",0,Br,5,a=>P(e,{offset:a}),"min")}
      ${S([{value:"before",label:"Before",disabled:o},{value:"after",label:"After"}],n.before&&!o?"before":"after",a=>P(e,{before:a==="before"}),"Before or after")}
      ${qr(e,t,n)}
    </div>
    ${o?r`<div class="f">
          <div class="row0 tight">
            <span class="pn">Only between</span>
            ${M(!!n.window,"Only within a time window",a=>P(e,{window:a?{after:"05:00",before:"10:00"}:null}))}
          </div>
          ${n.window?r`${oe("From",n.window.after,a=>P(e,{window:{...n.window,after:a}}))}
                ${oe("Until",n.window.before,a=>P(e,{window:{...n.window,before:a}}))}
                <div class="s ${n.window.after===n.window.before?"warn":""}">
                  ${n.window.after===n.window.before?"From and Until must differ.":"It rings only when the trigger happens in this window."}
                </div>`:r`<div class="s">Off: it rings whenever the trigger happens.</div>`}
        </div>`:f}`:r`<div class="f s">
      No triggers yet. Add one in <button class="lnk inl" @click=${()=>{e.draft=null,e.openTab("triggers")}}>Triggers</button>.
    </div>`}function Zr(e,t,n){let s={whenKind:n};if(!t.id){let i=!t.ring_asleep&&!!t.conditions&&"none"in t.conditions;n==="countdown"&&t.ring_asleep&&t.conditions===null?Object.assign(s,{ring_asleep:!1,conditions:{none:!0}}):n!=="countdown"&&t.whenKind==="countdown"&&i&&Object.assign(s,{ring_asleep:!0,conditions:null})}P(e,s)}function Qr(e,t,n){let s=n.id?t.alarms.find(d=>d.config.id===n.id):void 0,i=s?Te(s,e.now):null,o=n.name.trim()||"Countdown",a=d=>n.minutes<10||d<0&&n.minutes<=10?1:5,l=d=>P(e,{minutes:Math.min(yo,Math.max(1,d))}),c;if(i){let d=s&&(s.minutes??n.minutes)!==n.minutes?" A new length counts from the next start.":"";c=r`Running now: rings at <b class="acc">${A(i,e.zone)}</b>.${d}`}else n.id?c=r`Off now: switch it on in the list to start it.`:c=r`Saving starts it: rings at <b class="acc">${A(e.now+n.minutes*6e4,e.zone)}</b>.`;return r`<div class="f" data-section="countdown">
    <span class="lbl">Ring after</span>
    <div class="stepper" role="group" aria-label="Ring after, minutes">
      <button class="ib" aria-label="Less" ?disabled=${n.minutes<=1} @click=${()=>l(n.minutes-a(-1))}>${g("minus")}</button>
      <span class="sv num" aria-live="polite">${n.minutes}<small>min</small></span>
      <button class="ib" aria-label="More" ?disabled=${n.minutes>=yo} @click=${()=>l(n.minutes+a(1))}>${g("plus")}</button>
    </div>
    <div class="chips" role="radiogroup" aria-label="Ring after">
      ${Gr.map(d=>r`<button class="rep ${n.minutes===d?"on":""}" role="radio" aria-checked=${n.minutes===d?"true":"false"}
          @click=${()=>l(d)}>${d}</button>`)}
    </div>
    <div class="s">
      Starts when you switch it on (here, a dashboard or "turn on ${o}" by voice), then rings once and switches off. ${c}
    </div>
  </div>`}function el(e){if(!e.length)return{repeat:"once",days:[]};let t=new Set(e),n=Ke.find(s=>s.days.length===t.size&&s.days.every(i=>t.has(i)));return n?{repeat:n.repeat,days:[]}:{repeat:"custom",days:e}}function ns(e,t,n=s=>P(e,s)){let s=new Set(_e(t.repeat,t.days));return r`<div class="chips" role="radiogroup" aria-label="Repeat">
      ${[...Ke,{repeat:"custom",label:"Custom",days:[]}].map(i=>r`<button
            class="rep ${t.repeat===i.repeat?"on":""}"
            role="radio"
            aria-checked=${t.repeat===i.repeat?"true":"false"}
            @click=${()=>n(i.repeat==="custom"?{repeat:"custom",days:_e(t.repeat,t.days)}:{repeat:i.repeat,days:[]})}
          >
            ${i.label}
          </button>`)}
    </div>
    <div class="days" role="group" aria-label="Days">
      ${yt.map(i=>r`<button
            class="day ${s.has(i.day)?"on":""}"
            aria-pressed=${s.has(i.day)?"true":"false"}
            aria-label=${i.short}
            @click=${()=>{let o=new Set(s);o.has(i.day)?o.delete(i.day):o.add(i.day),n(el(yt.map(a=>a.day).filter(a=>o.has(a))))}}
          >
            <span>${i.letter}</span>
          </button>`)}
    </div>`}function Ao(e,t){return t.devices.filter(n=>e.val(`ring_on:${n.key}`,n.on)).map(n=>({device:n.id,sound:null,volume:null}))}function es(e,t){if(De(t))return Jn(t.config.sounds?.[0]??ce[0].id);let n=e.val(`ring_sound:${t.key}`,t.sound);return n?n==="random"?"Random":V(n):null}function _o(e){let t=e.snapshot?.hub,n=new Set(t?.typed??[]);return(t?.sounds??[]).map(s=>({value:s,label:n.has(s)?`${s} (on the devices)`:V(s)}))}function tl(e,t,n){let s=es(e,t),i=s?`Device's usual sound (${s})`:"Device's usual sound";if(De(t))return[{value:"",label:i},...ce.map(d=>({value:d.id,label:d.label}))];let o=t.config.way;return o==="media"||o==="script"||o==="phone"&&t.os!=="android"?[{value:"",label:n!=="random"&&(e.snapshot?.hub.sounds??[]).includes(n)?`Alarm's sound (${V(n)})`:i},..._o(e)]:null}function So(e,t){let n=[{value:"random",label:"Each device's usual sound"},..._o(e)];return n.some(s=>s.value===t.sound)||n.push({value:t.sound,label:`${V(t.sound)} (missing)`}),r`<div class="f">
    <div class="row0">
      <span class="pn keep">Sound</span>
      ${z(t.sound,n,s=>P(e,{sound:s}),"Sound for every device")}
    </div>
    ${e.cols?f:r`<div class="s">For every device below that has no sound of its own for this alarm.</div>`}
  </div>`}function nl(e,t,n){if(!t.devices.length)return r`<div class="card pad s">No ring device chosen: this alarm rings all of ${_(t.name)} devices with the Companion app.</div>`;let s=n.devices===null,i=n.devices??Ao(e,t),o=(d,h)=>{let u=h?[...i,{device:d.id,sound:null,volume:null}]:i.filter(p=>p.device!==d.id),m=t.devices.map(p=>p.id);P(e,{devices:u.sort((p,v)=>m.indexOf(p.device)-m.indexOf(v.device))})},a=i.map(d=>t.devices.find(h=>h.id===d.device)?.label).filter(d=>!!d),l=a.length?a.length<=2?`Rings on ${T(a)}.`:`Rings on ${a.length} devices: ${T(a)}.`:"Rings on no device: choose at least one.",c=e.cols?t.devices.filter(d=>!i.some(h=>h.device===d.id)):[];return r`<div class="card form">
    ${e.cols?f:So(e,n)}
    ${t.devices.map(d=>{let h=i.find(p=>p.device===d.id);if(!h&&e.cols)return f;let u=tl(e,d,n.sound),m=h?.sound&&h.sound!=="random"?h.sound:"";return r`<div class="f devpick ${h?"":"off"}">
        <div class="row0">
          <button
            class="chk"
            role="checkbox"
            aria-checked=${h?"true":"false"}
            aria-label="${d.label} rings for this alarm"
            data-device-pick=${d.id}
            @click=${()=>o(d,!h)}
          >
            ${g(h?"check":"box",h?"acc":"")}<span class="pn">${d.label}</span>
          </button>
          ${h?f:r`<span class="s">not for this alarm</span>`}
        </div>
        ${h?u?z(m,m&&!u.some(p=>p.value===m)?[...u,{value:m,label:`${V(m)} (missing)`}]:u,p=>P(e,{devices:i.map(v=>v.device===d.id?{...v,sound:p||null}:v)}),`Sound on ${d.label}`):r`<span class="s">Plays the sound set on the device.</span>`:f}
        ${h&&u&&!m&&!(e.snapshot?.hub.sounds??[]).includes(n.sound)&&es(e,d)&&!e.cols?r`<span class="s">Plays ${es(e,d)}, the sound set for ${d.label} in Devices.</span>`:f}
        ${h?sl(e,d,h,p=>P(e,{devices:i.map(v=>v.device===d.id?{...v,volume:p}:v)})):f}
      </div>`})}
    ${c.length?r`<div class="f devmore">
          <span class="lbl">Also ring on</span>
          <div class="chips">
            ${c.map(d=>r`<button
                  class="rep"
                  aria-label="Add ${d.label} to this alarm"
                  data-device-add=${d.id}
                  @click=${()=>{o(d,!0),e.updateComplete.then(()=>e.renderRoot.querySelector(`[data-device-pick="${d.id}"]`)?.focus())}}
                >
                  ${g("plus")}${d.label}
                </button>`)}
          </div>
        </div>`:f}
    <div class="f s">
      ${l}
      ${s?r`<span class="tag">Default</span> ${_(t.name)} devices that are on.`:r`<button class="lnk inl" @click=${()=>P(e,{devices:null})}>Use ${_(t.name)} devices</button>`}
    </div>
  </div>`}function sl(e,t,n,s){if(!Ft(t))return r`<span class="s">${go(t)}</span>`;let i=e.val(`volume:${t.key}`,t.volume),o=i===null?t.config.way==="phone"?"100\xA0%":"as it is set":`${Math.round(i*100)}\xA0%`,a=Math.round((n.volume??i??1)*100);return r`<div class="vol">
    <div class="row0">
      <label class="s m0" for="avol-${t.id}">
        ${n.volume===null?`Device's volume (${o})`:`Volume ${a}\xA0% for this alarm`}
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
      .value=${String(a)}
      style="--val: ${a}%"
      @input=${l=>{let c=l.target;c.style.setProperty("--val",`${c.value}%`)}}
      @change=${l=>s(parseInt(l.target.value,10)/100)}
    />
  </div>`}function il(e,t,n){if(!t.devices.length)return`All of ${_(t.name)} devices`;let i=(n.devices??Ao(e,t)).map(a=>t.devices.find(l=>l.id===a.device)?.label).filter(a=>!!a),o=n.sound==="random"?"Random":V(n.sound);return`${i.length?i.join(", "):"No device"} \xB7 ${o}`}function ol(e,t){let n=e.defaults,s=t.ring_minutes??(n.ring_duration==="indefinite"?"indefinite":parseInt(n.ring_duration,10)),i=t.snooze??{enabled:n.snooze_on,minutes:n.snooze_minutes,count:n.snooze_limit},o=s==="indefinite"?"Indefinite":`${s} min`,a=i.enabled?`snooze ${i.minutes} min \xD7 ${i.count}`:"no snooze",l=t.notify_every!==null?` \xB7 ${Ye(t.notify_every).toLowerCase()}`:"",c=t.ring_minutes===null&&t.snooze===null&&t.notify_every===null;return`${o} \xB7 ${a}${l}${c?" (defaults)":""}`}function al(e){return e?r`<span class="tag">Default</span>`:f}function rl(e,t,n){let s=t.defaults,i=s.ring_duration==="indefinite"?"indefinite":parseInt(s.ring_duration,10),o=n.ring_minutes??i,a=n.snooze??{enabled:s.snooze_on,minutes:s.snooze_minutes,count:s.snooze_limit},l=h=>P(e,{snooze:{...a,...h}}),c=h=>h==="indefinite"?"Indefinite":`${h} min`,d=s.notify_every??"sound";return r`<div class="card form">
    <div class="f row0">
      <span class="pn">Ring for</span>
      ${z(n.ring_minutes===null?"":String(o),[{value:"",label:`${c(i)} (default)`},...Kr.map(h=>({value:String(h),label:c(h)}))],h=>P(e,{ring_minutes:h===""?null:h==="indefinite"?"indefinite":parseInt(h,10)}),"Ring for")}
    </div>
    <div class="f row0">
      <span class="pn">Snooze ${al(n.snooze===null)}</span>
      ${M(a.enabled,"Snooze",h=>l({enabled:h}))}
    </div>
    ${a.enabled?r`<div class="f row0">
            <span class="pn">Snooze length</span>
            ${D(a.minutes,"Snooze length",1,30,1,h=>l({minutes:h}),"min")}
          </div>
          <div class="f row0">
            <span class="pn">Snooze times</span>
            ${D(a.count,"Snooze times",0,10,1,h=>l({count:h}))}
          </div>`:f}
    ${n.snooze!==null?r`<div class="f"><button class="lnk inl" @click=${()=>P(e,{snooze:null})}>Use ${_(t.name)} snooze defaults</button></div>`:f}
    <div class="f">
      <div class="row0">
        <span class="pn keep">Notify again</span>
        ${z(n.notify_every===null?"":String(n.notify_every),[{value:"",label:`${Ye(d)} (default)`},...Pt()],h=>P(e,{notify_every:h===""?null:h==="sound"?"sound":parseInt(h,10)}),"Notify again")}
      </div>
      ${e.cols?f:r`<div class="s">How often a phone gets the next notification while this alarm rings.</div>`}
    </div>
    ${e.cols?So(e,n):f}
  </div>`}function jt(e,t,n,s,i,o,a=f){if(e.cols)return r`<div class="sec" data-section-head=${n}><h3>${s}</h3>${a}</div>
      ${o()}`;let l=t.open.includes(n),c=()=>P(e,{open:l?t.open.filter(d=>d!==n):[...t.open,n]});return l?r`<div class="card foldbox" data-open-section=${n}>
    <div class="row foldtop">
      <button class="rl rowbtn foldh" data-fold=${n} aria-expanded="true" aria-label="${s}: fold" @click=${c}>
        <span class="fh">${s}</span>
      </button>
      ${a}
      <button class="icon-only foldi" aria-hidden="true" tabindex="-1" @click=${c}>${g("up")}</button>
    </div>
    ${o()}
  </div>`:r`<button class="card row rowbtn fold" data-fold=${n} aria-expanded="false" @click=${c}>
      <span class="rl"><span class="fh">${s}</span><span class="s">${i}</span></span>
      ${g("down")}
    </button>`}var Zn="__custom",Qn="__none";function ll(e,t){let n=t.conditions;switch(tt(n)){case"default":{let s=En(e).filter(i=>i.config.conditions.length);return s.length?`${T(s.map(i=>i.config.name))} (default)`:"no extra conditions"}case"none":return"no extra conditions";case"set":return e.condition_sets.find(s=>n&&"set"in n&&s.config.id===n.set)?.config.name??"a deleted set";default:{let s=n&&"conditions"in n?n.conditions.length:0;return s?`Custom: ${U(s,"condition")}`:"no extra conditions"}}}function cl(e,t){return!t.ring_asleep&&tt(t.conditions)==="none"?"Always ring (no conditions)":`${t.ring_asleep?"While asleep":"Awake or asleep"} \xB7 ${ll(e,t)}`}function dl(e,t,n){let s=n.conditions,i=tt(s),o=En(t),a=s&&"set"in s?t.condition_sets.find(x=>x.config.id===s.set):void 0,l=s&&"conditions"in s?s:null,c=i==="default"?"":i==="none"?Qn:i==="set"?s.set:Zn,d=n.actions.map(x=>x.action),h=o.length?T(o.map(x=>x.config.name)):"none",u=[{value:"",label:`${_(t.name)} default conditions (${h})`},{value:Qn,label:"No extra conditions"},...t.condition_sets.filter(x=>!x.default||c===x.config.id).map(x=>({value:x.config.id,label:x.config.name})),{value:Zn,label:"Custom for this alarm"}],m=i==="set"&&!a;m&&u.push({value:c,label:"A deleted set"});let p=e.ui.alarmSetName,v=a?a.used_by.filter(x=>!x.action&&x.alarm!==n.id).length:0,w=()=>a?Pn(a):i!=="default"||!o.length?{condition:"and",conditions:[]}:o.length===1?Pn(o[0]):{condition:"and",conditions:o.every(ut=>ut.config.condition==="and"||ut.config.conditions.length<=1)?o.flatMap(ut=>ut.config.conditions):[]},k=x=>{P(e,{conditions:x===""?null:x===Qn?{none:!0}:x===Zn?structuredClone(l??w()):{set:x}})},N=e.mayChange(t),$=!n.ring_asleep&&i==="none",$e=()=>r`<div class="card form" data-section="asleep">
    ${$?r`<div class="f" data-always>
          <div class="pn">Always ring (no conditions)</div>
          <div class="s">${n.whenKind==="countdown"?"New countdowns ring without asleep conditions; ":""}switch on Ring only while asleep, or choose
            conditions below, to change that.</div>
        </div>`:f}
    <div class="f row0">
      <span class="pn">Ring only while asleep</span>
      ${M(n.ring_asleep,"Ring only while asleep",x=>P(e,{ring_asleep:x}))}
    </div>
    <div class="f s ${n.ring_asleep||$?"":"warn"}" data-asleep-line>
      ${n.ring_asleep?r`${It(e,t)} Change it in Settings, Asleep.`:r`${g("info")} Off: it rings even when ${t.name} is awake.`}
    </div>
    <div class="f">
      <span class="lbl">Also only when</span>
      ${z(c,u,k,"Also only when")}
      ${m?r`<div class="s warn">${g("info")} This set was deleted: choose another one, or Custom.</div>`:f}
      ${i==="default"?o.length?o.map(x=>r`${o.length>1?r`<div class="s">${x.config.name}:</div>`:f}
                ${B(e,t,x.config,"alarm",null,d,"No conditions: always true.")}`):r`<div class="s">${_(t.name)} default conditions are empty: nothing more is checked. Set them in Settings.</div>`:f}
      ${i==="none"?r`<div class="s">Only ${n.ring_asleep?"asleep":"the time"} decides, not even ${_(t.name)} default conditions.</div>`:f}
      ${a?r`${B(e,t,a.config,"alarm",null,d,"No conditions: always true.")}
            <div class="s">
              ${v?`${a.config.name} is used by ${U(v,"other alarm")} too: Edit set changes ${v===1?"both":"them all"}.`:`Edit set changes ${a.config.name}; Custom gives this alarm its own conditions.`}
            </div>`:f}
      ${l?r`${B(e,t,l,"alarm",x=>P(e,{conditions:x}),d,"No conditions yet: nothing more is checked.")}
            ${l.conditions.length?p==null?r`<button class="lnk" data-action="save-named-set" @click=${()=>e.setUi("alarmSetName","")}>Save as a named set</button>`:r`<div class="namerow">
                    <input class="in" maxlength="40" aria-label="Name of the new set" placeholder="Name of the set" .value=${p}
                      @input=${x=>e.setUi("alarmSetName",x.target.value)} />
                    <button class="btn" data-action="save-named-set-ok" @click=${async()=>{let x=await Nt(e,t,p,l);x&&(P(e,{conditions:{set:x}}),e.setUi("alarmSetName",null))}}>Save</button>
                  </div>`:f}`:f}
    </div>
    <div class="f s">${n.ring_asleep?"Not asleep, or a condition false,":"A condition false"} at the alarm time: it does not ring.</div>
  </div>`,xs=a??(i==="default"&&o.length===1?o[0]:void 0);return jt(e,n,"asleep","Rings only when",cl(t,n),$e,xs&&N?r`<button class="lnk" data-action="edit-set" @click=${()=>Rt(e,xs.config.id)}>Edit set</button>`:f)}function ul(e,t){let n=C(e,t.trigger)?.config.kind==="event",s=t.before?-t.offset:t.offset;return{name:t.name.trim(),when:t.whenKind==="clock"?{kind:"clock",time:`${K(t.hour)}:${K(t.minute)}`}:t.whenKind==="countdown"?{kind:"countdown",minutes:t.minutes}:{kind:"trigger",trigger:t.trigger??"",offset:s},repeat:t.whenKind==="countdown"?"once":t.repeat,days:t.whenKind!=="countdown"&&t.repeat==="custom"?_t(t.days):[],window:t.whenKind==="trigger"&&n?t.window:null,ring_asleep:t.ring_asleep,conditions:t.conditions,devices:t.devices,ring_minutes:t.ring_minutes,snooze:t.snooze,notify_every:t.notify_every,actions:t.actions,sound:t.sound}}async function fl(e,t,n){if(n.whenKind==="trigger"&&!C(e,n.trigger)){e.toast("Choose a trigger first");return}if(n.whenKind==="trigger"&&n.window&&n.window.after===n.window.before){e.toast("The time window's From and Until must differ");return}if(n.devices&&!n.devices.length){e.toast("Choose at least one device, or use the person's devices");return}let s=ul(e,n),i=s.name??"";!i&&n.whenKind==="trigger"&&(s.name=C(e,n.trigger)?.config.label??"Alarm"),!i&&n.whenKind==="countdown"&&(s.name="Countdown");let o;if(n.id)o=await e.call("wakeup/alarm/update",{person:t.id,alarm:n.id,changes:s});else{let a={...s,name:s.name??"",when:s.when,enabled:!0};o=await e.call("wakeup/alarm/add",{person:t.id,alarm:a})}if(o){e.draft=null,e.setUi("alarmSetName",null);let a=n.id?"Alarm saved":"Alarm added";!n.id&&n.whenKind==="clock"&&(a=`Alarm set for ${K(n.hour)}:${K(n.minute)}`),!n.id&&n.whenKind==="countdown"&&(a=`${s.name||"Countdown"} started: rings at ${A(e.now+n.minutes*6e4,e.zone)}`),e.toast(a)}}async function hl(e,t,n){if(!n.id)return;let s=await e.call("wakeup/alarm/delete",{person:t.id,alarm:n.id});if(!s)return;e.draft=null;let i=typeof s.alarm=="string"?s.alarm:n.id,o=n.name.trim()||"the alarm";e.undo(`Deleted ${o}`,()=>{e.call("wakeup/alarm/restore",{person:t.id,alarm:i})})}function ml(e,t,n){return r`<div class="card form" data-section="when">
    <div class="f">
      <label class="lbl" for="wk-name">Name</label>
      <input
        id="wk-name"
        class="in"
        .value=${n.name}
        placeholder=${n.whenKind==="trigger"?C(e,n.trigger)?.config.label??"Alarm":n.whenKind==="countdown"?"Countdown":"Alarm"}
        maxlength="40"
        @input=${s=>P(e,{name:s.target.value})}
      />
    </div>
    <div class="f">
      <span class="lbl">When</span>
      ${S([{value:"clock",label:"Time"},{value:"trigger",label:"Trigger"},{value:"countdown",label:"Countdown"}],n.whenKind,s=>Zr(e,n,s),"When")}
      ${n.whenKind==="clock"?ts(e,n):f}
    </div>
    ${n.whenKind==="trigger"?Jr(e,t,n):f}
    ${n.whenKind==="countdown"?Qr(e,t,n):f}
    ${n.whenKind==="countdown"?f:r`<div class="f">
          <span class="lbl">Repeat</span>
          ${ns(e,n)}
          ${n.whenKind==="trigger"?r`<div class="s">Repeat days count the day it rings.</div>`:f}
        </div>`}
  </div>`}function pl(e,t,n,s){if(!e.cols)return r`<div class="form-wrap">${t} ${n} ${s}</div>`;let i=e.desk?r`<div class="ecol-r two">
        <div class="ecol">${n[0]} ${n[2]}</div>
        <div class="ecol">${n[1]} ${n[3]}</div>
      </div>`:r`<div class="ecol-r"><div class="ecol">${n}</div></div>`;return r`<div class="ecols ${e.desk?"desk":""}">
    <div class="ecol ecol-l">${t}</div>
    ${i}
    <div class="ecol ecol-end">${s}</div>
  </div>`}function To(e,t,n){let s=()=>{e.draft=null,e.setUi("alarmSetName",null)},i=n.id?t.alarms.find(o=>o.config.id===n.id):void 0;return r`<div
    class="app editor"
    role="dialog"
    aria-label=${n.id?"Edit alarm":"New alarm"}
    @keydown=${o=>o.key==="Escape"&&!e.sheet&&s()}
  >
    <header class="ebar">
      <button class="lnk" @click=${s}>Cancel</button>
      <h2>${n.id?"Edit alarm":"New alarm"}</h2>
      <button class="lnk strong" data-action="save" @click=${()=>{fl(e,t,n)}}>Save</button>
    </header>
    ${pl(e,r`${i?.error?r`<div class="hint warnbox">${i.error}</div>`:f} ${ml(e,t,n)}`,[dl(e,t,n),jt(e,n,"devices","Rings on",il(e,t,n),()=>nl(e,t,n)),jt(e,n,"ring","Ring and snooze",ol(t,n),()=>rl(e,t,n)),jt(e,n,"actions","Actions",Xi(t,n),()=>Zi(e,t,n),Ji(e,t,n))],n.id?r`<button class="danger" data-action="delete" @click=${()=>{hl(e,t,n)}}>${g("trash")} Delete alarm</button>
            <div class="hint c">Deleted alarms can be restored from the list.</div>`:f)}
  </div>`}function Co(e,t){return`${e} ${t}${e===1?"":"s"}`}function Bt(e,t,n=!1){let s=t.ring;if(!s)return r``;let i=t.state==="snoozed",o=s.snoozes_left,a=i?`Snoozed until ${s.snoozed_until?A(s.snoozed_until,e.zone):"later"} \xB7 ${Co(o,"snooze")} left`:`Ringing for ${ti(s.started,e.now)} min${s.snooze_on===!1?"":` \xB7 ${Co(o,"snooze")} left`}`,l=s.snooze_on!==!1,c=l&&!i&&o>0,d=()=>{e.call("wakeup/ring/stop",{person:t.id})},h=async()=>{let u=await e.call("wakeup/ring/snooze",{person:t.id});u&&u.done===!1&&e.toast("No snoozes left")};return r`<div
    class="ring ${n?"in-card":e.layout==="bedside"?"wide":""} ${e.isPanel?"in-panel":""}"
    role="alertdialog"
    aria-label="${s.name} for ${t.name}${s.detail?`: ${s.detail}`:""}"
  >
    <div class="r-top">${g("alarm")} <span>${t.name} · ${s.name}</span></div>
    <div class="r-time num">${A(e.now,e.zone)}</div>
    ${s.detail?r`<div class="r-det" data-detail>${g("timer")} ${s.detail}</div>`:f}
    <div class="r-sub">${a}</div>
    <div class="r-btns">
      ${l&&o>0||i?r`<button class="r-snz" data-action="snooze" ?disabled=${!c} @click=${h}>
            ${i?"Snoozed":"Snooze"}
            <small>${i?"Stop ends the alarm":`${s.snooze_minutes} min`}</small>
          </button>`:f}
      <button class="r-stop ${l&&o>0||i?"":"big"}" data-action="stop" @click=${d}>Stop</button>
    </div>
    <div class="r-foot">${s.devices.length?`Ringing on: ${s.devices.join(", ")}`:f}</div>
  </div>`}function We(e){return(e??"").trim().toLowerCase()}function Eo(e,t,n,s){let i=We(n);return e.some(o=>o.config.place===t&&o.config.kind===s&&We(o.config.label)===i)}function Po(e,t,n,s){let i=We(s);return e.flatMap(o=>o.place!==n?[]:o.alarms.filter(a=>{let l=a.config.when;if(!a.held||l.kind!=="trigger")return!1;let c=t.find(d=>d.config.id===l.trigger)?.config;return!!c&&We(c.label)===i&&!Eo(t,n,c.label,c.kind)}).map(a=>({alarm:a.config.name||"Alarm",person:o.name})))}function Do(e,t,n){let s=We(n);return e.find(i=>i.config.place&&i.config.place!==t&&We(i.config.label)===s&&!Eo(e,t,i.config.label,i.config.kind))}var gl=500,vl=/^\d{4}-\d{2}-\d{2}[T ]\d{2}:\d{2}|^\d{2}:\d{2}(:\d{2})?$/,wl=e=>e.startsWith("timer.")||e.startsWith("timer_list.");function is(e){return e.startsWith("timer.")?"timer.finished":e.startsWith("timer_list.")?"timer_list.timer_finished":null}var os=(e,t)=>{let n=e.split(".")[0];return n==="sun"||n==="input_datetime"||n==="time"?!0:n==="sensor"&&t.device_class==="timestamp"};function kl(e,t){let n=e.hass?.states?.[t]?.attributes??{};return Object.entries(n).filter(([,s])=>typeof s=="string"&&vl.test(s)).map(([s])=>s)}function bl(e,t){let n=t.used_by.length?`Used by ${U(t.used_by.length,"alarm")}`:"Not used";if(t.config.kind==="event"&&re(t.config.trigger)){let s=t.error??(t.value&&t.value!=="idle"&&t.value!=="0 running"?t.value:"Not known ahead");return r`<span class="${t.error?"warn":"acc"}">${s}</span> · ${n}`}return t.config.kind==="event"?r`<span class="acc">When it happens</span> · ${n}`:t.error?r`<span class="warn">${t.error}</span> · ${n}`:t.next?r`<span class="acc">${t.estimated?"About ":""}${Se(t.next,e.now,e.zone)}</span> · ${n}`:r`No time yet · ${n}`}function ss(e,t,n){let s=e.admin,i=I(e).indexOf(t);return r`<button class="row rowbtn trow" data-trigger=${t.config.id} ?disabled=${!s} @click=${()=>as(e,i)}>
    <span class="dk">${g(ci(t.config))}</span>
    <span class="rl">
      <span class="pn">${n?t.config.label:t.name}</span>
      <span class="s">${Xe(e,t.config)}</span>
      <span class="s2">${bl(e,t)}</span>
    </span>
    ${s?g("chev"):f}
  </button>`}function $l(e,t,n){let s=Po(e.people,I(e),t.id,n),i=[...new Set(s.map(a=>a.person))],o=s.length?`${T(s.map(a=>a.alarm))} ${s.length===1?"is":"are"} off while ${T(i)} ${i.length===1?"is":"are"} here.`:`Alarms on ${n} are off while their person is here.`;return r`<div class="row mrow" data-missing=${n}>
    <span class="mi">${g("info","warn")}</span>
    <span class="rl">
      <span class="pn">Not in ${t.name} yet: ${n}</span>
      <span class="s">${o}</span>
    </span>
    <button class="lnk" aria-label="Add ${n} in ${t.name}" @click=${()=>as(e,null,{place:t.id,label:n})}>+ Add</button>
  </div>`}function Wo(e,t,n){return r`${R("Places")}
    <div class="card pad">
      <div class="chips" role="list" aria-label="Places">
        ${n.map(s=>{let i=s.id===t.place;return r`<button role="listitem" class="rep ${i?"on":""}" data-place=${s.id}
            aria-label="${s.name}${e.admin?": rename or delete":""}" @click=${()=>Ro(e,s.id)}>
            ${s.name} · ${s.triggers}${i?` \xB7 ${t.name}`:""}${e.admin?g("edit","pe"):f}
          </button>`})}
        <button class="rep dash" data-action="add-place" @click=${()=>Ro(e,null)}>${g("plus")} Add place</button>
      </div>
      <div class="s">
        ${e.admin?"Tap a place to rename or delete it. ":""}A person's place swaps each alarm to the trigger with the same name there.
      </div>
    </div>`}function Io(e,t){let n=I(e),s=e.snapshot?.hub.places??[],i=(l,c)=>r`<button class="lnk" data-action="add-trigger" aria-label=${c} @click=${()=>as(e,null,{place:l??""})}>+ Add trigger</button>`;if(!s.length)return r`
      ${Wo(e,t,s)}
      ${R("Triggers",i(null,"Add trigger"))}
      <div class="card list2">
        ${n.map(l=>ss(e,l,!1))}
        ${n.length?f:r`<div class="row s">No triggers yet. A trigger is a time from an entity, such as a prayer time or sunrise, or something that happens.</div>`}
      </div>
      <div class="hint">Make a place for each city whose times differ; its triggers then follow each person's place.</div>
    `;let o=[...s].sort((l,c)=>+(c.id===t.place)-+(l.id===t.place)),a=n.filter(l=>!l.config.place||!s.some(c=>c.id===l.config.place));return r`
    ${Wo(e,t,s)}
    ${o.map(l=>{let c=n.filter(h=>h.config.place===l.id),d=l.people.length?` (${T(l.people)} ${l.people.length===1?"is":"are"} here)`:"";return r`<section class="place" data-place-section=${l.id}>
        ${R(`${l.name}${d}`,i(l.id,`Add trigger in ${l.name}`),`triggers:${l.id}`)}
        <div class="card list2">
          ${c.map(h=>ss(e,h,!0))} ${l.missing.map(h=>$l(e,l,h))}
          ${c.length||l.missing.length?f:r`<div class="row s">No triggers here yet.</div>`}
        </div>
      </section>`})}
    ${R("Every place",i(null,"Add trigger for every place"),"triggers:every")}
    <div class="card list2">
      ${a.map(l=>ss(e,l,!1))}
      ${a.length?f:r`<div class="row s">None yet.</div>`}
    </div>
    <div class="hint" data-hint="every-place">
      A trigger without a place is used wherever the person is, such as a time helper or a phone's next-alarm sensor. Sunrise follows Home
      Assistant's home location, not the person.
    </div>
    ${e.admin?f:r`<div class="hint">An admin changes and deletes triggers and places; anyone can add them.</div>`}
  `}function Ro(e,t){let n=t?e.snapshot?.hub.places.find(s=>s.id===t):void 0;e.placeDraft={id:n?.id??null,name:n?.name??""},e.sheet="place"}async function No(e,t=!1){let n=e.placeDraft,s=e.snapshot?.hub.places??[];if(!n)return;let i=n.name.trim();if(!t&&!i){e.toast("Give the place a name first");return}if(n.id===null){await e.call("wakeup/places/add",{name:i})&&(e.closeSheet(),e.toast(`Added ${i}`));return}let o=s.find(l=>l.id===n.id),a=t?s.filter(l=>l.id!==n.id).map(l=>({id:l.id,name:l.name})):s.map(l=>({id:l.id,name:l.id===n.id?i:l.name}));await e.call("wakeup/places/set",{places:a})&&(e.closeSheet(),e.toast(t?`Deleted ${o?.name??"the place"}`:"Place saved"))}function Lo(e){let t=e.placeDraft;if(!t)return r``;let n=e.snapshot?.hub.places??[],s=t.id?n.find(d=>d.id===t.id):void 0,i=t.id===null,o=i||e.admin,a=s?I(e).filter(d=>d.config.place===s.id):[],l=s?.missing??[],c=n.filter(d=>d.id!==t.id&&I(e).some(h=>h.config.place===d.id&&l.includes(h.config.label)));return r`<div class="ebar sh">
      <button class="lnk" @click=${()=>e.closeSheet()}>${o?"Cancel":"Close"}</button>
      <h2>${i?"Add place":"Place"}</h2>
      ${o?r`<button class="lnk strong" data-action="save-place" @click=${()=>{No(e)}}>${i?"Add":"Save"}</button>`:r`<span></span>`}
    </div>
    <div class="form-sheet">
      <label class="lbl" for="wk-pname">Name</label>
      <input id="wk-pname" class="in" maxlength="40" placeholder="City A" .value=${t.name} ?disabled=${!o}
        @input=${d=>e.placeDraft={...t,name:d.target.value}} />
      ${i?r`<div class="s">Then add its triggers with the same names as in the other places, such as Fajr, so alarms find them.</div>`:r`<span class="lbl">Triggers here</span>
            <div class="pn plain">${a.length?a.map(d=>d.config.label).join(" \xB7 "):"None yet"}</div>
            ${l.length?r`<div class="s">
                  Missing compared with ${c.length?T(c.map(d=>d.name)):"the other places"}:
                  <b>${T(l)}</b>. Alarms on a missing one are off while a person is here.
                </div>`:f}
            <span class="lbl">People here</span>
            <div class="pn plain">${s?.people.length?T(s.people):"Nobody"}</div>
            ${e.admin?r`<button class="danger" data-action="delete-place" ?disabled=${a.length>0} @click=${()=>{No(e,!0)}}>
                    ${g("trash")} Delete place
                  </button>
                  ${a.length?r`<div class="hint c">Move or delete its ${U(a.length,"trigger")} first.</div>`:f}`:r`<div class="hint c">An admin renames and deletes places.</div>`}`}
    </div>`}function as(e,t,n={}){if(t!==null&&!e.admin)return;let s=t===null?void 0:I(e)[t],i=n.label?Do(I(e),n.place??"",n.label):void 0,o={index:t,label:n.label??"",place:n.place??"",newPlace:null,kind:i?.config.kind??"entity_time",entity:"",attribute:"",op:"to",value:"on",forMinutes:0,preview:null,when:"state"},a=s?.config;if(a)if(o.id=a.id,o.label=a.label,o.place=a.place&&Z(e,a.place)?a.place:"",o.kind=a.kind,a.kind==="entity_time")o.entity=a.entity,o.attribute=a.attribute??"";else if(re(a.trigger))o.when="timer",o.entity=a.trigger.target.entity_id[0]??"",o.timer=a.trigger;else{let l=a.trigger;o.orig=l,o.entity=(Array.isArray(l.entity_id)?l.entity_id[0]:l.entity_id)??"",o.forMinutes=(l.for?.hours??0)*60+(l.for?.minutes??0),l.platform==="numeric_state"?(o.when="number",o.op=l.above!==void 0?"above":"below",o.value=String(l.above??l.below??"")):(o.op="to",o.value=String((Array.isArray(l.to)?l.to[0]:l.to)??""))}e.trigDraft=o,e.sheet="trigger",Uo(e)}function Oo(e,t){let n=e.label.trim();if(!n||!e.entity)return null;let s={...e.id?{id:e.id}:{},label:n,place:t};if(e.kind==="entity_time")return{...s,kind:"entity_time",entity:e.entity,attribute:e.attribute||null};if(e.when==="timer"){let h=is(e.entity);return h?e.timer&&e.timer.platform===h&&e.timer.target.entity_id[0]===e.entity?{...s,kind:"event",trigger:e.timer}:{...s,kind:"event",trigger:{platform:h,target:{entity_id:[e.entity]},options:{}}}:null}let i,a=(e.orig?Array.isArray(e.orig.entity_id)?e.orig.entity_id[0]:e.orig.entity_id:void 0)===e.entity?e.orig:void 0,l=a?.for?(a.for.hours??0)*60+(a.for.minutes??0):0,c=e.forMinutes===l&&a?.for?{for:a.for}:e.forMinutes>0?{for:{minutes:e.forMinutes}}:{},d=a&&Array.isArray(a.entity_id)&&a.entity_id[0]===e.entity?a.entity_id:e.entity;if(e.op==="to"){if(!e.value)return null;let h=a?.platform==="state"?a:void 0,u=h&&Array.isArray(h.to)&&h.to[0]===e.value?h.to:e.value;i={...h??{},platform:"state",entity_id:d,to:u,...c},"for"in c||delete i.for}else{let h=Number(e.value);if(e.value===""||Number.isNaN(h))return null;let u=a?.platform==="numeric_state"?a:void 0,m=e.op==="above"?"below":"above";i={platform:"numeric_state",entity_id:d,[e.op]:h,...u&&u[e.op]!==void 0&&u[m]!==void 0?{[m]:u[m]}:{},...c}}return{...s,kind:"event",trigger:i}}var Mo;function Uo(e){window.clearTimeout(Mo),Mo=window.setTimeout(async()=>{let t=e.trigDraft;if(!t)return;let n=Oo({...t,label:t.label||"Preview"},null);if(!n||n.kind==="event"){e.trigDraft={...t,preview:null};return}try{let s=await e.hass?.callWS({type:"wakeup/trigger/preview",trigger:n}),i;!s?.ok||!s.next?i=`No time: ${s?.error??"unknown"}`:i=`Reads ${Se(s.next,e.now,e.zone).replace(/^(Tonight|Today|Tomorrow)/,o=>o.toLowerCase())}.`,e.trigDraft===t&&(e.trigDraft={...t,preview:i})}catch(s){let i=s&&typeof s=="object"&&"message"in s?String(s.message):String(s);e.trigDraft===t&&(e.trigDraft={...t,preview:`No time: ${i}`})}},gl)}function G(e,t){e.trigDraft&&(e.trigDraft={...e.trigDraft,...t},Uo(e))}async function zo(e,t=!1){let n=e.trigDraft;if(!n)return;let s=t?null:Oo(n,n.place||null);if(!t&&!s){e.toast("Give it a name, an entity and a value first");return}let i=n.newPlace?.trim();if(s&&n.newPlace!==null){if(!i){e.toast("Give the new place a name first");return}let a=await e.call("wakeup/places/add",{name:i});if(!a||typeof a.place!="string")return;s={...s,place:a.place},e.trigDraft={...n,place:a.place,newPlace:null}}let o;if(n.index===null&&s)o=await e.call("wakeup/triggers/add",{trigger:s});else{let a=I(e).map(l=>l.config);s&&n.index!==null?a[n.index]=s:n.index!==null&&a.splice(n.index,1),o=await e.call("wakeup/triggers/set",{triggers:a})}o&&(e.closeSheet(),e.toast(t?`Deleted ${n.label}`:n.index===null?`Added ${n.label}`:"Trigger saved"))}function yl(e,t){let n=e.snapshot?.hub.places??[],s=i=>G(e,{place:i,newPlace:null});return r`<div class="chips" role="radiogroup" aria-label="Place">
      ${[{id:"",name:"No place"},...n].map(i=>{let o=t.newPlace===null&&t.place===i.id;return r`<button class="rep ${o?"on":""}" role="radio" aria-checked=${o?"true":"false"} @click=${()=>s(i.id)}>
          ${i.name}
        </button>`})}
      <button
        class="rep dash ${t.newPlace!==null?"on":""}"
        role="radio"
        aria-checked=${t.newPlace!==null?"true":"false"}
        data-action="new-place"
        @click=${()=>G(e,{newPlace:t.newPlace??""})}
      >
        ${g("plus")} New place
      </button>
    </div>
    ${t.newPlace!==null?r`<input class="in" aria-label="New place name" maxlength="40" placeholder="City C" .value=${t.newPlace}
          @input=${i=>G(e,{newPlace:i.target.value})} />`:f}`}function xl(e,t){let n=t.label.trim()||"this name",s=t.newPlace!==null?t.newPlace.trim()||"the new place":Z(e,t.place),i=t.index===null?void 0:I(e)[t.index],o=i?.used_by.length?` Chosen by ${T([...new Set(i.used_by.map(a=>a.name))])}.`:"";return s?`Alarms on ${n} use this one while their person is in ${s}.${o}`:`The same wherever a person is.${o}`}function Al(e,t){let n=[{value:"state",label:"A state changes"},{value:"number",label:"A number"},{value:"timer",label:"A timer finishes"}],s=i=>{if(i===t.when)return;let o=i==="timer"?!!is(t.entity):!is(t.entity);G(e,{when:i,op:i==="number"?"above":"to",value:i==="state"?"on":"",entity:o?t.entity:""})};return r`<span class="lbl">When</span>
    <div class="chips" role="radiogroup" aria-label="When">
      ${n.map(i=>r`<button class="rep ${t.when===i.value?"on":""}" role="radio" aria-checked=${t.when===i.value?"true":"false"}
          data-when=${i.value} @click=${()=>s(i.value)}>${i.label}</button>`)}
    </div>`}function _l(e){return`${Object.keys(e.hass?.states??{}).some(s=>s.startsWith("timer_list."))?"Timer helpers, and the voice timers of a satellite (Home Assistant 2026.12 or newer).":"Timer helpers."} An alarm on it rings each time a timer finishes; a cancelled timer never rings.`}function Ho(e){let t=e.trigDraft;if(!t)return r``;let n=t.kind==="entity_time"&&t.entity?kl(e,t.entity):[],s=e.hass?.states?.[t.entity]?.attributes.unit_of_measurement,i=t.index===null?0:I(e)[t.index]?.used_by.length??0,o=t.kind==="event"&&t.when==="timer";return r`<div class="ebar sh">
      <button class="lnk" @click=${()=>e.closeSheet()}>Cancel</button>
      <h2>${t.index===null?"Add trigger":"Change trigger"}</h2>
      <button class="lnk strong" data-action="save-trigger" @click=${()=>{zo(e)}}>${t.index===null?"Add":"Save"}</button>
    </div>
    <div class="form-sheet">
      <label class="lbl" for="wk-tname">Name</label>
      <input id="wk-tname" class="in" maxlength="40" placeholder="Fajr, Sunrise, Door opened" .value=${t.label}
        @input=${a=>G(e,{label:a.target.value})} />
      <span class="lbl">Kind</span>
      ${S([{value:"entity_time",label:"Time from an entity"},{value:"event",label:"When something happens"}],t.kind,a=>G(e,{kind:a,entity:"",attribute:"",preview:null,when:"state",op:"to",value:"on"}),"Kind")}
      ${t.kind==="event"?Al(e,t):f}
      <span class="lbl">${o?"Timer":"Entity"}</span>
      <wk-entity-picker
        label=${o?"Timer":"Entity"}
        .source=${e.states}
        .filter=${t.kind==="entity_time"?os:o?wl:null}
        .value=${t.entity}
        @picked=${a=>{let l=a.detail.value,c={entity:l,attribute:""};l.startsWith("sun.")&&t.kind==="entity_time"&&(c.attribute="next_rising"),t.label.trim()||(c.label=E(e.hass,l)),G(e,c)}}
      ></wk-entity-picker>
      ${t.kind==="entity_time"?r`<label class="lbl" for="wk-tattr">Use an attribute (optional)</label>
            <div class="selwrap">
              <select id="wk-tattr" @change=${a=>G(e,{attribute:a.target.value})}>
                <option value="" ?selected=${!t.attribute}>The state</option>
                ${[...new Set([...n,...t.attribute?[t.attribute]:[]])].map(a=>r`<option value=${a} ?selected=${a===t.attribute}>${a}</option>`)}
              </select>
              ${g("down")}
            </div>`:o?r`<div class="s" data-note="timer">${_l(e)}</div>`:r`${t.when==="number"?S([{value:"above",label:"goes above"},{value:"below",label:"goes below"}],t.op==="below"?"below":"above",a=>G(e,{op:a}),"When it"):r`<span class="lbl">Changes to</span>`}
              <input class="in" aria-label="Value" inputmode=${t.op==="to"?"text":"decimal"}
                placeholder=${t.op==="to"?"on":typeof s=="string"?`a number in ${s}`:"a number"}
                .value=${t.value} @input=${a=>G(e,{value:a.target.value.trim()})} />
              <span class="lbl">For at least</span>
              ${D(t.forMinutes,"For at least, minutes",0,240,1,a=>G(e,{forMinutes:a}),"min")}
              <div class="s">Its time is not known ahead: alarms on it ring after it happens, inside their own time window.</div>`}
      <span class="lbl">Place</span>
      ${yl(e,t)}
      <div class="s now">${t.preview?`${t.preview} `:""}${xl(e,t)}</div>
      ${t.index!==null?r`<button class="danger" ?disabled=${i>0} @click=${()=>{zo(e,!0)}}>${g("trash")} Delete trigger</button>
            ${i?r`<div class="hint c">Used by ${U(i,"alarm")}: change those alarms first.</div>`:f}`:f}
    </div>`}var Sl=new Set(["hs","xy","rgb","rgbw","rgbww"]);function Fo(e){let t=e?.supported_color_modes;if(!Array.isArray(t)||!t.length)return null;let n=t.map(String),s=n.some(i=>Sl.has(i));return{kelvin:s||n.includes("color_temp"),colour:s}}function jo(e){return e.color_temp_kelvin?"temperature":e.rgb_color?"colour":"none"}function Bo(e,t,n){return t?t.kelvin?t.colour?null:n==="colour"?`${e} has no colour, only white: it gets the brightness and the temperature.`:`${e} has white only, no colour.`:n==="none"?`${e} only dims: it takes no temperature or colour.`:`${e} only dims: it gets the brightness only.`:null}var Vt=[{name:"Red",rgb:[255,59,48]},{name:"Orange",rgb:[255,149,0]},{name:"Yellow",rgb:[255,214,10]},{name:"Green",rgb:[52,199,89]},{name:"Blue",rgb:[10,132,255]},{name:"Purple",rgb:[191,90,242]},{name:"Pink",rgb:[255,100,130]}],Vo=[{name:"Warm",kelvin:2700},{name:"Neutral",kelvin:4e3},{name:"Daylight",kelvin:6500}];function Ko(e){let t=/^#?([0-9a-f]{6})$/i.exec(e.trim());if(!t)return null;let n=parseInt(t[1],16);return[n>>16&255,n>>8&255,n&255]}function rs(e){return"#"+e.map(t=>Math.round(t).toString(16).padStart(2,"0")).join("").toUpperCase()}function we(e){let t=e/100,n=t<=66?255:329.7*(t-60)**-.1332,s=t<=66?99.47*Math.log(t)-161.12:288.12*(t-60)**-.0755,i=t>=66?255:t<=19?0:138.52*Math.log(t-10)-305.04,o=[n,s,i].map(a=>Math.max(0,Math.min(255,Math.round(a))));return`rgb(${o[0]}, ${o[1]}, ${o[2]})`}var Tl=new Set(["light","cover","climate","button","input_button","script","scene","switch","fan","input_boolean","media_player","humidifier","siren","valve","water_heater","vacuum"]),us=e=>Tl.has(e.split(".")[0]),Cl=2e4,El={minutes:null,start_pct:1,end_pct:100,start_kelvin:2200,end_kelvin:5e3};function qo(e,t,n,s,i){let o=`action_on:${n.config.id}`,a=e.val(o,n.on),l=t.actions.indexOf(n),c=n.last&&n.last.result!=="ok"&&!n.last.result.startsWith("skipped")?n.last.result:null;return r`<div class="row dev ${a?"":"off"}" data-in=${i}>
    <button class="rowbtn devbtn" data-actionrow=${n.config.id} ?disabled=${!s} @click=${()=>Jo(e,l)}>
      <span class="dk">${g(Je(n.config))}</span>
      <span class="rl">
        <span class="pn">${n.config.name}</span>
        <span class="s">${Ze(n)}</span>
        <span class="s2">${Pl(n.used_by)}</span>
        <span class="s2 ${a?"":"warn"}" data-switchword>${a?"On for every alarm":"Paused for every alarm"}</span>
        ${c?r`<span class="s2 warn">Last run: ${c}</span>`:f}
      </span>
    </button>
    ${M(a,`${n.config.name}: on for every alarm`,d=>{e.setSettings({action_on:{[n.config.id]:d}},o,d)})}
  </div>`}function Xo(e,t){let n=e.mayChange(t),s=e.snapshot?.hub.places??[],i=e.val("place",t.defaults.place)??null,o=(c,d)=>n?r`<button class="lnk" data-action="add-action" aria-label=${d} @click=${()=>Jo(e,null,c?[c]:null)}>+ Add action</button>`:f,a=r`<div class="row s">No actions yet. An action turns on a light (with a sunrise fade), opens covers slowly, starts the heating, runs a script or any Home Assistant action.</div>`,l=r`<div class="hint">
    An action says what to do. Each alarm sets when it runs, whether only while asleep, and its conditions. The switch pauses an action
    for every alarm; it is an entity too, so an automation can pause it.
  </div>`;return s.length?r`
    ${Ni(t.actions,c=>c.config.places,s,i).map(c=>r`<section class="place" data-place-section=${c.place??"every"}>
        ${R(c.place===i&&c.place?`${c.title} (${t.name} is here)`:c.title,o(c.place,c.place?`Add action in ${c.title}`:"Add action for every place"),`actions:${c.place??"every"}`)}
        <div class="card list2">
          ${c.items.map(d=>qo(e,t,d,n,c.place??"every"))}
          ${c.items.length?f:r`<div class="row s">${c.place?"None here yet.":"None yet."}</div>`}
        </div>
      </section>`)}
    <div class="hint" data-hint="action-places">An action in a place runs only while ${t.name} is there; in another place the alarm rings without it.</div>
    ${l}
  `:r`
      ${R(`${_(t.name)} actions`,o(null,"Add action"),"actions")}
      <div class="card list2">${t.actions.map(c=>qo(e,t,c,n,"every"))} ${t.actions.length?f:a}</div>
      ${l}
    `}function Pl(e){return e.length?`Used by ${T([...new Set(e.map(t=>t.name||"Alarm"))])}`:"Not in an alarm yet"}function Jo(e,t,n=null){if(!e.mayChange())return;let s=e.person,i=t===null?void 0:s?.actions[t],o=i?structuredClone(i.config):{name:"",kind:"on",entities:[],areas:[],places:n};e.actDraft={index:t,config:o,newPlace:null},e.sheet="action"}function W(e,t){let n=e.actDraft;n&&(e.actDraft={...n,config:{...n.config,...t}})}function Gt(e,t,n){let s={brightness_pct:void 0,color_temp_kelvin:void 0,rgb_color:void 0,transition:void 0,fade:void 0,hvac_mode:void 0,temperature:void 0,position:void 0,ramp_minutes:void 0};if(e==="light")return{...s,kind:e,brightness_pct:100};if(e==="cover")return{...s,kind:e,position:100,ramp_minutes:0};if(e==="climate"){let i=n.hass?.states?.[t]?.attributes.hvac_modes,o=Array.isArray(i)?String(i.find(a=>a!=="off")??i[0]??"heat"):"heat";return{...s,kind:e,hvac_mode:o,temperature:null}}return{...s,kind:e}}function fs(e,t){let n=t.config,s=n.entities[0]??"",i=(o,a,l)=>r`<button class="rep ${a?"on":""}" role="radio" aria-checked=${a?"true":"false"} @click=${l}>${o}</button>`;switch(Ce(s||"switch.x")){case"light":return r`<div class="chips" role="radiogroup" aria-label="Do">
          ${i("On",!n.fade,()=>W(e,{fade:null,brightness_pct:n.brightness_pct??100}))}
          ${i("Fade like a sunrise",!!n.fade,()=>W(e,{fade:{...El}}))}
        </div>
        ${n.fade?Wl(e,n.fade):Dl(e,t)}`;case"cover":{let o=n.position??100,a=o===100?"open":o===0?"close":"set";return r`<div class="chips" role="radiogroup" aria-label="Do">
          ${i("Open",a==="open",()=>W(e,{position:100}))}
          ${i("Close",a==="close",()=>W(e,{position:0}))}
          ${i("Set position",a==="set",()=>W(e,{position:50}))}
        </div>
        ${a==="set"?r`<div class="f row0 tight"><span class="pn">Position</span>
              ${D(o,"Position",5,95,5,l=>W(e,{position:l}),"%")}</div>`:f}
        <div class="f row0 tight"><span class="pn">Slowly over</span>
          ${D(n.ramp_minutes??0,"Slowly over, minutes",0,120,1,l=>W(e,{ramp_minutes:l}),"min")}</div>
        <div class="s">0 min: at once.</div>`}case"climate":{let o=e.hass?.states?.[s]?.attributes.hvac_modes,a=Array.isArray(o)?o.map(String):["heat","cool","auto","off"];return r`<div class="chips" role="radiogroup" aria-label="Do">
          ${a.map(l=>i(l,n.hvac_mode===l,()=>W(e,{hvac_mode:l})))}
        </div>
        <label class="f row0 tight"><span class="pn">Temperature (optional)</span>
          <input class="in short num" inputmode="decimal" .value=${n.temperature===null||n.temperature===void 0?"":String(n.temperature)}
            @change=${l=>{let c=l.target.value.trim();W(e,{temperature:c===""||Number.isNaN(Number(c))?null:Number(c)})}} /></label>`}case"press":return r`<div class="chips">${i("Press",!0,()=>{})}</div>`;case"script":case"scene":return r`<div class="chips">${i("Run",!0,()=>{})}</div>`;default:return r`<div class="chips" role="radiogroup" aria-label="Do">
        ${i("Turn on",n.kind==="on",()=>W(e,{kind:"on"}))}
        ${i("Turn off",n.kind==="off",()=>W(e,{kind:"off"}))}
      </div>`}}var Kt=(e,t=!1)=>r`<i class="dot ${t?"big":""}" style="background:${e}"></i>`,ds=e=>Math.max(1,Math.min(100,Math.round(e/5)*5));function Dl(e,t){let n=t.config,s=n.entities[0]??"",i=s&&n.entities.length===1&&!n.areas.length?Fo(e.hass?.states?.[s]?.attributes):null,o=jo(n),a=p=>{p!==o&&(p==="none"?W(e,{color_temp_kelvin:null,rgb_color:null}):p==="temperature"?W(e,{color_temp_kelvin:3e3,rgb_color:null}):W(e,{color_temp_kelvin:null,rgb_color:[...Vt[1].rgb]}))},l=n.color_temp_kelvin??3e3,c=n.rgb_color??Vt[1].rgb,d=rs(c),h=Bo(E(e.hass,s),i,o),u=!!i&&(o==="colour"&&!i.colour||o!=="none"&&!i.kelvin),m=(p,v,w,k)=>r`<button class="rep cc ${w?"on":""}" role="radio" aria-checked=${w?"true":"false"} @click=${k}>${Kt(v)}${p}</button>`;return r`<div class="f row0 tight"><span class="pn">Brightness</span>
      ${D(n.brightness_pct??100,"Brightness",1,100,5,p=>W(e,{brightness_pct:ds(p)}),"%")}</div>
    <span class="lbl">Colour</span>
    ${S([{value:"none",label:"Unchanged"},{value:"temperature",label:"Temperature",disabled:i?.kelvin===!1&&o!=="temperature"},{value:"colour",label:"Colour",disabled:i?.colour===!1&&o!=="colour"}],o,a,"Colour")}
    ${o==="temperature"?r`<div class="f row0 tight"><span class="pn sw-l">${Kt(we(l))}Temperature</span>
            ${D(l,"Temperature",2e3,6500,100,p=>W(e,{color_temp_kelvin:p}),"K")}</div>
          <div class="chips" role="radiogroup" aria-label="White">
            ${Vo.map(p=>m(p.name,we(p.kelvin),l===p.kelvin,()=>W(e,{color_temp_kelvin:p.kelvin})))}
          </div>
          <div class="s">2000 K is candle-warm, 6500 K is daylight.</div>`:f}
    ${o==="colour"?r`<div class="chips" role="radiogroup" aria-label="Colour">
            ${Vt.map(p=>m(p.name,`rgb(${p.rgb.join(", ")})`,d===rs(p.rgb),()=>W(e,{rgb_color:[...p.rgb]})))}
          </div>
          <label class="f row0 tight hexrow"><span class="pn">Custom</span>${Kt(d,!0)}
            <input class="in short num" maxlength="7" aria-label="Custom colour, #RRGGBB" .value=${d}
              @change=${p=>{let v=p.target,w=Ko(v.value);w?W(e,{rgb_color:w}):(v.value=d,e.toast("Type a colour as #RRGGBB, for example #FF9500"))}} /></label>`:f}
    ${h?r`<div class="s ${u?"warn":""}">${h}</div>`:f}`}function Wl(e,t){let n=i=>W(e,{fade:{...t,...i}}),s=(i,o,a,l,c,d,h,u="")=>r`<div class="f row0 tight"><span class="pn sw-l">${u?Kt(u):f}${i}</span>${D(o,i,a,l,c,h,d)}</div>`;return r`<div class="ramp" style="background:linear-gradient(90deg, ${we(t.start_kelvin)} 0%, ${we(t.end_kelvin)} 100%)"
      aria-hidden="true"><i style="background:linear-gradient(90deg, rgba(0,0,0,${(1-t.start_pct/100).toFixed(2)}), rgba(0,0,0,${(1-t.end_pct/100).toFixed(2)}))"></i></div>
    <span class="lbl">Over</span>
    ${S([{value:"auto",label:"Until the alarm"},{value:"set",label:"Set time"}],t.minutes===null||t.minutes===void 0?"auto":"set",i=>n({minutes:i==="set"?t.minutes??15:null}),"Fade over")}
    ${t.minutes!==null&&t.minutes!==void 0?s("Minutes",t.minutes,5,240,5,"min",i=>n({minutes:i})):r`<div class="s">The time from the action to the alarm (an action 20 min before fades for 20 min); 15 min when it runs at or after the alarm.</div>`}
    <span class="lbl">Start</span>
    ${s("Brightness",t.start_pct,1,100,5,"%",i=>n({start_pct:ds(i)}))}
    ${s("Temperature",t.start_kelvin,2e3,6500,100,"K",i=>n({start_kelvin:i}),we(t.start_kelvin))}
    <span class="lbl">End</span>
    ${s("Brightness",t.end_pct,1,100,5,"%",i=>n({end_pct:ds(i)}))}
    ${s("Temperature",t.end_kelvin,2e3,6500,100,"K",i=>n({end_kelvin:i}),we(t.end_kelvin))}
    <div class="s">A light without colour temperature fades its brightness only. Changing the light by hand ends its fade.</div>`}async function Yo(e,t=!1){let n=e.actDraft,s=e.person;if(!n||!s)return;let i=n.config;if(!t&&i.kind==="service"){let c=i.name.trim()?Vi(e,i.call):"Give it a name first";if(c){e.toast(c);return}}else if(!t&&(!i.name.trim()||!i.entities.length)){e.toast("Give it a name and an entity first");return}let o=t?i.places??null:await Rl(e,n);if(o===void 0)return;let a=s.actions.map(c=>c.config),l=JSON.parse(JSON.stringify({...i,name:i.name.trim(),places:o}));n.index===null?a.push(l):t?a.splice(n.index,1):a[n.index]=l,await e.call("wakeup/actions/set",{person:s.id,actions:a})&&(e.closeSheet(),e.toast(t?`Deleted ${i.name}`:n.index===null?`Added ${i.name}`:"Action saved"))}async function Rl(e,t){let n=t.config.places?.length?t.config.places:null,s=t.newPlace?.trim();if(t.newPlace===null||t.newPlace===void 0)return n;if(!s){e.toast("Name the new place first");return}let i=await e.call("wakeup/places/add",{name:s});if(!i||typeof i.place!="string")return;let o=i.place,a=Date.now()+Cl;for(;!e.snapshot?.hub.places.some(c=>c.id===o);){if(Date.now()>a){e.toast(`${s} is made; Wake-up did not show it yet: press Save again`),e.actDraft&&(e.actDraft={...e.actDraft,config:{...e.actDraft.config,places:[...n??[],o]},newPlace:null});return}await new Promise(c=>window.setTimeout(c,150))}let l=[...n??[],o];return e.actDraft&&(e.actDraft={...e.actDraft,config:{...e.actDraft.config,places:l},newPlace:null}),l}function Nl(e,t,n){let s=e.snapshot?.hub.places??[],i=t.config.places??[],o=!i.length&&(t.newPlace===null||t.newPlace===void 0),a=c=>W(e,{places:c.length?c:null}),l=[...i.map(c=>s.find(d=>d.id===c)?.name??c),...t.newPlace!=null?[t.newPlace.trim()||"the new place"]:[]];return r`<span class="lbl">Places</span>
    <div class="chips" role="group" aria-label="Places">
      <button class="rep ${o?"on":""}" aria-pressed=${o?"true":"false"} data-place-chip="every"
        @click=${()=>{e.actDraft&&(e.actDraft={...e.actDraft,config:{...e.actDraft.config,places:null},newPlace:null})}}>Every place</button>
      ${s.map(c=>{let d=i.includes(c.id);return r`<button class="rep ${d?"on":""}" aria-pressed=${d?"true":"false"} data-place-chip=${c.id}
          @click=${()=>a(d?i.filter(h=>h!==c.id):[...i,c.id])}>${c.name}</button>`})}
      <button class="rep dash ${t.newPlace!=null?"on":""}" aria-pressed=${t.newPlace!=null?"true":"false"} data-action="new-place"
        @click=${()=>e.actDraft&&(e.actDraft={...e.actDraft,newPlace:t.newPlace!=null?null:""})}>${g("plus")} New place</button>
    </div>
    ${t.newPlace!=null?r`<input class="in" aria-label="New place name" maxlength="40" placeholder="City C" .value=${t.newPlace}
          @input=${c=>e.actDraft&&(e.actDraft={...e.actDraft,newPlace:c.target.value})} />`:f}
    <div class="s" data-places-line>
      ${o?`Runs wherever ${n.name} is.`:`Runs only while ${n.name} is in ${T(l)}; elsewhere the alarm rings without it.`}
    </div>`}async function Ml(e){let t=e.actDraft,n=e.person;if(!t?.config.id||!n)return;let s=await e.call("wakeup/action/test",{person:n.id,action:t.config.id});s&&e.toast(`Test: ${typeof s.result=="string"?s.result:"sent"}`)}function zl(e,t){let n=t.config,s=n.entities[0]??"";return r`<span class="lbl">Entity</span>
    <wk-entity-picker
      label="Entity"
      .source=${e.states}
      .filter=${us}
      .value=${s}
      @picked=${i=>{let o=i.detail.value,a=Ce(o),l=Ce(s||"x.x")===a&&s;W(e,{entities:[o],areas:a==="light"?n.areas:[],...l?{}:Gt(a,o,e),...n.name.trim()?{}:{name:E(e.hass,o)}})}}
    ></wk-entity-picker>
    ${n.entities.length>1||n.areas.length?r`<div class="s">Also: ${[...n.entities.slice(1).map(i=>E(e.hass,i)),...n.areas.map(i=>e.hass?.areas?.[i]?.name??i)].join(", ")}</div>`:f}
    ${s?r`<span class="lbl">Do</span>${fs(e,t)}`:f}`}function Zo(e){let t=e.actDraft,n=e.person;if(!t||!n)return r``;let s=t.config,i=t.index===null?0:n.actions[t.index]?.used_by.length??0,o=s.kind==="service",a=l=>{l==="any"!==o&&(e.actDraft={...t,config:{...s,...Gt("on","",e),kind:l==="any"?"service":"on",entities:[],areas:[],call:l==="any"?structuredClone(Hn):void 0}})};return r`<div class="ebar sh">
      <button class="lnk" @click=${()=>e.closeSheet()}>Cancel</button>
      <h2>${t.index===null?"Add action":"Edit action"}</h2>
      <button class="lnk strong" data-action="save-action" @click=${()=>{Yo(e)}}>${t.index===null?"Add":"Save"}</button>
    </div>
    <div class="form-sheet">
      ${S([{value:"entity",label:"An entity"},{value:"any",label:"Any action",disabled:!e.admin&&!o}],o?"any":"entity",a,"What the action uses")}
      ${e.admin?f:r`<div class="s">${o?"Only an admin can change what this action calls.":"Any action is for admins: it runs without a user, so Home Assistant's admin-only actions would pass."}</div>`}
      <label class="lbl" for="wk-aname">Name</label>
      <input id="wk-aname" class="in" maxlength="40" placeholder=${o?"Announce wake-up, Start vacuum":"Lights on, Turn AC off"} .value=${s.name}
        @input=${l=>W(e,{name:l.target.value})} />
      ${(e.snapshot?.hub.places??[]).length||t.newPlace!=null||t.config.places?.length?Nl(e,t,n):f}
      ${o?Gi(e,t):zl(e,t)}
      <div class="s">When it runs, only while asleep or always, and its conditions are set in each alarm.</div>
      ${t.index!==null?r`<button class="btn wide" data-action="test-action" @click=${()=>{Ml(e)}}>${g("play")} Test now</button>
            <button class="danger" @click=${()=>{Yo(e,!0)}}>${g("trash")} Delete action</button>
            ${i?r`<div class="hint c">Deleting it removes it from ${i} alarm${i===1?"":"s"}.</div>`:f}`:f}
    </div>`}function Qo(e){let t=e.person,n=e.draft;if(!t||!n)return r``;let s=new Set(n.actions.map(o=>o.action)),i=t.actions.filter(o=>!s.has(o.config.id));return r`<div class="card flat picklist">
      ${i.map(o=>r`<button
            class="row rowbtn"
            @click=${()=>Gn(e,{action:o.config.id,offset:0,when:null,conditions:null},!0)}
          >
            <span class="dk">${g(Je(o.config))}</span>
            <span class="rl"><span class="pn">${o.config.name}</span><span class="s">${Ze(o)}</span></span>
            ${g("plus")}
          </button>`)}
      ${i.length?f:r`<div class="row s">Every action is in this alarm already.</div>`}
    </div>
    <div class="hint">New actions are made in the Actions tab. Each one comes in with the alarm; set its time next.</div>`}var qt=6,ps=720,Il=2e4,Ll=150;function ea(e){let t=e.snapshot;return!t?.loaded||t.me.setup!==null?!1:t.admin?t.people.length===0:!t.me.person}function Ol(e,t){let n=e.hass?.user?.id;return t?.people.find(s=>s.user_id&&s.user_id===n)?.entity??null}function lt(e){let t=e.snapshot?.me.person?e.people.find(n=>n.id===e.snapshot?.me.person):void 0;e.flow={page:1,sub:"choose",entity:t?.person??null,person:t?.id??null,busy:!1,kind:"clock",hour:6,minute:0,repeat:"every_day",days:[],source:"",name:"",differs:!1,place:"",newPlace:null,offset:0,before:!0,trigger:null,made:"",alarm:null,action:null,madeActions:[],placeName:null,actWhen:"at",actMinutes:15},e.closeSheet(),e.draft=null,e.loadTargets(!0).then(n=>{let s=e.flow;if(!s||s.entity)return;let i=Ol(e,n),o=e.admin?n?.people.find(a=>!a.added)?.entity:null;y(e,{entity:i??o??null})})}function y(e,t){e.flow&&(e.flow={...e.flow,...t})}function F(e){let t=e.flow?.person;return t?e.people.find(n=>n.id===t):void 0}async function ke(e,t){let n=Date.now()+Il;for(;!t();){if(Date.now()>n||!e.isConnected)return!1;await new Promise(s=>window.setTimeout(s,Ll))}return!0}async function gs(e,t){let n=e.flow;n&&(y(e,{busy:!0}),await e.call("wakeup/setup/set",{state:t}),e.flowClosed=!0,e.flow=null,e.actDraft=null,n.person&&(e.chosen=n.person),e.openTab("alarms"),e.toast(t==="done"?"Wake-up is set up":"Setup skipped: Settings can run it again"))}async function Ul(e){let t=e.flow;if(!t?.entity)return e.toast("Choose who the alarms are for"),!1;let n=e.people.find(l=>l.person===t.entity);if(n)return y(e,{person:n.id}),e.chosen=n.id,!0;let s=await e.call("wakeup/person/add",e.admin?{entity:t.entity}:{}),i=s&&typeof s.person=="string"?s.person:null;if(!i)return!1;if(y(e,{person:i}),e.chosen=i,e.targets=null,!await ke(e,()=>!!F(e)))return e.toast("Wake-up did not show the new person yet: try Next again"),!1;let o=(await e.loadTargets(!0))?.people.find(l=>l.entity===t.entity)?.phones??[],a=F(e);if(a&&o.length&&!a.devices.length){let l=o.map(c=>({device_id:c,way:"phone"}));await e.call("wakeup/devices/set",{person:a.id,devices:l})&&await ke(e,()=>!!F(e)?.devices.length)}return!0}async function Hl(e,t){let n=e.flow;if(!n)return null;if(n.source.startsWith("trigger:"))return n.source.slice(8);let s=n.source,i=n.trigger?C(e,n.trigger):void 0;if(n.trigger&&n.made===`${s}|${n.name.trim()}|${n.differs?n.place:""}|${n.newPlace??""}`)return i||!e.isConnected||await ke(e,()=>!!C(e,n.trigger)),n.trigger;let o=n.name.trim()||E(e.hass,s),a=n.differs&&n.place||null;if(n.differs&&n.newPlace!==null){let p=n.newPlace.trim();if(!p)return e.toast("Give the new place a name first"),null;let v=await e.call("wakeup/places/add",{name:p});if(!v||typeof v.place!="string")return null;a=v.place,y(e,{place:a,newPlace:null})}if(n.differs&&!a)return e.toast("Choose the place this time belongs to"),null;let l=s.startsWith("sun.")?"next_rising":null,c=I(e).find(p=>p.config.kind==="entity_time"&&p.config.entity===s&&(p.config.attribute??null)===l&&(p.config.place??null)===a&&p.config.label.trim().toLowerCase()===o.toLowerCase());if(c)return c.config.id;let d=`${s}|${n.name.trim()}|${n.differs?a??"":""}|`,h={label:o,place:a,kind:"entity_time",entity:s,attribute:l},u=await e.call("wakeup/triggers/add",{trigger:h}),m=u&&typeof u.trigger=="string"?u.trigger:null;return m&&y(e,{trigger:m,made:d}),m&&a&&!t.place&&await e.call("wakeup/person/update",{person:t.id,changes:{place:a}}),m}async function Fl(e){let t=e.flow,n=F(e);if(!t||!n)return!1;let s;if(t.kind==="clock")s={name:t.name.trim(),when:{kind:"clock",time:`${K(t.hour)}:${K(t.minute)}`},repeat:t.repeat,days:t.repeat==="custom"?_t(t.days):[]};else{if(!t.source)return e.toast("Choose where the time comes from"),!1;let a=await Hl(e,n);if(!a)return!1;y(e,{trigger:a});let l=C(e,a)?.config.label??(t.name.trim()||"Alarm");s={name:t.name.trim()||l,when:{kind:"trigger",trigger:a,offset:t.before?-t.offset:t.offset},repeat:"every_day",days:[]}}if(t.alarm){let a=t.alarm;return await ke(e,()=>!!F(e)?.alarms.some(l=>l.config.id===a))?!!await e.call("wakeup/alarm/update",{person:n.id,alarm:a,changes:s}):(e.toast("Wake-up did not show the first alarm yet: try Next again"),!1)}let i=await e.call("wakeup/alarm/add",{person:n.id,alarm:{...s,enabled:!0}}),o=i&&typeof i.alarm=="string"?i.alarm:null;return o?(y(e,{alarm:o}),!0):!1}function jl(e,t){let n=e.kind==="off"||e.kind==="climate"&&e.hvac_mode==="off"||e.kind==="cover"&&e.position===0;return(e.kind==="cover"?`${n?"Close":"Open"} ${t}`:e.kind==="press"?`Press ${t}`:e.kind==="script"?`Run ${t}`:e.kind==="scene"?`Scene ${t}`:`${t} ${n?"off":"on"}`).slice(0,40)}async function ta(e){let t=e.flow,n=F(e),s=e.actDraft;if(!t||!n)return!1;let i=s?.config.entities[0];if(!s||!i)return!0;let o={...s.config,name:s.config.name.trim()||jl(s.config,E(e.hass,i))},a=n.actions.map(k=>k.config),l=new Set(n.actions.map(k=>k.config.id)),c=t.action?a.findIndex(k=>k.id===t.action):-1;if(c>=0?a[c]={...o,id:t.action}:a.push(JSON.parse(JSON.stringify(o))),!await e.call("wakeup/actions/set",{person:n.id,actions:a}))return!1;let d=c>=0?t.action:null;if(!d){let k=()=>F(e)?.actions.find(N=>!l.has(N.config.id));if(await ke(e,()=>!!k()),d=k()?.config.id??null,!d)return e.toast("Wake-up did not show the new action yet: try Next again"),!1;y(e,{action:d})}t.alarm&&await ke(e,()=>!!F(e)?.alarms.some(k=>k.config.id===t.alarm));let h=F(e)?.alarms.find(k=>k.config.id===t.alarm);if(!h)return!0;let u=Math.min(ps,Math.max(0,t.actMinutes)),m=t.actWhen==="before"?-u:t.actWhen==="after"?u:0,p={action:d,offset:m,when:null,conditions:null},v=[...h.config.actions.filter(k=>k.action!==d),p];return await e.call("wakeup/alarm/update",{person:n.id,alarm:h.config.id,changes:{actions:v}})?await ke(e,()=>!!F(e)?.alarms.find(k=>k.config.id===h.config.id)?.config.actions.some(k=>k.action===d&&k.offset===m))?!0:(e.toast("Wake-up did not show the action in the alarm yet: try again"),!1):!1}async function na(e){let t=e.flow;if(!t||t.busy)return;if(t.page===3&&t.sub==="choose"&&t.kind==="trigger"){y(e,{sub:"changing"});return}y(e,{busy:!0});let n=!0;try{t.page===1?n=await Ul(e):t.page===3?n=await Fl(e):t.page===5&&(n=await ta(e))}finally{y(e,{busy:!1})}if(!n||!e.flow)return;if(t.page>=qt){await gs(e,"done");return}let s=t.page+1;y(e,{page:s,sub:"choose"}),s===4&&e.loadTargets(!0),s===5&&Vl(e),e.renderRoot.querySelector(".setup")?.scrollTo?.({top:0})}function sa(e){let t=e.flow;!t||t.busy||(t.page===3&&t.sub==="changing"?y(e,{sub:"choose"}):t.page>1&&y(e,{page:t.page-1,sub:t.page-1===3&&t.kind==="trigger"?"changing":"choose"}))}var vs=()=>({name:"",kind:"on",entities:[],areas:[]});async function Bl(e){if(!e.flow||e.flow.busy)return;if(!e.actDraft?.config.entities[0]){e.toast("Choose what the first action changes, or press Next");return}y(e,{busy:!0});let t=await ta(e).finally(()=>y(e,{busy:!1})),n=e.flow;!t||!n?.action||(y(e,{madeActions:[...n.madeActions.filter(s=>s!==n.action),n.action],action:null,actWhen:"at",actMinutes:15}),e.actDraft={index:null,config:vs()})}function Vl(e){let t=F(e)?.actions.find(n=>n.config.id===e.flow?.action);t?e.actDraft={index:null,config:structuredClone(t.config)}:e.actDraft||(e.actDraft={index:null,config:vs()})}function de(e,t,n,s,i="Next",o=!0){let a=e.flow;return r`<div class="app setup" role="dialog" aria-label="Set up Wake-up">
    <div class="su-top">
      <span class="s">Set up Wake-up · step ${a.page} of ${qt}</span>
      <button class="lnk strong" data-action="skip-setup" ?disabled=${a.busy} @click=${()=>{gs(e,"skipped")}}>Skip setup</button>
    </div>
    <div class="su-bars" aria-hidden="true">
      ${Array.from({length:qt},(l,c)=>r`<i class=${c<a.page?"on":""}></i>`)}
    </div>
    <h2 class="su-t">${t}</h2>
    <div class="s su-sub">${n}</div>
    <div class="su-body">${s}</div>
    <div class="su-foot">
      <button class="lnk strong" data-action="setup-back" ?disabled=${a.busy||a.page===1&&a.sub==="choose"} @click=${()=>sa(e)}>
        Back
      </button>
      <button class="btn" data-action="setup-next" ?disabled=${a.busy||!o} @click=${()=>{na(e)}}>
        ${a.busy?"Saving\u2026":i}
      </button>
    </div>
  </div>`}function hs(e,t,n,s,i,o=""){return r`<button class="su-opt ${s?"on":""}" role="radio" aria-checked=${s?"true":"false"} data-option=${o} @click=${i}>
    ${e}
    <span class="rl"><span class="pn">${t}</span><span class="s">${n}</span></span>
    ${s?g("check","acc"):f}
  </button>`}function ms(e){return r`<span class="dk">${g(e)}</span>`}function Kl(e){let t=e.flow,n=e.targets,s=e.hass?.user?.id,i=(n?.people??[]).filter(d=>e.admin||d.user_id&&d.user_id===s),o=d=>n?.phones.find(h=>h.device_id===d)?.name??"a phone",a=d=>{if(d.added)return`${d.entity} \xB7 in Wake-up already`;let h=d.phones.map(o);return h.length?`${d.entity} \xB7 ${h.join(", ")} found, ${h.length===1?"it":"they"} will ring`:`${d.entity} \xB7 no phone found yet: add a device in step 4`},l=[...i].sort((d,h)=>Number(d.added)-Number(h.added)||+(h.user_id===s)-+(d.user_id===s)),c;return n?l.length?c=r`<div class="su-opts" role="radiogroup" aria-label="Who is it for?">
        ${l.map(d=>hs(d.picture?ie(d.name,d.picture,!0):ms("alarm"),`${d.name}${d.user_id&&d.user_id===s?" (you)":""}`,a(d),t.entity===d.entity,()=>y(e,{entity:d.entity}),d.entity))}
      </div>
      <div class="s su-note">
        ${e.admin?"Only admins see other people. Everyone else can set up their own alarms when they open Wake-up.":"You see and change only your own alarms; an admin sees everyone's."}
      </div>`:c=r`<div class="card pad s" data-empty="person">
      ${e.admin?"Home Assistant has no person yet. Add one in Settings, People, then run this setup again.":"No Home Assistant person is linked to your user: an admin has to create a Home Assistant person for you first. Skip setup for now, and press Set up my alarms once that is done."}
    </div>`:c=r`<div class="hint">Loading the people of Home Assistant…</div>`,de(e,"Who is it for?","Who are these alarms for? Each person has their own alarms, devices and actions.",c,"Next",!!t.entity)}function Gl(e){let t=e.flow,n=F(e);return r`<div class="app su-over">
    <div class="su-dim" aria-hidden="true" inert>
      ${e.renderAppBar()} ${e.renderTabs()}
      <main class="content">${n?Wt(e,n):f}</main>
    </div>
    <div class="su-card" role="dialog" aria-label="Your alarms">
      <div class="su-top">
        <h2 class="pn">Your alarms</h2>
        <button class="lnk strong" data-action="skip-setup" ?disabled=${t.busy} @click=${()=>{gs(e,"skipped")}}>Skip setup</button>
      </div>
      <p class="s">
        The next alarm is at the top. Each alarm has its own switch, devices and actions. Tap an alarm to change it; Restore brings
        back one you deleted.
      </p>
      <div class="su-cfoot">
        <span class="s">step ${t.page} of ${qt}</span>
        <span class="grow"></span>
        <button class="lnk strong" data-action="setup-back" ?disabled=${t.busy} @click=${()=>sa(e)}>Back</button>
        <button class="btn" data-action="setup-next" ?disabled=${t.busy} @click=${()=>{na(e)}}>Next</button>
      </div>
    </div>
  </div>`}function ql(e){let t=e.flow,n=i=>y(e,i),s=r`<div class="su-opts" role="radiogroup" aria-label="Your first alarm">
      ${hs(ms("clock"),"At a set time","For example 06:00 on work days",t.kind==="clock",()=>n({kind:"clock"}),"clock")}
      ${hs(ms("bolt"),"At a changing time","A time from an entity, plus or minus minutes: a prayer time, sunrise, a phone's next alarm",t.kind==="trigger",()=>n({kind:"trigger"}),"trigger")}
    </div>
    ${t.kind==="clock"?r`<div class="card form su-clock">
          <div class="f">${ts(e,t,n)}</div>
          <div class="f"><span class="lbl">Repeat</span>${ns(e,t,n)}</div>
        </div>`:f}`;return de(e,"Your first alarm","When should your first alarm ring?",s)}function Yl(e){let t=I(e).filter(s=>s.config.kind==="entity_time").map(s=>({value:`trigger:${s.config.id}`,name:s.name,detail:`Trigger \xB7 ${s.config.kind==="entity_time"?s.config.entity:""}`,words:s.config.kind==="entity_time"?s.config.entity:"",aside:s.next?A(s.next,e.zone):void 0})),n=gn(e.hass,os).map(s=>{let i=e.hass?.states?.[s.value],o=s.value.startsWith("sun.")?i?.attributes.next_rising:i?.state,a=typeof o=="string"&&!Number.isNaN(Date.parse(o))?A(o,e.zone):null;return{...s,detail:a?`${s.value} \xB7 ${a}`:s.detail}});return[...t,...n]}function Xl(e){let t=e.flow,n=e.snapshot?.hub.places??[],s=t.source.startsWith("trigger:")?C(e,t.source.slice(8)):void 0,i=t.name.trim()||"this time",o=n.find(d=>d.id!==t.place)?.name,a=t.newPlace!==null?t.newPlace.trim()||"the new place":Z(e,t.place),l=d=>y(e,{place:d,newPlace:null}),c=r`<div class="form-sheet su-form">
    <span class="lbl">The time comes from</span>
    <wk-entity-picker
      label="The time comes from"
      placeholder="Search triggers and time entities"
      .items=${Yl(e)}
      .value=${t.source}
      @picked=${d=>{let h=d.detail.value,u=h.startsWith("trigger:")?C(e,h.slice(8)):void 0;y(e,{source:h,name:u?u.config.label:t.name.trim()||E(e.hass,h)})}}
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
                  ${a?`Add ${o?`${_(o)}`:"another city's"} ${i} later; your alarm moves to it when your place is ${o??"that city"}.`:"Choose the place this time is for."}
                </div>`:r`<div class="s">The same wherever you are: no place needed.</div>`}`}
    <span class="lbl">Ring</span>
    ${D(t.offset,"Ring, minutes from the time",0,ps,5,d=>y(e,{offset:d}),"min")}
    ${S([{value:"before",label:"Before"},{value:"after",label:"After"}],t.before?"before":"after",d=>y(e,{before:d==="before"}),"Before or after")}
    <div class="s">${t.offset?`${O(t.offset)} ${t.before?"before":"after"} ${i}.`:`At ${i}.`}</div>
  </div>`;return de(e,"A changing time","",c,"Next",!!t.source)}function Jl(e){let t=F(e),n=e.targets;if(!t)return de(e,"Where it rings","",r`<div class="hint">Loading…</div>`);let i=(n?.people.find(l=>l.entity===t.person)?.phones??[]).filter(l=>!t.devices.some(c=>c.config.device_id===l)),o=async l=>{let c=[...t.devices.map(d=>d.config),{device_id:l,way:"phone"}];await e.call("wakeup/devices/set",{person:t.id,devices:c})},a=r`
    ${R(`${_(t.name)} devices`,f,"setup:devices")}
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
          <button class="su-check" role="checkbox" aria-checked="false" aria-label="${c} rings" @click=${()=>{o(l)}}></button>
        </div>`})}
      ${t.devices.length||i.length?f:r`<div class="row"><span class="rl"><span class="s">No device found for ${t.name}: Wake-up rings all of
            ${_(t.name)} devices with the Companion app. Add a phone, speaker or other device.</span></span></div>`}
      <button class="row rowbtn" data-action="add-device" @click=${()=>{e.sheet="add-device",e.loadTargets(!0)}}>
        <span class="dk">${g("plus")}</span><span class="rl"><span class="pn acc">Add a device</span></span>
      </button>
    </div>
    <div class="s su-note">These ring every alarm unless an alarm picks its own: each alarm can choose its devices and a sound for each.</div>`;return de(e,"Where it rings","The devices that ring your alarms.",a)}function Zl(e){let t=e.flow,n=F(e),s=n?.alarms.find(d=>d.config.id===t.alarm),i=e.actDraft,o=i?.config.entities[0]??"",a=d=>{if(!e.actDraft)return;let h=e.actDraft.config,u=Ce(d);e.actDraft={...e.actDraft,config:{...h,entities:[d],areas:[],...Gt(u,d,e),name:""}}},l=t.madeActions.filter(d=>d!==t.action).map(d=>({view:n?.actions.find(h=>h.config.id===d),entry:s?.config.actions.find(h=>h.action===d)})).filter(d=>!!d.view),c=r`${l.length?r`<div class="s">Added to ${s?.config.name||"your alarm"}:</div>
          <div class="card" data-made-actions>
            ${l.map(d=>r`<div class="row"><span class="dk">${g("check","acc")}</span>
                <span class="rl"><span class="pn">${d.view.config.name}</span><span class="s">${d.entry?Ee(d.entry.offset):""}</span></span></div>`)}
          </div>`:f}
    <div class="form-sheet su-form">
    <span class="lbl">${l.length?"Add another (optional)":`Add one to ${s?.config.name||"your alarm"} (optional)`}</span>
    <wk-entity-picker label="Entity" placeholder="Search a lamp, the AC, a switch" .source=${e.states} .filter=${us} .value=${o}
      @picked=${d=>a(d.detail.value)}></wk-entity-picker>
    ${o&&i?r`<span class="lbl">Do</span>${fs(e,i)}
          <span class="lbl">When</span>
          ${S([{value:"before",label:"Before"},{value:"at",label:"With the alarm"},{value:"after",label:"After"}],t.actWhen,d=>y(e,{actWhen:d}),"When")}
          ${t.actWhen==="at"?f:r`<div class="f row0 tight"><span class="pn">${t.actWhen==="before"?"Before the alarm":"After the alarm"}</span>
                ${D(t.actMinutes,"Minutes",1,ps,5,d=>y(e,{actMinutes:d}),"min")}</div>`}
          <div class="links su-add">
            <button class="btn" data-action="add-another" ?disabled=${t.busy} @click=${()=>{Bl(e)}}>
              ${g("plus")} Add to ${s?.config.name||"the alarm"}
            </button>
            <button class="lnk" data-action="clear-action" @click=${()=>{e.actDraft={index:null,config:vs()},y(e,{action:null})}}>Clear</button>
          </div>
          <div class="s">Add it to list it above and fill in another; Next also adds the one in the form.</div>`:f}
    <div class="s">Not now is fine: the Actions tab is always there.</div>
  </div>`;return de(e,"Actions","Actions run around the alarm: a lamp that fades on before it, the AC off with the alarm, the coffee maker after it. Each alarm sets when its actions run.",c)}async function Ql(e){let t=e.flow?.placeName?.trim();if(!t){e.toast("Name the new place first");return}let n=await e.call("wakeup/places/add",{name:t});!n||typeof n.place!="string"||(y(e,{placeName:null}),await e.setSettings({place:n.place},"place",n.place))}function ec(e){let t=e.flow,n=F(e);if(!n)return de(e,"Settings","",r`<div class="hint">Loading…</div>`,"Finish");let s=e.snapshot?.hub.places??[],i=e.val("place",n.defaults.place)??"",o=e.val("snooze_on",n.defaults.snooze_on),a=(c,d)=>{let h=t.placeName===null&&i===c;return r`<button class="rep ${h?"on":""}" role="radio" aria-checked=${h?"true":"false"} data-place-chip=${c||"none"}
      @click=${()=>{y(e,{placeName:null}),e.setSettings({place:c||null},"place",c||null)}}>${d}</button>`},l=r`<div class="card form">
      <div class="f">
        <span class="pn">Place</span>
        <div class="chips" role="radiogroup" aria-label="Place">
          ${a("","No place")} ${s.map(c=>a(c.id,c.name))}
          <button class="rep dash ${t.placeName!==null?"on":""}" data-action="new-place"
            @click=${()=>y(e,{placeName:t.placeName===null?"":null})}>${g("plus")} New place</button>
        </div>
        ${t.placeName!==null?r`<div class="namerow">
              <input class="in" aria-label="New place name" maxlength="40" placeholder="City C" .value=${t.placeName}
                @input=${c=>y(e,{placeName:c.target.value})} />
              <button class="btn" data-action="add-place" @click=${()=>{Ql(e)}}>Add</button>
            </div>`:f}
        <div class="s">A place for each city whose times differ; alarms on a trigger follow it.</div>
      </div>
      <div class="f">
        <div class="row0">
          <span class="pn">Asleep</span>
          <button class="lnk" data-action="setup-asleep" @click=${()=>zn(e,n,i&&s.some(c=>c.id===i)?i:null)}>Change</button>
        </div>
        <span class="s acc su-val" data-asleep-now>${It(e,n)}</span>
      </div>
      <div class="f row0">
        <span class="pn">Ring for</span>
        ${z(e.val("ring_duration",n.defaults.ring_duration),ks,c=>{e.setSettings({ring_duration:c},"ring_duration",c)},"Ring for")}
      </div>
      ${o?r`${rt(e,n,"snooze_minutes","Snooze length",1,30,"min")} ${rt(e,n,"snooze_limit","Snooze times",0,10,"")}`:f}
    </div>
    <div class="s su-note">
      Asleep: the sensors that say ${n.name} is asleep (a focus, a bed sensor). Alarms ring only while asleep unless an alarm says
      otherwise; no sensors counts as asleep. Run this setup again from Settings.
    </div>`;return de(e,"Settings",`Last, the settings that apply to all of ${_(n.name)} alarms.`,l,"Finish")}function ws(e){let t=e.flow;switch(t.page){case 2:return Gl(e);case 3:return t.sub==="changing"?Xl(e):ql(e);case 4:return Jl(e);case 5:return Zl(e);case 6:return ec(e);default:return Kl(e)}}var ks=[...Array.from({length:12},(e,t)=>String((t+1)*5)).map(e=>({value:e,label:`${e} min`})),{value:"indefinite",label:"Indefinite"}];function ct(e,t,n){return e.val(n,t.defaults[n])}function bs(e,t,n,s,i=""){let o=ct(e,t,n);return r`<div class="f row0">
    <span class="rl"><span class="pn">${s}</span>${i?r`<span class="s">${i}</span>`:f}</span>
    ${M(o,s,a=>{e.setSettings({[n]:a},n,a)})}
  </div>`}function rt(e,t,n,s,i,o,a){let l=ct(e,t,n);return r`<div class="f row0">
    <span class="pn">${s}</span>
    ${D(l,s,i,o,1,c=>{e.setSettings({[n]:c},n,c)},a)}
  </div>`}function tc(e){if(e.asleep===null)return"unknown";let t=e.asleep?"asleep":"not asleep";return e.asleep_assumed?`${t} (assumed: no sensor could be read)`:t}function ia(e,t){let n=e.snapshot?.hub.places??[],s=e.val("place",t.defaults.place)??"",i=s?ui(e,t,s):[],o=e.ui.removePerson===!0,a=e.appearance,l=`${bt.find(c=>c.accent===a.accent)?.label??a.accent.toUpperCase()} \xB7 ${a.mode[0].toUpperCase()}${a.mode.slice(1)}`;return r`<div class="setcols"><div class="setcol">
    ${R("Place")}
    <div class="card form">
      <div class="f">
        ${z(s,[{value:"",label:n.length?"No place: alarms use their own trigger":"No places yet"},...n.map(c=>({value:c.id,label:c.name}))],c=>{e.setSettings({place:c||null},"place",c||null)},"Place",!n.length)}
        <div class="s">Alarms on a trigger with a place follow this. An automation can set it too (the Place select of ${t.name}).</div>
        ${i.length?r`<div class="s warn">
              ${g("info")} In ${Z(e,s)}, ${T(i.map(c=>c.config.name||"Alarm"))}
              ${i.length===1?"is":"are"} off: no trigger with ${i.length===1?"its":"their"} name there. Add it in Triggers.
            </div>`:f}
      </div>
    </div>
    ${R("Defaults for alarms")}
    <div class="card form">
      <div class="f row0">
        <span class="pn">Ring for</span>
        ${z(ct(e,t,"ring_duration"),ks,c=>{e.setSettings({ring_duration:c},"ring_duration",c)},"Ring for")}
      </div>
      ${bs(e,t,"snooze_on","Snooze")}
      ${ct(e,t,"snooze_on")?r`${rt(e,t,"snooze_minutes","Snooze length",1,30,"min")}
          ${rt(e,t,"snooze_limit","Snooze times",0,10,"")}`:f}
      <div class="f">
        <div class="row0">
          <span class="pn">Notify again</span>
          ${z(ct(e,t,"notify_every")??"sound",Pt(),c=>{e.setSettings({notify_every:c},"notify_every",c)},"Notify again")}
        </div>
        <div class="s">
          How often a phone gets the next notification while an alarm rings. When the sound ends waits for its length (a sound on
          the devices only: the length set in Devices, Sounds); a sound with no known length repeats every 30 s.
        </div>
      </div>
      ${bs(e,t,"alarms_on",`All of ${_(t.name)} alarms`)}
    </div>
    <div class="card sub" data-card="asleep">
      <div class="row subh"><span class="rl"><span class="lbl m0">Asleep</span>
        <span class="s">Alarms ring only while ${t.name} is asleep, unless an alarm says otherwise.</span></span></div>
      ${Li(e,t)}
      <div class="row">${bs(e,t,"ring_when_unknown","Ring when asleep is unknown","When no asleep sensor can be read")}</div>
      <div class="row s" data-now>Right now: <b class="acc">&nbsp;${tc(t)}</b></div>
    </div>
    <div class="card sub" data-card="default-conditions">${Pi(e,t)}</div>
    <div class="hint">Each alarm can use these or its own.</div>
    <div class="actions">
      <button class="btn" data-action="test-ring" @click=${()=>{e.testRing()}}>${g("bell")} Test ring</button>
    </div>
    </div><div class="setcol">
    ${R("Setup and sharing")}
    <div class="card">
      <button
        class="row rowbtn"
        data-action="run-setup"
        @click=${async()=>{await e.call("wakeup/setup/set",{state:null})&&(e.flowClosed=!1,lt(e))}}
      >
        <span class="rl"><span class="pn">Run the setup again</span><span class="s">Add a person or an alarm step by step</span></span>
        ${g("chev")}
      </button>
      ${e.admin?nc(e):f}
    </div>
    <div class="card look-card">
      <button class="row rowbtn" data-action="look" @click=${()=>e.sheet="look"}>
        <span class="rl"><span class="pn">Look of the view</span></span>
        <span class="s acc">${l}</span>${g("chev")}
      </button>
    </div>
    ${e.admin?r`<div class="actions">
          ${o?r`<button
                  class="btn danger-btn"
                  data-action="confirm-remove-person"
                  @click=${async()=>{await e.call("wakeup/person/remove",{person:t.id})&&(e.chosen=null,e.setUi("removePerson",!1),e.toast(`Removed ${t.name}`))}}
                >
                  Remove ${t.name} and their alarms
                </button>
                <button class="btn ghost" data-action="keep-person" @click=${()=>e.setUi("removePerson",!1)}>Keep</button>`:r`<button class="btn danger-btn" data-action="remove-person" @click=${()=>e.setUi("removePerson",!0)}>
                ${g("trash")} Remove from Wake-up
              </button>`}
        </div>`:f}
  </div></div>`}function nc(e){let t=e.snapshot?.hub.see_everyone??[],n=e.users,s=a=>n?.find(l=>l.id===a)?.name??"Unknown user",i=a=>{e.call("wakeup/hub/update",{changes:{see_everyone:a}})},o=(n??[]).filter(a=>!t.includes(a.id)).map(a=>({value:a.id,name:a.name,detail:"Home Assistant user"}));return r`<div class="f su-see">
    <span class="pn">These users see everyone</span>
    <span class="s">For shared screens such as a bedside tablet: they see every person and can stop or snooze any alarm; they still change
      only their own.</span>
    ${t.length?r`<div class="chips" role="list" aria-label="Users who see everyone">
          ${t.map(a=>r`<span class="rep on" role="listitem">${s(a)}
              <button class="x" aria-label="Remove ${s(a)}" @click=${()=>i(t.filter(l=>l!==a))}>${g("close")}</button></span>`)}
        </div>`:f}
    ${n?o.length?r`<wk-entity-picker label="Add a user" placeholder="Search users" .items=${o} .value=${""}
            @picked=${a=>i([...t,a.detail.value])}></wk-entity-picker>`:r`<span class="s">Every user is in the list.</span>`:r`<span class="s">Loading the users…</span>`}
  </div>`}function oa(e){let t=e.snapshot;if(!t)return r``;let n=e.admin,s=e.ui.scope??(t.appearance.me||!n?"me":"home"),i=e.pending.appearance??(s==="me"?t.appearance.me??t.appearance.home:t.appearance.home),o=(c,d)=>{let h={accent:c,mode:d};(s==="me"||!t.appearance.me)&&(e.pending={...e.pending,appearance:h}),e.call("wakeup/appearance/set",{scope:s,accent:c,mode:d})},a=He.test(i.accent)&&!bt.some(c=>c.accent===i.accent),l=He.test(i.accent)?i.accent:Fs;return r`<div class="card flat form">
      <div class="f">
        <span class="lbl">Colour</span>
        <div class="sws" role="radiogroup" aria-label="Colour">
          ${bt.map(c=>r`<button
                class="sw ${c.accent===i.accent?"on":""}"
                role="radio"
                aria-checked=${c.accent===i.accent?"true":"false"}
                @click=${()=>o(c.accent,i.mode)}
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
            @change=${c=>{let d=c.target.value.trim(),h=d.startsWith("#")?d:`#${d}`;He.test(h)?o(h.toLowerCase(),i.mode):e.toast("Use a colour like #03A9F4")}}
          />
          <input
            type="color"
            class="colorpick"
            .value=${l}
            aria-label="Pick a custom colour"
            @change=${c=>o(c.target.value,i.mode)}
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
        ${S([{value:"auto",label:"Auto"},{value:"light",label:"Light"},{value:"dark",label:"Dark"}],i.mode,c=>o(i.accent,c),"Mode")}
        <div class="s">Auto follows the device, like Home Assistant: light by day, dark when the device is dark.</div>
      </div>
    </div>
    ${R("Preview")}
    <div class="card">
      <div class="row al">
        <span class="rl"><span class="t num sm">06:00</span><span class="s">Work · Sun to Thu</span></span>
        ${M(!0,"Preview switch",()=>{})}
      </div>
    </div>`}function aa(e){let t=e.person,n=(e.targets?.people??[]).filter(i=>!i.added),s=e.ui.addPerson===!0;return r`
    <div class="plist" role="listbox" aria-label="People">
      ${e.people.map(i=>{let o=i.id===t?.id,a=i.next?`Next: ${i.next.name} ${A(i.next.time,e.zone)}`:"Next: No alarm set";return r`<button
          class="prow2 ${o?"sel":""}"
          role="option"
          aria-selected=${o?"true":"false"}
          @click=${()=>e.pick(i.id)}
        >
          ${ie(i.name,i.picture,!0)}
          <span class="rl"><span class="pn">${i.name}</span><span class="s">${a}</span></span>
          ${o?r`<span class="dot" aria-hidden="true"></span>`:f}
        </button>`})}
    </div>
    ${s?f:r`<div class="hint pick-help">Opened from a ringing device or the bedside screen, the view shows the person whose alarm rings.</div>`}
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
                        @click=${async()=>{let o=await e.call("wakeup/person/add",{entity:i.entity});o&&typeof o.person=="string"&&(e.targets=null,e.pick(o.person))}}
                      >
                        ${i.name}
                      </button>`)}
                </div>`:r`<div class="hint">Every person of Home Assistant has alarms already.</div>`:f}`:f}
  `}function ra(e){let t=e.person;if(!t)return r``;let n=[...t.trash].reverse();return r`<div class="card flat">
      ${n.map(s=>{let i=s.config,o=i.when,a=o?.kind==="trigger"?Ge(o.offset,C(e,o.trigger)?.name??"a trigger"):s.time,l=xt({repeat:s.repeat,days:At(i.days??[])},e.now,e.zone);return r`<div class="row">
            <span class="rl">
              <span class="t num sm ${o?.kind==="trigger"?"ev":""}">${a}</span>
              <span class="s">${i.name||"Alarm"} · ${l}</span>
            </span>
            <button
              class="btn ghost"
              @click=${async()=>{await e.call("wakeup/alarm/restore",{person:t.id,alarm:i.id})&&(e.sheet=t.trash.length>1?"restore":null,e.toast(`Restored ${i.name||a}`))}}
            >
              ${g("restore")} Restore
            </button>
          </div>`})}
    </div>
    ${n.length?f:r`<div class="hint">No deleted alarms.</div>`}`}var be=[{tab:"alarms",label:"Alarms"},{tab:"devices",label:"Devices"},{tab:"triggers",label:"Triggers"},{tab:"actions",label:"Actions"},{tab:"settings",label:"Settings"}],sc=8e3,ic=5e3,oc=3e4,ac=600,rc=560,lc=380,cc=720,dc=1024,ee=class extends j{constructor(){super(...arguments);this.narrow=!1;this.isPanel=!1;this.config=null;this.snapshot=null;this.error=null;this.tab="alarms";this.chosen=null;this.sheet=null;this.draft=null;this.snack=null;this.layout="phone";this.cols=!1;this.desk=!1;this.now=Date.now();this.pending={};this.targets=null;this.sounds=null;this.ui={};this.condDraft=null;this.trigDraft=null;this.actDraft=null;this.placeDraft=null;this.notifyDraft=null;this.entDraft=null;this.setDraft=null;this.asleepDraft=null;this.flow=null;this.flowClosed=!1;this.users=null;this.onReady=()=>{this.unsubscribe||this.subscribe()};this.onWindowResize=()=>this.measure();this.onVisibility=()=>this.schedule();this.onLocation=()=>this.requestUpdate();this.audio=null;this.states=()=>this.hass}connectedCallback(){super.connectedCallback(),this.resize=new ResizeObserver(()=>this.measure()),this.resize.observe(this),window.addEventListener("resize",this.onWindowResize),window.addEventListener("location-changed",this.onLocation),window.addEventListener("popstate",this.onLocation),document.addEventListener("visibilitychange",this.onVisibility),this.subscribe(),this.schedule()}tabFromUrl(){let n=new URLSearchParams(window.location.search).get("tab");n&&(n==="sounds"||be.some(s=>s.tab===n))&&this.openTab(n)}disconnectedCallback(){super.disconnectedCallback(),this.resize?.disconnect(),window.removeEventListener("resize",this.onWindowResize),window.removeEventListener("location-changed",this.onLocation),window.removeEventListener("popstate",this.onLocation),document.removeEventListener("visibilitychange",this.onVisibility),window.clearTimeout(this.timer),window.clearTimeout(this.snackTimer),this.unsubscribeAll(),this.stopAudio()}willUpdate(n){n.has("hass")&&this.hass&&this.hass.connection!==this.connection&&this.subscribe(),this.applyLook()}measure(){let n=this.getBoundingClientRect().width||window.innerWidth,s=window.innerHeight,i=n<ac?"phone":s<rc?"bedside":"wide";i!==this.layout&&(this.layout=i),this.setAttribute("layout",i);let o=n>=cc,a=n>=dc;o!==this.cols&&(this.cols=o),a!==this.desk&&(this.desk=a),this.toggleAttribute("cols",o),this.placeSheet(),this.toggleAttribute("tight",n<lc)}schedule(){if(window.clearTimeout(this.timer),!this.isConnected||document.visibilityState==="hidden")return;this.now=Date.now();let s=this.people.some(i=>Ct(i.alarms,this.now))?1e3-this.now%1e3+20:6e4-this.now%6e4+50;this.timer=window.setTimeout(()=>this.schedule(),Math.min(oc,s))}subscribe(){if(!this.hass||!this.isConnected)return;let n=this.hass.connection;if(n===this.connection&&this.unsubscribe)return;this.unsubscribeAll(),this.connection=n,n.addEventListener("ready",this.onReady);let s=n.subscribeMessage(i=>this.onSnapshot(i),{type:"wakeup/subscribe"},{resubscribe:!0});this.unsubscribe=s,s.catch(i=>{this.unsubscribe===s&&(this.unsubscribe=void 0),this.error=`Wake-up is not available: ${ve(i)}`})}unsubscribeAll(){let n=this.unsubscribe;this.unsubscribe=void 0,this.connection?.removeEventListener("ready",this.onReady),this.connection=void 0,n?.then(s=>s()).catch(()=>{})}onSnapshot(n){if(n.failed){this.snapshot=null,this.sheet=null,this.flow=null,this.error=`Wake-up failed to load: ${n.failed}. Settings, Devices & services, Wake-up shows more.`;return}if(this.error=null,!n.loaded&&this.snapshot)return;let s=!this.snapshot,i=this.people.some(o=>Ct(o.alarms,this.now));this.snapshot=n,this.pending={},i!==this.people.some(o=>Ct(o.alarms,this.now))&&this.schedule(),s&&this.tabFromUrl(),!this.flow&&!this.flowClosed&&ea(this)&&lt(this)}async call(n,s){if(!this.hass)return null;try{return await this.hass.callWS({type:n,...s})??{}}catch(i){return this.pending={},this.toast(ve(i)),null}}async setSettings(n,s,i){let o=this.person;o&&(s&&(this.pending={...this.pending,[s]:i}),await this.call("wakeup/person/update",{person:o.id,changes:n}))}val(n,s){return n in this.pending?this.pending[n]:s}setUi(n,s){this.ui={...this.ui,[n]:s}}async loadTargets(n=!1){if(!this.snapshot)return null;if(this.targets&&!n)return this.targets;let s=await this.call("wakeup/targets",{});return s&&(this.targets=s),this.targets}async loadUsers(){if(!(!this.admin||!this.hass))try{let n=await this.hass.callWS({type:"config/auth/list"});this.users=n.filter(s=>!s.system_generated&&s.is_active).map(s=>({id:s.id,name:s.name||s.id}))}catch(n){this.toast(`Cannot read the users: ${ve(n)}`)}}async loadSounds(){let n=await this.call("wakeup/sounds/list",{});n&&(this.sounds=n)}toast(n,s,i=ic){window.clearTimeout(this.snackTimer),this.snack={text:n,action:s},this.snackTimer=window.setTimeout(()=>this.snack=null,i)}undo(n,s){this.toast(n,{label:"Undo",run:s},sc)}play(n,s){if(this.ui.playing===n){this.stopAudio();return}this.stopAudio();let i=new Audio(s);i.addEventListener("ended",()=>this.stopAudio()),i.play().catch(o=>{this.stopAudio(),this.toast(`Cannot play ${n}: ${ve(o)}`)}),this.audio=i,this.setUi("playing",n)}stopAudio(){this.audio&&(this.audio.pause(),this.audio=null),this.ui.playing&&this.setUi("playing",null)}get people(){return this.snapshot?.people??[]}get person(){let n=this.people;if(!n.length)return;let s=new URLSearchParams(window.location.search).get("person");for(let i of[this.chosen,s,this.config?.person??null,this.snapshot?.me.person??null]){let o=i?n.find(a=>a.id===i):void 0;if(o)return o}return n[0]}get ringing(){let n=o=>!!o&&o.state!=="idle"&&!!o.ring;if(!this.isPanel&&!this.config?.person)return this.people.find(o=>n(o)&&o.state==="ringing")??this.people.find(o=>n(o));let i=this.person;return n(i)?i:void 0}get zone(){return this.snapshot?.hub.time_zone??Intl.DateTimeFormat().resolvedOptions().timeZone}get admin(){return!!this.snapshot?.admin}mayChange(n=this.person){return!!n&&(this.admin||this.snapshot?.me.person===n.id)}get appearance(){let n=this.snapshot?.appearance;return n?.me??n?.home??{accent:"theme",mode:"auto"}}applyLook(){let n=this.pending.appearance??this.appearance,s=n.mode==="auto"?!!this.hass?.themes?.darkMode:n.mode==="dark";this.setAttribute("scheme",s?"dark":"light"),this.toggleAttribute("fixed",n.mode!=="auto");let i=Hs(n);for(let o of["--wk-chosen-accent","--wk-chosen-accent-text","--wk-chosen-snooze-text"])this.style.removeProperty(o);for(let o of i.split(";")){let[a,...l]=o.split(":");a.trim()&&l.length&&this.style.setProperty(a.trim(),l.join(":").trim())}}pick(n){this.chosen=n,this.closeSheet(),this.draft=null,this.ui={}}openTab(n){let s=n==="sounds";this.tab=s?"devices":n,this.ui={},this.tab==="settings"&&this.loadUsers(),this.tab==="devices"&&(this.loadSounds(),this.admin&&this.loadTargets()),s&&this.updateComplete.then(()=>this.renderRoot.querySelector("#wk-sounds")?.scrollIntoView({block:"start"}))}openEditor(n){let s=this.person;if(!s)return;let i=xo(this,s,n);i&&(this.draft=i),this.admin&&this.loadTargets()}closeSheet(){let n=this.sheet==="condition"?this.condDraft?.where:void 0;if(n==="entry"&&this.entDraft){this.condDraft=null,this.sheet="alarm-action";return}if(n==="set"&&this.setDraft){this.condDraft=null,this.sheet="set",Mt(this);return}if(n==="asleep"&&this.asleepDraft){this.condDraft=null,this.sheet="asleep",Lt(this);return}this.sheet=null,this.entDraft=null,this.setDraft=null,this.asleepDraft=null,this.condDraft=null,this.trigDraft=null,this.actDraft=null,this.placeDraft=null,this.notifyDraft=null,this.ui={...this.ui,addKind:null}}async testRing(n){let s=this.person;if(!s)return;let i={person:s.id};n&&(i.device=n),await this.call("wakeup/ring/test",i)&&this.toast("Test ring sent")}render(){Ys(!this.cols);let n=this.snapshot,s=this.config?.mode==="ringing";if(!n)return s&&!this.error?f:r`<div class="app"><div class="empty">${this.error??"Loading Wake-up\u2026"}</div></div>`;let i=this.ringing;if(i)return r`${Bt(this,i)}${this.renderSnack()}`;if(s)return f;if(this.flow){let l=this.layout!=="phone"&&this.flow.page!==2?r`<div class="su-wrap">${ws(this)}</div>`:ws(this);return r`${l}${this.renderSheet()}${this.renderSnack()}`}let o=this.person;return o?this.draft?r`${To(this,o,this.draft)}${this.renderSheet()}${this.renderSnack()}`:this.layout==="bedside"?r`${vi(this,o)}${this.renderSheet()}${this.renderSnack()}`:r`<div class="app">
        ${this.renderAppBar()} ${this.renderTabs()}
        <main class="content" role="tabpanel" aria-label=${be.find(a=>a.tab===this.tab)?.label??""}>
          ${this.renderTab(o)}
        </main>
      </div>
      ${this.renderSheet()} ${this.renderSnack()}`:r`<div class="app">
          ${this.renderAppBar()}
          <div class="empty">
            ${this.admin?"No person has alarms yet.":"You have no alarms yet."}
            <button class="btn" data-action="run-setup" @click=${()=>lt(this)}>
              ${g("alarm")} ${this.admin?"Set up Wake-up":"Set up my alarms"}
            </button>
            ${this.admin?r`<button class="btn ghost" @click=${()=>this.openPicker()}>${g("plus")} Add a person</button>`:f}
          </div>
        </div>
        ${this.renderSheet()} ${this.renderSnack()}`}renderTab(n){switch(this.tab){case"triggers":return Io(this,n);case"actions":return Xo(this,n);case"devices":return wo(this,n);case"settings":return ia(this,n);default:return Wt(this,n)}}openPicker(){this.sheet="picker",this.admin&&this.loadTargets(!0)}renderAppBar(){let n=this.person;return r`<header class="appbar">
      ${this.isPanel&&this.narrow?r`<ha-menu-button .hass=${this.hass} .narrow=${this.narrow}></ha-menu-button>`:f}
      <h1 class="appttl">Wake-up</h1>
      ${n||this.admin?r`<button
            class="chip-sel"
            data-action="picker"
            aria-haspopup="dialog"
            aria-label="Whose alarms: ${n?.name??"nobody"}"
            @click=${()=>this.openPicker()}
          >
            ${n?ie(n.name,n.picture):f}
            <span>${n?.name??"People"}</span>${g("down")}
          </button>`:f}
    </header>`}renderTabs(){return r`<nav class="tabs" role="tablist" aria-label="Wake-up" @keydown=${s=>{let i=be.findIndex(a=>a.tab===this.tab),o=s.key==="ArrowRight"?1:s.key==="ArrowLeft"?-1:0;o&&(s.preventDefault(),this.openTab(be[(i+o+be.length)%be.length].tab),this.updateComplete.then(()=>this.renderRoot.querySelector(".tab[aria-selected='true']")?.focus({preventScroll:!0})))}}>
      ${be.map(s=>r`<button
            role="tab"
            class="tab ${s.tab===this.tab?"act":""}"
            data-tab=${s.tab}
            aria-selected=${s.tab===this.tab?"true":"false"}
            tabindex=${s.tab===this.tab?0:-1}
            @click=${()=>this.openTab(s.tab)}
          >
            ${s.label}
          </button>`)}
    </nav>`}renderSheet(){let n=this.sheet;if(!n)return f;let s=()=>this.closeSheet(),i={picker:()=>({title:"Whose alarms?",body:aa(this)}),restore:()=>({title:"Restore an alarm",body:ra(this)}),"add-device":()=>({title:"Add a device",body:ko(this)}),condition:()=>({title:this.condDraft?.index===null?"Add condition":"Change condition",body:Si(this),form:!0}),trigger:()=>({title:this.trigDraft?.index===null?"Add trigger":"Change trigger",body:Ho(this),form:!0}),action:()=>({title:this.actDraft?.index===null?"Add action":"Change action",body:Zo(this),form:!0}),"pick-action":()=>({title:"Add an action to this alarm",body:Qo(this)}),"alarm-action":()=>({title:"An action in this alarm",body:eo(this),form:!0}),"copy-actions":()=>({title:"Copy actions from another alarm",body:to(this)}),set:()=>({title:"Condition set",body:Di(this),form:!0}),"sounds-help":()=>({title:"About sounds",body:fo(this)}),place:()=>({title:"Place",body:Lo(this),form:!0}),look:()=>({title:"Look of the view",body:oa(this)}),notify:()=>({title:"Notification",body:bo(this),form:!0}),asleep:()=>({title:"Asleep",body:Ui(this),form:!0})},{title:o,body:a,form:l}=i[n]();return r`<div class="scrim" @click=${s}></div>
      <div
        class="sheet ${l?"formsheet":""}"
        tabindex="-1"
        role="dialog"
        aria-modal="true"
        aria-label=${o}
        @keydown=${c=>c.key==="Escape"&&s()}
      >
        <div class="grab"></div>
        ${l?a:r`<div class="sh-head">
                <h2 class="sh-t">${o}</h2>
                <button class="ib" aria-label="Close" @click=${s}>${g("close")}</button>
              </div>
              ${a}`}
      </div>`}renderSnack(){let n=this.snack;return n?r`<div class="snack" role="status" aria-live="polite">
      <span>${n.text}</span>
      ${n.action?r`<button
            class="lnk"
            @click=${()=>{let s=n.action;this.snack=null,s?.run()}}
          >
            ${n.action.label}
          </button>`:f}
    </div>`:f}updated(n){n.has("sheet")&&this.sheet&&(this.placeSheet(),this.renderRoot.querySelector(".sheet")?.focus({preventScroll:!0}))}placeSheet(){if(!this.renderRoot)return;let n=this.renderRoot.querySelector(".scrim"),s=this.getBoundingClientRect(),i=n?.getBoundingClientRect()??{left:0,width:window.innerWidth};if(!s.width||!i.width)return;let o=Math.max(0,s.left-i.left),a=Math.min(s.width,i.width-o);this.style.setProperty("--wk-view-l",`${Math.round(o)}px`),this.style.setProperty("--wk-view-w",`${Math.round(a)}px`)}setConfig(n){if(!n||typeof n!="object")throw new Error("Invalid configuration");if(n.mode&&n.mode!=="full"&&n.mode!=="ringing")throw new Error('mode must be "full" or "ringing"');this.config={...n}}getCardSize(){return this.config?.mode==="ringing"?1:10}getGridOptions(){return{columns:"full",rows:"auto",min_columns:6}}static getStubConfig(){return{type:"custom:wakeup-card"}}};ee.styles=[kt,gt],ee.properties={hass:{attribute:!1,hasChanged:(n,s)=>!s||n?.connection!==s.connection||n?.themes?.darkMode!==s.themes?.darkMode||n?.user?.id!==s.user?.id||n?.localize!==s.localize},narrow:{type:Boolean},panel:{attribute:!1},snapshot:{state:!0},error:{state:!0},tab:{state:!0},chosen:{state:!0},sheet:{state:!0},draft:{state:!0},snack:{state:!0},layout:{state:!0},cols:{state:!0},desk:{state:!0},now:{state:!0},pending:{state:!0},targets:{state:!0},sounds:{state:!0},ui:{state:!0},condDraft:{state:!0},trigDraft:{state:!0},actDraft:{state:!0},placeDraft:{state:!0},notifyDraft:{state:!0},entDraft:{state:!0},setDraft:{state:!0},asleepDraft:{state:!0},config:{state:!0},flow:{state:!0},users:{state:!0}};function ve(e){if(e&&typeof e=="object"){let t=e;if(typeof t.message=="string"&&t.message)return t.message;if(typeof t.code=="string")return t.code}return String(e)}var Y={next:"wakeup-next-card",alarms:"wakeup-alarms-card",ringing:"wakeup-ringing-card"},dt=class extends ee{setConfig(t){if(!t||typeof t!="object")throw new Error("Invalid configuration");if(t.person!==void 0&&typeof t.person!="string")throw new Error("person must be a text");this.config={type:t.type,...t.person?{person:t.person}:{}}}openEditor(t){let n=this.person;if(!n||!this.snapshot?.hub.panel)return;let s=new URLSearchParams({person:n.id,...t?{editor:t}:{}});window.history.pushState(null,"",`/wakeup?${s.toString()}`),window.dispatchEvent(new CustomEvent("location-changed",{detail:{replace:!1}}))}notReady(){return this.snapshot?this.person?null:r`<div class="card pad s sc-line">No person has alarms yet. Open Wake-up to set one up.</div>`:r`<div class="card pad s sc-line">${this.error??"Loading Wake-up\u2026"}</div>`}render(){let t=this.notReady();return t||r`${this.renderCard(this.person)}${this.renderSnack()}`}getGridOptions(){return{columns:12,rows:"auto",min_columns:4}}static getConfigElement(){return document.createElement("wakeup-card-editor")}},Xt=class extends dt{constructor(){super(...arguments);this.kind="next"}renderCard(n){return r`<div class="sc sc-next">${xn(this,n,`Next alarm \xB7 ${n.name}`)}</div>`}getCardSize(){return 3}static getStubConfig(){return{type:`custom:${Y.next}`}}},Jt=class extends dt{constructor(){super(...arguments);this.kind="alarms"}renderCard(n){let s=this.val("alarms_on",n.defaults.alarms_on);return r`<div class="card sc sc-alarms">
      <div class="sc-head">${_(n.name)} alarms</div>
      ${s?f:r`<div class="hint warnbox sc-warn">All of ${n.name}'s alarms are switched off (Settings).</div>`}
      ${n.alarms.length?n.alarms.map(i=>Dt(this,n,i,!0)):r`<div class="row s">No alarms yet.</div>`}
    </div>`}getCardSize(){return 1+(this.person?.alarms.length??2)}static getStubConfig(){return{type:`custom:${Y.alarms}`}}},Zt=class extends dt{constructor(){super(...arguments);this.kind="ringing"}renderCard(n){if(n.state!=="idle"&&n.ring)return r`<div class="sc sc-ring">${Bt(this,n,!0)}</div>`;let s=n.next;return r`<div class="card pad s sc-line sc-idle">
      No alarm ringing${s?` \xB7 Next: ${s.name} ${A(s.time,this.zone)}, ${Ve(s.time,this.now)}`:""}
    </div>`}getCardSize(){let n=this.person;return n&&n.state!=="idle"&&n.ring?6:1}static getStubConfig(){return{type:`custom:${Y.ringing}`}}},Yt="auto",Re=class extends j{constructor(){super(...arguments);this.config={type:""};this.people=null}setConfig(n){this.config={...n}}disconnectedCallback(){super.disconnectedCallback(),this.stop()}willUpdate(n){if(n.has("hass")&&this.hass&&!this.unsubscribe&&this.people===null){let s=this.hass.connection.subscribeMessage(i=>{!i.loaded&&!i.people.length||(this.people=i.people.map(o=>({value:o.id,label:o.name})),this.stop())},{type:"wakeup/subscribe"});this.unsubscribe=s,s.catch(()=>{this.unsubscribe=void 0,this.people=[]})}}stop(){let n=this.unsubscribe;this.unsubscribe=void 0,n?.then(s=>s()).catch(()=>{})}get full(){return this.config.type==="custom:wakeup-card"}personChoices(){let n=this.people??[],s=this.config.person,i=!s||n.some(o=>o.value===s);return[{value:Yt,label:"The signed-in user's person"},...n,...i?[]:[{value:s,label:`Unknown person (${s})`}]]}modeChoices(){return[{value:"full",label:"The whole view"},{value:"ringing",label:"Only while someone rings"}]}change(n){let s={...this.config};n.person!==void 0&&(n.person&&n.person!==Yt?s.person=n.person:delete s.person),n.mode!==void 0&&(n.mode==="ringing"?s.mode="ringing":delete s.mode),this.config=s,this.dispatchEvent(new CustomEvent("config-changed",{detail:{config:s},bubbles:!0,composed:!0}))}render(){let n={person:this.config.person??Yt,mode:this.config.mode??"full"},s={person:"Person",mode:"Show"},i={person:"Whose alarms the card shows. The signed-in user's person suits a shared dashboard."};if(customElements.get("ha-form")){let a=c=>({select:{mode:"dropdown",options:c}}),l=[{name:"person",selector:a(this.personChoices())},...this.full?[{name:"mode",selector:a(this.modeChoices())}]:[]];return r`<ha-form
        .hass=${this.hass}
        .data=${n}
        .schema=${l}
        .computeLabel=${c=>s[c.name]??c.name}
        .computeHelper=${c=>i[c.name]??""}
        @value-changed=${c=>{let d=c.detail.value;this.change({person:d.person??Yt,...this.full?{mode:d.mode??"full"}:{}})}}
      ></ha-form>`}let o=(a,l)=>r`<label
      >${s[a]}
      <select
        name=${a}
        .value=${n[a]}
        @change=${c=>this.change({[a]:c.target.value})}
      >
        ${l.map(c=>r`<option value=${c.value} ?selected=${c.value===n[a]}>${c.label}</option>`)}
      </select>
      ${i[a]?r`<span>${i[a]}</span>`:f}
    </label>`;return r`<div class="ed">
      ${o("person",this.personChoices())} ${this.full?o("mode",this.modeChoices()):f}
    </div>`}};Re.styles=[kt,gt,X`
      :host {
        display: block;
      }
      .ed {
        display: grid;
        grid-template-columns: minmax(0, 1fr);
        gap: var(--wk-s3);
      }
      .ed label {
        display: grid;
        gap: var(--wk-s1);
        font-size: var(--wk-fs-2);
        color: var(--wk-text-2);
      }
      .ed select {
        width: 100%;
        min-width: 0;
        min-height: var(--wk-touch);
        padding: 0 var(--wk-s3);
        border-radius: var(--wk-radius-s);
        border: var(--wk-line) solid var(--wk-divider);
        background: var(--wk-surface);
        color: var(--wk-text);
        font: inherit;
        font-size: var(--wk-fs-body);
      }
    `],Re.properties={hass:{attribute:!1},config:{state:!0},people:{state:!0}};var $s=class extends ee{static getConfigElement(){return document.createElement("wakeup-card-editor")}},ys=class extends ee{constructor(){super(...arguments);this.isPanel=!0}connectedCallback(){this.setAttribute("panel",""),super.connectedCallback()}};customElements.get("wakeup-card")||customElements.define("wakeup-card",$s);customElements.get("wakeup-panel")||customElements.define("wakeup-panel",ys);var uc=[[Y.next,Xt],[Y.alarms,Jt],[Y.ringing,Zt],["wakeup-card-editor",Re]];for(let[e,t]of uc)customElements.get(e)||customElements.define(e,t);var fc="https://github.com/The-HBA/ha-wakeup",hc=[{type:"wakeup-card",name:"Wake-up",description:"Wake-up alarms: clock and prayer alarms, devices, sounds and wake lights per person.",preview:!1},{type:Y.next,name:"Wake-up: Next alarm",description:"A person's next alarm, how long until it, and Skip next.",preview:!0},{type:Y.alarms,name:"Wake-up: Alarms",description:"A person's alarms, each with its switch.",preview:!0},{type:Y.ringing,name:"Wake-up: Ringing",description:"Big Snooze and Stop while the person's alarm rings.",preview:!0}];window.customCards=window.customCards??[];for(let e of hc)window.customCards.some(t=>t.type===e.type)||window.customCards.push({...e,documentationURL:fc});export{$s as WakeupCard,ys as WakeupPanel};
