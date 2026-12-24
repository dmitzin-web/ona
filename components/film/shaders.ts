// The three scenes Film.tsx can play. Each is one fragment shader; the
// uniforms are the same for all: T the photo, W where the visitor has rubbed,
// M the pointer, s how far the page has scrolled (0–1), t seconds, foc where
// the interesting part of the picture is.
//   rain   — homepage: our kitchen through a wet window at night.
//   wall   — mold page: a wall by torchlight, opened, dried and closed. DRAWN,
//            not photographed: we have no mold photo of our own, and the page
//            says it is a drawing.
//   pencil — remodeling page: our kitchen as a pencil drawing that turns into
//            the photograph.

export const VERTEX = `#version 300 es
in vec2 p;out vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}`;

export const SCENES = {
  rain: `#version 300 es
precision highp float;in vec2 v;out vec4 o;
uniform sampler2D T,W;uniform vec2 R;uniform float t,s,foc;float rain,day;
float h1(float n){return fract(sin(n*127.1)*43758.5453);}
vec2 h2(vec2 p){return fract(sin(vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3))))*43758.5453);}
// beads that sit on the pane, swell and vanish
float beads(vec2 u,float n,float amt){vec2 g=u*n,i=floor(g),r=h2(i);vec2 c=.25+.5*r;float life=fract(t*.05*(.4+r.x)+r.y);float s=(.10+.20*h1(r.x*91.+r.y))*smoothstep(0.,.15,life)*smoothstep(1.,.7,life);float d=length(fract(g)-c);return smoothstep(s,s*.25,d)*step(1.-amt,h1(i.x*7.3+i.y*3.1))*s*2.6;}
// drops that run down, each lane with its own pace, leaving a cleared track
vec2 runs(vec2 u,float n,float amt){float lane=floor(u.x*n),k=h1(lane+n);float y=u.y*n*.23+t*(.035+.07*k)+k*9.;float row=floor(y),q=h1(row*3.7+lane*1.9);float fx=fract(u.x*n)-.5,fy=fract(y);
 if(q>amt)return vec2(0.);float st=t*(.35+k*.5)+q*6.28;float py=.42+.24*sin(st+.7*sin(st*1.7));float px=(q/max(amt,.01)-.5)*.42+.07*sin(u.y*31.+k*7.)*sin(u.y*13.);
 vec2 d=vec2(fx-px,(fy-py)*4.35);float drop=smoothstep(.17,.03,length(d*vec2(1.,.82)));
 float up=fy-py;float tail=smoothstep(0.,.02,up)*smoothstep(.52,.05,up);float w=smoothstep(.10,.03,abs(fx-px));
 float by=fract(u.y*n*1.4);float bead=smoothstep(.09,.02,length(vec2(fx-px,(by-.5)*.7)))*tail*.55;
 return vec2(drop+bead,w*tail);}
float H(vec2 u,out float tr){vec2 a=runs(u,9.,.62*rain),b=runs(u*1.7+3.3,11.,.5*rain);tr=max(a.y,b.y*.8);return max(max(a.x,b.x*.75),max(beads(u,34.,.75*rain),beads(u+.37,58.,.55*rain)*.7));}
vec2 cover(vec2 u){float ia=1.5,a=R.x/R.y;vec2 s=a>ia?vec2(1.,ia/a):vec2(a/ia,1.);float z=.94-.03*sin(t*.05);s*=z;return vec2(foc*(1.-s.x),(1.-s.y)*.45)+u*s;}
vec3 soft(vec2 c,float r){vec3 s=vec3(0.);for(int i=0;i<14;i++){float a=float(i)*2.39996,q=sqrt((float(i)+.5)/14.)*r;s+=textureLod(T,c+vec2(cos(a),sin(a)*1.5)*q,r*95.).rgb;}return s/14.;}
vec3 grade(vec3 c,vec2 p){float l=dot(c,vec3(.3,.59,.11));
 vec2 a=(p-vec2(.826,.30))*vec2(1.5,1.),b=(p-vec2(.955,.225))*vec2(1.5,1.),d=(p-vec2(.10,.45))*vec2(1.1,1.7),e=(p-vec2(.52,.47))*vec2(1.5,1.);
 float f=1.+.015*sin(t*2.1);float g=.62*exp(-dot(a,a)*11.)+.62*exp(-dot(b,b)*11.)+.95*exp(-dot(d,d)*16.)+.20*exp(-dot(e,e)*9.);
 vec3 n=pow(c,vec3(1.25))*vec3(.115,.165,.27)+c*vec3(1.18,.74,.38)*g*f;
 n+=vec3(1.,.66,.28)*smoothstep(.86,1.,l)*smoothstep(.02,-.0,min(length(a)-.075,length(b)-.075))*.9;
 vec3 m=c*vec3(.99,.96,.92);return mix(n,m,day);}
void main(){rain=1.-smoothstep(.2,.62,s);day=smoothstep(.5,.9,s);vec2 u=vec2(v.x*R.x/R.y,v.y);float wp=texture(W,vec2(v.x,1.-v.y)).r;
 float tr,x;float h=H(u,tr);vec2 e=vec2(.0022,0.);vec2 nrm=vec2(H(u+e.xy,x)-h,H(u+e.yx,x)-h)*(1.-wp*.95);
 vec2 c=cover(vec2(v.x,1.-v.y));vec2 off=vec2(nrm.x,-nrm.y)*.11;off=clamp(off,-.09,.09);
 float mist=rain*(1.-wp)*(1.-clamp(tr*1.1,0.,1.))*(1.-smoothstep(.05,.35,h));
 vec2 q=clamp(c+off,.002,.998);
 vec3 col=mist>.01?grade(soft(q,mist*.013),q):grade(textureLod(T,q,0.).rgb,q);
 col+=vec3(.045,.065,.095)*mist;col+=vec3(.55,.62,.7)*clamp(nrm.x*.35+nrm.y*.8,0.,1.)*.22*rain;
 float g=h2(gl_FragCoord.xy+fract(t)).x-.5;o=vec4(col+g*.018,1.);}`,
  wall: `#version 300 es
precision highp float;in vec2 v;out vec4 o;
uniform vec2 R,M;uniform float t,s,foc;
float h1(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,r=0.;for(int i=0;i<5;i++){r+=a*n2(p);p=mat2(1.6,1.2,-1.2,1.6)*p+7.3;a*=.5;}return r;}
float box(vec2 p,vec2 b){vec2 d=abs(p)-b;return length(max(d,0.))+min(max(d.x,d.y),0.);}
// colonies: big soft patches broken into round spots
vec2 h2(vec2 p){return vec2(h1(p),h1(p+37.7));}
float spots(vec2 p,float dens){vec2 i=floor(p),f=fract(p);float r=0.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y),h=h2(i+g);float k=h1(i+g+11.);float a=.12+.42*h.x*h.x+.12*dens;if(k<dens)r=max(r,1.-smoothstep(a*.45,a,length(g+.15+.7*h-f)));}return r;}
float mold(vec2 q,float reach){vec2 w=q+vec2(fbm(q*30.),fbm(q*30.+8.))*.012;float k=reach+fbm(q*7.+3.)*.6-.45;float body=smoothstep(.16,.42,k+(fbm(q*24.)-.5)*.6);float d=clamp(k*2.6+.12,0.,.92);return clamp(max(body*.96,max(spots(w*42.,d),spots(w*95.+5.,d*.8)*.85)),0.,1.);}
vec3 wood(vec2 q,vec3 a,vec3 b,float along){vec2 p=along>.5?q.yx:q;float g=fbm(vec2(p.x*2.2,p.y*46.));float ring=.5+.5*sin((p.y*70.+fbm(p*vec2(3.,9.))*9.));return mix(a,b,g*.75+ring*.22);}
void main(){
 vec2 u=vec2(v.x*R.x/R.y,v.y);bool tall=R.x<R.y;
 vec2 c=tall?vec2(.5*R.x/R.y,.66):vec2(foc*R.x/R.y,.53);float z=tall?.66:1.;vec2 q=(u-c)/z;
 float open=smoothstep(.2,.42,s),fix=smoothstep(.50,.66,s),shut=smoothstep(.72,.86,s),day=smoothstep(.74,.93,s);
 vec2 m=vec2(M.x*R.x/R.y,M.y);
 float ht;vec3 col;float gloss=0.;
 // the painted wall, its trim and the floor
 float peel=fbm(q*70.)*.6+n2(q*170.)*.4;
 vec3 paint=mix(vec3(.80,.76,.68),vec3(.84,.80,.72),fbm(q*3.));
 float spot=mold(q-vec2(.02,-.20),.62-length((q-vec2(.02,-.20))*vec2(1.,1.25))*5.2);
 float ringd=length((q-vec2(.03,-.21))*vec2(1.,1.1))+(fbm(q*6.)-.5)*.13;
 float stain=smoothstep(.17,.10,ringd)*.35+smoothstep(.018,.0,abs(ringd-.15))*.45;
 float keep=1.-smoothstep(.45,.62,s);
 paint=mix(paint,paint*vec3(.80,.66,.45),stain*keep);
 paint=mix(paint,vec3(.075,.085,.06),spot*.93*keep);
 col=paint;ht=peel*.35-spot*.15*keep;
 float bb=-.415;
 if(q.y<bb){float y=(bb-q.y);col=vec3(.80,.79,.75)*(.93+.07*n2(q*vec2(8.,90.)));ht=smoothstep(0.,.014,y)*3.-smoothstep(.02,.03,y)*1.2;gloss=.25;
  if(y>.10){float py=(y-.10);col=wood(vec2(q.x*(1.-py*.9),py*2.2),vec3(.34,.21,.12),vec3(.19,.11,.06),0.)*(.75+.25*smoothstep(0.,.03,py));ht=0.;gloss=.35;}}
 // the opening, cut square, and what is in the wall behind it
 vec2 hc=vec2(.03,-.03);vec2 hb=vec2(.40,.315)*vec2(open,mix(.35,1.,open));
 float e=(fbm(q*34.)-.5)*.0045;float d=box(q-hc,hb)+e+(open<.01?1.:0.);
 float sweep=q.x-hc.x+.44-shut*.90;if(sweep<0.)d=1.;
 if(d<0.){
  float shade=smoothstep(0.,-.075,d);vec2 g=q+vec2(0.,.006);
  col=wood(g*1.3,vec3(.40,.29,.18),vec3(.26,.18,.11),0.)*.62;ht=fbm(g*vec2(12.,60.))*.8;
  float st=abs(mod(g.x+.26,.29)-.145);float stud=smoothstep(.034,.031,st);
  float sh=smoothstep(.075,.032,st);col*=1.-.55*sh;
  if(stud>0.){col=mix(col,wood(g*1.6,vec3(.80,.60,.38),vec3(.58,.39,.22),1.),stud);ht=mix(ht,fbm(g.yx*vec2(5.,70.))*.7,stud);}
  float pl=smoothstep(-.292,-.296,g.y);col=mix(col,wood(g*1.5+4.,vec3(.76,.56,.35),vec3(.54,.36,.21),0.),pl);
  // damp that ran down from the joint
  vec2 j=vec2(.030,.095);float dw=g.x-j.x+(fbm(g*6.)-.5)*.11;float wet=smoothstep(.16+.15*(j.y-g.y),.02,abs(dw))*smoothstep(j.y+.03,j.y-.06,g.y)*(1.-fix);
  col*=mix(vec3(1.),vec3(.46,.42,.38),wet);gloss=wet*.75;
  float reach=.93-length((g-vec2(.035,-.155))*vec2(.95,1.15))*2.15;float mm=mold(g,reach);
  mm*=smoothstep(0.,.25,mm+ (1.-fix)*1.4-fbm(g*8.)*.9-.12);mm*=1.-smoothstep(.85,1.,fix);
  vec3 mc=mix(vec3(.045,.05,.04),vec3(.17,.18,.145),smoothstep(.35,.8,fbm(g*40.))*.8);
  col=mix(col,mc,mm*.95);ht+=mm*fbm(g*120.)*1.6;gloss*=1.-mm;
  // the pipe
  float px=g.x-j.x,rad=.0165;float jy=abs(g.y-j.y);bool cup=jy<.032;if(cup)rad=.0215;
  col*=1.-.55*smoothstep(rad*3.4,rad,abs(px+.008));
  if(abs(px)<rad){float nx=px/rad;float cyl=sqrt(max(0.,1.-nx*nx));vec3 cu=mix(vec3(.62,.31,.17),vec3(.86,.50,.31),fix*.8+.2*fbm(g*30.));
   vec3 pat=vec3(.22,.38,.33);float gr=smoothstep(.42,.62,fbm(g*vec2(40.,22.)))*smoothstep(.13,.0,jy)*(1.-fix);
   col=mix(cu,pat,gr*.85)*(.28+.85*cyl);col+=vec3(1.,.85,.7)*pow(cyl,18.)*.25;if(cup)col*=.85+.3*smoothstep(.0,.004,abs(jy-.028));ht=0.;gloss=.5;}
  // a drop, now and then
  float ph=fract(t*.55);float dy=j.y-.034-(ph<.45?0.:(ph-.45)*(ph-.45)*2.2);float ds=.0052*smoothstep(0.,.4,ph);
  float dr=smoothstep(ds,ds*.55,length((g-vec2(j.x+.006,dy))*vec2(1.,.72)))*(1.-smoothstep(.02,.3,fix))*step(-.29,dy);
  col=mix(col,vec3(.75,.85,.92),dr*.8);
  col*=.30+.70*shade;
  // the cut edge of the drywall: paper, then gypsum
  float rim=smoothstep(-.0145,-.0115,d+e*.6);col=mix(col,vec3(.83,.82,.79)*(.72+.35*n2(q*210.)),rim);if(rim>.5)ht=n2(q*200.);
 }else{float cs=smoothstep(.02,0.,d)*open;col*=1.-.12*cs;
  if(shut>0.&&shut<1.){float ln=smoothstep(.006,.0,abs(sweep));if(box(q-hc,hb)<0.)col*=1.-.5*ln;}}
 // light: the torch at night, a window in the morning
 vec2 dh=clamp(vec2(dFdx(ht),dFdy(ht))*R.y*.0016,-.9,.9);
 vec3 L=normalize(vec3(m-u,.42));vec3 N=normalize(vec3(-dh,1.));float r=length(m-u)/(tall?.74:1.);
 float cone=smoothstep(.50,.12,r)*.62+exp(-r*r*14.)*.55+.10*exp(-r*r*2.2);cone*=1.+.05*sin(r*70.)*smoothstep(.5,.2,r)*smoothstep(.02,.1,r);
 float dif=max(dot(N,L),0.)*1.18;float sp=pow(max(dot(N,normalize(L+vec3(0.,0.,1.))),0.),60.)*gloss;
 vec3 night=col*vec3(.040,.055,.092)+(col*dif+sp*.4)*cone*vec3(1.22,1.06,.80);night=1.-exp(-night*1.35);
 vec2 w=vec2(q.x+q.y*.42+.10,q.y+.02);float pane=smoothstep(.015,-.03,box(w,vec2(.38,.30)));pane*=smoothstep(.006,.022,abs(w.x))*smoothstep(.006,.022,abs(w.y));
 vec2 lv=q*mat2(.8,.6,-.6,.8)+vec2(sin(t*.4)*.012,sin(t*.31)*.008);float leaf=1.-spots(lv*vec2(8.,17.),.62*smoothstep(-.35,.45,q.x+q.y))*.8;pane*=.35+.65*leaf;
 vec3 N2=N;float dd=.86+.35*dot(N2.xy,vec2(.7,.6));
 vec3 morn=col*dd*(vec3(.84,.82,.78)+pane*vec3(.62,.46,.22));
 col=mix(night,morn,day);
 float g=h1(gl_FragCoord.xy+fract(t))-.5;o=vec4(pow(max(col,0.),vec3(.92))+g*.022,1.);}`,
  pencil: `#version 300 es
precision highp float;in vec2 v;out vec4 o;
uniform sampler2D T,W;uniform vec2 R;uniform float t,s,foc;
float h1(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,r=0.;for(int i=0;i<4;i++){r+=a*n2(p);p=p*2.03+5.1;a*=.5;}return r;}
vec2 cover(vec2 u){float ia=1.5,a=R.x/R.y;vec2 k=a>ia?vec2(1.,ia/a):vec2(a/ia,1.);return vec2(foc*(1.-k.x),(1.-k.y)*.5)+u*k;}
float L(vec2 c,float l){vec3 x=textureLod(T,c,l).rgb;return dot(x,vec3(.3,.59,.11));}
float edge(vec2 c,float w,float l){vec2 e=vec2(w/1.5,0.),f=vec2(0.,w);float gx=L(c+e,l)-L(c-e,l),gy=L(c+f,l)-L(c-f,l);float dx=L(c+e+f,l)-L(c-e-f,l),dy=L(c+e-f,l)-L(c-e+f,l);return length(vec2(gx+.5*(dx+dy),gy+.5*(dx-dy)));}
void main(){
 vec2 sc=vec2(v.x,1.-v.y);vec2 px=vec2(v.x*R.x/R.y,v.y);
 // a hand, not a plotter: the lines wander a little, twice
 vec2 wob=vec2(fbm(px*5.)-.5,fbm(px*5.+9.)-.5)*.0042;vec2 wob2=vec2(fbm(px*7.+20.)-.5,fbm(px*7.+31.)-.5)*.0060;
 vec2 c=cover(sc);
 float grain=n2(px*420.)*.6+n2(px*210.)*.4;
 float a=smoothstep(.085,.30,edge(c+wob,.0014,1.6));float b=smoothstep(.10,.36,edge(c+wob2,.0020,2.4));
 float line=clamp(a*.80+b*.26,0.,1.)*mix(.34,.94,smoothstep(.18,.62,grain+fbm(px*3.)*.35));
 float lum=L(c+wob,3.4);
 float k1=.5+.5*sin((px.x+px.y)*520.+fbm(px*9.)*9.),k2=.5+.5*sin((px.x*1.25-px.y)*470.+fbm(px*8.)*8.);
 float hat=smoothstep(.62,.22,lum)*smoothstep(.45,.95,k1)*.42+smoothstep(.34,.08,lum)*smoothstep(.45,.95,k2)*.42;hat*=.45+.75*grain;
 vec3 paper=vec3(.957,.941,.905)-(grain-.5)*.035-(fbm(px*2.)-.5)*.025;
 float draw=smoothstep(-.02,.0,1.);
 vec3 pen=mix(paper,vec3(.17,.18,.21),clamp(line*.88+hat*.62,0.,.94)*draw);
 vec3 photo=textureLod(T,c,0.).rgb;vec3 wash=textureLod(T,c+wob*2.,3.2).rgb;
 float wp=texture(W,sc).r;
 // colour comes in as a wash first, then the room itself
 float edgeN=fbm(px*3.2)*.5+fbm(px*13.)*.16;float from=edgeN+(1.-v.x)*.55;
 float w1=smoothstep(from-.05,from+.07,smoothstep(.22,.58,s)*1.45);
 float w2=smoothstep(from-.05,from+.10,smoothstep(.56,.86,s)*1.45);
 vec3 tint=pen*mix(vec3(1.),wash*1.12+.06,.86);vec3 col=mix(pen,tint,w1);
 float rub=smoothstep(.12,.55,wp+(grain-.5)*.35*(1.-wp));
 col=mix(col,photo,max(w2,rub));
 o=vec4(col,1.);}`,
} as const;

export type Scene = keyof typeof SCENES;
