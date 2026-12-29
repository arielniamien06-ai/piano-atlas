/* Run: node tests.js (no dependencies). */
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const PA=require('./curriculum.js');
let generated=0;
assert.equal(PA.lessons.length,66);assert.equal(new Set(PA.lessons.map(l=>l.id)).size,66);
for(const l of PA.lessons){let signatures=new Set();for(let i=0;i<100;i++){const q=PA.makeQuestion(l);generated++;signatures.add(PA.signature(q));assert(q.prompt&&q.hint,l.id);if(q.opts){assert(q.opts.includes(q.target),l.id);assert.equal(new Set(q.opts).size,q.opts.length,l.id);assert(q.opts.length>=2,l.id)}if(q.notes)assert(q.notes.every(n=>Number.isInteger(n)&&n>=24&&n<=108),l.id);
 if(l.kind==='progression'){assert.equal(q.groups.length,q.target.split(' ').length);assert(q.opts.every(p=>p.split(' ').length===q.groups.length));for(const g of q.groups){assert(g.notes.every(n=>n>=48&&n<=71));assert.equal(g.notes[0]%12,g.pc);assert(PA.chords[g.quality].steps.every(step=>g.notes.some(n=>n%12===(g.pc+step)%12)))}}
 if(l.kind==='interval')assert.equal(Math.abs(q.notes[1]-q.notes[0]),q.target);
 if(l.kind==='rhythm')assert.equal(q.durations.reduce((a,b)=>a+b,0),4);
 if(l.kind==='melody')assert.equal(q.notes.length,l.len);
 if(l.kind==='staff')assert.equal(q.notes[0],q.target);
}assert(signatures.size>=2,'not randomized: '+l.id)}
for(const mode of ['major','minor'])for(let key=0;key<12;key++)for(const form of ['basic','pop','cadence','jazz','long','all'])for(let diff=0;diff<3;diff++){
 const l=PA.practiceConfig('progression',diff,{mode,form,key:String(key)});for(let i=0;i<10;i++){let q=PA.makeQuestion(l);generated++;assert.equal(q.key,key);assert.equal(q.mode,mode);assert(q.opts.includes(q.target));assert(q.opts.every(x=>x.split(' ').length===q.target.split(' ').length));if(form==='long')assert(q.groups.length>=5&&q.groups.length<=8)}
}
let saved=new Map(),node={innerHTML:''};const ctx={PA,console,window:{scrollTo(){}},location:{protocol:'http:',hostname:'test'},navigator:{},localStorage:{getItem:k=>saved.get(k)||null,setItem:(k,v)=>saved.set(k,v)},document:{getElementById:id=>id==='app'?node:null,querySelector:()=>null,querySelectorAll:()=>[],body:{appendChild(){}}},PianoAudio:{vol(){},stop(){},unlock(){return Promise.resolve(true)},play(){return Promise.resolve({ok:true})}},confirm:()=>true,requestAnimationFrame:cb=>cb(),setTimeout:()=>0,clearTimeout(){}};
vm.createContext(ctx);vm.runInContext(fs.readFileSync(path.join(__dirname,'app.js'),'utf8'),ctx);
function run(s){return vm.runInContext(s,ctx)}
for(const l of PA.lessons){run(`beginQuiz(Array.from({length:6},()=>lessons.find(x=>x.id===${JSON.stringify(l.id)})),false,false)`);assert(node.innerHTML.includes('Question 1 sur 6'));for(let i=0;i<6;i++){run('quiz.played=true; if(l().kind==="melody")quiz.sequence=[...q().target];else quiz.selected=q().target;checkAnswer()');assert(run('quiz.lastCorrect'));assert(node.innerHTML.includes('Excellent'));run('nextQuestion()')}assert(run('quiz.passed'));assert(run(`!!data.done[${JSON.stringify(l.id)}]`));assert(node.innerHTML.includes('Leçon réussie'))}
assert.equal(run('countDone()'),66);
run("beginQuiz(Array.from({length:6},()=>lessons[0]),false,false)");
for(let i=0;i<3;i++){run('quiz.played=true;quiz.selected=(q().target+1)%12;checkAnswer()');assert(!run('quiz.lastCorrect'));run('nextQuestion()')}
assert.equal(run('quiz.passed'),false);assert.equal(run('data.mistakes.n1.count'),3);
run('startReview()');for(let i=0;i<6;i++){run('quiz.played=true;quiz.selected=q().target;checkAnswer();nextQuestion()')}
assert.equal(run('mistakeCount()'),0);
let s=run('sanitize({xp:75,done:{n1:85},days:{"2026-12-29":75},correct:7,total:9})');assert.equal(s.xp,75);assert.equal(s.done.n1,85);assert.equal(s.correct,7);
for(let n=36;n<=87;n+=3)assert(fs.statSync(path.join(__dirname,`piano-${n}.mp3`)).size>5000);
assert(fs.existsSync(path.join(__dirname,'TimGM6mb.sf2')));
console.log('PASS:',generated,'generated questions; every one of 66 lessons rendered and completed; 3-life failure; revision; migration; 18 samples.');
run("view='keyboard';octave=4;render()");
assert(node.innerHTML.includes('Octave 4'));
assert.equal((node.innerHTML.match(/data-midi=/g)||[]).length,12);
run('changeOctave(1)');
assert(node.innerHTML.includes('Octave 5'));
assert(node.innerHTML.includes('data-midi="72"'));
run("beginQuiz(Array.from({length:6},()=>lessons.find(x=>x.id==='m8')),false,false)");
assert(node.innerHTML.includes('Octave 4')&&node.innerHTML.includes('Octave 5'));
assert.equal((node.innerHTML.match(/data-midi=/g)||[]).length,12);
run('quiz.sequence=[60];changeQuizOctave(1)');
assert.equal(run('quiz.sequence[0]'),60);
assert(node.innerHTML.includes('data-midi="72"'));
assert(!node.innerHTML.includes('data-midi="60"'));
run('changeQuizOctave(0)');
assert.equal(run('quiz.sequence.length'),1);
assert(node.innerHTML.includes('data-midi="60"'));
run("beginQuiz(Array.from({length:6},()=>lessons.find(x=>x.id==='h12')),false,false);quiz.played=true;quiz.selected=q().target;checkAnswer()");
assert(node.innerHTML.includes('Octave 3')&&node.innerHTML.includes('Octave 4'));
run('changeCorrectionOctave(0)');
assert(node.innerHTML.includes('data-midi="48"'));
assert(run('quiz.lastCorrect'));
console.log('PASS: portrait octave paging, register selection and correction do not reset answers.');
