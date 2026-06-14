import { BrowserRouter, Routes, Route } from "react-router-dom";
import Navigation from "./components/Navigation";
import Home from "./pages/Home";
import Profile from "./pages/Profile";
import CatDetail from "./pages/CatDetail";
import AdoptFlow from "./pages/AdoptFlow";
import Discover from "./pages/Discover";
import Messages from "./pages/Messages";

export default function App() {
  return (
    <BrowserRouter>
      <div className="pb-24 md:pb-0 min-h-screen">
        <Navigation />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/discover" element={<Discover />} />
          <Route path="/messages" element={<Messages />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/cat/:id" element={<CatDetail />} />
          <Route path="/adopt/:id" element={<AdoptFlow />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}
