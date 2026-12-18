import "@navikt/ds-css";
import "@navikt/ds-css-internal";
import "nav-frontend-tabell-style";
import React from "react";
import { Location, Navigate, Route, Routes, useLocation } from "react-router-dom";
import Layout from "./components/layout/Layout";
import { pages } from "./components/layout/Navbar";
import AssociatedMessagesTable from "./pages/AssociatedMessagesTable";
import CpaXmlDetail from "./pages/CpaXmlDetail";
import CpaIdTable from "./pages/CpaIdTable";
import IsAlive from "./pages/IsAlive";
import IsReady from "./pages/IsReady";
import LoggTable from "./pages/LoggTable";
import AssociatedMessagesTableModal from "./pages/modals/AssociatedMessagesTableModal";
import CpaIdTableModal from "./pages/modals/CpaIdTableModal";
import CpaXmlModal from "./pages/modals/CpaXmlModal";
import LoggTableModal from "./pages/modals/LoggTableModal";
import { RouteLocationContext } from "./components/RouteLocationContext";
import { useTheme } from './hooks/useTheme';
import { useCompactness } from './hooks/useCompactness';
import './styles/theme-light.scss';
import './styles/theme-dark.scss';
import './styles/compactness-tight.scss';
import './styles/compactness-loose.scss';

export default function App() {
  const location = useLocation();
    const { theme, toggleTheme } = useTheme();
    const { compactness, toggleCompactness } = useCompactness();

  const state = location.state as { backgroundLocation?: Location };

  return (
    <div>
      <div style={{ position: "absolute", top: 0, right: 0 }}>
        <button onClick={toggleTheme} className={"theme-button"} style={{ width: "95px" }}>
          {theme === 'light' ? '🌙 Mørkt' : '☀️ Lyst'} tema
        </button>{' '}
      </div>
      <div style={{ position: "absolute", top: 0, right: 100 }}>
        <button onClick={toggleCompactness} className={"theme-button"} style={{ width: "95px" }}>
          {compactness === 'tight' ? '☰ Luftig' : '≡ Tett'} tema
        </button>{' '}
      </div>
      <RouteLocationContext.Provider value={state?.backgroundLocation || location}>
        <Routes location={state?.backgroundLocation || location}>
          <Route element={<Layout />}>
            {pages.map((page) => (
              <Route key={page.path} path={page.path} element={page.element} />
            ))}
            <Route path="/" element={<Navigate to="/meldinger" />} />
            <Route path="/logg/:mottakid" element={<LoggTable ebms={false} />} />
            <Route path="/loggebms/:mottakid" element={<LoggTable ebms={true} />} />
            <Route path="/cpaxmldetail/:cpaId" element={<CpaXmlDetail />} />
          </Route>
          <Route path="/cpa/:cpaid" element={<CpaIdTable />} />
          <Route path="/conversation/:conversationId/readableId/:readableId" element={<AssociatedMessagesTable />} />
          <Route path="/isalive" element={<IsAlive />} />
          <Route path="/isready" element={<IsReady />} />
          <Route path="/metrics" element={<div>Metrics</div>} />
        </Routes>
      </RouteLocationContext.Provider>

      {/* using react router functionality for showing modal with url change */}
      {state?.backgroundLocation && (
        <Routes>
          <Route path="/logg/:mottakid" element={<LoggTableModal ebms={false} />} />
          <Route path="/loggebms/:mottakid" element={<LoggTableModal ebms={true} />} />
          <Route path="/cpa/:cpaid" element={<CpaIdTableModal />} />
          <Route path="/conversation/:conversationId/readableId/:readableId" element={<AssociatedMessagesTableModal />} />
          <Route path="/cpaxmldetail/:cpaId" element={<CpaXmlModal />} />
        </Routes>
      )}
    </div>
  );
}
