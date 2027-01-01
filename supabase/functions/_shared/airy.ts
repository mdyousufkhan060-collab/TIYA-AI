// 🔒 Jan 1 2027 10:17: on a phone a block of 300 letters is not read. A long paragraph is cut after a full sentence into short ones; no word is changed.
// Lists, links and short answers stay as they are. Own file, MY ROSE BD's own inbox.
const MAX = 170;
export function airy(reply: string): string {
  // a sentence stuck behind a link gets its own line, so the link stays alone
  return String(reply || "").replace(/(https?:\/\/[^\s]+) +(?=[\u0980-\u09FF])/g, "$1\n\n").split("\n").map((line) => {
    if (line.length <= MAX || /^[\s]*[🔹✔️•🔥❌✅👉📌]|https?:\/\//u.test(line)) return line;
    const parts = line.match(/[^।?!]+[।?!]+["'”)]*\s*|[^।?!]+$/g) || [line], out: string[] = [""];
    for (const p of parts) { const last = out[out.length - 1]; if (last && (last + p).trim().length > MAX) out.push(p); else out[out.length - 1] = last + p; }
    return out.map((x) => x.trim()).filter(Boolean).join("\n\n");
  }).join("\n").replace(/\n{3,}/g, "\n\n").trim();
}
