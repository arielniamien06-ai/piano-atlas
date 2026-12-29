"""Generate individual piano-note samples from TimGM6mb.sf2 using FluidSynth.
Requires Python 3, libfluidsynth and ffmpeg. No musical work or melody is used.
"""
from pathlib import Path
import ctypes as C, ctypes.util, subprocess, wave, tempfile, array
DIR=Path(__file__).parent
SF=DIR/'TimGM6mb.sf2'
lib=C.CDLL(ctypes.util.find_library('fluidsynth') or 'libfluidsynth.so.3')
def bind(name,ret,*args):
 f=getattr(lib,name); f.restype=ret; f.argtypes=args; return f
ptr=C.c_void_p; integer=C.c_int; string=C.c_char_p
new_settings=bind('new_fluid_settings',ptr)
setnum=bind('fluid_settings_setnum',integer,ptr,string,C.c_double)
setint=bind('fluid_settings_setint',integer,ptr,string,integer)
new_synth=bind('new_fluid_synth',ptr,ptr)
sfload=bind('fluid_synth_sfload',integer,ptr,string,integer)
select=bind('fluid_synth_program_select',integer,ptr,integer,integer,integer,integer)
on=bind('fluid_synth_noteon',integer,ptr,integer,integer,integer)
off=bind('fluid_synth_noteoff',integer,ptr,integer,integer)
write=bind('fluid_synth_write_s16',integer,ptr,integer,ptr,integer,integer,ptr,integer,integer)
sounds_off=bind('fluid_synth_all_sounds_off',integer,ptr,integer)
delete=bind('delete_fluid_synth',None,ptr)
del_settings=bind('delete_fluid_settings',None,ptr)
sr=44100; settings=new_settings(); setnum(settings,b'synth.sample-rate',sr);setnum(settings,b'synth.gain',0.9)
setint(settings,b'synth.reverb.active',0);setint(settings,b'synth.chorus.active',0)
synth=new_synth(settings);sid=sfload(synth,str(SF).encode(),1);assert sid>=0
assert select(synth,0,sid,0,0)==0
def render(n):
 b=(C.c_int16*(n*2))(); assert write(synth,n,b,0,2,b,1,2)==0
 return bytes(b)
for midi in range(36,88,3):
 sounds_off(synth,0);on(synth,0,midi,86)
 audio=render(int(sr*2.7));off(synth,0,midi);audio+=render(int(sr*0.4))
 with tempfile.NamedTemporaryFile(suffix='.wav') as tmp:
  with wave.open(tmp.name,'wb') as w: w.setnchannels(2);w.setsampwidth(2);w.setframerate(sr);w.writeframes(audio)
  subprocess.run(['ffmpeg','-hide_banner','-loglevel','error','-y','-i',tmp.name,'-ac','1','-ar','44100','-codec:a','libmp3lame','-b:a','80k',str(DIR/f'piano-{midi}.mp3')],check=True)
delete(synth);del_settings(settings)
