import { useState, type JSX, type SyntheticEvent } from "react";
import { createLead } from "../api";
import type { LeadSource } from "../types";

interface AddLeadViewProps {
  onNavigate: (path: string, successMessage?: string) => void;
}

interface FormErrors {
  full_name?: string;
  email?: string;
  source?: string;
}

function isValidEmail(email: string): boolean {
  const trimmed = email.trim();
  if (!trimmed) return false;
  if (trimmed.endsWith(".")) return false;
  if (trimmed.includes("..")) return false;
  const re = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  if (!re.test(trimmed)) return false;
  const parts = trimmed.split("@");
  if (parts.length !== 2) return false;
  const labels = parts[1].split(".");
  return labels.every((label) => label.length > 0);
}

export function AddLeadView({ onNavigate }: AddLeadViewProps): JSX.Element {
  const [fullName, setFullName] = useState<string>("");
  const [email, setEmail] = useState<string>("");
  const [source, setSource] = useState<LeadSource | "">("");
  const [errors, setErrors] = useState<FormErrors>({});
  const [conflictError, setConflictError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState<boolean>(false);

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};

    const trimmedName = fullName.trim();
    if (trimmedName.length === 0) {
      newErrors.full_name = "Full name cannot be empty or whitespace only";
    } else if (trimmedName.length > 80) {
      newErrors.full_name = "Full name cannot exceed 80 characters after trimming";
    }

    if (!isValidEmail(email)) {
      newErrors.email = "Please enter a valid email address";
    }

    if (!source || !["Website", "Referral", "Event"].includes(source)) {
      newErrors.source = "Please select an acquisition source";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: SyntheticEvent) => {
    e.preventDefault();
    setConflictError(null);

    if (!validateForm()) {
      return;
    }

    setSubmitting(true);
    try {
      await createLead({
        full_name: fullName.trim(),
        email: email.trim().toLowerCase(),
        source: source as LeadSource,
      });
      onNavigate("/leads", "Lead created successfully!");
    } catch (err: unknown) {
      if (err instanceof Error) {
        setConflictError(err.message);
      } else {
        setConflictError("An unexpected error occurred while creating lead");
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancel = () => {
    onNavigate("/leads");
  };

  return (
    <div className="card" data-testid="add-lead-view">
      <div className="card-header">
        <h1 className="card-title">Add New Lead</h1>
      </div>

      {conflictError && (
        <div className="alert alert-danger" data-testid="form-conflict-error">
          {conflictError}
        </div>
      )}

      <form
        data-testid="add-lead-form"
        onSubmit={(e) => {
          void handleSubmit(e);
        }}
        noValidate
      >
        <div className="form-group">
          <label htmlFor="full-name-input" className="form-label">
            Full Name <span className="required">*</span>
          </label>
          <input
            id="full-name-input"
            type="text"
            data-testid="full-name-input"
            className={`form-control ${errors.full_name ? "is-invalid" : ""}`}
            value={fullName}
            onChange={(e) => {
              setFullName(e.target.value);
            }}
            placeholder="Enter full name"
          />
          {errors.full_name && (
            <span className="invalid-feedback" data-testid="error-full-name">
              {errors.full_name}
            </span>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="email-input" className="form-label">
            Email Address <span className="required">*</span>
          </label>
          <input
            id="email-input"
            type="email"
            data-testid="email-input"
            className={`form-control ${errors.email ? "is-invalid" : ""}`}
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
            }}
            placeholder="e.g. mira.demo@example.com"
          />
          {errors.email && (
            <span className="invalid-feedback" data-testid="error-email">
              {errors.email}
            </span>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="source-select" className="form-label">
            Acquisition Source <span className="required">*</span>
          </label>
          <select
            id="source-select"
            data-testid="source-select"
            className={`form-control ${errors.source ? "is-invalid" : ""}`}
            value={source}
            onChange={(e) => {
              setSource(e.target.value as LeadSource | "");
            }}
          >
            <option value="">-- Select Source --</option>
            <option value="Website">Website</option>
            <option value="Referral">Referral</option>
            <option value="Event">Event</option>
          </select>
          {errors.source && (
            <span className="invalid-feedback" data-testid="error-source">
              {errors.source}
            </span>
          )}
        </div>

        <div className="actions-row">
          <button
            type="submit"
            data-testid="submit-lead-button"
            className="btn btn-primary"
            disabled={submitting}
          >
            {submitting ? "Saving..." : "Save Lead"}
          </button>
          <button
            type="button"
            data-testid="cancel-button"
            className="btn btn-secondary"
            onClick={handleCancel}
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}
