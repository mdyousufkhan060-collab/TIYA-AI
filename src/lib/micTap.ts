import { diag } from './voiceDiag';
/**
 * 🔒 Dec 11 2026 08:40 (owner: "মোবাইলে… একই কথা অনেকবার বলতে হয়… অনেকদিন ধরেই প্রবলেমটা সমাধান হচ্ছে না"): MIC TAP OFF
 * THE MAIN THREAD. The live voice read the mic with a ScriptProcessor, which runs on the page's main thread: on a phone,
 * while the stage / cards / chat animate, its callbacks came late and pieces of his voice were lost → Gemini heard
 * broken sound (his chat showed "বর বর ব বো…", Italian, Cyrillic). An AudioWorklet reads the mic on the audio thread
 * (the way Google's own Live API web demo does), so no piece is lost; it hands over the same 4096-sample blocks as before.
 * Any problem → the old ScriptProcessor, exactly as before. Own file; used by useTiyaLiveVoice.ts.
 */
const WORKLET = `class RoseMicTap extends AudioWorkletProcessor {
  constructor(){super();this.buf=new Float32Array(4096);this.n=0;}
  process(inputs){const ch=inputs[0]&&inputs[0][0];if(!ch)return true;
    for(let i=0;i<ch.length;i++){this.buf[this.n++]=ch[i];if(this.n===4096){this.port.postMessage(this.buf);this.buf=new Float32Array(4096);this.n=0;}}
    return true;}}
registerProcessor('rose-mic-tap', RoseMicTap);`;

export type MicTap = { disconnect(): void };

/** source → onBlock(4096 samples) every block; worklet first, ScriptProcessor if the device cannot */
export async function startMicTap(ctx: AudioContext, source: MediaStreamAudioSourceNode, onBlock: (raw: Float32Array) => void): Promise<MicTap> {
  const script = (why: string): MicTap => {
    const sp = ctx.createScriptProcessor(4096, 1, 1);
    sp.onaudioprocess = (ev) => onBlock(ev.inputBuffer.getChannelData(0));
    source.connect(sp);
    sp.connect(ctx.destination);
    diag.setup(why, ctx.sampleRate);
    return { disconnect: () => { try { sp.onaudioprocess = null; sp.disconnect(); } catch { /* gone */ } } };
  };
  try {
    if (!ctx.audioWorklet) throw new Error('no worklet');
    const url = URL.createObjectURL(new Blob([WORKLET], { type: 'application/javascript' }));
    await ctx.audioWorklet.addModule(url);
    URL.revokeObjectURL(url);
    const node = new AudioWorkletNode(ctx, 'rose-mic-tap', { numberOfInputs: 1, numberOfOutputs: 0, channelCount: 1 });
    // 🔒 Dec 11 2026 20:25 (owner PC: ball LISTENING, nothing heard — the check-up showed the worklet handing over pure
    // zeros on the Windows app): if the first ~3 s from the worklet are all exact zeros, it is dropped and the old
    // ScriptProcessor (which worked on PC for weeks) takes over at once. A real mic is never exactly 0 for 3 s.
    let blocks = 0; let anySound = false; let swapped: MicTap | null = null;
    node.port.onmessage = (e) => {
      const b = e.data as Float32Array;
      if (!anySound) {
        for (let i = 0; i < b.length; i++) if (b[i] !== 0) { anySound = true; break; }
        if (!anySound && ++blocks >= 35 && !swapped) {
          try { node.port.onmessage = null; source.disconnect(node); node.disconnect(); } catch { /* gone */ }
          swapped = script('worklet-zero→script');
          return;
        }
      }
      try { onBlock(b); } catch { /* one block */ }
    };
    source.connect(node);
    diag.setup('worklet', ctx.sampleRate);
    return { disconnect: () => { if (swapped) { swapped.disconnect(); return; } try { node.port.onmessage = null; source.disconnect(node); node.disconnect(); } catch { /* gone */ } } };
  } catch {
    return script('script');
  }
}
