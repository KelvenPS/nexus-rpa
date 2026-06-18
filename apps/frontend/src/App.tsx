import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AppShell } from "./components/layout/AppShell";
import { RobotsPage } from "./pages/RobotsPage";
import { BuilderPage } from "./pages/BuilderPage";
import "./App.css";
import "./styles/builder.css";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<AppShell />}>
          <Route path="/" element={<Navigate to="/robots" replace />} />
          <Route path="/robots" element={<RobotsPage />} />
          <Route
            path="/robots/:robotId/builder"
            element={<BuilderPage />}
          />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;