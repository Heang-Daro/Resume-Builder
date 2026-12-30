import React from 'react';
import { Mail, Phone, MapPin, Globe, Link, Link2, FolderKanban, User } from 'lucide-react';
import PortfolioQrCode from './PortfolioQrCode.jsx';

const isEmpty = (val) => !val || (typeof val === 'string' && val.trim() === '');

const RibbonBanner = ({ children, bgColor }) => (
  <div className="relative -mr-2 mb-3">
    <div
      className="py-1.5 px-4 text-center text-white text-xs font-bold tracking-wide shadow-xs"
      style={{ backgroundColor: bgColor }}
    >
      {children}
    </div>
    <div
      className="absolute right-0 -bottom-2 w-0 h-0 border-t-[8px] border-r-[8px] border-r-transparent"
      style={{ borderTopColor: '#262626' }}
    />
  </div>
);

const RibbonSlateTemplate = ({ data, fontFamily, accentColor, isThumbnail }) => {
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

  const slate = accentColor && accentColor !== '#9333ea' ? accentColor : '#4B4B4B';

  const contactItems = [
    { label: 'Phone', value: contact.phone },
    { label: 'Email', value: contact.email },
    { label: 'Address', value: contact.location },
    { label: 'Website', value: contact.website },
    { label: 'LinkedIn', value: contact.linkedin },
    { label: 'GitHub', value: contact.github },
    { label: 'Portfolio', value: contact.portfolio },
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
      {/* Left Light-Grey Sidebar with Dark Ribbon Headers */}
      <aside className="w-[36%] bg-[#E6E7E9] px-5 py-7 flex flex-col gap-5 text-gray-800 shrink-0">
        <div className="flex justify-center pb-1">
          {profile.profilePreviewUrl ? (
            <img
              src={profile.profilePreviewUrl}
              alt={profile.fullName || 'Profile'}
              className="w-32 h-32 rounded-full object-cover border-4 border-white shadow-md bg-white"
            />
          ) : (
            <div className="w-32 h-32 rounded-full border-4 border-white bg-gray-300 flex items-center justify-center shadow-md">
              <User size={48} className="text-gray-500" />
            </div>
          )}
        </div>

        {contactItems.length > 0 && (
          <section>
            <RibbonBanner bgColor={slate}>Contact</RibbonBanner>
            <div className="space-y-2 text-[11px] px-1">
              {contactItems.map((item, idx) => (
                <div key={idx} className="break-words">
                  <div className="font-bold text-gray-900">{item.label}</div>
                  <div className="text-gray-700">{item.value}</div>
                </div>
              ))}
            </div>
          </section>
        )}

        {education.length > 0 && (
          <section>
            <RibbonBanner bgColor={slate}>Education</RibbonBanner>
            <div className="space-y-2.5 text-[11px] px-1">
              {education.map((edu, idx) => (
                <div key={idx}>
                  {!isEmpty(edu.degree) && (
                    <div className="font-bold text-gray-900">{edu.degree}</div>
                  )}
                  {!isEmpty(edu.school) && (
                    <div className="text-gray-800">{edu.school}</div>
                  )}
                  {!isEmpty(edu.description) && (
                    <div className="text-gray-700">{edu.description}</div>
                  )}
                  {(edu.startDate || edu.endDate) && (
                    <div className="text-gray-600">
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
            <RibbonBanner bgColor={slate}>Skills</RibbonBanner>
            <ul className="space-y-1 text-[11px] list-disc pl-5 text-gray-800">
              {skills.map((skill, idx) => (
                <li key={idx}>{skill.name}</li>
              ))}
            </ul>
          </section>
        )}

        {languages.length > 0 && (
          <section>
            <RibbonBanner bgColor={slate}>Language</RibbonBanner>
            <ul className="space-y-1 text-[11px] list-disc pl-5 text-gray-800">
              {languages.map((lang, idx) => (
                <li key={idx}>
                  {lang.name}
                  {lang.progress ? ` (${lang.progress}%)` : ''}
                </li>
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

      {/* Right White Main Content */}
      <main className="w-[64%] px-8 py-8 bg-white text-gray-800 space-y-5">
        <header className="pb-2">
          <h1 className="text-2xl sm:text-3xl font-black uppercase tracking-tight text-gray-900 leading-tight break-words">
            {profile.fullName || 'YOUR NAME'}
          </h1>
          {!isEmpty(profile.designation) && (
            <p className="mt-1 text-xs font-bold text-gray-800">
              Position: <span className="font-semibold text-gray-700">{profile.designation}</span>
            </p>
          )}
        </header>

        {!isEmpty(profile.summary) && (
          <section>
            <h2 className="text-sm font-extrabold text-gray-900 pb-1 mb-2 border-b border-gray-300">
              Profile
            </h2>
            <p className="text-[11px] leading-relaxed text-gray-700 whitespace-pre-line">
              {profile.summary}
            </p>
          </section>
        )}

        {work.length > 0 && (
          <section>
            <h2 className="text-sm font-extrabold text-gray-900 pb-1 mb-3 border-b border-gray-300">
              Professional Experience
            </h2>
            <div className="space-y-3.5">
              {work.map((item, idx) => (
                <div key={idx} className="flex gap-4 text-[11px]">
                  <div className="w-16 shrink-0 font-bold text-gray-800 leading-tight">
                    <div>{item.startDate || ''}</div>
                    {item.startDate && item.endDate && <div className="text-gray-400">–</div>}
                    <div>{item.endDate || ''}</div>
                  </div>
                  <div className="flex-1 space-y-0.5">
                    <h3 className="font-bold text-gray-900">{item.role || 'Role'}</h3>
                    {!isEmpty(item.company) && (
                      <p className="italic text-gray-600">{item.company}</p>
                    )}
                    {!isEmpty(item.description) && (
                      <p className="text-gray-700 leading-relaxed whitespace-pre-line">
                        {item.description}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {projects.length > 0 && (
          <section>
            <h2 className="text-sm font-extrabold text-gray-900 pb-1 mb-2 border-b border-gray-300">
              Projects
            </h2>
            <div className="space-y-2 text-[11px]">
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
            <h2 className="text-sm font-extrabold text-gray-900 pb-1 mb-2 border-b border-gray-300">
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

        {interests.length > 0 && (
          <section>
            <h2 className="text-sm font-extrabold text-gray-900 pb-1 mb-2 border-b border-gray-300">
              Interests
            </h2>
            <p className="text-[11px] text-gray-700">{interests.join(' • ')}</p>
          </section>
        )}
      </main>
    </div>
  );
};

export default RibbonSlateTemplate;
