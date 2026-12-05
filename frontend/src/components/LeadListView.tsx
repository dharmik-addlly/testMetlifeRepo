import { useEffect, useState, type JSX } from "react";
import { fetchLeads } from "../api";
import type { Lead, StatusFilterOption } from "../types";

interface LeadListViewProps {
  onNavigate: (path: string) => void;
  successMessage?: string | null;
}

export function LeadListView({
  onNavigate,
  successMessage,
}: LeadListViewProps): JSX.Element {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [allLeadsCount, setAllLeadsCount] = useState<number | null>(null);
  const [statusFilter, setStatusFilter] = useState<StatusFilterOption>("All");
  const [loading, setLoading] = useState<boolean>(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    let ignore = false;
    const loadLeads = async () => {
      try {
        const result = await fetchLeads(statusFilter);
        let totalCount = result.length;
        if (statusFilter !== "All") {
          const allResult = await fetchLeads("All");
          totalCount = allResult.length;
        }
        if (!ignore) {
          setLeads(result);
          setAllLeadsCount(totalCount);
          setErrorMessage(null);
        }
      } catch (err: unknown) {
        if (!ignore) {
          const message =
            err instanceof Error ? err.message : "Persistence query failed";
          setErrorMessage(message);
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    void loadLeads();

    return () => {
      ignore = true;
    };
  }, [statusFilter]);

  const handleFilterChange = (filter: StatusFilterOption) => {
    setStatusFilter(filter);
  };

  const isDatabaseEmpty = allLeadsCount === 0;
  const isFilteredEmpty = !isDatabaseEmpty && leads.length === 0 && !loading;

  return (
    <div className="card" data-testid="lead-list-view">
      <div className="card-header">
        <h1 className="card-title">Lead Register</h1>
        <button
          type="button"
          data-testid="add-lead-button"
          className="btn btn-primary"
          onClick={() => {
            onNavigate("/add-lead");
          }}
        >
          Add Lead
        </button>
      </div>

      {successMessage && (
        <div className="alert alert-success" data-testid="success-message">
          {successMessage}
        </div>
      )}

      {errorMessage && (
        <div className="alert alert-danger" data-testid="error-message">
          {errorMessage}
        </div>
      )}

      <div className="filter-bar" data-testid="status-filter">
        <span className="filter-label">Filter by Status:</span>
        <div className="filter-buttons">
          {(["All", "New", "Contacted", "Closed"] as StatusFilterOption[]).map(
            (opt) => (
              <button
                key={opt}
                type="button"
                data-testid={`filter-btn-${opt.toLowerCase()}`}
                className={`filter-btn ${statusFilter === opt ? "active" : ""}`}
                onClick={() => {
                  handleFilterChange(opt);
                }}
              >
                {opt}
              </button>
            ),
          )}
        </div>
      </div>

      {loading ? (
        <div style={{ padding: "2rem", textAlign: "center", color: "#64748b" }}>
          Loading leads...
        </div>
      ) : isDatabaseEmpty ? (
        <div className="empty-state" data-testid="empty-state">
          <h2 className="empty-title">No leads exist in the database</h2>
          <p className="empty-desc">
            Your lead register is currently empty. Click &apos;Add Lead&apos; to capture
            a new lead.
          </p>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              onNavigate("/add-lead");
            }}
          >
            Add Lead
          </button>
        </div>
      ) : isFilteredEmpty ? (
        <div className="no-results-state" data-testid="no-results-state">
          <h2 className="empty-title">No matching lead records</h2>
          <p className="empty-desc">
            No leads found matching status filter &apos;{statusFilter}&apos;. Select
            &apos;All&apos; to view all records.
          </p>
        </div>
      ) : (
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Full Name</th>
                <th>Email Address</th>
                <th>Source</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {leads.map((lead) => (
                <tr
                  key={lead.id}
                  data-testid={`lead-row-${lead.id}`}
                  className="clickable-row"
                  onClick={() => {
                    onNavigate(`/leads/${lead.id}`);
                  }}
                >
                  <td data-testid="lead-name">{lead.full_name}</td>
                  <td data-testid="lead-email">{lead.email}</td>
                  <td data-testid="lead-source">{lead.source}</td>
                  <td data-testid="lead-status">
                    <span className={`badge badge-${lead.status.toLowerCase()}`}>
                      {lead.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
