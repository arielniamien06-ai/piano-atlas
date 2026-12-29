/* Sampled piano: TimGM6mb.sf2, see SOUND-LICENSE.txt and GPL-2.txt. */
'use strict';
const PianoAudio=(()=>{
 const roots=Array.from({length:18},(_,i)=>36+3*i),bytes=new Map(),buffers=new Map();
 let ctx,master,voices=[],timers=[],generation=0,volume=.65;
 function fetchSample(n){if(!bytes.has(n)){const p=fetch('./piano-'+n+'.mp3').then(r=>{if(!r.ok)throw Error('Sample unavailable');return r.arrayBuffer()});p.catch(()=>bytes.delete(n));bytes.set(n,p)}return bytes.get(n)}
 // Fetch nearby samples before the first tap but create/resume the audio context
 // synchronously in a user gesture, including on iOS Safari.
 [48,51,54,57,60,63,66,69,72,75,78,81].forEach(n=>fetchSample(n).catch(()=>{}));
 async function unlock(){if(!ctx){const A=window.AudioContext||window.webkitAudioContext;if(!A)throw Error('Web Audio non disponible');ctx=new A();master=ctx.createGain();const comp=ctx.createDynamicsCompressor();comp.threshold.value=-16;comp.ratio.value=5;master.connect(comp);comp.connect(ctx.destination)}if(ctx.state!=='running')await ctx.resume();if(ctx.state!=='running')throw Error('Audio non activé');master.gain.value=volume*.8;return true}
 const nearest=n=>roots.reduce((a,b)=>Math.abs(b-n)<Math.abs(a-n)?b:a,roots[0]);
 async function buffer(n){if(!buffers.has(n)){const p=fetchSample(n).then(a=>new Promise((resolve,reject)=>ctx.decodeAudioData(a.slice(0),resolve,reject)));p.catch(()=>buffers.delete(n));buffers.set(n,p)}return buffers.get(n)}
 function stop(){generation++;voices.forEach(v=>{try{v.stop()}catch(e){}});voices=[];timers.forEach(clearTimeout);timers=[];document.querySelectorAll('.playing,.sounding').forEach(e=>e.classList.remove('playing','sounding'))}
 function vol(v){volume=v;if(master)master.gain.value=v*.8}
 function synthVoice(n,t,d){let o=ctx.createOscillator(),gain=ctx.createGain();o.frequency.value=440*2**((n-69)/12);o.type='triangle';gain.gain.setValueAtTime(.0001,t);gain.gain.exponentialRampToValueAtTime(.15,t+.015);gain.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(gain);gain.connect(master);o.start(t);o.stop(t+d+.03);voices.push(o);o.onended=()=>{voices=voices.filter(v=>v!==o);o.disconnect();gain.disconnect()}}
 function voice(n,b,t,d,level=1){if(!b){synthVoice(n,t,d);return}const s=ctx.createBufferSource(),g=ctx.createGain();s.buffer=b;s.playbackRate.value=2**((n-nearest(n))/12);g.gain.setValueAtTime(level,t);g.gain.setValueAtTime(level,Math.max(t,t+d-.13));g.gain.linearRampToValueAtTime(0,t+d);s.connect(g);g.connect(master);s.start(t);s.stop(t+d+.025);voices.push(s);s.onended=()=>{voices=voices.filter(v=>v!==s);s.disconnect();g.disconnect()}}
 // Events are {notes:[midi...], time:seconds, duration:seconds, level?}.
 async function play(events,{replace=true,onEvent,onEnd}={}){if(replace)stop();const token=generation;try{await unlock()}catch{return {ok:false,missing:false}}let missing=false;let n=[...new Set(events.flatMap(e=>e.notes))];let paired=await Promise.all(n.map(async m=>{try{return [m,await buffer(nearest(m))]}catch{missing=true;return [m,null]}}));if(token!==generation)return {ok:false,cancelled:true};let bank=new Map(paired),start=ctx.currentTime+.055,end=0;events.forEach((e,i)=>{const dur=e.duration||.8;end=Math.max(end,e.time+dur);e.notes.forEach(m=>voice(m,bank.get(m),start+e.time,dur,(e.level??1)/Math.sqrt(e.notes.length)));if(onEvent)timers.push(setTimeout(()=>onEvent(e,i),(e.time+.055)*1000))});if(onEnd)timers.push(setTimeout(onEnd,(end+.06)*1000));return {ok:true,missing}}
 return {play,stop,unlock,vol};
})();
