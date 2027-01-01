import { describe, expect, it } from 'vitest';
import { PLACE_FILES, placeHint, placeLook, placeTopic } from './index';
import { runRoseGuide } from '../guideOnDemand';
const ALL64 = 'ঢাকা গাজীপুর নারায়ণগঞ্জ নরসিংদী মুন্সিগঞ্জ মানিকগঞ্জ টাঙ্গাইল কিশোরগঞ্জ ফরিদপুর রাজবাড়ী গোপালগঞ্জ মাদারীপুর শরীয়তপুর ময়মনসিংহ জামালপুর শেরপুর নেত্রকোণা চট্টগ্রাম কক্সবাজার বান্দরবান রাঙামাটি খাগড়াছড়ি কুমিল্লা ব্রাহ্মণবাড়িয়া চাঁদপুর নোয়াখালী ফেনী লক্ষ্মীপুর রাজশাহী চাঁপাইনবাবগঞ্জ নওগাঁ নাটোর বগুড়া জয়পুরহাট পাবনা সিরাজগঞ্জ রংপুর দিনাজপুর ঠাকুরগাঁও পঞ্চগড় নীলফামারী লালমনিরহাট কুড়িগ্রাম গাইবান্ধা খুলনা বাগেরহাট সাতক্ষীরা যশোর ঝিনাইদহ মাগুরা নড়াইল কুষ্টিয়া চুয়াডাঙ্গা মেহেরপুর বরিশাল ঝালকাঠি পিরোজপুর পটুয়াখালী বরগুনা ভোলা সিলেট মৌলভীবাজার হবিগঞ্জ সুনামগঞ্জ'.split(' ');
describe('Bangladesh and the world', () => {
  it('has all 64 districts', () => { expect(ALL64.length).toBe(64); for (const d of ALL64) expect(PLACE_FILES.bd_map.body.normalize('NFC')).toContain(`${d.normalize('NFC')} =`); });
  it('every file carries the rule: look it up, never from the head', () => { for (const f of Object.values(PLACE_FILES)) { expect(f.body).toContain('LOOK IT UP FIRST'); expect(f.body.length).toBeLessThan(11500); } });
  it.each([
    ['পাসপোর্ট করতে কোথায় যেতে হবে', 'bd_offices'], ['আমার এনআইডি কার্ডে নাম ভুল, কি করব', 'bd_offices'], ['ট্রেড লাইসেন্স কোথায় করে', 'bd_offices'], ['জমির নামজারি কিভাবে করব', 'bd_offices'], ['বয়স্ক ভাতা পেতে কোন অফিসে যাব', 'bd_offices'],
    ['খেলনা পাইকারি কোথায় পাওয়া যায়', 'bd_markets'], ['ঢাকায় থান কাপড় কোন মার্কেটে সস্তা', 'bd_markets'], ['কোন জেলা দইয়ের জন্য বিখ্যাত', 'bd_map'], ['যশোর জেলা কিসের জন্য বিখ্যাত', 'bd_map'], ['ভালো আম কোন জেলায় হয়', 'bd_map'],
    ['সৌদি আরব কাজে যেতে কি কি লাগে', 'world_guide'], ['লন্ডনের ভিসা কোথায় করব', 'world_guide'], ['বিদেশে মালিক বেতন দেয় না, কি করব', 'world_guide'],
    ['সেটিংস কোথায়', ''], ['আমার দোকানের অর্ডার কোথায় দেখব', ''], ['আমার ওয়েবসাইটে ট্রেড লাইসেন্স কোথায় দিব', ''], ['কেমন আছো তুমি আজকে', ''], ['একটা গান চালাও তো', ''], ['কোন কাস্টমার অর্ডার দিয়েছে', ''],
  ])('%s → %s', (q, want) => { expect(placeTopic(q)).toBe(want); });
  it('the live voice can read them', () => { expect(runRoseGuide({ topics: ['bd_offices'] }, false).guide).toContain('নামজারি'); expect(placeHint('পাসপোর্ট কোথায় করব')).toContain('epassport.gov.bd'); expect(PLACE_FILES.bd_offices.body).toMatch(/ঝিলমিল/); });
  it('what changes is looked up, what stays comes from the file at once', () => { for (const q of ['যাত্রাবাড়ীর মানুষ পাসপোর্ট কোথায় করবে?', 'সৌদি আরবে কাজে যেতে কী কী লাগে?', 'চকবাজার কোন মার্কেট আজ খোলা']) expect(placeLook(q)).not.toBe(''); for (const q of ['খেলনা পাইকারি কোথায় পাওয়া যায়?', 'কোন জেলা দইয়ের জন্য বিখ্যাত', 'কেমন আছো তুমি আজকে']) expect(placeLook(q)).toBe(''); });
});
