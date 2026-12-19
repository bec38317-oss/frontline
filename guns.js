// 실제 총기 목록: [id,이름,분류,탄종,RPM,장탄수,데미지배율,사격모드,무게kg,반동,펠릿수,내장소음기]
const R=a=>a.map(([id,name,type,cal,rpm,mag,sc,mode,wt,rec,pel,sup])=>({id,name,type,cal,rpm,mag,sc,mode,wt,rec,pel:pel||1,sup:!!sup}));
const GUNS=R([
['m16a2','M16A2','ar','5.56x45mm',800,30,1,'burst',3.9,30],['m4a1','M4A1','ar','5.56x45mm',800,30,1,'auto',3.0,32],['mk18','MK18','ar','5.56x45mm',800,30,1,'auto',2.8,34],
['g36ka2','G36KA2','ar','5.56x45mm',750,30,1,'auto',3.6,28],['auga3','AUG-A3','ar','5.56x45mm',680,30,1,'auto',3.6,30],['scarl','SCAR-L','ar','5.56x45mm',625,30,1,'auto',3.5,33],
['famas','FAMAS F1','ar','5.56x45mm',1000,25,1,'auto',3.6,38],['ak74m','AK-74M','ar','5.45x39mm',650,30,1,'auto',3.6,40],['ak103','AK-103','ar','7.62x39mm',600,30,1.25,'auto',3.6,50],
['asval','AS Val','ar','9x39mm',900,20,1,'auto',2.6,30,1,1],['mk17','Mk17 Mod 0','br','7.62x51mm',650,20,1.4,'auto',4.0,55],['sa58','SA58','br','7.62x51mm',700,20,1.4,'auto',4.3,58],
['mp5a4','MP5A4','smg','9x19mm',800,30,.7,'auto',2.5,20],['mp7a1','MP7A1','smg','4.6x30mm',950,40,.6,'auto',1.9,18],['p90','P90','smg','5.7x28mm',900,50,.65,'auto',2.6,16],['ump45','UMP45','smg','.45 ACP',600,25,.85,'auto',2.5,24],
['m110','M110','dmr','7.62x51mm',300,20,1.5,'semi',6.9,35],['svds','SVDS','dmr','7.62x54mmR',300,10,1.6,'semi',4.4,40],['vss','VSS Vintorez','dmr','9x39mm',900,20,1.1,'auto',2.6,22,1,1],
['m24','M24','sr','7.62x51mm',40,5,2.4,'semi',5.5,60],['l115a1','L115A1','sr','.338 Lapua',40,5,3,'semi',6.9,70],['hecate','Hécate II','sr','12.7x99mm',70,7,5,'semi',13.5,90],
['m1014','M1014','sg','12ga',180,7,.22,'semi',3.8,50,8],['m590','M590A1','sg','12ga',70,8,.26,'semi',3.2,50,8],['saiga12','Saiga-12','sg','12ga',380,8,.2,'auto',3.6,45,8],
['m249','M249','lmg','5.56x45mm',800,100,1,'auto',7.5,45],['pkm','PKM','lmg','7.62x54mmR',650,100,1.4,'auto',8.4,60],
['g17','G17 Gen3','pt','9x19mm',400,17,.7,'semi',.9,20],['m45a1','M45A1','pt','.45 ACP',350,7,.9,'semi',1.1,26],['deagle','Deagle Mk XIX','pt','.44 Magnum',200,8,1.6,'semi',2,45],['python','Colt Python','pt','.357 Magnum',150,6,1.4,'semi',1.2,40]
]);
const SIGHT={iron:['아이언사이트',1.25,.62,1000],red:['레드닷',1.4,.5,1100],holo:['홀로그래픽',1.5,.45,1100],acog:['ACOG 4x',2,.3,1300],scope:['8x 스코프',2.8,.17,1800]};
const ATT={sight:Object.fromEntries(Object.entries(SIGHT).map(([k,v])=>[k,v[0]])),muzzle:{none:'없음',flash:'소염기',comp:'보정기(반동↓)',sup:'소음기(총성↓)'},grip:{none:'없음',vert:'수직 손잡이(반동↓)',angled:'앵글 손잡이',laser:'레이저(탄퍼짐↓)'},mag:{std:'기본 탄창',ext:'확장 탄창(+33%)'},stock:{std:'기본',light:'경량(가속↑)',cheek:'칙패드(탄퍼짐↓)'},paint:{black:'블랙',fde:'FDE',od:'올리브',grey:'그레이'}};
const GEAR={ear:{none:'없음',plug:'전술 귀마개',headset:'전자식 헤드셋'},cloth:{green:'우드랜드',desert:'데저트',black:'블랙 택티컬',grey:'어반 그레이'},hat:{none:'없음',cap:'야구모자',boonie:'부니햇',beret:'베레모',helmet:'전투 헬멧(헤드샷↓)'},bag:{none:'없음(여분탄창 1)',small:'소형 배낭(탄창 3)',large:'대형 배낭(탄창 5, 이속↓)'}};
const EAR={none:1,plug:.55,headset:.25};
const defAtt=t=>({sight:t=='sr'?'scope':t=='dmr'?'acog':t=='pt'?'iron':'red',muzzle:'none',grip:'none',mag:'std',stock:'std',paint:'black'});
const ok=(t,s,v)=>{if(!ATT[s]||!Object.hasOwn(ATT[s],v))return false;if(t=='pt'&&(s=='grip'||s=='stock'))return v=='none'||v=='std';if(['pt','smg','sg'].includes(t)&&s=='sight'&&(v=='acog'||v=='scope'))return false;return true};
module.exports={GUNS,SIGHT,ATT,GEAR,EAR,defAtt,ok};
