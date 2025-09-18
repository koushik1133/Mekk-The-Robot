
from pathlib import Path
import sys, subprocess, tempfile, time, warnings, os
import yaml
import sounddevice as sd
import soundfile as sf

warnings.filterwarnings("ignore")
os.environ.setdefault("CT2_FORCE_CPU", "1")
os.environ.setdefault("CT2_VERBOSE", "0")
os.environ.setdefault("KMP_WARNINGS", "0")

DEFAULT_SR = 48000 
MENU = (
    "[1] Robot repeat what you say (STT → TTS)\n"
    "[2] Robot print what you say   (STT only)\n"
    "[3] Say a line (TTS only)\n"
    "[4] Mic check (record 3s → play)\n"
    "[5] Exit\n> "
)

def load_cfg():
    cfg = {
        "exec": {
            "piper_path": "tools/piper/piper.exe",
            "ffmpeg_path": "tools/ffmpeg/ffmpeg.exe",
        },
        "tts": {"voice_model": "tools/piper/models/en_US-lessac-medium.onnx"},
        "stt": {"model_size": "base.en", "compute_type": "int8", "device": "cpu"},
        "audio": {"input_device": "default", "output_device": "default", "samplerate": DEFAULT_SR},
    }
    p = Path("config.yaml")
    if p.exists():
        try:
            user = yaml.safe_load(p.read_text(encoding="utf-8")) or {}
            for k, v in user.items():
                if isinstance(v, dict) and k in cfg:
                    cfg[k].update(v)
                else:
                    cfg[k] = v
        except Exception:
            pass
    return cfg

def must(path, label) -> Path:
    p = Path(path)
    if not p.exists():
        raise FileNotFoundError(f"{label} not found at {p.resolve()}")
    return p.resolve()

def ffplay_from(ffmpeg_path: Path) -> Path | None:
    if not ffmpeg_path.exists():
        return None
    p = ffmpeg_path.with_name("ffplay.exe")
    return p if p.exists() else None

def piper_tts_to_file(piper_exe: Path, voice_model: Path, text: str) -> Path:
    sidecar = voice_model.with_suffix(voice_model.suffix + ".json")
    if not sidecar.exists():
        raise FileNotFoundError(f"Missing voice metadata next to {voice_model.name}: {sidecar.name}")
    out = Path(tempfile.gettempdir()) / f"piper_{int(time.time()*1000)}.wav"
    cmd = [str(piper_exe), "--model", str(voice_model), "--output_file", str(out)]
    subprocess.run(cmd, input=text.encode("utf-8"),
                   stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, check=True)
    return out

def play_wav(path: Path, cfg, ffplay: Path | None):
    if ffplay:
        subprocess.run([str(ffplay), "-nodisp", "-autoexit", "-loglevel", "quiet", str(path)],
                       stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, check=True)
        return
    out = cfg["audio"].get("output_device", "default")
    if out != "default":
        try:
            out = int(out)
            cur = sd.default.device or (None, None)
            sd.default.device = (cur[0], out)
        except Exception:
            pass
    data, sr = sf.read(path, dtype="float32")
    sd.default.samplerate = sr
    sd.play(data, sr); sd.wait()

def record(seconds: float, cfg) -> Path:
    candidates = []
    cfg_sr = int(cfg["audio"].get("samplerate", DEFAULT_SR))
    for sr in (cfg_sr, 48000, 44100, 16000):
        if sr not in candidates:
            candidates.append(sr)

    inp = cfg["audio"].get("input_device", "default")
    if inp != "default":
        try:
            inp = int(inp)
            cur = sd.default.device or (None, None)
            sd.default.device = (inp, cur[1])
        except Exception:
            pass

    last_err = None
    for sr in candidates:
        try:
            sd.default.samplerate = sr
            audio = sd.rec(int(sr * seconds), samplerate=sr, channels=1, dtype="float32")
            sd.wait()
            out = Path(tempfile.gettempdir()) / f"mic_{int(time.time()*1000)}.wav"
            sf.write(out, audio, sr)
            return out
        except Exception as e:
            last_err = e
            continue
    raise last_err or RuntimeError("Could not open input stream at common samplerates")

_MODEL = None
def whisper_transcribe(wav: Path, cfg) -> str:
    global _MODEL
    from faster_whisper import WhisperModel
    if _MODEL is None:
        _MODEL = WhisperModel(
            cfg["stt"]["model_size"],
            device=cfg["stt"].get("device", "cpu"),
            compute_type=cfg["stt"]["compute_type"],
        )
    segs, _info = _MODEL.transcribe(str(wav), vad_filter=True, beam_size=1,
                                    temperature=0.0, language="en")
    return "".join(s.text for s in segs).strip()

def act_repeat(cfg, piper, voice, ffplay):
    print("Speak after the beep…")
    try:
        import winsound; winsound.Beep(880, 140)
    except Exception:
        pass
    rec = record(4.0, cfg)
    text = whisper_transcribe(rec, cfg)
    if not text:
        print("(heard nothing)")
        return
    print(f"You said: {text}")
    say = piper_tts_to_file(piper, voice, f"You said: {text}")
    play_wav(say, cfg, ffplay)

def act_print(cfg, piper, voice, ffplay):
    print("Speak after the beep…")
    try:
        import winsound; winsound.Beep(880, 140)
    except Exception:
        pass
    rec = record(4.0, cfg)
    text = whisper_transcribe(rec, cfg)
    print(f"Transcript: {text or '(empty)'}")

def act_tts_only(cfg, piper, voice, ffplay):
    try:
        line = input("Type what the robot should say: ").strip()
    except EOFError:
        line = ""
    if not line:
        line = "Hello from your robot."
    say = piper_tts_to_file(piper, voice, line)
    play_wav(say, cfg, ffplay)

def act_mic_check(cfg, piper, voice, ffplay):
    print("Recording 3 seconds…")
    rec = record(3.0, cfg)
    play_wav(rec, cfg, ffplay)
    print("(played back)")

def main():
    cfg = load_cfg()
    piper = must(cfg["exec"]["piper_path"], "Piper executable")
    voice = must(cfg["tts"]["voice_model"], "Piper voice (.onnx)")
    ffmpeg = Path(cfg["exec"]["ffmpeg_path"])
    ffplay = ffplay_from(ffmpeg)

    actions = {
        "1": act_repeat,
        "2": act_print,
        "3": act_tts_only,
        "4": act_mic_check,
        "5": lambda *_: sys.exit(0),
    }

    while True:
        try:
            choice = input(MENU).strip()
        except EOFError:
            choice = "5"
        fn = actions.get(choice)
        if not fn:
            print("Choose 1–5.")
            continue
        try:
            fn(cfg, piper, voice, ffplay)
        except FileNotFoundError as e:
            print(f"[missing] {e}")
        except subprocess.CalledProcessError as e:
            print(f"[tool error] {e}")
        except Exception as e:
            print(f"[error] {e}")

if __name__ == "__main__":
    main()
