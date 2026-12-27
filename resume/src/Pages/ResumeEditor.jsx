import { useState, useEffect, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  User,
  Phone,
  Briefcase,
  GraduationCap,
  Code2,
  FolderGit2,
  Award,
  Globe,
  Heart,
  ChevronRight,
  Save,
  ArrowLeft,
  Loader2,
  Eye,
  EditIcon,
  Upload,
} from "lucide-react";
import { Resume } from "../util/resume";
import ProfileSection from "../components/sections/ProfileSection";
import PreviewResume from "../components/PreviewResume.jsx";
import ContactSection from "../components/sections/ContactSection";
import WorkSection from "../components/sections/WorkSection";
import EducationSection from "../components/sections/EducationSection";
import SkillsSection from "../components/sections/SkillsSection";
import ProjectsSection from "../components/sections/ProjectsSection";
import CertSection from "../components/sections/CertSection";
import LanguagesSection from "../components/sections/LanguagesSection";
import InterestsSection from "../components/sections/InterestsSection";
import { CurrentPage } from "../helper/currentPage";
// ── Sidebar nav items ────────────────────────────────────────────────────────
const SECTIONS = [
  { key: "profile", label: "Profile", icon: User },
  { key: "contact", label: "Contact", icon: Phone },
  { key: "work", label: "Work Experience", icon: Briefcase },
  { key: "education", label: "Education", icon: GraduationCap },
  { key: "skills", label: "Skills", icon: Code2 },
  { key: "projects", label: "Projects", icon: FolderGit2 },
  { key: "certifications", label: "Certifications", icon: Award },
  { key: "languages", label: "Languages", icon: Globe },
  { key: "interests", label: "Interests", icon: Heart },
];

export default function ResumeEditor() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [currentPage, setCurrentPage] = useState(localStorage.getItem("ResumeLayout"));
  const [resume, setResume] = useState(null);
  const [active, setActive] = useState("profile");
  const [saving, setSaving] = useState(false);
  const [importing, setImporting] = useState(false);
  const [loading, setLoading] = useState(true);
  const [dirty, setDirty] = useState(false);
  const [profileFile, setProfileFile] = useState(null);

  // ── Load resume ────────────────────────────────────────────────────────────
  useEffect(() => {
    if (!id) return;
    Resume.GetById(id).then((data) => {
      if (data) setResume(data);
      setLoading(false);
    });
  }, [id]);

  // ── Generic updater — merges top-level field ───────────────────────────────
  const update = useCallback((field, value) => {
    setResume((prev) => ({ ...prev, [field]: value }));
    setDirty(true);
  }, []);

  // ── Save ───────────────────────────────────────────────────────────────────
  const handleSave = async () => {
    try {
        setSaving(true);

        // Save resume
        await Resume.UpdateById(id, resume);

        // Upload image
        if (profileFile) {
            const formData = new FormData();
            formData.append("profileImage", profileFile);

            const data = await Resume.UploadImageById(id, formData);

            if (data?.profilePreviewUrl) {
                setResume((prev) => ({
                    ...prev,
                    profileInfo: {
                        ...prev.profileInfo,
                        profilePreviewUrl: data.profilePreviewUrl,
                    },
                }));
            }
        }

        setDirty(false);
    } finally {
        setSaving(false);
    }
};

  const handleImportCv = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setImporting(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const data = await Resume.ImportCv(formData);
      const imported = data?.parsedResume;
      if (!imported || typeof imported !== "object") return;

      setResume((prev) => ({
        ...prev,
        profileInfo: {
          ...(prev?.profileInfo || {}),
          ...(imported.profileInfo || {}),
          profilePreviewUrl:
            prev?.profileInfo?.profilePreviewUrl ||
            imported?.profileInfo?.profilePreviewUrl ||
            "",
        },
        contactInfor: {
          ...(prev?.contactInfor || {}),
          ...(imported.contactInfor || {}),
        },
        workExsperiences:
          Array.isArray(imported.workExsperiences) && imported.workExsperiences.length
            ? imported.workExsperiences
            : prev?.workExsperiences,
        education:
          Array.isArray(imported.education) && imported.education.length
            ? imported.education
            : prev?.education,
        skills:
          Array.isArray(imported.skills) && imported.skills.length
            ? imported.skills
            : prev?.skills,
        projects:
          Array.isArray(imported.projects) && imported.projects.length
            ? imported.projects
            : prev?.projects,
        certifications:
          Array.isArray(imported.certifications) && imported.certifications.length
            ? imported.certifications
            : prev?.certifications,
        languages:
          Array.isArray(imported.languages) && imported.languages.length
            ? imported.languages
            : prev?.languages,
        interests:
          Array.isArray(imported.interests) && imported.interests.length
            ? imported.interests
            : prev?.interests,
      }));
      setDirty(true);
    } finally {
      setImporting(false);
    }
  };
  // ── Active section component ───────────────────────────────────────────────
  const renderSection = () => {
    if (!resume) return null;
    const props = {
      resume,
      update,
      setProfileFile,
    };
    switch (active) {
      case "profile":
        return <ProfileSection {...props} />;
      case "contact":
        return <ContactSection {...props} />;
      case "work":
        return <WorkSection {...props} />;
      case "education":
        return <EducationSection {...props} />;
      case "skills":
        return <SkillsSection {...props} />;
      case "projects":
        return <ProjectsSection {...props} />;
      case "certifications":
        return <CertSection {...props} />;
      case "languages":
        return <LanguagesSection {...props} />;
      case "interests":
        return <InterestsSection {...props} />;
      default:
        return null;
    }
  };

  if (loading)
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <Loader2 size={32} className="animate-spin text-purple-500" />
      </div>
    );

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* ── Top bar ──────────────────────────────────────────────────────────── */}
      <header className="sticky top-0 z-20 bg-white border-b border-gray-100 shadow-sm">
        <div className="max-w-7xl mx-auto px-3 sm:px-4 h-14 flex items-center gap-2 sm:gap-3">
          <button
            onClick={() => navigate(-1)}
            className="p-2 rounded-lg hover:bg-gray-100 text-gray-500 transition-colors shrink-0"
          >
            <ArrowLeft size={18} />
          </button>

          <div className="flex-1 min-w-0">
            <h1 className="text-sm font-bold text-gray-900 truncate">
              {resume?.title || "Resume Editor"}
            </h1>
            <p className="text-[11px] text-gray-400 truncate hidden sm:block">
              {dirty ? "● Unsaved changes" : "All changes saved"}
            </p>
          </div>

          <label className="cursor-pointer rounded-xl border border-purple-200 bg-purple-50 text-purple-700 text-xs font-semibold hover:bg-purple-100 transition-colors shrink-0">
            <span className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5">
              {importing ? (
                <Loader2 size={14} className="animate-spin" />
              ) : (
                <Upload size={14} />
              )}
              <span className="hidden sm:inline">
                {importing ? "Importing…" : "Import CV"}
              </span>
            </span>
            <input
              type="file"
              accept=".pdf,.png,.jpg,.jpeg,.webp,.txt,.md,.json"
              disabled={importing}
              onChange={handleImportCv}
              className="hidden"
            />
          </label>

          <button
            className="  rounded-xl border border-gray-200 text-gray-600 text-xs font-medium hover:bg-gray-50 transition-colors shrink-0"
            onClick={() => {
              currentPage != CurrentPage.PREVIEW_RESUME
                ? setCurrentPage(CurrentPage.PREVIEW_RESUME)
                : setCurrentPage(CurrentPage.EDIT_RESUME);
            }}
          >
            {currentPage === CurrentPage.EDIT_RESUME ? (
              <div className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5">
                {" "}
                <Eye size={14} />{" "}
                <span className="hidden sm:inline">Preview</span>{" "}
              </div>
            ) : (
              <div className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5">
                <EditIcon size={14} />{" "}
                <span className="hidden sm:inline">Countinue Edit</span>
              </div>
            )}
          </button>

          <button
            onClick={handleSave}
            disabled={saving || !dirty}
            className="flex items-center gap-1.5 px-3 sm:px-4 py-1.5 rounded-xl text-white text-xs font-bold shadow-md disabled:opacity-50 transition-all hover:opacity-90 shrink-0"
            style={{ background: "var(--gradient-primary)" }}
          >
            {saving ? (
              <Loader2 size={14} className="animate-spin" />
            ) : (
              <Save size={14} />
            )}
            <span className="hidden xs:inline sm:inline">
              {saving ? "Saving…" : "Save"}
            </span>
          </button>
        </div>
      </header>

      {currentPage === CurrentPage.EDIT_RESUME && (
        <div className="flex flex-1 max-w-7xl mx-auto w-full px-3 sm:px-4 py-4 sm:py-6 gap-4 sm:gap-5 flex-col md:flex-row">
          {/* ── Sidebar / mobile tab bar ──────────────────────────────────────── */}
          <aside className="w-full md:w-52 md:shrink-0">
            <nav className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden sticky top-[4.25rem] md:top-20 flex md:flex-col overflow-scroll  md:overflow-x-visible">
              {SECTIONS.map(({ key, label, icon: Icon }) => (
                <button
                  key={key}
                  onClick={() => setActive(key)}
                  className={`flex md:w-full items-center gap-2 md:gap-3 px-3.5 md:px-4 py-3 text-xs md:text-sm font-medium transition-all whitespace-nowrap shrink-0 border-b-2 md:border-b-0 md:border-l-2 ${
                    active === key
                      ? "border-purple-500 bg-purple-50 text-purple-700"
                      : "border-transparent text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                  }`}
                >
                  <Icon
                    size={16}
                    className={
                      active === key ? "text-purple-500" : "text-gray-400"
                    }
                  />
                  <span className="text-left">{label}</span>
                  {active === key && (
                    <ChevronRight
                      size={14}
                      className="hidden md:inline text-purple-400 ml-auto"
                    />
                  )}
                </button>
              ))}
            </nav>
          </aside>

          {/* ── Main content ───────────────────────────────────────────────────── */}
          <main className="flex-1 min-w-0">
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 sm:p-6 animate-fadeIn">
              {/* Section heading */}
              <div className="flex items-center gap-3 mb-5 sm:mb-6 pb-4 border-b border-gray-100">
                {(() => {
                  const s = SECTIONS.find((s) => s.key === active);
                  const Icon = s?.icon;
                  return (
                    <>
                      <div
                        className="w-9 h-9 rounded-xl flex items-center justify-center shadow-sm shrink-0"
                        style={{ background: "var(--gradient-primary)" }}
                      >
                        {Icon && <Icon size={16} className="text-white" />}
                      </div>
                      <div className="min-w-0">
                        <h2 className="text-base font-bold text-gray-900 truncate">
                          {s?.label}
                        </h2>
                        <p className="text-xs text-gray-400 truncate">
                          Fill in your {s?.label?.toLowerCase()} details
                        </p>
                      </div>
                    </>
                  );
                })()}
              </div>

              {renderSection()}
            </div>
          </main>
        </div>
      )}
      {currentPage === CurrentPage.PREVIEW_RESUME && (
        <PreviewResume resume={resume} />
      )}
    </div>
  );
}
