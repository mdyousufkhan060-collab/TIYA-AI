// 🔒 Dec 18 2026 (owner: a customer wrote "Kapor" / "Ekhon 15 den free" and got an ENGLISH reply): our customers are in
// Bangladesh, so a reply is in Bangla unless the message is clearly English. Bengali letters → Bangla; Banglish
// (Bangla in English letters) → Bangla; only a plain English sentence → English. Own file; used by the free answers.
const BANGLISH = /\b(ami|amar|amra|apni|apnar|tumi|koto|kot|dam|ki|kivabe|kemne|keno|chai|cai|lagbe|korte|korbo|kori|parbo|pari|nibo|nite|din|den|dao|ekhon|akhon|ache|ase|nai|na|hobe|hoy|vai|bhai|apu|bon|dokan|kapor|jama|bebsa|bebsha|bajar|taka|tk|free\s*te|kintu|ar|r|ok\s*vai|thik|valo|bhalo|jabe|dekhan|dekhao|pathan|pathao|ase\s*ki)\b/i;
const ENGLISH = /\b(i|i'm|my|we|our|you|your|the|is|are|want|need|how|what|which|price|cost|please|can|do|does|would|like|have|website|business|shop|store|hello|hi)\b/i;

/** true = answer in Bangla */
export function replyBn(text: string): boolean {
  const t = String(text || "");
  if (!/^[\x00-\x7F\s]*$/.test(t)) return true; // Bengali letters (or any non-English script)
  if (BANGLISH.test(t)) return true;
  return !ENGLISH.test(t); // a single unknown word ("Kapor") → Bangla
}
