import { Type } from '@angular/core';

export interface Slide {
  id: string;
  title: string;
  lead?: string;
  minutes: number;
  /** Shows the "Reset demo" button, which re-creates the slide component. */
  interactive?: boolean;
  /** Full-screen slide without the title header. */
  hero?: boolean;
  notes: string;
  component: Type<unknown>;
}

export interface Session {
  id: string;
  title: string;
  slides: readonly Slide[];
}

export const totalMinutes = (session: Session) =>
  session.slides.reduce((sum, s) => sum + s.minutes, 0);

// Part 1 (/part-1) and Part 2 (/part-2) stay reachable by URL; they're hidden from the
// navigation for the Microsoft Night talk.
export const sessionLinks = [
  { path: '/talk', label: 'Talk' },
  { path: '/lab', label: 'Lab' },
] as const;
