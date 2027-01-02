# The price last (Jan 2 2027, owner 19:17, OK 19:21)
- What: "দাম কত" → what they get (words of their own goods), 7 free days, ONE month's price last, one easy question. All lengths only when asked for, or when the price is asked again. Nobody asked about money → no month price. "অনেক টাকা" → no list, no arguing.
- Files: supabase/functions/_shared/priceLast.ts (+test), planCard.ts ([[ASK]]), tapTalk.ts (COURAGE 3), ourMira.ts (3 lines); rule 10 of business_rules; mira_golden p_ask.
- Before (Dec 25-31): price + plan names first: 2 of 9 wrote again; free days first, then price and "what do you sell": 6 of 7. Count again on Jan 9.
- The 1-year offer is no longer in the first price answer; it is in the list of all lengths.
- Test: npx tsx …/priceLast.test.ts; mira-test. Undo: put [[ALL]] back in planCard.ts cardRule and take priceLast( out of ourMira.ts.
