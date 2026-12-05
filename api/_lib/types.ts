export type EventStatus = 'booked' | 'in-progress' | 'completed';

export interface ShowEvent {
  id: string;
  title: string;
  date: string; // YYYY-MM-DD
  time: string;
  venue: string;
  city: string;
  note: string;
  status: EventStatus;
  visible: boolean;
}

export const STATUSES: EventStatus[] = ['booked', 'in-progress', 'completed'];
