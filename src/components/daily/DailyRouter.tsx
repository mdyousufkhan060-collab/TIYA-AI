/** 🔒 Dec 12 2026 (owner OK, personal-student-mockup): which daily page to show. Each page is its own file. */
import React from 'react';
import { MyDayPage } from './MyDayPage';
import { RemindersPage } from './RemindersPage';
import { PrayerTimesPage } from './PrayerTimesPage';
import { ExpensesPage } from './ExpensesPage';
import { ReadPaperPage } from './ReadPaperPage';
import { ClassRoutinePage } from './ClassRoutinePage';
import { QuizMePage } from './QuizMePage';
import { StudyTimerPage } from './StudyTimerPage';

export const DAILY_PAGES = ['my_day', 'reminders', 'prayer_times', 'expenses', 'read_paper', 'class_routine', 'quiz_me', 'study_timer'];

export const DailyRouter: React.FC<{ page: string; student: boolean; onBack: () => void; onOpen: (p: string) => void }> = ({ page, student, onBack, onOpen }) => {
  switch (page) {
    case 'my_day': return <MyDayPage onBack={onBack} onOpen={onOpen} student={student} />;
    case 'reminders': return <RemindersPage onBack={onBack} />;
    case 'prayer_times': return <PrayerTimesPage onBack={onBack} />;
    case 'expenses': return <ExpensesPage onBack={onBack} />;
    case 'read_paper': return <ReadPaperPage onBack={onBack} />;
    case 'class_routine': return <ClassRoutinePage onBack={onBack} />;
    case 'quiz_me': return <QuizMePage onBack={onBack} />;
    case 'study_timer': return <StudyTimerPage onBack={onBack} />;
    default: return null;
  }
};
export default DailyRouter;
