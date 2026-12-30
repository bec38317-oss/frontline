// 총기: [id,이름,분류,탄종,RPM,장탄수,데미지배율,사격모드,무게kg,반동,펠릿수,내장소음기]
const R=a=>a.map(([id,name,type,cal,rpm,mag,sc,mode,wt,rec,pel,sup])=>({id,name,type,cal,rpm,mag,sc,mode,wt,rec,pel:pel||1,sup:!!sup}));
const A5='5.56x45mm',A7='7.62x51mm',A9='9x19mm';
const GUNS=R([
['m16a2','M16A2','ar',A5,800,30,1,'burst',3.9,30],['m16a4','M16A4','ar',A5,800,30,1,'burst',3.9,29],['m4a1','M4A1','ar',A5,800,30,1,'auto',3,32],['mk18','MK18','ar',A5,800,30,1,'auto',2.8,34],
['rf416','RF 416 A5','ar',A5,800,30,1,'auto',3.4,30],['scarl','SCAR-L','ar',A5,625,30,1,'auto',3.5,33],['g36ka2','G36KA2','ar',A5,750,30,1,'auto',3.6,28],['auga3','AUG-A3','ar',A5,680,30,1,'auto',3.6,30],
['famas','FAMAS F1','ar',A5,1000,25,1,'auto',3.6,38],['l85a2','L85A2','ar',A5,700,30,1,'auto',3.8,32],['c7a2','C7A2','ar',A5,800,30,1,'auto',3.4,31],['type20','Type 20','ar',A5,750,30,1,'auto',3.5,30],
['stgw07k','Stgw 07k','ar',A5,700,30,1,'auto',3.3,30],['ak5c','AK 5C','ar',A5,650,30,1,'auto',3.8,33],['ak74m','AK-74M','ar','5.45x39mm',650,30,1,'auto',3.6,40],['ak105','AK-105','ar','5.45x39mm',650,30,1,'auto',3.3,40],
['aks74un','AKS-74UN','ar','5.45x39mm',650,30,1,'auto',2.7,44],['ak101','AK-101','ar',A5,600,30,1,'auto',3.6,38],['ak103','AK-103','ar','7.62x39mm',600,30,1.25,'auto',3.6,50],['ots14','OTs-14-1A','ar','7.62x39mm',600,30,1.2,'auto',2.8,48],
['asval','AS Val','ar','9x39mm',900,20,1,'auto',2.6,30,1,1],['sr3mp','SR-3MP','ar','9x39mm',900,20,1,'auto',2.2,34],
['mk17','Mk17 Mod 0','br',A7,650,20,1.4,'auto',4,55],['sa58','SA58','br',A7,700,20,1.4,'auto',4.3,58],
['pp2000','PP-2000','smg',A9,650,30,.7,'auto',1.4,22],['mp9n','MP9-N','smg',A9,900,30,.7,'auto',2.4,18],['mp5a4','MP5A4','smg',A9,800,30,.7,'auto',2.5,20],['mp7a1','MP7A1','smg','4.6x30mm',950,40,.6,'auto',1.9,18],
['mp7a2','MP7A2','smg','4.6x30mm',950,40,.6,'auto',1.9,17],['p90','P90','smg','5.7x28mm',900,50,.65,'auto',2.6,16],['ump45','UMP45','smg','.45 ACP',600,25,.85,'auto',2.5,24],['sr2mp','SR-2MP','smg','9x21mm',900,30,.75,'auto',1.8,20],
['m110','M110','dmr',A7,300,20,1.5,'semi',6.9,35],['m110a3','M110A3','dmr','6.5x48mm',300,20,1.5,'semi',7.1,33],['g28','G28','dmr',A7,300,20,1.5,'semi',6,36],['ots03','OTs-03','dmr','7.62x54mmR',300,10,1.6,'semi',4,40],
['svds','SVDS','dmr','7.62x54mmR',300,10,1.6,'semi',4.4,40],['vss','VSS Vintorez','dmr','9x39mm',900,20,1.1,'auto',2.6,22,1,1],
['m24','M24','sr',A7,40,5,2.4,'semi',5.5,60],['ultima','Ultima Ratio','sr',A7,40,5,2.4,'semi',5.8,58],['g22a2','G22A2','sr','.300 Win Mag',40,5,2.8,'semi',6,62],['m2010','M2010','sr','.300 Win Mag',40,5,2.8,'semi',5.4,62],
['l115a1','L115A1','sr','.338 Lapua',40,5,3,'semi',6.9,70],['hecate','Hécate II','sr','12.7x99mm',70,7,5,'semi',13.5,90],
['m1014','M1014','sg','12ga',180,7,.22,'semi',3.8,50,8],['m590','M590A1','sg','12ga',70,8,.26,'semi',3.2,50,8],['saiga12','Saiga-12','sg','12ga',380,8,.2,'auto',3.6,45,8],
['m249','M249','lmg',A5,800,100,1,'auto',7.5,45],['pkm','PKM','lmg','7.62x54mmR',650,100,1.4,'auto',8.4,60],
// 보조무기(권총)
['g17','G17 Gen3','pt',A9,400,17,.7,'semi',.9,20],['hp','HP','pt',A9,380,13,.7,'semi',1,22],['m17','M17','pt',A9,400,17,.7,'semi',.9,20],['m9','M9','pt',A9,380,15,.7,'semi',1,21],
['m9a1','M9A1','pt',A9,380,15,.7,'semi',1.1,21],['mk25','Mk 25 Mod 0','pt',A9,380,15,.7,'semi',1,21],['mk27','Mk27 Mod 2','pt',A9,400,15,.7,'semi',1,20],['model75b','Model 75 B','pt',A9,380,16,.7,'semi',1,22],
['v226r','V226R','pt',A9,380,15,.7,'semi',1,21],['v320','V320','pt',A9,400,17,.7,'semi',.9,20],['m45a1','M45A1','pt','.45 ACP',350,7,.9,'semi',1.1,26],['usp45','USP45 Tactical','pt','.45 ACP',350,12,.9,'semi',1.2,26],
['op1911','Operator 1911','pt','.45 ACP',350,7,.9,'semi',1.1,27],['apb','APB','pt','9x18mm',420,20,.65,'semi',1.5,20],['pm','PM','pt','9x18mm',380,8,.65,'semi',.7,22],['deagle','Deagle Mk XIX','pt','.44 Magnum',200,8,1.6,'semi',2,45],
['python','Colt Python','pt','.357 Magnum',150,6,1.4,'semi',1.2,40]
]);
// 근접무기: [이름,피해,사거리,쿨타임ms]
const MELEE={m9:['M9 총검',35,56,450],machete:['마체테',45,66,600],tomahawk:['다운레인지 토마호크',75,66,800],taiga:['UVSR TAIGA-1',45,66,600],sofcat:['SOFCAT 단검',34,52,380],mi211:['MI211 나이프',35,54,420],sealpup:['SOF Seal Pup',40,58,450],halligan:['핼리건 바',60,72,900]};
const SIGHT={iron:['아이언사이트',1.25,.62,1000],red:['레드닷',1.4,.5,1100],mini:['미니 레드닷',1.35,.52,1050],holo:['홀로그래픽',1.5,.45,1100],prism:['프리즘 3x',1.75,.38,1200],acog:['ACOG 4x',2,.3,1300],vari:['6x 가변 스코프',2.4,.22,1500],scope:['8x 스코프',2.8,.17,1800]};
const ATT={sight:Object.fromEntries(Object.entries(SIGHT).map(([k,v])=>[k,v[0]])),
muzzle:{none:'없음',flash:'소염기',comp:'보정기(반동↓)',brake:'머즐 브레이크(반동↓↓)',sup:'소음기(총성↓)',lsup:'경량 소음기(총성↓)',choke:'초크(산탄 퍼짐↓, 샷건)'},
barrel:{std:'기본 총열',long:'장총열(탄퍼짐↓, 가속↓)',short:'단총열(가속↑, 탄퍼짐↑)',heavy:'중량 총열(반동↓, 가속↓)'},
grip:{none:'없음',vert:'수직 손잡이(반동↓)',angled:'앵글 손잡이',half:'하프 스톱(반동↓)',laser:'레이저(탄퍼짐↓)',bipod:'양각대(정지 시 탄퍼짐↓)',light:'플래시라이트'},
mag:{std:'기본 탄창',ext:'확장 탄창(+33%)',drum:'드럼 탄창(2배, 재장전↓)',fast:'퀵드로우 탄창(재장전↑)'},
stock:{std:'기본',light:'경량(가속↑)',cheek:'칙패드(탄퍼짐↓)',heavy:'중량(반동↓, 가속↓)',skel:'스켈레톤(반동 소폭↓)',fold:'접이식(가속↑, 탄퍼짐↑)'},
ammo:{std:'일반탄',ap:'철갑탄(조끼 효과↓)',hp:'할로포인트(피해 +12%)',sub:'아음속탄(총성↓, 탄퍼짐↓, 피해 -10%)'},
paint:{black:'블랙',fde:'FDE',od:'올리브',grey:'그레이',navy:'네이비',red:'레드',gold:'골드',white:'화이트'}};
const GEAR={
hat:{none:'없음',cap:'야구모자',boonie:'부니햇',beret:'베레모',bandana:'반다나',beanie:'비니',helmet:'전투 헬멧 (헤드샷 -30%)'},
ear:{none:'없음',foam:'폼 귀마개 (이명 -30%)',plug:'전술 귀마개 (이명 -45%)',headset:'전자식 헤드셋 (이명 -75%)'},
cloth:{green:'우드랜드',desert:'데저트',black:'블랙 택티컬',grey:'어반 그레이',multicam:'멀티캠 위장',snow:'스노 위장'},
vest:{none:'없음',light:'경량 방탄조끼 (몸·팔 -15%)',plate:'플레이트 캐리어 (몸·팔 -30%, 이속 -5%)'},
glove:{none:'맨손',tact:'전술 장갑 (재장전 -8%)',pro:'슈팅 장갑 (재장전 -15%)'},
eyes:{none:'없음',glasses:'보호안경',goggle:'전술 고글',nvg:'야간투시경 (장식)'},
mask:{none:'없음',bala:'발라클라바',gas:'방독면',shemagh:'쉬마그'},
boot:{combat:'블랙 전투화',desert:'데저트 부츠',green:'OD 부츠'},
bag:{none:'없음 (여분 탄창 1)',small:'소형 배낭 (탄창 3)',assault:'어썰트 팩 (탄창 4)',large:'대형 배낭 (탄창 5, 이속 -4%)'}};
const EAR={none:1,foam:.7,plug:.55,headset:.25},VEST={none:1,light:.85,plate:.7},GLV={none:1,tact:.92,pro:.85};
const defAtt=t=>({sight:t=='sr'?'scope':t=='dmr'?'acog':t=='pt'?'iron':'red',muzzle:'none',grip:'none',mag:'std',stock:'std',barrel:'std',ammo:'std',paint:'black'});
const ok=(t,s,v)=>{if(!ATT[s]||!Object.hasOwn(ATT[s],v))return false;
 if(t=='pt'){if(s=='grip'||s=='stock'||s=='barrel')return v=='none'||v=='std';if(s=='sight')return['iron','red','holo','mini'].includes(v);if(s=='mag')return['std','ext','fast'].includes(v)}
 if(s=='sight'&&(t=='smg'||t=='sg'))return['iron','red','holo','mini','prism'].includes(v);
 if(s=='muzzle'&&v=='choke')return t=='sg';
 if(s=='mag'&&v=='drum')return['ar','br','smg','lmg'].includes(t);
 if(s=='ammo'&&t=='sg')return v=='std';
 return true};
// 외형 정의: 분류별 기본값(TD)과 총기별 덮어쓰기(LOOK). L=전장, bl=총열, h=높이, st=개머리판
// stk 개머리판: fix 고정 / tele 신축 / fold 측면 접이 / wire 와이어 / wood 목재 / bolt 볼트액션 샤시 / bull 불펍
// mg 탄창: stanag 직선 / g36 반투명 / ak 바나나 / box 직선 박스 / short 단탄창 / curved MP5식 / belt 벨트박스 / p90 상부 / bull 불펍(그립 뒤) / bullak 불펍 AK식 / tube 튜브
// hg 핸드가드: rail 레일 / wood 목재 / poly 폴리머 / a2 M16A2 원형 / short 짧은 / mp5 MP5식 / p90 / pump 펌프 / free 프리플로트
// top: carry 캐리핸들 / opt 일체형 조준경 / gas 가스튜브+전방조준틀 / sight 레일  mz: a2 새장형 / akb 사선 제퇴기 / big 대형 제퇴기  sp: bipod 양각대 / sup 일체형 소음기
const TD={ar:{L:300,bl:95,h:34,st:70,stk:'fix',mg:'stanag',hg:'rail',top:'',mz:''},br:{L:320,bl:105,h:38,st:72,stk:'fix',mg:'box',hg:'rail',top:'',mz:''},smg:{L:210,bl:55,h:32,st:50,stk:'tele',mg:'short',hg:'short',top:'',mz:''},
 dmr:{L:340,bl:140,h:34,st:80,stk:'fix',mg:'box',hg:'rail',top:'',mz:'',sp:'bipod'},sr:{L:390,bl:180,h:30,st:90,stk:'bolt',mg:'short',hg:'free',top:'',mz:'',sp:'bipod'},sg:{L:310,bl:125,h:34,st:70,stk:'fix',mg:'tube',hg:'tube',top:'',mz:''},
 lmg:{L:340,bl:120,h:42,st:72,stk:'fix',mg:'belt',hg:'rail',top:'carry',mz:'',sp:'bipod'},pt:{L:130,bl:0,h:28,st:0,pd:'std'}};
const LOOK={m16a2:{L:330,bl:130,hg:'a2',top:'carry',mz:'a2'},m16a4:{L:330,bl:130,hg:'a2',top:'sight',mz:'a2'},m4a1:{stk:'tele',bl:80},mk18:{L:270,bl:55,stk:'tele'},rf416:{stk:'tele',bl:90},scarl:{stk:'fold',L:310},
 g36ka2:{stk:'fold',hg:'poly',top:'opt',bl:85,mg:'g36'},auga3:{stk:'bull',hg:'poly',top:'opt',mg:'bull',bl:100,L:260},famas:{stk:'bull',hg:'poly',top:'carry',mg:'bull',bl:90,L:250},l85a2:{stk:'bull',hg:'poly',top:'opt',mg:'bull',bl:110,L:280},
 c7a2:{hg:'a2',bl:120,mz:'a2'},type20:{stk:'tele'},stgw07k:{stk:'fold',hg:'poly',bl:85},ak5c:{stk:'fold',hg:'poly',mg:'ak',bl:95},
 ak74m:{stk:'fold',hg:'wood',mg:'ak',mz:'akb',top:'gas',bl:105},ak105:{stk:'fold',hg:'wood',mg:'ak',mz:'akb',top:'gas',bl:70,L:270},aks74un:{stk:'wire',hg:'short',mg:'ak',mz:'akb',top:'gas',bl:35,L:240},
 ak101:{stk:'fold',hg:'wood',mg:'ak',mz:'akb',top:'gas',bl:105},ak103:{stk:'fold',hg:'wood',mg:'ak',mz:'akb',top:'gas',bl:105},ots14:{stk:'bull',hg:'poly',mg:'bullak',bl:60,L:250},
 asval:{stk:'wire',hg:'poly',mg:'box',sp:'sup',bl:50,L:260},sr3mp:{stk:'wire',hg:'short',mg:'box',sp:'sup',bl:40,L:230},
 mk17:{stk:'fold',bl:105},sa58:{hg:'wood',top:'carry',mz:'a2',bl:110},
 pp2000:{stk:'wire',L:180,bl:30},mp9n:{stk:'fold',L:190,bl:35},mp5a4:{stk:'fix',hg:'mp5',mg:'curved',bl:60,L:230},mp7a1:{L:190,bl:45},mp7a2:{L:190,bl:45},p90:{stk:'bull',hg:'p90',mg:'p90',bl:40,L:210},ump45:{stk:'fold',L:220,bl:50},sr2mp:{stk:'fold',L:185,bl:35},
 m110:{stk:'tele',bl:150},m110a3:{stk:'tele',bl:150},g28:{stk:'tele',bl:150},ots03:{stk:'bull',hg:'poly',mg:'bull',top:'sight',bl:150,L:300},svds:{stk:'wood',hg:'wood',mg:'ak',mz:'a2',bl:160,sp:''},vss:{stk:'wood',hg:'wood',mg:'box',sp:'sup',bl:60,L:290},
 m24:{bl:180},ultima:{bl:190},g22a2:{bl:190},m2010:{bl:180},l115a1:{bl:210,mz:'big',L:400},hecate:{bl:240,mz:'big',L:430,h:44},
 m1014:{bl:100},m590:{hg:'pump',bl:105},saiga12:{stk:'fold',hg:'wood',mg:'box',bl:90,top:'gas'},m249:{bl:140,L:360},pkm:{stk:'wood',hg:'wood',mg:'belt',bl:160,top:'carry',L:380},
 g17:{pd:'std'},hp:{pd:'1911',L:135},m17:{pd:'std'},m9:{pd:'1911'},m9a1:{pd:'1911'},mk25:{pd:'1911'},mk27:{pd:'std'},model75b:{pd:'1911'},v226r:{pd:'std'},v320:{pd:'std'},m45a1:{pd:'1911',L:140},usp45:{pd:'std',L:140},op1911:{pd:'1911',L:140},apb:{pd:'std',L:150},pm:{pd:'tiny',L:105},deagle:{pd:'deagle',L:170,h:36},python:{pd:'rev',L:150,h:34}};
const fmodes=g=>g.mode=='auto'?['auto','semi']:g.mode=='burst'?['burst','semi']:['semi'];
module.exports={LOOK,TD,fmodes,GUNS,MELEE,SIGHT,ATT,GEAR,EAR,VEST,GLV,defAtt,ok};
