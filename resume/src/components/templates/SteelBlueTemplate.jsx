import React from 'react';
import {
  Mail,
  Phone,
  MapPin,
  Globe,
  Link,
  Link2,
  Briefcase,
  GraduationCap,
  Monitor,
  Languages as LanguagesIcon,
  FolderGit2,
  Award,
  Star,
  FolderKanban,
  User,
} from 'lucide-react';
import PortfolioQrCode from './PortfolioQrCode.jsx';

const isEmpty = (val) => !val || (typeof val === 'string' && val.trim() === '');

const SidebarBanner = ({ children, bannerColor }) => (
  <div
    className="w-full py-1.5 px-3 text-center text-white font-bold text-xs tracking-wide mb-3 shadow-xs"
    style={{ backgroundColor: bannerColor }}
  >
    {children}
  </div>
);

const MainSectionHeader = ({ icon: Icon, children, color }) => (
  <div className="mb-3">
    <div className="flex items-center gap-2.5 pb-1.5 border-b-2" style={{ borderColor: color }}>
      <span
        className="w-6 h-6 rounded-full border-[1.5px] flex items-center justify-center shrink-0"
        style={{ borderColor: color, color }}
      >
        <Icon size={13} strokeWidth={2} />
      </span>
      <h2 className="text-sm font-bold tracking-wide" style={{ color }}>
        {children}
      </h2>
    </div>
  </div>
);

const StarRating = ({ progress = 80, color }) => {
  const filledCount = Math.max(1, Math.min(5, Math.round((Number(progress) || 0) / 20)));
  return (
    <div className="flex items-center gap-1">
      {Array.from({ length: 5 }).map((_, idx) => {
        const filled = idx < filledCount;
        return (
          <Star
            key={idx}
            size={14}
            strokeWidth={1.8}
            style={{ color }}
            fill={filled ? color : 'none'}
          />
        );
      })}
    </div>
  );
};

const SteelBlueTemplate = ({ data, fontFamily, accentColor, isThumbnail }) => {
  const {
    profile = {},
    contact = {},
    work = [],
    education = [],
    skills = [],
    projects = [],
    certifications = [],
    languages = [],
    interests = [],
  } = data || {};

  const sidebarBg = '#3D738E';
  const bannerColor = accentColor && accentColor !== '#9333ea' ? accentColor : '#175873';

  const contactItems = [
    { icon: Phone, label: 'Phone', value: contact.phone },
    { icon: Mail, label: 'Email', value: contact.email },
    { icon: MapPin, label: 'Address', value: contact.location },
    { icon: Globe, label: 'Website', value: contact.website },
    { icon: Link, label: 'LinkedIn', value: contact.linkedin },
    { icon: Link2, label: 'GitHub', value: contact.github },
    { icon: FolderKanban, label: 'Portfolio', value: contact.portfolio },
  ].filter((item) => !isEmpty(item.value));

  const nameParts = String(profile.fullName || 'YOUR Name').trim().split(/\s+/);
  const firstWord = nameParts[0] || '';
  const restWords = nameParts.slice(1).join(' ');

  return (
    <div
      className="w-full h-full bg-white flex font-sans shadow-xl border border-gray-200 overflow-hidden"
      style={{
        fontFamily: fontFamily || "'Inter', 'Noto Sans Khmer', sans-serif",
        minHeight: isThumbnail ? 'auto' : undefined,
        height: isThumbnail ? '100%' : undefined,
      }}
    >
      {/* Left Steel-Blue Sidebar */}
      <aside
        className="w-[38%] px-6 py-8 flex flex-col gap-6 text-gray-950 shrink-0"
        style={{ backgroundColor: sidebarBg }}
      >
        {/* Circular Portrait */}
        <div className="flex justify-center">
          {profile.profilePreviewUrl ? (
            <img
              src={profile.profilePreviewUrl}
              alt={profile.fullName || 'Profile'}
              className="w-36 h-36 rounded-full object-cover border-[3px] shadow-md bg-white"
              style={{ borderColor: bannerColor }}
            />
          ) : (
            <div
              className="w-36 h-36 rounded-full border-[3px] bg-white/80 flex items-center justify-center shadow-inner"
              style={{ borderColor: bannerColor }}
            >
              <User size={52} style={{ color: bannerColor }} />
            </div>
          )}
        </div>

        {/* Contact Information */}
        {contactItems.length > 0 && (
          <section>
            <SidebarBanner bannerColor={bannerColor}>Contact Information</SidebarBanner>
            <div className="space-y-3 mt-1">
              {contactItems.map(({ icon: Icon, label, value }, idx) => (
                <div key={idx} className="flex items-start gap-3">
                  <span
                    className="w-7 h-7 rounded-full border border-white/80 flex items-center justify-center shrink-0 text-white mt-0.5"
                    style={{ backgroundColor: bannerColor }}
                  >
                    <Icon size={13} />
                  </span>
                  <div className="min-w-0 text-xs leading-snug">
                    <div className="font-bold text-gray-950">{label} :</div>
                    <div className="italic text-gray-900 break-words">{value}</div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* About Me */}
        {!isEmpty(profile.summary) && (
          <section>
            <SidebarBanner bannerColor={bannerColor}>About me</SidebarBanner>
            <p className="text-xs leading-relaxed text-gray-950 whitespace-pre-line">
              {profile.summary}
            </p>
          </section>
        )}

        {/* Professional Skills */}
        {skills.length > 0 && (
          <section>
            <SidebarBanner bannerColor={bannerColor}>Professional Skills</SidebarBanner>
            <ul className="space-y-1.5 text-xs text-gray-950 list-disc pl-5">
              {skills.map((skill, idx) => (
                <li key={idx} className="leading-snug">
                  {skill.name}
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* Interests */}
        {interests.length > 0 && (
          <section>
            <SidebarBanner bannerColor={bannerColor}>Interests</SidebarBanner>
            <ul className="space-y-1 text-xs text-gray-950 list-disc pl-5">
              {interests.map((item, idx) => (
                <li key={idx}>{item}</li>
              ))}
            </ul>
          </section>
        )}

        {/* Portfolio QR Code */}
        {!isEmpty(contact.portfolio) && (
          <section className="pt-1 flex justify-center">
            <PortfolioQrCode url={contact.portfolio} size={70} darkBg />
          </section>
        )}
      </aside>

      {/* Right White Main Content */}
      <main className="w-[62%] px-9 py-10 bg-white text-gray-900 space-y-6">
        {/* Top Name */}
        <header className="pb-2">
          <h1 className="text-2xl sm:text-3xl tracking-tight text-gray-900">
            <span className="font-extrabold uppercase">{firstWord}</span>
            {restWords ? <span className="font-semibold"> {restWords}</span> : null}
          </h1>
          {!isEmpty(profile.designation) && (
            <p className="text-xs font-semibold uppercase tracking-widest mt-1" style={{ color: bannerColor }}>
              {profile.designation}
            </p>
          )}
        </header>

        {/* Experience */}
        {work.length > 0 && (
          <section>
            <MainSectionHeader icon={Briefcase} color={bannerColor}>
              Experience
            </MainSectionHeader>
            <div className="space-y-3 pl-1">
              {work.map((item, idx) => (
                <div key={idx} className="text-xs space-y-0.5">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="font-bold text-gray-900">
                      {item.role}
                      {item.company ? ` — ${item.company}` : ''}
                    </span>
                    {(item.startDate || item.endDate) && (
                      <span className="text-[11px] text-gray-500 shrink-0">
                        {item.startDate}
                        {item.startDate && item.endDate ? ' – ' : ''}
                        {item.endDate}
                      </span>
                    )}
                  </div>
                  {!isEmpty(item.description) && (
                    <p className="text-gray-700 leading-relaxed whitespace-pre-line">
                      {item.description}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Education */}
        {education.length > 0 && (
          <section>
            <MainSectionHeader icon={GraduationCap} color={bannerColor}>
              Education
            </MainSectionHeader>
            <div className="space-y-2.5 pl-1">
              {education.map((edu, idx) => {
                const dateRange = [edu.startDate, edu.endDate].filter(Boolean).join('-');
                return (
                  <div key={idx} className="flex items-start gap-3 text-xs leading-relaxed">
                    {dateRange && (
                      <span className="font-bold text-gray-900 shrink-0 min-w-[82px]">
                        {dateRange}:
                      </span>
                    )}
                    <div className="text-gray-800">
                      {edu.degree && <span className="font-semibold">{edu.degree} </span>}
                      {edu.school && <span>{edu.school} </span>}
                      {edu.description && <span>{edu.description}</span>}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* Skills Progress Bars */}
        {skills.length > 0 && (
          <section>
            <MainSectionHeader icon={Monitor} color={bannerColor}>
              Skills &amp; Proficiency
            </MainSectionHeader>
            <div className="space-y-2.5 pl-1">
              {skills.slice(0, 6).map((skill, idx) => {
                const pct = Math.max(15, Math.min(100, Number(skill.progress) || 75));
                return (
                  <div key={idx} className="flex items-center justify-between gap-4 text-xs">
                    <span className="font-bold text-gray-900 flex items-center gap-2 min-w-0">
                      <span className="w-1.5 h-1.5 rounded-full bg-gray-900 shrink-0" />
                      <span className="truncate">{skill.name}</span>
                    </span>
                    <div className="w-36 h-1.5 bg-gray-200 rounded-full overflow-hidden shrink-0">
                      <div
                        className="h-full rounded-full"
                        style={{ width: `${pct}%`, backgroundColor: bannerColor }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* Languages (Star Rating) */}
        {languages.length > 0 && (
          <section>
            <MainSectionHeader icon={LanguagesIcon} color={bannerColor}>
              Languages
            </MainSectionHeader>
            <div className="space-y-2 pl-1">
              {languages.map((lang, idx) => (
                <div key={idx} className="flex items-center justify-between gap-4 text-xs">
                  <span className="font-bold text-gray-900 flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-gray-900 shrink-0" />
                    {lang.name}
                  </span>
                  <StarRating progress={lang.progress || 80} color={bannerColor} />
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Projects */}
        {projects.length > 0 && (
          <section>
            <MainSectionHeader icon={FolderGit2} color={bannerColor}>
              Projects
            </MainSectionHeader>
            <div className="space-y-2 pl-1">
              {projects.map((proj, idx) => (
                <div key={idx} className="text-xs">
                  <div className="font-bold text-gray-900">{proj.title}</div>
                  {!isEmpty(proj.description) && (
                    <p className="text-gray-700 leading-relaxed whitespace-pre-line">
                      {proj.description}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Certifications */}
        {certifications.length > 0 && (
          <section>
            <MainSectionHeader icon={Award} color={bannerColor}>
              Certifications
            </MainSectionHeader>
            <div className="space-y-1.5 pl-1">
              {certifications.map((cert, idx) => (
                <div key={idx} className="flex items-baseline justify-between gap-2 text-xs">
                  <span className="font-bold text-gray-900">
                    • {cert.title}
                    {cert.issuer ? ` — ${cert.issuer}` : ''}
                  </span>
                  {cert.year && <span className="text-[11px] text-gray-500">{cert.year}</span>}
                </div>
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
};

export default SteelBlueTemplate;
