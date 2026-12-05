import { useEffect, useState, type JSX } from "react";
import { ApiError, fetchLeadById } from "../api";
import type { Lead } from "../types";

interface LeadDetailViewProps {
  leadId: string;
  onNavigate: (path: string) => void;
}

export function LeadDetailView({
  leadId,
  onNavigate,
}: LeadDetailViewProps): JSX.Element {
  const [lead, setLead] = useState<Lead | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [notFound, setNotFound] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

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
      ) : errorMessage ? (
        <div className="alert alert-danger" data-testid="error-message">
          {errorMessage}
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
