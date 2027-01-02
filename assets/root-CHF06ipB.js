const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/MoshTunerPanel-BTy8dt6h.js","assets/jsx-runtime-CzXcu4DH.js","assets/mosh-params-C3mIF-BP.js","assets/MoshTunerPanel-BaOjIOLE.css"])))=>i.map(i=>d[i]);
import{A as e,C as t,M as n,O as r,P as i,a,c as o,d as s,f as c,i as l,j as u,k as d,o as f,t as p}from"./jsx-runtime-CzXcu4DH.js";import{t as m}from"./error-page.module-DIrPzVXl.js";import{i as h,n as g}from"./site-C9Ei4UMM.js";import{t as _}from"./mosh-params-C3mIF-BP.js";var v=`/assets/global-fonts-Dk-YxAum.css`,y=`/assets/global-D6XzmSRf.css`,b=`/assets/limbo-BVaXv32W.css`,x=i(n(),1),S={root:`_root_12tvo_9`,skip:`_skip_12tvo_36`,wordmark:`_wordmark_12tvo_75`,link:`_link_12tvo_76`,nav:`_nav_12tvo_124`,linkCurrent:`_linkCurrent_12tvo_137`},C=p();function w(){let e=h(),t=g(),{pathname:n}=r(),i=e=>n===e||n.startsWith(`${e}/`);return(0,C.jsxs)(`header`,{className:S.root,children:[(0,C.jsx)(`a`,{className:S.skip,href:`#content`,children:e(`common.chrome.skip`)}),(0,C.jsx)(l,{to:`/`,prefetch:`intent`,className:S.wordmark,children:t.wordmark}),(0,C.jsxs)(`nav`,{className:S.nav,"aria-label":e(`common.chrome.navLabel`),children:[(0,C.jsx)(l,{to:`/articles`,prefetch:`intent`,className:i(`/articles`)?`${S.link} ${S.linkCurrent}`:S.link,"aria-current":i(`/articles`)?`page`:void 0,children:e(`common.chrome.articles`)}),(0,C.jsx)(l,{to:`/atlas`,prefetch:`intent`,className:i(`/atlas`)?`${S.link} ${S.linkCurrent}`:S.link,"aria-current":i(`/atlas`)?`page`:void 0,children:e(`common.chrome.atlas`)}),(0,C.jsx)(l,{to:`/contact`,prefetch:`intent`,className:i(`/contact`)?`${S.link} ${S.linkCurrent}`:S.link,"aria-current":i(`/contact`)?`page`:void 0,children:e(`common.chrome.contact`)}),t.kofiUrl?(0,C.jsx)(`a`,{className:S.link,href:t.kofiUrl,rel:`me noopener`,children:e(`common.chrome.kofi`)}):null,t.instagramUrl?(0,C.jsx)(`a`,{className:S.link,href:t.instagramUrl,rel:`me noopener`,children:e(`common.chrome.instagram`)}):null]})]})}var T={root:`_root_18r6s_28`,copyright:`_copyright_18r6s_42`,eof:`_eof_18r6s_47`,link:`_link_18r6s_59`,toggle:`_toggle_18r6s_60`,toggleObject:`_toggleObject_18r6s_113`},E=`limbo-field`,D=`limbo:field`,O=null,k=!1;function A(){if(O===null)try{O=window.localStorage.getItem(E)===`paused`}catch{O=!1}return O}function j(e){O=e;try{e?window.localStorage.setItem(E,`paused`):window.localStorage.removeItem(E)}catch{}window.dispatchEvent(new Event(D))}function M(){return k}function N(e){k!==e&&(k=e,window.dispatchEvent(new Event(D)))}function P(e){return window.addEventListener(D,e),()=>window.removeEventListener(D,e)}function F(){let e=h(),[t,n]=x.useState(!1),[r,i]=x.useState(!1);return x.useEffect(()=>{let e=()=>{n(A()),i(M())};return e(),P(e)},[]),(0,C.jsxs)(`footer`,{className:T.root,"aria-label":e(`footer.ariaLabel`),children:[(0,C.jsx)(`span`,{className:T.copyright,children:e(`footer.copyright`)}),(0,C.jsx)(`a`,{href:`/skeletons/`,className:T.link,children:e(`footer.skeletons`)}),r?null:(0,C.jsxs)(`button`,{type:`button`,className:T.toggle,"aria-pressed":t,onClick:()=>j(!t),children:[e(t?`footer.field.resume`:`footer.field.pause`),(0,C.jsxs)(`span`,{className:T.toggleObject,children:[` `,e(`footer.field.object`)]})]}),(0,C.jsx)(`span`,{className:T.eof,children:e(`footer.eof`)})]})}var I={canvas:`_canvas_1llb2_15`},L=.5,ee=.25,R=16,te=`[data-limbo-exempt]`,ne=10,z=.9,re=.86,ie=3,B=/swiftshader|llvmpipe|softpipe|lavapipe|software|mesa offscreen|microsoft basic render|vmware|virtualbox|subzero/i;function ae(e){let t=e.getExtension(`WEBGL_debug_renderer_info`),n=String(t?e.getParameter(t.UNMASKED_RENDERER_WEBGL)??``:e.getParameter(e.RENDERER)??``);return B.test(n)}function oe(){let e=Math.min(.98,Math.max(.1,_.decay)),t=Math.ceil(Math.log(1/255)/Math.log(e));return Math.min(90,Math.max(24,t))}var se=`
attribute vec2 aPos;
void main() {
  gl_Position = vec4(aPos, 0.0, 1.0);
}
`,ce=`
precision highp float;

uniform sampler2D uPrev;
uniform vec2 uRes;
uniform float uTime;
uniform float uBlock;
uniform float uMotion;
uniform float uDecay;
uniform float uNoiseEat;
uniform float uDrift;
uniform float uInput;
uniform float uEmission;
uniform float uSplit;
uniform float uGrain;
uniform float uMaxLuma;
uniform vec2 uVel;
uniform float uIFrame;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

/* Two offset sine lattices differentiated against each other: the field curls
   and folds rather than streaming in parallel lines. */
vec2 flow(vec2 p, float t) {
  float s = 3.1;
  float a = sin(p.x * s + t * 0.7) + cos(p.y * s * 1.3 - t * 0.5);
  float b = cos(p.x * s * 1.1 - t * 0.4) + sin(p.y * s * 0.9 + t * 0.6);
  return vec2(b, -a);
}

void main() {
  vec2 uv = gl_FragCoord.xy / uRes;

  /* The macroblock this pixel belongs to. Motion is decided once per block and
     applied to every pixel in it — that quantisation is the effect. Per-pixel
     motion would be a warp, not a mosh. */
  vec2 blocks = max(uRes / max(uBlock, 1.0), vec2(1.0));
  vec2 buv = (floor(uv * blocks) + 0.5) / blocks;

  vec2 mot = flow(buv, uTime) * uDrift;
  mot += uVel * uInput;
  mot *= uMotion;

  /* Compression loss. Noise is subtracted from the magnitude rather than added
     to the vector, so weak motion is destroyed outright and strong motion is
     merely damaged — which is why moshed video tears in patches instead of
     shimmering evenly. */
  float n = hash(buv + floor(uTime * 12.0));
  mot = max(abs(mot) - n * uNoiseEat, vec2(0.0)) * sign(mot);

  vec2 disp = mot * uBlock / uRes;

  /* Cyan leads, magenta trails: the channels are sampled at three points along
     the direction of travel, so a smear comes apart into colour instead of
     staying grey. Limbo's split, caused by a codec here rather than by
     radiation. */
  vec2 dir = normalize(disp + vec2(1e-5));
  vec2 sp = dir * (uSplit / uRes.x);
  float r = texture2D(uPrev, uv + disp - sp).r;
  float g = texture2D(uPrev, uv + disp).g;
  float b = texture2D(uPrev, uv + disp + sp).b;
  vec3 recycled = vec3(r, g, b) * uDecay;

  /* Arrival: the only pixels in this frame that are not a smear of older ones.

     TWO SOURCES, and the second one is what makes this read as datamosh rather
     than as a few dots being dragged about. A codec smears *a picture*; with
     nothing but sparse hits there is no picture, only debris with trails. So:

       BED   a faint, always-present field on the block lattice — the image the
             decoder is trying to hold on to. Never bright enough to read as
             content, dense enough that every part of the frame has something
             for the motion to take hold of.
       HITS  discrete arrivals on top, an order of magnitude brighter and far
             rarer. These are the events; the bed is the material.

     Take the bed away and the frame is empty between hits. Take the hits away
     and it is an even wash with no incident. */
  float seed = hash(buv * 7.31 + floor(uTime * 3.0) * 1.7);
  float bedSeed = hash(buv * 2.13 + floor(uTime * 0.7) * 3.1);

  vec3 tint = mix(vec3(0.55, 0.96, 1.0), vec3(1.0, 0.24, 0.78), step(0.5, hash(buv * 3.7)));

  float bed = smoothstep(0.35, 1.0, bedSeed) * uEmission * 0.85;
  /* Per-block intensity, so arrivals are not all the same brightness — a field
     of identical full-strength squares reads as UI, not as signal. */
  float hit = step(1.0 - uEmission * 0.4, seed) * (0.45 + 0.55 * hash(buv * 11.7));

  vec3 fresh = (bed + hit) * tint;

  vec3 col = recycled + fresh;

  col += (hash(uv * uRes + uTime) - 0.5) * uGrain * 0.1;

  /* A keyframe. Everything the buffer was holding is discarded and the picture
     starts again from what just arrived. */
  col = mix(col, fresh, uIFrame);

  /* Clamp Rec. 709 luminance while preserving hue so overlapping channels
     cannot accumulate into white flashes. */
  col = max(col, vec3(0.0));
  float luma = dot(col, vec3(0.2126, 0.7152, 0.0722));
  if (luma > uMaxLuma) {
    col *= uMaxLuma / luma;
  }

  gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}
`,le=`
precision highp float;

uniform sampler2D uBuf;
uniform vec2 uRes;
uniform float uTime;
uniform float uMaxLuma;
uniform float uNoiseOpacity;
uniform int uHoleCount;
uniform vec4 uHoles[${R}];

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

void main() {
  vec2 px = gl_FragCoord.xy;

  for (int i = 0; i < ${R}; i++) {
    if (i >= uHoleCount) break;
    vec4 h = uHoles[i];
    if (px.x >= h.x && px.x <= h.x + h.z && px.y >= h.y && px.y <= h.y + h.w) {
      discard;
    }
  }

  vec3 col = texture2D(uBuf, px / uRes).rgb;
  float luma = dot(col, vec3(0.2126, 0.7152, 0.0722));
  if (luma > uMaxLuma) {
    col *= uMaxLuma / luma;
  }

  /* Composite subtle random static noise for a murky, imperfect texture. */
  vec2 noiseShift = vec2(fract(uTime * 17.3) * 513.7, fract(uTime * 29.1) * 719.3);
  float noise = hash(px + noiseShift);
  col = mix(col, vec3(noise), uNoiseOpacity);

  gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}
`;function V(){let e=x.useRef(null),{pathname:t}=r(),n=x.useRef(0);return x.useEffect(()=>{n.current+=1},[t]),x.useEffect(()=>{let t=e.current;if(!t)return;let r={alpha:!0,antialias:!1,depth:!1,stencil:!1,premultipliedAlpha:!1,preserveDrawingBuffer:!1,powerPreference:`low-power`},i=!1,a=t.getContext(`webgl`,{...r,failIfMajorPerformanceCaveat:!0});if(a||(a=t.getContext(`webgl`,r),i=!0),!a){N(!0);return}!i&&ae(a)&&(i=!0),N(i);let o=i?ee:L,s=o/L,c=window.matchMedia(`(prefers-reduced-motion: reduce)`),l=()=>c.matches||i||A(),u=0,d=0,f=12.7,p=0,m=n.current,h=1,g=1,v=[0,0],y=window.scrollY,b=1,x=new Float32Array(64),S=0;function C(e,t){if(!a)return null;let n=a.createShader(e);return n?(a.shaderSource(n,t),a.compileShader(n),a.getShaderParameter(n,a.COMPILE_STATUS)?n:(console.warn(`[LimboMosh] shader failed:`,a.getShaderInfoLog(n)),a.deleteShader(n),null)):null}function w(e){if(!a)return null;let t=C(a.VERTEX_SHADER,se),n=C(a.FRAGMENT_SHADER,e);if(!t||!n)return null;let r=a.createProgram();return r?(a.attachShader(r,t),a.attachShader(r,n),a.bindAttribLocation(r,0,`aPos`),a.linkProgram(r),a.deleteShader(t),a.deleteShader(n),a.getProgramParameter(r,a.LINK_STATUS)?r:(console.warn(`[LimboMosh] link failed:`,a.getProgramInfoLog(r)),null)):null}let T=w(ce),E=w(le);if(!T||!E){N(!0);return}let D=(e,t)=>a.getUniformLocation(e,t),O={prev:D(T,`uPrev`),res:D(T,`uRes`),time:D(T,`uTime`),block:D(T,`uBlock`),motion:D(T,`uMotion`),decay:D(T,`uDecay`),noiseEat:D(T,`uNoiseEat`),drift:D(T,`uDrift`),input:D(T,`uInput`),emission:D(T,`uEmission`),split:D(T,`uSplit`),grain:D(T,`uGrain`),maxLuma:D(T,`uMaxLuma`),vel:D(T,`uVel`),iframe:D(T,`uIFrame`)},k={buf:D(E,`uBuf`),res:D(E,`uRes`),time:D(E,`uTime`),maxLuma:D(E,`uMaxLuma`),noiseOpacity:D(E,`uNoiseOpacity`),holeCount:D(E,`uHoleCount`),holes:D(E,`uHoles`)},j=a.createBuffer();a.bindBuffer(a.ARRAY_BUFFER,j),a.bufferData(a.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),a.STATIC_DRAW),a.enableVertexAttribArray(0),a.vertexAttribPointer(0,2,a.FLOAT,!1,0,0);let M=[],F=0;function I(e,t){if(!a)return null;let n=a.createTexture(),r=a.createFramebuffer();return!n||!r?null:(a.bindTexture(a.TEXTURE_2D,n),a.texImage2D(a.TEXTURE_2D,0,a.RGBA,e,t,0,a.RGBA,a.UNSIGNED_BYTE,null),a.texParameteri(a.TEXTURE_2D,a.TEXTURE_WRAP_S,a.CLAMP_TO_EDGE),a.texParameteri(a.TEXTURE_2D,a.TEXTURE_WRAP_T,a.CLAMP_TO_EDGE),a.texParameteri(a.TEXTURE_2D,a.TEXTURE_MIN_FILTER,a.LINEAR),a.texParameteri(a.TEXTURE_2D,a.TEXTURE_MAG_FILTER,a.LINEAR),a.bindFramebuffer(a.FRAMEBUFFER,r),a.framebufferTexture2D(a.FRAMEBUFFER,a.COLOR_ATTACHMENT0,a.TEXTURE_2D,n,0),a.bindFramebuffer(a.FRAMEBUFFER,null),{fb:r,tex:n})}function B(){if(a){for(let e of M)a.deleteFramebuffer(e.fb),a.deleteTexture(e.tex);M=[]}}function V(){let e=document.querySelectorAll(te),t=window.innerHeight,n=0;for(let r of e){if(n>=R)break;let e=r.getBoundingClientRect();if(e.width<=0||e.height<=0||e.bottom<0||e.top>t)continue;let i=n*4;x[i]=e.left*o,x[i+1]=(t-e.bottom)*o,x[i+2]=e.width*o,x[i+3]=e.height*o,n++}S=n}function H(){if(!t||!a)return;let e=Math.max(1,Math.floor(window.innerWidth*o)),n=Math.max(1,Math.floor(window.innerHeight*o));if(e===h&&n===g&&M.length===2)return;h=e,g=n,t.width=e,t.height=n,B();let r=I(e,n),i=I(e,n);r&&i&&(M=[r,i],F=0,b=1,V())}function U(e,t){if(!a||M.length!==2)return;let r=e/(1e3*ie),i=_;m!==n.current&&(m=n.current,b=1);let o=M[F],c=M[1-F];a.bindFramebuffer(a.FRAMEBUFFER,c.fb),a.viewport(0,0,h,g),a.useProgram(T),a.activeTexture(a.TEXTURE0),a.bindTexture(a.TEXTURE_2D,o.tex),a.uniform1i(O.prev,0);let l=t?r:12.7;f=l,a.uniform2f(O.res,h,g),a.uniform1f(O.time,l),a.uniform1f(O.block,i.block*s),a.uniform1f(O.motion,i.motion),a.uniform1f(O.decay,i.decay),a.uniform1f(O.noiseEat,i.noiseEat),a.uniform1f(O.drift,i.drift),a.uniform1f(O.input,i.input),a.uniform1f(O.emission,i.emission),a.uniform1f(O.split,i.split*s),a.uniform1f(O.grain,i.grain),a.uniform1f(O.maxLuma,i.maxLuma),a.uniform2f(O.vel,v[0],v[1]),a.uniform1f(O.iframe,b),a.drawArrays(a.TRIANGLES,0,3),F=1-F,v[0]*=z,v[1]*=z,b*=re,b<.002&&(b=0)}function W(){if(!a||M.length!==2)return;a.bindFramebuffer(a.FRAMEBUFFER,null),a.viewport(0,0,h,g),a.clearColor(0,0,0,0),a.clear(a.COLOR_BUFFER_BIT),a.useProgram(E);let e=_;a.activeTexture(a.TEXTURE0),a.bindTexture(a.TEXTURE_2D,M[F].tex),a.uniform1i(k.buf,0),a.uniform2f(k.res,h,g),a.uniform1f(k.time,f),a.uniform1f(k.maxLuma,e.maxLuma),a.uniform1f(k.noiseOpacity,e.noiseOpacity),a.uniform1i(k.holeCount,S),S>0&&a.uniform4fv(k.holes,x),a.drawArrays(a.TRIANGLES,0,3)}function G(e,t){U(e,t),W()}function K(e){document.hidden?u=0:(d&&e-d<99||(d=e,p%ne===0&&V(),p++,G(e,!0)),u=requestAnimationFrame(K))}function q(){if(cancelAnimationFrame(u),u=0,d=0,H(),l()){b=1;let e=oe();for(let t=0;t<e;t++)U(t*16.7,!1);W()}else document.hidden||(u=requestAnimationFrame(K))}function J(){let e=Math.max(1,Math.floor(window.innerWidth*o)),t=Math.max(1,Math.floor(window.innerHeight*o));(e!==h||t!==g||M.length!==2)&&q()}function Y(){c.matches||i||(A()?(cancelAnimationFrame(u),u=0,W()):!u&&!document.hidden&&(d=0,u=requestAnimationFrame(K)))}function X(){l()||(document.hidden?(cancelAnimationFrame(u),u=0):u||=(d=0,requestAnimationFrame(K)))}function Z(){let e=window.scrollY,t=e-y;if(y=e,v[1]+=t/260,l()){let e=S>0;V(),(e||S>0)&&W()}}function Q(e){v[0]+=e.movementX/900,v[1]-=e.movementY/900}q(),window.addEventListener(`resize`,J),window.addEventListener(`scroll`,Z,{passive:!0}),window.addEventListener(`pointermove`,Q,{passive:!0}),document.addEventListener(`visibilitychange`,X),c.addEventListener(`change`,q);let $=P(Y);return()=>{$(),N(!1),cancelAnimationFrame(u),window.removeEventListener(`resize`,J),window.removeEventListener(`scroll`,Z),window.removeEventListener(`pointermove`,Q),document.removeEventListener(`visibilitychange`,X),c.removeEventListener(`change`,q),B(),a.deleteBuffer(j),a.deleteProgram(T),a.deleteProgram(E)}},[]),(0,C.jsx)(`canvas`,{ref:e,className:I.canvas,"aria-hidden":`true`})}var H=`modulepreload`,U=function(e){return`/`+e},W={},G={},K=function(e){return e.pathname.endsWith(`.css`)},q=function(e,t,n){if(t in e)return e[t];let r=n();if(!r){e[t]=void 0;return}let i=r.then(()=>{e[t]=void 0},n=>{throw delete e[t],n});return e[t]=i,i},J=function(e,t,n){let r=Promise.resolve();if(t&&t.length>0){let e,i=document.querySelector(`meta[property=csp-nonce]`),a=i?.nonce||i?.getAttribute(`nonce`);function o(e){return Promise.all(e.map(e=>Promise.resolve(e).then(e=>({status:`fulfilled`,value:e}),e=>({status:`rejected`,reason:e}))))}function s(e){return import.meta.resolve?new URL(import.meta.resolve(e)):new URL(e,import.meta.url)}r=o(t.map(t=>{t=U(t,n);let r=s(t),i=K(r);return q(W,r.href,()=>{if(e===void 0){e={all:new Set,styles:new Set};let t=document.getElementsByTagName(`link`);for(let n=t.length-1;n>=0;n--){let r=t[n];e.all.add(r.href),r.rel===`stylesheet`&&e.styles.add(r.href)}}let t=i?e.styles:e.all,n=i?G[r.href]:void 0;if(!n&&t.has(r.href))return;let o=document.createElement(`link`);if(o.rel=i?`stylesheet`:H,i||(o.as=`script`),o.crossOrigin=``,o.href=r.href,a&&o.setAttribute(`nonce`,a),n&&delete G[r.href],n?.isConnected?n.replaceWith(o):document.head.appendChild(o),i)return new Promise((e,t)=>{let n=i=>{o.removeEventListener(`load`,n),o.removeEventListener(`error`,n),i.type===`error`?(G[r.href]=o,t(Error(`Unable to preload CSS for ${r}`))):e(i)};o.addEventListener(`load`,n),o.addEventListener(`error`,n)})})}).filter(e=>e!==void 0))}function i(e){let t=new Event(`vite:preloadError`,{cancelable:!0});if(t.payload=e,window.dispatchEvent(t),!t.defaultPrevented)throw e}return r.then(t=>{for(let e of t||[])e.status===`rejected`&&i(e.reason);return e().catch(i)})},Y=x.lazy(()=>J(()=>import(`./MoshTunerPanel-BTy8dt6h.js`),__vite__mapDeps([0,1,2,3])));function X(){let[e,t]=x.useState(!1);return x.useEffect(()=>{new URLSearchParams(window.location.search).has(`tune`)&&t(!0)},[]),x.useEffect(()=>{function e(e){if(e.code!==`Backquote`||e.metaKey||e.ctrlKey)return;let n=e.target;n&&/^(INPUT|TEXTAREA|SELECT)$/.test(n.tagName)||n?.isContentEditable||(e.preventDefault(),t(e=>!e))}return window.addEventListener(`keydown`,e),()=>window.removeEventListener(`keydown`,e)},[]),e?(0,C.jsx)(x.Suspense,{fallback:null,children:(0,C.jsx)(Y,{onClose:()=>t(!1)})}):null}var Z=()=>void 0,Q={active:!1,setActive:Z,toggle:Z,session:null,setSession:Z};x.createContext(Q);function $(){return[{rel:`preconnect`,href:`https://intdev-global.s3.us-west-2.amazonaws.com`,crossOrigin:`anonymous`},{rel:`preload`,as:`font`,href:`https://intdev-global.s3.us-west-2.amazonaws.com/public/internet-dev/332a2ce1-beb6-41bc-a5ef-bf12528e9d1d.woff2`,type:`font/woff2`,crossOrigin:`anonymous`}]}function ue({children:e}){return(0,C.jsxs)(`html`,{lang:`en`,children:[(0,C.jsxs)(`head`,{children:[(0,C.jsx)(`meta`,{charSet:`utf-8`}),(0,C.jsx)(`meta`,{name:`viewport`,content:`width=device-width, initial-scale=1.0`}),(0,C.jsx)(`meta`,{name:`theme-color`,content:`#1f7a68`}),(0,C.jsx)(`link`,{rel:`icon`,type:`image/svg+xml`,href:`/favicon.svg`}),(0,C.jsx)(`link`,{rel:`icon`,type:`image/png`,sizes:`32x32`,href:`/favicon-32x32.png`}),(0,C.jsx)(`link`,{rel:`icon`,type:`image/png`,sizes:`16x16`,href:`/favicon-16x16.png`}),(0,C.jsx)(`link`,{rel:`shortcut icon`,href:`/favicon.ico`}),(0,C.jsx)(`link`,{rel:`stylesheet`,href:v}),(0,C.jsx)(`link`,{rel:`stylesheet`,href:y}),(0,C.jsx)(`link`,{rel:`stylesheet`,href:b}),(0,C.jsx)(f,{}),(0,C.jsx)(a,{})]}),(0,C.jsxs)(`body`,{className:`theme-limbo font-use-julia-mono`,children:[e,(0,C.jsx)(c,{}),(0,C.jsx)(s,{})]})]})}var de=e(function(){return(0,C.jsxs)(C.Fragment,{children:[(0,C.jsx)(V,{}),(0,C.jsx)(X,{}),(0,C.jsx)(w,{}),(0,C.jsx)(o,{}),(0,C.jsx)(F,{}),null]})}),fe=u(function(){let e=h(),n=g(),r=d(),i=e(`common.errors.unknown`),a=500;t(r)?(a=r.status,i=r.status===404?``:String(r.data??``)):r instanceof Error&&(i=r.message);let o=a===404;return(0,C.jsxs)(`div`,{className:m.root,children:[(0,C.jsx)(`header`,{className:S.root,children:(0,C.jsx)(`a`,{className:S.wordmark,href:`/`,children:n.wordmark})}),(0,C.jsxs)(`main`,{className:m.main,id:`content`,children:[(0,C.jsxs)(`h1`,{className:`${m.title} ${o?m.titleNotFound:m.titleFault}`,children:[e(o?`common.errors.notFoundTitle`:`common.errors.faultTitle`),` `,a]}),i?(0,C.jsx)(`p`,{className:m.message,children:i}):null,(0,C.jsxs)(`a`,{className:m.back,href:`/`,children:[(0,C.jsx)(`span`,{"aria-hidden":`true`,children:`⭠`}),` `,e(`common.actionsNav.backHome`)]})]})]})});export{fe as ErrorBoundary,ue as Layout,de as default,$ as links};