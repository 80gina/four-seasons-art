/* 나무 500종: 이름, 사는 곳, 모양, 잎, 꽃, 단풍, 열매를 짧게 적어 두고 그 자리에서 그린다.
   줄마다 「모양 잎 꽃 단풍 열매 | 이름 사는곳 [다른 점]; …」. 꽃은 생김새-빛깔-철, 열매는 생김새-빛깔-철.
   이름은 우리 나무 도감의 찾아보기에서 흔히 만나는 것을 골랐다. 나무를 처방처럼 적는 생각은 TreeGen Studio(MIT)에서 배웠다. */
window.TreeBook=(function(){
const PLACE={물:['물가','물가와 골짜기'],숲:['산속 숲','산속 숲'],능:['바위·능선','햇볕 드는 바위틈과 메마른 산비탈'],볕:['숲 가장자리','숲 가장자리와 볕 드는 산기슭'],고:['높은 산','높고 서늘한 산'],남:['따뜻한 남쪽','따뜻한 남쪽 숲과 제주'],바:['바닷가·섬','바닷가와 섬'],마:['마을·공원','마을과 공원, 길가'],밭:['밭·과수원','밭둑과 과수원']};
const RAW=`
T obo cat-y-0 n nut-n|갈참나무 숲;굴참나무 능 l=lance;떡갈나무 볕;졸참나무 숲;상수리나무 볕 l=lance;대왕참나무 마 a=r l=maple;루브라참나무 마 a=r;밤나무 볕 l=lance b=cat-w-1 u=bur-g;너도밤나무 바 u=bur-n
T obo cat-y-0 e nut-n|가시나무 남;붉가시나무 남;종가시나무 남;참가시나무 남 l=lance;졸가시나무 마;구실잣밤나무 남 b=cat-y-1;모밀잣밤나무 남 b=cat-y-1
G ovate cat-y-0 y -|개박달나무 능;박달나무 숲;물박달나무 숲;거제수나무 숲 k=birch;사스래나무 고 k=birch;까치박달 숲;서어나무 숲 f=T k=magnolia;개서어나무 숲 f=T k=magnolia;소사나무 바 f=T;물오리나무 볕;오리나무 물;사방오리 볕;덤불오리나무 고 f=B;두메오리나무 고 f=B
B ovate cat-y-0 y nut-n|개암나무 볕;물개암나무 숲
V cherry - y -|느티나무 마 a=o;느릅나무 물;당느릅나무 물;참느릅나무 물;비술나무 물;시무나무 물;팽나무 마 u=ber-o;검팽나무 숲 u=ber-k;산팽나무 숲 u=ber-k;푸조나무 남 u=ber-k
T heart - y ber-k-1|뽕나무 밭;산뽕나무 볕;돌뽕나무 숲;닥나무 볕 f=B u=ber-r-1;꾸지뽕나무 볕 l=ovate u=ber-r;무화과나무 마 f=B l=maple u=big-v-2;천선과나무 남 f=B l=obo u=ber-v-2;모람 남 f=N l=ovate a=e u=ber-v
T lance paw-y-0 y -|버드나무 물;왕버들 물 l=ovate;선버들 물 f=B;갯버들 물 f=B b=paw-w-0;키버들 물 f=B b=paw-w-0;호랑버들 숲 f=B l=ovate;능수버들 물 f=W;수양버들 물 f=W;용버들 마 f=W
G heart cat-r-0 y -|사시나무 숲 k=birch;은사시나무 볕 k=birch;은백양 마 k=birch;이태리포푸라 물;양버들 마 f=Q;황철나무 물
T pinn cat-g-0 y -|가래나무 물 u=big-g;호두나무 밭 u=big-g;굴피나무 볕 b=cat-y-1;중국굴피나무 물
B ovate umb-y-0 y ber-k|생강나무 숲;감태나무 볕 a=o;비목나무 숲 f=T u=ber-r
T obo umb-g-0 e ber-k|녹나무 남;육계나무 남;후박나무 남 u=ber-k-2;참식나무 남 b=umb-y-3 u=ber-r;새덕이 남;까마귀쪽나무 바 b=umb-w-3 u=ber-k-2;육박나무 남 k=patch;월계수 마 b=umb-y-0
T obo cup-w-0 y -|백목련 마;자목련 마 b=cup-v-0;자주목련 마 b=cup-v-0;일본목련 마 b=cup-w-1;함박꽃나무 숲 b=cup-w-1;태산목 마 a=e b=cup-w-1;백합나무 마 l=maple b=cup-g-1
S cherry five-p-0 r ber-k-1|왕벚나무 마;산벚나무 숲;올벚나무 숲;잔털벚나무 숲;겹벚나무 마;섬벚나무 바 b=five-w-0;양벚나무 밭 b=five-w-0 u=ber-r-1;귀룽나무 물 b=rac-w-0;살구나무 마 u=big-o-1;개살구나무 볕 u=big-o-1;자두나무 밭 b=five-w-0 u=big-r-2;복사나무 밭 l=lance u=big-p-2;만첩백도 마 l=lance b=five-w-0 u=-;만첩홍도 마 l=lance b=five-r-0 u=-
B cherry five-p-0 o ber-r-1|앵도나무 마;이스라지 볕;산옥매 마;옥매 마 b=five-w-0 u=-;홍매 마 u=-;풀또기 마 u=-
T cherry five-w-0 r ber-r|사과나무 밭 u=big-r;배나무 밭 u=big-y;돌배나무 볕 u=big-y;콩배나무 볕 f=B u=ber-k;모과나무 마 b=five-p-0 u=big-y k=patch;아그배나무 숲;야광나무 숲;팥배나무 숲 b=flat-w-1;윤노리나무 숲 b=flat-w-1;산사나무 볕 l=maple b=flat-w-1;마가목 고 l=pinn b=flat-w-1;채진목 남 u=ber-k;비파나무 마 l=lance a=e b=flat-w-5 u=big-o-1;홍가시나무 마 a=e b=flat-w-1
B obo flat-w-1 e ber-k|다정큼나무 바;피라칸다 마 u=ber-o;홍자단 마 f=D a=r b=five-p-1 u=ber-r;섬개야광나무 바 a=r u=ber-k
B ovate flat-w-0 o -|조팝나무 볕;공조팝나무 마;산조팝나무 능;당조팝나무 능;참조팝나무 숲 b=flat-p-1;꼬리조팝나무 물 l=lance b=cone-p-2;국수나무 볕 l=maple b=flat-w-1;쉬땅나무 물 l=pinn b=cone-w-2;가침박달 능 b=five-w-0;병아리꽃나무 볕 b=five-w-0 u=ber-k;황매화 마 b=five-y-0;죽단화 마 b=five-y-0;명자나무 마 b=five-r-0 u=big-y;물싸리 고 l=pinn b=five-y-1
B pinn five-w-1 o ber-r|찔레꽃 볕;돌가시나무 바 f=D;해당화 바 b=five-p-1;생열귀나무 숲 b=five-p-1;목향장미 마 f=N b=five-y-0 u=-
B tri five-w-0 r ber-r-1|산딸기 볕 l=maple;복분자딸기 볕 l=pinn b=five-p-1 u=ber-k-2;멍석딸기 볕 f=D b=five-p-1;줄딸기 볕 f=N l=pinn b=five-p-0;곰딸기 숲 b=five-p-1 u=ber-r-2;수리딸기 남 l=ovate;장딸기 남 f=D l=pinn;겨울딸기 남 f=D l=heart a=e b=five-w-2 u=ber-r-5;섬나무딸기 바 l=maple
T pinn rac-w-1 y pod-n|아까시나무 볕 k=ginkgo;꽃아까시나무 마 f=B b=rac-p-1 u=-;회화나무 마 b=cone-y-2 u=pod-g;다릅나무 숲 b=cone-w-2;주엽나무 물 b=rac-y-1;자귀나무 볕 b=puff-p-2;박태기나무 마 f=B l=heart b=knot-p-0;실거리나무 남 f=N b=cone-y-1
B tri rac-p-2 y -|싸리 능;참싸리 볕;조록싸리 숲 b=rac-p-1;검나무싸리 숲 b=rac-v-1;비수리 볕 b=knot-w-2;땅비싸리 볕 l=pinn b=rac-p-1;낭아초 볕 l=pinn;족제비싸리 볕 l=pinn b=cone-v-1;골담초 마 l=pinn b=five-y-0;개느삼 볕 l=pinn b=five-y-0;칡 볕 f=N b=cone-v-2 u=pod-n;등 마 f=N l=pinn b=rac-v-0 u=pod-g
T pinn cone-g-1 r ber-k|산초나무 볕 f=B b=flat-g-2;초피나무 숲 f=B b=flat-g-0 a=y;머귀나무 바 b=flat-w-2 a=y;쉬나무 마 b=flat-w-2 u=ber-r a=y;황벽나무 숲 a=y;소태나무 숲 a=y b=flat-g-1;가죽나무 볕 a=y u=key-n;멀구슬나무 남 b=flat-v-1 a=y u=ber-y;참죽나무 마 b=cone-w-1 a=y u=-;옻나무 밭 u=ber-y;개옻나무 볕 u=ber-y;산검양옻나무 볕 u=ber-y;검양옻나무 남 u=ber-y;붉나무 볕 b=cone-w-2 u=ber-r;안개나무 마 f=B l=ovate b=puff-p-1 u=-
B obo five-w-0 y big-y|탱자나무 마 l=tri;귤 밭 f=T a=e b=five-w-1 u=big-o;유자나무 밭 f=T a=e b=five-w-1;상산 남 b=knot-g-0 u=-
T heart cone-y-1 y -|예덕나무 바;사람주나무 숲 l=obo b=cat-y-1 a=r;광대싸리 볕 f=B l=obo b=knot-g-1;조구나무 마 b=cat-y-1 a=r;굴거리나무 남 l=lance b=- a=e u=ber-k
B obo knot-g-0 e ber-r|감탕나무 남 f=T;먼나무 남 f=T b=knot-v-1;꽝꽝나무 남 b=knot-w-1 u=ber-k;호랑가시나무 바 b=umb-w-0;대팻집나무 숲 f=T l=ovate a=y;낙상홍 마 l=ovate a=y b=knot-p-1
B ovate knot-g-0 r ber-r|화살나무 볕;참빗살나무 숲 f=T;회나무 숲;참회나무 숲;나래회나무 고;사철나무 바 a=e b=knot-g-1;줄사철나무 남 f=N a=e b=knot-g-1;노박덩굴 볕 f=N a=y u=ber-o;푼지나무 숲 f=N a=y u=ber-o;미역줄나무 고 f=N a=y b=cone-w-1 u=key-g
B pinn cone-w-0 y pod-g|말오줌때 남 f=T b=cone-y-1 u=ber-r;고추나무 숲 l=tri
T maple cat-r-0 r key-n|당단풍나무 숲;고로쇠나무 숲 a=y;우산고로쇠 바 a=y;신나무 물 b=flat-g-1;복자기 숲 l=tri k=birch;복장나무 고 l=tri;시닥나무 고 b=rac-y-1;산겨릅나무 고 a=y b=rac-y-1;중국단풍 마;은단풍 마 a=y;설탕단풍 마 a=o;꽃단풍 마;네군도단풍 마 l=pinn a=y;홍단풍 마 c=red;세열단풍 마 f=B;섬단풍나무 바
T pinn cone-w-1 y bur-n|칠엽수 마 l=palm;가시칠엽수 마 l=palm;모감주나무 바 b=cone-y-2 u=pod-n;무환자나무 남 b=cone-y-1 u=ber-n;나도밤나무 숲 l=obo u=ber-r
B ovate knot-g-0 y ber-k|헛개나무 숲 f=T b=flat-g-1 u=ber-n;갈매나무 볕;대추나무 마 f=T b=knot-y-1 u=ber-r;묏대추나무 볕 b=knot-y-1 u=ber-r;망개나무 숲 f=T b=knot-g-1 u=ber-r;청사조 볕 f=N b=cone-w-2
N maple - r ber-k|담쟁이덩굴 마;미국담쟁이덩굴 마 l=palm;포도 밭 a=y;머루 숲;왕머루 볕;개머루 볕 a=y u=ber-b
T heart flat-y-1 y ber-g|피나무 숲;찰피나무 숲;보리자나무 마;벽오동 마 l=maple b=cone-g-1 k=green
B ovate five-p-2 y -|무궁화 마;부용 마 l=maple;황근 바 l=heart b=five-y-2 a=o;장구밥나무 바 b=five-w-2 u=ber-r
B obo five-v-0 y -|팥꽃나무 바;삼지닥나무 마 l=lance b=knot-y-0;서향 마 a=e b=knot-p-0;백서향 남 a=e b=knot-w-0
B obo bell-w-0 y ber-r|보리수나무 볕;뜰보리수 마 u=ber-r-1;보리밥나무 바 f=N a=e b=bell-w-3 u=ber-r-0;보리장나무 남 f=N a=e b=bell-w-3 u=ber-r-0
T obo cone-p-2 r -|배롱나무 마 f=S k=patch;위성류 물 l=scale b=cone-p-1 a=y;석류나무 마 f=B b=five-r-1 a=y u=big-r;이나무 남 l=heart b=cone-y-0 a=y u=ber-r
T ovate flat-w-1 r ber-k|층층나무 숲;곰의말채나무 숲;말채나무 숲 k=ginkgo;산딸나무 숲 b=star-w-1 u=ber-r k=patch;서양산딸나무 마 b=star-p-0 u=ber-r;산수유 마 b=umb-y-0 u=ber-r;흰말채나무 마 f=B b=flat-w-0 u=ber-w c=redtwig;노랑말채나무 마 f=B b=flat-w-0 u=ber-w;박쥐나무 숲 f=B l=maple b=bell-w-1 a=y u=ber-b
B ovate knot-v-0 e ber-r-5|식나무 남
T maple flat-g-2 y ber-k|두릅나무 볕 f=B l=pinn b=cone-w-2 a=o;음나무 숲;오갈피나무 숲 f=B l=palm b=umb-v-2;가시오갈피 고 f=B l=palm b=umb-v-2;송악 남 f=N a=e b=umb-g-3 u=ber-k-0;황칠나무 남 a=e b=umb-g-1;팔손이 바 f=B l=palm a=e b=umb-w-5 u=ber-k-0
B obo five-p-0 r -|털진달래 고;산철쭉 물;철쭉 숲;영산홍 마 b=five-r-0;왕철쭉 마;참꽃나무 남 b=five-r-0;꼬리진달래 능 a=e b=knot-w-1;만병초 고 a=e b=cup-w-1;정금나무 남 b=bell-r-1 u=ber-k;산앵도나무 숲 b=bell-p-0 u=ber-r;모새나무 남 a=e b=bell-w-1 u=ber-k;들쭉나무 고 f=D b=bell-w-1 u=ber-b-2;월귤 고 f=D a=e b=bell-w-1 u=ber-r;백산차 고 f=D a=e l=lance b=flat-w-1;시로미 고 f=D l=scale a=e b=- u=ber-k-2
T obo bell-y-1 o big-o|감나무 마 k=plum;고욤나무 볕 u=ber-y a=y
T ovate bell-w-1 y ber-g|때죽나무 숲;쪽동백나무 숲 l=heart b=rac-w-1;노린재나무 숲 f=B b=flat-w-1 u=ber-b;검노린재나무 볕 f=B b=flat-w-1 u=ber-k
D obo bell-w-1 e ber-r|자금우 남;백량금 남 l=lance
T pinn cone-w-0 y key-n|물푸레나무 물 k=birch2;쇠물푸레나무 능;들메나무 숲 b=cone-g-0;물들메나무 숲 b=cone-g-0;이팝나무 마 l=obo b=cone-w-1 u=ber-k
B obo cone-w-1 y ber-k|쥐똥나무 볕;왕쥐똥나무 바;섬쥐똥나무 바;상동잎쥐똥나무 남;광나무 남 a=e;당광나무 마 f=T a=e
B lance five-y-0 y -|개나리 마;산개나리 능;만리화 능 l=ovate;영춘화 마 l=tri;미선나무 볕 l=ovate b=five-w-0 u=key-n
B heart cone-v-0 y -|라일락 마;수수꽃다리 마;털개회나무 숲 b=cone-v-1;개회나무 숲 f=T b=cone-w-1
B obo knot-w-3 e -|금목서 마 b=knot-o-3;구골나무 마 b=knot-w-4;구골나무목서 마
B lance five-p-2 e -|협죽도 마;마삭줄 남 f=N l=obo b=five-w-1
B obo five-w-1 e -|겹치자나무 마;백정화 마 f=D;구슬꽃나무 남 a=y l=lance b=ball-p-2;호자나무 남 f=D b=five-w-1 u=ber-r-5
B ovate knot-p-2 y ber-v|작살나무 숲;좀작살나무 마;흰좀작살나무 마 b=knot-w-2 u=ber-w;새비나무 남;누리장나무 볕 l=heart b=flat-w-2 u=ber-b;순비기나무 바 f=D l=obo b=cone-v-2 u=ber-n;좀목형 볕 l=palm b=cone-v-2 u=-;층꽃나무 남 f=D b=knot-v-2 u=-;좀깨잎나무 볕 b=cat-r-2 u=-
T heart cone-v-0 y pod-n|오동나무 마;참오동나무 마;개오동 마 b=cone-y-1;꽃개오동 마 b=cone-w-1;능소화 마 f=N l=pinn b=trum-o-2 u=-;구기자나무 마 f=B l=lance b=five-v-2 u=ber-r
B ovate bell-w-0 y ber-r-1|병꽃나무 볕 b=trum-y-0 u=-;붉은병꽃나무 숲 b=trum-r-0 u=-;일본병꽃나무 마 b=trum-p-1 u=-;인동덩굴 볕 f=N b=trum-w-1 u=ber-k;괴불나무 물 b=knot-w-1 u=ber-r;올괴불나무 숲 b=bell-p-0;길마가지나무 볕;각시괴불나무 고 u=ber-r-2;청괴불나무 고 b=bell-y-0;구슬댕댕이 숲 b=bell-y-1 u=ber-r;댕댕이나무 고 b=bell-y-1 u=ber-b-2;댕강나무 능 b=trum-p-0 u=-;꽃댕강나무 마 b=trum-w-2 u=-
B ovate flat-w-0 r ber-r|덜꿩나무 볕;가막살나무 볕;산가막살나무 고;백당나무 숲 l=maple b=flat-w-1;불두화 마 l=maple b=ball-w-0 u=-;배암나무 고 l=maple;분꽃나무 볕 b=ball-p-0 u=ber-k;분단나무 고 l=heart u=ber-k;아왜나무 남 f=T l=obo a=e b=cone-w-1;딱총나무 숲 l=pinn b=cone-g-0 u=ber-r-1;말오줌나무 바 l=pinn b=cone-g-0 u=ber-r-1;덧나무 남 l=pinn b=cone-g-0 u=ber-r-1
B ovate flat-w-1 y -|수국 마 b=ball-b-1;나무수국 마 b=cone-w-2;등수국 남 f=N;바위수국 남 f=N l=heart;고광나무 숲 b=five-w-1;말발도리 숲;매화말발도리 능 b=five-w-0;물참대 물;빈도리 마 b=bell-w-1;까마귀밥나무 볕 l=maple b=knot-y-0 u=ber-r;까치밥나무 고 l=maple b=rac-g-0 u=ber-r;꼬리까치밥나무 고 l=maple b=rac-g-0 u=ber-r
B heart rac-y-0 y -|히어리 숲;풍년화 마 l=obo b=knot-y-0;조록나무 남 f=T l=obo a=e b=knot-r-0
T maple - y bur-n|미국풍나무 마 a=r;대만풍나무 마 a=r;버즘나무 마 k=patch;양버즘나무 마 k=patch;단풍버즘나무 마 k=patch;두충 마 l=ovate u=key-n;계수나무 마 l=heart u=-
B obo flat-w-0 e ber-r|돈나무 바;매자나무 볕 a=r b=rac-y-0;매발톱나무 고 a=o b=rac-y-0;일본매자나무 마 a=r b=knot-y-0;남천 마 l=pinn b=cone-w-1;뿔남천 마 l=pinn b=cone-y-0 u=ber-b-1
N obo five-w-0 y ber-r|으름덩굴 볕 l=palm b=rac-v-0 u=big-v;멀꿀 남 l=palm a=e b=bell-w-0 u=big-v;오미자 숲;남오미자 남 a=e b=five-w-2;댕댕이덩굴 볕 l=heart b=knot-g-1 u=ber-b;새모래덩굴 볕 l=maple b=knot-g-1 u=ber-k;등칡 숲 l=heart b=bell-g-0 u=-;청미래덩굴 볕 l=heart b=umb-g-0;청가시덩굴 볕 l=heart b=umb-g-1 u=ber-k
N pinn star-w-2 y -|사위질빵 볕 l=tri;으아리 볕 b=star-w-1;참으아리 볕;큰꽃으아리 숲 l=tri b=star-w-0;할미밀망 숲 b=star-w-1;개버무리 숲 l=tri b=bell-y-2;세잎종덩굴 고 l=tri b=bell-v-1;병조희풀 숲 f=B l=tri b=bell-b-2
N ovate five-w-1 y ber-g|다래 숲;개다래 숲 u=ber-o;쥐다래 고;양다래 밭 l=heart u=big-n;섬다래 남 u=ber-n
T obo five-r-6 e big-r|동백나무 남;애기동백 마 b=five-p-5 u=-;차나무 밭 f=B b=five-w-4 u=-;노각나무 숲 l=ovate a=o b=five-w-2 u=- k=patch;사스레피나무 남 f=B b=knot-w-0 u=ber-k;우묵사스레피 바 f=B b=knot-w-5 u=ber-k;비쭈기나무 남 b=knot-w-1 u=ber-k;후피향나무 남 b=bell-w-2 u=ber-r;담팔수 남 l=lance b=rac-w-2 u=ber-b;붓순나무 남 b=star-w-0 u=-;소귀나무 남 b=cat-r-0 u=ber-r-1
B tri five-r-0 y -|모란 마;자주받침꽃 마 l=ovate b=five-r-1;회양목 능 l=obo a=e b=knot-y-0;죽절초 남 l=ovate a=e b=- u=ber-r-5;겨우살이 숲 f=D l=obo a=e b=- u=ber-y-5;백리향 고 f=D l=obo b=knot-p-1;섬백리향 바 f=D l=obo b=knot-p-1
C needle - e con-n|잣나무 숲;섬잣나무 바 f=P;눈잣나무 고 f=D;곰솔 바 f=P c=dark;리기다소나무 능 f=P;백송 마 f=P k=patch;반송 마 f=P;금강소나무 숲 f=P;처진소나무 마 f=P;스트로브잣나무 마;전나무 숲 c=dark;구상나무 고 c=blue;분비나무 고 c=blue;가문비나무 고 c=dark;독일가문비 마 c=dark;종비나무 마 c=blue;솔송나무 바;개잎갈나무 마 c=blue;일본잎갈나무 숲 a=y;잎갈나무 고 a=y;삼나무 남;편백 남 l=scale;화백 마 l=scale;금송 마;메타세쿼이아 마 a=o;낙우송 물 a=o;주목 고 u=ber-r c=dark;비자나무 남 u=ber-g;개비자나무 숲 f=B u=ber-r;향나무 마 f=L l=scale u=ber-k;가이즈카향나무 마 f=L l=scale u=ber-k;둥근향나무 마 f=B l=scale u=-;눈향나무 고 f=D l=scale u=-;섬향나무 바 f=D l=scale u=-;노간주나무 능 f=L u=ber-k;측백나무 능 f=L l=scale;서양측백 마 f=L l=scale;눈측백 고 f=D l=scale
M lance - e -|왕대 마;솜대 마 c=blue;오죽 마 c=black;이대 바 h=2.6;조릿대 숲 h=1.2;제주조릿대 고 h=.9
`;
const FORM={T:['키가 큰 나무예요',8],V:['가지가 부챗살처럼 퍼지는 큰 나무예요',8],S:['가지를 넓게 펼치는 나무예요',6],G:['줄기가 곧게 올라가는 나무예요',8],Q:['빗자루처럼 좁고 높게 자라는 나무예요',9],W:['가지가 아래로 늘어지는 나무예요',7],C:['고깔처럼 뾰족하게 자라는 바늘잎나무 무리예요',9],L:['촛불처럼 모여 자라는 바늘잎나무 무리예요',6],P:['바늘잎이 모여 나는 소나무 무리예요',8],B:['키가 작고 밑에서 줄기가 여럿 나오는 나무예요',2],D:['땅 가까이 낮게 자라는 작은 나무예요',1],N:['다른 것을 감거나 붙잡고 오르는 덩굴나무예요',3],M:['땅속줄기로 서로 이어져 자라는 대나무예요',5]};
const COL={w:['흰','#fffaf0'],y:['노란','#f1cf4a'],p:['분홍','#eda3bf'],r:['붉은','#cf3f38'],v:['보랏빛','#9a76bd'],g:['풀빛','#bccf79'],b:['푸른','#5a78bd'],o:['주황빛','#e8883a'],k:['검은','#2f2734'],n:['갈색','#8f6238']};
const WHEN=['봄','초여름','여름','초가을','가을','초겨울','겨울'];
const FALL={y:['노랗게','#e9bd38'],r:['붉게','#c8402b'],o:['주황빛으로','#dd8233'],n:['갈색으로','#a8743c']};
/* 잘 알려진 이야기만 따로 적는다 */
const TALE={느티나무:'마을 어귀 정자나무로 오래 사랑받았어요. 느티나무 그늘에서 쉬어 본 적 있나요?',생강나무:'가지나 잎을 비비면 생강 냄새가 나요. 산수유와 닮았지만 꽃자루가 아주 짧아요.',산수유:'이른 봄 노란 꽃이 우산살처럼 모여 피어요. 생강나무와 견주어 보세요.',화살나무:'가지에 화살 깃처럼 얇은 날개가 달려 있어요. 손으로 살살 만져 보세요.',버드나무:'물가에서 잘 자라고 뿌리가 흙을 붙잡아 물길 둑을 지켜 줘요.',왕버들:'버드나무 가운데 크고 굵게 자라요. 오래된 나무에는 빈 구멍이 생겨 새와 동물의 집이 돼요.',갯버들:'이른 봄 보송보송한 꽃이 나와요. 버들강아지라고 불러요.',굴참나무:'껍질이 두꺼운 코르크로 되어 있어 눌러 보면 폭신해요.',상수리나무:'도토리가 두 해에 걸쳐 익어요. 다람쥐와 어치가 좋아해요.',층층나무:'가지가 층층이 옆으로 퍼져서 이런 이름이 붙었어요. 멀리서 층을 세어 보세요.',자귀나무:'밤이 되면 마주 보는 작은 잎들이 서로 포개져요.',붉나무:'잎줄기에 날개가 달려 있고 가을에 아주 붉게 물들어요.',누리장나무:'잎을 비비면 누린내가 나요. 붉은 받침 위에 푸른 열매가 별처럼 앉아요.',작살나무:'보라 구슬 같은 열매가 달려요. 가지가 작살처럼 갈라져요.',담쟁이덩굴:'덩굴손 끝의 빨판으로 벽에 붙어요. 개구리 발가락을 닮았어요.',동백나무:'겨울에 피는 꽃이라 동박새가 꿀을 먹으며 꽃가루를 옮겨 줘요. 꽃은 통째로 떨어져요.',메타세쿼이아:'바늘잎나무 무리이지만 가을에 물들고 잎이 져요. 화석으로 먼저 알려진 나무예요.',낙우송:'물가에서 자라면 땅 위로 무릎 같은 뿌리가 올라와요.',구상나무:'우리나라에서만 저절로 자라는 나무예요. 더워지는 날씨 때문에 높은 산에서 줄어들고 있어요.',미선나무:'우리나라에서만 저절로 자라는 나무예요. 열매가 둥근 부채를 닮았어요.',히어리:'우리나라 특산 나무로, 이른 봄 노란 꽃이 이삭처럼 늘어져요.',때죽나무:'하얀 종 같은 꽃이 모두 아래를 보고 피어요. 나무 아래에서 올려다보세요.',이팝나무:'하얀 꽃이 나무를 덮으면 쌀밥을 담은 그릇 같아요.',물푸레나무:'가지를 물에 담그면 물이 푸르스름해진다고 이런 이름이 붙었어요.',모과나무:'껍질이 조각조각 벗겨져 얼룩무늬가 생겨요. 노란 열매는 향기가 좋아요.',배롱나무:'한여름에 석 달 가까이 꽃을 볼 수 있어요. 줄기가 매끈해요.',회화나무:'한여름에 꽃이 피고, 열매는 염주를 꿴 것처럼 잘록잘록해요.',칡:'다른 나무를 감고 올라가요. 콩과 식물이라 잎이 세 장씩 나요.',겨우살이:'다른 나무의 가지에 붙어 살아요. 잎이 진 겨울에 까치집처럼 잘 보여요.',해당화:'바닷가 모래땅에서 자라고, 분홍 꽃이 지면 붉은 열매가 익어요.',순비기나무:'모래 위를 기어가며 뿌리를 내려 모래가 날아가지 않게 붙잡아요.',팽나무:'남쪽 마을의 정자나무로 많아요. 콩알만 한 주황 열매를 새가 좋아해요.',찔레꽃:'하얀 꽃에 벌이 많이 모여요. 붉은 열매는 겨울새의 먹이가 돼요.',아까시나무:'꽃에 꿀이 많아 벌이 좋아해요. 겨울눈은 껍질 속에 숨어 있어요.',개나리:'봄에 잎보다 노란 꽃이 먼저 피어요. 가지를 땅에 꽂아도 잘 자라요.',전나무:'솔방울이 하늘을 보고 서요. 가지에서 조각조각 떨어져 나가요.',독일가문비:'길쭉한 솔방울이 아래로 매달려요. 크리스마스트리로도 써요.',주목:'붉은 컵 같은 열매가 달려요. 씨앗에는 독이 있으니 먹지 않아요.',옻나무:'만지면 피부가 가렵고 부을 수 있어요. 눈으로만 봐요.',개옻나무:'만지면 피부가 가렵고 부을 수 있어요. 눈으로만 봐요.',산검양옻나무:'만지면 피부가 가렵고 부을 수 있어요. 눈으로만 봐요.',검양옻나무:'만지면 피부가 가렵고 부을 수 있어요. 눈으로만 봐요.',덩굴옻나무:'만지면 피부가 가렵고 부을 수 있어요. 잎이 세 장씩 나는 덩굴은 조심해요.',협죽도:'예쁘지만 온몸에 독이 있어요. 꺾거나 입에 대지 않아요.'};
/* 처음부터 있던 열한 종 */
const OLD={cherry:['벚나무','숲'],plum:['매실나무','밭'],magnolia:['목련','남'],maple:['단풍나무','숲'],ginkgo:['은행나무','마'],pine:['소나무','능'],birch:['자작나무','고'],oak:['신갈나무','숲'],hydrangea:['산수국','물'],azalea:['진달래','볕'],gardenia:['치자나무','남']};
const key=n=>{let h=2166136261;for(const c of n)h=Math.imul(h^c.charCodeAt(0),16777619)>>>0;return'k_'+h.toString(36)};
const part=s=>s&&s!=='-'?s.split('-'):null;
const ALL=Object.entries(OLD).map(([id,[n,p]])=>({id,n,p,old:1}));
RAW.trim().split('\n').forEach(l=>{const[h,b]=l.split('|'),[f,lf,bl,a,u]=h.split(' ');b.split(';').forEach(q=>{const[n,p,...o]=q.trim().split(' '),x={f,l:lf,b:bl,a,u};o.forEach(t=>{const i=t.indexOf('=');x[t.slice(0,i)]=t.slice(i+1)});ALL.push({id:key(n),n,p,...x,b:part(x.b),u:part(x.u),ever:x.a==='e'})})});
const by={},name={};ALL.forEach(t=>{by[t.id]=t;name[t.n]=t});
const has=n=>{const c=n.charCodeAt(n.length-1)-0xac00;return c%28>0},ro=n=>n;
function words(t){const f=FORM[t.f],B=t.b&&t.b[0]!=='cat'&&t.b[0]!=='paw'?`${WHEN[t.b[2]]}에 ${COL[t.b[1]][0]} 꽃이 피어요`:t.b?`${WHEN[t.b[2]]}에 꼬리처럼 생긴 꽃이삭이 나와요`:'',K={ber:'열매가 익어요',big:'열매가 익어요',nut:'단단한 열매가 여물어요',bur:'열매가 여물어요',pod:'꼬투리가 달려요',key:'날개 달린 열매가 달려요',con:'방울열매가 달려요'},U=t.u?(t.u[0]==='con'?'방울열매가 달려요':`${t.u[2]===undefined?'가을':WHEN[t.u[2]]}에 ${COL[t.u[1]][0]} ${K[t.u[0]]}`):'';
  const W=t.ever?'겨울에도 잎이 푸르러요.':`가을에 ${FALL[t.a][0]} 물들고 겨울에는 잎이 져요.`,P=`${PLACE[t.p][1]}에서 만나요.`;
  return[(TALE[t.n]||f[0]+'.')+' '+P,`${P} ${[B,U].filter(Boolean).map(x=>x+'.').join(' ')} ${W}`.replace(/  +/g,' '),`${TALE[t.n]||f[0]+'.'} ${P} ${[B,U].filter(Boolean).map(x=>x+'.').join(' ')} ${W} 잎차례와 껍질, 겨울눈을 함께 기록하면 닮은 나무와 가려낼 수 있어요.`.replace(/  +/g,' ')]}
/* 나무마다 조금씩 다른 생김새 (이름에서 나온 번호로 늘 같은 모양) */
const GREEN=['#a9cf69','#6fa851','#4d8743'],EG=['#2f6a35','#3a7440','#2b5f3a','#46793b'];
const TREES=Plants.TREES,add=(o,k,v)=>Object.defineProperty(o,k,{value:v,enumerable:false});
function spec(t){const z=parseInt(t.id.slice(2),36)%997,q=(z%13)/13,j=(z%7)/7,F={
  T:{form:'open',trunk:1.25+q*.4,rad:.25,n:6,spread:1.05+j*.25,up:.24,crook:.2+q*.12,l:[1.6,1.1,.75],twig:.015},
  V:{form:'open',trunk:1.05+q*.2,rad:.28,n:7,spread:1.05+j*.2,up:.45,crook:.16,l:[1.85,1.15,.7],twig:.012},
  S:{form:'open',trunk:1.4+q*.3,rad:.26,n:6,spread:1.2+j*.2,up:.1,crook:.16+q*.1,l:[1.75,1.05,.72],twig:.013},
  G:{form:'tall',trunk:4.6+q*.5,rad:.18,n:16,spread:.75+j*.2,up:.55,crook:.05,len:1.45,twig:.012},
  Q:{form:'tall',trunk:5.6,rad:.2,n:22,spread:.3,up:1,crook:.03,len:1.2,twig:.012},
  W:{form:'weep',trunk:2.3,rad:.27,n:9,spread:1.1,up:.5,crook:.14,l:[1.35],len:2.3+q*.4,twig:.01},
  C:{form:'cone',trunk:5.2+q*.7,rad:.19,n:34,len:1.65+j*.3,crook:.02,twig:.014},
  L:{form:'cone',trunk:4+q*.6,rad:.16,n:34,len:.78+j*.15,crook:.03,twig:.012,lift:.9},
  P:{form:'tall',pine:1,trunk:t.n==='반송'?1.7:3.6+q*.9,rad:.25,n:12+(z%3),spread:1.1+j*.25,up:.08,crook:t.n==='리기다소나무'||t.n==='테에다소나무'?.12:.36,len:1.75+q*.3,twig:.022},
  B:{form:'open',trunk:.28,rad:.07,n:9,spread:.8+j*.3,up:.55+q*.2,crook:.2,l:[.7+q*.2,.48,.34],twig:.009},
  D:{form:'open',trunk:.12,rad:.04,n:9,spread:1.5,up:.22,crook:.24,l:[.5+q*.12,.32,.24],twig:.007},
  N:{form:'vine',trunk:3.4+q*.5,rad:.09,n:5,crook:.2,twig:.01},M:{form:'open',trunk:1,rad:.1,n:3,spread:1,up:.3,crook:.1,l:[1,.6,.4],twig:.01}}[t.f];
  const con=/[CLP]/.test(t.f)||t.l==='needle'||t.l==='scale',g=EG[z%4],fall=FALL[t.a]?FALL[t.a][1]:g,red=t.c==='red';
  const lc=t.ever?Array(6).fill(g):red?['#b0453c','#9c3a35','#8c3834','#a83a2e','#c8321f','#8f4a35']:[...GREEN,t.a==='r'?'#c08a36':'#b5a43f',fall,'#97714a'];
  const small={회양목:.16,꽝꽝나무:.17,홍자단:.15,백정화:.15,백리향:.13,섬백리향:.13,시로미:.2,월귤:.16}[t.n],ls=small||{pinn:.62,palm:.6,maple:.48,heart:.5,tri:.42,lance:.46,scale:.42,needle:.42}[t.l]||.48;
  return{...F,seed:z+5,leaf:t.l,ls:ls*(t.f==='B'||t.f==='D'?small?1:.72:t.f==='N'?.8:1),lc,nc:{dark:'#35603b',blue:'#5b8478'}[t.c]||'#4b7742',ns:t.l==='scale'?'scale':'needle',v:1,b:t.b,u:t.u,bc:t.b&&COL[t.b[1]][1],uc:t.u&&COL[t.u[1]][1],fruit:[-1],
    is:t.b&&!/cat|paw|knot/.test(t.b[0])&&+t.b[2]<3?+t.b[2]:t.ever?(t.u?3:2):t.a==='n'||/^(lance|heart)$/.test(t.l)&&!t.u?2:t.a==='r'||t.a==='o'?4:t.u&&/ber|big/.test(t.u[0])?3:t.b&&t.b[0]==='paw'?2:4,ever:con&&t.ever?1:0,green:!con&&t.ever?1:0,low:/[BD]/.test(t.f)?1:0,bk:t.k||(con?t.f==='P'?'pine':'ginkgo':/[BDN]/.test(t.f)?'azalea':['oak','ginkgo','plum','maple'][z%4]),wb:/[P]/.test(t.f)?'pine':t.a==='r'&&t.l==='maple'?'maple':t.b&&t.b[0]==='cup'?'magnolia':t.f==='B'?'azalea':'oak',bam:t.f==='M'?{h:+t.h||4.3,c:t.c}:0}}
function join(BARK,GROVE,ONE,SHRUB){ALL.forEach(t=>{if(t.old)return;add(TREES,t.id,spec(t));const w=words(t);if(!/[BDNM]/.test(t.f))add(BARK,t.id,{n:t.n,t:w});add(ONE,t.id,{one:t.n,t:w});add(GROVE,t.id,{n:t.n+' 무리',one:t.n,t:w})})}
/* 겨울눈을 볼 나무(주신 목록)와 눈의 짜임. 짜임은 이용순(2025) 공주대 박사학위논문 부록 1에서 확인한 값, -는 거기에 없는 나무 */
const BUDS={};`IS 가막살나무 가시칠엽수 각시괴불나무 개나리 개오동 괴불나무 노각나무 다릅나무 단풍나무 당단풍나무 덜꿩나무 두충 말오줌나무 매화말발도리 무환자나무 물참대 물푸레나무 벚나무 벽오동 복자기 산딸나무 산수유 섬개야광나무 섬쥐똥나무 왕벚나무 이태리포푸라 진달래 칠엽수 풍년화 히어리 가시오갈피 비목나무 쇠물푸레나무 은행나무;- 감태나무 광나무 구골나무목서 구상나무 구슬댕댕이 금목서 낙우송 녹나무 다정큼나무 독일가문비 돈나무 동백나무 두메오리나무 루브라참나무 매자나무 멀꿀 배암나무 백산차 불두화 붓순나무 사철나무 생강나무 섬벚나무 스트로브잣나무 양벚나무 오미자 육계나무 육박나무 전나무 졸가시나무 종가시나무 죽단화 참식나무 청사조 호랑가시나무 홍단풍 회양목 후박나무;SN 목련 백목련 일본목련 자목련 함박꽃나무 황근;PS 감나무 능수버들 대추나무 박태기나무 용버들 좀작살나무 층꽃나무 키버들 호랑버들 회화나무;LS 개암나무 검나무싸리 노박덩굴 말오줌때 산사나무 상동잎쥐똥나무 왕쥐똥나무 이팝나무 쥐똥나무 참싸리 채진목 황매화;IN 개옻나무 누리장나무 물들메나무 섬다래;LS/IS 귀룽나무 까치박달 마가목 매실나무 밤나무 복사나무 비술나무 서어나무 신갈나무 이스라지 졸참나무 팥배나무;CN 나도밤나무 실거리나무;LS/CN 덤불오리나무 자작나무`.split(';').forEach(l=>{const[k,...L]=l.split(' ');L.forEach(n=>BUDS[n]=k)});
const low=o=>ALL.forEach(t=>/[BD]/.test(t.f||'')&&add(o,t.id,1));
/* ---------- 찾는 창 ---------- */
const CHO='ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ',cho=s=>[...s].map(c=>{const k=c.charCodeAt(0)-0xac00;return k>=0&&k<11172?CHO[k/588|0]:c}).join('');
const find=q=>{q=q.replace(/\s/g,'');if(!q)return[];const c=/^[ㄱ-ㅎ]+$/.test(q);return ALL.filter(t=>(c?cho(t.n):t.n).includes(q)).sort((a,b)=>((c?cho(a.n):a.n).indexOf(q)-(c?cho(b.n):b.n).indexOf(q))||a.n.length-b.n.length||a.n.localeCompare(b.n,'ko'))};
const last={p:''};
const bar=()=>`<div class="tbk"><label class="tbs"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10.5 4a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13zM15.5 15.5 21 21" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg><input type="search" data-tq placeholder="나무 이름 (ㅅㄴㅁ처럼 첫소리도 돼요)" aria-label="나무 이름 찾기" autocomplete="off"></label><div class="tbc" role="group" aria-label="어디서 만났나요">${[['','자주 만나는'],...Object.entries(PLACE).map(([k,v])=>[k,v[0]])].map(([k,n])=>`<button data-tp="${k}" aria-pressed="${k===last.p}">${n}</button>`).join('')}</div></div>`;
/* 보이는 칸부터 그림을 굽는다 */
function lazy(root){const io=new IntersectionObserver(L=>L.forEach(e=>{if(!e.isIntersecting)return;io.unobserve(e.target);const i=e.target.querySelector('i'),u=info('tr:'+e.target.dataset.lz).thumb;i.style.backgroundImage=`url('${u}')`}),{root:document.getElementById('sheet'),rootMargin:'120px'});root.querySelectorAll('button[data-lz]').forEach(b=>io.observe(b));return io}
/* first: 처음 보이는 묶음, on: 고른 것들, id: 누르면 넘길 번호 */
function wire(sheet,first,on,raw){const gid=t=>raw&&BARK[t.id]&&t.old?t.id:'tr:'+t.id;const box=sheet.querySelector('#tbl'),inp=sheet.querySelector('[data-tq]');let io;
  const cell=t=>`<button data-g="${gid(t)}" data-lz="${t.id}" aria-pressed="${!!(on&&on.has(gid(t)))}"><i></i>${t.n}</button>`;
  const show=()=>{if(io)io.disconnect();const q=inp.value.trim();sheet.querySelectorAll('[data-tp]').forEach(x=>x.setAttribute('aria-pressed',!q&&x.dataset.tp===last.p));if(!q&&!last.p){box.innerHTML=first();box.querySelectorAll('[data-g]').forEach(b=>b.setAttribute('aria-pressed',!!(on&&on.has(b.dataset.g))));return}
    const L=q?find(q):ALL.filter(t=>t.p===last.p).sort((a,b)=>a.n.localeCompare(b.n,'ko'));box.innerHTML=`<h3>${q?(L.length?`찾은 나무 ${L.length}종`:'그 이름은 아직 없어요. 사진을 찍어 넣거나 닮은 나무를 골라 주세요'):`${PLACE[last.p][1]} · ${L.length}종`}</h3><div class="finds tr">${L.map(cell).join('')}</div>`;io=lazy(box)};
  let tm;inp.addEventListener('input',()=>{clearTimeout(tm);tm=setTimeout(show,160)});
  sheet.querySelector('.tbc').addEventListener('click',e=>{const b=e.target.closest('[data-tp]');if(!b)return;e.stopPropagation();last.p=b.dataset.tp;inp.value='';sheet.querySelectorAll('[data-tp]').forEach(x=>x.setAttribute('aria-pressed',x===b));show()});show()}
return{TALE,FALL,FORM,BUDS,ALL,PLACE,by,name,find,words,join,low,bar,wire,cho,WHEN,COL}})();
