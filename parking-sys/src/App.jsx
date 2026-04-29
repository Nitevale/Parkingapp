import { Route, Routes } from "react-router-dom";
import Navigation from "./components/Navigation";
import DashboardPage from "./pages/DashboardPage";
import EntryPage from "./pages/EntryPage";
import ExitPage from "./pages/ExitPage";
import SlotsPage from "./pages/SlotsPage";
import "./App.css";

function App() {
  return (
    <div className="app-shell">
      <Navigation />

      <main className="app-content">
        <Routes>
          <Route path="/" element={<DashboardPage />} />
          <Route path="/slots" element={<SlotsPage />} />
          <Route path="/entry" element={<EntryPage />} />
          <Route path="/exit" element={<ExitPage />} />
        </Routes>
      </main>
    </div>
  );
}

export default App;
