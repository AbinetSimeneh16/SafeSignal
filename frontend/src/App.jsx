import { Route, Routes } from "react-router-dom";
import Navbar from "./components/Navbar";
import HomePage from "./pages/HomePage";
import ModulePlaceholder from "./pages/ModulePlaceholder";

export default function App() {
  return (
    <div className="app-shell">
      <Navbar />
      <main className="main-content">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route
            path="/analyzer"
            element={
              <ModulePlaceholder
                title="Suspicious Account Watch & Message Analyzer"
                ownerHint="Owner: account_watch module"
              />
            }
          />
          <Route
            path="/incidents"
            element={
              <ModulePlaceholder
                title="Incident Reporting & Safety Alerts"
                ownerHint="Owner: incidents module"
              />
            }
          />
          <Route
            path="/emergency"
            element={
              <ModulePlaceholder
                title="Emergency Contacts & Safety Check-Ins"
                ownerHint="Owner: emergency module"
              />
            }
          />
          <Route
            path="/community"
            element={
              <ModulePlaceholder
                title="Community Forum"
                ownerHint="Owner: community module"
              />
            }
          />
          <Route
            path="/auth"
            element={
              <ModulePlaceholder
                title="Sign In, Preferences & Consent"
                ownerHint="Owner: users module"
              />
            }
          />
        </Routes>
      </main>
    </div>
  );
}
