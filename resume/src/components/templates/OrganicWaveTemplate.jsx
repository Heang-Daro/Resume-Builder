import React from 'react';
import { Mail, Phone, MapPin, Globe, Link, Link2, FolderKanban, User } from 'lucide-react';
import PortfolioQrCode from './PortfolioQrCode.jsx';

const isEmpty = (val) => !val || (typeof val === 'string' && val.trim() === '');

const PillHeader = ({ children, bgColor }) => (
  <div
    className="w-full py-1 px-4 rounded-full text-center text-white text-[11px] font-bold uppercase tracking-[0.14em] mb-2.5 shadow-xs"
    style={{ backgroundColor: bgColor }}
  >
    {children}
  </div>
);

const RightSectionHeader = ({ children }) => (
  <div className="flex items-center gap-3 mb-2.5">
    <h2 className="text-xs font-extrabold uppercase tracking-[0.14em] text-gray-900 shrink-0">
      {children}
    </h2>
    <div className="h-[1px] bg-gray-400 flex-1" />
  </div>
);

const OrganicWaveTemplate = ({ data, fontFamily, accentColor, isThumbnail }) => {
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

  const pillBg = accentColor && accentColor !== '#9333ea' ? accentColor : '#4A4A48';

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
      className="w-full h-full bg-white relative flex font-serif shadow-xl border border-gray-200 overflow-hidden"
      style={{
        fontFamily: fontFamily || "'Georgia', 'Noto Sans Khmer', serif",
        minHeight: isThumbnail ? 'auto' : undefined,
        height: isThumbnail ? '100%' : undefined,
      }}
    >
      {/* Top-left organic wave accent */}
      <svg
        viewBox="0 0 260 150"
        className="absolute top-0 left-0 w-56 h-32 pointer-events-none z-0"
        preserveAspectRatio="none"
      >
        <path d="M0,0 L240,0 C190,45 120,30 70,85 C35,120 15,135 0,145 Z" fill="#E6E1D9" />
        <path d="M0,0 L195,0 C145,35 90,22 45,68 C20,95 10,110 0,118 Z" fill="#B5ABA0" />
      </svg>

      {/* Bottom-right organic wave accent */}
      <svg
        viewBox="0 0 260 150"
        className="absolute bottom-0 right-0 w-56 h-32 pointer-events-none z-0"
        preserveAspectRatio="none"
      >
        <path d="M260,150 L20,150 C70,105 140,120 190,65 C225,30 245,15 260,5 Z" fill="#E6E1D9" />
        <path d="M260,150 L65,150 C115,115 170,128 215,82 C240,55 250,40 260,32 Z" fill="#B5ABA0" />
      </svg>

      {/* Left Column */}
      <aside className="relative z-10 w-[35%] px-6 py-9 flex flex-col gap-5 text-gray-800 shrink-0 font-sans">
        <div className="flex justify-center pt-2">
          {profile.profilePreviewUrl ? (
            <img
              src={profile.profilePreviewUrl}
              alt={profile.fullName || 'Profile'}
              className="w-32 h-32 rounded-full object-cover border-4 border-white shadow-md bg-white"
            />
          ) : (
            <div className="w-32 h-32 rounded-full border-4 border-white bg-gray-100 flex items-center justify-center shadow-md">
              <User size={48} className="text-gray-400" />
            </div>
          )}
        </div>

        {contactItems.length > 0 && (
          <section>
            <PillHeader bgColor={pillBg}>Contact Me</PillHeader>
            <div className="space-y-2 text-[11px] px-1">
              {contactItems.map(({ icon: Icon, value }, idx) => (
                <div key={idx} className="flex items-start gap-2 break-words">
                  <Icon size={12} className="mt-0.5 shrink-0 text-gray-700" />
                  <span>{value}</span>
                </div>
              ))}
            </div>
          </section>
        )}

        {education.length > 0 && (
          <section>
            <PillHeader bgColor={pillBg}>Education</PillHeader>
            <div className="space-y-2.5 text-[11px] px-1">
              {education.map((edu, idx) => (
                <div key={idx}>
                  {!isEmpty(edu.school) && (
                    <div className="font-bold text-gray-900">{edu.school}</div>
                  )}
                  {!isEmpty(edu.degree) && (
                    <div className="text-gray-700">{edu.degree}</div>
                  )}
                  {!isEmpty(edu.description) && (
                    <div className="text-gray-700">{edu.description}</div>
                  )}
                  {(edu.startDate || edu.endDate) && (
                    <div className="italic text-gray-600 text-[10px]">
                      {edu.startDate}
                      {edu.startDate && edu.endDate ? ' – ' : ''}
                      {edu.endDate}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {skills.length > 0 && (
          <section>
            <PillHeader bgColor={pillBg}>Skills</PillHeader>
            <ul className="space-y-1 text-[11px] list-disc pl-5 text-gray-800">
              {skills.map((skill, idx) => (
                <li key={idx}>{skill.name}</li>
              ))}
            </ul>
          </section>
        )}

        {!isEmpty(contact.portfolio) && (
          <div className="pt-1 flex justify-center">
            <PortfolioQrCode url={contact.portfolio} size={64} />
          </div>
        )}
      </aside>

      {/* Right Main Column */}
      <main className="relative z-10 w-[65%] px-8 py-10 text-gray-800 space-y-5">
        <header className="pt-2 pb-1">
          <h1 className="text-3xl font-bold uppercase tracking-wide text-gray-900 break-words">
            {profile.fullName || 'YOUR NAME'}
          </h1>
          {!isEmpty(profile.designation) && (
            <p className="mt-1.5 text-xs tracking-[0.22em] text-gray-700 font-sans">
              {profile.designation}
            </p>
          )}
        </header>

        {!isEmpty(profile.summary) && (
          <section>
            <RightSectionHeader>About Me</RightSectionHeader>
            <p className="text-[11px] leading-relaxed text-gray-700 whitespace-pre-line font-sans">
              {profile.summary}
            </p>
          </section>
        )}

        {work.length > 0 && (
          <section>
            <RightSectionHeader>Experience</RightSectionHeader>
            <div className="space-y-3 text-[11px] font-sans">
              {work.map((item, idx) => (
                <div key={idx}>
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="font-bold text-gray-900">
                      {item.role}
                      {item.company ? ` — ${item.company}` : ''}
                    </span>
                    {(item.startDate || item.endDate) && (
                      <span className="text-[10.5px] italic text-gray-600 shrink-0">
                        {item.startDate}
                        {item.startDate && item.endDate ? ' – ' : ''}
                        {item.endDate}
                      </span>
                    )}
                  </div>
                  {!isEmpty(item.description) && (
                    <p className="text-gray-700 leading-relaxed whitespace-pre-line mt-0.5">
                      {item.description}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {languages.length > 0 && (
          <section>
            <RightSectionHeader>Languages</RightSectionHeader>
            <div className="space-y-1 text-[11px] font-sans">
              {languages.map((lang, idx) => (
                <div key={idx} className="flex gap-4">
                  <span className="w-24 font-semibold text-gray-900">{lang.name}</span>
                  <span className="text-gray-700">
                    : {lang.progress ? `${lang.progress}%` : 'Fluent'}
                  </span>
                </div>
              ))}
            </div>
          </section>
        )}

        {projects.length > 0 && (
          <section>
            <RightSectionHeader>Projects</RightSectionHeader>
            <div className="space-y-2 text-[11px] font-sans">
              {projects.map((proj, idx) => (
                <div key={idx}>
                  <div className="font-bold text-gray-900">{proj.title}</div>
                  {!isEmpty(proj.description) && (
                    <p className="text-gray-700 whitespace-pre-line">{proj.description}</p>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {certifications.length > 0 && (
          <section>
            <RightSectionHeader>Certifications</RightSectionHeader>
            <div className="space-y-1 text-[11px] font-sans">
              {certifications.map((cert, idx) => (
                <div key={idx}>
                  <span className="font-bold text-gray-900">{cert.title}</span>
                  {cert.issuer ? ` — ${cert.issuer}` : ''}
                  {cert.year ? ` (${cert.year})` : ''}
                </div>
              ))}
            </div>
          </section>
        )}

        {interests.length > 0 && (
          <section>
            <RightSectionHeader>Interest</RightSectionHeader>
            <ul className="space-y-1 text-[11px] list-disc pl-5 text-gray-700 font-sans">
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

export default OrganicWaveTemplate;
