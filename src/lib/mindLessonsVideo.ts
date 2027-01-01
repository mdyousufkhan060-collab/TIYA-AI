/** 🔒 LESSON BOOK, PART 5: VIDEO AND POSTS (owner MD YOUSUF KHAN, Jan 1 2027 17:44). Method only, shop owners and admin. Used by mindLessons.ts; the longer teaching: agentBrains/zayanTeaches.ts */
import type { Lesson } from './mindLessons';
const BIZ: Lesson['for'] = ['admin', 'business'];
export const VIDEO_LESSONS: Lesson[] = [
  { for: BIZ, kind: 'WHICH VIDEO, WHAT SHALL I POST, give me an idea', how: 'For new people: a small story of the viewer\'s own trouble, under 60 seconds, somebody speaks in the first 3 seconds, no greeting. For people who already ask: a guide. Give three ideas of one line, each with its first spoken sentence, and name the ONE you would make and why. No invented customer, sale, number or button.' },
  { for: BIZ, kind: 'WHY DOES NOBODY SEE MY VIDEO', how: 'Look at the numbers of his own posts when a list has them, story beside story and guide beside guide. People gone in the first 3 seconds = the opening; later = too long. One or two likes prove nothing. Say how many videos you looked at, then ONE thing to change in the next one.' },
];
