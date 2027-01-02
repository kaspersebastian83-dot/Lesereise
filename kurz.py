import glob
from faster_whisper import WhisperModel
import subprocess, numpy as np
m=WhisperModel("medium",device="cpu",compute_type="int8",cpu_threads=4)
for p in sorted(glob.glob("kurz/*.mp3")):
    y=np.frombuffer(subprocess.run(["ffmpeg","-v","error","-i",p,"-f","f32le","-ac","1","-ar","16000","-"],capture_output=True,check=True).stdout,np.float32).copy()
    s,_=m.transcribe(y,language="de",beam_size=5,condition_on_previous_text=False); print("HEARD",p," ".join(x.text for x in s),flush=True)
