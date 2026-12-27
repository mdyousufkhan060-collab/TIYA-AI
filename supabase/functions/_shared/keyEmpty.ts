// 🔒 Dec 27 2026 11:10, 12:20. Own file. Our server's Gemini key ran out of its prepaid money (HTTP 402) while an advert was running and
// nobody was told. Now the database itself looks (_server_ai_watch, migration free_key_takes_over): no money → the SERVER AI switch goes
// OFF by itself, everybody runs on their own free key, the owner is told; money back → ON again. A 402 seen here only asks it to look NOW.
// deno-lint-ignore no-explicit-any
export async function noteKeyEmpty(db: any, _ownerId: string, status: number | undefined, message = ""): Promise<void> {
  try {
    if (status !== 402 && !/credits are depleted|billing/i.test(message)) return;
    await db.rpc("_server_ai_look_now");
  } catch { /* a notice never stops an answer */ }
}
