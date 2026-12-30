import { useState } from "react";
import reactLogo from "./assets/react.svg";
import viteLogo from "./assets/vite.svg";
import heroImg from "./assets/hero.png";
import { Routes, Route } from "react-router-dom";
import {Toaster} from'react-hot-toast';
import UserProvider from "./context/userContext";
import LandingPage from "./Pages/LandingPage.jsx";
import DashboadPage from "./Pages/DashboadPage.jsx";
import ResumeEditor from "./Pages/ResumeEditor.jsx";
import BotRenderPage from "./Pages/BotRenderPage.jsx";
import BotBgRemovePage from "./Pages/BotBgRemovePage.jsx";
function App() {
  const [count, setCount] = useState(0);

  return (
    <UserProvider>
      <Toaster position="top-center" />
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/dashboad" element={<DashboadPage/>} />
        <Route path="/resume/:id" element={<ResumeEditor/>} />
        <Route path="/bot-render" element={<BotRenderPage />} />
        <Route path="/bot-bg-remove" element={<BotBgRemovePage />} />
      </Routes>
    </UserProvider>
  );
}

export default App;
