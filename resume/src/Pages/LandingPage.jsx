import { Menu, X } from "lucide-react";
import { useState, useContext, useEffect } from "react";
import { UserContext } from "../context/userContext.jsx";
import Login from "../components/Login.jsx";
import Register from "../components/Register.jsx";
import {useNavigate} from 'react-router-dom'
import CardUser from "../components/CardUser.jsx";
import Modal from "../components/Modal.jsx";
import CardLogoutButton from "../components/CardLogoutButton.jsx";
// New sections
import HeroSection from "../components/HeroSection.jsx";
import FeaturesSection from "../components/FeaturesSection.jsx";
import TemplatesSection from "../components/TemplatesSection.jsx";
import StatsSection from "../components/StatsSection.jsx";
import CTASection from "../components/CTASection.jsx";
import Footer from "../components/Footer.jsx";

const NAV_LINKS = ["Home", "Templates", "Features", "Contact"];

const LandingPage = () => {
  const [open, setOpen] = useState(false);
  const { user, loading, clearUser } = useContext(UserContext);
  const [openAuthModal, setOpenAuthModal] = useState(false);
  const [currentPage, setCurrentPage] = useState("");
  const navigation = useNavigate();

  // Close modal when user logs in
  useEffect(() => {
    if (user) {
      setOpenAuthModal(false);
      setCurrentPage("");
    }
  }, [user]);

  const onSignInHandler = () => {
    setCurrentPage("login");
    setOpenAuthModal(true);
    setOpen(false);
  };

  const onGetStarted = () => {
    if (user) {
      return navigation("/dashboad")
    }; 
    // TODO: navigate to builder
    setCurrentPage("register");
    setOpenAuthModal(true);
  };

  return (
    <div className="min-h-screen bg-gray-50 font-sans">
      {/* ── Navbar ───────────────────────────────────────────── */}
      <nav className="sticky top-0 z-30 bg-white/80 backdrop-blur border-b border-gray-100 shadow-sm">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex justify-between items-center h-16">
            {/* Logo */}
            <div className="flex items-center gap-2.5 select-none">
              <img
                src="/resume-builder-logo.jpg"
                alt="Resume Builder"
                className="w-9 h-9 rounded-xl object-cover shadow-xs"
              />
              <span
                className="text-xl font-extrabold bg-clip-text text-transparent"
                style={{
                  background: "var(--gradient-primary)",
                  WebkitBackgroundClip: "text",
                  color: "transparent",
                }}
              >
                Resume Builder
              </span>
            </div>

            {/* Desktop links */}
            <div className="hidden md:flex items-center gap-8">
              {NAV_LINKS.map((link) => (
                <a
                  key={link}
                  href={`#${link.toLowerCase()}`}
                  className="text-sm font-medium text-gray-600 hover:text-gray-900 transition-colors"
                >
                  {link}
                </a>
              ))}
            </div>

            {/* Desktop auth */}
            <div className="hidden md:flex items-center gap-3">
              {!user ? (
                <>
                  <button
                    onClick={onSignInHandler}
                    className="px-4 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-100 rounded-xl transition-colors"
                  >
                    Sign in
                  </button>
                  <button
                    onClick={onGetStarted}
                    className="px-4 py-2 text-sm font-semibold text-white rounded-xl shadow-md shadow-purple-300/40 hover:opacity-90 transition-all"
                    style={{ background: "var(--gradient-primary)" }}
                  >
                    Get Started
                  </button>
                </>
              ) : (
                <CardUser
                  user={user}
                  children={
                    <CardLogoutButton
                      className="absolute right-0 top-full"
                      onClick={clearUser}
                    />
                  }
                />
              )}
            </div>

            {/* Mobile burger */}
            {!open&&
              <button
                className="md:hidden p-2 rounded-lg hover:bg-gray-100"
                onClick={() => setOpen(!open)}
              >
                 <Menu size={22} />
              </button>
            }
          </div>
        </div>

        {/* Mobile drawer */}

        <>
          <div
            onClick={() => setOpen(false)}
            className={`fixed inset-0 bg-black/40 min-h-screen z-40 transition-opacity duration-300 ${
              open ? "opacity-100 visible" : "opacity-0 invisible"
            }`}
          />

          {/* Sidebar */}
          <div
            className={`fixed top-0 left-0 min-h-screen w-64 bg-white shadow-2xl z-50 p-6 flex flex-col
      transition-transform duration-300 ease-in-out
      ${open ? "translate-x-0" : "-translate-x-full"}`}
          >
            {" "}
            <div className="flex justify-between items-center mb-8">
              {user ? (
                <CardUser user={user} />
              ) : (
                <span
                  className="text-lg font-extrabold bg-clip-text text-transparent"
                  style={{
                    background: "var(--gradient-primary)",
                    WebkitBackgroundClip: "text",
                    color: "transparent",
                  }}
                >
                  Resume Builder
                </span>
              )}
              <button
                onClick={() => setOpen(false)}
                className="p-1.5 rounded-lg hover:bg-gray-100"
              >
                <X size={20} />
              </button>
            </div>
            <div className="flex flex-col gap-4">
              {NAV_LINKS.map((link) => (
                <a
                  key={link}
                  href={`#${link.toLowerCase()}`}
                  onClick={() => setOpen(false)}
                  className="text-sm font-medium text-gray-700 hover:text-gray-900 py-1"
                >
                  {link}
                </a>
              ))}
            </div>
            <div className="mt-auto space-y-2">
              {!user ? (
                <>
                  <button
                    onClick={onSignInHandler}
                    className="w-full px-4 py-2.5 text-sm font-semibold text-gray-700 border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors"
                  >
                    Sign in
                  </button>
                  <button
                    onClick={onGetStarted}
                    className="w-full px-4 py-2.5 text-sm font-semibold text-white rounded-xl"
                    style={{ background: "var(--gradient-primary)" }}
                  >
                    Get Started
                  </button>
                </>
              ) : (
                <CardLogoutButton
                  onClick={clearUser}
                  className="w-full"
                  style={{ background: "var(--gradient-danger)" }}
                />
              )}
            </div>
          </div>
        </>
      </nav>

      {/* ── Page sections ────────────────────────────────────── */}
      <main>
        <div id="home">
          <HeroSection onGetStarted={onGetStarted} />
        </div>
        <StatsSection />
        <div id="features">
          <FeaturesSection />
        </div>
        <div id="templates">
          <TemplatesSection />
        </div>
        <CTASection onGetStarted={onGetStarted} />
      </main>

      <div id="contact">
        <Footer />
      </div>

      {/* ── Auth Modal ───────────────────────────────────────── */}
      <Modal
        isOpen={openAuthModal}
        title={currentPage}
        onClose={() => {
          setOpenAuthModal(false);
          setCurrentPage("");
        }}
        hideHeader
      >
        {currentPage === "login" && <Login setCurrentPage={setCurrentPage} />}
        {currentPage === "register" && (
          <Register setCurrentPage={setCurrentPage} />
        )}
      </Modal>
    </div>
  );
};

export default LandingPage;
