// 渲染引擎：共享 uniform、高度雾、程序化材质、天空、后期
import * as THREE from 'three';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';

export const V = (x, y, z) => new THREE.Vector3(x, y, z);
export const C = (h) => new THREE.Color(h);
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export function rng(seed) { let s = seed >>> 0; return () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

// 所有材质共享的 uniform
export const G = {
  uTime: { value: 0 }, uSunDir: { value: V(0, 1, 0) }, uFogSun: { value: C('#ffffff') },
  uFogP: { value: new THREE.Vector4(0, 60, 0, .6) }, // base, scaleHeight, start, sunAmount
  uBow: { value: 0 }, uBeat: { value: 0 }, uNight: { value: 0 }, uWind: { value: 1 }, uTD: { value: null }, uTN: { value: null },
};

const CH = THREE.ShaderChunk;
CH.fog_pars_vertex = `#ifdef USE_FOG
varying vec3 vFogW;
#endif`;
CH.fog_vertex = `#ifdef USE_FOG
{ vec4 fw=vec4(transformed,1.0);
#ifdef USE_INSTANCING
 fw=instanceMatrix*fw;
#endif
 vFogW=(modelMatrix*fw).xyz; }
#endif`;
export const FOG_FN = `
uniform vec3 fogColor; uniform float fogDensity; uniform vec4 uFogP; uniform vec3 uSunDir; uniform vec3 uFogSun;
vec4 fogAt(vec3 wp){
  vec3 d=wp-cameraPosition; float L=length(d); vec3 rd=d/max(L,1e-3);
  float H=uFogP.y; float k=rd.y*L/H; float s=abs(k)<1e-3?1.0:(1.0-exp(-k))/k;
  float od=fogDensity*exp(-max(cameraPosition.y-uFogP.x,0.0)/H)*s*max(L-uFogP.z,0.0);
  float f=1.0-exp(-od);
  float sa=max(dot(rd,uSunDir),0.0);
  vec3 c=mix(fogColor,uFogSun,clamp(pow(sa,6.0)*uFogP.w+pow(sa,60.0)*uFogP.w*.6,0.0,1.0));
  return vec4(c,f);
}`;
CH.fog_pars_fragment = `#ifdef USE_FOG
varying vec3 vFogW;
${FOG_FN}
#endif`;
CH.fog_fragment = `#ifdef USE_FOG
{ vec4 fg=fogAt(vFogW); gl_FragColor.rgb=mix(gl_FragColor.rgb,fg.rgb,fg.a); }
#endif`;

export const NOISE = `
float h21(vec2 p){p=fract(p*vec2(234.34,435.345));p+=dot(p,p+34.23);return fract(p.x*p.y);}
float h31(vec3 p){p=fract(p*vec3(.1031,.11369,.13787));p+=dot(p,p.yzx+19.19);return fract((p.x+p.y)*p.z);}
float vn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),
 mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}
float vn2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec3 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*vn(p);p=p*2.03+7.1;a*=.5;}return s;}
float fbm2(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*vn2(p);p=mat2(1.6,1.2,-1.2,1.6)*p+3.7;a*=.5;}return s;}
`;

// 程序化表面：一律用世界坐标，免去 UV
const PROC = {
  plain: ``,
  plaster: `float n=fbm(wp*.9); vec2 su=abs(wn.x)>abs(wn.z)?wp.zy:wp.xy; float st=fbm2(vec2(su.x*2.6,su.y*.22+7.)); c*=.9+.16*n; c=mix(c,c*vec3(.80,.73,.62),smoothstep(.5,.85,st)*.5); tA=.8; tex3(1.,1.6,.9,wp,wn,c);`,
  wood: `float n=fbm(wp*vec3(2.2,.9,2.2)); tA=.35; tex3(4.,1.1,.3,wp,wn,c); c*=.84+.3*n; c=mix(c,c*vec3(.62,.6,.58)+vec3(.012,.008,.004),smoothstep(.62,.86,n)*.7);`,
  brick: `vec3 an=abs(wn); float u=an.x>an.z?wp.z:wp.x; float v=wp.y; if(an.y>.7){u=wp.x;v=wp.z;}
    float H=.085,W=.36; if(an.y>.7){H=.36;} float r=floor(v/H); float uu=u+mod(r,2.)*W*.5; float cu=floor(uu/W);
    vec2 q=vec2(fract(uu/W)*W,fract(v/H)*H); float fw=max(fwidth(u),fwidth(v)); float j=.012+fw*.5;
    float e=min(min(q.x,W-q.x),min(q.y,H-q.y)); float m=smoothstep(0.,j,e); float fade=clamp(1.-fw*9.,0.,1.);
    float rv=h21(vec2(cu,r)); c*=mix(1.,(.78+.34*rv),fade); c=mix(c,c*mix(vec3(1.),vec3(.62),fade),1.-m); c*=.84+.3*fbm(wp*.5); ph=m*.008*fade; tA=.38; tex3(2.,2.4,.45,wp,wn,c); float st=fbm2(vec2(u*.7,v*.09+3.)); c*=1.-.32*smoothstep(.5,.8,st);`,
  pave: `c*=.8+.36*fbm2(wp.xz*.12); tex3(3.,3.1,1.1,wp,wn,c); c=mix(c,c*vec3(1.12,1.,.82),smoothstep(.45,.75,fbm2(wp.xz*.33+9.))*.6);`,
  earth: `float l=vn(vec3(wp.x*.12,wp.y*9.,wp.z*.12)); float n=fbm(wp*.35); float g=vn(wp*6.); float fw=fwidth(wp.y); float fade=clamp(1.-fw*6.,0.,1.);
    c*=.8+.34*n; c*=mix(1.,.86+.24*l,fade); c*=.94+.12*g; ph=(l*.012+g*.008)*fade; tA=.7; tex3(0.,2.6,.8,wp,wn,c);`,
  ground: `float n=fbm2(wp.xz*.045); c*=.78+.4*n; c=mix(c,c*vec3(.84,.8,.7),smoothstep(.5,.75,n)*.6); tex3(0.,2.3,1.2,wp,wn,c);`,
  road: `float n=fbm2(wp.xz*.05); float tr=fbm2(wp.xz*vec2(.02,1.3)),tz=fbm2(wp.xz*vec2(1.3,.02)); float t=mix(tr,tz,ROADAX); c*=.8+.32*n; c*=.86+.28*t; ph=t*.07*clamp(1.-fwidth(wp.x)*3.,0.,1.); tex3(0.,2.1,1.15,wp,wn,c);`,
  grass: `float n=fbm2(wp.xz*.06); float n2=fbm2(wp.xz*1.3); c=mix(c,c*vec3(1.3,1.1,.72),smoothstep(.45,.7,n)*.6); c*=.76+.42*n2; tex3(5.,1.7,1.,wp,wn,c);`,
  field: `vec2 g=wp.xz/vec2(170.,110.); g.x+=.35*floor(g.y)*.37; vec2 id=floor(g); float r=h21(id+3.); vec2 q=abs(fract(g)-.5); float e=smoothstep(.5,.485,max(q.x,q.y)); vec3 fc=r<.3?vec3(.30,.34,.13):r<.55?vec3(.42,.39,.17):r<.75?vec3(.22,.29,.12):vec3(.40,.31,.19); float st=sin((r>.5?wp.x:wp.z)*1.2)*clamp(1.-fwidth(wp.x)*.6,0.,1.); c=fc*(.85+.3*fbm2(wp.xz*.02)+.08*st); c=mix(c*vec3(.75,.8,.6),c,e); c*=.8+.5*fbm2(wp.xz*.0016);`,
  tile: `vec3 an=abs(wn); float ax=an.x>an.z?wp.z:wp.x; float dn=an.x>an.z?wp.x:wp.z; float P=.36; float fw=fwidth(ax); float fade=clamp(1.-fw*3.2,0.,1.);
    float s=abs(fract(ax/P)-.5)*2.; float bar=smoothstep(.62,.2,s); float br=sqrt(max(0.,1.-pow(min(s/.62,1.),2.)));
    float cs=fract(dn/.34+ .5*step(.5,bar)); float lip=smoothstep(0.,.12,cs); float rv=h21(vec2(floor(ax/P),floor(dn/.34)));
    c*=mix(1.,mix(.5,1.12,bar)*(.82+.3*rv)*mix(.8,1.,lip),fade); c*=.76+.42*fbm(wp*.35); ph=br*.1*fade; `,
  tileg: `float rv=h31(floor(wp/.34)); c*=.8+.28*rv; c*=.8+.36*fbm(wp*.4);`, // 几何瓦垄专用
  cloth: `float n=fbm(wp*2.4); c*=.82+.32*n; tex3(6.,.55,.8,wp,wn,c);`,
  stone: `float n=fbm(wp*1.3); c*=.8+.36*n; tA=.5; tex3(2.,1.7,.6,wp,wn,c);`,
};

const mcache = new Map();
/** 建材质。kind 见 PROC；fig=人物动画；wind=植被摆动 */
export function mat(o = {}) {
  const key = JSON.stringify(o, (k, v) => (v && v.isTexture ? v.uuid : v && v.isColor ? v.getHex() : v));
  if (mcache.has(key)) return mcache.get(key);
  const { kind = 'plain', fig, wind, ax = 0, rim = 0, uniq, txt, leaf, ...p } = o;
  const m = new THREE.MeshStandardMaterial({ roughness: .85, metalness: 0, vertexColors: true, ...p });
  patch(m, { kind, fig, wind, ax, rim, txt, leaf });
  mcache.set(key, m);
  if (fig || wind) {
    const d = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: p.map || null, alphaTest: p.alphaTest || 0 });
    d.onBeforeCompile = (s) => { Object.assign(s.uniforms, G); patchVertex(s, { fig, wind }); };
    d.customProgramCacheKey = () => 'd' + !!fig + !!wind;
    m.userData.depth = d;
  }
  return m;
}

const FIG_PARS = `
uniform float uTime,uBow,uBeat,uWind;
attribute vec3 aPv; attribute vec4 aSw; // pivot ; amp, phase, upper, kind
attribute vec4 aAn; attribute vec2 aMv; // phase, freq, mode, amp ; speed, loopLen
mat2 r2(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
void figAnim(inout vec3 p, inout vec3 n){
  float ph=aAn.x, md=aAn.z, am=aAn.w; float w=uTime*aAn.y+ph*6.2831;
  if(abs(aSw.x)>.001){ float a=0.;
    if(md<.5) a=aSw.x*.06*sin(w*.5+aSw.y);
    else if(md<1.5) a=aSw.x*am*sin(w+aSw.y);
    else if(md<2.5) a=0.;
    else if(md<3.5) a=aSw.w>.5?aSw.x*(.5*sin(w*.5+aSw.y)):aSw.x*.35*sin(w*2.+aSw.y);
    else if(md<4.5) a=aSw.w>.5?-(1.1+.9*sin(w+aSw.y*.25))*am:aSw.x*.5*am*sin(w*2.+aSw.y);
    else if(md<5.5) a=aSw.w>.5?-.55+aSw.x*.9*abs(sin(w+aSw.y*.5)):0.;
    else if(md<6.5) a=aSw.x*am*max(0.,sin(w+aSw.y));
    p-=aPv; p.yz=r2(a)*p.yz; n.yz=r2(a)*n.yz; p+=aPv; }
  if(md<.5){ p.x+=sin(w*.35)*.012*p.y; }
  if(md>.5&&md<1.5){ p.y+=abs(sin(w))*.025*am; p.x+=sin(w)*.012*p.y; }
  if(md>1.5&&md<2.5&&aSw.z>.5){ float b=uBow*am; vec3 pv=vec3(0.,.92,0.); p-=pv; p.yz=r2(b)*p.yz; n.yz=r2(b)*n.yz; p+=pv; }
  if(md>2.5&&md<3.5){ float a=w; p.xz=r2(a)*p.xz; n.xz=r2(a)*n.xz; p.y+=abs(sin(w*1.5))*.05; }
  if(md>3.5&&md<4.5){ float s=sin(w*.5)*.1*am; p.xy=r2(s)*p.xy; n.xy=r2(s)*n.xy; p.y+=abs(sin(w))*.06*am; float tw=sin(w*.5+1.)*.45*am; p.xz=r2(tw)*p.xz; n.xz=r2(tw)*n.xz; }
  if(md>5.5&&md<6.5){ float b=max(0.,sin(w*.5))*.34*am; vec3 pv=vec3(0.,0.6,-.7); p-=pv; p.yz=r2(-b)*p.yz; n.yz=r2(-b)*n.yz; p+=pv; p.y+=b*.35; }
  if(md>6.5&&md<7.5){ float t=uTime-100.; p.z+=am*(sin(t*1.25)*.4+sin(t*.43)*.6); p.y+=abs(sin(t*2.5+ph*9.))*.02; }
  if(md>7.5&&md<8.5){ float h=max(0.,sin(w)); p.y+=h*.34; p.z+=h*.2*am; float a=-h*.7; p.yz=r2(a)*p.yz; n.yz=r2(a)*n.yz; }
  if(md>8.5){ p.y+=max(0.,sin(w))*.16*am; p.xy=r2(sin(w*.5)*.06)*p.xy; }
  if(aMv.y>.01){ p.z+=mod(uTime*aMv.x+ph*aMv.y,aMv.y)-aMv.y*.5; }
}`;
const WIND_PARS = `uniform float uTime,uWind; attribute float aW;
void windAnim(inout vec3 p, vec3 o){ float t=uTime*1.3+o.x*.13+o.z*.17; p.x+=aW*uWind*(sin(t+p.y*.6)*.16+sin(t*2.7+p.x*2.+p.y)*.05); p.z+=aW*uWind*(cos(t*.8+p.y*.5)*.12+sin(t*3.1+p.z*2.)*.04); }`;
function patchVertex(s, { fig, wind }) {
  if (fig) {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + FIG_PARS)
      .replace('#include <begin_vertex>', `vec3 transformed=position; {vec3 nn=vec3(0.,1.,0.); figAnim(transformed,nn);}`);
    s.vertexShader = s.vertexShader.replace('#include <beginnormal_vertex>', `vec3 objectNormal=normal; {vec3 pp=position; figAnim(pp,objectNormal);}`);
  }
  if (wind) {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + WIND_PARS)
      .replace('#include <begin_vertex>', `vec3 transformed=position; { vec3 o=vec3(0.);
#ifdef USE_INSTANCING
 o=instanceMatrix[3].xyz;
#endif
 windAnim(transformed,o);}`);
  }
}
export function patch(m, { kind = 'plain', fig, wind, ax = 0, rim = 0, txt, leaf }) {
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, G);
    patchVertex(s, { fig, wind });
    if (fig) {
      s.vertexShader = s.vertexShader.replace('#include <color_pars_vertex>', `#include <color_pars_vertex>
attribute float aMk; attribute vec3 aC1,aC2;`)
        .replace('#include <color_vertex>', `vColor.rgb=color.rgb; if(aMk>1.5) vColor.rgb*=aC2; else if(aMk>.5) vColor.rgb*=aC1;`);
    }
    if (txt) s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', '{ vec2 mu=vMapUv; if(!gl_FrontFacing) mu.x=1.-mu.x; diffuseColor*=texture2D(map,mu); }'); // 背面文字不镜像
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', `#include <common>\n${NOISE}\n#define ROADAX ${ax.toFixed(1)}\nprecision highp sampler2DArray; uniform sampler2DArray uTD,uTN; float ph=0.,pr=0.; vec3 tw=vec3(0.);
float tA=1.;
void tex3(float L,float s,float k,vec3 wp,vec3 wn,inout vec3 c){ vec3 a=abs(wn); vec2 q; vec3 T,B; if(a.y>.6){q=wp.xz;T=vec3(1.,0.,0.);B=vec3(0.,0.,1.);} else if(a.x>a.z){q=wp.zy;T=vec3(0.,0.,1.);B=vec3(0.,1.,0.);} else {q=wp.xy;T=vec3(1.,0.,0.);B=vec3(0.,1.,0.);} vec2 u=q/s; vec3 d=texture(uTD,vec3(u,L)).rgb*2.; vec3 d2=texture(uTD,vec3(mat2(.8,.6,-.6,.8)*q/(s*4.3)+.37,L)).rgb*2.; vec2 n=texture(uTN,vec3(u,L)).xy*2.-1.; c*=mix(vec3(1.),d*mix(vec3(1.),d2,.55),tA); tw+=(T*n.x+B*n.y)*k; }
vec3 bumpN(vec3 vp,vec3 N,float h){vec3 sx=dFdx(vp),sy=dFdy(vp);vec3 r1=cross(sy,N),r2=cross(N,sx);float d=dot(sx,r1);
 vec3 g=sign(d)*(dFdx(h)*r1+dFdy(h)*r2);return normalize(abs(d)*N-g);}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
#ifdef USE_FOG
{ vec3 wp=vFogW; vec3 wn=normalize(cross(dFdx(wp),dFdy(wp))); vec3 c=diffuseColor.rgb; ${PROC[kind]} diffuseColor.rgb=c; }
#endif`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
 ${PROC[kind] && kind !== 'plain' && kind !== 'cloth' && kind !== 'tileg' ? 'if(abs(ph)>0.) normal=bumpN(-vViewPosition,normal,ph);' : ''}
 normal=normalize(normal+(viewMatrix*vec4(tw,0.)).xyz);`)
      .replace('#include <opaque_fragment>', leaf ? `{ vec3 vw=normalize(vFogW-cameraPosition); float bk=pow(max(dot(vw,uSunDir),0.),3.); outgoingLight+=diffuseColor.rgb*(vec3(.95,1.05,.35)*bk*1.1+.10)*fogColor; }\n#include <opaque_fragment>` : rim ? `outgoingLight+=diffuseColor.rgb*pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.)*${rim.toFixed(2)};\n#include <opaque_fragment>` : '#include <opaque_fragment>');
  };
  m.customProgramCacheKey = () => [kind, !!fig, !!wind, ax, rim, !!txt, !!leaf].join();
}

// ---------- 天空 ----------
const SKY_FS = `
varying vec3 vD; uniform vec3 uTop,uMid,uHor,uSunC,uMoonDir; uniform vec3 uSunDir; uniform float uTime,uCloud,uStars,uDisc,uMoon,uCloudLit,uHaze;
uniform vec3 uCloudC;
${NOISE}
void main(){ vec3 d=normalize(vD); float y=d.y; float h=max(y,0.);
 vec3 c=mix(uHor,uMid,smoothstep(0.,.22,h)); c=mix(c,uTop,smoothstep(.15,.75,h));
 float sa=max(dot(d,uSunDir),0.); c+=uSunC*(pow(sa,5.)*.16*uHaze+pow(sa,40.)*.35*uHaze);
 if(uStars>0.){ vec3 q=d*210.; vec3 i=floor(q); float r=h31(i); vec3 f=fract(q)-.5; float s=step(.9915,r)*smoothstep(.32,.0,length(f)); c+=s*uStars*(.5+.5*sin(uTime*2.+r*900.))*vec3(.9,.95,1.2)*smoothstep(.02,.3,h); }
 if(uMoon>0.){ float m=dot(d,uMoonDir); float disc=smoothstep(.99962,.99972,m); float tex=.82+.3*fbm(d*70.); c=mix(c,vec3(2.6,2.45,2.1)*tex,disc*uMoon); c+=vec3(.55,.6,.75)*pow(max(m,0.),260.)*.6*uMoon+vec3(.2,.25,.4)*pow(max(m,0.),18.)*.35*uMoon; }
 if(uCloud>0.&&y>.015){ vec2 p=d.xz/(y+.12)*1.15+vec2(uTime*.006,uTime*.002); float n=fbm2(p*1.3)+.35*fbm2(p*4.1)-.18; float den=smoothstep(.62-uCloud*.3,.95-uCloud*.18,n);
   float n2=fbm2((p+uSunDir.xz*.16)*1.3)+.35*fbm2((p+uSunDir.xz*.16)*4.1)-.18; float lit=clamp(.62+(n-n2)*2.4,0.,1.4);
   vec3 cc=mix(uMid*.75+uCloudC*.18,uCloudC,lit)+uSunC*pow(sa,8.)*uCloudLit; float f=smoothstep(.015,.16,y); c=mix(c,cc,den*f*.86); }
 c+=uSunC*smoothstep(.99985,.99993,dot(d,uSunDir))*uDisc;
 if(y<0.) c=mix(uHor,uHor*.55,smoothstep(0.,-.4,y));
 gl_FragColor=vec4(c,1.); }`;
export class Sky {
  constructor() {
    this.u = { uTop: { value: C('#000') }, uMid: { value: C('#000') }, uHor: { value: C('#000') }, uSunC: { value: C('#000') }, uMoonDir: { value: V(0, 1, 0) }, uSunDir: G.uSunDir, uTime: G.uTime, uCloud: { value: .5 }, uStars: { value: 0 }, uDisc: { value: 30 }, uMoon: { value: 0 }, uCloudLit: { value: .5 }, uHaze: { value: 1 }, uCloudC: { value: C('#fff') } };
    const m = new THREE.ShaderMaterial({ uniforms: this.u, side: THREE.BackSide, depthWrite: false, depthTest: false, fog: false, vertexShader: `varying vec3 vD; void main(){ vD=position; vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.); gl_Position=p.xyww; }`, fragmentShader: SKY_FS });
    this.mesh = new THREE.Mesh(new THREE.SphereGeometry(10, 48, 32), m); this.mesh.frustumCulled = false; this.mesh.renderOrder = -1000;
    this.envScene = new THREE.Scene(); this.envMesh = new THREE.Mesh(this.mesh.geometry, m); this.envScene.add(this.envMesh);
  }
}

// ---------- 后期 ----------
const QV = `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`;
const DEPTHFN = `uniform sampler2D tDepth; uniform mat4 uInv; uniform vec2 uNF;
float lin(float d){ float z=d*2.-1.; return 2.*uNF.x*uNF.y/(uNF.y+uNF.x-z*(uNF.y-uNF.x)); }
vec3 vpos(vec2 uv){ float d=texture2D(tDepth,uv).x; vec4 p=uInv*vec4(uv*2.-1.,d*2.-1.,1.); return p.xyz/p.w; }`;
class FS {
  constructor(fs, u) { this.m = new THREE.ShaderMaterial({ uniforms: u, vertexShader: QV, fragmentShader: fs, depthTest: false, depthWrite: false, toneMapped: false }); this.u = u; this.s = new THREE.Scene(); this.q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.m); this.q.frustumCulled = false; this.s.add(this.q); this.c = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); }
  render(r, t) { r.setRenderTarget(t); r.render(this.s, this.c); }
}
export class Post {
  constructor(r) {
    this.r = r; const hf = THREE.HalfFloatType;
    this.rt = new THREE.WebGLRenderTarget(4, 4, { type: hf, samples: 4 }); this.rt.depthTexture = new THREE.DepthTexture(4, 4, THREE.UnsignedIntType);
    this.ao = new THREE.WebGLRenderTarget(4, 4, { type: THREE.UnsignedByteType }); this.ao2 = this.ao.clone();
    this.comp = new THREE.WebGLRenderTarget(4, 4, { type: hf }); this.dof = new THREE.WebGLRenderTarget(4, 4, { type: hf });
    this.ray = new THREE.WebGLRenderTarget(4, 4, { type: hf });
    const D = () => ({ tDepth: { value: this.rt.depthTexture }, uInv: { value: new THREE.Matrix4() }, uNF: { value: new THREE.Vector2() } });
    this.pAO = new FS(`varying vec2 vUv; ${DEPTHFN} uniform vec2 uRes; uniform float uRad,uPx; ${NOISE}
     void main(){ float d0=texture2D(tDepth,vUv).x; if(d0>.99999){gl_FragColor=vec4(1.);return;} vec3 p=vpos(vUv); vec2 e=1./uRes;
      vec3 a=vpos(vUv+vec2(e.x,0.))-p,b=p-vpos(vUv-vec2(e.x,0.)),c=vpos(vUv+vec2(0.,e.y))-p,d=p-vpos(vUv-vec2(0.,e.y));
      vec3 n=normalize(cross(abs(a.z)<abs(b.z)?a:b,abs(c.z)<abs(d.z)?c:d)); float ang=h21(gl_FragCoord.xy)*6.283; float R=uRad; float pr=clamp(R*uPx/-p.z,3.,90.); float s=0.;
      for(int i=0;i<14;i++){ float t=(float(i)+.5)/14.; float aa=ang+float(i)*2.39996; vec2 o=vec2(cos(aa),sin(aa))*t*pr*e; vec3 q=vpos(vUv+o)-p; float dd=dot(q,q); s+=max(dot(q,n)-.02*-p.z*.05-.02,0.)/(dd+.02*R*R)*smoothstep(R*R*1.6,0.,dd)*R; }
      float o=clamp(1.-s*.17,0.,1.); o=mix(o,1.,smoothstep(400.,1600.,-p.z)); gl_FragColor=vec4(o); }`, { ...D(), uRes: { value: new THREE.Vector2() }, uRad: { value: 1.2 }, uPx: { value: 600 } });
    this.pBl = new FS(`varying vec2 vUv; ${DEPTHFN} uniform sampler2D tA; uniform vec2 uDir; void main(){ float z=lin(texture2D(tDepth,vUv).x); float s=0.,w=0.; for(int i=-3;i<=3;i++){ vec2 u=vUv+uDir*float(i); float zz=lin(texture2D(tDepth,u).x); float k=exp(-float(i*i)*.12)*exp(-abs(zz-z)*8./(z*.08+.2)); s+=texture2D(tA,u).x*k; w+=k; } gl_FragColor=vec4(s/w); }`, { ...D(), tA: { value: null }, uDir: { value: new THREE.Vector2() } });
    this.pComp = new FS(`varying vec2 vUv; uniform sampler2D tC,tA; uniform float uAO; void main(){ vec4 c=texture2D(tC,vUv); float a=mix(1.,texture2D(tA,vUv).x,uAO); float l=dot(c.rgb,vec3(.3,.6,.1)); a=mix(a,1.,smoothstep(1.2,3.,l)); c.rgb*=mix(vec3(a),vec3(1.),.0)+vec3(.05,.02,.0)*(1.-a); if(!(c.r<1e5)||!(c.g<1e5)||!(c.b<1e5)) c.rgb=vec3(0.); gl_FragColor=vec4(clamp(c.rgb,0.,60.),1.); }`, { tC: { value: this.rt.texture }, tA: { value: this.ao.texture }, uAO: { value: 1 } });
    this.pDof = new FS(`varying vec2 vUv; ${DEPTHFN} uniform sampler2D tC; uniform vec2 uRes; uniform float uFocus,uAper; 
     float coc(float z){ return clamp(abs(z-uFocus)/z*uAper,0.,1.); }
     void main(){ float z=lin(texture2D(tDepth,vUv).x); float c0=coc(z); vec3 s=texture2D(tC,vUv).rgb; float w=1.; float R=uRes.y*.016;
      for(int i=1;i<=36;i++){ float r=sqrt(float(i)/36.); float a=float(i)*2.39996; vec2 u=vUv+vec2(cos(a),sin(a))*r*R/uRes; float zz=lin(texture2D(tDepth,u).x); float cc=coc(zz); float k=zz>z?min(cc,c0*1.4):cc; float m=smoothstep(r-.12,r+.02,k); vec3 t=texture2D(tC,u).rgb; m*=1.+dot(t,vec3(.33))*.25; s+=t*m; w+=m; } gl_FragColor=vec4(s/w,1.); }`, { ...D(), tC: { value: this.comp.texture }, uRes: { value: new THREE.Vector2() }, uFocus: { value: 50 }, uAper: { value: 0 } });
    this.pRay = new FS(`varying vec2 vUv; uniform sampler2D tC,tDepth; uniform vec2 uSun; void main(){ vec2 d=(uSun-vUv)/40.*.85; vec2 u=vUv+d*fract(sin(dot(gl_FragCoord.xy,vec2(12.99,78.2)))*43758.5); vec3 s=vec3(0.); float w=1.; for(int i=0;i<40;i++){ float sk=step(.99995,texture2D(tDepth,u).x); vec3 c=min(texture2D(tC,u).rgb,vec3(5.)); s+=c*sk*w*smoothstep(.75,.0,length((u-uSun)*vec2(1.7,1.))); w*=.965; u+=d; } gl_FragColor=vec4(s/40.,1.); }`, { tC: { value: this.comp.texture }, tDepth: { value: this.rt.depthTexture }, uSun: { value: new THREE.Vector2() } });
    // 时间抗锯齿：每帧亚像素抖动，用深度把上一帧搬到当前视角，再按邻域收窄，消除细小物体的闪烁
    this.hist = [0, 1].map(() => new THREE.WebGLRenderTarget(4, 4, { type: hf })); this.hi = 0; this.fr = 0; this.cut = true; this.taaOn = true; this.pv = new THREE.Matrix4(); this.cm = new THREE.Matrix4();
    this.pTaa = new FS(`varying vec2 vUv; uniform sampler2D tC,tH,tDepth; uniform mat4 uRe; uniform vec2 uRes; uniform float uK;
     vec3 Y(vec3 c){ c=c/(1.+max(c.r,max(c.g,c.b))); return vec3(.25*c.r+.5*c.g+.25*c.b,.5*c.r-.5*c.b,-.25*c.r+.5*c.g-.25*c.b); } vec3 iY(vec3 c){ vec3 r=vec3(c.x+c.y-c.z,c.x+c.z,c.x-c.y-c.z); return max(r,0.)/max(1.-max(r.r,max(r.g,r.b)),.004); }
     vec3 H(vec2 u){ vec2 p=u*uRes,c=floor(p-.5)+.5,f=p-c; vec2 w0=f*(-.5+f*(1.-.5*f)),w1=1.+f*f*(-2.5+1.5*f),w2=f*(.5+f*(2.-1.5*f)),w3=f*f*(-.5+.5*f); vec2 w12=w1+w2,o=w2/w12; vec2 a=(c-1.)/uRes,b=(c+o)/uRes,d=(c+2.)/uRes; vec3 r=vec3(0.); r+=texture2D(tH,vec2(b.x,a.y)).rgb*w12.x*w0.y; r+=texture2D(tH,vec2(a.x,b.y)).rgb*w0.x*w12.y; r+=texture2D(tH,b).rgb*w12.x*w12.y; r+=texture2D(tH,vec2(d.x,b.y)).rgb*w3.x*w12.y; r+=texture2D(tH,vec2(b.x,d.y)).rgb*w12.x*w3.y; float w=w12.x*w0.y+w0.x*w12.y+w12.x*w12.y+w3.x*w12.y+w12.x*w3.y; return max(r/w,0.); }
     void main(){ vec2 e=1./uRes; vec3 c=Y(texture2D(tC,vUv).rgb); if(uK>.99){ gl_FragColor=vec4(texture2D(tC,vUv).rgb,1.); return; } float d=1.; vec3 m=vec3(0.),q=vec3(0.),lo=vec3(9.),hi=vec3(-9.); for(int i=-1;i<=1;i++) for(int j=-1;j<=1;j++){ vec2 o=vec2(float(i),float(j))*e; vec3 s=Y(texture2D(tC,vUv+o).rgb); m+=s; q+=s*s; lo=min(lo,s); hi=max(hi,s); d=min(d,texture2D(tDepth,vUv+o).x); }
      m/=9.; vec3 sd=sqrt(max(q/9.-m*m,0.)); vec4 p=uRe*vec4(vec3(vUv,d)*2.-1.,1.); vec2 u=p.xy/p.w*.5+.5; if(u.x<0.||u.y<0.||u.x>1.||u.y>1.||p.w<=0.){ gl_FragColor=vec4(iY(c),1.); return; }
      vec3 h=Y(H(u)); vec3 a=max(lo,m-sd*1.35),b=min(hi,m+sd*1.35); h=clamp(h,a,b); float v=length((u-vUv)*uRes); float k=mix(uK,uK*1.9,smoothstep(2.,24.,v)); gl_FragColor=vec4(iY(mix(h,c,k)),1.); }`, { tC: { value: this.comp.texture }, tH: { value: null }, tDepth: { value: this.rt.depthTexture }, uRe: { value: new THREE.Matrix4() }, uRes: { value: new THREE.Vector2() }, uK: { value: 1 } });
    // 镜头运动模糊：沿每个像素的屏幕位移取样，快门约半帧
    this.mb = new THREE.WebGLRenderTarget(4, 4, { type: hf }); this.pMb = new FS(`varying vec2 vUv; uniform sampler2D tC,tDepth; uniform mat4 uRe; uniform vec2 uRes; uniform float uSh; void main(){ float d=texture2D(tDepth,vUv).x; vec4 p=uRe*vec4(vec3(vUv,d)*2.-1.,1.); vec2 v=(vUv-(p.xy/p.w*.5+.5))*uSh; float l=length(v*uRes); vec3 c=texture2D(tC,vUv).rgb; if(l>.35&&p.w>0.){ v*=min(1.,uRes.y*.03/l); vec3 s=c; for(int i=1;i<=5;i++){ vec2 o=v*(float(i)/10.); s+=texture2D(tC,vUv+o).rgb+texture2D(tC,vUv-o).rgb; } c=s/11.; } gl_FragColor=vec4(c,1.); }`, { tC: { value: null }, tDepth: { value: this.rt.depthTexture }, uRe: this.pTaa.u.uRe, uRes: this.pTaa.u.uRes, uSh: { value: .6 } });
    this.bloom = new UnrealBloomPass(new THREE.Vector2(4, 4), .4, .7, 1.0);
    this.pFin = new FS(`varying vec2 vUv; uniform sampler2D tC,tR; uniform float uExp,uSat,uCon,uVig,uGrain,uT,uFade,uRay,uWarm,uAsp; uniform vec3 uLift,uGain,uPaper; ${NOISE}
     vec3 aces(vec3 x){ const mat3 a=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777); const mat3 b=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602); x=a*x; x=(x*(x+.0245786)-.000090537)/(x*(.983729*x+.432951)+.238081); return clamp(b*x,0.,1.); }
     void main(){ vec2 q=vUv-.5; float r2=dot(q,q); vec2 ca=q*r2*.0035; vec3 c=vec3(texture2D(tC,vUv+ca).r,texture2D(tC,vUv).g,texture2D(tC,vUv-ca).b);
      c+=texture2D(tR,vUv).rgb*uRay; c*=uExp; c*=uGain; c=aces(c); float l=dot(c,vec3(.2126,.7152,.0722)); c=mix(vec3(l),c,uSat);
      c=mix(c,c*c*(3.-2.*c),uCon); c=c+uLift*(1.-c)*(1.-l); c*=1.-uVig*smoothstep(.12,.75,r2*1.6);
      c=pow(max(c,0.),vec3(1./2.2)); c+=(h21(vUv*vec2(1913.,1071.)+fract(uT)*71.)-.5)*uGrain;
      if(uFade>.001){ vec2 p=vec2(vUv.x*uAsp,vUv.y); float n=fbm2(p*2.6+3.)*.75+fbm2(p*11.)*.25; float e=uFade*1.35-.18; float m=smoothstep(e,e-.16,n); m=1.-m; m=smoothstep(0.,1.,m); float edge=smoothstep(.0,.5,m)*smoothstep(1.,.5,m);
        vec3 pap=uPaper*(.94+.1*fbm2(p*38.)+.03*h21(p*900.)); m=clamp(m,0.,1.); c=mix(c,pap,m); c=mix(c,vec3(.07,.06,.055),edge*.75); }
      gl_FragColor=vec4(c,1.); }`, { tC: { value: null }, tR: { value: this.ray.texture }, uExp: { value: 1 }, uSat: { value: 1 }, uCon: { value: .2 }, uVig: { value: .4 }, uGrain: { value: .025 }, uT: { value: 0 }, uFade: { value: 0 }, uRay: { value: 0 }, uWarm: { value: 0 }, uAsp: { value: 1.8 }, uLift: { value: V(0, 0, 0) }, uGain: { value: V(1, 1, 1) }, uPaper: { value: V(.93, .885, .79) } });
    this.aoOn = true; this.dofOn = true;
  }
  size(w, h, pr) {
    const W = Math.max(2, Math.round(w * pr)), H = Math.max(2, Math.round(h * pr)); this.W = W; this.H = H; const h2 = [W >> 1, H >> 1];
    this.rt.setSize(W, H); this.comp.setSize(W, H); this.hist.forEach((t) => t.setSize(W, H)); this.mb.setSize(W, H); this.cut = true; this.pTaa.u.uRes.value.set(W, H); this.dof.setSize(W, H); this.ao.setSize(...h2); this.ao2.setSize(...h2); this.ray.setSize(W >> 2, H >> 2);
    this.bloom.setSize(W, H); this.bloom.resolution.set(W, H); this.pAO.u.uRes.value.set(...h2); this.pDof.u.uRes.value.set(W, H); this.pFin.u.uAsp.value = W / H;
  }
  render(scene, cam, o) {
    const r = this.r; const J = this.taaOn; if (J) { const n = this.fr++ % 16 + 1, hl = (i, b) => { let f = 1, s = 0; while (i > 0) { f /= b; s += f * (i % b); i = Math.floor(i / b); } return s - .5; }; this.cm.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); cam.projectionMatrix.elements[8] += 2 * hl(n, 2) / this.W; cam.projectionMatrix.elements[9] += 2 * hl(n, 3) / this.H; cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert(); }
    r.setRenderTarget(this.rt); r.clear(); r.render(scene, cam);
    for (const p of [this.pAO, this.pBl, this.pDof]) { p.u.uInv.value.copy(cam.projectionMatrixInverse); p.u.uNF.value.set(cam.near, cam.far); }
    if (this.aoOn) {
      this.pAO.u.uPx.value = (this.H / 2) / Math.tan(cam.fov * Math.PI / 360) / 2; this.pAO.u.uRad.value = o.aoR || 1.4; this.pAO.render(r, this.ao);
      this.pBl.u.tA.value = this.ao.texture; this.pBl.u.uDir.value.set(2 / this.W, 0); this.pBl.render(r, this.ao2);
      this.pBl.u.tA.value = this.ao2.texture; this.pBl.u.uDir.value.set(0, 2 / this.H); this.pBl.render(r, this.ao);
    }
    this.pComp.u.uAO.value = this.aoOn ? (o.ao ?? .85) : 0; this.pComp.render(r, this.comp);
    let src = this.comp;
    if (J) { const a = this.hist[this.hi], b = this.hist[this.hi ^= 1], u = this.pTaa.u; u.tH.value = a.texture; u.uRe.value.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse).invert().premultiply(this.pv); u.uK.value = this.cut || o.cut ? 1 : .1; this.pTaa.render(r, b); this.pv.copy(this.cm); if (!this.cut && !o.cut) { this.pMb.u.tC.value = b.texture; this.pMb.render(r, this.mb); } this.still = this.cut; src = this.cut || o.cut ? b : this.mb; this.cut = false; }
    this.pDof.u.tC.value = src.texture; this.pRay.u.tC.value = src.texture;
    if (o.ray > 0) { const s = G.uSunDir.value.clone().multiplyScalar(1e4).add(cam.position).project(cam); const vis = s.z < 1 ? smooth(1.9, .9, Math.max(Math.abs(s.x), Math.abs(s.y))) : 0; this.pFin.u.uRay.value = o.ray * vis; if (vis > 0) { this.pRay.u.uSun.value.set(s.x * .5 + .5, s.y * .5 + .5); this.pRay.render(r, this.ray); } } else this.pFin.u.uRay.value = 0;
    if (this.dofOn && o.aper > 0) { this.pDof.u.uFocus.value = o.focus; this.pDof.u.uAper.value = o.aper; this.pDof.render(r, this.dof); src = this.dof; }
    this.bloom.strength = o.bloom ?? .35; this.bloom.threshold = o.bth ?? 1; this.bloom.radius = o.brad ?? .7;
    this.bloom.render(r, null, src, 0, false);
    const u = this.pFin.u; u.tC.value = src.texture; u.uExp.value = o.exp ?? 1; u.uSat.value = o.sat ?? 1; u.uCon.value = o.con ?? .25; u.uVig.value = o.vig ?? .45; u.uT.value = G.uTime.value; u.uFade.value = o.fade || 0;
    if (o.lift) u.uLift.value.fromArray(o.lift); else u.uLift.value.set(0, 0, 0); if (o.gain) u.uGain.value.fromArray(o.gain); else u.uGain.value.set(1, 1, 1);
    this.pFin.render(r, null);
  }
}

/** 载入材质细节层（Poly Haven，CC0） */
export async function initMaterials(D, N, small) { const S = small ? 512 : 1024, n = D.length; const cv = document.createElement('canvas'); cv.width = cv.height = S; const x = cv.getContext('2d', { willReadFrequently: true }); const mk = async (F) => { const o = new Uint8Array(S * S * 4 * n); for (let i = 0; i < n; i++) { const im = new Image(); im.src = F[i]; await im.decode(); x.drawImage(im, 0, 0, S, S); o.set(x.getImageData(0, 0, S, S).data, i * S * S * 4); } const t = new THREE.DataArrayTexture(o, S, S, n); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true; return t; }; G.uTD.value = await mk(D); G.uTN.value = await mk(N); }
