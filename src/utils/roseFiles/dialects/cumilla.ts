import type { DialectFile } from './types';
/** কুমিল্লার ভাষা. LOCKED Dec 1 2026. */
export const CUMILLA: DialectFile = {
  id: 'Cumilla',
  name: 'Cumilla Bangla',
  native: 'কুমিল্লার ভাষা',
  guide: [
    'PRONOUNS: আপনি → আফনে, তুমি → তুমি, সে → হেয়.',
    'VERBS: করছো → করতাছো, যাচ্ছি → যাইতাছি, খেয়েছো → খাইছো নি, বলো → কও, শুনো → হুনো, দিচ্ছি → দিতাছি.',
    'WORDS: কী → কিতা, এখন → অহন, question tag "নি" (খাইছো নি?).',
    'EXAMPLES: "আমি রোজ, তুমি কিতা করতাছো?" · "খাইছো নি?" · "অহনই কইরা দিতাছি।"',
    'NEVER MIX IN: আঁই (Chattogram); মুই (Barishal).',
  ],
  swaps: [['বলো', 'কও'], ['এখন', 'অহন'], ['এখনই', 'অহনই'], ['করছি', 'করতাছি'], ['দিচ্ছি', 'দিতাছি'], ['শুনছি', 'হুনতাছি']],
};
