import type { JSX } from "react";

interface NavigationProps {
  onNavigate: (path: string) => void;
}

export function Navigation({ onNavigate }: NavigationProps): JSX.Element {
  return (
    <header>
      <button
        type="button"
        className="logo"
        style={{
          background: "none",
          border: "none",
          padding: 0,
          cursor: "pointer",
        }}
        onClick={() => {
          onNavigate("/leads");
        }}
      >
        Mini Lead Register
      </button>
      <div className="nav-links">
        <button
          type="button"
          data-testid="nav-lead-list"
          className="btn btn-secondary"
          onClick={() => {
            onNavigate("/leads");
          }}
        >
          Lead List
        </button>
        <button
          type="button"
          data-testid="nav-add-lead"
          className="btn btn-primary"
          onClick={() => {
            onNavigate("/add-lead");
          }}
        >
          Add Lead
        </button>
      </div>
    </header>
  );
}
