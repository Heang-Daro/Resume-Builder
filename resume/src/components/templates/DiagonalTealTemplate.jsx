import React from 'react';
import {
  Mail,
  Phone,
  MapPin,
  Globe,
  Link,
  Link2,
  FolderKanban,
  GraduationCap,
  Code2,
  Award,
  User,
} from 'lucide-react';
import PortfolioQrCode from './PortfolioQrCode.jsx';

const isEmpty = (val) => !val || (typeof val === 'string' && val.trim() === '');

const SidebarHeading = ({ icon: Icon, children, gold }) => (
  <div className="flex items-center gap-2 mb-2.5">
    <span
      className="w-5 h-5 rounded-full flex items-center justify-center shrink-0"
      style={{ backgroundColor: `${gold}26`, color: gold }}
    >
      <Icon size={12} />
    </span>
    <h3 className="text-sm font-bold text-white tracking-wide">{children}</h3>
  </div>
);

const DiagonalTealTemplate = ({ data, fontFamily, accentColor, isThumbnail }) => {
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

  const teal = accentColor && accentColor !== '#9333ea' ? accentColor : '#214E57';
  const gold = '#D4A373';

  const contactItems = [
    { icon: Mail, value: contact.email },
    { icon: Phone, value: contact.phone },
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
      {/* Left Deep Teal Sidebar with Diagonal Angled Photo */}
      <aside
        className="w-[36%] flex flex-col text-gray-100 shrink-0"
        style={{ backgroundColor: teal }}
      >
        {/* Angled Photo Container */}
        <div
          className="w-full h-56 bg-gray-200 overflow-hidden shrink-0"
          style={{ clipPath: 'polygon(0 0, 100% 0, 100% 100%, 0 84%)' }}
        >
          {profile.profilePreviewUrl ? (
            <img
              src={profile.profilePreviewUrl}
              alt={profile.fullName || 'Profile'}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-slate-200 text-slate-500">
              <User size={64} />
            </div>
          )}
        </div>

        <div className="px-6 py-5 flex flex-col gap-5 flex-1">
          {contactItems.length > 0 && (
            <section>
              <SidebarHeading icon={Phone} gold={gold}>
                Contact
              </SidebarHeading>
              <div className="space-y-2 text-[11px] text-gray-200">
                {contactItems.map(({ icon: Icon, value }, idx) => (
                  <div key={idx} className="flex items-start gap-2 break-words">
                    <Icon size={12} className="mt-0.5 shrink-0" style={{ color: gold }} />
                    <span>{value}</span>
                  </div>
                ))}
              </div>
            </section>
          )}

          {education.length > 0 && (
            <section>
              <SidebarHeading icon={GraduationCap} gold={gold}>
                Education
              </SidebarHeading>
              <div className="space-y-2.5 text-[11px]">
                {education.map((edu, idx) => (
                  <div key={idx} className="pl-2 border-l border-white/25">
                    {!isEmpty(edu.school) && (
                      <div className="font-bold text-white">{edu.school}</div>
                    )}
                    {!isEmpty(edu.degree) && (
                      <div className="italic text-gray-200">{edu.degree}</div>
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
              <SidebarHeading icon={Code2} gold={gold}>
                Skill
              </SidebarHeading>
              <ul className="space-y-1 text-[11px] list-disc pl-4 text-gray-200">
                {skills.map((skill, idx) => (
                  <li key={idx}>{skill.name}</li>
                ))}
              </ul>
            </section>
          )}

          {certifications.length > 0 && (
            <section>
              <SidebarHeading icon={Award} gold={gold}>
                Awards
              </SidebarHeading>
              <div className="space-y-2 text-[11px]">
                {certifications.map((cert, idx) => (
                  <div key={idx}>
                    <div className="text-gray-300 text-[10px]">
                      {cert.year}
                      {cert.year && cert.issuer ? ' | ' : ''}
                      {cert.issuer}
                    </div>
                    <div className="font-bold text-white">{cert.title}</div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {!isEmpty(contact.portfolio) && (
            <div className="pt-1 flex justify-center">
              <PortfolioQrCode url={contact.portfolio} size={64} darkBg />
            </div>
          )}
        </div>
      </aside>

      {/* Right White Main Content */}
      <main className="w-[64%] px-9 py-10 bg-white text-gray-800 space-y-6">
        <header className="pb-2">
          <h1 className="text-3xl font-extrabold text-gray-900 leading-tight break-words">
            {profile.fullName || 'Your Name'}
          </h1>
          {!isEmpty(profile.designation) && (
            <p className="mt-1 text-sm font-medium text-gray-600">{profile.designation}</p>
          )}
        </header>

        {!isEmpty(profile.summary) && (
          <section>
            <h2 className="text-sm font-extrabold text-gray-900 mb-2">Profile</h2>
            <p className="text-xs leading-relaxed text-gray-600 whitespace-pre-line">
              {profile.summary}
            </p>
          </section>
        )}

        {work.length > 0 && (
          <section>
            <h2 className="text-sm font-extrabold text-gray-900 mb-3">Work Experience</h2>
            <div className="ml-1.5 pl-5 border-l border-gray-400 space-y-4">
              {work.map((item, idx) => (
                <div key={idx} className="relative space-y-0.5">
                  <span className="w-2.5 h-2.5 rounded-full border-2 border-gray-700 bg-white absolute -left-[25.5px] top-1" />
                  {(item.startDate || item.endDate) && (
                    <div className="text-[11px] font-medium text-gray-600">
                      {item.startDate}
                      {item.startDate && item.endDate ? ' – ' : ''}
                      {item.endDate}
                    </div>
                  )}
                  {!isEmpty(item.company) && (
                    <div className="text-[11px] text-gray-500">{item.company}</div>
                  )}
                  <h3 className="text-xs font-bold text-gray-900">{item.role || 'Role'}</h3>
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
            <h2 className="text-sm font-extrabold text-gray-900 mb-2">Projects</h2>
            <div className="space-y-2 text-xs">
              {projects.map((proj, idx) => (
                <div key={idx}>
                  <div className="font-bold text-gray-900">{proj.title}</div>
                  {!isEmpty(proj.description) && (
                    <p className="text-[11px] text-gray-600 whitespace-pre-line">
                      {proj.description}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {(languages.length > 0 || interests.length > 0) && (
          <section className="grid grid-cols-2 gap-4 pt-1">
            {languages.length > 0 && (
              <div>
                <h2 className="text-sm font-extrabold text-gray-900 mb-1.5">Languages</h2>
                <div className="space-y-1 text-[11px] text-gray-700">
                  {languages.map((lang, idx) => (
                    <div key={idx}>
                      <span className="font-semibold">{lang.name}</span>
                      {lang.progress ? ` — ${lang.progress}%` : ''}
                    </div>
                  ))}
                </div>
              </div>
            )}
            {interests.length > 0 && (
              <div>
                <h2 className="text-sm font-extrabold text-gray-900 mb-1.5">Interests</h2>
                <p className="text-[11px] text-gray-700">{interests.join(', ')}</p>
              </div>
            )}
          </section>
        )}
      </main>
    </div>
  );
};

export default DiagonalTealTemplate;
