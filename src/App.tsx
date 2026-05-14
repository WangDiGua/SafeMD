import { BrowserRouter, Routes, Route } from "react-router-dom";
import Layout from "./components/Layout";
import Home from "./pages/Home";
import Workspace from "./pages/Workspace";
import Templates from "./pages/Templates";
import Knowledge from "./pages/Knowledge";
import Export from "./pages/Export";
import Settings from "./pages/Settings";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="workspace" element={<Workspace />} />
          <Route path="templates" element={<Templates />} />
          <Route path="knowledge" element={<Knowledge />} />
          <Route path="export" element={<Export />} />
          <Route path="settings" element={<Settings />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
