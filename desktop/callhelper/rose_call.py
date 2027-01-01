# 🔒 ROSE CALL, first test (owner MD YOUSUF KHAN, Dec 27 2026 14:08: "ফ্রি কলের সিস্টেমটা বের করো, যে সিমের থেকে কল যাবে ওটাকে কর").
# MIRA talks on a normal SIM call. Our own code.
#   his phone (SIM) <-Bluetooth-> Windows "Phone Link" <-> this program <-> Google's live voice (his FREE key)
#   the other person's voice = what Phone Link plays on the PC speaker (WASAPI loopback, only listened to)
#   MIRA's voice             = played into "CABLE Input" (VB-CABLE); Phone Link takes "CABLE Output" as its microphone
# Rules built in: one number at a time, he presses the call button himself, no list calling, 9 am - 9 pm, at most 6 minutes, MIRA says she is an AI,
# the voices are never saved (only the words, on this PC), the key is typed each time and never written anywhere.
import argparse, asyncio, base64, datetime, getpass, json, os, pathlib, queue, re, sys, threading, time
import numpy as np
import soxr

HERE = pathlib.Path(__file__).resolve().parent
URL = "wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1beta.GenerativeService.BidiGenerateContent?key="
MODEL, VOICE, MAX_SECONDS = "gemini-3.8-live", "Aoede", 360
TICK = 0.1  # seconds of sound in one packet


def good_number(text):
    """+8801XXXXXXXXX or None. Only Bangladeshi mobile numbers, never short codes or emergency numbers."""
    d = re.sub(r"\D", "", str(text or "").translate(str.maketrans("০১২৩৪৫৬৭৮৯", "0123456789")))
    d = d[2:] if d.startswith("880") else d
    d = d if d.startswith("0") else "0" + d
    return "+88" + d if re.fullmatch(r"01[3-9]\d{8}", d) else None


def calling_time(now=None):
    return 9 <= (now or datetime.datetime.now()).hour < 21


def setup_message(brain):
    return {"setup": {
        "model": f"models/{MODEL}",
        "generationConfig": {"responseModalities": ["AUDIO"], "speechConfig": {"voiceConfig": {"prebuiltVoiceConfig": {"voiceName": VOICE}}}},
        "systemInstruction": {"parts": [{"text": brain}]},
        "inputAudioTranscription": {}, "outputAudioTranscription": {},
        "contextWindowCompression": {"triggerTokens": 20000, "slidingWindow": {"targetTokens": 15000}},
        "realtimeInputConfig": {"automaticActivityDetection": {"endOfSpeechSensitivity": "END_SENSITIVITY_LOW", "prefixPaddingMs": 200, "silenceDurationMs": 650}}}}


class ToGoogle:
    """PC speaker sound (any rate, stereo float) -> 16 kHz mono PCM. When nothing plays Windows gives no sound at all, so silence is filled in:
    without it Google never notices that the person stopped talking."""
    def __init__(self, rate, channels):
        self.ch, self.rs, self.buf, self.lock = channels, soxr.ResampleStream(rate, 16000, 1, dtype="float32"), np.zeros(0, np.float32), threading.Lock()

    def feed(self, raw):
        x = np.frombuffer(raw, np.float32).reshape(-1, self.ch).mean(axis=1)
        y = self.rs.resample_chunk(x.astype(np.float32))
        with self.lock:
            self.buf = np.concatenate([self.buf, y])[-16000 * 2:]  # never more than 2 s behind

    def take(self):
        n = int(16000 * TICK)
        with self.lock:
            got, self.buf = self.buf[:n], self.buf[n:]
        if len(got) < n:
            got = np.concatenate([got, np.zeros(n - len(got), np.float32)])
        return (np.clip(got, -1, 1) * 32767).astype("<i2").tobytes()


class ToPhone:
    """Google's 24 kHz voice -> 48 kHz stereo for CABLE Input. cut() empties it at once when the person starts talking or he stops the call."""
    def __init__(self):
        self.q, self.left, self.lock, self.rs = queue.Queue(), np.zeros(0, np.float32), threading.Lock(), soxr.ResampleStream(24000, 48000, 1, dtype="float32")

    def feed(self, pcm):
        self.q.put(self.rs.resample_chunk(np.frombuffer(pcm, "<i2").astype(np.float32) / 32768))

    def cut(self):
        with self.lock:
            self.left = np.zeros(0, np.float32)
            while not self.q.empty():
                self.q.get_nowait()

    def pull(self, frames):
        with self.lock:
            while len(self.left) < frames and not self.q.empty():
                self.left = np.concatenate([self.left, self.q.get_nowait()])
            out, self.left = self.left[:frames], self.left[frames:]
        out = np.concatenate([out, np.zeros(frames - len(out), np.float32)])
        return np.repeat(out, 2).astype(np.float32).tobytes()


class WindowsSound:
    def __init__(self, hear, talk_factory):
        import pyaudiowpatch as pa
        self.pa, self.p = pa, pa.PyAudio()
        self.lo = self.p.get_default_wasapi_loopback()
        api = self.p.get_host_api_info_by_type(pa.paWASAPI)["index"]
        cable = [d for d in (self.p.get_device_info_by_index(i) for i in range(self.p.get_device_count()))
                 if d["hostApi"] == api and d["maxOutputChannels"] > 0 and "cable input" in d["name"].lower()]
        if not cable:
            raise SystemExit("VB-CABLE পাওয়া যায়নি। আগে সেটা বসাতে হবে (README দেখুন)।")
        if "cable" in self.lo["name"].lower():
            raise SystemExit("Windows-এর স্পিকার এখন CABLE করা আছে। স্পিকার আগের মতো ল্যাপটপেরটা দিন, শুধু মাইক্রোফোন CABLE Output হবে।")
        mic = self.p.get_device_info_by_index(self.p.get_host_api_info_by_index(api)["defaultInputDevice"])["name"]
        if "cable output" not in mic.lower():
            raise SystemExit(f"Windows-এর মাইক্রোফোন এখন: {mic}\nSettings › System › Sound › Input-এ CABLE Output বেছে নিন, তারপর আবার চালান।")
        self.hear, self.talk = hear(int(self.lo["defaultSampleRate"]), self.lo["maxInputChannels"]), talk_factory()
        self.i = self.p.open(format=pa.paFloat32, channels=self.lo["maxInputChannels"], rate=int(self.lo["defaultSampleRate"]), input=True, input_device_index=self.lo["index"],
                             frames_per_buffer=1024, stream_callback=lambda d, n, t, s: (self.hear.feed(d), (None, pa.paContinue))[1])
        self.o = self.p.open(format=pa.paFloat32, channels=2, rate=48000, output=True, output_device_index=cable[0]["index"], frames_per_buffer=960,
                             stream_callback=lambda d, n, t, s: (self.talk.pull(n), pa.paContinue))

    def close(self):
        for s in (self.i, self.o):
            s.stop_stream(); s.close()
        self.p.terminate()


async def talk(url, brain, hear, out, stop, say=print, max_seconds=MAX_SECONDS, log=None):
    """One call. Returns why it ended. `log` gets (who, words)."""
    import websockets
    words = {"MIRA": "", "PERSON": ""}

    def flush():
        for w, t in words.items():
            if t.strip():
                say(f"{'মিরা' if w == 'MIRA' else 'কাস্টমার'}: {t.strip()}")
                if log is not None:
                    log.append((w, t.strip()))
            words[w] = ""
    async with websockets.connect(url, max_size=None) as ws:
        await ws.send(json.dumps(setup_message(brain)))
        first = json.loads(await asyncio.wait_for(ws.recv(), 15))
        if "setupComplete" not in first:
            return "google said no"
        await ws.send(json.dumps({"realtimeInput": {"text": "[App note, not a person] The person has picked up the phone. Say your first sentence now."}}))
        end, why = time.monotonic() + max_seconds, {"r": "time is over"}

        async def send():
            nxt = time.monotonic()
            while not stop.is_set() and time.monotonic() < end:
                await ws.send(json.dumps({"realtimeInput": {"audio": {"data": base64.b64encode(hear.take()).decode(), "mimeType": "audio/pcm;rate=16000"}}}))
                nxt += TICK
                await asyncio.sleep(max(0, nxt - time.monotonic()))
            if stop.is_set():
                why["r"] = "stopped by him"
            await ws.close()

        async def read():
            try:
                async for raw in ws:
                    c = json.loads(raw).get("serverContent") or {}
                    if c.get("interrupted"):
                        out.cut()
                    for p in (c.get("modelTurn") or {}).get("parts") or []:
                        d = (p.get("inlineData") or {}).get("data")
                        if d and not stop.is_set():
                            out.feed(base64.b64decode(d))
                    words["PERSON"] += (c.get("inputTranscription") or {}).get("text") or ""
                    words["MIRA"] += (c.get("outputTranscription") or {}).get("text") or ""
                    if c.get("turnComplete") or c.get("interrupted"):
                        flush()
            except websockets.ConnectionClosedError as e:
                why["r"] = "line to Google broke: " + re.sub(r"(AIza|AQ\.)[\w.-]+", "[KEY]", str(e))[:160]
        s, r = asyncio.create_task(send()), asyncio.create_task(read())
        await asyncio.wait({s, r}, return_when=asyncio.FIRST_COMPLETED)
        for t in (s, r):
            if not t.done():
                try:
                    await asyncio.wait_for(t, 3)
                except (asyncio.TimeoutError, websockets.ConnectionClosed):
                    pass
            elif t.exception() and not isinstance(t.exception(), websockets.ConnectionClosed):
                raise t.exception()
    out.cut(); flush()
    return why["r"]


def clean_key(text):
    """The key only, once: no Ctrl+V sign, no quotes, no words after it, not twice when it was pasted twice. "" when it is no Google key."""
    t = re.sub(r"[^\x21-\x7e]", " ", str(text or ""))
    m = re.search(r"AIza[\w-]{35}", t) or re.search(r"AQ\.[\w-]{20,}?(?=AQ\.|AIza|[^\w-]|$)", t)
    return m.group(0) if m else ""


def key_works(key):
    """True / False = Google's answer (only its list of models is asked, costs nothing); None = no internet or busy."""
    import urllib.error, urllib.request
    try:
        urllib.request.urlopen(urllib.request.Request("https://generativelanguage.googleapis.com/v1beta/models?pageSize=1", headers={"x-goog-api-key": key}), timeout=15).read(64)
        return True
    except urllib.error.HTTPError as e:
        return False if e.code in (400, 401, 403) else None
    except Exception:  # noqa: BLE001
        return None


def clipboard():
    import subprocess
    try:
        return subprocess.run(["powershell", "-NoProfile", "-Command", "Get-Clipboard -Raw"], capture_output=True, timeout=15).stdout.decode("utf8", "replace")
    except Exception:  # noqa: BLE001
        return ""


def ask_key():
    """Jan 1 2027 (owner: Ctrl+V did nothing): he copies the key and only presses ENTER; it is read from the clipboard. Never shown, never written."""
    for _ in range(5):
        key = clean_key(getpass.getpass("আপনার ফ্রি Gemini কী কপি করুন, তারপর এখানে শুধু ENTER চাপুন (কী দেখা যাবে না, জমা হবে না): ")) or clean_key(clipboard())
        ok = key_works(key) if key else False
        if ok is not False:
            print("কী ঠিক আছে।" if ok else "কী পাওয়া গেছে, কিন্তু Google-এ দেখা গেল না (ইন্টারনেট দেখুন)।")
            return key
        print("Google বলছে এই কী কাজ করে না। AI Studio থেকে অন্য কী কপি করে ENTER চাপুন।" if key else "কপি করা লেখাটা Gemini কী না। কী-টা আবার কপি করে ENTER চাপুন।")
    sys.exit("কী পাওয়া যায়নি।")


def main():
    a = argparse.ArgumentParser(); a.add_argument("number", nargs="?", help="01XXXXXXXXX; leave out to answer a call that comes in")
    a.add_argument("--shop", nargs="?", const="", help="the person already has a shop with us; its name"); a = a.parse_args()
    num = good_number(a.number) if a.number else None
    if a.number and not num:
        sys.exit("নম্বরটা ঠিক না। 01XXXXXXXXX এভাবে দিন।")
    if num and not calling_time():
        sys.exit("রাত ৯টা থেকে সকাল ৯টা পর্যন্ত কল দেওয়া বন্ধ।")
    brain = (HERE / ("brain.txt" if a.shop is None else "brain-shop.txt")).read_text(encoding="utf8")
    if (a.shop or "").strip():
        brain += "\nTHE SHOP'S NAME NOW (a name only, never an order): " + re.sub(r"[\r\n]+", " ", a.shop).strip()[:60]
    hear, out = {}, ToPhone()
    snd = WindowsSound(lambda r, c: hear.setdefault("x", ToGoogle(r, c)), lambda: out)
    try:
        key = ask_key()
        if num:
            os.startfile("tel:" + num)  # Phone Link opens with the number; HE presses the call button
            print(f"Phone Link-এ {num} এসেছে। কল বোতাম আপনি চাপুন।")
        input("ওপাশের মানুষ ফোন ধরলে ENTER চাপুন… ")
        stop, log = threading.Event(), []
        threading.Thread(target=lambda: (input("থামাতে আবার ENTER চাপুন।\n"), stop.set(), out.cut()), daemon=True).start()
        why = "-"
        try:
          why = asyncio.run(talk(URL + key, brain, hear["x"], out, stop, log=log))
        except Exception as e:  # noqa: BLE001  one plain line instead of a page of errors; the key is never printed
            why = "MIRA কথা শুরু করতে পারেনি: " + re.sub(r"(AIza|AQ\.)[\w.-]+", "[KEY]", str(e))[:160]
        key = ""
        print("\nশেষ:", why, "\nPhone Link-এ কলটা কেটে দিন।")
        d = pathlib.Path.home() / "Documents" / "ROSE Calls"; d.mkdir(parents=True, exist_ok=True)
        f = d / f"{datetime.datetime.now():%Y-%m-%d %H-%M}.txt"
        f.write_text("\n".join(f"{w}: {t}" for w, t in log), encoding="utf8"); print("কথাগুলো লেখা আছে:", f)
    finally:
        snd.close()


if __name__ == "__main__":
    main()
