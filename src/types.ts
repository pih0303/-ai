export interface Member {
  id: number;
  name: string;
  phone: string;
  email: string;
  address: string;
  registration_date: string;
  status: string;
  notes: string;
}

export interface Offering {
  id: number;
  member_id: number;
  member_name?: string;
  amount: number;
  type: string;
  date: string;
}

export interface PrayerRequest {
  id: number;
  member_id: number;
  member_name?: string;
  content: string;
  date: string;
  is_answered: number;
}

export interface DashboardStats {
  memberCount: number;
  totalOffering: number;
  recentMembers: Member[];
}
