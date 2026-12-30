/* 재료 화풍 8가지: 저마다 작은 셰이더 하나. 고를 때 처음 한 번만 만든다 */
window.Styles=(()=>{
const COM=`
float Y(vec3 c){return dot(c,vec3(.3,.59,.11));}
vec3 sa(vec3 c,float s){return mix(vec3(Y(c)),c,s);}
vec2 ro(vec2 p,float a){float c=cos(a),s=sin(a);return vec2(c*p.x-s*p.y,s*p.x+c*p.y);}
/* 물체의 테두리: 조각 번호와 깊이가 바뀌는 곳 */
float ed(vec2 p,float w){vec4 z=texture2D(ids,p);float za=S(p).a,m=0.;for(int i=0;i<8;i++){float a=float(i)*.7854;vec2 q=p+vec2(cos(a),sin(a))*px*sc*w;vec4 y=texture2D(ids,q);m+=max(step(.05,abs(y.a-z.a)*.5+length(y.rg-z.rg)*max(step(.001,z.a),step(.001,y.a))+max(0.,abs(y.b-z.b)-.035)*3.),step(.45,abs(S(q).a-za)));}return smoothstep(.12,.5,m/8.);}
/* 색이 바뀌는 곳 */
float ce(vec2 p,float w){vec2 d=px*sc*w;return length(C(p+vec2(d.x,0.))-C(p-vec2(d.x,0.)))+length(C(p+vec2(0.,d.y))-C(p-vec2(0.,d.y)));}
/* 종이 가장자리에서 안쪽으로 들어온 거리 */
float inn(vec2 p,vec2 g,float r){vec2 b=min(p,1.-p)/px/sc;return min(b.x,b.y)+(ns(g/23.)*.7+ns(g/6.)*.3-.5)*r;}
`;
/* 결을 따라 놓는 획 한 겹: 유화의 붓질과 자수의 실이 함께 쓴다 */
const LAY=`
vec3 lay(vec3 o,vec2 g,float z,float ln,float wd,float sd,float th){vec2 c0=floor(g/z);float top=-1.;vec3 pc=o;for(int i=-1;i<2;i++)for(int j=-1;j<2;j++){vec2 c=c0+vec2(i,j);float a=h(c+sd),b=h(c+sd+91.);vec2 m=(c+.5+(vec2(a,b)-.5)*.9)*z,q=m*px*sc;vec3 k=C(q);vec2 e=px*sc*(th>.5?4.:7.);float y=Y(k);vec2 v=vec2(Y(C(q+vec2(e.x,0.)))-y,Y(C(q+vec2(0.,e.y)))-y);float n=(ns(m/150.+3.)-.5)*(th>.5?1.7:1.5)+(b-.5)*(th>.5?.3:.95);vec2 d=vec2(cos(n),sin(n)),w=vec2(-v.y,v.x)*14.;if(dot(w,d)<0.)w=-w;d=normalize(d*.6+w);vec2 r=vec2(dot(g-m,d),dot(g-m,vec2(-d.y,d.x)));
 float W=wd*(th>.5?1.:.75+.5*ns(vec2(r.x*.16,b*40.))),t=abs(r.y)/W;if(abs(r.x)<ln*(.75+.25*b)&&t<1.&&a>top){top=a;if(th>.5){pc=sa(k,1.35)*(.5+.68*sqrt(1.-t*t))*(.9+.16*sin(r.x*1.9+r.y*2.6));pc+=.1*smoothstep(.55,1.,sqrt(1.-t*t))*(1.-abs(r.x)/ln);}else{float br=ns(vec2(r.x*.09,r.y*1.35)+b*57.);pc=sa(k,1.3)*(.83+.34*br);pc+=(smoothstep(.45,.85,r.y/W)-smoothstep(.45,.95,-r.y/W))*.085;pc+=(vec3(b,a,h(c+7.))-.5)*.07;}}}return pc;}
`;
const F={
/* 유화: 큰 붓으로 바탕을, 작은 붓으로 꽃과 가지를 */
oil:LAY+`vec3 sty(vec2 p,vec2 g){vec3 o=kuC(p,sc*3.);float A=S(p).a;o=lay(o,g,24.,19.,9.5,0.,0.);o=lay(o,g+7.,14.,11.,4.8,13.,0.);if(A>.2){vec3 k=sa(kuC(p,sc*1.5),1.3);o=mix(o,mix(lay(k,g+3.,7.,6.,2.6,29.,0.),k,.5),smoothstep(.2,.5,A));o*=1.-.3*ed(p,1.5);}float w=sin(g.x*2.1)*sin(g.y*2.1);o*=.985+.03*w;o=(o-.5)*1.1+.5;return o*mix(vec3(.93,.95,1.04),vec3(1.05,1.01,.94),smoothstep(.25,.7,Y(o)));}`,
/* 동화책 그림: 불투명한 물감과 색이 있는 부드러운 선 */
story:`vec3 sty(vec2 p,vec2 g){vec2 q=p+(vec2(ns(g/19.),ns(g/19.+40.))-.5)*px*sc*5.;vec3 c=kuC(q,sc*2.5);c=sa(c,1.32);c=mix(c,vec3(1.,.95,.86),.17);c=c*1.04+.015;c+=(ns(g/13.)*.6+ns(vec2(g.x/40.,g.y/4.))*.4-.5)*.075;float e=ed(q,1.7)*(.45+.75*ns(g/24.));vec3 ln=sa(c,1.25)*vec3(.46,.33,.32);c=mix(c,ln,clamp(e,0.,.9));c*=.965+.06*ns(g/1.5);float m=inn(p,g,16.);return mix(vec3(.992,.972,.925),c,smoothstep(14.,30.,m));}`,
/* 색연필: 종이 결 위로 비스듬히 그은 선 */
pencil:`vec3 sty(vec2 p,vec2 g){vec3 P=vec3(.985,.975,.945),c=sa(kuC(p,sc*1.5),1.5);float y=Y(c),d=1.-y,a=ns(ro(g,.75)*vec2(.05,.62)),b=ns(ro(g,-.45)*vec2(.05,.6)+30.),t=ns(g/1.25)*.6+ns(g/2.6)*.4,s=max(max(c.r,c.g),c.b)-min(min(c.r,c.g),c.b);float k=smoothstep(-.12,.5,d*1.05+s*.55+.14-a*.52-t*.36),k2=smoothstep(0.,.45,d*1.2-.28-b*.5-t*.2);vec3 o=mix(P,mix(c,vec3(1.),.1),k);o*=mix(vec3(1.),c*.6+.38,k2*.8);float e=ed(p+(vec2(ns(g/16.),ns(g/16.+9.))-.5)*px*sc*3.,1.25);e*=.35+.65*smoothstep(.25,.6,t+.25);o=mix(o,sa(c,1.2)*vec3(.4,.36,.38),e*.85);float m=inn(p,g,46.);return mix(P,o,smoothstep(10.,40.,m));}`,
/* 목판화: 몇 가지 색판, 칼로 파낸 자국, 나뭇결 */
wood:`vec3 sty(vec2 p,vec2 g){vec3 P=vec3(.955,.915,.82),c=kuC(p,sc*2.2);float y=Y(c),n=5.,l=y*n+(ns(g/46.)-.5)*.35,q=(floor(l)+smoothstep(.44,.56,fract(l)))/n;c=clamp(sa(c*(q+.12)/(y+.06),1.5),0.,1.);
 float gr=ns(vec2(g.x/95.,g.y/2.4+ns(g/120.)*5.)),an=(ns(g/170.)-.5)*2.6+.25;vec2 r=ro(g,an);float pl=abs(fract(r.y/6.5+ns(r/vec2(60.,9.))*.5)-.5)*2.,ct=smoothstep(.46,.86,y)*(1.-S(p).a*.55);float gv=smoothstep(1.-ct*.62,1.-ct*.62+.12,pl)*step(.12,ct)*smoothstep(.2,.45,ns(r*vec2(.045,.3)));
 vec3 o=mix(c,P,.06+.2*smoothstep(.55,.9,gr));o=mix(o,P,gv*.72);o*=1.-.1*smoothstep(.62,.8,ns(g/2.));float A=S(p).a,e=max(ed(p,1.65),smoothstep(.42,.8,ce(p,1.7))*(1.-A)*.42);e=max(e*(.72+.28*ns(g/12.)),smoothstep(.2,.1,y)*.8);o=mix(o,vec3(.1,.105,.16)+.07*gr,clamp(e*(.86+.3*gr),0.,1.));float m=inn(p,g,5.);return mix(P*(.97+.05*ns(g/3.)),o,smoothstep(15.,17.,m));}`,
/* 자수: 천 위에 색실을 한 땀씩 */
stitch:LAY+`vec3 sty(vec2 p,vec2 g){vec3 c=kuC(p,sc*3.);float A=S(p).a;vec2 w=g/2.6;float wv=mix(abs(sin(w.x*3.1416)),abs(sin(w.y*3.1416)),step(.5,fract((floor(w.x)+floor(w.y))*.5)));vec3 cl=mix(vec3(.93,.89,.8),c,.62)*(.8+.24*wv);vec3 o=mix(cl,c*.55,A);vec3 t=lay(o,g,9.,10.,2.,0.,1.);t=lay(t,g+4.,9.,10.,2.,17.,1.);t=lay(t,g+2.,8.,9.,1.8,41.,1.);o=mix(o,t,.94);if(A>.2){vec3 k=sa(kuC(p,sc*1.4),1.3);vec2 r=ro(g,.9+(ns(g/60.)-.5)*3.);float th=abs(sin(r.y*1.25));k*=(.62+.5*th)*(.9+.14*sin(r.x*.75+floor(r.y*.398)*2.4));o=mix(o,k,.72*smoothstep(.2,.5,A));o*=1.-.42*ed(p,1.5);}float m=inn(p,g,1.);float hem=smoothstep(12.,13.,m);o=mix(vec3(.93,.89,.8)*(.8+.24*wv),o,hem);float ds=step(.35,fract((p.x<.5&&p.x/px.x<p.y/px.y&&p.x/px.x<(1.-p.y)/px.y||p.x>.5&&(1.-p.x)/px.x<p.y/px.y&&(1.-p.x)/px.x<(1.-p.y)/px.y?g.y:g.x)/11.));return mix(o,vec3(.62,.2,.24),ds*(1.-smoothstep(1.2,1.9,abs(m-7.))));}`,
/* 스테인드글라스: 색유리 조각과 납선, 뒤에서 비치는 빛 */
glass:`vec3 sty(vec2 p,vec2 g){float A=step(.4,S(p).a),z=mix(58.,27.,A);vec2 c0=floor(g/z),bm=vec2(0);float f1=9.,f2=9.;for(int i=-1;i<2;i++)for(int j=-1;j<2;j++){vec2 c=c0+vec2(i,j),m=c+.5+(vec2(h(c+A*50.),h(c+77.+A*50.))-.5)*.82;float d=length(g/z-m);if(d<f1){f2=f1;f1=d;bm=m;}else if(d<f2)f2=d;}vec2 q=bm*z*px*sc;vec3 l=kuC(p,sc*3.),k=C(q);k=mix(l,k,abs(step(.4,S(q).a)-A)<.5?.68:.12);
 k=sa(k,1.95);float y=Y(k);k=(k-.5)*1.12+.55;float tx=ns(ro(g,h(bm)*6.)*vec2(.05,.35))*.6+ns(g/5.)*.4;k*=.8+.42*tx;k*=1.+(h(bm+3.)-.5)*.34;k+=vec3(1.,.93,.74)*.2*smoothstep(.62,.0,f1)*(.4+y);k*=1.12-.34*distance(p,vec2(.5,.6));
 float w=mix(.062,.075,A),ld=1.-smoothstep(w,w+.035,f2-f1);ld=max(ld*(1.-A*.35),ed(p,1.55)*.95);float hi=1.-smoothstep(0.,w*.55,f2-f1);vec3 le=vec3(.085,.088,.1)+.2*hi*smoothstep(.45,.8,ns(g/9.));k=mix(k,le,ld);vec2 b=min(p,1.-p)/px/sc;return mix(vec3(.1,.1,.115),k,smoothstep(8.,9.5,min(b.x,b.y)));}`,
/* 종이공예: 색종이를 오려 층층이 붙이고, 층마다 그림자가 진다 */
paper:`vec3 bl(vec2 p){vec2 d=px*sc*4.;return(C(p)*2.+C(p+d)+C(p-d)+C(p+vec2(d.x,-d.y))+C(p+vec2(-d.x,d.y)))/6.;}
vec3 sty(vec2 p,vec2 g){float A=S(p).a;vec3 c=kuC(p,sc*2.8),b=bl(p);float n=5.,y=mix(Y(b),Y(c),A),q=(floor(y*n)+.5)/n;c=sa(mix(b,c,max(A,.4)),1.3)*(q+.1)/(y+.1);c=mix(c,vec3(1.,.98,.94),.1);vec4 z=texture2D(ids,p);float sh=0.,li=0.;for(int i=1;i<6;i++){vec2 o=p+vec2(-.75,1.)*px*sc*float(i)*1.7;vec4 w=texture2D(ids,o);float wa=S(o).a;sh+=max(step(.35,wa-A),step(.018,z.b-w.b)*step(.5,w.a)*step(.5,z.a)*.8)*(1.2-float(i)*.16);}
 float qs=floor(Y(bl(p+vec2(-.75,1.)*px*sc*4.2))*n),ql=floor(Y(bl(p+vec2(.75,-1.)*px*sc*1.8))*n),q0=floor(Y(b)*n);if(A<.35){sh=max(sh,step(.5,q0-qs)*1.9);li=step(.5,ql-q0);}c*=1.-min(sh*.17,.5);li=max(li*.6,ed(p,1.1)*step(S(p+vec2(-1.,1.3)*px*sc*1.6).a+.01,A+.5)*.7);c=mix(c,vec3(1.,.985,.95),li*.55);
 /* 구겨진 한지: 접힌 면마다 빛을 다르게 받고, 접힌 금은 밝다. 그 위에 섬유 결 */
 float zz=mix(46.,21.,A);vec2 gg=g+(vec2(ns(g/17.),ns(g/17.+31.))-.5)*13.,c0=floor(gg/zz),bm=vec2(0.);float f1=9.,f2=9.;for(int i=-1;i<2;i++)for(int j=-1;j<2;j++){vec2 k=c0+vec2(i,j),m=k+.5+(vec2(h(k+3.),h(k+57.))-.5)*.95;float d=length((gg/zz-m)*vec2(.8,1.25));if(d<f1){f2=f1;f1=d;bm=m;}else if(d<f2)f2=d;}
 float an=h(bm)*6.283,fc=dot(gg/zz-bm,vec2(cos(an),sin(an)))*.3+(h(bm+9.)-.5)*.13,fd=smoothstep(.3,.62,ns(g/31.+7.)),cr=smoothstep(.07,.0,f2-f1)*fd;c*=1.+fc*mix(.26,.85,A)+cr*mix(.07,.11,A);c-=.03*smoothstep(.14,.06,f2-f1)*fd*(1.-cr);
 c*=.93+.08*ns(g/1.3)+.09*ns(ro(g,.6+ns(g/40.)*2.)*vec2(.045,.75));return clamp(c,0.,1.);}`,
/* 어반스케치: 빠른 펜 선에 맑은 물감을 툭툭 */
urban:`vec3 sty(vec2 p,vec2 g){vec3 P=vec3(.985,.978,.955);vec2 q=p+(vec2(ns(g/38.),ns(g/38.+40.))-.5)*px*sc*20.;vec3 c=sa(kuC(q,sc*3.4),1.45);float y=Y(c),n=fb(g/105.+3.),wm=smoothstep(.4,.53,n*.8+.42*(1.-distance(p,vec2(.5,.42))*1.5)+.14*S(q).a);c=mix(c,vec3(1.),.24+.2*ns(g/45.+8.));float bl=1.-.16*smoothstep(.0,.05,wm)*(1.-smoothstep(.05,.5,wm));vec3 o=P*mix(vec3(1.),c*bl,wm*.95);o*=.97+.05*ns(g/1.6);
 vec2 w1=(vec2(ns(g/27.),ns(g/27.+9.))-.5)*px*sc*5.,w2=(vec2(ns(g/33.+60.),ns(g/33.+80.))-.5)*px*sc*9.;float e=ed(p+w1,1.)*smoothstep(.16,.32,ns(g/15.)),e2=ed(p+w2,.7)*.5*smoothstep(.42,.6,ns(g/42.+5.)),e3=smoothstep(.34,.6,ce(p+w1,1.2))*.42*(1.-S(p).a);vec3 r=C(p);float dk=smoothstep(.42,.24,Y(r)),ht=smoothstep(.62,.86,abs(fract(ro(g,.8).y/5.2+ns(g/30.)*.5)-.5)*2.)*dk*smoothstep(.25,.5,ns(g/12.));return mix(o,vec3(.13,.14,.2),clamp(max(max(e,e2),max(e3,ht*.8)),0.,.93));}`};
/* 고르는 창에서 화풍을 세 무리로 묶는 제목 */
const HEAD={0:'사진과 우리 옛 그림',9:'서양 그림',13:'여러 재료와 기법'};
return{COM,F,head:i=>HEAD[i]?`<h3 class="ah">${HEAD[i]}</h3>`:''}})();
