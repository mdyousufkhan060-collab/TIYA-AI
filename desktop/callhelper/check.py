# 🔒 ROSE CALL: looks what is ready on this PC and writes it to check.txt (owner, Dec 27 2026 15:48). Changes nothing, sends nothing.
import importlib.util, pathlib, platform, subprocess, sys
HERE = pathlib.Path(__file__).resolve().parent
rows = []


def row(ok, name, more=""):
    rows.append(f"[{'OK' if ok else 'NO'}] {name}{': ' + more if more else ''}")


row(sys.version_info[:2] == (3, 12), "Python 3.12", platform.python_version())
row(True, "Windows", platform.version())
missing = [m for m in ("pyaudiowpatch", "websockets", "soxr", "numpy") if not importlib.util.find_spec(m)]
row(not missing, "Program parts", "missing " + ", ".join(missing) if missing else "all here")
if not missing:
    import pyaudiowpatch as pa
    p = pa.PyAudio()
    try:
        api = p.get_host_api_info_by_type(pa.paWASAPI)
        dev = [d for d in (p.get_device_info_by_index(i) for i in range(p.get_device_count())) if d["hostApi"] == api["index"]]
        row(any("cable input" in d["name"].lower() for d in dev), "VB-CABLE")
        spk, mic = (p.get_device_info_by_index(api[k])["name"] if api[k] >= 0 else "none" for k in ("defaultOutputDevice", "defaultInputDevice"))
        row("cable" not in spk.lower() and spk != "none", "Speaker (must be the laptop's own)", spk)
        row("cable output" in mic.lower(), "Microphone (must be CABLE Output)", mic)
    finally:
        p.terminate()
ps = r"""$k='{83DA6326-97A6-4088-9453-A1923F573B29} 15'
Get-PnpDevice -Class Bluetooth -PresentOnly -ErrorAction SilentlyContinue | Where-Object {$_.InstanceId -like 'BTHENUM\DEV_*'} | ForEach-Object {
 $c=(Get-PnpDeviceProperty -InstanceId $_.InstanceId -KeyName $k -ErrorAction SilentlyContinue).Data; "$($_.FriendlyName) | connected=$c" }
'---'
Get-PnpDevice -PresentOnly -ErrorAction SilentlyContinue | Where-Object {$_.InstanceId -like 'BTHENUM\{0000111F*' -or $_.InstanceId -like 'BTHENUM\{00001112*'} | ForEach-Object {$_.FriendlyName}"""
try:
    r = subprocess.run(["powershell", "-NoProfile", "-Command", "[Console]::OutputEncoding=[Text.Encoding]::UTF8;" + ps], capture_output=True, timeout=60).stdout.decode("utf8", "replace")
    a, _, b = r.partition("---")
    row(bool(a.strip()), "Bluetooth devices", " ; ".join(x.strip() for x in a.splitlines() if x.strip()) or "none")
    row(bool(b.strip()), "A phone that can give its calls to the PC", " ; ".join(x.strip() for x in b.splitlines() if x.strip()) or "none yet")
except Exception as e:  # noqa: BLE001
    row(False, "Bluetooth devices", type(e).__name__)
t = "\n".join(rows)
(HERE / "check.txt").write_text(t + "\n", encoding="utf8")
print(t)
