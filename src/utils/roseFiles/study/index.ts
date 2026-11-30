// LOCKED (owner, Dec 1 2026): change only when MD YOUSUF KHAN asks.
/** ROSE study + personal knowledge files (owner, Dec 1 2026): one file per class, group, diploma technology,
 * BSc subject and personal topic. Each is synced to the server by roseBrainFiles.ts and picked by meaning. */
import * as CLASS_01_02 from './class-01-02';
import * as CLASS_03_05 from './class-03-05';
import * as CLASS_06_08 from './class-06-08';
import * as SSC_COMMON from './ssc-common';
import * as SSC_SCIENCE from './ssc-science';
import * as SSC_BUSINESS from './ssc-business';
import * as SSC_HUMANITIES from './ssc-humanities';
import * as HSC_COMMON from './hsc-common';
import * as HSC_SCIENCE from './hsc-science';
import * as HSC_BUSINESS from './hsc-business';
import * as HSC_HUMANITIES from './hsc-humanities';
import * as DIPLOMA_COMPUTER from './diploma-computer';
import * as DIPLOMA_ELECTRICAL from './diploma-electrical';
import * as DIPLOMA_ELECTRONICS from './diploma-electronics';
import * as DIPLOMA_MECHANICAL from './diploma-mechanical';
import * as DIPLOMA_CIVIL from './diploma-civil';
import * as DIPLOMA_POWER from './diploma-power';
import * as DIPLOMA_AUTOMOBILE from './diploma-automobile';
import * as DIPLOMA_RAC from './diploma-rac';
import * as DIPLOMA_ARCHITECTURE from './diploma-architecture';
import * as DIPLOMA_CIVIL_WOOD from './diploma-civil-wood';
import * as DIPLOMA_ELECTROMEDICAL from './diploma-electromedical';
import * as DIPLOMA_TELECOM from './diploma-telecom';
import * as DIPLOMA_TEXTILE from './diploma-textile';
import * as DIPLOMA_CHEMICAL from './diploma-chemical';
import * as DIPLOMA_FOOD from './diploma-food';
import * as DIPLOMA_SURVEYING from './diploma-surveying';
import * as DIPLOMA_MARINE from './diploma-marine';
import * as BSC_CSE from './bsc-cse';
import * as BSC_EEE from './bsc-eee';
import * as BSC_CIVIL from './bsc-civil';
import * as BSC_MECHANICAL from './bsc-mechanical';
import * as BSC_TEXTILE from './bsc-textile';
import * as BSC_BBA from './bsc-bba';
import * as BSC_SCIENCE_HONOURS from './bsc-science-honours';
import * as BSC_ARTS_HONOURS from './bsc-arts-honours';
import * as ADMISSION_PREP from './admission-prep';
import * as JOB_PREP from './job-prep';
import * as PERSONAL_REMINDERS from './personal-reminders';
import * as PERSONAL_CALLS_MESSAGES from './personal-calls-messages';
import * as PERSONAL_ENTERTAINMENT from './personal-entertainment';
import * as PERSONAL_TRAVEL from './personal-travel';
import * as PERSONAL_HEALTH_LIFE from './personal-health-life';
import * as PERSONAL_CHAT_MEMORY from './personal-chat-memory';

export const STUDY_FILES: Array<{ slug: string; title: string; body: string }> = [
  { slug: 'class-01-02', title: CLASS_01_02.TITLE, body: CLASS_01_02.BODY },
  { slug: 'class-03-05', title: CLASS_03_05.TITLE, body: CLASS_03_05.BODY },
  { slug: 'class-06-08', title: CLASS_06_08.TITLE, body: CLASS_06_08.BODY },
  { slug: 'ssc-common', title: SSC_COMMON.TITLE, body: SSC_COMMON.BODY },
  { slug: 'ssc-science', title: SSC_SCIENCE.TITLE, body: SSC_SCIENCE.BODY },
  { slug: 'ssc-business', title: SSC_BUSINESS.TITLE, body: SSC_BUSINESS.BODY },
  { slug: 'ssc-humanities', title: SSC_HUMANITIES.TITLE, body: SSC_HUMANITIES.BODY },
  { slug: 'hsc-common', title: HSC_COMMON.TITLE, body: HSC_COMMON.BODY },
  { slug: 'hsc-science', title: HSC_SCIENCE.TITLE, body: HSC_SCIENCE.BODY },
  { slug: 'hsc-business', title: HSC_BUSINESS.TITLE, body: HSC_BUSINESS.BODY },
  { slug: 'hsc-humanities', title: HSC_HUMANITIES.TITLE, body: HSC_HUMANITIES.BODY },
  { slug: 'diploma-computer', title: DIPLOMA_COMPUTER.TITLE, body: DIPLOMA_COMPUTER.BODY },
  { slug: 'diploma-electrical', title: DIPLOMA_ELECTRICAL.TITLE, body: DIPLOMA_ELECTRICAL.BODY },
  { slug: 'diploma-electronics', title: DIPLOMA_ELECTRONICS.TITLE, body: DIPLOMA_ELECTRONICS.BODY },
  { slug: 'diploma-mechanical', title: DIPLOMA_MECHANICAL.TITLE, body: DIPLOMA_MECHANICAL.BODY },
  { slug: 'diploma-civil', title: DIPLOMA_CIVIL.TITLE, body: DIPLOMA_CIVIL.BODY },
  { slug: 'diploma-power', title: DIPLOMA_POWER.TITLE, body: DIPLOMA_POWER.BODY },
  { slug: 'diploma-automobile', title: DIPLOMA_AUTOMOBILE.TITLE, body: DIPLOMA_AUTOMOBILE.BODY },
  { slug: 'diploma-rac', title: DIPLOMA_RAC.TITLE, body: DIPLOMA_RAC.BODY },
  { slug: 'diploma-architecture', title: DIPLOMA_ARCHITECTURE.TITLE, body: DIPLOMA_ARCHITECTURE.BODY },
  { slug: 'diploma-civil-wood', title: DIPLOMA_CIVIL_WOOD.TITLE, body: DIPLOMA_CIVIL_WOOD.BODY },
  { slug: 'diploma-electromedical', title: DIPLOMA_ELECTROMEDICAL.TITLE, body: DIPLOMA_ELECTROMEDICAL.BODY },
  { slug: 'diploma-telecom', title: DIPLOMA_TELECOM.TITLE, body: DIPLOMA_TELECOM.BODY },
  { slug: 'diploma-textile', title: DIPLOMA_TEXTILE.TITLE, body: DIPLOMA_TEXTILE.BODY },
  { slug: 'diploma-chemical', title: DIPLOMA_CHEMICAL.TITLE, body: DIPLOMA_CHEMICAL.BODY },
  { slug: 'diploma-food', title: DIPLOMA_FOOD.TITLE, body: DIPLOMA_FOOD.BODY },
  { slug: 'diploma-surveying', title: DIPLOMA_SURVEYING.TITLE, body: DIPLOMA_SURVEYING.BODY },
  { slug: 'diploma-marine', title: DIPLOMA_MARINE.TITLE, body: DIPLOMA_MARINE.BODY },
  { slug: 'bsc-cse', title: BSC_CSE.TITLE, body: BSC_CSE.BODY },
  { slug: 'bsc-eee', title: BSC_EEE.TITLE, body: BSC_EEE.BODY },
  { slug: 'bsc-civil', title: BSC_CIVIL.TITLE, body: BSC_CIVIL.BODY },
  { slug: 'bsc-mechanical', title: BSC_MECHANICAL.TITLE, body: BSC_MECHANICAL.BODY },
  { slug: 'bsc-textile', title: BSC_TEXTILE.TITLE, body: BSC_TEXTILE.BODY },
  { slug: 'bsc-bba', title: BSC_BBA.TITLE, body: BSC_BBA.BODY },
  { slug: 'bsc-science-honours', title: BSC_SCIENCE_HONOURS.TITLE, body: BSC_SCIENCE_HONOURS.BODY },
  { slug: 'bsc-arts-honours', title: BSC_ARTS_HONOURS.TITLE, body: BSC_ARTS_HONOURS.BODY },
  { slug: 'admission-prep', title: ADMISSION_PREP.TITLE, body: ADMISSION_PREP.BODY },
  { slug: 'job-prep', title: JOB_PREP.TITLE, body: JOB_PREP.BODY },
  { slug: 'personal-reminders', title: PERSONAL_REMINDERS.TITLE, body: PERSONAL_REMINDERS.BODY },
  { slug: 'personal-calls-messages', title: PERSONAL_CALLS_MESSAGES.TITLE, body: PERSONAL_CALLS_MESSAGES.BODY },
  { slug: 'personal-entertainment', title: PERSONAL_ENTERTAINMENT.TITLE, body: PERSONAL_ENTERTAINMENT.BODY },
  { slug: 'personal-travel', title: PERSONAL_TRAVEL.TITLE, body: PERSONAL_TRAVEL.BODY },
  { slug: 'personal-health-life', title: PERSONAL_HEALTH_LIFE.TITLE, body: PERSONAL_HEALTH_LIFE.BODY },
  { slug: 'personal-chat-memory', title: PERSONAL_CHAT_MEMORY.TITLE, body: PERSONAL_CHAT_MEMORY.BODY },
];
