import { Route, Routes } from "react-router-dom";
import Footer from "./components/Footer";
import Navbar from "./components/Navbar";
import OfflineBanner from "./components/OfflineBanner";
import QuickExit from "./components/QuickExit";
import DisguiseGate from "./features/disguise/DisguiseGate";
import { useT } from "./i18n/LanguageContext";
import AccountPage from "./pages/AccountPage";
import AnalyzerPage from "./pages/AnalyzerPage";
import AssistantPage from "./pages/AssistantPage";
import CommunityPage from "./pages/CommunityPage";
import EmergencyPage from "./pages/EmergencyPage";
import GuidesPage from "./pages/GuidesPage";
import HomePage from "./pages/HomePage";
import ImpactPage from "./pages/ImpactPage";
import IncidentsPage from "./pages/IncidentsPage";
import NotFoundPage from "./pages/NotFoundPage";
import PartnersPage from "./pages/PartnersPage";
import UssdPage from "./pages/UssdPage";

export default function App() {
  const t = useT();

  return (
    // Disguise mode: shows a weather page until the PIN is entered.
    <DisguiseGate>
      <div className="app-shell">
        <a href="#main" className="skip-link">
          {t("nav.skip")}
        </a>
        <Navbar />
        <OfflineBanner />
        <main id="main" className="main-content container">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/analyzer" element={<AnalyzerPage />} />
            <Route path="/incidents" element={<IncidentsPage />} />
            <Route path="/emergency" element={<EmergencyPage />} />
            <Route path="/community" element={<CommunityPage />} />
            <Route path="/guides" element={<GuidesPage />} />
            <Route path="/guides/:slug" element={<GuidesPage />} />
            <Route path="/assistant" element={<AssistantPage />} />
            <Route path="/partners" element={<PartnersPage />} />
            <Route path="/ussd" element={<UssdPage />} />
            <Route path="/impact" element={<ImpactPage />} />
            <Route path="/auth" element={<AccountPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </main>
        <Footer />
        <QuickExit />
      </div>
    </DisguiseGate>
  );
}
