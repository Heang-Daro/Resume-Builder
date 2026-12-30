import React from 'react';
import { Mail, Phone, MapPin, Globe, Link, Link2, FolderKanban, User } from 'lucide-react';
import PortfolioQrCode from './PortfolioQrCode.jsx';

const isEmpty = (val) => !val || (typeof val === 'string' && val.trim() === '');

const SlateHeaderTemplate = ({ data, fontFamily, accentColor, isThumbnail }) => {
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

  const sidebarBg = accentColor && accentColor !== '#9333ea' ? accentColor : '#6B6B6B';
  const topBandBg = '#E8E6E1';

  const contactItems = [
    { icon: Phone, value: contact.phone },
    { icon: Mail, value: contact.email },
    { icon: MapPin, value: contact.location },
    { icon: Globe, value: contact.website },
    { icon: Link, value: contact.linkedin },
    { icon: Link2, value: contact.github },
    { icon: FolderKanban, value: contact.portfolio },
  ].filter((item) => !isEmpty(item.value));

  const nameParts = String(profile.fullName || 'Your Name').trim().split(/\s+/);
  const firstName = nameParts[0] || '';
  const lastName = nameParts.slice(1).join(' ');

  return (
    <div
      className="w-full h-full bg-white relative flex font-sans shadow-xl border border-gray-200 overflow-hidden"
      style={{
        fontFamily: fontFamily || "'Inter', 'Noto Sans Khmer', sans-serif",
        minHeight: isThumbnail ? 'auto' : undefined,
        height: isThumbnail ? '100%' : undefined,
      }}
    >
      {/* Top Warm-Grey Full-Width Band Behind Header */}
      <div
        className="absolute top-8 left-0 right-0 h-44 z-0"
        style={{ backgroundColor: topBandBg }}
      />

      {/* Left Dark-Grey Sidebar Overlapping the Top Band */}
      <aside
        className="relative z-10 w-[35%] ml-6 my-5 px-6 py-8 text-gray-100 flex flex-col gap-5 shrink-0 shadow-md"
        style={{ backgroundColor: sidebarBg }}
      >
        <div className="flex justify-center">
          {profile.profilePreviewUrl ? (
            <img
              src={profile.profilePreviewUrl}
              alt={profile.fullName || 'Profile'}
              className="w-32 h-32 rounded-full object-cover border-4 border-white/80 shadow-md bg-white"
            />
          ) : (
            <div className="w-32 h-32 rounded-full border-4 border-white/80 bg-gray-400 flex items-center justify-center shadow-md">
              <User size={48} className="text-white" />
            </div>
          )}
        </div>

        {!isEmpty(profile.summary) && (
          <section>
            <h3 className="text-sm font-bold text-white pb-1 mb-2 border-b border-white/50">
              About Me
            </h3>
            <p className="text-[11px] leading-relaxed text-gray-100 whitespace-pre-line">
              {profile.summary}
            </p>
          </section>
        )}

        {contactItems.length > 0 && (
          <section className="space-y-2 text-[11px]">
            {contactItems.map(({ icon: Icon, value }, idx) => (
              <div key={idx} className="flex items-start gap-2.5 break-words">
                <span className="w-4 h-4 rounded-full bg-white text-gray-700 flex items-center justify-center shrink-0 mt-0.5">
                  <Icon size={10} />
                </span>
                <span className="text-gray-100">{value}</span>
              </div>
            ))}
          </section>
        )}

        {education.length > 0 && (
          <section>
            <h3 className="text-sm font-bold text-white pb-1 mb-2 border-b border-white/50">
              Education
            </h3>
            <div className="space-y-2.5 text-[11px]">
              {education.map((edu, idx) => (
                <div key={idx}>
                  {!isEmpty(edu.school) && (
                    <div className="font-bold text-white">{edu.school}</div>
                  )}
                  {!isEmpty(edu.degree) && (
                    <div className="text-gray-200">{edu.degree}</div>
                  )}
                  {!isEmpty(edu.description) && (
                    <div className="text-gray-200">{edu.description}</div>
                  )}
                  {(edu.startDate || edu.endDate) && (
                    <div className="text-gray-300 text-[10px]">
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
            <h3 className="text-sm font-bold text-white pb-1 mb-2 border-b border-white/50">
              Skills
            </h3>
            <ul className="space-y-1 text-[11px] list-disc pl-4 text-gray-100">
              {skills.map((skill, idx) => (
                <li key={idx}>{skill.name}</li>
              ))}
            </ul>
          </section>
        )}

        {!isEmpty(contact.portfolio) && (
          <div className="pt-1 flex justify-center">
            <PortfolioQrCode url={contact.portfolio} size={64} darkBg />
          </div>
        )}
      </aside>

      {/* Right Main Area */}
      <main className="relative z-10 w-[65%] px-9 py-10 flex flex-col gap-6 text-gray-800">
        {/* Name inside Top Band */}
        <header className="h-40 flex flex-col justify-center">
          <h1 className="text-3xl tracking-wide text-gray-900 uppercase leading-tight break-words">
            <span className="font-light block">{firstName}</span>
            {lastName && <span className="font-black block">{lastName}</span>}
          </h1>
          {!isEmpty(profile.designation) && (
            <p className="mt-1.5 text-xs font-semibold text-gray-700">{profile.designation}</p>
          )}
        </header>

        {work.length > 0 && (
          <section>
            <h2 className="text-base font-bold text-gray-900 pb-1 mb-3 border-b border-gray-400">
              Experience
            </h2>
            <div className="space-y-3.5">
              {work.map((item, idx) => (
                <div key={idx} className="space-y-0.5 text-xs">
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="font-bold text-gray-900">{item.role || 'Role'}</h3>
                    {(item.startDate || item.endDate) && (
                      <span className="text-[11px] italic text-gray-600 shrink-0">
                        {item.startDate}
                        {item.startDate && item.endDate ? ' – ' : ''}
                        {item.endDate}
                      </span>
                    )}
                  </div>
                  {!isEmpty(item.company) && (
                    <div className="text-[11px] font-semibold text-gray-700">{item.company}</div>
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

        {projects.length > 0 && (
          <section>
            <h2 className="text-base font-bold text-gray-900 pb-1 mb-2 border-b border-gray-400">
              Projects
            </h2>
            <div className="space-y-2 text-[11px]">
              {projects.map((proj, idx) => (
                <div key={idx}>
                  <div className="font-bold text-gray-900">{proj.title}</div>
                  {!isEmpty(proj.description) && (
                    <p className="text-gray-600 whitespace-pre-line">{proj.description}</p>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {certifications.length > 0 && (
          <section>
            <h2 className="text-base font-bold text-gray-900 pb-1 mb-2 border-b border-gray-400">
              Certifications
            </h2>
            <div className="grid grid-cols-2 gap-3 text-[11px]">
              {certifications.map((cert, idx) => (
                <div key={idx}>
                  <div className="font-bold text-gray-900">{cert.title}</div>
                  <div className="text-gray-600">
                    {cert.issuer}
                    {cert.year ? ` • ${cert.year}` : ''}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {(languages.length > 0 || interests.length > 0) && (
          <section className="grid grid-cols-2 gap-4 text-[11px]">
            {languages.length > 0 && (
              <div>
                <h2 className="text-sm font-bold text-gray-900 pb-1 mb-1.5 border-b border-gray-400">
                  Languages
                </h2>
                {languages.map((l, i) => (
                  <div key={i}>
                    {l.name}
                    {l.progress ? ` (${l.progress}%)` : ''}
                  </div>
                ))}
              </div>
            )}
            {interests.length > 0 && (
              <div>
                <h2 className="text-sm font-bold text-gray-900 pb-1 mb-1.5 border-b border-gray-400">
                  Interests
                </h2>
                <p className="text-gray-600">{interests.join(' • ')}</p>
              </div>
            )}
          </section>
        )}
      </main>
    </div>
  );
};

export default SlateHeaderTemplate;
