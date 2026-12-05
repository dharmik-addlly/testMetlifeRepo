import type { JSX } from "react";

interface LeadDetailViewProps {
  leadId: string;
  onNavigate: (path: string) => void;
}

export function LeadDetailView({
  leadId,
  onNavigate,
}: LeadDetailViewProps): JSX.Element {
  return (
    <div className="card" data-testid="lead-detail-view">
      <div className="card-header">
        <h1 className="card-title">Lead Details</h1>
      </div>
      <p style={{ marginBottom: "1rem", color: "#64748b" }}>
        Lead detail view for identifier &apos;{leadId}&apos; is pending implementation
        in TASK-003.
      </p>
      <div className="actions-row">
        <button
          type="button"
          data-testid="back-to-list-button"
          className="btn btn-secondary"
          onClick={() => {
            onNavigate("/leads");
          }}
        >
          Back to List
        </button>
      </div>
    </div>
  );
}
