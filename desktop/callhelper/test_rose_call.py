# A pretend Google: checks the talk without a phone, a key or the internet.  python test_rose_call.py
import asyncio, base64, datetime, json, threading, time
import numpy as np, websockets
import rose_call as R

assert R.good_number("01719188777") == R.good_number("+880 1719-188777") == R.good_number("০১৭১৯১৮৮৭৭৭") == "+8801719188777"
assert not any(R.good_number(x) for x in ("999", "16247", "0212345678", "017191887", "+14155550100", "", "01219188777"))
assert R.calling_time(datetime.datetime(2026, 12, 27, 9)) and not R.calling_time(datetime.datetime(2026, 12, 27, 21)) and not R.calling_time(datetime.datetime(2026, 12, 27, 3))
tone = lambda hz, rate, s: np.sin(2 * np.pi * hz * np.arange(int(rate * s)) / rate).astype(np.float32) * .5
peak = lambda x, rate: abs(np.fft.rfftfreq(len(x), 1 / rate)[np.argmax(np.abs(np.fft.rfft(x)))])
for rate in (44100, 48000):  # her ears: right pitch, right speed, silence when nothing plays
    h = R.ToGoogle(rate, 2)
    for c in np.array_split(tone(440, rate, 1), 40): h.feed(np.repeat(c, 2).tobytes())
    got = np.concatenate([np.frombuffer(h.take(), "<i2") for _ in range(9)])
    assert abs(peak(got, 16000) - 440) < 3, peak(got, 16000)
    for _ in range(3): last = h.take()
    assert len(last) == 3200 and not np.frombuffer(last, "<i2").any()
o = R.ToPhone(); pcm = (tone(300, 24000, 1) * 32767).astype("<i2").tobytes()
for i in range(0, len(pcm), 4800): o.feed(pcm[i:i + 4800])
y = np.frombuffer(b"".join(o.pull(960) for _ in range(40)), np.float32)[::2]; assert abs(peak(y, 48000) - 300) < 3
o.cut(); assert not np.frombuffer(o.pull(960), np.float32).any()

seen = {"audio": 0, "setup": None, "note": 0}
async def google(ws):
    seen["setup"] = json.loads(await ws.recv()); await ws.send(json.dumps({"setupComplete": {}}))
    async for m in ws:
        r = json.loads(m)["realtimeInput"]
        if "text" in r:
            seen["note"] += 1
            await ws.send(json.dumps({"serverContent": {"modelTurn": {"parts": [{"inlineData": {"data": base64.b64encode(pcm).decode()}}]}, "outputTranscription": {"text": "আসসালামু আলাইকুম"}}}))
            await ws.send(json.dumps({"serverContent": {"turnComplete": True}}))
        else:
            seen["audio"] += 1; assert len(base64.b64decode(r["audio"]["data"])) == 3200
            if seen["audio"] == 5: await ws.send(json.dumps({"serverContent": {"inputTranscription": {"text": "জি বলুন"}, "interrupted": True}}))
async def run(stop_after=None, limit=1.2, srv=google):
    async with websockets.serve(srv, "127.0.0.1", 8799):
        h, o, st, log = R.ToGoogle(48000, 2), R.ToPhone(), threading.Event(), []
        if stop_after: threading.Timer(stop_after, st.set).start()
        t = time.monotonic(); why = await R.talk("ws://127.0.0.1:8799", "x", h, o, st, say=lambda *_: None, max_seconds=limit, log=log)
        return why, time.monotonic() - t, log, o
why, took, log, o = asyncio.run(run())
assert why == "time is over" and 1 < took < 4 and seen["note"] == 1 and 9 <= seen["audio"] <= 14, (why, took, seen)
assert log == [("MIRA", "আসসালামু আলাইকুম"), ("PERSON", "জি বলুন")] and o.q.empty(), log
assert seen["setup"]["setup"]["model"] == "models/gemini-3.8-live"
why, took, *_ = asyncio.run(run(stop_after=.4, limit=20)); assert why == "stopped by him" and took < 3, (why, took)
async def rude(ws):
    await ws.recv(); await ws.send(json.dumps({"setupComplete": {}})); await ws.recv(); await ws.close(1011, "busy AQ.secretsecretsecret")
why, took, *_ = asyncio.run(run(limit=20, srv=rude)); assert "broke" in why and "secret" not in why, why
b = (R.HERE / "brain.txt").read_text(encoding="utf8"); assert "এআই" in b and "1,500" in b
b = (R.HERE / "brain-shop.txt").read_text(encoding="utf8"); assert all(x in b for x in ("এআই", "1,500", "01719188777", "চার-পাঁচটা", "NEVER"))
k = "AIza" + "x" * 35
assert R.clean_key("\x16 " + k + "\r\n") == R.clean_key(f'"{k}"') == k and not R.clean_key("\x16") and not R.clean_key("01777885978") and not R.clean_key(None)
a = "AQ." + "Ab8_-" * 9
assert R.clean_key(k + k) == R.clean_key(k + "\nGemini API Key") == k and R.clean_key(a + a) == R.clean_key(a + " name") == R.clean_key("\x16" + a) == a
print("ROSE CALL: all checks passed")
