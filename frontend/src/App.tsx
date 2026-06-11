import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Navbar } from "./components/Navbar";
import { Home } from "./pages/Home";
import { Knowledge } from "./pages/Knowledge";
import { Chat } from "./pages/Chat";
import { Login } from "./pages/Login";
import { History } from "./pages/History";

export default function App() {
  return (
    <BrowserRouter>
      <div className="min-h-full">
        <Navbar />
        <main>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/knowledge" element={<Knowledge />} />
            <Route path="/chat" element={<Chat />} />
            <Route path="/history" element={<History />} />
            <Route path="/login" element={<Login />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}
