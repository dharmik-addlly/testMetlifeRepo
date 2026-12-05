import { useEffect, useState, type JSX } from "react";
import { AddLeadView } from "./components/AddLeadView";
import { LeadDetailView } from "./components/LeadDetailView";
import { LeadListView } from "./components/LeadListView";
import { Navigation } from "./components/Navigation";

export function App(): JSX.Element {
  const [currentPath, setCurrentPath] = useState<string>(
    window.location.pathname || "/leads",
  );

  useEffect(() => {
    const onPopState = () => {
      setCurrentPath(window.location.pathname || "/leads");
    };
    window.addEventListener("popstate", onPopState);
    return () => {
      window.removeEventListener("popstate", onPopState);
    };
  }, []);

  const navigate = (path: string) => {
    window.history.pushState({}, "", path);
    setCurrentPath(path);
  };

  let viewComponent: JSX.Element;
  if (currentPath === "/add-lead") {
    viewComponent = <AddLeadView onNavigate={navigate} />;
  } else if (currentPath.startsWith("/leads/")) {
    const id = currentPath.substring("/leads/".length);
    viewComponent = <LeadDetailView leadId={id} onNavigate={navigate} />;
  } else {
    viewComponent = <LeadListView onNavigate={navigate} />;
  }

  return (
    <>
      <Navigation onNavigate={navigate} />
      <main className="app-container">{viewComponent}</main>
    </>
  );
}
