import React from 'react';
import { Mail, Phone, MapPin, Globe, Link, Link2, FolderKanban, User } from 'lucide-react';
import PortfolioQrCode from './PortfolioQrCode.jsx';

const isEmpty = (val) => !val || (typeof val === 'string' && val.trim() === '');

const SidebarBanner = ({ children, textColor }) => (
  <div
    className="w-full bg-white text-center py-1 px-2 rounded-sm shadow-xs mb-2.5"
    style={{ color: textColor }}
  >
    <span className="text-[11px] font-extrabold uppercase tracking-[0.16em]">
      {children}
    </span>
  </div>
);

const MainSectionHeader = ({ children, borderColor }) => (
  <div className="mb-3 pb-1.5 border-b" style={{ borderColor }}>
    <h2 className="text-xs font-extrabold uppercase tracking-[0.26em] text-gray-800">
      {children}
    </h2>
  </div>
);

const CharcoalCurveTemplate = ({ data, fontFamily, accentColor, isThumbnail }) => {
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

  const charcoal = accentColor && accentColor !== '#9333ea' ? accentColor : '#4B4E4D';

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
      className="w-full h-full flex flex-col font-sans overflow-hidden shadow-xl"
      style={{
        backgroundColor: charcoal,
        fontFamily: fontFamily || "'Inter', 'Noto Sans Khmer', sans-serif",
        minHeight: isThumbnail ? 'auto' : undefined,
        height: isThumbnail ? '100%' : undefined,
      }}
    >
      {/* Top Centered Header */}
      <header className="px-8 pt-8 pb-6 text-center text-white">
        <h1 className="text-2xl sm:text-3xl font-extrabold uppercase tracking-[0.08em] break-words">
          {profile.fullName || 'YOUR NAME'}
        </h1>
        {!isEmpty(profile.designation) && (
          <p className="mt-1.5 text-xs font-medium uppercase tracking-[0.28em] text-gray-200">
            {profile.designation}
          </p>
        )}
      </header>

      {/* Two-Column Body */}
      <div className="flex flex-1 min-h-0">
        {/* Left Charcoal Sidebar */}
        <aside className="w-[36%] px-5 pb-8 pt-1 text-white flex flex-col gap-5 shrink-0">
          {/* Square Rounded Portrait */}
          <div className="flex justify-center">
            {profile.profilePreviewUrl ? (
              <img
                src={profile.profilePreviewUrl}
                alt={profile.fullName || 'Profile'}
                className="w-32 h-36 rounded-xl object-cover border-2 border-white shadow-md bg-white"
              />
            ) : (
              <div className="w-32 h-36 rounded-xl border-2 border-white/80 bg-white/10 flex items-center justify-center shadow-inner">
                <User size={44} className="text-white/75" />
              </div>
            )}
          </div>

          {/* About Me */}
          {!isEmpty(profile.summary) && (
            <section>
              <SidebarBanner textColor={charcoal}>About Me</SidebarBanner>
              <p className="text-[11px] leading-relaxed text-gray-100 whitespace-pre-line">
                {profile.summary}
              </p>
            </section>
          )}

          {/* Contact */}
          {contactItems.length > 0 && (
            <section className="space-y-2">
              {contactItems.map(({ icon: Icon, value }, idx) => (
                <div key={idx} className="flex items-start gap-2.5 text-[11px] text-gray-100 break-words">
                  <span
                    className="w-5 h-5 rounded-sm bg-white flex items-center justify-center shrink-0 mt-0.5"
                    style={{ color: charcoal }}
                  >
                    <Icon size={11} strokeWidth={2.5} />
                  </span>
                  <span className="leading-snug">{value}</span>
                </div>
              ))}
            </section>
          )}

          {/* Languages */}
          {languages.length > 0 && (
            <section>
              <SidebarBanner textColor={charcoal}>Language</SidebarBanner>
              <div className="space-y-1.5 text-[11px] text-gray-100">
                {languages.map((lang, idx) => (
                  <div key={idx} className="flex justify-between gap-2">
                    <span className="font-medium">{lang.name}</span>
                    <span className="text-gray-200">
                      {lang.progress ? `${lang.progress}%` : 'Fluent'}
                    </span>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Skills */}
          {skills.length > 0 && (
            <section>
              <SidebarBanner textColor={charcoal}>Skills</SidebarBanner>
              <ul className="space-y-1 text-[11px] text-gray-100 list-disc pl-4">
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
              <SidebarBanner textColor={charcoal}>Interests</SidebarBanner>
              <ul className="space-y-1 text-[11px] text-gray-100 list-disc pl-4">
                {interests.map((item, idx) => (
                  <li key={idx} className="leading-snug">
                    {item}
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* Portfolio QR Code */}
          {!isEmpty(contact.portfolio) && (
            <section className="pt-1 flex justify-center">
              <PortfolioQrCode url={contact.portfolio} size={68} darkBg />
            </section>
          )}
        </aside>

        {/* Right Curved White Card */}
        <main className="w-[64%] pr-3 pb-3 flex">
          <div className="w-full bg-white text-gray-800 rounded-tl-[36px] px-7 py-7 space-y-6 shadow-inner">
            {/* Work Experience */}
            {work.length > 0 && (
              <section>
                <MainSectionHeader borderColor={charcoal}>Experience</MainSectionHeader>
                <div className="space-y-4">
                  {work.map((item, idx) => (
                    <div key={idx} className="space-y-1">
                      <div className="flex items-baseline justify-between gap-3">
                        <h3 className="text-xs font-bold text-gray-900">
                          {item.role || 'Role'}
                        </h3>
                        {(item.startDate || item.endDate) && (
                          <span className="text-[10.5px] italic text-gray-600 shrink-0">
                            {item.startDate}
                            {item.startDate && item.endDate ? ' – ' : ''}
                            {item.endDate}
                          </span>
                        )}
                      </div>
                      {!isEmpty(item.company) && (
                        <p className="text-[11px] font-semibold text-gray-700">{item.company}</p>
                      )}
                      {!isEmpty(item.description) && (
                        <p className="text-[11px] leading-relaxed text-gray-600 whitespace-pre-line">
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
                <MainSectionHeader borderColor={charcoal}>Education</MainSectionHeader>
                <div className="space-y-3">
                  {education.map((edu, idx) => (
                    <div key={idx} className="space-y-0.5">
                      <div className="flex items-baseline justify-between gap-3">
                        <h3 className="text-xs font-bold text-gray-900">
                          {edu.degree || edu.school || 'Education'}
                        </h3>
                        {(edu.startDate || edu.endDate) && (
                          <span className="text-[10.5px] italic text-gray-600 shrink-0">
                            {edu.startDate}
                            {edu.startDate && edu.endDate ? ' – ' : ''}
                            {edu.endDate}
                          </span>
                        )}
                      </div>
                      {!isEmpty(edu.school) && !isEmpty(edu.degree) && (
                        <p className="text-[11px] font-semibold text-gray-700">{edu.school}</p>
                      )}
                      {!isEmpty(edu.description) && (
                        <p className="text-[11px] leading-relaxed text-gray-600 whitespace-pre-line">
                          {edu.description}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Projects */}
            {projects.length > 0 && (
              <section>
                <MainSectionHeader borderColor={charcoal}>Projects</MainSectionHeader>
                <div className="space-y-2.5">
                  {projects.map((proj, idx) => (
                    <div key={idx} className="space-y-0.5">
                      <h3 className="text-xs font-bold text-gray-900">{proj.title}</h3>
                      {!isEmpty(proj.description) && (
                        <p className="text-[11px] leading-relaxed text-gray-600 whitespace-pre-line">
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
                <MainSectionHeader borderColor={charcoal}>Certifications</MainSectionHeader>
                <div className="space-y-2">
                  {certifications.map((cert, idx) => (
                    <div key={idx} className="flex items-baseline justify-between gap-2 text-[11px]">
                      <div>
                        <span className="font-bold text-gray-900">{cert.title}</span>
                        {!isEmpty(cert.issuer) && (
                          <span className="text-gray-600"> — {cert.issuer}</span>
                        )}
                      </div>
                      {!isEmpty(cert.year) && (
                        <span className="text-[10.5px] italic text-gray-500 shrink-0">{cert.year}</span>
                      )}
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>
        </main>
      </div>
    </div>
  );
};

export default CharcoalCurveTemplate;
