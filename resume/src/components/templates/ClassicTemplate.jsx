import {
  Mail, Phone, MapPin, Globe,
  Link, Link2,
  Briefcase, GraduationCap, Code2, FolderGit2,
  Award, Heart, Calendar, Languages, User
} from "lucide-react";

// ─────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────
const isEmpty = (val) =>
  !val || (typeof val === "string" && val.trim() === "");

// ─────────────────────────────────────────────
// Section Title
// ─────────────────────────────────────────────
const SectionTitle = ({ icon: Icon, children, accent }) => (
  <div
    className="flex items-center gap-2 mb-3 pb-1.5 border-b"
    style={{ borderColor: accent + "30" }}
  >
    <Icon size={14} style={{ color: accent }} />
    <h3 className="text-[11px] font-bold uppercase tracking-widest text-gray-500">
      {children}
    </h3>
  </div>
);

// ─────────────────────────────────────────────
// Progress Bar
// ─────────────────────────────────────────────
const ProgressBar = ({ value = 0, accent }) => (
  <div className="w-full h-1.5 rounded-full bg-gray-200 overflow-hidden mt-1">
    <div
      className="h-full rounded-full"
      style={{
        width: `${Math.min(100, Math.max(0, value || 0))}%`,
        background: accent,
      }}
    />
  </div>
);

// ─────────────────────────────────────────────
// MAIN TEMPLATE
// ─────────────────────────────────────────────
const ClassicTemplate = ({
  data,
  template,
  bg_image = "#ffffff", // default color
  shape_image = "rounded-full",
  fontFamily,
  accentColor,
  layoutStyle,
}) => {

  const {
    profile = {},
    contact = {},
    work = [],
    education = [],
    skills = [],
    projects = [],
    certifications = [],
    languages = [],
  } = data || {};

  const palette = template?.colorPalette || [];
  const accent = accentColor || palette[0] || "#9333ea";
  const accentSoft = palette[1] || "#faf5ff";
  const accentBorder = accent + "33";

  const contactItems = [
    { icon: Mail, value: contact.email },
    { icon: Phone, value: contact.phone },
    { icon: MapPin, value: contact.location },
    { icon: Globe, value: contact.website },
    { icon: Link, value: contact.linkedin },
    { icon: Link2, value: contact.github },
  ].filter((i) => !isEmpty(i.value));

  return (
    <div
      className="bg-white h-full w-full overflow-hidden text-gray-800"
      style={{
        display: "flex",
        flexDirection: "column",
        fontFamily: fontFamily || undefined,
      }}
    >

      {/* ───────────────────────── HEADER ───────────────────────── */}
      <div
        className="px-8 py-7 text-white flex items-center gap-5"
        style={{
          background: accent, // main header color
        }}
      >
        {profile.profilePreviewUrl ? (
          <img
            src={profile.profilePreviewUrl}
            alt="profile"
            className={`w-20 h-20 ${shape_image} object-cover border-2 border-white/40`}
            style={{
              backgroundColor: bg_image, // safe fallback
            }}
          />
        ) : (
          <div
            className={`w-16 h-16 ${shape_image} flex items-center justify-center bg-white/20`}
            style={{
              backgroundColor: bg_image,
            }}
          >
            <User size={26} />
          </div>
        )}

        <div className="min-w-0">
          <h1 className="text-2xl font-bold">
            {profile.fullName || "Your Name"}
          </h1>

          {!isEmpty(profile.designation) && (
            <p className="text-sm text-white/80">
              {profile.designation}
            </p>
          )}

          {contactItems.length > 0 && (
            <div className="flex flex-wrap gap-3 mt-3 text-xs text-white/90">
              {contactItems.map(({ icon: Icon, value }, i) => (
                <span key={i} className="flex items-center gap-1">
                  <Icon size={12} />
                  {value}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* ───────────────────────── BODY ───────────────────────── */}
      <div className="flex flex-1">

        {/* LEFT */}
        <aside
          className="w-56 px-5 py-6 space-y-6"
          style={{ background: accentSoft }}
        >

          {!isEmpty(profile.summary) && (
            <div>
              <SectionTitle icon={User} accent={accent}>
                About
              </SectionTitle>
              <p className="text-[12.5px]">{profile.summary}</p>
            </div>
          )}

          {skills.length > 0 && (
            <div>
              <SectionTitle icon={Code2} accent={accent}>
                Skills
              </SectionTitle>
              {skills.map((s, i) => (
                <div key={i}>
                  <div className="text-[12px]">{s.name}</div>
                  <ProgressBar value={s.progress} accent={accent} />
                </div>
              ))}
            </div>
          )}

          {languages.length > 0 && (
            <div>
              <SectionTitle icon={Languages} accent={accent}>
                Languages
              </SectionTitle>
              {languages.map((l, i) => (
                <div key={i}>
                  <div className="text-[12px]">{l.name}</div>
                  <ProgressBar value={l.progress} accent={accent} />
                </div>
              ))}
            </div>
          )}

        </aside>

        {/* RIGHT */}
        <main className="flex-1 px-6 py-6 space-y-7">

          {/* WORK */}
          {work.length > 0 && (
            <div>
              <SectionTitle icon={Briefcase} accent={accent}>
                Work Experience
              </SectionTitle>

              {work.map((job, i) => (
                <div
                  key={i}
                  className="mb-4 pl-4 border-l-2"
                  style={{ borderColor: accentBorder }}
                >
                  <div className="flex justify-between">
                    <h4 className="text-sm font-bold">
                      {job.role} · {job.company}
                    </h4>
                    <span className="text-[11px] text-gray-400 flex items-center gap-1">
                      <Calendar size={11} />
                      {job.startDate} – {job.endDate || "Present"}
                    </span>
                  </div>

                  {!isEmpty(job.description) && (
                    <p className="text-[12.5px] mt-1">
                      {job.description}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* EDUCATION */}
          {education.length > 0 && (
            <div>
              <SectionTitle icon={GraduationCap} accent={accent}>
                Education
              </SectionTitle>

              {education.map((ed, i) => (
                <div key={i} className="flex justify-between">
                  <p className="text-[12.5px]">{ed.description}</p>
                  <span className="text-[11px] text-gray-400">
                    {ed.startDate} – {ed.endDate || "Present"}
                  </span>
                </div>
              ))}
            </div>
          )}

          {/* PROJECTS */}
          {projects.length > 0 && (
            <div>
              <SectionTitle icon={FolderGit2} accent={accent}>
                Projects
              </SectionTitle>

              {projects.map((p, i) => (
                <div key={i}>
                  <h4 className="text-sm font-bold">{p.title}</h4>
                  {!isEmpty(p.description) && (
                    <p className="text-[12.5px] mt-1">{p.description}</p>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* CERTIFICATIONS */}
          {certifications.length > 0 && (
            <div>
              <SectionTitle icon={Award} accent={accent}>
                Certifications
              </SectionTitle>

              {certifications.map((c, i) => (
                <div key={i} className="flex justify-between">
                  <span className="text-[12.5px]">{c.title}</span>
                  <span className="text-[11px] text-gray-400">{c.year}</span>
                </div>
              ))}
            </div>
          )}

        </main>
      </div>
    </div>
  );
};

export default ClassicTemplate;