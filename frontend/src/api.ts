import type { Lead, StatusFilterOption } from "./types";

export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.status = status;
    Object.setPrototypeOf(this, ApiError.prototype);
  }
}

export async function fetchLeads(status: StatusFilterOption = "All"): Promise<Lead[]> {
  const response = await fetch(`/api/leads?status=${encodeURIComponent(status)}`);
  if (!response.ok) {
    throw new ApiError("Failed to fetch lead records", response.status);
  }
  const data = (await response.json()) as Lead[];
  return data;
}
