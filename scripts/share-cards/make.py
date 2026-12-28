"""Dec 28 2026 (owner OK 09:07 on New-Link-Card-In-Comment.jpg and New-Mail-Design.jpg).
Draws the pictures people see under our links (public/share/card-*.jpg, 1200x630) and the pictures of the shop welcome
mail (public/mail/*). Own drawings (art.py) + Noto Color Emoji (open licence). No people, no photos.
Names and prices come from the real demo shops (demos.json = dump of public/demos/stores.js, see README.md).
Run: FONTS=<folder with HindSiliguri-*.ttf> NOTO=<noto-sans-bengali 700 woff2> python3 make.py"""
import sys, os, json, io
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from art import *
from PIL import Image
from playwright.sync_api import sync_playwright

HERE = os.path.dirname(os.path.abspath(__file__)) + '/'
PUB = os.path.abspath(HERE + '../../public') + '/'
B = os.environ.get('FONTS', '/home/claude/bn') + '/'
NOTO = os.environ.get('NOTO', '/tmp/ntb/package/files/noto-sans-bengali-bengali-700-normal.woff2')
FF = ''.join(f"@font-face{{font-family:H;font-weight:{w};src:url(data:font/ttf;base64,{b64(B+f)})}}" for w, f in ((500, 'HindSiliguri-Medium.ttf'), (600, 'HindSiliguri-SemiBold.ttf'), (700, 'HindSiliguri-Bold.ttf')))
# Bangla digits from Noto: Hind Siliguri's 1 looks like 9
FF += ''.join(f"@font-face{{font-family:H;font-weight:{w};src:url(data:font/woff2;base64,{b64(NOTO)});unicode-range:U+09E6-09EF}}" for w in (500, 600, 700))
bn = lambda s: str(s).translate(str.maketrans('0123456789', '০১২৩৪৫৬৭৮৯'))
money = lambda n: bn((f'{n:,}' if n < 100000 else f'{n//100000},{n%100000//1000:02d},{n%1000:03d}'))

def svg(w, h, b, extra=''): return f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="0 0 {w} {h}" {extra}>{DEFS}{b}</svg>'
def t(x, y, s, txt, c='#fff', a='start', w=700, x2=''): return f'<text x="{x}" y="{y}" font-family="H" font-weight="{w}" font-size="{s}" fill="{c}" text-anchor="{a}" {x2}>{txt}</text>'
def brand(): return f'<rect x="56" y="50" width="64" height="64" rx="14" fill="#fff"/><image href="{ROSEB}" x="60" y="54" width="56" height="56"/>' + t(136, 94, 34, 'MY ROSE BD', x2='letter-spacing="2"')

# small drawings (box -64..64 x -48..48) for things that have no good emoji
D = {
 'fridge': '<rect x="-28" y="-46" width="56" height="92" rx="7" fill="#CBD5E1"/><rect x="-25" y="-43" width="50" height="30" rx="4" fill="#EEF2F7"/><rect x="-25" y="-10" width="50" height="53" rx="4" fill="#EEF2F7"/><path d="M-18,-34 v14 M-18,-2 v24" stroke="#64748B" stroke-width="5" stroke-linecap="round"/>',
 'ac': '<rect x="-60" y="-30" width="120" height="44" rx="10" fill="#EEF2F7" stroke="#CBD5E1" stroke-width="3"/><rect x="-50" y="0" width="100" height="8" rx="4" fill="#64748B"/><circle cx="46" cy="-16" r="4" fill="#22C55E"/><path d="M-34,24 q8,8 0,18 M0,24 q8,8 0,18 M34,24 q8,8 0,18" fill="none" stroke="#38BDF8" stroke-width="5" stroke-linecap="round"/>',
 'cpu': ''.join(f'<path d="M{-24+i*16},-44 v88 M-44,{-24+i*16} h88" stroke="#D9A520" stroke-width="6"/>' for i in range(4)) + '<rect x="-36" y="-36" width="72" height="72" rx="8" fill="#1F6F54"/><rect x="-24" y="-24" width="48" height="48" rx="5" fill="#D8DEE8"/><rect x="-24" y="-24" width="48" height="48" rx="5" fill="none" stroke="#9AA5B5" stroke-width="3"/>',
 'mobo': '<rect x="-46" y="-46" width="92" height="92" rx="6" fill="#134E3A"/><rect x="-34" y="-34" width="32" height="32" rx="4" fill="#D8DEE8"/><path d="M12,-36 v36 M22,-36 v36 M32,-36 v36" stroke="#22D3EE" stroke-width="6"/><path d="M-34,14 h54 M-34,28 h54" stroke="#F1C453" stroke-width="7"/><rect x="28" y="12" width="12" height="24" fill="#94A3B8"/>',
 'ram': '<rect x="-60" y="-22" width="120" height="40" rx="4" fill="#0F766E"/>' + ''.join(f'<rect x="{-52+i*27}" y="-14" width="20" height="20" rx="3" fill="#111827"/>' for i in range(4)) + '<path d="M-58,22 h116" stroke="#F1C453" stroke-width="9" stroke-dasharray="6 4"/>',
 'vfd': '<rect x="-30" y="-46" width="60" height="92" rx="6" fill="#334155"/><rect x="-22" y="-38" width="44" height="22" rx="3" fill="#0B2A1C"/><text x="0" y="-21" font-family="monospace" font-weight="700" font-size="17" text-anchor="middle" fill="#4ADE80">50.0</text><circle cx="0" cy="3" r="12" fill="#F59E0B"/><path d="M0,3 v-9" stroke="#fff" stroke-width="4"/><path d="M-20,24 h40 M-20,32 h40 M-20,40 h40" stroke="#94A3B8" stroke-width="4"/>',
 'hmi': '<rect x="-56" y="-40" width="112" height="80" rx="7" fill="#475569"/><rect x="-46" y="-31" width="92" height="62" rx="3" fill="#DBEAFE"/><path d="M-38,18 l16,-22 l16,12 l18,-26 l24,20" fill="none" stroke="#1D4ED8" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>',
 'servo': '<rect x="-52" y="-24" width="62" height="48" rx="6" fill="#1F2937"/><rect x="10" y="-32" width="14" height="64" rx="3" fill="#94A3B8"/><rect x="24" y="-7" width="32" height="14" rx="3" fill="#CBD5E1"/><rect x="-42" y="-42" width="24" height="18" rx="4" fill="#F59E0B"/><path d="M-42,-10 h42 M-42,2 h42 M-42,14 h42" stroke="#475569" stroke-width="4"/>',
 'wallet': '<rect x="-50" y="-32" width="100" height="68" rx="10" fill="#7C4A21"/><rect x="-50" y="-32" width="100" height="20" rx="10" fill="#5E3516"/><rect x="18" y="-8" width="38" height="24" rx="8" fill="#A4692F"/><circle cx="32" cy="4" r="5" fill="#F4D58D"/><path d="M-42,-4 h50 M-42,28 h80" stroke="#A4692F" stroke-width="3" stroke-dasharray="6 5"/>',
 'nail': '<rect x="-13" y="-46" width="26" height="46" rx="6" fill="#111827"/><rect x="-27" y="0" width="54" height="46" rx="12" fill="#EC4899"/><rect x="-19" y="8" width="9" height="28" rx="4" fill="#fff" opacity=".55"/>',
 'tv': '<rect x="-60" y="-42" width="120" height="72" rx="6" fill="#0E0F14"/><rect x="-54" y="-36" width="108" height="60" rx="3" fill="url(#blu)"/><path d="M-54,24 L-20,-8 L2,12 L22,-10 L54,18 V24 Z" fill="#0F5132" opacity=".75"/><circle cx="28" cy="-20" r="8" fill="#FFE27A"/><path d="M-34,42 L-28,30 M34,42 L28,30" stroke="#3A3D4A" stroke-width="6" stroke-linecap="round"/>',
 'wardrobe': '<rect x="-46" y="-46" width="92" height="86" rx="5" fill="#8A4B22"/><path d="M-40,-40 h38 v74 h-38 Z M2,-40 h38 v74 h-38 Z" fill="#B06A35"/><path d="M-34,-34 h26 v40 h-26 Z M8,-34 h26 v40 h-26 Z" fill="#C98A45"/><path d="M-7,8 v14 M7,8 v14" stroke="#FFE27A" stroke-width="4" stroke-linecap="round"/><path d="M-38,40 v8 M38,40 v8" stroke="#5E3516" stroke-width="8"/>',
 'quran': '<path d="M-34,-44 H30 q6,0 6,6 V34 H-28 q-8,0 -8,8 V-36 q0,-8 2,-8 Z" fill="#0B6B46"/><path d="M-28,34 H36 V46 H-28 q-8,0 -8,-6 q0,-6 8,-6 Z" fill="#FFF7E0" stroke="#0B6B46" stroke-width="3"/><rect x="-22" y="-36" width="50" height="62" rx="4" fill="none" stroke="#F1C453" stroke-width="3"/><path d="M3,-22 L10,-12 L21,-5 L10,2 L3,12 L-4,2 L-15,-5 L-4,-12 Z" fill="#F1C453"/><circle cx="3" cy="-5" r="5" fill="#0B6B46"/>',
 'rasmalai': '<ellipse cx="0" cy="-6" rx="54" ry="20" fill="#E8EDF3"/><path d="M-54,-6 Q-46,40 0,40 Q46,40 54,-6 Z" fill="#CBD5E1"/><ellipse cx="0" cy="-6" rx="46" ry="15" fill="#FFE9A8"/><ellipse cx="-18" cy="-10" rx="17" ry="9" fill="#FFF8E1"/><ellipse cx="18" cy="-10" rx="17" ry="9" fill="#FFF8E1"/><ellipse cx="0" cy="-1" rx="17" ry="9" fill="#FFFDF3"/><path d="M-20,-12 l6,2 M16,-13 l6,3 M-2,-3 l7,2" stroke="#65A30D" stroke-width="4" stroke-linecap="round"/>',
 'pack': '<path d="M-44,-14 L0,-34 L44,-14 V30 L0,48 L-44,30 Z" fill="#E9B677"/><path d="M0,4 L44,-14 V30 L0,48 Z" fill="#B4762F"/><path d="M-44,-14 L0,4 L44,-14 L0,-34 Z" fill="#F6CE98"/><circle cx="-22" cy="20" r="11" fill="#BE185D"/>',
}
# key: (line under the name, banner big, banner small, badge, [(real product name, Bangla label, drawing or emoji)], title for the link)
S = {
 'foodbazaar': ('খাবার, পিঠা আর মিষ্টির দোকান', 'গরম খাবার, টাটকা স্বাদ', 'ঘরে বসেই অর্ডার', [('Chicken Biryani', 'বিরিয়ানি', '🍛'), ('Classic Beef Burger', 'বার্গার', '🍔'), ('Rasmalai', 'রসমালাই', '#rasmalai')]),
 'fashionhub': ('জামা, শাড়ি আর ব্যাগের দোকান', 'নতুন কালেকশন', 'ক্যাশ অন ডেলিভারি, সারা দেশে', [('Yellow Cotton Three Piece', 'থ্রি-পিস', '👗'), ('Green Banarasi Saree', 'শাড়ি', '🥻'), ('Blue Casual Shirt', 'শার্ট', '👔')]),
 'sotadari': ('চাল, ডাল আর মসলার দোকান', 'ঘরের বাজার এক জায়গায়', 'ক্যাশ অন ডেলিভারি', [('Miniket Rice', 'মিনিকেট চাল', '🌾'), ('Masoor Dal (Red Lentils)', 'মসুর ডাল', '🫘'), ('Garlic (Roshun)', 'রসুন', '🧄')]),
 'gadgetzone': ('মোবাইল আর গ্যাজেটের দোকান', 'নতুন গ্যাজেট', 'ক্যাশ অন ডেলিভারি, সারা দেশে', [('Android Smartphone 8/128GB', 'মোবাইল', '📱'), ('Wireless Earbuds with ANC', 'ইয়ারবাড', '🎧'), ('Studio Microphone with Arm Stand', 'মাইক্রোফোন', '🎙️')]),
 'homenest': ('সোফা, খাট আর আলমারির দোকান', 'ঘর সাজান মনের মতো', 'সোফা, খাট, ডাইনিং', [('Green Fabric Sofa, 3 Seater', 'সোফা', '🛋️'), ('Wooden Double Bed', 'খাট', '🛏️'), ('Wooden Wardrobe, 4 Door', 'আলমারি', '#wardrobe')]),
 'medicare': ('ওষুধ আর স্বাস্থ্যের দোকান', 'স্বাস্থ্যের সব এক জায়গায়', 'ঘরে বসেই অর্ডার', [('Paracetamol 500 mg', 'প্যারাসিটামল', '💊'), ('Digital Thermometer', 'থার্মোমিটার', '🌡️'), ('Vitamin C 500 mg (30)', 'ভিটামিন সি', '🍊')]),
 'printpack': ('প্রিন্ট আর প্যাকেটের দোকান', 'আপনার নামে প্রিন্ট', 'মগ, টি-শার্ট, বক্স, স্টিকার', [('T-shirt with Your Design', 'টি-শার্ট', '👕'), ('Mug with Your Photo or Name', 'মগ', '☕'), ('Food Box with Logo (50 pcs)', 'লোগো বক্স', '#pack')]),
 'glowbeauty': ('কসমেটিকস আর পারফিউমের দোকান', 'সাজের সব এক জায়গায়', 'ক্যাশ অন ডেলিভারি, সারা দেশে', [('Matte Lipstick, Red', 'লিপস্টিক', '💄'), ('Vitamin C Face Serum', 'ফেস সিরাম', '🧴'), ('Nail Polish Set (6 colours)', 'নেইলপলিশ', '#nail')]),
 'thalabati': ('কাপ, প্লেট আর শোপিসের দোকান', 'রান্নাঘর আর ঘরের সাজ', 'ক্যাশ অন ডেলিভারি, সারা দেশে', [('Floral Tea Cup & Saucer Set (6 pcs)', 'কাপ সেট', '☕'), ('White Dinner Plate 10 inch (6 pcs)', 'প্লেট সেট', '🍽️'), ('Clay Water Pot (Kolosh)', 'মাটির কলস', '🏺')]),
 'electrohaat': ('টিভি, ফ্রিজ আর এসির দোকান', 'ঘরের সব মেশিন', 'টিভি, ফ্রিজ, এসি, ফ্যান', [('Smart LED TV 43 inch', 'স্মার্ট টিভি', '#tv'), ('Double Door Fridge 520 L', 'ফ্রিজ', '#fridge'), ('Split AC 1.5 Ton', 'এসি', '#ac')]),
 'boighor': ('বই আর ইসলামিক জিনিসের দোকান', 'বই পড়ুন, ঘরে আনুন', 'বই, জায়নামাজ, তসবিহ', [('Al-Quran with Bangla Translation', 'কোরআন শরিফ', '#quran'), ('Bangla Novel Collection (3 books)', 'উপন্যাস', '📚'), ('Wooden Tasbih, 99 Beads', 'তসবিহ', '📿')]),
 'cakehouse': ('কেক, ফুল আর গিফটের দোকান', 'মিষ্টি মুহূর্তের জন্য', 'কেক, ফুল, গিফট', [('Chocolate Birthday Cake', 'জন্মদিনের কেক', '🎂'), ('Strawberry Pastry', 'পেস্ট্রি', '🍰'), ('Flower Bouquet in a Box', 'ফুলের তোড়া', '💐')]),
 'tour': ('দেশ-বিদেশে ভ্রমণের ওয়েবসাইট', 'চলুন ঘুরে আসি', 'দেশ-বিদেশের ট্যুর প্যাকেজ', [("Cox's Bazar 3 Days 2 Nights", 'কক্সবাজার', '🏖️'), ("Saint Martin's Island 3 Days", 'সেন্ট মার্টিন', '🏝️'), ('Sajek Valley 2 Days', 'সাজেক', '⛰️')]),
 'dapperclub': ('ঘড়ি, সানগ্লাস আর মানিব্যাগের দোকান', 'স্টাইল হাতের কাছে', 'ক্যাশ অন ডেলিভারি, সারা দেশে', [('Chronograph Leather Strap Watch', 'ঘড়ি', '⌚'), ('Wayfarer Black Sunglasses', 'সানগ্লাস', '🕶️'), ('Brown Leather Bifold Wallet', 'মানিব্যাগ', '#wallet')]),
 'bytebuild': ('কম্পিউটার আর পার্টসের দোকান', 'নিজের পিসি বানান', 'প্রসেসর, মাদারবোর্ড, র‍্যাম', [('Intel Core i5 12th Gen Processor', 'প্রসেসর', '#cpu'), ('B760M DDR4 Motherboard', 'মাদারবোর্ড', '#mobo'), ('16GB DDR4 3200MHz RAM', 'র‍্যাম', '#ram')]),
 'powertech': ('কারখানার মেশিন আর পার্টসের দোকান', 'কারখানার সব পার্টস', 'ইনভার্টার, এইচএমআই, সার্ভো', [('Delta VFD-EL 0.75 kW 1-phase (VFD007EL21A)', 'ইনভার্টার', '#vfd'), ('HMI Touch Screen 7"', 'টাচ স্ক্রিন', '#hmi'), ('AC Servo Motor 750 W + Drive', 'সার্ভো মোটর', '#servo')]),
}
DEMOS = json.load(open(HERE + 'demos.json'))

def card_main():
    o = '<rect width="1200" height="630" fill="url(#bg)"/>' + rays(860, 330) + '<circle cx="880" cy="320" r="420" fill="url(#gl)"/><ellipse cx="860" cy="640" rx="560" ry="84" fill="#7F0D30" opacity=".5"/><ellipse cx="860" cy="652" rx="520" ry="76" fill="#FFF1E6"/>'
    o += g(842, 398, .94, shop(), 0, 'filter="url(#sh)"') + g(1098, 404, .86, phone(), 7, 'filter="url(#sh)"') + parcel(1002, 566, .72) + coin(620, 540, .95, -12) + coin(1120, 150, .95, 12) + star(596, 150, 1.2) + star(1000, 66, 1, '#fff')
    o += brand() + t(54, 226, 74, 'নিজের অনলাইন') + t(54, 314, 74, 'দোকান খুলুন')
    o += '<rect x="54" y="348" width="372" height="92" rx="18" fill="#FFE27A"/>' + t(240, 413, 56, '১৫ দিন ফ্রি', '#7F0D30', 'middle')
    o += t(54, 496, 31, 'পণ্য · অর্ডার · কুরিয়ার · হিসাব', w=600) + t(54, 540, 31, 'সব এক জায়গায়', w=600) + '<rect x="54" y="562" width="290" height="8" rx="4" fill="#FFE27A"/>'
    return o

def page(k):
    d = DEMOS[k]; sub, b1, b2, items = S[k]; prices = {p[0]: p[1] for p in d['products']}
    def item(n, lab, ic):
        p = prices[n]   # KeyError = the product is not in the demo shop any more
        pic = f'<svg viewBox="-64 -50 128 100" width="118" height="92" style="margin:0 auto">{D[ic[1:]]}</svg>' if ic[0] == '#' else f'<div style="font:74px/92px \'Noto Color Emoji\';height:92px">{ic}</div>'
        fs = 17 if len(lab) < 16 else 14
        return f'<div style="flex:1;min-width:0;border:1px solid #eee;border-radius:12px;padding:12px 6px;text-align:center">{pic}<div style="font-weight:600;font-size:{fs}px;line-height:25px;height:25px;color:#222;margin-top:4px;white-space:nowrap">{lab}</div><div style="font-weight:700;font-size:19px;line-height:26px;color:#D3123F">৳ {money(p)}</div></div>'
    c, a = d['color'], d['accent']
    return f'<div style="width:590px;height:408px;background:#fff;font-family:H"><div style="display:flex;align-items:center;gap:12px;padding:14px 20px;border-bottom:1px solid #eee"><div style="width:42px;height:42px;border-radius:50%;background:{c};color:#fff;font-weight:700;font-size:22px;display:grid;place-items:center">{d["name"][0]}</div><b style="font-size:24px;color:#1c1116">{d["name"]}</b></div><div style="margin:14px 18px;height:104px;border-radius:14px;background:linear-gradient(100deg,{c},color-mix(in srgb,{c} 72%,#fff));color:#fff;padding:17px 22px;border-bottom:5px solid {a}"><div style="font-weight:700;font-size:28px;line-height:1.2">{b1}</div><div style="font-size:17px;margin-top:4px">{b2}</div></div><div style="display:flex;gap:12px;padding:0 18px">{"".join(item(*i) for i in items)}</div></div>'

def card_demo(k, img):
    sub = S[k][0]; name = DEMOS[k]['name']; badge = 'এমন ওয়েবসাইট আপনারও' if k == 'tour' else 'এমন দোকান আপনারও'
    o = '<rect width="1200" height="630" fill="url(#bg)"/>' + rays(900, 320) + '<circle cx="860" cy="320" r="440" fill="url(#gl)"/>'
    o += f'<g filter="url(#sh)"><rect x="566" y="96" width="590" height="452" rx="20" fill="#fff"/><path d="M566,116 a20,20 0 0 1 20,-20 h550 a20,20 0 0 1 20,20 v24 h-590 Z" fill="#0E0F14"/><circle cx="590" cy="118" r="7" fill="#FF5F57"/><circle cx="612" cy="118" r="7" fill="#FEBC2E"/><circle cx="634" cy="118" r="7" fill="#28C840"/><image href="{img}" x="566" y="140" width="590" height="408" preserveAspectRatio="xMidYMin slice" clip-path="inset(0 round 0 0 20px 20px)"/></g>'
    fs = 34 if len(sub) < 27 else 34 * 27 / len(sub)
    o += brand() + t(54, 232, 68 if len(name) < 12 else 62, name) + t(54, 290, round(fs, 1), sub, w=600)
    o += '<rect x="54" y="330" width="420" height="84" rx="18" fill="#FFE27A"/>' + t(264, 388, 44, badge, '#7F0D30', 'middle', x2='textLength="370" lengthAdjust="spacingAndGlyphs"')
    return o + t(54, 478, 32, 'নমুনা দোকান, ঢুকে ঘুরে দেখুন' if k != 'tour' else 'নমুনা সাইট, ঢুকে ঘুরে দেখুন', w=600) + t(54, 526, 32, 'প্রথম ১৫ দিন ফ্রি', w=600)

# ---- pictures of the step-by-step mails to shop owners (Dec 28 2026): one per step, the whole picture opens the video
def play(x, y, r=58): return f'<circle cx="{x}" cy="{y}" r="{r}" fill="#fff" filter="url(#sh)"/><path d="M{x-16},{y-26} L{x+28},{y} L{x-16},{y+26} Z" fill="#E11D48" stroke="#E11D48" stroke-width="8" stroke-linejoin="round"/>'
STEP = {
 'product': ('প্রথম পণ্যটা তুলুন', 'ছবি, নাম আর দাম দিলেই হবে', lambda: g(300, 330, 3.1, shirt('#2F7DE1', '#1B57AD')) + '<circle cx="440" cy="440" r="56" fill="url(#grn)" stroke="#fff" stroke-width="8"/><path d="M440,412 v56 M412,440 h56" stroke="#fff" stroke-width="14" stroke-linecap="round"/>'),
 'more': ('আরো পণ্য তুলুন', 'কাস্টমার যেন বেছে নিতে পারে', lambda: g(170, 300, 1.75, shirt('#2F7DE1', '#1B57AD')) + g(330, 270, 1.75, shirt('#F59E0B', '#B66F00')) + g(250, 430, 1.75, shirt('#10B981', '#0A7C56')) + g(420, 420, 1.75, shirt('#8B5CF6', '#5B32B8'))),
 'logo': ('দোকানের লোগো বসান', 'দেখলেই যেন চেনা যায়', lambda: g(290, 390, .8, shop('আপনার লোগো'))),
 'courier': ('কুরিয়ার যোগ করুন', 'এক চাপে পার্সেল বুক', lambda: g(280, 340, 1.5, van()) + parcel(430, 470, .9)),
 'pay': ('টাকা নেওয়ার নাম্বার দিন', 'বিকাশ, নগদ সরাসরি আপনার কাছে', lambda: g(250, 330, 1.05, phone('টাকা এসেছে', '৳ ১,৪৫০')) + coin(400, 260, 1.7, 12) + coin(440, 420, 1.3, -10)),
 'share': ('দোকানের লিংকটা ছড়ান', 'পেজে, গ্রুপে, WhatsApp-এ', lambda: g(270, 390, .72, shop()) + star(90, 170, 1.4) + star(460, 200, 1.6)),
}
def step_pic(k):
    a, b, art = STEP[k]
    fs = 66 if len(a) < 19 else 56
    o = '<rect width="1200" height="600" fill="url(#bg)"/>' + rays(300, 330) + '<circle cx="290" cy="330" r="330" fill="url(#gl)"/>' + f'<g filter="url(#sh)">{art()}</g>'
    o += t(560, 210, fs, a) + t(560, 272, 36, b, w=600)
    if k != 'share': o += play(618, 410) + t(700, 402, 40, 'ভিডিও দেখুন') + t(700, 446, 30, 'মাত্র ২ মিনিট', w=600, c='#FFE27A')
    return o

def title(k): return f"{DEMOS[k]['name']} · {S[k][0]} (নমুনা)"

def main():
    os.makedirs(PUB + 'share', exist_ok=True); os.makedirs(PUB + 'mail', exist_ok=True)
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        def shot(html, w, h, k=1, clear=False):
            pg = b.new_page(viewport=dict(width=w, height=h), device_scale_factor=k)
            pg.set_content(f'<meta charset=utf-8><style>{FF}*{{box-sizing:border-box}}body{{margin:0}}svg{{display:block}}</style>{html}')
            pg.evaluate("Promise.all(['500','600','700'].flatMap(w=>[document.fonts.load(w+' 20px H','ক'),document.fonts.load(w+' 20px H','১')]))"); pg.wait_for_timeout(150)
            im = Image.open(io.BytesIO(pg.screenshot(omit_background=clear))); pg.close(); return im
        def jpg(im, f, q=86): im.convert('RGB').save(PUB + f, quality=q, progressive=True)
        jpg(shot(svg(1200, 630, card_main()), 1200, 630), 'share/card-shop.jpg')
        for k in S:
            buf = io.BytesIO(); shot(page(k), 590, 408, 2).save(buf, 'PNG', compress_level=1)
            jpg(shot(svg(1200, 630, card_demo(k, 'data:image/png;base64,' + base64.b64encode(buf.getvalue()).decode())), 1200, 630), f'share/card-{k}.jpg')
        # the mail
        jpg(shot(svg(1200, 700, hero()), 1200, 700), 'mail/hero.jpg', 82)
        shot(svg(1200, 300, strip()), 1200, 300, 1, True).quantize(200).save(PUB + 'mail/strip.png')
        for k in STEP: jpg(shot(svg(1200, 600, step_pic(k)), 1200, 600), f'mail/step-{k}.jpg', 84)
        for k in IC: shot(svg(160, 160, IC[k]), 160, 160, 1.2, True).save(PUB + f'mail/{k}.png')
        b.close()
    for n in ('mira', 'arin', 'zayan', 'naira'): Image.open(PUB + f'agents/{n}.png').convert('RGB').resize((144, 144), Image.LANCZOS).save(PUB + f'mail/{n}.jpg', quality=86)
    rows = ',\n'.join(f"  {k}: {json.dumps([title(k), S[k][1] + '। ' + 'এমন একটা দোকান আপনারও হতে পারে, নিজেই খুলুন। প্রথম ১৫ দিন ফ্রি।' if k != 'tour' else S[k][1] + '। এমন একটা ওয়েবসাইট আপনারও হতে পারে, নিজেই খুলুন। প্রথম ১৫ দিন ফ্রি।'], ensure_ascii=False)}" for k in S)
    open(HERE + '../../api/_demoCards.js', 'w').write("""// Made by scripts/share-cards/make.py. 🔒 Dec 28 2026 (owner OK 09:07): what Facebook, Messenger and WhatsApp show under a
// demo shop's link: its own picture (public/share/card-<key>.jpg), title and one line. Before, such a link had no picture.
// No meta refresh here: Facebook's robot follows it and reads the shop page instead. bn_IN: Facebook refuses bn_BD.
// People never see this page: middleware.js sends only link-preview robots here; anybody else goes on to the shop.
export const DEMO_CARDS = {
""" + rows + """
};
export const CARD_BOTS = /facebookexternalhit|facebot|whatsapp|twitterbot|telegrambot|slackbot|linkedinbot|discordbot|skypeuripreview|pinterest/i;
const V = '1'; // raise when the pictures are drawn again
export function demoCard(key) {
  if (!Object.prototype.hasOwnProperty.call(DEMO_CARDS, key)) return '';
  const [title, desc] = DEMO_CARDS[key];
  const url = `https://www.myrosebd.com/demos/store.html?s=${key}`, img = `https://www.myrosebd.com/share/card-${key}.jpg?v=${V}`;
  return `<!DOCTYPE html><html lang="bn"><head><meta charset="utf-8"><title>${title}</title><meta name="robots" content="noindex"><meta name="description" content="${desc}">` +
    `<meta property="og:type" content="website"><meta property="og:site_name" content="MY ROSE BD"><meta property="og:locale" content="bn_IN"><meta property="og:url" content="${url}">` +
    `<meta property="og:title" content="${title}"><meta property="og:description" content="${desc}"><meta property="og:image" content="${img}"><meta property="og:image:type" content="image/jpeg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="${title}">` +
    `<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${title}"><meta name="twitter:image" content="${img}">` +
    `<script>location.replace("${url}&go=1")</script></head><body><a href="${url}&amp;go=1">${title}</a></body></html>`;
}
""")
if __name__ == '__main__': main()
