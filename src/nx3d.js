/* LARES, the drawings in true 3D: the knot (its logo) and the armillary sphere (its head), drawn live with WebGL.
   The light is the light Phaistos's gold is rendered in (phaistos/gold_render.py): a large soft window at the upper left, a rim light
   at the right, a light from above, a dark floor (the dark in a reflection is what makes gold read as gold), gold's own reflectance
   that pales at a glancing angle, gold seen in gold deepening, and a strip light that passes across it to make it glisten.
   Nothing here runs by itself for long: every scene stops after 30 seconds untouched (12 on a touch screen) and when hidden. */
(function () {
"use strict";
var W = window, D = document;

/* ---------------- the light, the metal, the enamel, the pearl (shared by both drawings) ---------------- */
var LIB = [
"precision highp float;",
"uniform vec4 uArc[8];uniform float uArcS[8];",
"uniform vec2 uRes;uniform float uT,uFoc,uNight,uSweep,uPx,uCon,uLift;uniform vec3 uCP,uCF,uCR,uCU,uKey,uF0,uPale,uEn,uEnHi,uPearl,uGlow,uWave;",
"const vec3 WARM=vec3(1.0,0.96,0.9);",
/* a light as the metal and the stone see it: a softbox, flat across its face and with a firm edge, in a faint glow. It was a soft round glow,
   which blurred every reflection in the gold. Her words (3 December 2026): "Please sharpen the metal and add some more depth and definition to
   the 3D drawing so that it does not look so fake and blurry." */
"float lobe(vec3 R,vec3 d,float w,float s){float a=acos(clamp(dot(R,d),-1.0,1.0))/w;a*=a;return s*(0.78*exp(-a*a)+0.22*exp(-a));}",
/* R: the direction a surface reflects, in the view's axes (x right, y down, z toward her) */
"vec3 envK(vec3 R,float kk){float sky=(0.3+0.75*clamp(-R.y*0.6+0.45,0.0,1.0))*(1.0-0.24*uCon);",
"  float fl=R.y>0.15?(0.22+0.3*exp(-pow((R.y-0.15)/0.3,2.0)))*(1.0-0.42*uCon):1.0;",
"  float key=kk*lobe(R,uKey,0.62-0.18*uCon,3.6+3.0*uCon),rim=lobe(R,vec3(0.8537,-0.2511,0.4561),0.22-0.05*uCon,2.2+1.3*uCon),top=lobe(R,vec3(0.1009,-0.9583,0.3026),0.3,1.3);",
"  float strip=0.0;if(uSweep>-5.0)strip=5.5*exp(-pow((R.x-uSweep)/0.075,2.0))*clamp(1.0-abs(R.y+0.15)/0.9,0.0,1.0);",
"  float front=lobe(R,vec3(0.0,-0.28,0.96),0.42,1.25)*(1.0-0.35*uCon);",
"  vec3 e=vec3((sky+key+rim+top+strip+front)*fl)*WARM;",
"  return mix(e,e*0.62+uGlow*lobe(R,vec3(-0.86,0.12,0.49),0.55,1.7),uNight);}",
"vec3 env(vec3 R){return envK(R,1.0);}",
"vec3 toV(vec3 w){return vec3(dot(w,uCR),-dot(w,uCU),-dot(w,uCF));}",
"vec3 gold(vec3 n,vec3 rd,float rough,float ao){vec3 N=toV(n),V=toV(-rd);float nv=clamp(dot(N,V),0.0,1.0);",
"  vec3 R=normalize(mix(toV(reflect(rd,n)),N,rough));vec3 E=env(R);vec3 F=uF0+(uPale-uF0)*pow(1.0-nv,5.0)*0.6;",
"  float lum=clamp((E.r+E.g+E.b)/9.0,0.0,1.0);return E*pow(max(F,vec3(1e-4)),vec3(1.0+0.75*(1.0-lum)))*ao*(0.82+uLift);}",
"vec3 lacq(vec3 n,vec3 rd,vec3 alb,float ao,float gl){vec3 N=toV(n),V=toV(-rd);float nv=clamp(dot(N,V),0.0,1.0);",
"  vec3 E=env(toV(reflect(rd,n)));float dif=clamp(dot(N,uKey),0.0,1.0);float fr=pow(1.0-nv,5.0);",
"  return (alb*(0.30+0.80*dif)+(0.045+0.6*fr)*E*0.35*gl)*ao;}",
"vec3 pearl(vec3 n,vec3 rd,float ao){vec3 N=toV(n),V=toV(-rd);float nv=clamp(dot(N,V),0.0,1.0);",
"  vec3 c=lacq(n,rd,uPearl,ao,1.15);c+=mix(vec3(0.05,0.06,0.13),vec3(0.11,0.07,0.08),0.5+0.5*N.x)*pow(1.0-nv,1.6)*ao;return c;}",
"vec3 fin(vec3 c){vec3 k=max(c-0.78,0.0);c=min(c,vec3(0.78))+k/(1.0+k*1.4);c=pow(clamp(c,0.0,1.0),vec3(0.4545));return mix(c,c*c*(3.0-2.0*c),0.22);}",
"float hash(vec3 p){p=fract(p*0.3183099+0.1);p*=17.0;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}",
"float vnoise(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.0-2.0*f);",
"  return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),",
"             mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.y),f.z);}",
"float smin(float a,float b,float k){float h=clamp(0.5+0.5*(b-a)/k,0.0,1.0);return mix(b,a,h)-k*h*(1.0-h);}",
"float cap(vec3 p,vec3 a,vec3 b,float r){vec3 pa=p-a,ba=b-a;float h=clamp(dot(pa,ba)/dot(ba,ba),0.0,1.0);return length(pa-ba*h)-r;}",
"float ell(vec3 p,vec3 r){float k0=length(p/r),k1=length(p/(r*r));return k0*(k0-1.0)/max(k1,1e-5);}",
/* the knot, in its own units (the draft's 120 by 120 plan): two loops, each the draft's rounded band, woven over and under.
   Her words (3 December 2026): "The logo looks too thin and flat, I want you to make it thicker instead of the flat sharp look." So each band is
   now a full, rounded bar of gold (19.4 wide and 16 deep, its edges rounded to 6.5, where it was a ribbon 16.4 wide and 9 deep with edges of 2.7),
   widened outward on a line 26.5 from its middle so the window for the heart stays as it was; and it rises over the other loop and dips under it
   in one smooth swell (wv), where before it bent at hard creases that showed as dark, flat patches */
/* her words again (3 December 2026): "I also want you to make the links thicker on the logo, it still looks slightly too thin." So each band is
   now 24 wide and 19.2 deep, its edges rounded to 7.8 (it was 19.4 by 16, rounded to 6.5), on a line 28.8 from its middle (26.5 before), and it
   rises and dips by 13 (10 before). The numbers were worked out first (scratch tool bands.js): the two loops still never pass through each other,
   the gap where one passes over the other is 3.1 (2.3 before), the window for the heart stays 16.8 from the middle, and the whole knot reaches
   72.8 from its middle (68.2 before), so the camera draws back by the same share and the knot fills its frame as it did */
/* in the sphere (THIN) the loops are slimmer, so that the sapphire at its heart shows. Her words (3 December 2026): "the links are too chunky
   inside of the sphere so I can't properly see the sapphire". There each band is 16.8 across and 13.6 deep (24 and 19.2 in the logo), the window
   for the stone reaches 20.4 from the middle (16.8 in the logo), and where one loop passes over the other the gap between them is 4.35 (3.08 in
   the logo). The logo keeps its thicker loops, as she asked for them there. */
"#ifdef THIN",
"const float KH=9.5,KW=8.4,KT=6.8,KR=5.4,KC=28.8;",
"#else",
"const float KH=13.0,KW=12.0,KT=9.6,KR=7.8,KC=28.8;",
"#endif",
"float seg2(vec2 p,vec2 a,vec2 b){vec2 pa=p-a,ba=b-a;float h=clamp(dot(pa,ba)/dot(ba,ba),0.0,1.0);return length(pa-ba*h);}",
"float box2(vec2 w,vec2 b,float r){vec2 d=abs(w)-b+r;return length(max(d,0.0))+min(max(d.x,d.y),0.0)-r;}",
/* a jeweller's bar with rounded edges, a fine channel cut along its crown; it rises over the other loop and dips under it in turn */
"float wv(float t){t=clamp(t,-1.0,1.0);return t*(1.5-0.5*t*t);}",
"float kBand(vec3 p,float s){vec2 q=s>0.0?p.xy:p.yx;float dc=seg2(q,vec2(0.0,-32.0),vec2(0.0,32.0))-KC;",
"  float zc=-s*KH*wv(p.x/KC)*wv(p.y/KC);vec2 w=vec2(dc,p.z-zc);",
"  float b=box2(w,vec2(KW,KT),KR);float ch=box2(w-vec2(0.0,KT),vec2(1.15,1.35),0.45);",
"  return max(b,-ch)*0.84;}",
/* the heart turns on its own pivot inside the knot (jr: the cosine and sine of its turn against the gold). hs: the heart's own motion inside the
   gold, as the heart of Ingenium's seal moves (x: its lift toward her; y: its beat, the size of the stone; z and w: the cosine and sine, negated,
   of its slow turn in its own plane, against the loops) */
"vec3 hrt(vec3 p,vec2 jr){return vec3(jr.x*p.x-jr.y*p.z,p.y,jr.y*p.x+jr.x*p.z);}",
"vec3 hrt2(vec3 p,vec2 jr,vec4 hs){vec3 q=hrt(p-vec3(0.0,0.0,hs.x),jr);return vec3(hs.z*q.x-hs.w*q.y,hs.w*q.x+hs.z*q.y,q.z);}",
"float knotD(vec3 p){return min(kBand(p,1.0),kBand(p,-1.0));}",
/* ---------------- the heart: a cut sapphire ----------------
   Her words (3 December 2026): "remove the gold outline from sapphire and actually make it a real sapphire gemstone with the rough cut shape,
   depth and definition of a real sapphire gemstone. I want it to be a real life 3D animated clickable gemstone sapphire button inside of the logo
   with its own sparkles and animation similar to the one from the Adamas page in Ingenium". She asked in the same words for the old stone's gold
   specks back; seen in the cut stone, her words were: "Please remove the gold specks they are making the sapphire gem look cheap, it only looked
   good with the other shape." So the stone is clear, with no specks. The bezel is gone, and the stone is cut and traced as Ingenium's Adamas diamond is (R292): a round brilliant of 73 facets (its table, and nine
   sets of eight), each ray that meets it reflecting by Fresnel's law, refracting in at sapphire's index (1.77, where a diamond's is 2.42), running
   inside from facet to facet and leaving where it can, its colour deepening the farther it runs (so the stone is deep at its edges and bright
   where the light comes back through its crown). Its pavilion is cut deeper than a diamond's (43 degrees, not 40.75), as sapphires are cut, so the
   light its crown lets in comes back out of it. The stone faces her, its table toward her, girdle 14.6 across from its middle (16.4 at its full beat, inside
   the window of 16.8 at every angle it turns), its middle 3 toward her from the knot's plane. A light passed through it every few seconds and when it
   was pressed, as in Adamas, until she asked for it to go (4 December 2026: "I don't likw the greyish bright light that gets applied to the
   sapphire when I click on it"): none passes now (uGF is always none). Its sparkles are drawn after it (uSp). */
"const float RG=14.6,GZ=3.0,GT=0.31,GN=1.77;",
"const vec4 G0=vec4(0.566406,0.824126,0.0,0.576296),G1=vec4(0.338603,0.930418,0.140254,0.482675),G2=vec4(0.643453,0.75471,0.127991,0.665116),G3=vec4(0.545493,0.75471,0.364487,0.665116),",
"  G4=vec4(1.0,0.0,0.0,1.0),G5=vec4(0.92388,0.0,0.382683,1.0),G6=vec4(0.681998,-0.731354,0.0,0.690775),G7=vec4(0.681311,-0.71934,0.135521,0.70329),G8=vec4(0.577587,-0.71934,0.385932,0.70329);",
/* her words (3 December 2026), on seeing the cut stone turn: "I want the sapphire to be round instead of this shape"; and, asked which round
   stone, "I want to see them all as options". So the stone is drawn in one of three round shapes, chosen when the drawing's program is made
   (STONE), so that each program holds only its own stone: 1, a smooth round dome, a lens when seen from the side; 2, the cut stone made fully
   round: the same crown, a girdle that is a true circle, and a back of three tiers of facets rounded as a lens, with a small flat at its bottom
   and no point; 3, a round ball of 114 facets. 0 is the round brilliant, as the Adamas stone is cut. None has specks (her answer: "No specks").
   4 is one more choice she asked for afterwards, the galaxy ball: the same ball holding small twinkling stars. Her words
   (3 December 2026): "I also want to see the option of the gold specks added to the ball and without and have those added as alternate options
   for the sapphire as well", and then "Instead of gold specs, maybe make them into galaxy rays and sparkles or something of that nature on the
   sapphire inside of the logo". It first held a six-rayed star as well, which she then asked to take out: "I want you to remove those white
   lines from the ball please". The ball is the stone shown unless another is chosen (her words: "I want the sapphire to have the faceted ball
   set as the default but I want the other options to be added in as alternative options for me to choose from in the app"). */
"#ifndef STONE",
"#define STONE 3",
"#endif",
"uniform vec4 uGF;uniform vec3 uSig;",
"const float HD=0.5,BOT=0.585,RB=0.98;",
"const vec4 B0=vec4(0.90763,-0.419772,0.0,0.944207),B1=vec4(0.83854,-0.419772,0.347335,0.944207),B2=vec4(0.582846,-0.80427,0.115935,0.775757),B3=vec4(0.494113,-0.80427,0.330156,0.775757),B4=vec4(0.28945,-0.957193,0.0,0.660285),B5=vec4(0.267417,-0.957193,0.110768,0.660285);",
"const vec4 S0=vec4(0.382683,0.92388,0.0,0.98),S1=vec4(0.353553,0.92388,0.146447,0.98),S2=vec4(0.69352,0.707107,0.13795,0.98),S3=vec4(0.587938,0.707107,0.392847,0.98),S4=vec4(0.92388,0.382683,0.0,0.98),S5=vec4(0.853553,0.382683,0.353553,0.98),S6=vec4(0.980785,0.0,0.19509,0.98),",
"  S7=vec4(0.83147,0.0,0.55557,0.98),S8=vec4(0.92388,-0.382683,0.0,0.98),S9=vec4(0.853553,-0.382683,0.353553,0.98),S10=vec4(0.69352,-0.707107,0.13795,0.98),S11=vec4(0.587938,-0.707107,0.392847,0.98),S12=vec4(0.382683,-0.92388,0.0,0.98),S13=vec4(0.353553,-0.92388,0.146447,0.98);",
/* from the knot's units to the stone's own (its girdle's radius 1, its table up, toward her): its pivot is its own middle */
"vec3 gdir(vec3 v,vec2 jr,vec4 hs){vec3 q=hrt(v,jr);q=vec3(hs.z*q.x-hs.w*q.y,hs.w*q.x+hs.z*q.y,q.z);return vec3(q.x,q.z,-q.y);}",
"vec3 gdirI(vec3 g,vec2 jr,vec4 hs){vec3 q=vec3(g.x,-g.z,g.y);q=vec3(hs.z*q.x+hs.w*q.y,-hs.w*q.x+hs.z*q.y,q.z);return vec3(jr.x*q.x+jr.y*q.z,q.y,-jr.y*q.x+jr.x*q.z);}",
"vec3 gq(vec3 p,vec2 jr,vec4 hs){return gdir(p-vec3(0.0,0.0,GZ+hs.x),jr,hs)/(RG*hs.y);}",
"vec3 r45(vec3 n){return vec3(0.70710678*(n.x-n.z),n.y,0.70710678*(n.x+n.z));}",
"float gmx(vec3 g,vec4 G,float d){vec3 n=G.xyz;for(int k=0;k<8;k++){d=max(d,dot(n,g)-G.w);n=r45(n);}return d;}",
"float gemS(vec3 g){float d;",
"#if STONE==3",
"  d=abs(g.y)-RB;d=gmx(g,S0,d);d=gmx(g,S1,d);d=gmx(g,S2,d);d=gmx(g,S3,d);d=gmx(g,S4,d);d=gmx(g,S5,d);d=gmx(g,S6,d);",
"  d=gmx(g,S7,d);d=gmx(g,S8,d);d=gmx(g,S9,d);d=gmx(g,S10,d);d=gmx(g,S11,d);d=gmx(g,S12,d);d=gmx(g,S13,d);",
"#elif STONE==2",
"  d=max(max(g.y-GT,-g.y-BOT),length(g.xz)-1.0);d=gmx(g,G0,d);d=gmx(g,G1,d);d=gmx(g,G2,d);d=gmx(g,G3,d);",
"  d=gmx(g,B0,d);d=gmx(g,B1,d);d=gmx(g,B2,d);d=gmx(g,B3,d);d=gmx(g,B4,d);d=gmx(g,B5,d);",
"#elif STONE==1",
"  d=ell(g,vec3(1.0,HD,1.0));",
"#else",
"  d=g.y-GT;d=gmx(g,G0,d);d=gmx(g,G1,d);d=gmx(g,G2,d);d=gmx(g,G3,d);d=gmx(g,G4,d);d=gmx(g,G5,d);d=gmx(g,G6,d);d=gmx(g,G7,d);d=gmx(g,G8,d);",
"#endif",
"  return d;}",
/* its distance, for the march (outside its sphere, the sphere's) */
"float gemD(vec3 p,vec2 jr,vec4 hs){float s=RG*hs.y;float r=length(p-vec3(0.0,0.0,GZ+hs.x));if(r>s*1.3)return r-s*1.06;return gemS(gq(p,jr,hs))*s;}",
/* a ray through the stone, as R292 traces it: where it enters (tn, through the facet nn) and where it leaves (tf, through nf) */
/* one flat face (its direction n, its distance pw from the middle) met by the ray */
"void cpl(vec3 ro,vec3 rd,vec3 n,float pw,inout float tn,inout float tf,inout vec3 nn,inout vec3 nf){float dn=dot(n,rd);float ds=pw-dot(n,ro);",
"  if(abs(dn)>1e-6){float t=ds/dn;if(dn<0.0){if(t>tn){tn=t;nn=n;}}else if(t<tf){tf=t;nf=n;}}else if(ds<0.0)tn=1e9;}",
"void cvg(vec3 ro,vec3 rd,vec4 G,inout float tn,inout float tf,inout vec3 nn,inout vec3 nf){vec3 n=G.xyz;for(int k=0;k<8;k++){cpl(ro,rd,n,G.w,tn,tf,nn,nf);n=r45(n);}}",
/* the round girdle: a cylinder of radius 1 about the stone's upright */
"void ccy(vec3 ro,vec3 rd,inout float tn,inout float tf,inout vec3 nn,inout vec3 nf){float a=dot(rd.xz,rd.xz),b=dot(ro.xz,rd.xz),c=dot(ro.xz,ro.xz)-1.0;",
"  if(a<1e-9){if(c>0.0)tn=1e9;return;}float h=b*b-a*c;if(h<0.0){tn=1e9;return;}h=sqrt(h);float t0=(-b-h)/a,t1=(-b+h)/a;",
"  if(t0>tn){tn=t0;vec2 q=ro.xz+rd.xz*t0;nn=normalize(vec3(q.x,0.0,q.y));}if(t1<tf){tf=t1;vec2 q=ro.xz+rd.xz*t1;nf=normalize(vec3(q.x,0.0,q.y));}}",
/* the smooth dome: round from the front (radius 1), HD deep on each side of its girdle */
"void cel(vec3 ro,vec3 rd,inout float tn,inout float tf,inout vec3 nn,inout vec3 nf){vec3 k=vec3(1.0,1.0/HD,1.0);vec3 o=ro*k,e=rd*k;float a=dot(e,e),b=dot(o,e),c=dot(o,o)-1.0;",
"  float h=b*b-a*c;if(h<0.0){tn=1e9;return;}h=sqrt(h);float t0=(-b-h)/a,t1=(-b+h)/a;k*=k;",
"  if(t0>tn){tn=t0;nn=normalize((ro+rd*t0)*k);}if(t1<tf){tf=t1;nf=normalize((ro+rd*t1)*k);}}",
"void cvx(vec3 ro,vec3 rd,out float tn,out float tf,out vec3 nn,out vec3 nf){tn=-1e9;tf=1e9;nn=vec3(0.0,1.0,0.0);nf=nn;",
"#if STONE==3",
"  cpl(ro,rd,vec3(0.0,1.0,0.0),RB,tn,tf,nn,nf);cpl(ro,rd,vec3(0.0,-1.0,0.0),RB,tn,tf,nn,nf);",
"  cvg(ro,rd,S0,tn,tf,nn,nf);cvg(ro,rd,S1,tn,tf,nn,nf);cvg(ro,rd,S2,tn,tf,nn,nf);cvg(ro,rd,S3,tn,tf,nn,nf);cvg(ro,rd,S4,tn,tf,nn,nf);cvg(ro,rd,S5,tn,tf,nn,nf);cvg(ro,rd,S6,tn,tf,nn,nf);",
"  cvg(ro,rd,S7,tn,tf,nn,nf);cvg(ro,rd,S8,tn,tf,nn,nf);cvg(ro,rd,S9,tn,tf,nn,nf);cvg(ro,rd,S10,tn,tf,nn,nf);cvg(ro,rd,S11,tn,tf,nn,nf);cvg(ro,rd,S12,tn,tf,nn,nf);cvg(ro,rd,S13,tn,tf,nn,nf);",
"#elif STONE==2",
"  cpl(ro,rd,vec3(0.0,1.0,0.0),GT,tn,tf,nn,nf);cpl(ro,rd,vec3(0.0,-1.0,0.0),BOT,tn,tf,nn,nf);ccy(ro,rd,tn,tf,nn,nf);",
"  cvg(ro,rd,G0,tn,tf,nn,nf);cvg(ro,rd,G1,tn,tf,nn,nf);cvg(ro,rd,G2,tn,tf,nn,nf);cvg(ro,rd,G3,tn,tf,nn,nf);",
"  cvg(ro,rd,B0,tn,tf,nn,nf);cvg(ro,rd,B1,tn,tf,nn,nf);cvg(ro,rd,B2,tn,tf,nn,nf);cvg(ro,rd,B3,tn,tf,nn,nf);cvg(ro,rd,B4,tn,tf,nn,nf);cvg(ro,rd,B5,tn,tf,nn,nf);",
"#elif STONE==1",
"  cel(ro,rd,tn,tf,nn,nf);",
"#else",
"  cpl(ro,rd,vec3(0.0,1.0,0.0),GT,tn,tf,nn,nf);",
"  cvg(ro,rd,G0,tn,tf,nn,nf);cvg(ro,rd,G1,tn,tf,nn,nf);cvg(ro,rd,G2,tn,tf,nn,nf);cvg(ro,rd,G3,tn,tf,nn,nf);cvg(ro,rd,G4,tn,tf,nn,nf);",
"  cvg(ro,rd,G5,tn,tf,nn,nf);cvg(ro,rd,G6,tn,tf,nn,nf);cvg(ro,rd,G7,tn,tf,nn,nf);cvg(ro,rd,G8,tn,tf,nn,nf);",
"#endif",
"}",
/* the facet a point lies on (or nearest to, beside the stone's edge) */
"void gnx(vec3 g,vec4 G,inout float b,inout vec3 bn){vec3 n=G.xyz;for(int k=0;k<8;k++){float v=dot(n,g)-G.w;if(v>b){b=v;bn=n;}n=r45(n);}}",
"vec3 gemN(vec3 g){",
"#if STONE==1",
"  return normalize(g*vec3(1.0,1.0/(HD*HD),1.0));",
"#else",
"  float b;vec3 bn;",
"#if STONE==3",
"  b=g.y-RB;bn=vec3(0.0,1.0,0.0);if(-g.y-RB>b){b=-g.y-RB;bn=vec3(0.0,-1.0,0.0);}",
"  gnx(g,S0,b,bn);gnx(g,S1,b,bn);gnx(g,S2,b,bn);gnx(g,S3,b,bn);gnx(g,S4,b,bn);gnx(g,S5,b,bn);gnx(g,S6,b,bn);",
"  gnx(g,S7,b,bn);gnx(g,S8,b,bn);gnx(g,S9,b,bn);gnx(g,S10,b,bn);gnx(g,S11,b,bn);gnx(g,S12,b,bn);gnx(g,S13,b,bn);",
"#elif STONE==2",
"  b=g.y-GT;bn=vec3(0.0,1.0,0.0);if(-g.y-BOT>b){b=-g.y-BOT;bn=vec3(0.0,-1.0,0.0);}",
"  float cy=length(g.xz)-1.0;if(cy>b){b=cy;bn=vec3(g.x,0.0,g.z)/max(length(g.xz),1e-6);}",
"  gnx(g,G0,b,bn);gnx(g,G1,b,bn);gnx(g,G2,b,bn);gnx(g,G3,b,bn);gnx(g,B0,b,bn);gnx(g,B1,b,bn);gnx(g,B2,b,bn);gnx(g,B3,b,bn);gnx(g,B4,b,bn);gnx(g,B5,b,bn);",
"#else",
"  b=g.y-GT;bn=vec3(0.0,1.0,0.0);gnx(g,G0,b,bn);gnx(g,G1,b,bn);gnx(g,G2,b,bn);gnx(g,G3,b,bn);gnx(g,G4,b,bn);gnx(g,G5,b,bn);gnx(g,G6,b,bn);gnx(g,G7,b,bn);gnx(g,G8,b,bn);",
"#endif",
"  return bn;",
"#endif",
"}",
"float gfr(float c){return 0.077+0.923*pow(1.0-clamp(c,0.0,1.0),5.0);}",
/* the room as the stone sees it: the gold's room, dimmed (a cut stone shows mostly the dark of a room, and its lights, and that contrast is what
   makes it read as a stone and not as glass), the key light small and hard, and small hard lights round it (as R292's), which a cut stone needs
   to sparkle as it turns; and the light that passes through it (uGF: its direction, in the view's axes, and its strength) */
"vec3 gemEnvK(vec3 R,float kk){vec3 e=envK(R,kk)*0.3;",
"  float s=13.0*smoothstep(0.9916,0.996,dot(R,uKey))+lobe(R,vec3(-0.3995,-0.7990,0.4494),0.07,9.5)+lobe(R,vec3(0.5199,-0.6998,0.4899),0.06,7.4)+lobe(R,vec3(0.6597,-0.3599,-0.6597),0.06,6.8)",
"    +lobe(R,vec3(-0.6991,-0.3396,-0.6292),0.07,6.8)+lobe(R,vec3(0.0800,-0.5803,-0.8104),0.06,6.1)+lobe(R,vec3(-0.8521,0.1504,0.5013),0.05,4.7);",
"  e+=s*WARM;if(uGF.w>0.001)e+=uGF.w*16.0*vec3(1.0,0.97,0.93)*lobe(R,uGF.xyz,0.30,1.0);return e;}",
"vec3 gemEnv(vec3 R){return gemEnvK(R,1.0);}",
"vec3 g2w(vec3 g);",
/* the galaxy (kind 4 only): small stars at every depth inside the ball, white touched with blue, each twinkling on its own clock (uT).
   p, d, L: where the ray enters the stone, its way inside and how far it runs, in the stone's own units */
"#ifdef GALAXY",
"const float CS=5.0;",
"vec3 stars(vec3 p,vec3 d,float L){vec3 s=vec3(0.0),lc=vec3(-999.0);float t=0.02;L=min(L,1.8);",
"  for(int i=0;i<20;i++){if(t>L)break;vec3 ce=floor((p+d*t)*CS);",
"    if(any(notEqual(ce,lc))){lc=ce;if(hash(ce+0.5)>0.86){vec3 c0=(ce+0.2+0.6*vec3(hash(ce+1.7),hash(ce+3.1),hash(ce+5.3)))/CS;vec3 w=c0-p;float tc=dot(w,d);",
"      if(tc>0.0&&tc<L){float r=length(w-d*tc)*CS,h2=hash(ce+9.0),rr=0.045+0.05*h2,tw=0.5+0.5*sin(uT*(1.3+2.2*h2)+h2*31.0);",
"        s+=vec3(0.84,0.9,1.0)*(exp(-r*r/(rr*rr))*1.5+exp(-r/(rr*3.2))*0.16)*(0.3+0.7*tw)*exp(-uSig*tc*0.45);}}}",
"    t+=0.5/CS;}",
"  return s;}",
"#endif",
/* the stone: g, the point (on it, or beside its edge) and dg, the ray's way, in the stone's own units */
"vec3 gemShade(vec3 g,vec3 dg){vec3 nn=gemN(g);float F=gfr(-dot(dg,nn));",
"  vec3 col=F*gemEnvK(toV(g2w(reflect(dg,nn))),0.0);vec3 d=refract(dg,nn,1.0/GN);if(dot(d,d)<0.5)return col;",
"  vec3 thr=vec3(1.0-F),p=g,m=nn,n0;float tn,tf;",
"  for(int k=0;k<4;k++){cvx(p+d*0.001,d,tn,tf,n0,m);float L=max(tf,0.0)+0.001;",
"#ifdef GALAXY",
"    if(k==0)col+=thr*stars(p,d,L);",
"#endif",
"    thr*=exp(-uSig*L);p+=d*L;",
"    vec3 t=refract(d,-m,GN);if(dot(t,t)>0.0){float Fo=gfr(dot(t,m));col+=thr*(1.0-Fo)*gemEnv(toV(g2w(t)));thr*=Fo;}",
"    d=reflect(d,-m);if(max(thr.r,max(thr.g,thr.b))<0.02)break;}",
"  col+=thr*gemEnv(toV(g2w(d)))*0.4;",
/* while the light passes, the whole stone is lit from within */
"  col+=uGF.w*(1.0-F)*exp(-uSig*0.55)*vec3(0.95,0.97,1.0)*1.4;",
"  return col;}",
/* a sparkle: Ingenium's four-pointed star, soft (d: from its middle, in pixels; r: its reach) */
"float star(vec2 d,float r){vec2 a=abs(d)/r;float v=sqrt(a.x)+sqrt(a.y);return (1.0-smoothstep(0.0,1.0,v))*0.9+exp(-dot(a,a)*30.0)*0.6;}",
/* lapis lazuli: deep ultramarine, clouded, a pale vein now and then, and the gold of pyrite in tiny flecks */
"float fbm(vec3 x){float a=0.0,w=0.5;mat3 m=mat3(0.8,0.6,0.0,-0.6,0.8,0.0,0.0,0.0,1.0)*mat3(1.0,0.0,0.0,0.0,0.8,0.6,0.0,-0.6,0.8);for(int i=0;i<4;i++){a+=w*vnoise(x);x=m*x*2.03+1.7;w*=0.5;}return a;}",
"vec3 lapis(vec3 k,vec3 n,vec3 rd,float ao){float m=fbm(k*0.16);",
"  vec3 alb=mix(uEn,uEnHi,smoothstep(0.32,0.82,m));float vein=smoothstep(0.90,0.99,vnoise(k*vec3(0.5,0.18,0.5)+7.0));",
"  alb=mix(alb,vec3(0.42,0.47,0.62),vein*0.4);vec3 c=lacq(n,rd,alb,ao,1.35);",
"  vec3 kc=k*1.15,ce=floor(kc),fr=fract(kc);vec3 c0=vec3(hash(ce+1.7),hash(ce+3.1),hash(ce+5.3))*0.6+0.2;",
"  float fl=step(0.925,hash(ce))*(1.0-smoothstep(0.09,0.13+0.12*hash(ce+9.0),length(fr-c0)));return mix(c,gold(n,rd,0.25,ao)*1.2,fl*0.9);}",
"vec3 rayD(vec2 uv){return normalize(uCF*uFoc+uCR*uv.x+uCU*uv.y);}",
"float waves(vec2 fc){float a=0.0;",
"  for(int i=0;i<8;i++){float s=uArcS[i];if(s<0.0)continue;vec2 o=uArc[i].xy,dv=uArc[i].zw;float L=length(dv);if(L<2.0)continue;",
"    vec2 v=fc-o;float rr=length(v);float r0=mix(0.2,0.94,s)*L;float ang=acos(clamp(dot(v/max(rr,1e-3),dv/L),-1.0,1.0));",
"    float sp=0.62-0.22*s;float w=(1.1+1.5*s)*uPx;",
"    a=max(a,exp(-pow((rr-r0)/w,2.0))*smoothstep(sp,sp*0.35,ang)*smoothstep(0.0,0.14,s)*(1.0-smoothstep(0.6,1.0,s)));}",
"  return a;}"
].join("\n");

/* ---------------- the logo: the knot alone, or with its sapphire heart ---------------- */
var LOGO_FS = LIB + "\n" + [
"uniform mat3 uRot;uniform float uHeart;uniform vec2 uJw;uniform vec4 uHs;uniform vec4 uSp[4];",
"vec3 g2w(vec3 g){return uRot*gdirI(g,uJw,uHs);}",
"float map(vec3 p,out float id){float d=knotD(p);id=6.0;if(uHeart>0.5){float g=gemD(p,uJw,uHs);if(g<d){d=g;id=5.0;}}return d;}",
"float mapd(vec3 p){float i;return map(p,i);}",
/* the gold's own shape, for its light and shade: the stone is clear, so it casts no shadow on the gold */
"vec3 nrm(vec3 p,float e){const vec2 k=vec2(1.0,-1.0);return normalize(k.xyy*knotD(p+k.xyy*e)+k.yyx*knotD(p+k.yyx*e)+k.yxy*knotD(p+k.yxy*e)+k.xxx*knotD(p+k.xxx*e));}",
"float shadow(vec3 p,vec3 L){float r=1.0,t=1.2;for(int i=0;i<22;i++){float h=knotD(p+L*t);r=min(r,7.0*h/t);t+=clamp(h,0.5,5.0);if(r<0.02||t>70.0)break;}return clamp(r,0.0,1.0);}",
"void main(){vec2 fc=gl_FragCoord.xy;vec2 uv=(fc-0.5*uRes)/uRes.y;vec3 rdW=rayD(uv);",
"  vec3 ro=uCP*uRot,rd=rdW*uRot;float px=1.0/(uRes.y*uFoc);",
"  float b=dot(ro,rd),c=dot(ro,ro)-78.0*78.0,h=b*b-c;vec4 o=vec4(0.0);",
"  if(h>0.0){float sq=sqrt(h),t=max(-b-sq,0.0),t1=-b+sq,best=1e9,tb=-1.0,hit=-1.0;",
"    for(int i=0;i<110;i++){vec3 p=ro+rd*t;float d=mapd(p);float fp=px*t;if(d<0.25*fp){hit=t;break;}float k=d/fp;if(k<best){best=k;tb=t;}t+=d*0.82;if(t>t1)break;}",
"    float cov=hit>0.0?1.0:clamp(1.0-best,0.0,1.0);float tt=hit>0.0?hit:tb;",
"    if(cov>0.0&&tt>0.0){vec3 p=ro+rd*tt;float id;map(p,id);vec3 col;",
"      if(id<5.5)col=gemShade(gq(p,uJw,uHs),gdir(rd,uJw,uHs));",
"      else{vec3 n=nrm(p,max(0.06,px*tt*0.6));vec3 nW=uRot*n;float ao=clamp(0.5+0.5*knotD(p+n*2.4)/2.4,0.0,1.0)*clamp(0.6+0.4*knotD(p+n*8.0)/8.0,0.0,1.0);",
"        vec3 Ls=normalize(vec3(uKey.x*0.7,uKey.y*0.7,uKey.z+0.55));vec3 Lw=uCR*Ls.x-uCU*Ls.y-uCF*Ls.z;float sh=shadow(p+n*0.4,Lw*uRot);ao*=0.56+0.44*sh;",
"        col=gold(nW,rdW,0.05,ao);}",
"      o=vec4(fin(col)*cov,cov);}}",
/* the stone's sparkles, over all */
"  for(int i=0;i<4;i++){vec4 s=uSp[i];if(s.z>0.003){float v=clamp(star(fc-s.xy,s.w)*s.z,0.0,1.0);o=vec4(vec3(1.0,0.985,0.96)*v,v)+o*(1.0-v);}}",
"  gl_FragColor=o;}"
].join("\n");

/* ---------------- the head: an armillary sphere, the knot at its heart, a jewel for each device on its ecliptic ---------------- */
var ARM_FS = LIB + "\n" + [
/* each jewel's four numbers in one (uJA: its size, how chosen, how pointed at, how late), so that the drawing asks no more of a small graphics
   chip than it did before the stone came (at most 64 sets of four, the least a phone or tablet may give) */
"uniform mat3 uRot,uCage,uEcl,uKR;uniform vec2 uKJ;uniform vec4 uKH;uniform float uKZ;uniform float uFl;uniform vec3 uJ[6];uniform vec4 uJA[6];uniform vec3 uFoot;uniform vec4 uSp[4];",
/* the knot at the heart is drawn at 0.00692 of its own units (0.0074 before its loops were thickened), so it stays the size it was */
/* with its slimmer loops (THIN) the knot reaches 69.1 of its units from its middle, so it is drawn at 0.00729 of them, and reaches as far as it did */
"const float RM=1.08,RH=1.10,RC=0.86,KS=0.00729;",
"vec3 g2w(vec3 g){return uRot*(uKR*gdirI(g,uKJ,uKH));}",
"float band(vec3 q,float R,float w,float t){vec2 d=abs(vec2(length(q.xz)-R,q.y))-vec2(w,t);return min(max(d.x,d.y),0.0)+length(max(d,0.0))-0.006;}",
"float rcyl(vec3 p,float R,float h,float rb){vec2 d=vec2(length(p.xz)-(R-rb),abs(p.y)-(h-rb));return min(max(d.x,d.y),0.0)+length(max(d,0.0))-rb;}",
"float cone(vec3 p,float h,float r1,float r2){vec2 q=vec2(length(p.xz),p.y);vec2 k1=vec2(r2,h),k2=vec2(r2-r1,2.0*h);",
"  vec2 ca=vec2(q.x-min(q.x,(q.y<0.0)?r1:r2),abs(q.y)-h);vec2 cb=q-k1+k2*clamp(dot(k1-q,k2)/dot(k2,k2),0.0,1.0);",
"  float s=(cb.x<0.0&&ca.y<0.0)?-1.0:1.0;return s*sqrt(min(dot(ca,ca),dot(cb,cb)));}",
/* the stand: a turned stem with a knop, flaring into a domed base on a rounded plinth */
"float stand(vec3 p){float d=cap(p,vec3(0.0,-1.13,0.0),vec3(0.0,-1.52,0.0),0.028);",
"  d=smin(d,length(p-vec3(0.0,-1.25,0.0))-0.058,0.03);d=smin(d,ell(p-vec3(0.0,-1.40,0.0),vec3(0.045,0.07,0.045)),0.02);",
"  d=smin(d,cone(p-vec3(0.0,-1.555,0.0),0.045,0.16,0.035),0.03);",
"  d=smin(d,ell(p-vec3(0.0,-1.60,0.0),vec3(0.34,0.065,0.34)),0.02);d=min(d,rcyl(p-vec3(0.0,-1.635,0.0),0.42,0.024,0.014));return d;}",
"float mapF(vec3 p,out float id,out vec3 ax,bool full){float d=1e5;id=0.0;ax=p;float r=length(p);",
"  if(r<0.565){float ks=KS*uKZ;vec3 k=(p*uKR)/ks;d=knotD(k)*ks;id=6.0;ax=k;float gd=gemD(k,uKJ,uKH)*ks;if(gd<d){d=gd;id=5.0;}}else d=r-0.545;",
"  if(abs(r-RC)<0.17){vec3 q=p*uCage;",
"    float e=band(q,RC,0.030,0.013),c1=band(vec3(q.y,q.x,q.z),RC,0.024,0.011),c2=band(vec3(q.x,q.z,q.y),RC,0.024,0.011);",
"    float m=min(e,min(c1,c2));if(m<d){d=m;id=1.0;}",
"    vec3 qe=p*uEcl;float ec=band(qe,RC,0.056,0.015);if(ec<d){d=ec;id=3.0;ax=qe;}",
/* the jewels sit on the ecliptic, one every sixty degrees from 0.35 radians: only the nearest is measured (measuring all six at every step was a
   fifth of each drawing). It is found in the ecliptic's own axes (where its upright is y) as the one whose direction is closest to the point's */
"    float pe=qe.y;if(abs(pe)<0.13){if(full){vec2 v=vec2(0.93937271,0.34289781),jv=v;float bc=-9.0,js=0.0001,fi=0.0;",
"      for(int i=0;i<6;i++){float c=dot(qe.xz,v);if(c>bc){bc=c;jv=v;js=uJA[i].x;fi=float(i);}v=vec2(0.5*v.x-0.8660254*v.y,0.8660254*v.x+0.5*v.y);}",
"      vec3 q=qe-vec3(jv.x,0.0,jv.y)*RC;float jd=length(q)-js;if(jd<d){d=jd;id=10.0+fi;ax=q;}",
"      float co=length(vec2(length(q.xz)-js*0.97,q.y))-0.0115;if(co<d){d=co;id=1.0;}}}else d=min(d,abs(pe)-0.1);",
"  }else d=min(d,abs(r-RC)-0.1);",
"  if(r>0.83&&r<1.25){float mer=band(vec3(p.x,p.z,p.y),RM,0.050,0.019);if(mer<d){d=mer;id=2.0;ax=p;}",
"    float hor=band(p,RH,0.098,0.017);if(hor<d){d=hor;id=4.0;ax=p;}",
"    vec3 pa=uCage[1];float pv=min(cap(p,pa*(RC+0.012),pa*(RM-0.03),0.015),cap(p,-pa*(RC+0.012),-pa*(RM-0.03),0.015));",
"    pv=min(pv,min(length(p-pa*(RM-0.032))-0.032,length(p+pa*(RM-0.032))-0.032));if(pv<d){d=pv;id=1.0;}",
"  }else d=min(d,r<0.83?0.852-r:r-1.21);",
"  if(p.y>1.0){float cr=min(length(p-vec3(0.0,RM+0.07,0.0))-0.042,length(vec2(length(p.xy-vec2(0.0,RM+0.158))-0.052,p.z))-0.013);if(cr<d){d=cr;id=1.0;}}else d=min(d,1.105-p.y);",
"  if(p.y<-1.0){if(full){float st=stand(p);if(st<d){d=st;id=7.0;ax=p;}}}else d=min(d,p.y+1.12);",
"  return d;}",
"float map(vec3 p,out float id,out vec3 ax){return mapF(p,id,ax,true);}",
"float mapd(vec3 p){float i;vec3 a;return map(p,i,a);}",
"float mapS(vec3 p){float i;vec3 a;return mapF(p,i,a,false);}",
"float sshadow(vec3 p,vec3 L){float r=1.0,t=0.012;for(int i=0;i<12;i++){float h=mapS(p+L*t);r=min(r,10.0*h/t);t+=clamp(h,0.024,0.26);if(r<0.02||t>2.0)break;}return clamp(r,0.0,1.0);}",
"float calcAO(vec3 p,vec3 n){float o=0.0,s=1.0;for(int i=0;i<4;i++){float h=0.014+0.042*float(i);o+=(h-mapd(p+n*h))*s;s*=0.6;}return clamp(1.0-2.8*o,0.0,1.0);}",
"vec3 nrm(vec3 p,float e){const vec2 k=vec2(1.0,-1.0);return normalize(k.xyy*mapd(p+k.xyy*e)+k.yyx*mapd(p+k.yyx*e)+k.yxy*mapd(p+k.yxy*e)+k.xxx*mapd(p+k.xxx*e));}",
"float lineD(float a,float n,float R){return abs(fract(a/6.2831853*n+0.5)-0.5)*6.2831853/n*R;}",
"vec3 shade(vec3 p,vec3 n,vec3 rd,float id,vec3 ax,float ao){",
"  if(id>9.5){float idx=id-10.0,sel=0.0,hov=0.0,lt=0.0;for(int i=0;i<6;i++){if(abs(float(i)-idx)<0.5){sel=uJA[i].y;hov=uJA[i].z;lt=uJA[i].w;}}",
"    vec3 pe=mix(pearl(n,rd,ao),lacq(n,rd,vec3(0.62,0.30,0.04),ao,1.3),lt)*(1.0+0.16*hov);if(sel<0.002)return pe;vec3 en=lapis(ax/KS*0.5+idx*17.0,n,rd,ao);return mix(pe,en,sel);}",
"  if(id>6.5){float ry=length(ax.xz);float band_=step(-1.615,ax.y)*(1.0-smoothstep(0.012,0.016,abs(ry-0.255)));",
"    return mix(gold(n,rd,0.05,ao),lacq(n,rd,mix(uEn,uEnHi,0.3),ao,1.4),band_);}",
"  if(id>5.5)return gold(n,rd,0.045,ao);",
"  if(id>4.5)return gemShade(gq(ax,uKJ,uKH),gdir((rd*uRot)*uKR,uKJ,uKH));",
"  if(id>3.5){float ry=length(ax.xz)-RH;float face=step(0.011,abs(ax.y));float a=atan(ax.z,ax.x);",
"    float tk=(1.0-smoothstep(0.004,0.0065,lineD(a,36.0,RH)))*step(abs(ry),0.064);",
"    float en=face*(1.0-smoothstep(0.064,0.07,abs(ry)))*(1.0-tk);",
"    vec3 g=gold(n,rd,0.06,ao);vec3 e=lacq(n,rd,mix(uEn,uEnHi,0.18+0.12*sin(a*3.0+1.0)),ao,1.45);return mix(g,e,en);}",
"  if(id>2.5){float ry=length(ax.xz)-RC;float face=step(0.010,abs(ax.y));float a=atan(ax.z,ax.x);",
"    float tk=(1.0-smoothstep(0.0035,0.006,lineD(a,12.0,RC)))*step(abs(ry),0.04);float fine=(1.0-smoothstep(0.0012,0.0028,lineD(a,72.0,RC)))*step(abs(ry-0.028),0.010);",
"    float en=face*(1.0-smoothstep(0.036,0.042,abs(ry)))*(1.0-tk);",
"    vec3 g=gold(n,rd,0.06,ao);vec3 e=lacq(n,rd,mix(uEn,uEnHi,0.25),ao,1.45);return mix(g,e,en)*(1.0-0.5*fine*face);}",
"  if(id>1.5){float ry=length(ax.xy)-RM;float face=step(0.012,abs(ax.z));float a=atan(ax.y,ax.x);",
"    float t5=(1.0-smoothstep(0.0022,0.0042,lineD(a,72.0,RM)))*step(0.012,ry);float t30=(1.0-smoothstep(0.003,0.0055,lineD(a,12.0,RM)))*step(-0.026,ry);",
"    float ln=1.0-smoothstep(0.0018,0.0034,abs(ry-0.008));float eng=face*max(max(t5,t30)*step(ry,0.044),ln);",
"    return gold(n,rd,0.06,ao)*(1.0-0.62*eng);}",
"  return gold(n,rd,0.05,ao);}",
"void main(){vec2 fc=gl_FragCoord.xy;vec2 uv=(fc-0.5*uRes)/uRes.y;vec3 rdW=rayD(uv);vec3 ro=uCP*uRot,rd=rdW*uRot;float px=1.0/(uRes.y*uFoc);",
"  vec4 bg=vec4(0.0);",
/* the shadow it casts on the desk below, soft, and by night a quiet light behind it */
"  if(rdW.y<0.0){float tp=(uFoot.y-uCP.y)/rdW.y;vec3 P=uCP+rdW*tp;float dd=length(P.xz-uFoot.xz);",
"    float a=(0.30*exp(-dd*dd/0.06)+0.14*exp(-dd*dd/0.5))*mix(1.0,1.5,uNight);bg=vec4(vec3(0.0),min(a,0.6));}",
"  float gl=uNight*0.20*exp(-dot(uv-vec2(0.0,0.05),uv-vec2(0.0,0.05))*7.0);bg.rgb+=uGlow*0.5*gl;bg.a=max(bg.a,gl*0.6);",
"  vec4 o=vec4(0.0);float t=1e9,t1=-1.0;",
"  float b=dot(ro,rd),c=dot(ro,ro)-1.31*1.31,h=b*b-c;if(h>0.0){float sq=sqrt(h);t=max(-b-sq,0.0);t1=-b+sq;}",
"  vec3 rs=ro-vec3(0.0,-1.40,0.0);b=dot(rs,rd);c=dot(rs,rs)-0.51*0.51;h=b*b-c;if(h>0.0){float sq=sqrt(h);t=min(t,max(-b-sq,0.0));t1=max(t1,-b+sq);}",
"  if(t1>t){float best=1e9,tb=-1.0,hit=-1.0;",
"    for(int i=0;i<120;i++){vec3 p=ro+rd*t;float d=mapd(p);float fp=px*t;if(d<0.3*fp){hit=t;break;}float k=d/fp;if(k<best){best=k;tb=t;}t+=d*0.86;if(t>t1)break;}",
"    float cov=hit>0.0?1.0:clamp(1.0-best,0.0,1.0);float tt=hit>0.0?hit:tb;",
"    if(cov>0.0&&tt>0.0){vec3 p=ro+rd*tt;float id;vec3 ax;map(p,id,ax);vec3 n=nrm(p,max(0.0012,px*tt*0.5));vec3 nW=uRot*n;",
"      float ao=calcAO(p,n);vec3 Ls=normalize(vec3(uKey.x*0.8,uKey.y*0.8,uKey.z+0.35));vec3 Lw=uCR*Ls.x-uCU*Ls.y-uCF*Ls.z;",
"      ao*=0.56+0.44*sshadow(p+n*0.003,Lw*uRot);vec3 col=shade(p,nW,rdW,id,ax,ao);col*=1.0-0.16*smoothstep(5.0,6.7,tt);",
"      col+=uFl*0.0;o=vec4(fin(col)*cov,cov);}}",
"  vec4 r=o+bg*(1.0-o.a);",
"  for(int i=0;i<4;i++){vec4 s=uSp[i];if(s.z>0.003){float v=clamp(star(fc-s.xy,s.w)*s.z,0.0,1.0);r=vec4(vec3(1.0,0.985,0.96)*v,v)+r*(1.0-v);}}",
"  gl_FragColor=r;}"
].join("\n");

/* ---------------- small mathematics ---------------- */
function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
function crs(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
function nrm(a) { var l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
function sc(a, k) { return [a[0] * k, a[1] * k, a[2] * k]; }
function ad(a, b) { return [a[0] + b[0], a[1] + b[1], a[2] + b[2]]; }
/* 3 by 3, by columns: [c0, c1, c2] (each an axis) */
function mulM(M, v) { return [M[0][0] * v[0] + M[1][0] * v[1] + M[2][0] * v[2], M[0][1] * v[0] + M[1][1] * v[1] + M[2][1] * v[2], M[0][2] * v[0] + M[1][2] * v[1] + M[2][2] * v[2]]; }
function cols(M) { return new Float32Array([M[0][0], M[0][1], M[0][2], M[1][0], M[1][1], M[1][2], M[2][0], M[2][1], M[2][2]]); }
function rotYX(yaw, pitch) { var cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
  /* R = RY(yaw) * RX(pitch); its columns are the object's axes seen from the world */
  return [[cy, 0, -sy], [sy * sp, cp, cy * sp], [sy * cp, -sp, cy * cp]]; }
function camera(P, T, foc) { var F = nrm(sub(T, P)), R = nrm(crs(F, [0, 1, 0])), U = crs(R, F); return { P: P, F: F, R: R, U: U, foc: foc }; }
function project(cam, X, w, h) { var v = sub(X, cam.P), z = dot(v, cam.F), sx = dot(v, cam.R) / z * cam.foc, sy = dot(v, cam.U) / z * cam.foc; return { x: w / 2 + sx * h, y: h / 2 - sy * h, z: z, s: cam.foc / z * h }; }
function hexLin(h) { h = h.replace("#", ""); var r = parseInt(h.slice(0, 2), 16) / 255, g = parseInt(h.slice(2, 4), 16) / 255, b = parseInt(h.slice(4, 6), 16) / 255; return [Math.pow(r, 2.2), Math.pow(g, 2.2), Math.pow(b, 2.2)]; }

/* ---------------- WebGL ---------------- */
var VS = "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}";
function makeGL(cv) {
  var gl = null, A = { alpha: true, premultipliedAlpha: true, antialias: true, depth: true, stencil: false, powerPreference: "low-power" };   /* the shapes (Mesh) need the depth of each pixel, and the chip smooths their edges */
  try { gl = cv.getContext("webgl2", A); } catch (e) {}   /* WebGL 2 runs the same drawings and can tell when the chip has finished one (Gpu) */
  if (!gl) try { gl = cv.getContext("webgl", A); } catch (e) {}
  return gl;
}
function program(gl, fs) {
  function sh(t, s) { var x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); return x; }
  var pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, fs)); gl.bindAttribLocation(pr, 0, "p"); gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(pr));
  gl.useProgram(pr); var b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  var U = {}; return { pr: pr, b: b, u: function (n) { return U[n] !== undefined ? U[n] : (U[n] = gl.getUniformLocation(pr, n)); } };
}

/* ---------------- the palettes, as the drawings need them (the page gives the same names its own colours) ---------------- */
var PAL = {
  lapis:    { f0: [1.0, 0.78, 0.40], pale: [1.0, 0.86, 0.6], en: "#13277a", enHi: "#2f55c4", pearl: "#f3f1ec", glow: [0.35, 0.5, 1.0], waveD: "#2a4aa3", waveN: "#9fb6ff" },
  sapphire: { f0: [0.90, 0.88, 0.84], pale: [0.98, 0.97, 0.95], en: "#0c2266", enHi: "#2a62d0", pearl: "#f2f3f6", glow: [0.4, 0.55, 1.0], waveD: "#1f4fa0", waveN: "#a8c2ff" },
  amethyst: { f0: [1.0, 0.78, 0.40], pale: [1.0, 0.86, 0.6], en: "#3a1676", enHi: "#7346c8", pearl: "#f4f0f6", glow: [0.6, 0.42, 1.0], waveD: "#6a3fb5", waveN: "#cdb6ff" },
  rose:     { f0: [0.98, 0.62, 0.50], pale: [1.0, 0.84, 0.78], en: "#6e1f3a", enHi: "#b4506e", pearl: "#f8efee", glow: [1.0, 0.5, 0.62], waveD: "#a44a62", waveN: "#ffc0cf" },
  garnet:   { f0: [1.0, 0.78, 0.40], pale: [1.0, 0.86, 0.6], en: "#4e0716", enHi: "#9a1d36", pearl: "#f6f0ea", glow: [1.0, 0.36, 0.4], waveD: "#8f2335", waveN: "#ffb0b8" },
  onyx:     { f0: [0.95, 0.80, 0.55], pale: [1.0, 0.92, 0.78], en: "#0a0a0d", enHi: "#2a2a33", pearl: "#f5f2ea", glow: [1.0, 0.85, 0.55], waveD: "#5a4a2a", waveN: "#f0d9a0" }
};
function setLook(gl, P, pal, night) {
  var L = PAL[pal] || PAL.lapis;
  /* the stone's colour: how much of each of red, green and blue it takes away for each girdle's radius the light runs inside it, so that a
     short run leaves the palette's lighter enamel colour, a long one its depth */
  gl.uniform3fv(P.u("uSig"), hexLin(L.enHi).map(function (x) { return -Math.log(Math.max(x, 0.01)) * 0.42; }));
  gl.uniform3fv(P.u("uF0"), L.f0); gl.uniform3fv(P.u("uPale"), L.pale);
  gl.uniform3fv(P.u("uEn"), hexLin(L.en)); gl.uniform3fv(P.u("uEnHi"), hexLin(L.enHi)); gl.uniform3fv(P.u("uPearl"), hexLin(L.pearl));
  gl.uniform3fv(P.u("uGlow"), L.glow); gl.uniform1f(P.u("uNight"), night ? 1 : 0);
  gl.uniform3fv(P.u("uWave"), hexLin(night ? L.waveN : L.waveD).map(function (x) { return Math.pow(x, 0.4545); }));
}
function setCam(gl, P, cam, w, h, ratio) {
  gl.uniform2f(P.u("uRes"), w, h); gl.uniform3fv(P.u("uCP"), cam.P); gl.uniform3fv(P.u("uCF"), cam.F); gl.uniform3fv(P.u("uCR"), cam.R); gl.uniform3fv(P.u("uCU"), cam.U);
  gl.uniform1f(P.u("uFoc"), cam.foc); gl.uniform1f(P.u("uPx"), ratio);
}
function keyLight(px, py) { return nrm([-0.5 + px * 0.55, -0.66 + py * 0.3, 0.56]); }

/* ---------------- the rest: nothing moves for long with nobody there ---------------- */
var Still = (function () {
  var touchy = false; try { touchy = matchMedia("(pointer:coarse)").matches; } catch (e) {}
  var REST = touchy ? 12000 : 30000, last = performance.now(), resting = false, subs = [];
  function touched() { last = performance.now(); if (resting) { resting = false; D.documentElement.classList.remove("nx-rest"); subs.forEach(function (f) { try { f(); } catch (e) {} }); } }
  ["pointerdown", "pointermove", "keydown", "wheel", "touchstart", "input", "focusin", "scroll"].forEach(function (k) { W.addEventListener(k, touched, { capture: true, passive: true }); });
  D.addEventListener("visibilitychange", function () { if (D.hidden) rest(); else touched(); });
  function rest() { if (!resting) { resting = true; D.documentElement.classList.add("nx-rest"); } }
  setInterval(function () { if (!resting && performance.now() - last > REST) rest(); }, 1000);
  return { now: function () { return resting || D.hidden; }, wake: function (f) { subs.push(f); }, touched: touched, rest: rest };
})();
/* ---------------- on the screen: nothing is drawn for a drawing that is off the screen or inside a hidden page ---------------- */
var Vis = (function () {
  var seen = new WeakMap(), io = null;
  try { io = new IntersectionObserver(function (es) { es.forEach(function (e) { var r = seen.get(e.target); if (!r) return; r.v = e.isIntersecting; if (r.v) r.f.forEach(function (f) { try { f(); } catch (x) {} }); }); }); } catch (e) { io = null; }
  return {
    watch: function (cv, f) { var r = seen.get(cv); if (!r) { r = { v: true, f: [] }; seen.set(cv, r); if (io) io.observe(cv); } r.f.push(f); },
    on: function (cv) { var r = seen.get(cv); if (r && !r.v) return false;
      /* Lares' door fills the page (Lares 0.3): while it stands, a drawing outside it is not seen, so it is not drawn; as the door fades away, the
         page behind it is drawn again */
      var dr = D.getElementById("introDoor"); if (dr && !dr.hidden && !dr.classList.contains("leaving") && !(cv.closest && cv.closest("#introDoor"))) return false;
      var b = cv.getBoundingClientRect(); return b.width >= 4 && b.height >= 4; }
  };
})();
/* There was a rule here that one scene moved at a time: while a logo turned, the sphere's own turning waited. It was the fault she saw
   (3 December 2026: "the sphere and logos are moving even slower now, there must be in bug in the animation"): a logo that was hidden or scrolled
   away in the middle of its turn never said it had finished, so the sphere waited for good. The rule is gone: the logos and the sphere now move
   together, as Ingenium's seal and its Home do. Each draws only while it is on the screen, and not at all at rest (the pace: below). */
/* ---------------- the pace: every drawing on the page together ----------------
   Her words (3 December 2026): "Your preview is lagging my entire device. The sphere looks really blurry and pixalated". The sphere used to draw
   fewer pixels when a device fell behind (down to half of them, which blurred it), while every logo went on as it was. Now the page watches how
   often the browser manages to show a new picture; when it falls behind, every drawing on the page draws fewer pictures a second, a step at a
   time (to 80, 62, 45 and at last 33 in a hundred of its own pace), and only from the fourth step a few fewer pixels (85 in a hundred, never
   half). Once the browser keeps up again for three seconds, the pace comes back a step. */
/* And the other way (her words, 3 December 2026: "Please sharpen the metal and add some more depth and definition to the 3D drawing so that it does
   not look so fake and blurry"): a page whose browser shows every picture on time, for three spells of 24 in a row, draws its moving pictures
   sharper, a step at a time, from the screen's own pixels (a pixel ratio of 1) to 1.25 and then 1.5 (never more than the screen has). One late
   picture in a few at a sharper step and it goes back a step, and does not try that step again while the page is open. At rest every drawing is
   drawn once more at up to twice the pixels (2), and the small logos always are. Levels: -2 and -1 sharper, 0 where every page begins, 1 to 4
   slower. (On 4 December 2026 these steps gave way to the pace below, which begins at the sharpest and the smoothest.) */
/* ---------------- the graphics chip's time ----------------
   Her words (4 December 2026): "The sphere is still really slow and lags my device". How often the browser shows a picture did not tell how
   busy the graphics chip was (a browser can go on showing pictures on time while the chip, which the whole screen shares, is full), so each
   drawing's time on the chip is now measured: after a drawing, a fence, looked at every few milliseconds until the chip has passed it (at most
   two a second for each drawing). Its time, and how often it draws, give its share of the chip; the shares together are the page's load
   (Gpu.load: 0.5 is half of the chip's time), and the pace steps down when it is more than 60 in a hundred (Pace). */
/* The measure was too high (her words, 4 December 2026: "The sphere and logo still look blurry and move slowly on Nexus, please fix this"). A
   fence is looked at every 2 milliseconds or more (a browser lets a page's timers run no more often than that, and less often after a few in a
   row), and some browsers say a fence is passed only some time after the chip has passed it; the time also held whatever the chip was doing
   before the drawing. So a drawing that took the chip a fraction of a millisecond was measured at several, a page that hardly used the chip
   seemed to fill it, and the pace held every drawing slow and soft. Now, once a second at most, a second fence is set just before the drawing,
   and the two are looked at together: the drawing's time is the time between them, which leaves out the browser's own delay and the work that
   came before. (When both are seen at the same look the time is nought, and when they are a look apart it is a whole look; over many drawings
   this comes out at the drawing's true time.) A measure that takes longer than 300 milliseconds is not kept; the pace's other measure, how
   often the browser shows a picture, then speaks for such a device. */
var Gpu = (function () {
  var ms = {}, iv = {}, at = {}, wait = {}, probed = {}, pend = {}, mt = {};
  function fence(gl, flush) { var f = null; try { f = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0); if (flush) gl.flush(); } catch (e) { f = null; } return f; }
  function drop(gl, f) { try { if (f) gl.deleteSync(f); } catch (e) {} }
  /* just before a drawing, once a second at most: the first fence (sent with the drawing, so the two go to the chip together) */
  function pre(gl, id) {
    if (pend[id]) { drop(gl, pend[id].f); pend[id] = null; }
    var now = performance.now(); if (!gl || !gl.fenceSync || wait[id] || now - (probed[id] || 0) < 1000) return;
    var f = fence(gl, false); if (f) pend[id] = { f: f, t0: now };
  }
  function drew(gl, id) {
    var now = performance.now();
    if (at[id]) { var d = Math.min(1000, now - at[id]); iv[id] = iv[id] ? iv[id] * 0.8 + d * 0.2 : d; } at[id] = now;
    var p = pend[id]; pend[id] = null; if (!p) return;
    var f = fence(gl, true); if (!f) { drop(gl, p.f); return; }
    wait[id] = 1; probed[id] = now;
    var ta = -1, tb = -1;
    (function look() {
      var t = performance.now() - p.t0, bad = false;
      try { if (ta < 0 && gl.getSyncParameter(p.f, gl.SYNC_STATUS) === gl.SIGNALED) ta = t; if (tb < 0 && gl.getSyncParameter(f, gl.SYNC_STATUS) === gl.SIGNALED) tb = t; } catch (e) { bad = true; }
      if ((ta >= 0 && tb >= 0) || bad || t > 300) {
        drop(gl, p.f); drop(gl, f); wait[id] = 0;
        if (!bad && ta >= 0 && tb >= 0) { var w = Math.max(0, tb - ta); ms[id] = ms[id] != null ? ms[id] * 0.5 + w * 0.5 : w; mt[id] = performance.now(); }
        return;
      }
      setTimeout(look, 2);
    })();
  }
  function load() { var now = performance.now(), sum = 0; for (var id in ms) if (now - (at[id] || 0) < 1500) sum += ms[id] / Math.max(16.7, iv[id] || 1000); return sum; }
  /* whether the chip's time has been measured in the last five seconds (a browser without fences cannot say) */
  function known() { var now = performance.now(); for (var id in mt) if (now - mt[id] < 5000) return true; return false; }
  return { pre: pre, drew: drew, load: load, known: known, ms: function (id) { return ms[id] || 0; } };
})();
/* ---------------- the pace, sharp and smooth ----------------
   Her words (4 December 2026): "The sphere and logo still look blurry and move slowly on Nexus, please fix this." The rules above were made while
   each picture was traced ray by ray through every pixel. They held a moving drawing to 30 pictures a second under the hand and 20 by itself,
   at 1 to 1.5 pixels to each of the screen's points, so on a Retina screen (2 pixels to a point) a moving sphere or logo was drawn at half its
   sharpness, and its motion went in steps. The drawings are now shapes made once and lit once at each pixel, which the chip draws with little
   work, so every page now begins at the full sharpness and draws as many pictures as the screen shows, up to 60 a second, as Ingenium draws
   its own scenes under the hand.
   And again (her words, 4 December 2026, after that: "The spheres is a bit cleared and moving a bit faster but its still too blurry and lags a
   bit, please continue working on fixing that"). Three faults of that first pace, found in it since. (1) The full sharpness stopped at 2 pixels
   to a point, so on an iPhone, whose screen has 3, every drawing was stretched by half, and on a screen of 1 pixel to a point the fine gold
   lines had nothing to smooth them; the full sharpness is now the screen's own, at least 2 and at most 3 (on a screen of 1 pixel to a point
   each drawing is made at twice its size and the browser folds it down, so every pixel is the mean of four). (2) A screen shows its pictures
   at fixed beats (60 a second on most), so a drawing can only move evenly at 60, 30, 20 or 15 a second; the first step down, meant as about
   45, was in fact 30, so one late spell halved the smoothness. (3) Late pictures alone could take pixels away, even when the graphics chip was
   not what made them late; fewer pixels then only blurred the drawing and made it no quicker.
   Now: step 0, 60 pictures a second at the full sharpness; step 1, 30 a second, still at the full sharpness; steps 2 and 3, 30 a second at
   three quarters and five eighths of it; step 4, 20 a second at half; step 5, 15 a second at five twelfths. The page goes down from step 0
   only after two spells in a row of fewer than about 42 pictures a second (or half of them late), or of a chip more than 60 in a hundred
   busy; below step 1 it goes down only for a chip that is that busy (or one whose time the browser cannot tell), never for late pictures
   alone. It comes back a step after three seconds of keeping up with the chip less than 30 in a hundred busy; a step it fell from waits 15
   seconds before it is tried again, then 30, a minute, two and so on, up to ten minutes. At rest (Still), the header's small logo goes on at
   30 pictures a second, half the work, as nothing else is moving. The pace is set in seconds, not in pictures, so a device that steps down
   shows the same motion in fewer steps, never more slowly. */
var Pace = (function () {
  var lvl = 0, gaps = [], span = 0, last = 0, at = 0, good = 0, bad = 0, fell = {}, hold = {}, why = "",
    GAP = [14, 31, 31, 31, 49, 66], PART = [1, 1, 0.75, 0.625, 0.5, 0.42], TOP = 5;   /* by step: the least time between two pictures (ms); the share of the full sharpness */
  /* the full sharpness: the screen's own pixels to a point, at least 2 and at most 3 */
  function full() { var d = W.devicePixelRatio || 1; return Math.min(3, Math.max(2, d)); }
  /* on: the drawing that asks has been drawing without a pause (its own last picture is kept), so the time since the last look is the time the
     browser took to show a picture, however long; after a pause it is not counted, nor in the page's first seconds, while its drawings are made */
  function tick(now, on) {
    if (now === last) return; var g = now - last; last = now;
    if (on && g > 0 && g < 2000 && now > 2500) { gaps.push(g); span += g; }
    if (gaps.length < 24 && !(gaps.length >= 4 && span > 1500)) return;   /* 24 pictures, or a second and a half of a device that shows few */
    var a = 0, mn = 1e9, late = 0, n = gaps.length, i; for (i = 0; i < n; i++) { a += gaps[i]; mn = Math.min(mn, gaps[i]); } a /= n; span = 0;
    for (i = 0; i < n; i++) if (gaps[i] > mn * 1.6) late++;
    gaps = [];
    var ld = Gpu.load(), known = Gpu.known();   /* the drawings' share of the graphics chip's time; whether the browser can tell it */
    var slow = a > Math.max(24, mn * 1.33) || a > 45 || late * 2 > n, busy = ld > 0.6;
    var may = lvl === 0 ? (slow || busy) : (busy || (slow && !known));   /* below step 1, fewer pixels only for a full chip */
    if (may && lvl < TOP) { if (++bad >= 2 && now - at > 1500) { fell[lvl] = now; hold[lvl] = Math.min(600000, hold[lvl] ? hold[lvl] * 2 : 15000); lvl++; at = now; good = 0; bad = 0; why = busy ? "chip" : "late"; } }
    else { bad = 0;
      if (lvl > 0 && late <= 2 && a < Math.min(40, Math.max(19, mn * 1.15)) && ld < 0.3 && !(fell[lvl - 1] && now - fell[lvl - 1] < hold[lvl - 1])) { if (++good >= 3 && now - at > 3000) { lvl--; at = now; good = 0; why = "back"; } }
      else good = 0; }
  }
  return { tick: tick, full: full, gap: function () { return W.__nxFull ? GAP[0] : GAP[lvl]; }, pix: function () { return full() * (W.__nxFull ? 1 : PART[lvl]); },
    level: function () { return lvl; }, why: function () { return why; } };
})();
var motion = function () { var m = D.documentElement.getAttribute("data-motion") || "full"; try { if (matchMedia("(prefers-reduced-motion: reduce)").matches) m = "minimal"; } catch (e) {} return m; };

/* ---------------- sound: Ingenium's own, through Lares' sound module ----------------
   Her words (4 December 2026): "I want you to add the same sound and 3D animation from Ingenium for Nexus. I want full and exact parity."
   The engine makes no sound of its own: it tells the page's sound module (window.NXSound, nxsound.js: Ingenium's sound module, its R176,
   carried over whole) what happened, as Ingenium's logo and its 3D heads tell Ingenium's: the logo, or the knot at the sphere's heart, or its
   stone, pressed is the logo pressed (Ingenium plays Page set for it); on the sphere, as on Ingenium's 3D heads (its R290), a jewel the
   pointer comes onto ticks (Key touch) and a jewel pressed taps (Key press). Where the page has no sound module, the engine is silent. */
var Snd = (function () {
  function S() { return W.NXSound || null; }
  function play(r) { try { var s = S(); return !!(s && s.play(r)); } catch (e) { return false; } }
  return { seal: function () { return play("paper"); }, key: function () { return play("keys"); }, hover: function () { return play("hover"); },
    set: function (v) { try { var s = S(); if (s) s.set({ on: !!v }); } catch (e) {} },
    on: function () { try { var s = S(); return s ? !!s.config().on : false; } catch (e) { return false; } } };
})();

/* ---------------- the weight: how the knot turns when it is pressed ----------------
   Her words (3 December 2026): "The twirl of the Nexus logo looks superficial, I want you to change it and have the logo swirl against its other
   spots and the sapphire crystals as well. Right now the logo looks flat and one dimensional when it flips but I want it to look like a real 3D
   weighted object spinning on its own and swaying. I want a real nice and sophisticated looking animation that fits the app's sleek and refined
   elegant look."
   A press sets a lead going round once, quick at first and slowing, as a flick does. The knot follows the lead as a weighted thing does: slow to
   start, then running on a little past the front and coming back to rest. Its speed tips its upright toward her (so its upper edges show as it
   goes round) and its gathering and slowing lean it to one side and then the other; when it stops it sways, less each time, until it is still.
   The sapphire heart turns on its own pivot inside the gold: it lags behind the loops as they set off, runs on past them as they slow, and swings
   back, so the gold and the stone catch the light at different moments. All of it is worked out step by step (240 small steps a second), so a
   second press while it turns adds a second turn without a jolt. She found it slow (3 December 2026), so it is now as brisk as Ingenium's
   flourishes, which take about a second. The numbers were tried in a simulation first (scratch tool sim.js): the turn is all but done in seven
   tenths of a second (352 of its 360 degrees), the heart swings up to about 34 degrees against the gold, the knot tips up to about 10 degrees,
   and after about 1.2 seconds nothing moves by more than a degree. */
var TAU = Math.PI * 2;
function Weight() {
  /* heavier (her words, 4 December 2026: "the logo doe snot feel heavy when I click on it"): pressed from rest, it first winds back about 8
     degrees over 0.13 s (WU, WA: its lead goes back 0.17 of a radian), as a heavy thing does before it is thrown, and then goes round. Tried in a
     simulation (scratch tools simw.js and simw3.js): the turn is all but done in 0.84 s (352 of its 360 degrees), the heart swings up to about 38
     degrees against the gold, and after about 1.3 s nothing moves by more than a degree (1.15 s before; a softer spring, also tried, left it
     swaying for 1.7 s, which would read as slow again) */
  var DUR = 1.1, WU = 0.13, WA = 0.17, WN = 10, ZN = 0.55, JWN = 13, JZ = 0.42, SWN = 7, SZ = 0.28, NA = 0.15, RA = 0.09, AREF = 131, VREF = 3 * TAU / DUR;
  var K = WN * WN, C = 2 * ZN * WN, KJ = JWN * JWN, CJ = 2 * JZ * JWN, KS = SWN * SWN, CS = 2 * SZ * SWN;
  var M = { pt: 0, th: 0, w: 0, acc: 0, nod: 0, nv: 0, roll: 0, rv: 0, ga: 0, gv: 0, l0: 0, l1: 0, lt: -99, last: -99, wu: 0, wa: 0 };
  function lead(t) { var e = t - M.lt; if (e <= 0) return [M.l0, 0];
    if (e < M.wu) { var q = e / M.wu * Math.PI / 2; return [M.l0 - M.wa * Math.sin(q), -M.wa * Math.PI / 2 / M.wu * Math.cos(q)]; }
    var u = (e - M.wu) / DUR, a0 = M.l0 - M.wa; if (u >= 1) return [M.l1, 0]; var r = 1 - u; return [a0 + (M.l1 - a0) * (1 - r * r * r), (M.l1 - a0) * 3 * r * r / DUR]; }
  /* still once nothing moves by more than a quarter of a degree, which no eye can follow; it then rests exactly as it began */
  function busy() { return M.pt - M.lt < DUR + M.wu || Math.abs(M.th - M.l1) > 0.004 || Math.abs(M.w) > 0.02 || Math.abs(M.ga - M.th) > 0.005 || Math.abs(M.gv - M.w) > 0.03 ||
    Math.abs(M.nod) > 0.004 || Math.abs(M.nv) > 0.02 || Math.abs(M.roll) > 0.004 || Math.abs(M.rv) > 0.02; }
  /* a press (a second within a quarter of a second is the same press, as when the knot's own frame passes the press on) */
  function press() { if (M.pt - M.last < 0.25) return false; var b = busy(); M.last = M.pt; M.l0 = lead(M.pt)[0]; M.wu = b ? 0 : WU; M.wa = b ? 0 : WA; M.l1 += TAU; M.lt = M.pt; return true; }
  function step(dt) {
    if (!(dt > 0)) return; var n = Math.max(1, Math.ceil(dt * 240)), h = dt / n;
    for (var i = 0; i < n; i++) {
      M.pt += h; var L = lead(M.pt);
      var a = K * (L[0] - M.th) + C * (L[1] - M.w); M.w += a * h; M.th += M.w * h; M.acc += (a - M.acc) * Math.min(1, h * 30);
      var ja = KJ * (M.th - M.ga) + CJ * (M.w - M.gv); M.gv += ja * h; M.ga += M.gv * h;
      var na = KS * (NA * M.w / VREF - M.nod) - CS * M.nv; M.nv += na * h; M.nod += M.nv * h;
      var ra = KS * (RA * M.acc / AREF - M.roll) - CS * M.rv; M.rv += ra * h; M.roll += M.rv * h;
    }
    /* still again: every turn is whole, so it rests exactly as it began */
    if (!busy()) { M.th = M.w = M.acc = M.nod = M.nv = M.roll = M.rv = M.ga = M.gv = M.l0 = M.l1 = 0; }
  }
  return { press: press, step: step, busy: busy, s: M };
}
/* the knot's turn: about its own upright (yaw), then its upright tipped toward her or away (nod) and leaned to a side (roll); by columns */
function turnM(yaw, nod, roll) {
  var cy = Math.cos(yaw), sy = Math.sin(yaw), cn = Math.cos(nod), sn = Math.sin(nod), cr = Math.cos(roll), sr = Math.sin(roll);
  function app(v) { var a = [v[0], cn * v[1] - sn * v[2], sn * v[1] + cn * v[2]]; return [cr * a[0] - sr * a[1], sr * a[0] + cr * a[1], a[2]]; }
  return [app([cy, 0, -sy]), app([0, 1, 0]), app([sy, 0, cy])];
}
/* how much of the turn's lean, sway and swing the Motion choice allows: Full all of it, Calm half, Still none (a press then only glistens) */
function amp() { var m = motion(); return m === "minimal" ? 0 : (m === "calm" ? 0.5 : 1); }

/* ---------------- Ingenium's seal, given to the knot ----------------
   Her words (3 December 2026): "I also want the logo to turn by itself now and then, for example once a minute while I use the app. I want it to
   have the same animations as Ingenium's engine button logo on its header and the sphere 3D header design from the Home page."
   The clocks, curves and numbers below are Ingenium's own (its seal: R104, R175 and the page's own styles; its Home: R261 and R264), carried
   from the seal's flat layers to the knot in 3D. Ingenium's star is the knot's two loops, its ring and its heart are the sapphire:
   - the sway (Ingenium's islSway): the whole knot turns 18 degrees to each side and tips 5 degrees, over 7 seconds, easing in and out; it waits
     while the pointer is near (Ingenium's waits under the pointer), and goes on in Calm;
   - the lift (islLift): the sapphire rises toward her twice in the same 7 seconds;
   - the engine (sealEngine): in the logos, the loops turn in their own plane a quarter at a time, 9 seconds a round, on Ingenium's own curve;
     at the sphere's heart they turn steadily the other way, as the engine at the heart of Ingenium's Home does (oxEngine: 9 seconds a round,
     13 in Calm, the pace Ingenium's Home gives it, used for the logos' Calm too);
   - the counter-turn (sealCounter): the sapphire turns against the loops, once in 6.4 seconds;
   - the beat (sealBeat): the sapphire swells twice in each 3.2 seconds, a heart's two beats (to 1.08 of its size, and never past 1.10, so that it
     stays clear of the loops at every angle);
   - a press plays one of Ingenium's flourishes (R175), never the same twice running: the spin, the pulse, the hop, the wobble, the twirl, the
     beat, and the weighted turn she approved; every seventh press, the grand one (the spin and the hop together); a press while one plays
     queues one more, as Ingenium's does. Each part keeps Ingenium's length, curve and keyframes; what grows in Ingenium (its heart, its ring)
     grows here by a third to a half as much, so that the stone stays in its bezel and the knot in its frame. Only the motion is Ingenium's:
     her words (3 December 2026): "I want the blue circle to be removed from the Nexus logo. The logo of the app is the 3D design only with no
     added circles to make it look like a seal its not needed." So the glow behind Ingenium's seal and the ripple round it are not drawn here;
   - about once a minute of use (not counting rest), a logo turns by itself: the weighted turn, quietly.
   With Motion: Still (or the device's own Reduce motion) nothing moves, and a press only sounds its chime. */
var DEG = Math.PI / 180;
function fr(x) { return x - Math.floor(x); }
function cl(x) { return x < 0 ? 0 : (x > 1 ? 1 : x); }
/* a CSS timing curve, cubic-bezier(x1, y1, x2, y2): for a share of the time, the share of the way */
function bez(x1, y1, x2, y2) {
  var cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx, cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
  function X(t) { return ((ax * t + bx) * t + cx) * t; }
  function Y(t) { return ((ay * t + by) * t + cy) * t; }
  return function (x) {
    if (x <= 0) return 0; if (x >= 1) return 1;
    var t = x, i, v;
    for (i = 0; i < 8; i++) { v = X(t) - x; if (Math.abs(v) < 1e-6) return Y(t); var s = (3 * ax * t + 2 * bx) * t + cx; if (Math.abs(s) < 1e-6) break; t -= v / s; if (t < 0 || t > 1) break; }
    var lo = 0, hi = 1; t = x;
    for (i = 0; i < 30; i++) { v = X(t); if (Math.abs(v - x) < 1e-6) break; if (v < x) lo = t; else hi = t; t = (lo + hi) / 2; }
    return Y(t);
  };
}
/* CSS's ease-in-out and ease-out, and the curves Ingenium's seal and flourishes name */
var EZ = { io: bez(0.42, 0, 0.58, 1), out: bez(0, 0, 0.58, 1), eng: bez(0.45, 0.05, 0.55, 0.95), spring: bez(0.2, 0.8, 0.25, 1), spin: bez(0.25, 0.9, 0.3, 1), ring: bez(0.3, 0.8, 0.3, 1) };
/* keyframes as a browser plays them (F: [[offset, value], ...]): kf runs the curve anew between each two frames, as a CSS animation does;
   kfw runs it once over the whole and goes straight from frame to frame, as a scripted animation does (R175's flourishes are scripted) */
function kf(F, u, ez) {
  if (u <= F[0][0]) return F[0][1];
  for (var i = 1; i < F.length; i++) if (u <= F[i][0]) { var a = F[i - 1], b = F[i], w = (u - a[0]) / ((b[0] - a[0]) || 1); return a[1] + (b[1] - a[1]) * (ez ? ez(w) : w); }
  return F[F.length - 1][1];
}
function kfw(F, u, ez) { return kf(F, ez(cl(u))); }
/* turns, by columns as turnM's: about x (a nod), about y (a turn), about z (in the knot's own plane: counterclockwise as she sees it) */
function rx(a) { var c = Math.cos(a), s = Math.sin(a); return [[1, 0, 0], [0, c, s], [0, -s, c]]; }
function ry(a) { var c = Math.cos(a), s = Math.sin(a); return [[c, 0, -s], [0, 1, 0], [s, 0, c]]; }
function rz(a) { var c = Math.cos(a), s = Math.sin(a); return [[c, s, 0], [-s, c, 0], [0, 0, 1]]; }
function mm(A, B) { return [mulM(A, B[0]), mulM(A, B[1]), mulM(A, B[2])]; }
/* the knot's whole turn, outermost first: its lean (the weighted turn's, and the twirl's), its nod toward her (the weighted turn's), its turn
   about its upright (the sway, the wobble, the weighted turn, the pointer), the sway's tip, and last its loops' turn in their own plane (the
   engine). In CSS's terms: Ingenium's seal sways by rotateY and rotateX, and its star turns inside it by rotate; CSS counts a turn clockwise and
   a tip the other way, so their signs are turned here. */
function orient(o) { return mm(rz(o.lean), mm(rx(o.nodW), mm(ry(o.yaw), mm(rx(o.nodO), rz(o.spin))))); }
/* the heart's motion for the shader (hs): its lift, its size, and its turn against the loops */
function hsOf(o) { var r = o.ht - o.spin; return [o.lift, o.beat, Math.cos(r), -Math.sin(r)]; }
var SWAY = [[0, -1], [0.5, 1], [1, -1]], LIFT = [[0, 0], [0.25, 1], [0.5, 0], [0.75, 1], [1, 0]],
  ENG = [[0, 0], [0.22, 90], [0.44, 180], [0.66, 270], [0.88, 360], [1, 360]], BEAT = [[0, 1], [0.14, 1.18], [0.28, 1.04], [0.42, 1.12], [0.56, 1], [1, 1]];
/* home: the knot at the sphere's heart (it turns steadily, as the engine of Ingenium's Home does, and it never turns by itself: it is always
   turning); otherwise a logo */
/* the stone's own (its press, as Adamas's stone answers one): it turns once round about its upright (1.3 s, on the curve of the ring of Ingenium's
   seal) and beats once. A light passed through it too, when pressed and every 8 to 12 seconds, until she asked for it to go (her words,
   4 December 2026: "I don't likw the greyish bright light that gets applied to the sapphire when I click on it"); its sparkles stay */
var GEMT = 1.3;
function SealMotion(home) {
  var wt = Weight(), T = 0, sw = 1.75, eng = 0, ctr = 0, bt = 0, F = null, again = false, count = 0, prev = "", next = 40 + Math.random() * 30;
  var G = null;
  /* the light passing through the stone: none now, at her word (its direction, in the view's axes, and its strength: [0, 0, 1, 0] is none) */
  function gf() { return [0, 0, 1, 0]; }
  /* a press on the stone: "gem", or "still" (Motion: Still: nothing moves) */
  function gem(noMove) { if (noMove) return "still"; if (!G) G = { t0: T, d: Math.random() < 0.5 ? -1 : 1 }; return "gem"; }
  /* the sway starts a quarter through, so the knot first faces her as it swings */
  var ORDER = ["spin", "pulse", "hop", "wobble", "twirl", "beat", "turn"].filter(function (n) { return !home || n !== "hop"; });
  /* how long each flourish lasts: its longest part */
  var LONG = { spin: 1.3, pulse: 1.17, hop: 1.0, wobble: 1.25, twirl: 1.1, beat: 1.1, grand: 1.3 };
  function pick() { count++; if (count % 7 === 0) return "grand"; var c = ORDER.filter(function (n) { return n !== prev; }); return c[Math.floor(Math.random() * c.length)]; }
  function start(name, auto) { if (!auto) prev = name; F = { name: name, t0: T, d: Math.random() < 0.5 ? -1 : 1, auto: !!auto }; if (name === "turn") wt.press(); return name; }
  /* a press: the flourish it plays, "again" (one more is queued), or "still" (Motion: Still: nothing moves) */
  function press(noMove) {
    if (noMove) return "still";
    if (F && !F.auto) { again = true; return "again"; }
    next = Math.max(next, T + 55 + Math.random() * 10);
    return start(pick(), false);
  }
  /* o: hover (the sway waits), calm, still (Motion: Still), seen (seconds on the screen). Gives the name of a flourish it began, if any */
  function step(dt, o) {
    T += dt;
    if (o.still) { F = null; again = false; G = null; if (wt.busy()) wt = Weight(); return ""; }
    if (!o.hover) sw += dt; eng += dt / (o.calm ? 13 : 9); ctr += dt / 6.4; bt += dt / 3.2;
    wt.step(dt);
    var began = "";
    if (F && (F.name === "turn" ? !wt.busy() : T - F.t0 >= LONG[F.name])) { F = null; if (again) { again = false; began = start(pick(), false); } }
    if (!home && !F && !wt.busy() && o.seen > 2 && T >= next) { began = start("turn", true); next = T + 55 + Math.random() * 10; }
    if (G && T - G.t0 >= GEMT) G = null;
    return began;
  }
  /* a: how much of the weighted turn's lean and swing Motion allows (Full 1, Calm 0.5) */
  function pose(a, noMove) {
    if (noMove) return { yaw: 0, nodO: 0, nodW: 0, lean: 0, spin: 0, ht: 0, beat: 1, lift: 0, zoom: 1, jw: 0, gf: gf() };
    var M = wt.s, s = kf(SWAY, fr(sw / 7), EZ.io), hb = 0.45 * (kf(BEAT, fr(bt), EZ.io) - 1);
    var o = { yaw: M.th + 18 * DEG * s, nodO: 5 * DEG * s, nodW: M.nod * a, lean: M.roll * a, spin: home ? TAU * fr(eng) : -DEG * kf(ENG, fr(eng), EZ.eng),
      ht: (home ? -1 : 1) * TAU * fr(ctr), beat: 1, lift: 4 * kf(LIFT, fr(sw / 7), EZ.io), zoom: 1, jw: (M.ga - M.th) * a, gf: gf() };
    /* the stone's own turn, about its upright, and its beat */
    if (G) { var tg = T - G.t0; o.jw += G.d * TAU * EZ.ring(cl(tg / GEMT)); hb += 0.3 * (kfw([[0, 1], [0.3, 1.12], [1, 1]], tg, EZ.io) - 1); }
    if (F && F.name !== "turn") {
      var t = T - F.t0, d = F.d, n = F.name;
      /* the spin: the loops go round once (1.15 s), the sapphire once the other way (1.3 s), and it swells (0.9 s) */
      if (n === "spin" || n === "grand") { o.spin -= d * TAU * EZ.spin(cl(t / 1.15)); o.ht += d * TAU * EZ.ring(cl(t / 1.3)); hb += 0.35 * (kfw([[0, 1], [0.35, 1.14], [1, 1]], t / 0.9, EZ.io) - 1); }
      /* the pulse: the whole knot swells and settles (0.95 s) */
      if (n === "pulse") o.zoom *= 1 + 0.5 * (kfw([[0, 1], [0.28, 1.13], [0.6, 0.97], [0.8, 1.03], [1, 1]], t / 0.95, EZ.out) - 1);
      /* the wobble: it turns 30 degrees one way, 20 back, 11 and 4, and is still (1.25 s) */
      if (n === "wobble") o.yaw += d * DEG * kfw([[0, 0], [0.2, 30], [0.45, -20], [0.68, 11], [0.86, -4], [1, 0]], t / 1.25, EZ.io);
      /* the twirl: the whole knot goes round in her view, drawing in and out, while its loops go half round against it (1.1 s) */
      if (n === "twirl") { var e = EZ.spring(cl(t / 1.1)); o.lean -= d * DEG * kf([[0, 0], [0.45, 180], [0.8, 360], [1, 360]], e); o.zoom *= kf([[0, 1], [0.45, 0.9], [0.8, 1.04], [1, 1]], e); o.spin += d * Math.PI * e; }
      /* the beat: the sapphire beats twice, strongly, and the knot with it, a little (1.1 s) */
      if (n === "beat") { hb += 0.35 * (kfw([[0, 1], [0.14, 1.3], [0.3, 1.04], [0.46, 1.24], [0.7, 1], [1, 1]], t / 1.1, EZ.io) - 1); o.zoom *= 1 + 0.5 * (kfw([[0, 1], [0.14, 1.04], [0.3, 1], [0.46, 1.03], [1, 1]], t / 1.1, EZ.io) - 1); }
    }
    o.beat = 1 + Math.min(0.10, hb); return o;
  }
  return { press: press, gem: gem, step: step, pose: pose, busy: function () { return !!F || wt.busy() || !!G; }, state: function () { return wt.s; },
    playing: function () { return F ? F.name : (G ? "gem" : ""); }, soon: function (s) { next = T + s; }, flashSoon: function () {} };
}

/* ================= the stone's sparkles ================= */
/* points on its crown, each with its facet's direction (in the stone's own units), as R292 places its sparkles */
/* KSJ: the knot's size in the sphere (as KS in its drawing); GS: the stone there is a fifth larger than in the logo, in the slimmer knot's wider
   window (at its full beat it reaches 19.3 of the window's 20.4) */
var RG = 14.6, GZ = 3.0, KSJ = 0.00729, GS = 1.2;
var CROWN = (function () {
  var out = [], D2R = Math.PI / 180, i, a, F = [[0.566406, 0.824126, 0], [0.338603, 0.930418, 0.140254], [0.643453, 0.75471, 0.127991], [0.545493, 0.75471, 0.364487]];
  function nOf(g, k) { var n = F[g]; for (var j = 0; j < k; j++) n = [0.70710678 * (n[0] - n[2]), n[1], 0.70710678 * (n[0] + n[2])]; return n; }
  function at(r, y, a) { return [r * Math.cos(a * D2R), y, r * Math.sin(a * D2R)]; }
  for (i = 0; i < 8; i++) { a = i * 45; out.push({ p: at(0.78, 0.17, a), n: nOf(0, i) }); out.push({ p: at(0.60, 0.27, a + 22.5), n: nOf(1, i) });
    out.push({ p: at(0.93, 0.06, a + 11.25), n: nOf(2, i) }); out.push({ p: at(0.93, 0.06, a + 33.75), n: nOf(3, i) }); }
  for (i = 0; i < 5; i++) out.push({ p: at(0.3, 0.31, i * 72 + 15), n: [0, 1, 0] });
  return out;
})();
/* the stones (0, the round brilliant; and the three round ones offered): a page chooses with data-stone on <html>, a logo with opt.stone */
var STONES = { cut: 0, dome: 1, round: 2, ball: 3, galaxy: 4 };
function stoneOf(o, o2) {
  var v = o && o.stone !== undefined ? o.stone : o2 && o2.stone !== undefined ? o2.stone : D.documentElement.getAttribute("data-stone");
  if (typeof v === "number") return v;
  return STONES[v] !== undefined ? STONES[v] : 3;
}
/* the program of a drawing, made for one stone */
/* (4, the galaxy ball, is the ball's program with its galaxy) */
function fsFor(fs, k) { return "#define STONE " + (k === 4 ? 3 : k) + "\n" + (k === 4 ? "#define GALAXY\n" : "") + fs; }
/* where each stone sparkles: points on its surface, each with its direction there (the dome's on its smooth face, the ball's on its facets;
   the faceted round stone has the brilliant's crown, so its crown's points) */
var SPK = (function () {
  var D2R = Math.PI / 180, dome = [{ p: [0, 0.5, 0], n: [0, 1, 0] }], ball = [], j, a;
  [18, 36, 54, 70].forEach(function (th, r) { for (j = 0; j < 12; j++) { a = (j * 30 + r * 15) * D2R;
    var p = [Math.sin(th * D2R) * Math.cos(a), 0.5 * Math.cos(th * D2R), Math.sin(th * D2R) * Math.sin(a)]; dome.push({ p: p, n: nrm([p[0], p[1] / 0.25, p[2]]) }); } });
  [22.5, 45, 67.5, 90, 112.5, 135, 157.5].forEach(function (th, r) { for (j = 0; j < 16; j++) { a = ((r % 2 ? 11.25 : 0) + j * 22.5) * D2R;
    var n = [Math.sin(th * D2R) * Math.cos(a), Math.cos(th * D2R), Math.sin(th * D2R) * Math.sin(a)]; ball.push({ p: sc(n, 0.98), n: n }); } });
  ball.push({ p: [0, 0.98, 0], n: [0, 1, 0] }, { p: [0, -0.98, 0], n: [0, -1, 0] });
  return [CROWN, dome, CROWN, ball, ball];
})();
/* the stone's own points and directions, carried to the world: through its turn against the loops and its swing, its size and lift, and M (the
   knot's turn; in the sphere, the sphere's turn too); sc: the knot's size there */
function gemW(M, sc, o, gs) {
  var hs = hsOf(o), c = hs[2], s = hs[3], jc = Math.cos(o.jw), js = Math.sin(o.jw), k = RG * hs[1] * (gs || 1);
  function rot(g) { var q = [g[0], -g[2], g[1]]; q = [c * q[0] + s * q[1], -s * q[0] + c * q[1], q[2]]; return [jc * q[0] + js * q[2], q[1], -js * q[0] + jc * q[2]]; }
  return { p: function (g) { var v = rot(g); return mulM(M, [v[0] * k * sc, v[1] * k * sc, (v[2] * k + GZ + hs[0]) * sc]); }, n: function (g) { return nrm(mulM(M, rot(g))); },
    mid: function () { return mulM(M, [0, 0, (GZ + hs[0]) * sc]); }, r: k * sc };
}
/* from the view's axes (x right, y down, z toward her) to the world */
function v2w(cam, v) { return ad(ad(sc(cam.R, v[0]), sc(cam.U, -v[1])), sc(cam.F, -v[2])); }
var NOSP = new Float32Array(16);
/* the sparkles, as the Adamas stone's (R292): where a crown facet sends the key light, or the light passing through, to her eye; and now and then a
   small glint on a facet, more while the light passes and after a press. At most four at a time, drawn by the shader as Ingenium's star */
function GemFx() {
  var tw = [], lastT = -1, boostT = -99, sp = new Float32Array(16);
  /* t: seconds; W: gemW(...); cam: the camera as drawn; cw, ch: the canvas in pixels; keyW: the key light (in the world); F: the passing light
     ({ d: its direction in the world, w: its strength }) or null; rpx: the stone's radius on the screen; twinkle: whether glints come and go */
  function sprites(t, W, cam, cw, ch, keyW, F, rpx, twinkle, pts) {
    pts = pts || CROWN;   /* the stone's own points (SPK) */
    var dt = lastT < 0 ? 0 : Math.min(0.1, Math.max(0, t - lastT)); lastT = t;
    var c = [], i, pb = t - boostT < 1.6 ? 1 : 0, fw = F ? F.w : 0;
    function at(s) { var P = W.p(s.p), N = W.n(s.n), V = nrm(sub(cam.P, P)); return dot(N, V) > 0.08 ? { P: P, N: N, V: V } : null; }
    function spec(L, q) { return 2 * dot(q.N, L) * dot(q.N, q.V) - dot(L, q.V); }
    for (i = 0; i < pts.length; i++) {
      var q = at(pts[i]); if (!q) continue;
      var k = spec(keyW, q), c0 = pb ? 0.955 : 0.968, a = k > c0 ? Math.pow((k - c0) / (1 - c0), 2) : 0;
      if (fw > 0.05) { var f = spec(F.d, q); if (f > 0.93) a = Math.max(a, Math.pow((f - 0.93) / 0.07, 1.5) * fw); }
      if (a > 0.02) c.push({ P: q.P, a: Math.min(1, a), r: 0.3 + 0.4 * Math.min(1, a) });
    }
    if (twinkle && Math.random() < (1.1 + 5 * fw + 6 * pb) * dt && tw.length < 6) tw.push({ s: pts[Math.floor(Math.random() * pts.length)], t0: t, life: 0.25 + Math.random() * 0.3, r: 0.2 + Math.random() * 0.18 });
    for (i = tw.length - 1; i >= 0; i--) {
      var w = tw[i], age = (t - w.t0) / w.life; if (!twinkle || age >= 1 || age < 0) { tw.splice(i, 1); continue; }
      var qq = at(w.s); if (!qq) continue; var aa = Math.pow(Math.sin(Math.PI * age), 2); c.push({ P: qq.P, a: aa * 0.85, r: w.r * (0.7 + 0.5 * aa) });
    }
    c.sort(function (x, y) { return y.a - x.a; });
    for (i = 0; i < 4; i++) { var e = c[i]; if (!e) { sp[i * 4 + 2] = 0; continue; } var pr = project(cam, e.P, cw, ch); sp[i * 4] = pr.x; sp[i * 4 + 1] = ch - pr.y; sp[i * 4 + 2] = e.a; sp[i * 4 + 3] = Math.max(3, rpx * e.r); }
    return sp;
  }
  return { sprites: sprites, burst: function (t) { boostT = t; } };
}

/* ================= the drawings as solid shapes =================
   Her words (4 December 2026): "fix the overheating issue on my device by the preview, its moving faster but it is still moving slow". Until now
   each picture was found ray by ray: for every pixel the graphics chip felt its way along a ray toward the knot or the rings, up to 120 small
   steps, and then felt round the point it found some 20 times more for its normal, its shade and its shadow. A sphere 560 by 520 pixels asked
   millions of such steps for each picture, 20 or 30 pictures a second, and a modest tablet's chip was full, hot, and behind. Now the same
   shapes, from the same measures (the loops' bars and their channel, the rings, the jewels, the stand), are made once, when the page opens, as
   surfaces of small flat pieces, which any graphics chip draws with almost no work, and each pixel is lit once, by the same light and the same
   gold, enamel, pearl and stone as before (the drawing's own lines of code). The shade in the hollows, which never changes on a rigid thing, is
   worked out once for each point of a surface, by the measure the drawing used for it; the shadows, which change as the knot and the cage turn
   in the light, are still found each time, as before, but only on the pixels the shapes cover. The stone is still traced inside, facet by facet,
   as the Adamas stone is, on its own pixels. Edges are smoothed by the chip itself (multisampling). Where the chip cannot draw this way, the
   drawing is traced as before. */
var Mesh = (function () {
  var GEO = {}, STAT = { ms: {} };   /* the shapes, made once for the page and shared by every drawing */
  function clp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function wv(t) { t = clp(t, -1, 1); return t * (1.5 - 0.5 * t * t); }
  function dwv(t) { return t <= -1 || t >= 1 ? 0 : 1.5 - 1.5 * t * t; }
  function len3(x, y, z) { return Math.sqrt(x * x + y * y + z * z); }
  function nz(v) { var l = len3(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }
  var ID = function (v) { return v; };

  /* ---- the knot's measures, as the drawing's (KH, KW, KT, KR, KC; THIN in the sphere) ---- */
  var THICK = { H: 13.0, W: 12.0, T: 9.6, R: 7.8, C: 28.8 }, SLIM = { H: 9.5, W: 8.4, T: 6.8, R: 5.4, C: 28.8 };
  function box2(wx, wy, bx, by, r) { var dx = Math.abs(wx) - bx + r, dy = Math.abs(wy) - by + r; return Math.sqrt(Math.max(dx, 0) * Math.max(dx, 0) + Math.max(dy, 0) * Math.max(dy, 0)) + Math.min(Math.max(dx, dy), 0) - r; }
  function kBand(x, y, z, s, K) {
    var qx = s > 0 ? x : y, qy = s > 0 ? y : x, ey = qy - clp(qy, -32, 32), dc = Math.sqrt(qx * qx + ey * ey) - K.C, wy = z + s * K.H * wv(x / K.C) * wv(y / K.C);
    return Math.max(box2(dc, wy, K.W, K.T, K.R), -box2(dc, wy - K.T, 1.15, 1.35, 0.45)) * 0.84;
  }
  function knotD(x, y, z, K) { return Math.min(kBand(x, y, z, 1, K), kBand(x, y, z, -1, K)); }

  /* ---- a shape in the making: its points (where, which way it faces, its shade in the hollows) and its triangles, each turned to face out ---- */
  function Builder() {
    var P = [], N = [], A = [], I = [];
    function v(p, n, a) { P.push(p[0], p[1], p[2]); N.push(n[0], n[1], n[2]); A.push(a); return P.length / 3 - 1; }
    function t(a, b, c) {
      var ax = P[a * 3], ay = P[a * 3 + 1], az = P[a * 3 + 2], ux = P[b * 3] - ax, uy = P[b * 3 + 1] - ay, uz = P[b * 3 + 2] - az, vx = P[c * 3] - ax, vy = P[c * 3 + 1] - ay, vz = P[c * 3 + 2] - az;
      var cx = uy * vz - uz * vy, cy = uz * vx - ux * vz, cz = ux * vy - uy * vx;
      if (cx * cx + cy * cy + cz * cz < 1e-26) return;   /* no area (at a pole) */
      var nx = N[a * 3] + N[b * 3] + N[c * 3], ny = N[a * 3 + 1] + N[b * 3 + 1] + N[c * 3 + 1], nzz = N[a * 3 + 2] + N[b * 3 + 2] + N[c * 3 + 2];
      if (cx * nx + cy * ny + cz * nzz < 0) I.push(a, c, b); else I.push(a, b, c);
    }
    function done() {
      var n = P.length / 3, V = new Float32Array(n * 7);
      for (var i = 0; i < n; i++) { V[i * 7] = P[i * 3]; V[i * 7 + 1] = P[i * 3 + 1]; V[i * 7 + 2] = P[i * 3 + 2]; V[i * 7 + 3] = N[i * 3]; V[i * 7 + 4] = N[i * 3 + 1]; V[i * 7 + 5] = N[i * 3 + 2]; V[i * 7 + 6] = A[i]; }
      if (n > 65535) throw new Error("shape too large: " + n);
      return { v: V, i: new Uint16Array(I), n: I.length, nv: n };
    }
    return { v: v, t: t, q: function (a, b, c, d) { t(a, b, c); t(a, c, d); }, done: done };
  }
  function grid(B, rows, wrapRows, wrapCols) {
    var R = rows.length, C = rows[0].length;
    for (var r = 0; r < (wrapRows ? R : R - 1); r++) { var a = rows[r], b = rows[(r + 1) % R];
      for (var j = 0; j < (wrapCols ? C : C - 1); j++) { var j1 = (j + 1) % C; B.q(a[j], b[j], b[j1], a[j1]); } }
  }

  /* ---- the knot: each loop is its bar (a rounded oblong, KW across and KT deep, its corners rounded to KR, a channel 2.3 wide and 1.35 deep
     along its crown) carried round its middle line (KC from an upright 64 long), rising over the other loop and dipping under it as the drawing's
     own loops do (wv). Each point is where the drawing's measure is nought, and faces as the measure rises (its gradient), so the light falls
     on it exactly as before ---- */
  /* how finely the knot is made, for the size it is drawn at: s, a small logo (the header's); m, the logo on a page and the knot in the sphere;
     l, a large picture (the app icons). nS and nA: steps along each straight and each round end of a loop; the rest: steps across its bar.
     A graphics chip lights a shape in squares of four pixels, so pieces much smaller than that only waste its work. */
  var LOD = { s: { nS: 14, nA: 26, arc: 4, top: 1, side: 1, bot: 2, chW: 1, chA: 2, chF: 1 }, m: { nS: 28, nA: 52, arc: 7, top: 2, side: 1, bot: 3, chW: 1, chA: 3, chF: 1 },
    l: { nS: 40, nA: 72, arc: 12, top: 3, side: 2, bot: 4, chW: 2, chA: 5, chF: 2 } };
  function section(K, L) {
    var cx = K.W - K.R, cy = K.T - K.R, r = K.R, S = [], cur = [], H = Math.PI / 2, gw = 1.15, gc = 0.45, gx = gw - gc, gy = K.T - 0.9, gb = K.T - 1.35;
    function pt(a, b, na, nb) { var l = cur[cur.length - 1]; if (l && Math.abs(l[0] - a) < 1e-9 && Math.abs(l[1] - b) < 1e-9) return; cur.push([a, b, na, nb]); }
    function arc(ox, oy, rr, a0, a1, n, sg) { for (var i = 0; i <= n; i++) { var q = a0 + (a1 - a0) * i / n, c = Math.cos(q), s = Math.sin(q); pt(ox + rr * c, oy + rr * s, sg * c, sg * s); } }
    function line(a0, b0, a1, b1, na, nb, n) { for (var i = 0; i <= n; i++) pt(a0 + (a1 - a0) * i / n, b0 + (b1 - b0) * i / n, na, nb); }
    line(gw, K.T, cx, K.T, 0, 1, L.top); arc(cx, cy, r, H, 0, L.arc, 1); line(K.W, cy, K.W, -cy, 1, 0, L.side); arc(cx, -cy, r, 0, -H, L.arc, 1);
    line(cx, -K.T, -cx, -K.T, 0, -1, L.bot); arc(-cx, -cy, r, -H, -2 * H, L.arc, 1); line(-K.W, -cy, -K.W, cy, -1, 0, L.side); arc(-cx, cy, r, -2 * H, -3 * H, L.arc, 1);
    line(-cx, K.T, -gw, K.T, 0, 1, L.top); S.push(cur); cur = [];
    /* the channel: its faces look into it */
    line(-gw, K.T, -gw, gy, 1, 0, L.chW); arc(-gx, gy, gc, Math.PI, 1.5 * Math.PI, L.chA, -1); line(-gx, gb, gx, gb, 0, 1, L.chF); arc(gx, gy, gc, 1.5 * Math.PI, 2 * Math.PI, L.chA, -1);
    line(gw, gy, gw, K.T, -1, 0, L.chW); S.push(cur);
    return S;
  }
  function path(K, nS, nA) {
    var out = [], i, a;
    for (i = 0; i < nS; i++) out.push([K.C, -32 + 64 * i / nS, 1, 0]);
    for (i = 0; i < nA; i++) { a = Math.PI * i / nA; out.push([K.C * Math.cos(a), 32 + K.C * Math.sin(a), Math.cos(a), Math.sin(a)]); }
    for (i = 0; i < nS; i++) out.push([-K.C, 32 - 64 * i / nS, -1, 0]);
    for (i = 0; i < nA; i++) { a = Math.PI + Math.PI * i / nA; out.push([K.C * Math.cos(a), -32 + K.C * Math.sin(a), Math.cos(a), Math.sin(a)]); }
    return out;
  }
  function knot(K, ao, L) {
    var B = Builder(), C = path(K, L.nS, L.nA), S = section(K, L);
    [1, -1].forEach(function (s) {
      S.forEach(function (strip) {
        var rows = [];
        C.forEach(function (c) {
          var row = [];
          strip.forEach(function (e) {
            var qx = c[0] + e[0] * c[2], qy = c[1] + e[0] * c[3], x = s > 0 ? qx : qy, y = s > 0 ? qy : qx, nx = s > 0 ? c[2] : c[3], ny = s > 0 ? c[3] : c[2];
            var X = x / K.C, Y = y / K.C, zc = -s * K.H * wv(X) * wv(Y), zx = -s * K.H * dwv(X) / K.C * wv(Y), zy = -s * K.H * wv(X) * dwv(Y) / K.C;
            var p = [x, y, zc + e[1]], n = nz([e[2] * nx - e[3] * zx, e[2] * ny - e[3] * zy, e[3]]);
            row.push(B.v(p, n, ao(p, n)));
          });
          rows.push(row);
        });
        grid(B, rows, true, false);
      });
    });
    return B.done();
  }
  /* the logo's shade in the hollows, as its drawing measures it (two soundings, 2.4 and 8 from the surface) */
  function aoLogo(p, n) {
    var a = knotD(p[0] + n[0] * 2.4, p[1] + n[1] * 2.4, p[2] + n[2] * 2.4, THICK), b = knotD(p[0] + n[0] * 8, p[1] + n[1] * 8, p[2] + n[2] * 8, THICK);
    return clp(0.5 + 0.5 * a / 2.4, 0, 1) * clp(0.6 + 0.4 * b / 8, 0, 1);
  }
  /* the sphere's (calcAO: four soundings, 0.014 to 0.14 from the surface, in the sphere's units) */
  function calcAO(p, n, d) { var o = 0, s = 1; for (var i = 0; i < 4; i++) { var h = 0.014 + 0.042 * i; o += (h - d(p[0] + n[0] * h, p[1] + n[1] * h, p[2] + n[2] * h)) * s; s *= 0.6; } return clp(1 - 2.8 * o, 0, 1); }
  var KSJ_ = 0.00729, RG_ = 14.6, GZ_ = 3.0, GS_ = 1.2;
  /* in the sphere the knot's hollows are measured with the stone at its heart (at rest: the ball's, 0.98 of its girdle's radius) */
  function aoSlim(p, n) { return calcAO([p[0] * KSJ_, p[1] * KSJ_, p[2] * KSJ_], n, function (x, y, z) { var X = x / KSJ_, Y = y / KSJ_, Z = z / KSJ_;
    return Math.min(knotD(X, Y, Z, SLIM), len3(X, Y, Z - GZ_) - RG_ * GS_ * 0.98) * KSJ_; }); }

  /* ---- the sphere's parts, by the drawing's measures (RC, RM, RH: the cage's, the meridian's and the horizon's radii) ---- */
  var RC = 0.86, RM = 1.08, RH = 1.10, LAT = 40 * Math.PI / 180, EPS = 23.44 * Math.PI / 180, PA = [Math.cos(LAT), Math.sin(LAT), 0];
  function band(x, y, z, R, w, t) { var dx = Math.abs(Math.sqrt(x * x + z * z) - R) - w, dy = Math.abs(y) - t; return Math.min(Math.max(dx, dy), 0) + Math.sqrt(Math.max(dx, 0) * Math.max(dx, 0) + Math.max(dy, 0) * Math.max(dy, 0)) - 0.006; }
  function capD(p, a, b, r) { var pa = [p[0] - a[0], p[1] - a[1], p[2] - a[2]], ba = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], h = clp((pa[0] * ba[0] + pa[1] * ba[1] + pa[2] * ba[2]) / (ba[0] * ba[0] + ba[1] * ba[1] + ba[2] * ba[2]), 0, 1); return len3(pa[0] - ba[0] * h, pa[1] - ba[1] * h, pa[2] - ba[2] * h) - r; }
  function smin(a, b, k) { var h = clp(0.5 + 0.5 * (b - a) / k, 0, 1); return b + (a - b) * h - k * h * (1 - h); }
  function ell(x, y, z, rx, ry, rz) { var k0 = len3(x / rx, y / ry, z / rz), k1 = len3(x / (rx * rx), y / (ry * ry), z / (rz * rz)); return k0 * (k0 - 1) / Math.max(k1, 1e-5); }
  function cone(qx, qy, h, r1, r2) {
    var k1x = r2, k1y = h, k2x = r2 - r1, k2y = 2 * h, cax = qx - Math.min(qx, qy < 0 ? r1 : r2), cay = Math.abs(qy) - h;
    var f = clp(((k1x - qx) * k2x + (k1y - qy) * k2y) / (k2x * k2x + k2y * k2y), 0, 1), cbx = qx - k1x + k2x * f, cby = qy - k1y + k2y * f, s = cbx < 0 && cay < 0 ? -1 : 1;
    return s * Math.sqrt(Math.min(cax * cax + cay * cay, cbx * cbx + cby * cby));
  }
  function rcyl(qx, qy, R, h, rb) { var dx = qx - (R - rb), dy = Math.abs(qy) - (h - rb); return Math.min(Math.max(dx, dy), 0) + Math.sqrt(Math.max(dx, 0) * Math.max(dx, 0) + Math.max(dy, 0) * Math.max(dy, 0)) - rb; }
  /* the stand, turned about the upright: r from it, at the height y */
  function standD(r, y) {
    var d = capD([r, y, 0], [0, -1.13, 0], [0, -1.52, 0], 0.028);
    d = smin(d, Math.sqrt(r * r + (y + 1.25) * (y + 1.25)) - 0.058, 0.03); d = smin(d, ell(r, y + 1.40, 0, 0.045, 0.07, 0.045), 0.02);
    d = smin(d, cone(r, y + 1.555, 0.045, 0.16, 0.035), 0.03); d = smin(d, ell(r, y + 1.60, 0, 0.34, 0.065, 0.34), 0.02);
    return Math.min(d, rcyl(r, y + 1.635, 0.42, 0.024, 0.014));
  }
  function pivots(p) { var d = 1e5; [1, -1].forEach(function (s) { var a = [PA[0] * s, PA[1] * s, PA[2] * s];
    d = Math.min(d, capD(p, [a[0] * (RC + 0.012), a[1] * (RC + 0.012), a[2] * (RC + 0.012)], [a[0] * (RM - 0.03), a[1] * (RM - 0.03), a[2] * (RM - 0.03)], 0.015),
      len3(p[0] - a[0] * (RM - 0.032), p[1] - a[1] * (RM - 0.032), p[2] - a[2] * (RM - 0.032)) - 0.032); }); return d; }
  /* the parts that stand still in the sphere's own axes: the meridian, the horizon, the pivots, the crown and the stand */
  function fixedD(x, y, z) {
    var d = Math.min(band(x, z, y, RM, 0.050, 0.019), band(x, y, z, RH, 0.098, 0.017), pivots([x, y, z]));
    var cy = y - RM - 0.158, tr = Math.sqrt(x * x + cy * cy) - 0.052;
    d = Math.min(d, len3(x, y - (RM + 0.07), z) - 0.042, Math.sqrt(tr * tr + z * z) - 0.013);
    if (y < -1.0) d = Math.min(d, standD(Math.sqrt(x * x + z * z), y));
    return d;
  }
  /* the jewels' places on the ecliptic, in its own axes: one every sixty degrees from 0.35 radians (as the drawing finds them) */
  var JV = (function () { var v = [0.93937271, 0.34289781], out = []; for (var i = 0; i < 6; i++) { out.push([v[0] * RC, 0, v[1] * RC]); v = [0.5 * v[0] - 0.8660254 * v[1], 0.8660254 * v[0] + 0.5 * v[1]]; } return out; })();
  var JR = 0.078;   /* a jewel's size at rest */
  /* the ecliptic's axes in the cage's (the ecliptic is the cage's equator tipped by 23.44 degrees about its x) */
  function e2c(q) { var c = Math.cos(EPS), s = Math.sin(EPS); return [q[0], q[1] * c - q[2] * s, q[1] * s + q[2] * c]; }
  function c2e(q) { var c = Math.cos(EPS), s = Math.sin(EPS); return [q[0], q[1] * c + q[2] * s, -q[1] * s + q[2] * c]; }
  /* the parts that turn with the cage, in its axes: its three rings, the ecliptic with its jewels and their collars, and the pivots (on its
     upright, so the same in every turn) */
  function cageD(x, y, z) {
    var d = Math.min(band(x, y, z, RC, 0.030, 0.013), band(y, x, z, RC, 0.024, 0.011), band(x, z, y, RC, 0.024, 0.011));
    var e = c2e([x, y, z]); d = Math.min(d, band(e[0], e[1], e[2], RC, 0.056, 0.015));
    for (var i = 0; i < 6; i++) { var qx = e[0] - JV[i][0], qy = e[1], qz = e[2] - JV[i][2], tr = Math.sqrt(qx * qx + qz * qz) - JR * 0.97;
      d = Math.min(d, len3(qx, qy, qz) - JR, Math.sqrt(tr * tr + qy * qy) - 0.0115); }
    return Math.min(d, capD([x, y, z], [0, RC + 0.012, 0], [0, RM - 0.03, 0], 0.015), capD([x, y, z], [0, -RC - 0.012, 0], [0, -RM + 0.03, 0], 0.015));
  }
  /* a ring as the drawing's band: in its own axes flat about the upright (y), R from it, w on each side across and t up and down, its edges
     rounded by 0.006; sw carries its own axes to the part's */
  function ring(B, R, w, t, sw, ao, nU) {
    var e = 0.006, S = [], H = Math.PI / 2, rows = [], i;
    function arc(ox, oy, a0, a1, n) { for (var k = 0; k <= n; k++) { var q = a0 + (a1 - a0) * k / n; S.push([ox + e * Math.cos(q), oy + e * Math.sin(q), Math.cos(q), Math.sin(q)]); } }
    function line(a0, b0, a1, b1, na, nb, n) { for (var k = 1; k < n; k++) S.push([a0 + (a1 - a0) * k / n, b0 + (b1 - b0) * k / n, na, nb]); }
    arc(w, t, 0, H, 2); line(w, t + e, -w, t + e, 0, 1, 2); arc(-w, t, H, 2 * H, 2); line(-w - e, t, -w - e, -t, -1, 0, 1);
    arc(-w, -t, 2 * H, 3 * H, 2); line(-w, -t - e, w, -t - e, 0, -1, 2); arc(w, -t, 3 * H, 4 * H, 2); line(w + e, -t, w + e, t, 1, 0, 1);
    for (i = 0; i < nU; i++) { var f = 2 * Math.PI * i / nU, c = Math.cos(f), s = Math.sin(f), row = [];
      S.forEach(function (q) { var p = sw([(R + q[0]) * c, q[1], (R + q[0]) * s]), n = sw([q[2] * c, q[3], q[2] * s]); row.push(B.v(p, n, ao(p, n))); });
      rows.push(row); }
    grid(B, rows, true, true);
  }
  /* a thing turned about an upright (its own y): prof, from its top to its bottom, [r, y, nr, ny]; sw turns it into the part's axes, off moves it */
  function lathe(B, prof, nU, sw, ao, off) {
    var rows = []; off = off || [0, 0, 0];
    prof.forEach(function (q) { var row = []; for (var i = 0; i < nU; i++) { var f = 2 * Math.PI * i / nU, c = Math.cos(f), s = Math.sin(f), a = sw([q[0] * c, q[1], q[0] * s]), p = [a[0] + off[0], a[1] + off[1], a[2] + off[2]], n = nz(sw([q[2] * c, q[3], q[2] * s])); row.push(B.v(p, n, ao(p, n))); } rows.push(row); });
    grid(B, rows, false, true);
  }
  function ballProf(r, y0, n) { var out = []; for (var i = 0; i <= n; i++) { var a = Math.PI * i / n; out.push([r * Math.sin(a), y0 + r * Math.cos(a), Math.sin(a), Math.cos(a)]); } return out; }
  function torusProf(R, r, n) { var out = []; for (var i = 0; i <= n; i++) { var a = 2 * Math.PI * i / n; out.push([R + r * Math.cos(a), r * Math.sin(a), Math.cos(a), Math.sin(a)]); } return out; }
  function capProf(y0, y1, r, n) { var out = [], i, a; for (i = 0; i <= n; i++) { a = Math.PI / 2 * i / n; out.push([r * Math.sin(a), y1 + r * Math.cos(a), Math.sin(a), Math.cos(a)]); }
    for (i = 0; i <= n; i++) { a = Math.PI / 2 + Math.PI / 2 * i / n; out.push([r * Math.sin(a), y0 + r * Math.cos(a), Math.sin(a), Math.cos(a)]); } return out; }
  /* the stand's outline: walked along where its measure is nought, from the top of its stem round to the middle of its foot, in small steps
     (each brought back onto the outline by the measure), and faced as the measure rises. Where its parts meet in a crease (the plinth under the
     domed base), the outline turns at once, and both sides of the crease are kept, so a flat face stays flat. Then only the points the outline
     needs are kept: none of those left out lies more than 0.0003 from the line between two kept */
  function standProf() {
    var e = 1e-5, h = 0.0003, out = [], p = [0, -1.102], i, k;
    function g(r, y) { var gx = standD(Math.abs(r + e), y) - standD(Math.abs(r - e), y), gy = standD(Math.abs(r), y + e) - standD(Math.abs(r), y - e), l = Math.sqrt(gx * gx + gy * gy) || 1; return [gx / l, gy / l]; }
    function onto(q) { for (var j = 0; j < 6; j++) { var d = standD(Math.abs(q[0]), q[1]), n = g(q[0], q[1]); q = [q[0] - d * n[0], q[1] - d * n[1]]; } return q; }
    p = onto(p); var n0 = g(p[0], p[1]);
    out.push({ r: Math.max(0, p[0]), y: p[1], n: n0, crease: false });
    for (i = 0; i < 20000; i++) {
      var q = onto([p[0] + n0[1] * h, p[1] - n0[0] * h]), n1 = g(q[0], q[1]);
      if (q[0] <= 0 && i > 10) { var f = p[0] / (p[0] - q[0]); out.push({ r: 0, y: p[1] + (q[1] - p[1]) * f, n: [0, -1], crease: false }); break; }
      var turn = n0[0] * n1[0] + n0[1] * n1[1] < 0.9;   /* more than 26 degrees in one step: a crease */
      if (turn) out[out.length - 1].crease = true;
      out.push({ r: q[0], y: q[1], n: n1, crease: turn });
      p = q; n0 = n1;
    }
    var keep = {}, segs = [], start = 0;
    function dp(a, b) { var A = out[a], Bp = out[b], dx = Bp.r - A.r, dy = Bp.y - A.y, L = Math.sqrt(dx * dx + dy * dy) || 1e-9, worst = -1, wi = -1;
      for (var j = a + 1; j < b; j++) { var d = Math.abs((out[j].r - A.r) * dy - (out[j].y - A.y) * dx) / L; if (d > worst) { worst = d; wi = j; } }
      if (worst > 0.0003 && wi > 0) { keep[wi] = 1; dp(a, wi); dp(wi, b); } }
    for (k = 0; k < out.length; k++) if (out[k].crease || k === out.length - 1) { keep[start] = keep[k] = 1; dp(start, k); start = k; }
    var prof = [];
    for (k = 0; k < out.length; k++) if (keep[k]) prof.push([out[k].r, out[k].y, out[k].n[0], out[k].n[1]]);
    prof[0] = [0, prof[0][1], 0, 1];
    return prof;
  }
  /* carries a thing standing on y to stand on the direction a */
  function along(a) { var y = nz(a), t = Math.abs(y[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0], x = nz([t[1] * y[2] - t[2] * y[1], t[2] * y[0] - t[0] * y[2], t[0] * y[1] - t[1] * y[0]]), z = [x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]];
    return function (v) { return [x[0] * v[0] + y[0] * v[1] + z[0] * v[2], x[1] * v[0] + y[1] * v[1] + z[1] * v[2], x[2] * v[0] + y[2] * v[1] + z[2] * v[2]]; }; }
  function sphereParts() {
    var aoF = function (p, n) { return calcAO(p, n, fixedD); }, aoC = function (p, n) { return calcAO(p, n, cageD); }, XZY = function (v) { return [v[0], v[2], v[1]]; };
    var cage = Builder(); ring(cage, RC, 0.030, 0.013, ID, aoC, 192); ring(cage, RC, 0.024, 0.011, function (v) { return [v[1], v[0], v[2]]; }, aoC, 192); ring(cage, RC, 0.024, 0.011, XZY, aoC, 192);
    var ecl = Builder(); ring(ecl, RC, 0.056, 0.015, ID, function (p, n) { return calcAO(e2c(p), e2c(n), cageD); }, 192);
    var mer = Builder(); ring(mer, RM, 0.050, 0.019, XZY, aoF, 224);
    var hor = Builder(); ring(hor, RH, 0.098, 0.017, ID, aoF, 224);
    var fix = Builder();
    [1, -1].forEach(function (s) { var sw = along([PA[0] * s, PA[1] * s, PA[2] * s]);
      lathe(fix, capProf(RC + 0.012, RM - 0.03, 0.015, 3), 12, sw, aoF);
      lathe(fix, ballProf(0.032, RM - 0.032, 8), 14, sw, aoF); });
    lathe(fix, ballProf(0.042, RM + 0.07, 8), 16, ID, aoF);
    lathe(fix, torusProf(0.052, 0.013, 8), 24, XZY, aoF, [0, RM + 0.158, 0]);
    var st = Builder(); lathe(st, standProf(), 64, ID, aoF);
    /* the jewels and their collars, each in its own place on the ecliptic (made about its own middle, for the drawing's light and its lapis) */
    var jw = [], co = [];
    JV.forEach(function (c) {
      var aoJ = function (p, n) { return calcAO(e2c([p[0] + c[0], p[1] + c[1], p[2] + c[2]]), e2c(n), cageD); };
      var b = Builder(); lathe(b, ballProf(JR, 0, 10), 18, ID, aoJ); jw.push(b.done());
      var t = Builder(); lathe(t, torusProf(JR * 0.97, 0.0115, 8), 28, ID, aoJ); co.push(t.done());
    });
    return { cage: cage.done(), ecl: ecl.done(), mer: mer.done(), hor: hor.done(), fix: fix.done(), stand: st.done(), jw: jw, co: co };
  }

  /* ---- the stone as a solid with flat faces: each face is its own plane, cut down by all the others (the round stone's girdle, a true circle
     in the drawing, as 96 faces just outside it). Only where it lies is taken from here: the light in it is traced from its planes as before ---- */
  function planes(kind, C) {
    function r45(n) { return [0.70710678 * (n[0] - n[2]), n[1], 0.70710678 * (n[0] + n[2])]; }
    function eight(G, out) { var n = [G[0], G[1], G[2]]; for (var k = 0; k < 8; k++) { out.push([n[0], n[1], n[2], G[3]]); n = r45(n); } }
    var out = [], i;
    if (kind === 3) { out.push([0, 1, 0, C.RB], [0, -1, 0, C.RB]); for (i = 0; i <= 13; i++) eight(C["S" + i], out); }
    else if (kind === 2) { out.push([0, 1, 0, C.GT], [0, -1, 0, C.BOT]); for (i = 0; i < 96; i++) { var a = 2 * Math.PI * (i + 0.5) / 96; out.push([Math.cos(a), 0, Math.sin(a), 1 / Math.cos(Math.PI / 96)]); }
      ["G0", "G1", "G2", "G3", "B0", "B1", "B2", "B3", "B4", "B5"].forEach(function (k) { eight(C[k], out); }); }
    else { out.push([0, 1, 0, C.GT]); for (i = 0; i <= 8; i++) eight(C["G" + i], out); }
    return out;
  }
  function stone(kind, C) {
    var B = Builder(), one = function () { return 1; };
    if (kind === 1) {   /* the smooth dome: round from the front, HD deep on each side of its girdle (a little outside it, as the faces are flat) */
      var prof = [], k = 1.004; for (var i = 0; i <= 32; i++) { var a = Math.PI * i / 32; prof.push([k * Math.sin(a), k * C.HD * Math.cos(a), Math.sin(a), Math.cos(a) / C.HD]); }
      lathe(B, prof, 64, ID, one); return B.done();
    }
    var Pl = planes(kind, C);
    Pl.forEach(function (pl, k) {
      var n = [pl[0], pl[1], pl[2]], o = [n[0] * pl[3], n[1] * pl[3], n[2] * pl[3]], t = Math.abs(n[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0];
      var u = nz([t[1] * n[2] - t[2] * n[1], t[2] * n[0] - t[0] * n[2], t[0] * n[1] - t[1] * n[0]]), v = [n[1] * u[2] - n[2] * u[1], n[2] * u[0] - n[0] * u[2], n[0] * u[1] - n[1] * u[0]];
      var poly = [[-3, -3], [3, -3], [3, 3], [-3, 3]].map(function (s) { return [o[0] + u[0] * s[0] + v[0] * s[1], o[1] + u[1] * s[0] + v[1] * s[1], o[2] + u[2] * s[0] + v[2] * s[1]]; });
      for (var j = 0; j < Pl.length && poly.length; j++) { if (j === k) continue; var q = Pl[j], res = [];
        for (var m = 0; m < poly.length; m++) { var A = poly[m], Bq = poly[(m + 1) % poly.length], da = A[0] * q[0] + A[1] * q[1] + A[2] * q[2] - q[3], db = Bq[0] * q[0] + Bq[1] * q[1] + Bq[2] * q[2] - q[3];
          if (da <= 1e-9) res.push(A);
          if ((da < -1e-9 && db > 1e-9) || (da > 1e-9 && db < -1e-9)) { var f = da / (da - db); res.push([A[0] + (Bq[0] - A[0]) * f, A[1] + (Bq[1] - A[1]) * f, A[2] + (Bq[2] - A[2]) * f]); } }
        poly = res; }
      if (poly.length < 3) return;
      var ids = poly.map(function (p) { return B.v(p, n, 1); });
      for (var z = 1; z + 1 < ids.length; z++) B.t(ids[0], ids[z], ids[z + 1]);
    });
    return B.done();
  }
  /* the stone's measures, read from the drawing's own code, so the two never differ */
  function stoneConsts() {
    var C = {}, re = /\b([GBS]\d+)=vec4\(([^)]*)\)/g, m;
    while ((m = re.exec(LIB))) C[m[1]] = m[2].split(",").map(Number);
    function f(k) { var x = new RegExp("\\b" + k + "=([0-9.]+)").exec(LIB); return x ? +x[1] : NaN; }
    C.RB = f("RB"); C.GT = f("GT"); C.BOT = f("BOT"); C.HD = f("HD");
    return C;
  }
  function geo(k) {
    if (GEO[k]) return GEO[k];
    var t0 = performance.now();
    if (k.indexOf("knot_") === 0) GEO[k] = knot(THICK, aoLogo, LOD[k.slice(5)]);
    else if (k === "slim") GEO[k] = knot(SLIM, aoSlim, LOD.m);
    else if (k === "sphere") GEO[k] = sphereParts();
    else { var kind = +k.slice(5); GEO[k] = stone(kind === 4 ? 3 : kind, GEO.C || (GEO.C = stoneConsts())); }
    STAT.ms[k] = Math.round(performance.now() - t0);
    return GEO[k];
  }

  /* ---- the programs ----
     The shadows (how much of the key light reaches a point past the rest of the gold) change as the knot and the cage turn, so they are found
     for each picture, by the drawing's own search along the light; but once for each point of a shape (in its vertex program), and only for
     the points that face her, not for every pixel: a piece of a shape takes the shadows of its corners, blended. */
  function vsm(head, shadow) { return head + "\n" + [
    "attribute vec3 aP;attribute vec3 aN;attribute float aO;",
    "uniform mat3 uM;uniform vec3 uT3;uniform float uS,uLS,uGrow;uniform vec2 uZ;",
    "varying vec3 vW,vN,vL;varying float vO,vSh;",
    /* uGrow widens a ring about its upright (a jewel's collar, as its jewel grows), keeping its own thickness */
    "void main(){vec3 a=aP;if(uGrow!=0.0)a+=uGrow*normalize(vec3(aP.x,0.0,aP.z)+vec3(1e-7,0.0,0.0));",
    "  vec3 w=uM*(a*uS)+uT3;vW=w;vN=uM*aN;vL=a*uLS;vO=aO;vec3 v=w-uCP;float z=dot(v,uCF);",
    "  gl_Position=vec4(2.0*uFoc*dot(v,uCR)*uRes.y/uRes.x,2.0*uFoc*dot(v,uCU),uZ.x*z+uZ.y,z);",
    "  vSh=1.0;if(dot(normalize(vN),normalize(v))<0.3){" + shadow + "}}"].join("\n"); }
  /* the stone's: no shadow, and only what placing it needs */
  var VSG = ["attribute vec3 aP;attribute vec3 aN;attribute float aO;",
    "uniform mat3 uM;uniform vec3 uT3;uniform float uS,uLS,uGrow;uniform vec2 uZ;uniform vec2 uRes;uniform float uFoc;uniform vec3 uCP,uCF,uCR,uCU;",
    "varying vec3 vW,vN,vL;varying float vO,vSh;",
    "void main(){vec3 w=uM*(aP*uS)+uT3;vW=w;vN=uM*aN;vL=aP*uLS;vO=aO;vSh=1.0;vec3 v=w-uCP;float z=dot(v,uCF);",
    "  gl_Position=vec4(2.0*uFoc*dot(v,uCR)*uRes.y/uRes.x,2.0*uFoc*dot(v,uCU),uZ.x*z+uZ.y,z);}"].join("\n");
  var VSQ = "attribute vec2 aQ;void main(){gl_Position=vec4(aQ,0.0,1.0);}";
  var VAR = "varying vec3 vW,vN,vL;varying float vO,vSh;\n";
  function between(s, a, b) { var i = s.indexOf(a), j = s.indexOf(b, i + 1); if (i < 0 || j < 0) throw new Error("mesh: the drawing's code has changed"); return s.slice(i, j); }
  /* the sphere's own code (its parts, their shadows and their colours), all but the stone's colouring (drawn on its own) */
  function armBody() { return between(ARM_FS, "uniform mat3 uRot,uCage", "void main(){").split("\n").filter(function (l) { return l.indexOf("gemShade") < 0; }).join("\n"); }
  var VS = {
    logo: function () { return vsm(LIB + "\nuniform mat3 uRot;\nvec3 g2w(vec3 g){return g;}\n" + between(LOGO_FS, "float shadow(", "void main(){"),
      "vec3 Ls=normalize(vec3(uKey.x*0.7,uKey.y*0.7,uKey.z+0.55));vec3 Lw=uCR*Ls.x-uCU*Ls.y-uCF*Ls.z;vSh=shadow(a*uLS+normalize(aN)*0.4,Lw*uRot);"); },
    arm: function (k) { return vsm("#define THIN\n" + fsFor(LIB + "\n" + armBody(), k),
      "vec3 Ls=normalize(vec3(uKey.x*0.8,uKey.y*0.8,uKey.z+0.35));vec3 Lw=uCR*Ls.x-uCU*Ls.y-uCF*Ls.z;vSh=sshadow(w*uRot+(normalize(vN)*uRot)*0.003,Lw*uRot);"); }
  };
  var FS = {
    logo: function () { return LIB + "\n" + VAR + "uniform mat3 uRot;\nvec3 g2w(vec3 g){return g;}\n" +
      "void main(){vec3 rdW=normalize(vW-uCP);vec3 nW=normalize(vN);float ao=vO*(0.56+0.44*vSh);gl_FragColor=vec4(fin(gold(nW,rdW,0.05,ao)),1.0);}"; },
    gemLogo: function (k) { return fsFor(LIB, k) + "\n" + VAR + "uniform mat3 uRot;uniform vec2 uJw;uniform vec4 uHs;\nvec3 g2w(vec3 g){return uRot*gdirI(g,uJw,uHs);}\n" +
      "void main(){vec3 rdW=normalize(vW-uCP);gl_FragColor=vec4(fin(gemShade(vL,gdir(rdW*uRot,uJw,uHs))),1.0);}"; },
    arm: function (k) { return "#define THIN\n" + fsFor(LIB + "\n" + VAR + armBody() + "\nuniform float uId;\n" +
      "void main(){vec3 rdW=normalize(vW-uCP);vec3 nW=normalize(vN);float ao=vO*(0.56+0.44*vSh);" +
      "vec3 col=shade(vW*uRot,nW,rdW,uId,vL,ao);col*=1.0-0.16*smoothstep(5.0,6.7,length(vW-uCP));gl_FragColor=vec4(fin(col),1.0);}", k); },
    gemArm: function (k) { return fsFor(LIB, k) + "\n" + VAR + "uniform mat3 uRot,uKR;uniform vec2 uKJ;uniform vec4 uKH;\nvec3 g2w(vec3 g){return uRot*(uKR*gdirI(g,uKJ,uKH));}\n" +
      "void main(){vec3 rdW=normalize(vW-uCP);vec3 col=gemShade(vL,gdir((rdW*uRot)*uKR,uKJ,uKH));col*=1.0-0.16*smoothstep(5.0,6.7,length(vW-uCP));gl_FragColor=vec4(fin(col),1.0);}"; },
    /* the shadow on the desk below the sphere, soft, and by night a quiet light behind it (the drawing's own lines) */
    bg: function () { return LIB + "\nuniform vec3 uFoot;\nvec3 g2w(vec3 g){return g;}\nvoid main(){vec2 fc=gl_FragCoord.xy;vec2 uv=(fc-0.5*uRes)/uRes.y;vec3 rdW=rayD(uv);\n" +
      between(ARM_FS, "  vec4 bg=vec4(0.0);", "  vec4 o=vec4(0.0);") + "  gl_FragColor=bg;}"; },
    /* the stone's sparkles, over all: Ingenium's star */
    spark: function () { return LIB + "\nuniform vec4 uSp[4];\nvec3 g2w(vec3 g){return g;}\nvoid main(){vec2 fc=gl_FragCoord.xy;vec4 r=vec4(0.0);" +
      "for(int i=0;i<4;i++){vec4 s=uSp[i];if(s.z>0.003){float v=clamp(star(fc-s.xy,s.w)*s.z,0.0,1.0);r=vec4(vec3(1.0,0.985,0.96)*v,v)+r*(1.0-v);}}gl_FragColor=r;}"; }
  };
  function compile(gl, vs, fs, attrs) {
    function sh(t, s) { var x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); return x; }
    var pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, fs));
    attrs.forEach(function (a, i) { gl.bindAttribLocation(pr, i, a); }); gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(pr));
    var U = {}; return { pr: pr, u: function (n) { return U[n] !== undefined ? U[n] : (U[n] = gl.getUniformLocation(pr, n)); } };
  }

  /* ---- one drawing's own: its programs and its shapes on the chip ---- */
  function ctx(gl) {
    if (!gl || W.__nxRay) return null;
    try { if (!gl.getContextAttributes().depth) return null; } catch (e) { return null; }
    var PR = {}, BUF = {}, quad = null;
    function prog(k, arg) {
      var key = k + (arg === undefined ? "" : arg);
      if (PR[key] === undefined) {
        try { PR[key] = k === "bg" || k === "spark" ? compile(gl, VSQ, FS[k](), ["aQ"]) : compile(gl, VS[k] ? VS[k](arg) : VSG, FS[k](arg), ["aP", "aN", "aO"]); }
        catch (e) { W.__nxWhy = "mesh " + key + ": " + String(e).slice(0, 600); PR[key] = null; }
      }
      return PR[key];
    }
    function buf(key, g) {
      if (!BUF[key]) { var vb = gl.createBuffer(), ib = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, g.v, gl.STATIC_DRAW);
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, g.i, gl.STATIC_DRAW); BUF[key] = { vb: vb, ib: ib, n: g.n }; }
      return BUF[key];
    }
    function draw(b) {
      gl.bindBuffer(gl.ARRAY_BUFFER, b.vb); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, b.ib);
      gl.enableVertexAttribArray(0); gl.enableVertexAttribArray(1); gl.enableVertexAttribArray(2);
      gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 28, 0); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 28, 12); gl.vertexAttribPointer(2, 1, gl.FLOAT, false, 28, 24);
      gl.drawElements(gl.TRIANGLES, b.n, gl.UNSIGNED_SHORT, 0);
    }
    function full() {
      if (!quad) { quad = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW); }
      gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.disableVertexAttribArray(1); gl.disableVertexAttribArray(2); gl.enableVertexAttribArray(0);
      gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }
    /* the camera and the light, as the drawing sets them; zn, zf: how near and how far the shapes can be */
    function look(P, cam, cw, ch, ratio, pal, nt, key, sw, t, light, zn, zf) {
      gl.useProgram(P.pr); setCam(gl, P, cam, cw, ch, ratio); setLook(gl, P, pal, nt);
      gl.uniform3fv(P.u("uKey"), key); gl.uniform1f(P.u("uSweep"), sw); gl.uniform1f(P.u("uT"), t); gl.uniform1f(P.u("uCon"), 1); gl.uniform1f(P.u("uLift"), light ? 0.1 : 0);
      gl.uniform4fv(P.u("uGF"), [0, 0, 1, 0]); gl.uniform2f(P.u("uZ"), (zf + zn) / (zf - zn), -2 * zf * zn / (zf - zn));
    }
    function place(P, M, s, T, ls, grow) {
      var d = M[0][0] * (M[1][1] * M[2][2] - M[1][2] * M[2][1]) - M[0][1] * (M[1][0] * M[2][2] - M[1][2] * M[2][0]) + M[0][2] * (M[1][0] * M[2][1] - M[1][1] * M[2][0]);
      gl.frontFace(d < 0 ? gl.CW : gl.CCW); gl.uniformMatrix3fv(P.u("uM"), false, cols(M)); gl.uniform1f(P.u("uS"), s); gl.uniform3fv(P.u("uT3"), T || [0, 0, 0]); gl.uniform1f(P.u("uLS"), ls === undefined ? 1 : ls); gl.uniform1f(P.u("uGrow"), grow || 0); }
    function begin(cw, ch) {
      gl.viewport(0, 0, cw, ch); gl.clearColor(0, 0, 0, 0); gl.clearDepth(1); gl.depthMask(true); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LESS); gl.enable(gl.CULL_FACE); gl.cullFace(gl.BACK); gl.frontFace(gl.CCW);
    }
    function sparks(sp, cw, ch) {
      if (!sp) return; var any = false; for (var i = 0; i < 4; i++) if (sp[i * 4 + 2] > 0.003) any = true; if (!any) return;
      var P = prog("spark"); if (!P) return;
      gl.disable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.useProgram(P.pr); gl.uniform2f(P.u("uRes"), cw, ch); gl.uniform4fv(P.u("uSp"), sp); full(); gl.disable(gl.BLEND);
    }
    /* the stone's own turn against the gold, as axes (the drawing's gdirI) */
    function gemAxes(jw, hs) {
      var jc = Math.cos(jw), js = Math.sin(jw);
      function gI(g) { var q = [g[0], -g[2], g[1]]; q = [hs[2] * q[0] + hs[3] * q[1], -hs[3] * q[0] + hs[2] * q[1], q[2]]; return [jc * q[0] + js * q[2], q[1], -js * q[0] + jc * q[2]]; }
      return [gI([1, 0, 0]), gI([0, 1, 0]), gI([0, 0, 1])];
    }
    return {
      /* whether this drawing can be drawn this way for a stone (its programs made now, so a chip that cannot is known at once) */
      ready: function (kind, sphere) {
        try { return !!(sphere ? prog("arm", kind) && prog("gemArm", kind) && prog("bg") : prog("logo") && prog("gemLogo", kind)) && !!(geo(sphere ? "sphere" : "knot_m") && geo("stone" + kind) && (!sphere || geo("slim"))); }
        catch (e) { W.__nxWhy = "mesh: " + String(e).slice(0, 600); return false; }
      },
      /* the logo: R, its turn; jw and hs, the heart's turn and motion; c, the camera (with the knot's zoom in its lens) */
      logo: function (cw, ch, ratio, c, R, jw, hs, key, sw, t, pal, nt, heart, light, sp, kind) {
        if (gl.isContextLost()) return false;
        var PK = prog("logo"), PG = heart ? prog("gemLogo", kind) : null;
        if (!PK || (heart && !PG)) return false;
        begin(cw, ch);
        look(PK, c, cw, ch, ratio, pal, nt, key, sw, t, light, 270, 490); gl.uniformMatrix3fv(PK.u("uRot"), false, cols(R));
        var lv = cw <= 160 ? "s" : cw <= 720 ? "m" : "l";
        place(PK, R, 1); draw(buf("knot_" + lv, geo("knot_" + lv)));
        if (heart) {
          look(PG, c, cw, ch, ratio, pal, nt, key, sw, t, light, 270, 490);
          gl.uniformMatrix3fv(PG.u("uRot"), false, cols(R)); gl.uniform2f(PG.u("uJw"), Math.cos(jw), Math.sin(jw)); gl.uniform4fv(PG.u("uHs"), hs);
          place(PG, mm(R, gemAxes(jw, hs)), RG * hs[1], mulM(R, [0, 0, GZ + hs[0]])); draw(buf("stone" + kind, geo("stone" + kind)));
        }
        sparks(sp, cw, ch);
        return true;
      },
      /* the sphere: G, its parts' axes (R, C, E); OK, jw and hk: the knot at its heart (its turn, the stone's turn and motion); ks: the knot's size
         there and zoom its share of it; JA: the jewels' four numbers each (size, chosen, pointed at, late); n: how many jewels; foot: the stand's foot */
      sphere: function (cw, ch, ratio, cam, G, OK, jw, hk, ks, zoom, key, pal, nt, light, t, JA, n, foot, sp, kind) {
        if (gl.isContextLost()) return false;
        var PA_ = prog("arm", kind), PG = prog("gemArm", kind), PB = prog("bg");
        if (!PA_ || !PG || !PB) return false;
        var S = geo("sphere"), i;
        begin(cw, ch);
        /* the desk's shadow and the night's light, behind everything */
        gl.disable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE); gl.useProgram(PB.pr); setCam(gl, PB, cam, cw, ch, ratio); setLook(gl, PB, pal, nt); gl.uniform3fv(PB.u("uFoot"), foot); full();
        gl.enable(gl.DEPTH_TEST); gl.enable(gl.CULL_FACE);
        look(PA_, cam, cw, ch, ratio, pal, nt, key, -9, t, light, 3.4, 8.0);
        gl.uniformMatrix3fv(PA_.u("uRot"), false, cols(G.R)); gl.uniformMatrix3fv(PA_.u("uCage"), false, cols(G.C)); gl.uniformMatrix3fv(PA_.u("uEcl"), false, cols(G.E));
        gl.uniformMatrix3fv(PA_.u("uKR"), false, cols(OK)); gl.uniform2f(PA_.u("uKJ"), Math.cos(jw), Math.sin(jw)); gl.uniform4fv(PA_.u("uKH"), hk); gl.uniform1f(PA_.u("uKZ"), zoom);
        gl.uniform4fv(PA_.u("uJA"), JA);
        var RCg = mm(G.R, G.C), RE = mm(G.R, G.E), RK = mm(G.R, OK);
        gl.uniform1f(PA_.u("uId"), 1); place(PA_, RCg, 1); draw(buf("cage", S.cage));
        place(PA_, G.R, 1); draw(buf("fix", S.fix));
        for (i = 0; i < 6; i++) { var js = JA[i * 4], at = mulM(RE, JV[i]);
          gl.uniform1f(PA_.u("uId"), 1); place(PA_, RE, 1, at, 1, i < n ? (js - JR) * 0.97 : 0);
          /* a place with no device: the drawing's collar about a jewel of no size is a bead of gold */
          if (i >= n) { place(PA_, RE, (js * 0.97 + 0.0115) / JR, at, 1); draw(buf("jw" + i, S.jw[i])); continue; }
          draw(buf("co" + i, S.co[i]));
          gl.uniform1f(PA_.u("uId"), 10 + i); place(PA_, RE, js / JR, at, js / JR); draw(buf("jw" + i, S.jw[i])); }
        gl.uniform1f(PA_.u("uId"), 3); place(PA_, RE, 1); draw(buf("ecl", S.ecl));
        gl.uniform1f(PA_.u("uId"), 2); place(PA_, G.R, 1); draw(buf("mer", S.mer));
        gl.uniform1f(PA_.u("uId"), 4); draw(buf("hor", S.hor));
        gl.uniform1f(PA_.u("uId"), 7); draw(buf("stand", S.stand));
        /* the knot at the heart, and its stone */
        gl.uniform1f(PA_.u("uId"), 6); place(PA_, RK, ks); draw(buf("slim", geo("slim")));
        look(PG, cam, cw, ch, ratio, pal, nt, key, -9, t, light, 3.4, 8.0);
        gl.uniformMatrix3fv(PG.u("uRot"), false, cols(G.R)); gl.uniformMatrix3fv(PG.u("uKR"), false, cols(OK)); gl.uniform2f(PG.u("uKJ"), Math.cos(jw), Math.sin(jw)); gl.uniform4fv(PG.u("uKH"), hk);
        place(PG, mm(RK, gemAxes(jw, hk)), RG * hk[1] * ks, mulM(RK, [0, 0, (GZ + hk[0]) * ks])); draw(buf("stone" + kind, geo("stone" + kind)));
        sparks(sp, cw, ch);
        return true;
      }
    };
  }
  /* the traced drawing, after shapes were drawn in the same canvas: its one square again, and the chip's settings as it wants them */
  function flat(gl, P) {
    if (!P || !P.b) return;
    gl.disable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE); gl.disable(gl.BLEND); gl.disableVertexAttribArray(1); gl.disableVertexAttribArray(2);
    gl.bindBuffer(gl.ARRAY_BUFFER, P.b); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  }
  return { ctx: ctx, geo: geo, flat: flat, stats: function () { var v = {}; for (var k in GEO) if (GEO[k] && GEO[k].nv) v[k] = GEO[k].nv; return { ms: STAT.ms, verts: v }; } };
})();

/* ================= the logo ================= */
/* the box the logo hops in (R175's hop), with nothing else in it: put into the page once */
var fxDone = false;
function fxStyle() {
  if (fxDone) return; fxDone = true;
  var s = D.createElement("style");
  s.textContent = ".nx-fx{position:relative;display:inline-grid;place-items:center;flex:none;vertical-align:middle}";
  (D.head || D.documentElement).appendChild(s);
}
function anim(el, k, o) { try { return el.animate(k, o); } catch (e) { return null; } }
function Logo(cv, opt) {
  if (!Logo.n) Logo.n = 0;
  opt = opt || {};
  var gl = makeGL(cv), P = null, raf = 0, T0 = performance.now(), yaw = 0, pitch = 0, ty = 0, tp = 0, sweep = -9, sweepT = -1, near = false, reach = false, lastKey = "", last = 0, seen = 0, lastPress = -1e9, sm = SealMotion(false), gfx = GemFx(), lastPose = null;
  if (!gl) return null;
  var PS = {};   /* its programs, one for each stone it has shown (while she chooses, the stone can change) */
  var gid = "logo" + (++Logo.n);   /* its name for Gpu */
  var MX = Mesh.ctx(gl); if (MX && !MX.ready(stoneOf(opt), false)) MX = null;   /* the shapes (Mesh); the traced drawing only where the chip cannot draw them */
  if (!MX) try { P = PS[stoneOf(opt)] = program(gl, fsFor(LOGO_FS, stoneOf(opt))); } catch (e) { W.__nxWhy = String(e).slice(0, 400); return null; }
  /* when the browser takes its drawing back, it waits, and is made again when the browser gives it back */
  var lost = false;
  cv.addEventListener("webglcontextlost", function (e) { e.preventDefault(); lost = true; }, false);
  cv.addEventListener("webglcontextrestored", function () { lost = false; PS = {}; P = null; MX = Mesh.ctx(gl); if (MX && !MX.ready(stoneOf(opt), false)) MX = null;
    if (!MX) try { P = PS[stoneOf(opt)] = program(gl, fsFor(LOGO_FS, stoneOf(opt))); } catch (e) { return; } last = 0; kick(); }, false);
  function prog(k) { if (!PS[k]) { try { PS[k] = program(gl, fsFor(LOGO_FS, k)); } catch (e) { W.__nxWhy = String(e).slice(0, 400); PS[k] = P; } } return PS[k]; }
  /* the camera: as close as a hand holds a jewel (380 of the knot's units away, where it stood at 620), its lens widened so the knot fills the
     frame as before. Up close the near side of the knot is larger than the far side as it turns, as it is for a real thing; from far off it
     turned like a flat card. */
  var DIST = 380, cam = camera([0, 0, DIST], [0, 0, 0], (opt.foc || 3.9) * DIST / 620 * 0.935);   /* 0.935: drawn back as the loops grew (68.2 to 72.8) */
  /* whether it shows its heart: as the page chooses (data-logo), or always, or never, when the logo is told so (opt.heart) */
  function hasHeart() { return opt.heart !== undefined ? !!opt.heart : (D.documentElement.getAttribute("data-logo") || "heart") === "heart"; }
  function zcam(zoom) { return zoom === 1 ? cam : { P: cam.P, F: cam.F, R: cam.R, U: cam.U, foc: cam.foc * zoom }; }
  /* the one part of a flourish not drawn in 3D: the hop moves the whole logo, so it moves the box the logo sits in (as in R175) */
  var fx = null;
  if (cv.parentNode && W.Element && Element.prototype.animate) {
    fxStyle(); var box = D.createElement("span"); box.className = "nx-fx";
    cv.parentNode.insertBefore(box, cv); box.appendChild(cv); fx = { box: box };
  }
  function look() { return stoneOf(opt) + (D.documentElement.getAttribute("data-pal") || "lapis") + (D.documentElement.getAttribute("data-mode") === "night" ? "n" : "d") + (D.documentElement.getAttribute("data-logo") || "heart") + (D.documentElement.getAttribute("data-gold") || "deep"); }
  /* her words (3 December 2026): "I want you to also update Nexus' logo's gold colour to match the deeper gold and please update every gold inside
     the app accordingly": the logo is drawn in the sphere's deeper gold (the room of stronger contrast), and in its lighter gold when Gold: Light is chosen */
  function gold(light) { gl.uniform1f(P.u("uCon"), 1); gl.uniform1f(P.u("uLift"), light ? 0.1 : 0); }
  /* hs: the heart's lift, size and turn (hsOf); zoom: the whole knot's size (the camera's lens draws in, so the knot never leaves its bound) */
  /* gf: the light passing through the stone (gf in SealMotion: none now); sp: its sparkles (GemFx) */
  function render(cw, ch, ratio, R, jw, hs, zoom, key, sw, t, pal, nt, heart, light, gf, sp, stone) {
    var c = zcam(zoom), k = stone === undefined ? stoneOf(opt) : stone; Gpu.pre(gl, gid);
    if (MX && MX.logo(cw, ch, ratio, c, R, jw, hs, key, sw, t, pal, nt, heart, light, sp, k)) { Gpu.drew(gl, gid); return; }
    P = prog(k); if (!P || gl.isContextLost()) return; Mesh.flat(gl, P);
    gl.viewport(0, 0, cw, ch); gl.useProgram(P.pr); setCam(gl, P, c, cw, ch, ratio); setLook(gl, P, pal, nt);
    gl.uniform4fv(P.u("uGF"), gf || [0, 0, 1, 0]); gl.uniform4fv(P.u("uSp"), sp || NOSP);
    gl.uniformMatrix3fv(P.u("uRot"), false, cols(R)); gl.uniform1f(P.u("uHeart"), heart ? 1 : 0); gl.uniform2f(P.u("uJw"), Math.cos(jw), Math.sin(jw)); gl.uniform4fv(P.u("uHs"), hs);
    gl.uniform1f(P.u("uSweep"), sw); gl.uniform3fv(P.u("uKey"), key); gl.uniform1f(P.u("uT"), t); gold(light);
    for (var i = 0; i < 8; i++) gl.uniform1f(P.u("uArcS[" + i + "]"), -1);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); Gpu.drew(gl, gid);
  }
  /* the heat: as many drawings as the screen shows, up to 60 a second (fewer on a device that falls behind: Pace); nothing at all while it is
     off the screen or inside a hidden page; with Motion: Still, one drawing and no more. At rest a large logo stops (the knot then stands as it
     was); a small one, as in the header, goes on moving, as Ingenium's seal goes on in its header (her words, 3 December 2026: "The header logo
     does not even move at all"). It costs little: the header's logo is 40 pixels across. Moving or still, a logo is drawn at the screen's own
     sharpness (the screen's own, at least 2 pixels to a point and at most 3; fewer only on a device whose chip is full). */
  function small() { var r = cv.getBoundingClientRect(); return r.width > 0 && r.width <= 72; }
  function frame(now) {
    raf = 0;
    if (!Vis.on(cv) || lost) { last = 0; seen = 0; return; }
    var sm_ = small(), quiet = Still.now(), rest = quiet && (!sm_ || D.hidden), m = motion(), noMove = m === "minimal";
    Pace.tick(now, !!last);
    var gp = quiet && sm_ ? Math.max(31, Pace.gap()) : Pace.gap();   /* at rest the header's small logo goes on at 30 a second (Pace) */
    if (last && now - last < gp && !rest) { raf = requestAnimationFrame(frame); return; }   /* as many pictures as the screen shows, up to 60 a second; fewer only on a device that falls behind (Pace) */
    /* the pace is set in seconds, not in drawings: a device that draws fewer pictures a second shows the same motion in fewer steps, never more
       slowly (up to a quarter of a second between two drawings; it was a twentieth, which slowed every motion on a device that drew slowly) */
    var dt = last ? Math.min(0.25, Math.max(0, (now - last) / 1000)) : 1 / 30, t = (now - T0) / 1000; last = now; seen += dt;
    var crisp = sm_ || rest || noMove, r = cv.getBoundingClientRect(), dpr = crisp ? Pace.full() : Pace.pix(),
      cw = Math.max(8, Math.round(r.width * dpr)), ch = Math.max(8, Math.round(r.height * dpr));
    if (cv.width !== cw || cv.height !== ch) { cv.width = cw; cv.height = ch; }
    if (noMove) { ty = tp = yaw = pitch = 0; }
    var f = 1 - Math.pow(0.004, dt); yaw += (ty - yaw) * f; pitch += (tp - pitch) * f;
    var began = sm.step(dt, { hover: reach, calm: m === "calm", still: noMove, seen: seen }); if (began) play(began, false);
    if (sweepT >= 0) { var v = (t - sweepT) / 0.95; sweep = -1.25 + 2.5 * v; if (v >= 1) { sweepT = -1; sweep = -9; } }
    var o = sm.pose(amp(), noMove), H = D.documentElement; o.yaw += yaw; o.nodW += pitch;
    var R = orient(o), hs = hsOf(o), c = zcam(o.zoom), kl = keyLight(yaw * 0.8, -pitch * 0.8), heart = hasHeart(), sp = NOSP, kind = stoneOf(opt);
    if (heart) { var gw = gemW(R, 1, o); sp = gfx.sprites(t, gw, c, cw, ch, v2w(c, kl), o.gf[3] > 0 ? { d: v2w(c, o.gf), w: o.gf[3] } : null, gw.r * project(c, gw.mid(), cw, ch).s, !noMove, SPK[kind]); }
    lastPose = o;
    render(cw, ch, dpr, R, o.jw, hs, o.zoom, kl, sweep, t,
      H.getAttribute("data-pal") || "lapis", H.getAttribute("data-mode") === "night", heart, H.getAttribute("data-gold") === "light", o.gf, sp, kind);
    lastKey = look();
    var moving = !noMove || sm.busy() || sweepT >= 0;
    if (moving && !rest) raf = requestAnimationFrame(frame); else last = 0;
  }
  function kick() { if (!raf) raf = requestAnimationFrame(frame); }
  /* the part of a flourish that is not drawn in 3D, as R175 plays it: the hop */
  function play(name, pressed) {
    if (!fx || !name || (name === "turn" && !pressed)) return;   /* the turn it takes by itself comes quietly */
    if (name === "hop" || name === "grand") anim(fx.box, [{ transform: "translateY(0) scale(1,1)" }, { transform: "translateY(3%) scale(1.06,.92)", offset: 0.12 }, { transform: "translateY(-18%) scale(.97,1.04)", offset: 0.42 },
      { transform: "translateY(0) scale(1.05,.94)", offset: 0.7 }, { transform: "translateY(-3%) scale(1,1)", offset: 0.85 }, { transform: "translateY(0) scale(1,1)" }], { duration: 900, easing: "ease-in-out" });
  }
  /* a press (a second within a quarter of a second is the same press, as when the press on the knot passes on to the name beside it) */
  function press() {
    Snd.seal(); var now = performance.now(); if (now - lastPress < 250) return ""; lastPress = now;
    var name = sm.press(motion() === "minimal"); play(name, true); kick(); return name;
  }
  /* a press on the stone: its own turn and its sparkles */
  function gemPress() {
    Snd.seal(); var now = performance.now(); if (now - lastPress < 250) return ""; lastPress = now;
    var name = sm.gem(motion() === "minimal"); gfx.burst((now - T0) / 1000); kick(); return name;
  }
  /* whether a press is on the stone: within its girdle as drawn (on a small logo, within 10 pixels of its middle, so a finger can find it) */
  function onGem(e) {
    if (!hasHeart()) return false;
    var r = cv.getBoundingClientRect(); if (!r.width) return false;
    var o = lastPose || sm.pose(amp(), motion() === "minimal"), gw = gemW(orient(o), 1, o), q = project(zcam(o.zoom), gw.mid(), r.width, r.height);
    return Math.hypot(e.clientX - r.left - q.x, e.clientY - r.top - q.y) < Math.max(gw.r * q.s * 1.1, Math.min(10, r.width * 0.25));
  }
  /* it turns a little toward the pointer when the pointer is near (and its sway waits meanwhile), and glistens as the pointer comes to it */
  W.addEventListener("pointermove", function (e) { var r = cv.getBoundingClientRect(); if (!r.width) return; var cx = r.left + r.width / 2, cy = r.top + r.height / 2, dx = e.clientX - cx, dy = e.clientY - cy, R = opt.reach || 260;
    var d = Math.hypot(dx, dy), noMove = motion() === "minimal"; reach = d < R;
    if (reach && !noMove) { ty = Math.max(-0.45, Math.min(0.45, dx / R * 0.55)); tp = Math.max(-0.35, Math.min(0.35, dy / R * 0.45)); kick(); } else if (ty || tp) { ty = 0; tp = 0; kick(); }
    var inside = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom; if (inside && !near && sweepT < 0 && !noMove) { sweepT = (performance.now() - T0) / 1000; kick(); } near = inside; }, { passive: true });
  cv.addEventListener("click", function (e) { if (onGem(e)) gemPress(); else press(); if (opt.onPress) opt.onPress(); });
  /* under the hand, as Ingenium's logo (its R104 and R175): under a mouse it lifts (by 2.5 in a hundred of its size); pressed, it sinks (by 5 in
     a hundred) and draws in a little (to 0.96 of its size) in 0.08 s; let go, it comes back in 0.35 s on Ingenium's own curve
     (cubic-bezier(.2,.8,.2,1)). None of it in Motion: Still. It turns toward the pointer in 3D as it is (as Ingenium's tilts to follow it). Her
     words (4 December 2026): "the logo doe snot feel heavy when I click on it", and "I want full and exact parity". */
  var hand = { over: false, down: false };
  function seat() {
    var m = motion() === "minimal", y = m ? 0 : (hand.down ? 5 : (hand.over ? -2.5 : 0)), k = !m && hand.down ? 0.96 : 1;
    cv.style.transition = "transform " + (hand.down ? ".08s" : ".35s") + " cubic-bezier(.2,.8,.2,1)";
    cv.style.transform = y || k !== 1 ? "translateY(" + y + "%) scale(" + k + ")" : "";
  }
  cv.addEventListener("pointerenter", function (e) { if (e.pointerType === "mouse") { hand.over = true; seat(); } });
  cv.addEventListener("pointerleave", function () { hand.over = false; hand.down = false; seat(); });
  cv.addEventListener("pointerdown", function (e) { if (e.pointerType !== "mouse" || e.button === 0) { hand.down = true; seat(); } });
  ["pointerup", "pointercancel"].forEach(function (k) { cv.addEventListener(k, function (e) { hand.down = false; if (e.pointerType !== "mouse") hand.over = false; seat(); }); });
  new MutationObserver(function () { if (look() !== lastKey) kick(); }).observe(D.documentElement, { attributes: true, attributeFilter: ["data-pal", "data-mode", "data-logo", "data-gold", "data-motion", "data-stone"] });
  W.addEventListener("resize", kick);
  Still.wake(kick); Vis.watch(cv, kick);
  kick();
  /* one picture of the logo, laid flat and on nothing, for the app icons and the logo's files (tools/logo_art.js): drawn and read in the
     same moment, so the picture is whole. o: px, pal, night, heart (false for the knot alone), sweep (-9: no glisten), gold ("light", or the deeper
     gold), stone (its name or number, as STONES); and, to film the turn, yaw, nod, roll and jw (the heart's turn against the gold), in radians */
  function still(o) {
    o = o || {}; var px = o.px || 1024; cv.width = px; cv.height = px;
    render(px, px, 1, turnM(o.yaw || 0, o.nod || o.pitch || 0, o.roll || 0), o.jw || 0, [0, 1, 1, 0], 1, keyLight(0, 0), o.sweep === undefined ? -9 : o.sweep, 0, o.pal || "lapis", !!o.night, o.heart !== false, o.gold === "light", null, null, stoneOf(o, opt));
    return cv.toDataURL("image/png");
  }
  /* the turn worked out in advance, for filming it: n states, dt seconds apart, from a press at the start */
  function film(n, dt) { var w = Weight(), out = []; w.press(); for (var i = 0; i < n; i++) { w.step(dt); var M = w.s; out.push({ yaw: M.th, nod: M.nod, roll: M.roll, jw: M.ga - M.th }); } return out; }
  return { mesh: function () { return !!MX; }, kick: kick, still: still, film: film, glisten: function () { sweepT = (performance.now() - T0) / 1000; kick(); }, flourish: press, gem: gemPress, state: function () { return sm.state(); }, seal: sm };
}

/* ================= the armillary sphere ================= */
function Sphere(cv, opt) {
  opt = opt || {};
  var gl = makeGL(cv), P = null;
  if (!gl) return null;
  var PS = {};   /* its programs, one for each stone it has shown */
  var MX = Mesh.ctx(gl); if (MX && !MX.ready(stoneOf(opt), true)) MX = null;   /* the shapes (Mesh); the traced drawing only where the chip cannot draw them */
  if (!MX) try { P = PS[stoneOf(opt)] = program(gl, "#define THIN\n" + fsFor(ARM_FS, stoneOf(opt))); } catch (e) { W.__nxWhy = String(e).slice(0, 600); return null; }
  /* when the browser takes its drawing back (it may, when a device runs short), it waits, and is made again when the browser gives it back */
  var lost = false;
  cv.addEventListener("webglcontextlost", function (e) { e.preventDefault(); lost = true; }, false);
  cv.addEventListener("webglcontextrestored", function () { lost = false; PS = {}; P = null; MX = Mesh.ctx(gl); if (MX && !MX.ready(stoneOf(opt), true)) MX = null;
    if (!MX) try { P = PS[stoneOf(opt)] = program(gl, "#define THIN\n" + fsFor(ARM_FS, stoneOf(opt))); } catch (e) { return; } last = 0; kick(); }, false);
  function prog(k) { if (!PS[k]) { try { PS[k] = program(gl, "#define THIN\n" + fsFor(ARM_FS, k)); } catch (e) { W.__nxWhy = String(e).slice(0, 600); PS[k] = P; } } return PS[k]; }
  var cam = camera([0, 0.62, 5.6], [0, -0.22, 0], 1.72);
  var S = { yaw: -0.52, pitch: 0, ty: 0, tp: 0, theta: 0, thV: 0, settle: null, hk: false, fl: 0, sweep: -9, sweepT: -1, hi: -1, sel: -1, drag: null, over: false, ptX: 0, ptY: 0, lastIn: 0 };
  var JS = [0, 0, 0, 0, 0, 0], JH = [0, 0, 0, 0, 0, 0], LATE = opt.late || [0, 0, 0, 0, 0, 0], waves = [], raf = 0, T0 = performance.now(), T = 0, last = 0, scale = 1, lastKey = "", sm = SealMotion(true), seenS = 0, lastPress = -1e9, gfx = GemFx();
  S.ti = 0;   /* the sphere's own clock for its slow turning by itself: it waits while the sphere waits, so nothing jumps when it goes on */
  var LAT = 40 * Math.PI / 180, EPS = 23.44 * Math.PI / 180;
  var PA = [Math.cos(LAT), Math.sin(LAT), 0], X0 = [-Math.sin(LAT), Math.cos(LAT), 0], Z0 = [0, 0, 1];
  function cageM(th) { var c = Math.cos(th), s = Math.sin(th), x = ad(sc(X0, c), sc(Z0, s)), z = ad(sc(X0, -s), sc(Z0, c)); return [x, PA, z]; }
  function eclM(C) { var x = C[0], y = ad(sc(C[1], Math.cos(EPS)), sc(C[2], Math.sin(EPS))), z = ad(sc(C[1], -Math.sin(EPS)), sc(C[2], Math.cos(EPS))); return [x, y, z]; }
  function jewels(E) { var out = []; for (var i = 0; i < 6; i++) { var a = i * Math.PI / 3 + 0.35; out.push(sc(ad(sc(E[0], Math.cos(a)), sc(E[2], Math.sin(a))), 0.86)); } return out; }
  var n = opt.devices || 6, JA4 = new Float32Array(24);   /* the jewels' four numbers each, for the shapes */
  function geometry() {
    var R = rotYX(S.yaw + S.ty * 0.55, S.pitch + S.tp * 0.16), C = cageM(S.theta), E = eclM(C), J = jewels(E);
    return { R: R, C: C, E: E, J: J };
  }
  /* where the canvas stands on the screen at rest, its own lift and press left out, so that the sphere's places do not move away under the
     hand as it lifts (a pointer resting on its edge would make it rise and fall in turn) */
  function box() {
    var P = cv.offsetParent;
    if (!P || P === D.body) return { left: cv.offsetLeft - W.scrollX, top: cv.offsetTop - W.scrollY, width: cv.offsetWidth, height: cv.offsetHeight };
    var pr = P.getBoundingClientRect(); return { left: pr.left + P.clientLeft + cv.offsetLeft, top: pr.top + P.clientTop + cv.offsetTop, width: cv.offsetWidth, height: cv.offsetHeight };
  }
  function screen(G) {
    var r = box(), w = r.width, h = r.height, js = G.J.map(function (j, i) { var p = project(cam, mulM(G.R, j), w, h); p.r = (0.078 + 0.012 * JH[i]) * p.s; return p; });
    return { w: w, h: h, j: js, k: project(cam, [0, 0, 0], w, h), kr: 0.40 * cam.foc / 5.7 * h };
  }
  function pick(e) {
    var r = box(), x = e.clientX - r.left, y = e.clientY - r.top, G = geometry(), sc_ = screen(G), best = -1, bz = 1e9;
    sc_.j.forEach(function (p, i) { if (i >= n) return; var d = Math.hypot(p.x - x, p.y - y); if (d < p.r + 6 && p.z < bz) { bz = p.z; best = i; } });
    if (best >= 0) return { kind: "jewel", i: best, at: sc_.j[best] };
    /* the stone at the knot's heart, pressed on its own */
    var o = sm.pose(amp(), motion() === "minimal"), gw = gemW(mm(G.R, orient(o)), KSJ * o.zoom, o, GS), gp = project(cam, gw.mid(), r.width, r.height);
    if (Math.hypot(gp.x - x, gp.y - y) < Math.max(gw.r * gp.s * 1.15, 8)) return { kind: "gem", at: gp };
    if (Math.hypot(sc_.k.x - x, sc_.k.y - y) < sc_.kr) return { kind: "knot", at: sc_.k };
    if (body(x, y, G, r.width, r.height)) return { kind: "sphere", at: { x: x, y: y } };
    return null;
  }
  /* the sphere as one key (her words, 4 December 2026: "I want the entire surface of the sphere to be animated upon hover and be made
     clickable"). Before, only its jewels, its knot and the knot's stone answered the hand. Now the whole of it does, out to its outline as the
     screen shows it, with a margin of about 6 pixels: the turning cage and its ecliptic (0.92 of its units from its heart), the upright
     meridian (1.13) and the flat horizon (1.2), each seen at its own slant, the small loop it hangs from at the top, and its stand down to
     the foot. The room between the rings counts as the sphere, so the hand never falls through a gap and the sphere does not flicker on and off
     as the pointer crosses its rings. Its shadow on the desk is not part of it. */
  function inRing(x, y, R, flat, G, w, h) {   /* inside a ring of radius R (upright, or flat), as the screen shows it: an outline of 32 points */
    var sign = 0, qx = 0, qy = 0;
    for (var i = 0; i <= 32; i++) {
      var t = i / 32 * TAU, p = project(cam, mulM(G.R, flat ? [R * Math.cos(t), 0, R * Math.sin(t)] : [R * Math.cos(t), R * Math.sin(t), 0]), w, h);
      if (i) { var cr = (p.x - qx) * (y - qy) - (p.y - qy) * (x - qx), sg = cr > 0 ? 1 : -1; if (!sign) sign = sg; else if (sg !== sign) return false; }
      qx = p.x; qy = p.y;
    }
    return true;
  }
  function body(x, y, G, w, h) {
    var c = project(cam, [0, 0, 0], w, h), m = 6 / c.s;
    if (Math.hypot(x - c.x, y - c.y) < (0.93 + m) * c.s) return true;   /* the cage and its ecliptic */
    if (inRing(x, y, 1.13 + m, false, G, w, h)) return true;   /* the meridian */
    for (var dy0 = -6; dy0 <= 6; dy0 += 6) if (inRing(x, y + dy0, 1.2 + m, true, G, w, h)) return true;   /* the horizon, seen almost edge on: its margin above and below too */
    var k = project(cam, mulM(G.R, [0, 1.235, 0]), w, h); if (Math.hypot(x - k.x, y - k.y) < 0.075 * k.s + 6) return true;   /* the loop at the top */
    var t = project(cam, mulM(G.R, [0, -1.1, 0]), w, h), f = project(cam, mulM(G.R, [0, -1.635, 0]), w, h), dx = f.x - t.x, dy = f.y - t.y,
      u = Math.max(0, Math.min(1, ((x - t.x) * dx + (y - t.y) * dy) / (dx * dx + dy * dy || 1)));
    if (Math.hypot(x - t.x - u * dx, y - t.y - u * dy) < 0.07 * t.s + 6) return true;   /* its stem */
    var fx = (x - f.x) / (0.43 * f.s + 6), fy = (y - f.y) / (0.2 * f.s + 6); return fx * fx + fy * fy < 1;   /* its round foot (0.42 across from the upright), seen from above */
  }
  function wave(i, n3) { }   /* her words (3 December 2026): "remove the glittering glow that keeps on rippling throughout the sphere" */
  function kick() { if (!raf) raf = requestAnimationFrame(frame); }
  /* the heat (her words, 3 December 2026: "please make sure that the animations inside of Nexus does not overheat my devices and drain my battery
     slow down my devices"), and the sharpness (her words, 4 December 2026: "The sphere and logo still look blurry and move slowly on Nexus,
     please fix this"): the sphere draws as many pictures as the screen shows, up to 60 a second, at the full sharpness (the screen's own, at
     least 2 pixels to a point and at most 3), as Ingenium draws its own scenes under the hand; only a device that falls behind draws fewer,
     and fewer pixels only where its graphics chip is full (Pace). It draws nothing while it is off the screen or in a
     hidden page, and nothing at all at rest (Still). */
  function frame(now) {
    raf = 0;
    if (!Vis.on(cv) || lost) { last = 0; seenS = 0; return; }
    var m = motion(), noMove = m === "minimal", active = (now - S.lastIn) < 2500 || S.drag || S.settle || sm.busy() || Math.abs(S.thV) > 0.05;
    Pace.tick(now, !!last);
    if (last && now - last < Pace.gap() && !Still.now()) { raf = requestAnimationFrame(frame); return; }   /* as many pictures as the screen shows, up to 60 a second, under the hand and by itself; fewer only on a device that falls behind (Pace) */
    /* the pace is set in seconds, not in drawings: a device that draws fewer pictures a second shows the same motion in fewer steps, never more
       slowly (up to a quarter of a second between two drawings; it was about a sixteenth, which slowed the sphere on a device that drew slowly) */
    var dt = last ? Math.min(0.25, Math.max(0.001, (now - last) / 1000)) : 1 / 30, auto = noMove ? 0 : 1; last = now; T = (now - T0) / 1000; seenS += dt; S.ti += dt * auto;
    /* the cage goes round with its jewels as the rooms go round the engine on Ingenium's Home (oxOrbit: once in 74 seconds, 105 in Calm, the
       same way round), and waits while a jewel is pointed at, as Ingenium's rooms do; a hand turns it faster, and it settles with a jewel to the front */
    if (S.drag) { }
    else if (S.settle) { var u = Math.min(1, (T - S.settle.t0) / (S.settle.d || 0.7)), e = 1 - Math.pow(1 - u, 3); S.theta = S.settle.a + (S.settle.b - S.settle.a) * e; if (u >= 1) { S.settle = null; } }
    else if (Math.abs(S.thV) > 0.05) { S.theta += S.thV * dt; S.thV *= Math.pow(0.12, dt); if (Math.abs(S.thV) < 0.6) settleNow(); }
    else if (S.hi < 0) S.theta += auto * TAU / (m === "calm" ? 105 : 74) * dt;
    /* every pace here is set in seconds; the sphere sways a little as a whole, and the knot at its heart moves as the engine at the heart of
       Ingenium's Home does (SealMotion): it turns steadily, sways and tips, its sapphire turning against it, rising and beating */
    var k1 = 1 - Math.pow(0.3, dt), k2 = 1 - Math.pow(0.002, dt), k3 = 1 - Math.pow(0.0004, dt), k4 = 1 - Math.pow(0.00001, dt);
    S.yaw += ((-0.52 + 0.1 * Math.sin(S.ti / 4)) - S.yaw) * k1;
    var fol = S.over && !noMove;   /* it turns toward the pointer, but not in Motion: Still, where nothing moves by itself (it did, till 0.2) */
    S.ty += ((fol ? S.ptX : 0) - S.ty) * k2; S.tp += ((fol ? S.ptY : 0) - S.tp) * k2;
    sm.step(dt, { hover: S.hk || !!S.drag, calm: m === "calm", still: noMove, seen: seenS });
    for (var i = 0; i < 6; i++) { JS[i] += ((i === S.sel ? 1 : 0) - JS[i]) * k3; JH[i] += ((i === S.hi ? 1 : 0) - JH[i]) * k4; }
    waves = waves.filter(function (w) { return T - w.t0 < 1.5; });
    var go = !Still.now() && (auto > 0 || active || waves.length);
    draw(!go);
    if (go) raf = requestAnimationFrame(frame); else last = 0;
  }
  function settleNow() { var step = Math.PI / 3, b = Math.round((S.theta - 0.0) / step) * step; S.thV = 0; S.settle = { a: S.theta, b: b, t0: T }; }
  function draw(crisp) {
    var r = { width: cv.clientWidth, height: cv.clientHeight }; if (r.width < 4) return;   /* its own size, whatever the hand's lift or press shows on the screen */
    var dpr = crisp ? Pace.full() : Pace.pix(), cw = Math.round(r.width * dpr), ch = Math.round(r.height * dpr);   /* the full sharpness, or the pace's share of it */
    if (cv.width !== cw || cv.height !== ch) { cv.width = cw; cv.height = ch; }
    Gpu.pre(gl, "sphere");
    var G = geometry(), pal = D.documentElement.getAttribute("data-pal") || "lapis", nt = D.documentElement.getAttribute("data-mode") === "night";
    var kind = stoneOf(opt), o = sm.pose(amp(), motion() === "minimal"), OK = orient(o), hk = hsOf(o); hk[1] *= GS;
    /* the stone's sparkles */
    var kl = keyLight(S.ty * 0.9, S.tp * 0.9), gw = gemW(mm(G.R, OK), KSJ * o.zoom, o, GS);
    var sp = gfx.sprites(T, gw, cam, cw, ch, v2w(cam, kl), o.gf[3] > 0 ? { d: v2w(cam, o.gf), w: o.gf[3] } : null, gw.r * project(cam, gw.mid(), cw, ch).s, motion() !== "minimal", SPK[kind]);
    for (var j = 0; j < 6; j++) { JA4[j * 4] = j < n ? 0.078 + 0.012 * JH[j] : 0.0001; JA4[j * 4 + 1] = JS[j]; JA4[j * 4 + 2] = JH[j]; JA4[j * 4 + 3] = LATE[j] || 0; }
    if (MX && MX.sphere(cw, ch, dpr, cam, G, OK, o.jw, hk, KSJ * o.zoom, o.zoom, kl, pal, nt, D.documentElement.getAttribute("data-gold") === "light", T, JA4, n, mulM(G.R, [0, -1.66, 0]), sp, kind)) {
      Gpu.drew(gl, "sphere"); lastKey = pal + nt; if (opt.onDraw) opt.onDraw(screen(G), S); return; }
    P = prog(kind); if (!P || gl.isContextLost()) return; Mesh.flat(gl, P);
    gl.viewport(0, 0, cw, ch); gl.useProgram(P.pr); setCam(gl, P, cam, cw, ch, dpr); setLook(gl, P, pal, nt);
    gl.uniformMatrix3fv(P.u("uRot"), false, cols(G.R)); gl.uniformMatrix3fv(P.u("uCage"), false, cols(G.C)); gl.uniformMatrix3fv(P.u("uEcl"), false, cols(G.E));
    gl.uniformMatrix3fv(P.u("uKR"), false, cols(OK)); gl.uniform2f(P.u("uKJ"), Math.cos(o.jw), Math.sin(o.jw)); gl.uniform4fv(P.u("uKH"), hk); gl.uniform1f(P.u("uKZ"), o.zoom);
    gl.uniform4fv(P.u("uGF"), o.gf); gl.uniform4fv(P.u("uSp"), sp);
    gl.uniform1f(P.u("uFl"), S.fl); gl.uniform1f(P.u("uSweep"), -9); gl.uniform1f(P.u("uCon"), 1); gl.uniform1f(P.u("uLift"), D.documentElement.getAttribute("data-gold") === "light" ? 0.1 : 0);   /* her words (3 December 2026): "I kind of like the darker gold, you can keep it as the default option and have the lighter one as an option" */ gl.uniform1f(P.u("uT"), T);
    gl.uniform3fv(P.u("uKey"), kl);
    gl.uniform3fv(P.u("uFoot"), mulM(G.R, [0, -1.66, 0]));
    for (var i = 0; i < 6; i++) { gl.uniform3fv(P.u("uJ[" + i + "]"), G.J[i]); gl.uniform4f(P.u("uJA[" + i + "]"), i < n ? 0.078 + 0.012 * JH[i] : 0.0001, JS[i], JH[i], LATE[i] || 0); }
    /* the waves of signal: from the knot toward a jewel, widening as they go (the Cloud room's "waves", her choice) */
    var k = project(cam, [0, 0, 0], cw, ch);
    for (var s = 0; s < 8; s++) {
      var w = waves[s];
      if (!w || T < w.t0) { gl.uniform1f(P.u("uArcS[" + s + "]"), -1); continue; }
      var jp = project(cam, mulM(G.R, G.J[w.i]), cw, ch), u = (T - w.t0) / 1.5;
      gl.uniform4f(P.u("uArc[" + s + "]"), k.x, ch - k.y, jp.x - k.x, (ch - jp.y) - (ch - k.y)); gl.uniform1f(P.u("uArcS[" + s + "]"), u);
    }
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); Gpu.drew(gl, "sphere");
    lastKey = pal + nt;
    if (opt.onDraw) opt.onDraw(screen(G), S);
  }
  /* the hand. The whole sphere is one key (body, above). Under a mouse it lifts as Ingenium's seal lifts (its R104: by 2.5 in a hundred of its
     size, here the breadth of the sphere itself), ticks once as the pointer comes onto it (Key touch), and turns toward the pointer as before.
     Pressed anywhere on it, it sinks (by 5 in a hundred) and draws in to 0.96 in 0.08 s, sounds (Key press), and comes back in 0.35 s on
     Ingenium's own curve; under a finger it goes down at once, stays down at least 0.15 s, and the device gives its tap where it can. What a
     press does is settled where it went down, as the sphere itself moves under the hand as it sinks. A press on the sphere itself (not on a
     jewel or the knot) opens the next device in the list, and the sphere turns, the short way round, to bring that device's jewel to the front;
     the arrow keys do the same, the right arrow for the next device and the left for the one before. A hand that drags it turns it, as before,
     and lets it up. In Motion: Still nothing lifts or sinks, and a press turns it at once. A finger that leaves it to scroll the page lets it go
     (before, it was held as if still dragged, and kept drawing). */
  var hand = { over: false, down: false, at: 0, upT: 0 };
  function seat() {
    var m = motion() === "minimal", c = project(cam, [0, 0, 0], cv.clientWidth, cv.clientHeight), size = 2.26 * c.s,
      y = m ? 0 : (hand.down ? 0.05 * size : (hand.over ? -0.025 * size : 0)), k = !m && hand.down ? 0.96 : 1;
    cv.style.transformOrigin = c.x.toFixed(1) + "px " + c.y.toFixed(1) + "px";
    cv.style.transition = "transform " + (hand.down ? ".08s" : ".35s") + " cubic-bezier(.2,.8,.2,1)";
    cv.style.transform = y || k !== 1 ? "translateY(" + y.toFixed(1) + "px) scale(" + k + ")" : "";
  }
  function letUp(touch) {
    clearTimeout(hand.upT); var wait = touch ? 150 - (performance.now() - hand.at) : 0;
    function up() { hand.down = false; if (touch) hand.over = false; seat(); }
    if (wait > 0) hand.upT = setTimeout(up, wait); else up();
  }
  function tap() { try { if (W.NXSound && typeof W.NXSound.tap === "function") W.NXSound.tap(); } catch (x) {} }
  cv.style.touchAction = "pan-y";   /* a finger turns it from side to side, and still scrolls the page up and down */
  cv.addEventListener("pointerenter", function () { S.over = true; S.lastIn = performance.now(); kick(); });
  cv.addEventListener("pointerleave", function () { S.over = false; S.on = false; S.hi = -1; S.hk = false; hand.over = false; if (!S.drag) hand.down = false; seat(); cv.style.cursor = ""; if (opt.onHover) opt.onHover(null); kick(); });
  cv.addEventListener("pointermove", function (e) {
    var r = box(); S.ptX = ((e.clientX - r.left) / r.width - 0.5) * 2; S.ptY = ((e.clientY - r.top) / r.height - 0.5) * 2; S.lastIn = performance.now();
    if (S.drag) { var dx = e.clientX - S.drag.x; if (Math.abs(dx) > 4 && !S.drag.moved) { S.drag.moved = true; if (hand.down) { clearTimeout(hand.upT); hand.down = false; seat(); } } if (S.drag.moved) { var nv = S.drag.th + dx * 0.011; S.drag.v = (nv - S.theta) / 0.016; S.theta = nv; } kick(); return; }
    var h = pick(e), hj = h && h.kind === "jewel" ? h.i : -1, on = !!h;
    if (e.pointerType !== "touch" && ((hj >= 0 && hj !== S.hi) || (on && !S.on && hj < 0))) Snd.hover();
    S.on = on; S.hi = hj; S.hk = !!(h && (h.kind === "knot" || h.kind === "gem")); cv.style.cursor = h ? "pointer" : "grab";
    if (e.pointerType === "mouse" && on !== hand.over) { hand.over = on; seat(); }
    if (opt.onHover) opt.onHover(h); kick(); });
  cv.addEventListener("pointerdown", function (e) {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    var h0 = pick(e), touch = e.pointerType !== "mouse";
    if (h0 && (h0.kind === "jewel" || h0.kind === "sphere")) Snd.key();
    if (h0) { clearTimeout(hand.upT); hand.down = true; hand.at = performance.now(); if (touch) tap(); seat(); }
    S.drag = { x: e.clientX, th: S.theta, moved: false, v: 0, touch: touch, h0: h0 }; S.settle = null; S.thV = 0; try { cv.setPointerCapture(e.pointerId); } catch (x) {} kick(); });
  cv.addEventListener("pointerup", function (e) {
    var d = S.drag; S.drag = null; if (!d) return;
    if (hand.down) letUp(d.touch); else if (d.touch) { hand.over = false; seat(); }
    if (d.moved) { S.thV = Math.max(-9, Math.min(9, d.v)); if (Math.abs(S.thV) < 0.6) settleNow(); kick(); return; }
    var h = d.h0;
    if (h && h.kind === "jewel") { select(h.i, true); }
    else if (h && h.kind === "gem") { gemPress(); if (opt.onGem) opt.onGem(); else if (opt.onKnot) opt.onKnot(); }
    else if (h && h.kind === "knot") { flourish(); if (opt.onKnot) opt.onKnot(); }
    else if (h && h.kind === "sphere") { turnBy(1); }
    kick(); });
  cv.addEventListener("pointercancel", function () { var d = S.drag; S.drag = null; if (d && d.moved) settleNow(); letUp(false); if (d && d.touch) { hand.over = false; seat(); } kick(); });
  cv.addEventListener("keydown", function (e) { if (e.key === "ArrowLeft" || e.key === "ArrowRight") { e.preventDefault(); Snd.key(); turnBy(e.key === "ArrowLeft" ? -1 : 1); } if (e.key === "Enter" || e.key === " ") { e.preventDefault(); flourish(); } });
  /* the turn of the cage at which jewel i comes nearest the eye, as the sphere rests (its own sway and the pointer's pull left aside) */
  function frontOf(i) {
    var R = rotYX(-0.52, 0), best = 0, bz = 1e9, a, th, z;
    function at(th) { return project(cam, mulM(R, jewels(eclM(cageM(th)))[i]), 1, 1).z; }
    for (a = 0; a < 96; a++) { th = a / 96 * TAU; z = at(th); if (z < bz) { bz = z; best = th; } }
    for (var st = TAU / 192; st > 1e-4; st /= 2) { th = best - st; z = at(th); if (z < bz) { bz = z; best = th; } th = best + st; z = at(th); if (z < bz) { bz = z; best = th; } }
    return best;
  }
  /* opens the device k places on in the list (1: the next, -1: the one before; from the device the page shows), and turns the sphere the short
     way round until that device's jewel is at the front: in 0.7 s for a turn of one jewel, up to 1.1 s for half a round, on the settle's own
     curve; at once in Motion: Still */
  function turnBy(k) {
    var cur = opt.current ? opt.current() : S.sel; if (!(cur >= 0 && cur < n)) cur = k > 0 ? -1 : 0;
    var i = (((cur + k) % n) + n) % n, from = S.settle ? S.settle.b : S.theta, d = frontOf(i) - from;
    d -= TAU * Math.round(d / TAU);
    S.thV = 0;
    if (motion() === "minimal") { S.theta = from + d; S.settle = null; }
    else S.settle = { a: S.theta, b: from + d, t0: (performance.now() - T0) / 1000, d: 0.5 + 0.2 * Math.min(3, Math.abs(d) / (Math.PI / 3)) };
    select(i, true); kick(); return i;
  }
  function select(i, fromHead) { S.sel = i; wave(i, 3); if (fromHead && opt.onSelect) opt.onSelect(i); kick(); }
  /* the knot's own flourish: one of Ingenium's, as the logo's (a second press within a quarter of a second is the same press) */
  function flourish() { Snd.seal(); var now = performance.now(); if (now - lastPress < 250) return; lastPress = now; sm.press(motion() === "minimal"); S.thV = 7; kick(); }
  /* the stone's own press: it turns, it sparkles, and it sounds its own note */
  function gemPress() { Snd.seal(); var now = performance.now(); if (now - lastPress < 250) return; lastPress = now; sm.gem(motion() === "minimal"); gfx.burst(T); kick(); }
  Still.wake(kick); Vis.watch(cv, kick);
  new MutationObserver(function () { kick(); }).observe(D.documentElement, { attributes: true, attributeFilter: ["data-pal", "data-mode", "data-motion", "data-gold", "data-stone"] });
  W.addEventListener("resize", kick);
  kick();
  return { mesh: function () { return !!MX; }, select: function (i) { select(i, false); }, flourish: flourish, gem: gemPress, seal: sm, glisten: function () { kick(); }, wave: function (i) { wave(i, 3); kick(); },
    waveAll: function () { for (var i = 0; i < n; i++) (function (i) { setTimeout(function () { wave(i, 2); kick(); }, i * 260); })(i); }, kick: kick, state: function () { return S; },
    hit: function (x, y) { var h = pick({ clientX: x, clientY: y }); return h ? h.kind : ""; }, turn: turnBy, hand: function () { return { over: hand.over, down: hand.down }; },
    front: function () { var G = geometry(), best = -1, bz = 1e9; for (var i = 0; i < n; i++) { var z = project(cam, mulM(G.R, G.J[i]), 1, 1).z; if (z < bz) { bz = z; best = i; } } return best; },
    setDevices: function (k) { n = Math.max(1, Math.min(6, k)); kick(); }, setLate: function (a) { LATE = a.slice(); kick(); }, turnTo: function (i) { var step = Math.PI / 3; S.settle = { a: S.theta, b: Math.round(S.theta / step) * step - 0, t0: T }; kick(); } };
}

W.NX3 = { Logo: Logo, Sphere: Sphere, Still: Still, Snd: Snd, PAL: PAL }; W.NX3.Gpu = Gpu; W.NX3.Pace = Pace; W.NX3.Mesh = Mesh;
})();
