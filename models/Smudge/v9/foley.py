"""Stereo sound effects for Last Ferry. Run after restore.py with NumPy and SciPy."""
from pathlib import Path
import numpy as np
from scipy.signal import butter, sosfilt
from scipy.io.wavfile import read,write

here=Path(__file__).resolve().parent
rate,raw=read(here.parent/'v8/source/Foley.wav')
assert rate==48000 and len(raw)==rate*12
mono=raw.astype(float)/32768
mix=np.column_stack((mono,mono))*.71
rng=np.random.default_rng(92873)

def add(frame,signal,pan):
    start=round((frame-1)*rate/24)
    angle=(pan+1)*np.pi/4
    mix[start:start+len(signal)]+=signal[:,None]*[np.cos(angle),np.sin(angle)]

def texture(f,seconds,lo,hi,pan,amp):
    n=round(rate*seconds)
    x=sosfilt(butter(2,[lo,hi],fs=rate,btype='band',output='sos'),rng.normal(size=n))
    t=np.arange(n)/n
    env=np.sin(np.pi*t)**1.5*np.interp(t,np.linspace(0,1,39),rng.uniform(.42,1.25,39))
    add(f,amp*x*env/x.std(),pan)

# Canal wash and soft ticks of the first drops on wet stone.
for side in [-1,1]:
    texture(1,7.98,150,1750,side,.0034)
    texture(1,7.9,50,190,side,.005)
for frame,duration,pan,level in [(6,.34,.21,.037),(89,.78,-.4,.062),(114,.53,-.63,.032),(150,.64,-.52,.049),(171,.52,-.32,.02)]:
    texture(frame,duration,360,3600,pan,level*.27)
    for j in range(26):
        u=rng.uniform(0,1)
        n=int(rate*rng.uniform(.026,.105))
        t=np.arange(n)/rate
        a=2*np.pi*rng.uniform(470,3400)*t*(1+4*t)
        x=np.sin(a)*np.exp(-t*rate*6/n)*np.minimum(1,t*1480)
        add(frame+u*duration*24,x*level*(1-u),pan+rng.uniform(-.21,.21))
# Delayed water reflections across the canal. Keep the hold silent.
dry=mix.copy()
for offset,gain in [(.044,.125),(.093,.083),(.172,.051),(.241,.028)]:
    i=int(offset*rate)
    mix[i:]+=dry[:-i,::-1]*gain
mix[rate*8:]=0
mix[rate*8-2400:rate*8]*=np.linspace(1,0,2400)[:,None]
(here/'build').mkdir(exist_ok=True)
write(here/'build/Ferry.wav',rate,(mix*28200/np.max(np.abs(mix))).astype(np.int16))
