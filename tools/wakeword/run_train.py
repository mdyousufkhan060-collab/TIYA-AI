"""Runs openWakeWord's own train.py, with audio files read by soundfile (new torchaudio needs torchcodec/ffmpeg).
Usage: python run_train.py --training_config rose.yaml --augment_clips --train_model"""
import runpy, sys, types
import soundfile as sf, torch, torchaudio

def _load(path, frame_offset=0, num_frames=-1, *a, **k):
    x, sr = sf.read(str(path), dtype="float32", always_2d=True, start=int(frame_offset),
                    frames=int(num_frames) if num_frames and num_frames > 0 else -1)
    return torch.from_numpy(x.T.copy()), sr

def _info(path, *a, **k):
    i = sf.info(str(path))
    return types.SimpleNamespace(num_frames=i.frames, sample_rate=i.samplerate, num_channels=i.channels)

_export = torch.onnx.export
def _export_old(*a, **k):  # classic exporter (no onnxscript needed), same .onnx format as openWakeWord's models
    k.setdefault("dynamo", False)
    return _export(*a, **k)
torch.onnx.export = _export_old
torchaudio.load = _load
torchaudio.info = _info
sys.argv = ["openwakeword.train"] + sys.argv[1:]
runpy.run_module("openwakeword.train", run_name="__main__")
