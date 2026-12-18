// Meta's one-time webhook check word: the FB_VERIFY_TOKEN secret, or the word set in the Meta app (Dec 18 2026: moved here from index.ts).
export const VERIFY = Deno.env.get("FB_VERIFY_TOKEN") || "rose_myrosebd_inbox";
