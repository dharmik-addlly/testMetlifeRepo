import { useEffect, useState, type JSX } from "react";
import { ApiError, fetchLeadById, updateLeadStatus } from "../api";
import type { Lead, LeadStatus } from "../types";

interface LeadDetailViewProps {
  leadId: string;
  onNavigate: (path: string) => void;
}

export function LeadDetailView({
  leadId,
  onNavigate,
}: LeadDetailViewProps): JSX.Element {
  const [lead, setLead] = useState<Lead | null>(null);
  const [selectedStatus, setSelectedStatus] = useState<LeadStatus>("New");
  const [loading, setLoading] = useState<boolean>(true);
  const [updatingStatus, setUpdatingStatus] = useState<boolean>(false);
  const [notFound, setNotFound] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [statusSuccessMessage, setStatusSuccessMessage] = useState<string | null>(null);

  useEffect(() => {
    let ignore = false;
    const loadDetail = async () => {
      setLoading(true);
      setNotFound(false);
      setErrorMessage(null);
      try {
        const data = await fetchLeadById(leadId);
        if (!ignore) {
          setLead(data);
          setSelectedStatus(data.status);
        }
      } catch (err: unknown) {
        if (!ignore) {
          if (err instanceof ApiError && err.status === 404) {
            setNotFound(true);
          } else {
            const msg =
              err instanceof Error ? err.message : "Failed to load lead details";
            setErrorMessage(msg);
          }
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    void loadDetail();

    return () => {
      ignore = true;
    };
  }, [leadId]);

  const handleStatusUpdate = async () => {
    if (!lead) return;
    setUpdatingStatus(true);
    setErrorMessage(null);
    setStatusSuccessMessage(null);
    try {
      const updated = await updateLeadStatus(lead.id, selectedStatus);
      setLead(updated);
      setStatusSuccessMessage("Status updated successfully!");
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to update lead status";
      setErrorMessage(msg);
    } finally {
      setUpdatingStatus(false);
    }
  };

  return (
    <div className="card" data-testid="lead-detail-view">
      <div className="card-header">
        <h1 className="card-title">Lead Details</h1>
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

      {statusSuccessMessage && (
        <div className="alert alert-success" data-testid="status-success-message">
          {statusSuccessMessage}
        </div>
      )}

      {errorMessage && (
        <div className="alert alert-danger" data-testid="error-message">
          {errorMessage}
        </div>
      )}

      {loading ? (
        <div style={{ padding: "2rem", textAlign: "center", color: "#64748b" }}>
          Loading lead details...
        </div>
      ) : notFound ? (
        <div className="empty-state" data-testid="not-found-view">
          <h2 className="empty-title">Lead Not Found</h2>
          <p className="empty-desc">
            No lead record was found matching ID &apos;{leadId}&apos;.
          </p>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              onNavigate("/leads");
            }}
          >
            Back to Lead List
          </button>
        </div>
      ) : lead ? (
        <div>
          <div className="detail-grid">
            <div className="detail-item">
              <div className="detail-label">Lead ID</div>
              <div className="detail-value" data-testid="detail-id">
                {lead.id}
              </div>
            </div>

            <div className="detail-item">
              <div className="detail-label">Full Name</div>
              <div className="detail-value" data-testid="detail-full-name">
                {lead.full_name}
              </div>
            </div>

            <div className="detail-item">
              <div className="detail-label">Email Address</div>
              <div className="detail-value" data-testid="detail-email">
                {lead.email}
              </div>
            </div>

            <div className="detail-item">
              <div className="detail-label">Acquisition Source</div>
              <div className="detail-value" data-testid="detail-source">
                {lead.source}
              </div>
            </div>

            <div className="detail-item">
              <div className="detail-label">Status</div>
              <div className="detail-value" data-testid="detail-status">
                <span className={`badge badge-${lead.status.toLowerCase()}`}>
                  {lead.status}
                </span>
              </div>
              <div
                style={{
                  marginTop: "0.75rem",
                  display: "flex",
                  gap: "0.5rem",
                  alignItems: "center",
                  flexWrap: "wrap",
                }}
              >
                <select
                  id="status-update-select"
                  data-testid="status-update-select"
                  className="form-control"
                  style={{ maxWidth: "160px" }}
                  value={selectedStatus}
                  onChange={(e) => {
                    setSelectedStatus(e.target.value as LeadStatus);
                  }}
                >
                  <option value="New">New</option>
                  <option value="Contacted">Contacted</option>
                  <option value="Closed">Closed</option>
                </select>
                <button
                  type="button"
                  data-testid="update-status-button"
                  className="btn btn-primary"
                  disabled={updatingStatus}
                  onClick={() => {
                    void handleStatusUpdate();
                  }}
                >
                  {updatingStatus ? "Updating..." : "Update Status"}
                </button>
              </div>
            </div>

            <div className="detail-item">
              <div className="detail-label">Created At (UTC)</div>
              <div className="detail-value" data-testid="detail-created-at">
                {lead.created_at}
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
