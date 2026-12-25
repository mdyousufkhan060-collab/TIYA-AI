// 🔒 Dec 25 2026 18:57 (owner: the music sounded all alike; every template its own kind of music, from many countries). Own file.
// Each kind of template has its own list; the templates take them in turn, so two next to each other never sound the same.
// Islamic templates and Eid keep our own quiet music.
const POOL = {
  product: ['funky_energy_loop', 'shenzhen_nightlife', 'cumbish', 'advertime', 'limit_70', 'funshine', 'elevate_inspirate', 'starcourt_mall', 'breaking_bollywood', 'city_sunshine', 'inspiration', 'wakka_wakka', 'pina_colada', 'beat_one', 'martini_sunset', 'city_run', 'shop_now', 'downtown_boogie'],
  food: ['night_in_venice', 'funkeriffic', 'cumbish', 'martini_sunset', 'happy_whistling_ukulele', 'bollywood_groove', 'pickled_pink', 'still_pickin', 'flutey_jazz', 'pina_colada', 'village_tarantella', 'coy_koi', 'home_time'],
  spark: ['fireworks', 'city_sunshine', 'take_the_ride', 'shining_stars', 'arpent', 'starcourt_mall', 'beat_thee', 'favorite', 'lovely_piano_song', 'funshine', 'blippy_trance'],
  eoy: ['fireworks', 'celebration', 'pump_up_your_graduation', 'take_the_ride', 'epic_blockbuster_2', 'favorite', 'wakka_wakka', 'inspiration', 'countdown', 'energizing', 'funky_energy_loop', 'rise_up'],
  pro: ['epic_blockbuster_2', 'inspiration', 'limit_70', 'emotional_blockbuster_2', 'advertime', 'west_end_3am', 'elevate_inspirate', 'screen_saver', 'martini_sunset', 'rulers_of_our_lands', 'arpent', 'patron_saint_of_heists', 'luxury'],
  daily: ['study_and_relax', 'city_sunshine', 'compy_jazz', 'happy_whistling_ukulele', 'sunday_dub', 'flutey_jazz', 'screen_saver', 'funshine', 'west_end_3am', 'coy_koi', 'lofi_study', 'sunny_rasta', 'pickled_pink'],
  selfie: ['starcourt_mall', 'city_sunshine', 'wakka_wakka', 'beat_thee', 'favorite', 'patron_saint_of_heists', 'funkeriffic', 'limit_70', 'shenzhen_nightlife', 'arpent', 'runway'],
  velo: ['take_the_ride', 'hit_n_smash', 'uberpunch', 'breaking_bollywood', 'backbeat', 'shenzhen_nightlife', 'fireworks', 'arpent', 'velocity', 'limit_70', 'ussr', 'ambient_bongos', 'city_run'],
  ai: ['epic_blockbuster_2', 'starcourt_mall', 'shenzhen_nightlife', 'beat_thee', 'heroic_adventure', 'bollywood_groove', 'sunny_rasta', 'energizing', 'action_strike', 'pina_colada', 'nomadic_sunset', 'favorite', 'city_sunshine', 'night_in_venice', 'uberpunch', 'rulers_of_our_lands', 'cumbish'],
  lyrics: ['west_end_3am', 'lovely_piano_song', 'beat_thee', 'shining_stars', 'study_and_relax', 'romantic_inspiration', 'sunday_dub', 'emotional_blockbuster_2', 'patron_saint_of_heists', 'slow_motion', 'energizing'],
  love: ['lovely_piano_song', 'romantic_inspiration', 'shining_stars', 'night_in_venice', 'martini_sunset', 'emotional_blockbuster_2', 'love_note', 'bollywood_groove', 'flutey_jazz'],
  friend: ['funshine', 'celebration', 'pina_colada', 'wakka_wakka', 'happy_whistling_ukulele', 'downtown_boogie', 'hillbilly_swing', 'cumbish', 'horns', 'take_the_ride', 'best_friends'],
  family: ['happy_whistling_ukulele', 'lovely_piano_song', 'pickled_pink', 'still_pickin', 'shining_stars', 'funshine', 'dancing_at_the_inn', 'sunny_rasta', 'compy_jazz', 'inspiration', 'home_time'],
  meme: ['coy_koi', 'village_tarantella', 'hold_on_a_sec', 'hillbilly_swing', 'bit_bit_loop', 'funkeriffic', 'baltic_levity', 'downtown_boogie', 'dancing_at_the_inn', 'horns', 'ussr', 'funny_walk'],
  school: ['bit_bit_loop', 'study_and_relax', 'funshine', 'pump_up_your_graduation', 'happy_whistling_ukulele', 'compy_jazz', 'inspiration', 'pickled_pink', 'hold_on_a_sec', 'shining_stars', 'celebration'],
  travel: ['pina_colada', 'del_rio_bravo', 'nomadic_sunset', 'night_in_venice', 'ambient_bongos', 'shenzhen_nightlife', 'cumbish', 'sunny_rasta', 'bollywood_groove', 'take_the_ride', 'baltic_levity', 'road_trip', 'heroic_adventure'],
  anni: ['celebration', 'lovely_piano_song', 'wakka_wakka', 'romantic_inspiration', 'funky_energy_loop', 'favorite', 'happy_whistling_ukulele', 'cumbish', 'shining_stars', 'fireworks', 'party_time'],
  fashion: ['limit_70', 'starcourt_mall', 'beat_one', 'west_end_3am', 'arpent', 'shenzhen_nightlife', 'patron_saint_of_heists', 'breaking_bollywood', 'martini_sunset', 'city_run', 'runway', 'blippy_trance'],
  sport: ['hit_n_smash', 'uberpunch', 'action_strike', 'new_hero_in_town', 'ambient_bongos', 'heroic_adventure', 'backbeat', 'ussr', 'epic_blockbuster_2', 'take_the_ride', 'game_on', 'energizing'],
  moti: ['epic_blockbuster_2', 'inspiration', 'heroic_adventure', 'emotional_blockbuster_2', 'rulers_of_our_lands', 'energizing', 'shining_stars', 'fireworks', 'rise_up', 'elevate_inspirate'],
  bangla: ['baul_breeze', 'bollywood_groove', 'sunny_rasta', 'coy_koi', 'breaking_bollywood', 'nomadic_sunset', 'pickled_pink'],
};
const QUIET = ['noor_light', 'eid_moon'], turn = {};
/** c: the kinds of the template · m: the music written in its line · n: its name */
export function tune(c, m, n) {
  if (c.includes('islam') || QUIET.includes(m)) return m; if (/christmas|xmas|ho ho|santa/i.test(n)) return (turn.x = (turn.x || 0) + 1) % 2 ? 'merry_christmas' : 'deck_the_halls'; if (m === 'snow_bells') return m;
  if (m === 'baul_breeze' && c[0] !== 'bangla') { turn.b = (turn.b || 0) + 1; return POOL.bangla[turn.b % POOL.bangla.length]; }
  const k = POOL[c[0]] ? c[0] : 'daily'; turn[k] = (turn[k] ?? -1) + 1; return POOL[k][turn[k] % POOL[k].length];
}
/** fast music in a short template: every picture stays two beats' time instead of one, still on the beat */
export const HALF = new Set('t009 t017 t027 t049 t053 t059 t081 t082 t099 t101 t111 t115 t134 t136 t140 t143 t148 t162 t188 t200 t210 t245 t250 t254 t270 t282 t285 t289 t298'.split(' '));
