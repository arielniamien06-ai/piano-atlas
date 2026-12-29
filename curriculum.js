/* Piano Atlas: original, procedural ear-training exercises. */
(function(root){
'use strict';
const natural=[0,2,4,5,7,9,11], all=Array.from({length:12},(_,i)=>i);
const intervals={1:'Seconde mineure',2:'Seconde majeure',3:'Tierce mineure',4:'Tierce majeure',5:'Quarte juste',6:'Triton',7:'Quinte juste',8:'Sixte mineure',9:'Sixte majeure',10:'Septième mineure',11:'Septième majeure',12:'Octave'};
const chords={major:{label:'Majeur',steps:[0,4,7],tip:'tierce majeure + quinte juste'},minor:{label:'Mineur',steps:[0,3,7],tip:'tierce mineure + quinte juste'},dim:{label:'Diminué',steps:[0,3,6],tip:'tierce mineure + quinte diminuée'},aug:{label:'Augmenté',steps:[0,4,8],tip:'tierce majeure et quinte augmentée'},maj7:{label:'Majeur 7 (Maj7)',steps:[0,4,7,11],tip:'triade majeure + septième majeure'},m7:{label:'Mineur 7 (m7)',steps:[0,3,7,10],tip:'triade mineure + septième mineure'},dom7:{label:'Dominante 7 (7)',steps:[0,4,7,10],tip:'triade majeure + septième mineure'},dim7:{label:'Diminué 7',steps:[0,3,6,9],tip:'trois tierces mineures'},half:{label:'Demi-diminué (m7♭5)',steps:[0,3,6,10],tip:'triade diminuée + septième mineure'}};
const scales={major:{label:'Majeure (ionien)',steps:[0,2,4,5,7,9,11,12]},minor:{label:'Mineure naturelle (éolien)',steps:[0,2,3,5,7,8,10,12]},harmonic:{label:'Mineure harmonique',steps:[0,2,3,5,7,8,11,12]},melodic:{label:'Mineure mélodique ascendante',steps:[0,2,3,5,7,9,11,12]},dorian:{label:'Dorien',steps:[0,2,3,5,7,9,10,12]},phrygian:{label:'Phrygien',steps:[0,1,3,5,7,8,10,12]},lydian:{label:'Lydien',steps:[0,2,4,6,7,9,11,12]},mixolydian:{label:'Mixolydien',steps:[0,2,4,5,7,9,10,12]},locrian:{label:'Locrien',steps:[0,1,3,5,6,8,10,12]},pentMajor:{label:'Pentatonique majeure',steps:[0,2,4,7,9,12]},pentMinor:{label:'Pentatonique mineure',steps:[0,3,5,7,10,12]},chromatic:{label:'Chromatique',steps:[0,1,2,3,4,5,6,7,8,9,10,11,12]}};
const progressions={
 major:{basic:['I IV V I','I V vi IV','vi IV I V','I vi IV V','I IV I V','I vi ii V','I ii V I','I V IV I'],cadence:['V I','IV I','V vi','I V','ii V','I IV'],jazz:['ii7 V7 Imaj7','Imaj7 ii7 V7','vi7 ii7 V7','V7 Imaj7 IVmaj7','ii7 V7 vi7','IVmaj7 V7 Imaj7'],long:['I vi ii V I','I IV ii V I','I V vi IV ii V','I vi IV ii V I','I IV V vi IV V I','I vi ii V iii vi ii V','I V vi iii IV I IV V','I IV I vi ii V I I']},
 minor:{basic:['i iv V i','i v VI iv','VI iv i V','i VI iv V','i iv i V','i VI ii° V','i ii° V i','i V iv i','i VII VI V'],cadence:['V i','iv i','V VI','i V','ii° V','i iv'],jazz:['iiø7 V7 i','i iiø7 V7','VImaj7 iiø7 V7','V7 i iv7','iiø7 V7 VImaj7','iv7 V7 i'],long:['i VI ii° V i','i iv ii° V i','i V VI iv ii° V','i VI iv ii° V i','i iv V VI iv V i','i VI ii° V III VI ii° V','i v VI III iv i iv V','i iv i VI ii° V i i']}
};
const majorDegrees={I:[0,'major'],ii:[2,'minor'],iii:[4,'minor'],IV:[5,'major'],V:[7,'major'],vi:[9,'minor'],vii:[11,'dim'],ii7:[2,'m7'],V7:[7,'dom7'],Imaj7:[0,'maj7'],vi7:[9,'m7'],IVmaj7:[5,'maj7']};
const minorDegrees={i:[0,'minor'],'ii°':[2,'dim'],III:[3,'major'],iv:[5,'minor'],v:[7,'minor'],V:[7,'major'],VI:[8,'major'],VII:[10,'major'],iiø7:[2,'half'],V7:[7,'dom7'],iv7:[5,'m7'],VImaj7:[8,'maj7']};
const rhythmPatterns={
 a:[1,1,1,1],b:[2,1,1],c:[1,2,1],d:[1,1,2],e:[0.5,0.5,1,1,1],f:[1,0.5,0.5,1,1],g:[1,1,0.5,0.5,1],h:[1,1,1,0.5,0.5],i:[0.5,0.5,0.5,0.5,1,1],j:[1,0.5,0.5,0.5,0.5,1],k:[1.5,0.5,1,1],l:[1,1.5,0.5,1],m:[0.5,1.5,1,1],n:[0.25,0.25,0.25,0.25,1,1,1],o:[1,0.25,0.25,0.25,0.25,1,1],p:[1.5,0.5,1.5,0.5],r:[0.5,1,0.5,1,1],s:[0.5,0.5,1.5,0.5,1]};
const rhythmLabel=k=>rhythmPatterns[k].map(n=>({0.25:'𝅘𝅥𝅯',0.5:'♪',1:'♩',1.5:'♩·',2:'𝅗𝅥'}[n])).join('  ');
const rhythmWords=k=>rhythmPatterns[k].map(n=>({0.25:'double croche',0.5:'croche',1:'noire',1.5:'noire pointée',2:'blanche'}[n])).join(' · ');
const L=(id,name,kind,config,desc)=>({id,name,kind,desc,...config});
const U=(name,desc,icon,lessons)=>({name,desc,icon,lessons});
const notes=(id,name,pool,ref=true,randomOct=false,desc='Identifie la hauteur sur le clavier')=>L(id,name,'note',{pool,ref,randomOct},desc);
const ints=(id,name,pool,dir,desc='Reconnais la distance entre deux notes')=>L(id,name,'interval',{pool,dir},desc);
const ch=(id,name,pool,inv=false,desc='Reconnais la couleur harmonique')=>L(id,name,'chord',{pool,inv},desc);
const inv=(id,name,pool,desc)=>L(id,name,'inversion',{pool},desc);
const pg=(id,name,mode,form,keys,desc)=>L(id,name,'progression',{mode,form,keys},desc);
const sc=(id,name,pool,desc)=>L(id,name,'scale',{pool},desc);
const staff=(id,name,clef,min,max,acc,desc)=>L(id,name,'staff',{clef,min,max,acc},desc);
const rhythm=(id,name,pool,tempo,desc)=>L(id,name,'rhythm',{pool,tempo},desc);
const mel=(id,name,pool,len,range,desc)=>L(id,name,'melody',{pool,len,range,ref:true},desc);
const unitProgressions=U('Progressions harmoniques','Entendre les fonctions et degrés','▤',[
 pg('h1','Les quatre accords en Do','major','basic',[0],'I–IV–V–I et progressions usuelles'),
 pg('h2','Les progressions pop','major','pop',[0,5,7],'I–V–vi–IV, vi–IV–I–V et variantes'),
 pg('h3','Cadences majeures','major','cadence',[0,2,5,7],'Parfaite, plagale, rompue, demi-cadence'),
 pg('h4','Le ii–V–I','major','jazz',[0,2,5,7],'Les fonctions du jazz en accords de 7e'),
 pg('h5','Transposer en 12 tonalités','major','basic',all,'Toutes les tonalités majeures'),
 pg('h6','Les progressions mineures','minor','basic',[0,2,9],'i–iv–V–i et formes usuelles'),
 pg('h7','Cadences mineures','minor','cadence',all,'Entendre dominante et tonique'),
 pg('h8','Le iiø–V–i','minor','jazz',all,'Le jazz en mineur harmonique'),
 pg('h9','Majeur ou mineur','mix','basic',all,'24 tonalités : 12 majeures + 12 mineures'),
 pg('h10','Longues progressions','major','long',all,'Suites de 5 à 8 accords en majeur'),
 pg('h11','Longues suites mineures','minor','long',all,'Suites de 5 à 8 accords en mineur'),
 pg('h12','Défi harmonique','mix','all',all,'Cadences, jazz et suites de 4 à 8 accords')]);
const units=[
 U('Les fondamentaux','Identifier les sons du piano','♪',[
 notes('n1','Do, Mi et Sol',[0,4,7],true,false,'Trois notes et un repère'),notes('n2','Les touches blanches',natural),notes('n3','Dièses et bémols',all),
 notes('n4','Les notes voisines',[0,1,2,3,4]),notes('n5','Fa à Si',[5,6,7,8,9,10,11]),notes('n6','Chromatique sans repère',all,false),notes('n7','Notes sur plusieurs octaves',all,true,true),notes('p1','Oreille absolue',all,false,true,'Douze notes sans repère')]),
 U('Les intervalles','Entendre la distance entre deux notes','↔',[
 ints('i1','Tierce, quinte, octave',[3,4,7,12],'up'),ints('i2','Secondes et sixtes',[1,2,8,9],'up'),ints('i3','Tous les intervalles',[1,2,3,4,5,6,7,8,9,10,11,12],'up'),
 ints('i4','Intervalles descendants',[3,4,5,7,12],'down'),ints('i5','Descendants chromatiques',[1,2,3,4,5,6,7,8,9,10,11,12],'down'),ints('i6','Intervalles simultanés',[3,4,5,7,12],'harmonic'),ints('i7','Simultanés avancés',[1,2,3,4,5,6,7,8,9,10,11,12],'harmonic'),ints('i8','Directions mélangées',[1,2,3,4,5,6,7,8,9,10,11,12],'mix')]),
 U('Les accords','Reconnaître les couleurs harmoniques','♬',[
 ch('c1','Majeur ou mineur ?',['major','minor']),ch('c2','Les quatre triades',['major','minor','dim','aug']),ch('c3','Les accords de septième',['maj7','m7','dom7','dim7']),ch('c4','Majeur, mineur et dominante 7',['maj7','m7','dom7']),ch('c5','Septièmes diminuées',['dim7','half','m7','dom7']),inv('c6','Renversements de triades',['major','minor'],'Position fondamentale, 1er et 2e renversements'),inv('c7','Renversements de septième',['maj7','m7','dom7'],'Jusqu’au 3e renversement'),ch('c8','Accords renversés au hasard',Object.keys(chords),true)]),
 unitProgressions,
 U('Gammes et modes','Reconnaître la couleur d’une gamme','♩',[
 sc('s1','Majeur ou mineur',['major','minor']),sc('s2','Les trois mineures',['minor','harmonic','melodic']),sc('s3','Dorien et phrygien',['minor','dorian','phrygian']),sc('s4','Lydien et mixolydien',['major','lydian','mixolydian']),sc('s5','Les modes majeurs',['major','lydian','mixolydian']),sc('s6','Les modes mineurs',['minor','dorian','phrygian','locrian']),sc('s7','Gammes pentatoniques',['pentMajor','pentMinor','major','minor']),sc('s8','Défi des gammes',Object.keys(scales))]),
 U('Lecture à vue','Lire les deux clés du piano','𝄞',[
 staff('l1','Clé de sol : la portée','treble',64,77,false,'Reconnaître les notes dans la portée'),staff('l2','Clé de sol : lignes supplémentaires','treble',60,84,false,'Du Do central au Do aigu'),staff('l3','Clé de sol : altérations','treble',60,84,true,'Dièses compris'),staff('l4','Clé de fa : la portée','bass',43,56,false,'Lire les notes de la main gauche'),staff('l5','Clé de fa : lignes supplémentaires','bass',36,60,false,'Du Do grave au Do central'),staff('l6','Clé de fa : altérations','bass',36,60,true,'Lire les dièses en clé de fa'),staff('l7','Les deux clés','mix',43,77,false,'Choisis la note et son octave'),staff('l8','Lecture chromatique','mix',36,84,true,'Les deux clés et les altérations')]),
 U('Rythme','Percevoir durées et subdivisions','◷',[
 rhythm('r1','Noires et blanches',['a','b','c','d'],72,'Mesure à quatre temps'),rhythm('r2','Les croches',['e','f','g','h'],78,'Deux croches pour un temps'),rhythm('r3','Croches et noires',['e','f','g','h','i','j'],88,'Subdiviser la pulsation'),rhythm('r4','Noires pointées',['k','l','m','p'],80,'Un temps et demi'),rhythm('r5','Doubles croches',['i','j','n','o'],85,'Quatre sons par temps'),rhythm('r6','Défi rythmique',Object.keys(rhythmPatterns),96,'Reconnaître des cellules de 4 temps')]),
 U('Dictée mélodique','Rejouer les notes entendues','✦',[
 mel('m1','Retrouve trois notes',[0,2,4,5,7],3,1,'Mémoire mélodique avec un Do repère'),mel('m2','Mémoire mélodique',natural,4,1,'Quatre notes sur le clavier'),mel('m3','Petits motifs chromatiques',all,4,1,'Inclut les touches noires'),mel('m4','Cinq notes naturelles',natural,5,1,'Allonge la mémoire'),mel('m5','Deux octaves',natural,4,2,'Respecte aussi le registre'),mel('m6','Dictée chromatique',all,5,2,'Deux octaves chromatiques'),mel('m7','Six notes enchaînées',natural,6,2,'Motifs avec plusieurs registres'),mel('m8','Défi de mémoire',all,8,2,'Huit notes à retrouver')])
];
const lessons=units.flatMap(u=>u.lessons), types={note:'Notes',interval:'Intervalles',chord:'Accords',inversion:'Renversements',progression:'Progressions',scale:'Gammes et modes',staff:'Lecture de notes',rhythm:'Rythme',melody:'Dictée mélodique'};
const random=a=>a[Math.floor(Math.random()*a.length)], shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const choice=(target,pool,n=4)=>shuffle([target,...shuffle(pool.filter(x=>x!==target)).slice(0,n-1)]);
const seqEq=(a,b)=>Array.isArray(a)&&Array.isArray(b)&&a.length===b.length&&a.every((x,i)=>x===b[i]);
function invert(steps,n){let s=[...steps];for(let i=0;i<n;i++)s.push(s.shift()+12);return s}
function progressionChords(pattern,key,mode){const map=mode==='major'?majorDegrees:minorDegrees;return pattern.split(' ').map(degree=>{const [off,quality]=map[degree],pc=(key+off)%12;let pitches=[48+pc,...chords[quality].steps.map(x=>60+(pc+x)%12)].sort((a,b)=>a-b);return {degree,pc,quality,notes:[...new Set(pitches)]}})}
function progPool(mode,form){let p=progressions[mode];if(form==='pop')return p.basic.slice(0,4);if(form==='all')return [...p.basic,...p.cadence,...p.jazz,...p.long];return p[form]}
function generate(l){let target=l.pool?random(l.pool):null,root,dir,opts;switch(l.kind){
 case 'note':return {target,notes:[(l.randomOct?random([48,60,72]):60)+target],prompt:'Quelle note entends-tu ?',hint:l.ref?'Utilise le Do de référence si nécessaire.':'Identifie la note sans repère.',ref:l.ref};
 case 'interval':root=54+Math.floor(Math.random()*12);dir=l.dir==='mix'?random(['up','down','harmonic']):l.dir;return {target,notes:[root,root+(dir==='down'?-target:target)],opts:choice(target,l.pool),simultaneous:dir==='harmonic',prompt:'Quel intervalle entends-tu ?',hint:({up:'Ascendant : de la note grave vers l’aigu.',down:'Descendant : de l’aigu vers le grave.',harmonic:'Les deux notes sont jouées ensemble.'})[dir]};
 case 'chord':root=48+Math.floor(Math.random()*12);return {target,notes:invert(chords[target].steps,l.inv?Math.floor(Math.random()*chords[target].steps.length):0).map(x=>root+x),opts:choice(target,l.pool),simultaneous:true,prompt:'Quel type d’accord entends-tu ?',hint:'Écoute les notes jouées simultanément.'};
 case 'inversion':{const qual=random(l.pool),steps=chords[qual].steps;target=Math.floor(Math.random()*steps.length);root=48+Math.floor(Math.random()*12);return {target,root,quality:qual,notes:invert(steps,target).map(x=>root+x),opts:shuffle(steps.map((_,i)=>i)),simultaneous:true,prompt:'Quel est le renversement ?',hint:'Identifie quelle note de l’accord se trouve à la basse.'}}
 case 'progression':{let mode=l.mode==='mix'?random(['major','minor']):l.mode, key=random(l.keys), pool=progPool(mode,l.form);target=random(pool);const len=target.split(' ').length;let comparable=progPool(mode,'all').filter(x=>x.split(' ').length===len&&x!==target);const p=target.split(' ');if(comparable.length<3){const candidates=mode==='major'?['I','ii','iii','IV','V','vi']:['i','ii°','III','iv','V','VI','VII'];for(let i=0;i<30&&new Set(comparable).size<3;i++){let variant=[...p],j=Math.floor(Math.random()*len);variant[j]=random(candidates);const v=variant.join(' ');if(v!==target&&!comparable.includes(v))comparable.push(v)}}return {target,key,mode,groups:progressionChords(target,key,mode),opts:choice(target,[target,...new Set(comparable)],l.difficulty===undefined?4:3+l.difficulty),ref:true,prompt:'Quelle progression entends-tu ?',hint:'Écoute la basse et le mouvement des degrés.'}}
 case 'scale':root=55+Math.floor(Math.random()*12);return {target,notes:scales[target].steps.map(x=>root+x),opts:choice(target,l.pool),prompt:'Quelle gamme entends-tu ?',hint:'Écoute la succession de tons et demi-tons.'};
 case 'staff':{let clef=l.clef==='mix'?random(['treble','bass']):l.clef,min=l.clef==='mix'?Math.max(l.min,clef==='treble'?60:36):l.min,max=l.clef==='mix'?Math.min(l.max,clef==='treble'?84:60):l.max;let pool=Array.from({length:max-min+1},(_,i)=>min+i).filter(n=>l.acc||natural.includes(n%12));target=random(pool);return {target,clef,opts:choice(target,pool),notes:[target],visual:true,prompt:'Quelle note est écrite ?',hint:'Lis la portée et choisis le nom et l’octave.'}}
 case 'rhythm':return {target,opts:choice(target,l.pool),durations:rhythmPatterns[target],notes:rhythmPatterns[target].map(()=>60),tempo:l.tempo,prompt:'Quel rythme entends-tu ?',hint:'Quatre temps de repère, puis une mesure. Écoute les notes aiguës sur la pulsation.'};
 case 'melody':{let base=60, pool=Array.from({length:l.range||1},(_,oct)=>l.pool.map(x=>base+12*oct+x)).flat();target=Array.from({length:l.len},()=>random(pool));return {target,notes:target,base,octaves:l.range||1,ref:true,prompt:'Rejoue la mélodie',hint:'Écoute puis touche les notes, dans le bon ordre et le bon registre.'}}
 default:throw Error('Type inconnu '+l.kind)
}}
function signature(q){return JSON.stringify([q.target,q.key,q.mode,q.notes,q.groups?.map(g=>g.notes),q.clef,q.durations,q.simultaneous])}
function makeQuestion(l,prev){let q=generate(l);for(let i=0;i<12&&prev&&signature(prev)===signature(q);i++)q=generate(l);return q}
function practiceConfig(kind,diff,settings={}){const base=kind==='progression'?[unitProgressions.lessons[0],unitProgressions.lessons[8],unitProgressions.lessons[11]]:lessons.filter(l=>l.kind===kind);if(!base.length)return null;let l;if(kind==='progression'){l={...base[diff]};const mode=settings.mode||'mix',form=settings.form||'basic';l.mode=mode;l.form=form;l.difficulty=diff;l.keys=settings.key==='all'||settings.key===undefined?all:[Number(settings.key)]}else l={...base[diff===0?0:diff===1?Math.floor((base.length-1)/2):base.length-1]};return {...l,id:'free-'+kind,name:types[kind]+' · '+['Débutant','Intermédiaire','Avancé'][diff]}}
const api={units,lessons,types,all,natural,intervals,chords,scales,progressions,rhythmPatterns,rhythmLabel,rhythmWords,progressionChords,makeQuestion,practiceConfig,signature,seqEq,shuffle,random};if(typeof module!=='undefined')module.exports=api;else root.PA=api;
})(typeof globalThis!=='undefined'?globalThis:this);
