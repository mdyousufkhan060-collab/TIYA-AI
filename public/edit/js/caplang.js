// 🔒 Dec 25 2026 17:09 (owner's recording): the Spoken language list of Auto captions, same order as he showed, plus Hindi which he asked for. Own file.
// [code, own name, English name, 1 = the free speech model on the device does not know it]
export const LANGS = [
  ['en', 'English', 'English'], ['ar', 'العربية', 'Arabic'], ['az', 'Azərbaycan dili', 'Azerbaijani'], ['bn', 'বাংলা', 'Bengali'], ['bg', 'български', 'Bulgarian'], ['my', 'မြန်မာစာ', 'Burmese'], ['zh', '中文', 'Chinese'], ['cs', 'čeština', 'Czech'], ['da', 'Dansk', 'Danish'], ['nl', 'Nederlands', 'Dutch'],
  ['tl', 'Filipino', 'Filipino'], ['fi', 'Suomi', 'Finnish'], ['fr', 'Français', 'French'], ['de', 'Deutsch', 'German'], ['el', 'Ελληνικά', 'Greek'], ['ha', 'Hausa', 'Hausa'], ['he', 'עברית', 'Hebrew'], ['hi', 'हिन्दी', 'Hindi'], ['hu', 'Magyar', 'Hungarian'], ['id', 'Indonesia', 'Indonesian'], ['it', 'Italiano', 'Italian'], ['ja', '日本語', 'Japanese'],
  ['kn', 'ಕನ್ನಡ', 'Kannada'], ['kk', 'Қазақ тілі', 'Kazakh'], ['km', 'ភាសាខ្មែរ', 'Khmer'], ['ko', '한국어', 'Korean'], ['ku', 'Kurdî', 'Kurdish', 1], ['ms', 'Bahasa Melayu', 'Malay'], ['ml', 'മലയാളം', 'Malayalam'], ['mr', 'मराठी', 'Marathi'], ['ne', 'नेपाली', 'Nepali'], ['no', 'Norsk', 'Norwegian'], ['ps', 'پښتو', 'Pashto'], ['pl', 'Polski', 'Polish'],
  ['pt', 'Português', 'Portuguese'], ['pa', 'ਪੰਜਾਬੀ', 'Punjabi'], ['ro', 'Română', 'Romanian'], ['ru', 'Русский', 'Russian'], ['sd', 'سنڌي', 'Sindhi'], ['es', 'Español', 'Spanish'], ['sw', 'Kiswahili', 'Swahili'], ['sv', 'Svenska', 'Swedish'], ['ta', 'தமிழ்', 'Tamil'], ['te', 'తెలుగు', 'Telugu'], ['th', 'ไทย', 'Thai'], ['tr', 'Türkçe', 'Turkish'],
  ['uk', 'Українська', 'Ukrainian'], ['ur', 'اردو', 'Urdu'], ['vi', 'Tiếng Việt', 'Vietnamese'], ['zu', 'isiZulu', 'Zulu', 1],
];
export const langOf = c => LANGS.find(l => l[0] === c) || null;
export const langName = c => (langOf(c) || ['', 'Auto detect', 'Auto detect'])[2];
/** written without spaces between the words */
export const TIGHT = /[\u3040-\u30ff\u3400-\u9fff\u0e00-\u0e7f\u1000-\u109f\u1780-\u17ff]/;
/** written from right to left */
export const RTL = /[\u0590-\u08ff\ufb1d-\ufefc]/;
export const FILLER = /^(u+m+|u+h+|e+r+m*|h+m+|a+h+|e+h+|m+h*m+|উ+ম+|উ+হ+|হু+ম+|এ+ম+|অ্যা+|আঁ+|এ্যা+|আ+ম+|उ+म+|हम्म+|अं+|एं+)[.,!?।…]*$/i;
