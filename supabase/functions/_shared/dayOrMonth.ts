// 🔒 Jan 2 2027 17:21 (owner: self-check on again; it found this): "প্রতিদিন না মাসিক?" gets its plain answer first, then the prices. The rule stood in planCard.ts / planWhy.ts,
// the small model forgot it, so code says it. Own file. Only when a day AND a month are in the question and the answer does not speak of the day yet.
const DAY = /প্রতিদিন|দিনে|দৈনিক|daily|per day|protidin/i, MONTH = /মাসে|মাসিক|monthly|per month|mas(e|ik)/i, MONEY = /টাকা|চার্জ|খরচ|দাম|কত|ভিত্তি|taka|tk|charge|koto|price/i;
export const dayOrMonth = (reply: string, ask: string, bangla: boolean): string =>
  bangla && reply && DAY.test(ask) && MONTH.test(ask) && MONEY.test(ask) && !/প্রতিদিন|দিন হিসেবে/.test(reply) ? `প্রতিদিন কোনো টাকা লাগে না, মাস হিসেবে।\n\n${reply}` : reply;
