import type { JSX } from "react";

interface AddLeadViewProps {
  onNavigate: (path: string) => void;
}

export function AddLeadView({ onNavigate }: AddLeadViewProps): JSX.Element {
  return (
    <div className="card" data-testid="add-lead-view">
      <div className="card-header">
        <h1 className="card-title">Add New Lead</h1>
      </div>
      <p style={{ marginBottom: "1rem", color: "#64748b" }}>
        Lead creation form is pending implementation in TASK-002.
      </p>
      <div className="actions-row">
        <button
          type="button"
          data-testid="cancel-button"
          className="btn btn-secondary"
          onClick={() => {
            onNavigate("/leads");
          }}
        >
          Cancel
        </button>
      </div>
    </div>
  );
}
