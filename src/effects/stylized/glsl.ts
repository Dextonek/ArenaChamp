/*! Stylized layers: shader code ported from VFX.LAB (MIT, Copyright (c) 2026 Spellbound Labs). */

/** Path lookup: position, tangent, normal at u in 0..1 from a PathData texture. */
export const G_PATH = /* glsl */ `
uniform highp sampler2D uPathTex; uniform float uClosed;
void pathAt(float u, out vec3 P, out vec3 Tn, out vec3 Nn){
  u = uClosed>.5 ? fract(u) : clamp(u,0.,1.);
  float x=u*255.; float i=min(floor(x),254.); float f=x-i; int i0=int(i);
  P=mix(texelFetch(uPathTex,ivec2(i0,0),0).xyz,texelFetch(uPathTex,ivec2(i0+1,0),0).xyz,f);
  Tn=normalize(mix(texelFetch(uPathTex,ivec2(i0,1),0).xyz,texelFetch(uPathTex,ivec2(i0+1,1),0).xyz,f));
  Nn=normalize(mix(texelFetch(uPathTex,ivec2(i0,2),0).xyz,texelFetch(uPathTex,ivec2(i0+1,2),0).xyz,f));
}`;

/** Periodic value noise, fbm and cells (periodic in x so patterns wrap seamlessly around rings and columns). */
export const G_NOISE = /* glsl */ `
float h21(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float vnP(vec2 p,float per){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
  float x0=mod(i.x,per),x1=mod(i.x+1.,per);
  return mix(mix(h21(vec2(x0,i.y)),h21(vec2(x1,i.y)),f.x),mix(h21(vec2(x0,i.y+1.)),h21(vec2(x1,i.y+1.)),f.x),f.y); }
float fbmP(vec2 p,float per){ float a=.5,s=0.; for(int i=0;i<4;i++){ s+=a*vnP(p,per); p*=2.; p.y+=7.3; per*=2.; a*=.5; } return s/.9375; }
float voroP(vec2 p,float per){ vec2 i=floor(p),f=fract(p); float md=1.;
  for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++){ vec2 g=vec2(float(x),float(y)); vec2 c=i+g; c.x=mod(c.x,per);
    vec2 o=vec2(h21(c),h21(c+19.7)); md=min(md,length(g+o-f)); }
  return md; }`;

/**
 * The stylized surface: a moving noise pattern cut by a dissolve threshold (it burns away like paper), its value
 * stepped into flat bands, colour from the ramp, a lit edge where it is cut and a white core where it is densest.
 * Output is premultiplied; alpha 0 = additive (see fxMaterial).
 */
export const G_SURF = /* glsl */ `
uniform sampler2D uRamp;
uniform float uTime,uT,uPer,uPer2,uDistort,uCut,uFill,uSoft,uEdgeBoost,uEdgeW,uCore,uCoreThr,uBands,uIntensity,uAdditive,uAlpha,uSkew,uContrast;
uniform vec2 uTile,uScroll,uTile2,uScroll2; uniform int uNoiseType,uGradMap;
${G_NOISE}
float ln(float d,float w){ return 1.-smoothstep(w*.45,w,abs(d)); }
float sigil(vec2 q){
  float N=max(3.,uPer); float r=q.y; float sx=fract(q.x); float th=(sx-.5)*6.28318/N; float ap=cos(3.14159/N);
  float s=0.;
  s=max(s,ln(r-.965,.022)); s=max(s,ln(r-.84,.014)); s=max(s,ln(r-.47,.014)); s=max(s,ln(r-.2,.016));
  float band=step(.865,r)*step(r,.94);
  float cell=floor(mod(q.x,N)*7.);
  s=max(s,band*step(.42,h21(vec2(cell,3.)))*step(.18,fract(q.x*7.))*step(fract(q.x*7.),.82)*.9);
  float d1=r*cos(th)-.84*ap; s=max(s,ln(d1,.014)*step(r,.85));
  float th2=(fract(q.x+.5)-.5)*6.28318/N; float d2=r*cos(th2)-.84*ap; s=max(s,ln(d2,.014)*step(r,.85));
  float d3=r*cos(th2)-.47*ap; s=max(s,ln(d3,.012)*step(r,.48));
  vec2 gp=vec2(th*r,r-.655); s=max(s,ln(length(gp)-.055,.014)); s=max(s,1.-smoothstep(.012,.022,length(gp)));
  s=max(s,(1.-smoothstep(.0,.02,abs(th2*r)))*step(.2,r)*step(r,.47)*.8);
  return s; }
float pattern(vec2 q){
  if(uNoiseType==0){ float n=fbmP(q,uPer); return smoothstep(.5-.5/uContrast,.5+.5/uContrast,n); }
  if(uNoiseType==1){ float n=fbmP(q,uPer); n=1.-abs(2.*n-1.); n*=n; return smoothstep(.5-.5/uContrast,.5+.5/uContrast,n); }
  if(uNoiseType==2){ float v=voroP(q,uPer); return clamp(pow(clamp(1.-v,0.,1.),uContrast),0.,1.); }
  if(uNoiseType==3) return sigil(q);
  if(uNoiseType==5){ float n=vnP(vec2(q.x*4.,q.y*.22),uPer*4.)*.65+vnP(vec2(q.x*9.,q.y*.5+3.1),uPer*9.)*.35; return smoothstep(.5-.5/uContrast,.5+.5/uContrast,n*n*1.7); }
  if(uNoiseType==6){ float n=.5+.5*sin(6.28318*(q.y+.25*sin(6.28318*q.x)+.45*fbmP(q,uPer))); return smoothstep(.5-.5/uContrast,.5+.5/uContrast,n); }
  if(uNoiseType==7){ vec2 id=floor(q); id.x=mod(id.x,uPer); vec2 f=fract(q)-.5; float r=.14+.34*h21(id+3.7); return 1.-smoothstep(r*(1.-.6/uContrast),r,length(f)); }
  return 1.; }
vec4 stylize(vec2 uv,float mask,float dissolve,float lifeCoord){
  uv.x+=uv.y*uSkew;
  vec2 q=uv*uTile-uTime*uScroll;
  if(uDistort>0.){ float dn=fbmP(uv*uTile2-uTime*uScroll2,uPer2); q+=(dn-.5)*uDistort; }
  float n=pattern(q);
  float v=mix(n,1.,uFill)*mask;
  float thr=mix(max(uCut,uSoft+.002),1.+uSoft,clamp(dissolve,0.,1.));
  float a=smoothstep(thr-uSoft,thr+uSoft,v);
  float vr=clamp((v-thr)/max(.001,1.-thr),0.,1.);
  float vb=uBands>.5 ? floor(vr*uBands+.5)/uBands : vr;
  float gc=uGradMap==0 ? lifeCoord : (uGradMap==1 ? vb : uv.y);
  vec3 col=texture2D(uRamp,vec2(clamp(gc,.01,.99),.25)).rgb;
  float ga=texture2D(uRamp,vec2(clamp(lifeCoord,.01,.99),.25)).a;
  float edge=1.-smoothstep(thr+uSoft,thr+uSoft+uEdgeW+.0001,v);
  col*=1.+uEdgeBoost*edge;
  float core=smoothstep(uCoreThr,uCoreThr+max(uSoft,.015),vr);
  col=mix(col,vec3(1.),core*uCore);
  a*=ga*uAlpha;
  return vec4(col*uIntensity*a,a*(1.-uAdditive));
}`;
