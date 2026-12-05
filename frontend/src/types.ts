export type LeadSource = "Website" | "Referral" | "Event";
export type LeadStatus = "New" | "Contacted" | "Closed";
export type StatusFilterOption = "All" | LeadStatus;

export interface Lead {
  id: string;
  full_name: string;
  email: string;
  source: LeadSource;
  status: LeadStatus;
  created_at: string;
}

export interface LeadCreatePayload {
  full_name: string;
  email: string;
  source: LeadSource;
}
