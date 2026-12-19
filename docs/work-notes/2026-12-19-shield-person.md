# Order Shield: one person, many numbers (Dec 19 2026)

The owner approved order_shield_mockup_2 and asked for the same information in order EDIT › FRAUD CHECK. No new bars or buttons were added: everything sits inside the existing Order Shield bars.

## What changed

### Database (migration `20261219_shield_person.sql`)
- `store_order_checks.hw`: the phone code.
- `_shield_net(ip)`: the network area, meaning the first 2 parts of an IPv4 address or the first 3 parts of an IPv6 address.
- `_shield_bad(text)`: a narrow list of Bangla, Banglish and English bad words.
- `_shield_defaults`: new keys `hw_check`, `rival`, `rival_phones` (3), `bad_words`, `block_person`. `vpn` is now true.
  - Every existing shop's saved `vpn` setting was set to true, on the owner's instruction.
- `_shield_score`: new parameter `p_hw`. It now does the following:
  - **Phone-ID block.** A blocklist entry `device = 'hw:<code>@<net>'` blocks that phone in that network area.
  - **Same phone as a blocked buyer (1b).** A device code, or hw plus network area, links this order to a blocked phone or Gmail, and the order is stopped.
  - **Bad words (2a).** Bad words in the name or address stop the order. The second time, the phone is blocked forever ("NAIRA auto").
  - **Rival (2c).** 3 or more different phones from one phone in 24 hours at one shop:
    - the order is stopped;
    - the hw key is blocked for 30 days ("ARIN auto");
    - the shop owner gets a notification, once per block.
  - **VPN weight.** VPN now adds 40 instead of 35, so with default settings it reaches the SMS code (or an advance when the shop has no SMS account).
  - **Speed rule.** max_per_hour also counts hw plus network area.
- `_shield_person_checks` (internal), `shield_person`, `shield_block_person`, `shield_block_for` (blocklist with a length: null = forever, and IP is never forever).
- `shield_checks` returns `linked`.

### Edge function `store-shield` (v23)
- Passes `p_hw`.
- VPN is on unless the shop turned it off.
- Bangladesh phone time with a foreign IP counts as a VPN.
- A VPN is scored once: the country is not scored again as "abroad".

### Shop pages
- `public/demos/store-app.js`: `shieldHw()` and `shieldTz()`. Cache version bumped to inbox173 in store.html.
- `public/demos/landing.html`: `hw()` and `tz()`.

### Admin screens
- `OrderShieldTab.tsx`:
  - 02: Strong phone check.
  - 03: VPN → SMS code, Bad words stop, Rival fake orders.
  - 07: How long (7 / 30 / FOREVER), Block the whole person, "forever" and "PHONE ID" labels.
  - Risky list: "Same phone: N more numbers" and BLOCK ALL FOREVER.
- `ShieldPerson.tsx` (new), placed inside `ShieldLookup.tsx`. It appears in Check a customer and in order EDIT › FRAUD CHECK.

## Why the phone code needs the network area
Many people own the same phone model, and two of those phones give the same code. Pairing the code with the network area keeps real buyers apart. Phone, number and Gmail blocks can be forever. IP blocks are only for days, because many people share one mobile IP.

## Security
- `_shield_score`, `_shield_net`, `_shield_bad` and `_shield_person_checks` have no anon or authenticated grants.
- `shield_person`, `shield_block_person` and `shield_block_for` are granted to authenticated only. Each one checks `_shield_staff` (owner, admin, or staff with orders_write).
- Buyers never see any of this.

## Tests
Run in a rolled-back DO block on a real shop:
- 3 numbers from one phone in different 103.44.x.x IPs: the 3rd was blocked as rival, and the phone ID was blocked until Jan 18.
- A different phone in the same IP was allowed.
- Bad words the 1st time: blocked. The 2nd time: the phone was blocked forever.
- VPN: risk 40, which gave an advance because that shop has no SMS account.

## Not done yet
Robot guard (Cloudflare Turnstile). It needs the owner's free Cloudflare site key and secret.

## Undo
- Revert the commit.
- Recreate `_shield_score` without `p_hw` from the Dec 7 version.
- Set `_shield_defaults` back to `vpn` false.
- Redeploy store-shield v22.
