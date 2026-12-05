import { useEffect, useState, type JSX } from "react";
import { AddLeadView } from "./components/AddLeadView";
import { LeadDetailView } from "./components/LeadDetailView";
import { LeadListView } from "./components/LeadListView";
import { Navigation } from "./components/Navigation";

export function App(): JSX.Element {
  const [currentPath, setCurrentPath] = useState<string>(
    window.location.pathname || "/leads",
  );
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  useEffect(() => {
    const onPopState = () => {
      setCurrentPath(window.location.pathname || "/leads");
      setSuccessMessage(null);
    };
    window.addEventListener("popstate", onPopState);
    return () => {
      window.removeEventListener("popstate", onPopState);
    };
  }, []);

  const navigate = (path: string, message?: string) => {
    window.history.pushState({}, "", path);
    setCurrentPath(path);
    setSuccessMessage(message ?? null);
  };

  let viewComponent: JSX.Element;
  if (currentPath === "/add-lead") {
    viewComponent = <AddLeadView onNavigate={navigate} />;
  } else if (currentPath.startsWith("/leads/")) {
    const id = currentPath.substring("/leads/".length);
    viewComponent = <LeadDetailView leadId={id} onNavigate={navigate} />;
  } else {
    viewComponent = (
      <LeadListView onNavigate={navigate} successMessage={successMessage} />
    );
  }

  return (
    <>
      <Navigation onNavigate={navigate} />
      <main className="app-container">{viewComponent}</main>
    </>
  );
}
