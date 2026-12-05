import type { Lead, LeadCreatePayload, StatusFilterOption } from "./types";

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

export async function fetchLeadById(id: string): Promise<Lead> {
  const response = await fetch(`/api/leads/${encodeURIComponent(id)}`);
  if (response.status === 404) {
    throw new ApiError("Lead record not found", 404);
  }
  if (!response.ok) {
    throw new ApiError("Failed to fetch lead details", response.status);
  }
  const data = (await response.json()) as Lead;
  return data;
}

export async function updateLeadStatus(id: string, status: string): Promise<Lead> {
  const response = await fetch(`/api/leads/${encodeURIComponent(id)}/status`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ status }),
  });

  if (!response.ok) {
    let errorDetail = "Failed to update lead status";
    try {
      const data = (await response.json()) as { detail?: string };
      if (data.detail) {
        errorDetail = data.detail;
      }
    } catch {
      // ignore
    }
    throw new ApiError(errorDetail, response.status);
  }

  const data = (await response.json()) as Lead;
  return data;
}

export async function createLead(payload: LeadCreatePayload): Promise<Lead> {
  const response = await fetch("/api/leads", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    let errorDetail = "Failed to create lead record";
    try {
      const data = (await response.json()) as { detail?: string };
      if (data.detail) {
        errorDetail = data.detail;
      }
    } catch {
      // ignore
    }
    throw new ApiError(errorDetail, response.status);
  }

  const data = (await response.json()) as Lead;
  return data;
}
