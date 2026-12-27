import React from 'react';
import {
  Mail,
  Phone,
  MapPin,
  Globe,
  Link,
  Link2,
  Target,
  GraduationCap,
  Briefcase,
  FolderGit2,
  Award,
  Heart,
  Contact,
  Settings,
  Languages,
  FolderKanban,
  User,
} from 'lucide-react';
import PortfolioQrCode from './PortfolioQrCode.jsx';

const isEmpty = (val) => !val || (typeof val === 'string' && val.trim() === '');

const SidebarHeader = ({ icon: Icon, children }) => (
  <div className="flex items-center gap-2.5 mb-3">
    <span className="w-6 h-6 rounded border border-white/80 flex items-center justify-center text-white shrink-0">
      <Icon size={13} />
    </span>
    <h3 className="text-sm font-bold text-white tracking-wide">{children}</h3>
  </div>
);

const MainHeader = ({ icon: Icon, children, color }) => (
  <div className="flex items-center gap-2.5 mb-3">
    <span
      className="w-6 h-6 rounded-full flex items-center justify-center shrink-0"
      style={{ color }}
    >
      <Icon size={17} strokeWidth={2.2} />
    </span>
    <h2 className="text-base font-extrabold tracking-tight" style={{ color }}>
      {children}
    </h2>
  </div>
);

const OnyxTimelineTemplate = ({ data, fontFamily, accentColor, isThumbnail }) => {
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

  const onyx = accentColor && accentColor !== '#9333ea' ? accentColor : '#2F2F2F';

  const contactItems = [
    { icon: Phone, value: contact.phone },
    { icon: Mail, value: contact.email },
    { icon: MapPin, value: contact.location },
    { icon: Globe, value: contact.website },
    { icon: Link, value: contact.linkedin },
    { icon: Link2, value: contact.github },
    { icon: FolderKanban, value: contact.portfolio },
  ].filter((item) => !isEmpty(item.value));

  return (
    <div
      className="w-full h-full bg-white flex font-sans shadow-xl border border-gray-200 overflow-hidden"
      style={{
        fontFamily: fontFamily || "'Inter', 'Noto Sans Khmer', sans-serif",
        minHeight: isThumbnail ? 'auto' : undefined,
        height: isThumbnail ? '100%' : undefined,
      }}
    >
      {/* Left Column with Top White Margin + Overlapping Circular Portrait */}
      <aside className="w-[38%] pl-5 flex flex-col shrink-0">
        <div className="h-24 bg-white" />
        <div
          className="flex-1 px-6 pb-8 pt-24 text-gray-100 relative flex flex-col gap-6"
          style={{ backgroundColor: onyx }}
        >
          {/* Overlapping Circular Portrait */}
          <div className="absolute -top-22 left-1/2 -translate-x-1/2">
            {profile.profilePreviewUrl ? (
              <img
                src={profile.profilePreviewUrl}
                alt={profile.fullName || 'Profile'}
                className="w-44 h-44 rounded-full object-cover border-[6px] border-white shadow-lg bg-white"
              />
            ) : (
              <div
                className="w-44 h-44 rounded-full border-[6px] border-white bg-gray-100 flex items-center justify-center shadow-lg"
                style={{ color: onyx }}
              >
                <User size={60} />
              </div>
            )}
          </div>

          {/* Contact */}
          {contactItems.length > 0 && (
            <section className="mt-4">
              <SidebarHeader icon={Contact}>Contact</SidebarHeader>
              <div className="space-y-2.5 text-xs text-gray-200">
                {contactItems.map(({ icon: Icon, value }, idx) => (
                  <div key={idx} className="flex items-start gap-2.5 break-words">
                    <Icon size={13} className="mt-0.5 shrink-0 text-white" />
                    <span className="leading-snug">{value}</span>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Skills */}
          {skills.length > 0 && (
            <section>
              <SidebarHeader icon={Settings}>Skills</SidebarHeader>
              <ul className="space-y-2 text-xs text-gray-200 list-disc pl-4">
                {skills.map((skill, idx) => {
                  const rawName = String(skill.name || '');
                  const colonIdx = rawName.indexOf(':');
                  const hasSubItems = colonIdx > 0 && rawName.slice(colonIdx + 1).trim().length > 0;
                  if (!hasSubItems) {
                    return (
                      <li key={idx} className="leading-snug">
                        {rawName}
                      </li>
                    );
                  }
                  const groupTitle = rawName.slice(0, colonIdx).trim();
                  const subItems = rawName
                    .slice(colonIdx + 1)
                    .split(/[;\n]/)
                    .map((s) => s.trim())
                    .filter(Boolean);
                  return (
                    <li key={idx} className="leading-snug">
                      <span className="font-semibold text-white">{groupTitle}:</span>
                      <ul className="mt-1 space-y-0.5 list-[circle] pl-4 text-[11px] text-gray-200">
                        {subItems.map((sub, sIdx) => (
                          <li key={sIdx}>{sub}</li>
                        ))}
                      </ul>
                    </li>
                  );
                })}
              </ul>
            </section>
          )}

          {/* Languages */}
          {languages.length > 0 && (
            <section>
              <SidebarHeader icon={Languages}>Language</SidebarHeader>
              <ul className="space-y-1.5 text-xs text-gray-200 list-disc pl-4">
                {languages.map((lang, idx) => (
                  <li key={idx} className="leading-snug">
                    <div className="flex justify-between gap-2">
                      <span className="font-medium text-white">{lang.name}</span>
                      <span className="text-gray-300">
                        {lang.progress ? `${lang.progress}%` : 'Fluent'}
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* Portfolio QR Code */}
          {!isEmpty(contact.portfolio) && (
            <section className="pt-2 flex justify-center">
              <PortfolioQrCode url={contact.portfolio} size={70} darkBg />
            </section>
          )}
        </div>
      </aside>

      {/* Right White Main Content */}
      <main className="w-[62%] px-8 py-10 bg-white text-gray-900 space-y-6">
        {/* Bold Uppercase Name */}
        <header className="pt-2 pb-2">
          <h1 className="text-3xl font-black uppercase tracking-wide text-gray-900 break-words">
            {profile.fullName || 'YOUR NAME'}
          </h1>
          {!isEmpty(profile.designation) && (
            <p className="mt-1 text-xs font-semibold uppercase tracking-[0.2em] text-gray-500">
              {profile.designation}
            </p>
          )}
        </header>

        {/* Objective / Summary */}
        {!isEmpty(profile.summary) && (
          <section>
            <MainHeader icon={Target} color={onyx}>
              Objective
            </MainHeader>
            <p className="text-xs leading-relaxed text-gray-700 pl-8 whitespace-pre-line">
              {profile.summary}
            </p>
          </section>
        )}

        {/* Education Timeline */}
        {education.length > 0 && (
          <section>
            <MainHeader icon={GraduationCap} color={onyx}>
              Education
            </MainHeader>
            <div className="ml-3 pl-5 border-l-2 border-gray-800 space-y-4">
              {education.map((edu, idx) => {
                const dateRange = [edu.startDate, edu.endDate].filter(Boolean).join(' – ');
                return (
                  <div key={idx} className="relative">
                    <span className="w-2.5 h-2.5 rounded-full bg-gray-900 absolute -left-[26px] top-1" />
                    {dateRange && (
                      <div className="text-xs font-extrabold text-gray-900">{dateRange}</div>
                    )}
                    {!isEmpty(edu.school) && (
                      <div className="text-xs font-extrabold uppercase text-gray-800 mt-0.5">
                        {edu.school}
                      </div>
                    )}
                    {!isEmpty(edu.degree) && (
                      <div className="text-xs font-semibold text-gray-700">{edu.degree}</div>
                    )}
                    {!isEmpty(edu.description) && (
                      <p className="text-xs text-gray-600 leading-relaxed whitespace-pre-line">
                        {edu.description}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* Experience Timeline */}
        {work.length > 0 && (
          <section>
            <MainHeader icon={Briefcase} color={onyx}>
              Experience
            </MainHeader>
            <div className="ml-3 pl-5 border-l-2 border-gray-800 space-y-4">
              {work.map((item, idx) => (
                <div key={idx} className="relative space-y-0.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-gray-900 absolute -left-[26px] top-1" />
                  <h3 className="text-xs font-extrabold uppercase text-gray-900">
                    {item.role || 'Role'}
                    {item.company ? ` — ${item.company}` : ''}
                  </h3>
                  {(item.startDate || item.endDate) && (
                    <div className="text-[11px] font-medium text-gray-600">
                      {item.startDate}
                      {item.startDate && item.endDate ? ' – ' : ''}
                      {item.endDate}
                    </div>
                  )}
                  {!isEmpty(item.description) && (() => {
                    const lines = String(item.description)
                      .split(/\r?\n/)
                      .map((l) => l.replace(/^[•\-*]\s*/, '').trim())
                      .filter(Boolean);
                    if (lines.length > 1) {
                      return (
                        <ul className="mt-1 space-y-1 list-disc pl-4 text-xs leading-relaxed text-gray-700">
                          {lines.map((line, lIdx) => (
                            <li key={lIdx}>{line}</li>
                          ))}
                        </ul>
                      );
                    }
                    return (
                      <p className="text-xs leading-relaxed text-gray-700 whitespace-pre-line">
                        {item.description}
                      </p>
                    );
                  })()}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Projects */}
        {projects.length > 0 && (
          <section>
            <MainHeader icon={FolderGit2} color={onyx}>
              Projects
            </MainHeader>
            <div className="pl-8 space-y-2.5">
              {projects.map((proj, idx) => (
                <div key={idx} className="text-xs">
                  <div className="font-bold text-gray-900">{proj.title}</div>
                  {!isEmpty(proj.description) && (
                    <p className="text-gray-600 leading-relaxed whitespace-pre-line">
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
            <MainHeader icon={Award} color={onyx}>
              Certifications
            </MainHeader>
            <div className="pl-8 space-y-1.5 text-xs">
              {certifications.map((cert, idx) => (
                <div key={idx} className="flex justify-between gap-2">
                  <span className="font-semibold text-gray-900">
                    {cert.title}
                    {cert.issuer ? ` — ${cert.issuer}` : ''}
                  </span>
                  {cert.year && <span className="text-gray-500 shrink-0">{cert.year}</span>}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Hobbies & Interests */}
        {interests.length > 0 && (
          <section>
            <MainHeader icon={Heart} color={onyx}>
              Hobbies &amp; Interests
            </MainHeader>
            <ul className="pl-12 space-y-1 text-xs text-gray-700 list-disc">
              {interests.map((item, idx) => (
                <li key={idx}>{item}</li>
              ))}
            </ul>
          </section>
        )}
      </main>
    </div>
  );
};

export default OnyxTimelineTemplate;
