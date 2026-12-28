"""Generate synchronized, non-musical brush, cloth and wooden sandal effects."""
from pathlib import Path
import numpy as np
from scipy.signal import butter, sosfilt
from scipy.io.wavfile import write

rate = 48000
mix = np.zeros(12 * rate)
rng = np.random.default_rng(106)

def place(frame, signal):
    start = round((frame - 1) * rate / 24)
    mix[start:start+len(signal)] += signal

def texture(frame, duration, band, gain, peak=.5, grain=0):
    t = np.arange(round(rate * duration)) / rate
    noise = sosfilt(butter(2, band, fs=rate, btype='bandpass', output='sos'),
                    rng.normal(size=len(t)))
    # Asymmetric rise and release. Irregular friction on the loaded brush.
    u = t / duration
    env = np.sin(np.pi/2 * np.minimum(u/peak, (1-u)/(1-peak)))**2
    roughness = np.interp(u, np.linspace(0,1,70), rng.uniform(.18,1.3,70))
    place(frame, gain * env * noise / np.std(noise) * (1-grain+grain*roughness))

def knock(frame, gain, pitch):
    t = np.arange(round(rate*.19))/rate
    hit = sum(np.sin(2*np.pi*freq*pitch*t)*np.exp(-decay*t)*amp
              for freq,decay,amp in [(144,25,.64),(493,46,.7),(936,63,.38),(2014,80,.22)])
    place(frame,gain*(hit+rng.normal(size=len(t))*.48*np.exp(-255*t))*(1-t/.19)**2)

texture(1,.82,[1150,7200],.031,.28,.9)
texture(1,.81,[240,700],.022,.34,.8)
texture(22,.56,[600,2600],.014)
for i in range(6):
    knock(54+i*.51,.012+i*.004,1.2-.046*i)
texture(55,.53,[180,2100],.029,.38,.6)
texture(61,.87,[83,570],.076,.51)
texture(66,16/24,[610,5400],.069,.32,.84)
texture(66,16/24,[210,870],.047,.42,.8)
for f in [72,75,80,84,89,93,98]:
    texture(f,.042,[850,1800],.045,.22)
knock(82,.052,1.65)
texture(82,.52,[300,4200],.034,.12,.44)
texture(98,.69,[450,2400],.019,.66,.77)
knock(113,.081,.87)
texture(113,1.34,[100,690],.064,.53)
texture(116,1.1,[700,3500],.024,.54,.44)
texture(130,.37,[110,850],.05,.68)
knock(139,.36,.89)
knock(139.85,.175,1.08)
texture(139,.23,[58,158],.083,.14)
texture(141,.61,[450,3400],.027,.29,.9)
texture(159,.54,[520,2800],.012,.31,.79)
texture(82,.91,[210,1820],.05,.17,.53)
texture(143,1.13,[220,1900],.054,.29,.4)
texture(151,1.0,[860,6210],.021,.44,.6)
assert np.all(mix[rate*8:] == 0)
write(Path(__file__).with_name('Foley.wav'), rate, (mix * 26500 / abs(mix).max()).astype(np.int16))
