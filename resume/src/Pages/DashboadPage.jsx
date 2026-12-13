import { useContext, useState, useEffect } from "react";
import { PlusSquare, FileText, Trash2, Edit3, Loader2 } from "lucide-react";
import CardUser from "../components/CardUser.jsx";
import CardLogoutButton from "../components/CardLogoutButton.jsx";
import CreateResume from "../components/CreateResume.jsx";
import Modal from "../components/Modal.jsx";
import { UserContext } from "../context/userContext.jsx";
import { CurrentPage } from "../helper/currentPage.js";
import { Resume } from "../util/resume.js";
import { useNavigate } from "react-router-dom";

// ── Resume card ──────────────────────────────────────────────────────────────
function ResumeCard({ resume, onDelete }) {
  const navigate = useNavigate();

  const date = new Date(
    resume.updatedAt || resume.createdAt,
  ).toLocaleDateString();

  const handlePreview = () => {
    localStorage.setItem("ResumeLayout", CurrentPage.PREVIEW_RESUME);
    navigate(`/resume/${resume._id}`);
  };

  const handleEdit = (e) => {
    e.stopPropagation();

    localStorage.setItem("ResumeLayout", CurrentPage.EDIT_RESUME);
    navigate(`/resume/${resume._id}`);
  };

  const handleDelete = (e) => {
    e.stopPropagation();
    onDelete(resume._id);
  };

  return (
    <div
      onClick={handlePreview}
      className="group relative cursor-pointer overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg"
    >
      {/* Top Gradient */}
      <div
        className="h-1.5 w-full"
        style={{ background: "var(--gradient-primary)" }}
      />

      <div className="p-5">
        {/* Resume Info */}
        <div className="mb-4 flex items-start gap-3">
          <div
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
            style={{ background: "var(--gradient-primary)" }}
          >
            <FileText size={18} className="text-white" />
          </div>

          <div className="min-w-0 flex-1">
            <h3 className="truncate text-sm font-bold text-gray-900">
              {resume.title || "Untitled Resume"}
            </h3>

            <p className="mt-1 text-[11px] text-gray-400">Updated {date}</p>
          </div>
        </div>

        {/* Buttons */}
        <div className="flex gap-2">
          <button
            type="button"
            onClick={handleEdit}
            className="flex flex-1 items-center justify-center gap-2 rounded-xl py-2 text-xs font-semibold text-white shadow-sm transition-opacity hover:opacity-90"
            style={{ background: "var(--gradient-primary)" }}
          >
            <Edit3 size={14} />
            Edit
          </button>

          <button
            type="button"
            onClick={handleDelete}
            className="rounded-xl border border-gray-200 p-2 text-gray-400 transition-all hover:border-red-200 hover:bg-red-50 hover:text-red-500"
          >
            <Trash2 size={14} />
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Empty state ──────────────────────────────────────────────────────────────
function EmptyState({ onCreate }) {
  return (
    <div className="flex flex-col items-center justify-center py-24 text-center">
      <div
        className="w-16 h-16 rounded-2xl flex items-center justify-center mb-4 shadow-md"
        style={{ background: "var(--gradient-primary)" }}
      >
        <FileText size={28} className="text-white" />
      </div>
      <h3 className="text-lg font-bold text-gray-900 mb-1">No resumes yet</h3>
      <p className="text-sm text-gray-400 mb-6 max-w-xs">
        Create your first resume and start landing interviews.
      </p>
      <button
        onClick={onCreate}
        className="flex items-center gap-2 px-6 py-2.5 rounded-xl text-white text-sm font-bold shadow-lg hover:opacity-90 transition-all"
        style={{ background: "var(--gradient-primary)" }}
      >
        <PlusSquare size={16} /> Create Resume
      </button>
    </div>
  );
}

// ── Dashboard ────────────────────────────────────────────────────────────────
const DashboardPage = () => {
  const { user, clearUser } = useContext(UserContext);
  const [openCreate, setOpenCreate] = useState(false);
  const [currentPage, setCurrentPage] = useState("");
  const [resumes, setResumes] = useState([]);
  const [loading, setLoading] = useState(true);

  // Load resumes
  const loadResumes = async () => {
    setLoading(true);
    try {
      const res = await Resume.GetAll();
      console.log("[DEBUG] GetAll raw response:", res);

      // Handle all common API response shapes
      let list = [];
      if (Array.isArray(res)) list = res;
      else if (Array.isArray(res?.data)) list = res.data;
      else if (Array.isArray(res?.resumes)) list = res.resumes;
      else if (Array.isArray(res?.data?.resumes)) list = res.data.resumes;

      console.log("[DEBUG] Parsed list:", list);
      setResumes(list);
    } catch (err) {
      console.error("[DEBUG] GetAll error:", err);
    }
    setLoading(false);
  };

  useEffect(() => {
    loadResumes();
  }, []);

  const handleOpenCreate = () => {
    setCurrentPage(CurrentPage.CREATE_RESUME);
    setOpenCreate(true);
  };

  const handleCloseModal = () => {
    setOpenCreate(false);
    setCurrentPage("");
    loadResumes(); // refresh list after create
  };

  const handleDelete = async (id) => {
    if (!confirm("Delete this resume?")) return;
    await Resume.DeleteById(id);
    setResumes((prev) => prev.filter((r) => r._id !== id));
  };

  return (
    <div className="min-h-screen bg-gray-50 font-sans">
      {/* ── Navbar ───────────────────────────────────────────── */}
      <nav className="sticky top-0 z-30 bg-white/80 backdrop-blur border-b border-gray-100 shadow-sm">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex justify-between items-center h-16">
            <div
              className="text-xl font-extrabold select-none"
              style={{
                background: "var(--gradient-primary)",
                WebkitBackgroundClip: "text",
                color: "transparent",
              }}
            >
              Resume Builder
            </div>

            {user && (
              <CardUser user={user}>
                <CardLogoutButton
                  className="absolute right-0 top-full"
                  onClick={clearUser}
                />
              </CardUser>
            )}
          </div>
        </div>
      </nav>

      {/* ── Main ─────────────────────────────────────────────── */}
      <main className="max-w-7xl mx-auto px-6 py-8">
        {/* Header row */}
        <div className="flex  items-center justify-between mb-8">
          <div>
            <h1
              className="text-2xl font-extrabold"
              style={{
                background: "var(--gradient-primary)",
                WebkitBackgroundClip: "text",
                color: "transparent",
              }}
            >
              My Resumes
            </h1>
            <p className="text-sm text-gray-400 mt-0.5">
              {resumes.length} resume{resumes.length !== 1 ? "s" : ""}
            </p>
          </div>

          {/* Create button */}
          <div>
            <button
              onClick={handleOpenCreate}
              className="relative flex items-center gap-2 px-5 py-2.5 rounded-2xl text-sm font-bold text-white shadow-lg hover:shadow-xl hover:scale-105 active:scale-95 transition-all duration-200 overflow-hidden"
              style={{ background: "var(--gradient-primary)" }}
            >
              {/* Shimmer */}
              <span className="absolute inset-0 translate-x-[-100%] animate-[shimmer_2.5s_infinite] bg-gradient-to-r from-transparent via-white/20 to-transparent" />
              <PlusSquare size={16} />
              Create Resume
            </button>
          </div>
        </div>

        {/* Content */}
        {loading ? (
          <div className="flex justify-center py-24">
            <Loader2 size={32} className="animate-spin text-purple-400" />
          </div>
        ) : resumes.length === 0 ? (
          <EmptyState onCreate={handleOpenCreate} />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {resumes.map((r) => (
              <ResumeCard key={r._id} resume={r} onDelete={handleDelete} />
            ))}
          </div>
        )}
      </main>

      {/* ── Create Modal ─────────────────────────────────────── */}
      <Modal
        isOpen={openCreate}
        title={currentPage}
        onClose={handleCloseModal}
        hideHeader
      >
        {currentPage === CurrentPage.CREATE_RESUME && (
          <CreateResume
            setCurrentPage={setCurrentPage}
            onDone={handleCloseModal}
          />
        )}
      </Modal>
    </div>
  );
};

export default DashboardPage;
