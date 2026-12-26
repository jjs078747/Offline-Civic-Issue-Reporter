export type Status = 'pending' | 'in_progress' | 'resolved';

export type Report = {
  id: string;
  userId: string;
  title: string;
  description: string;
  category: string;
  status: Status;
  lat: number | null;
  lng: number | null;
  photo: string;
  createdAt: number;
  updatedAt: number;
};

export type LocalReport = Report & { isNew: number; statusChanged: number };

export type User = { uid: string; email: string; isAdmin: boolean };
