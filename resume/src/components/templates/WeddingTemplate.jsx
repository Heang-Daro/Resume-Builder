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
  Code2,
  FolderGit2,
  Award,
  Languages,
  Heart,
  FolderKanban,
  User,
} from 'lucide-react';
import PortfolioQrCode from './PortfolioQrCode.jsx';

const isEmpty = (val) => !val || (typeof val === 'string' && val.trim() === '');

const SectionTitle = ({ icon: Icon, children, accent }) => (
  <div className="flex items-center gap-2.5 mb-3 pb-1.5 border-b" style={{ borderColor: `${accent}33` }}>
    <span
      className="w-6 h-6 rounded-full flex items-center justify-center text-white shrink-0 shadow-xs"
      style={{ backgroundColor: accent }}
    >
      <Icon size={12} />
    </span>
    <h2 className="text-xs font-extrabold uppercase tracking-[0.2em]" style={{ color: accent }}>
      {children}
    </h2>
  </div>
);

const WeddingTemplate = ({ data, fontFamily, accentColor, isThumbnail }) => {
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

  const accent = accentColor && accentColor !== '#9333ea' ? accentColor : '#be123c';
  const deepRose = '#881337';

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
      className="w-full h-full flex flex-col p-6 font-serif overflow-hidden"
      style={{
        background: 'linear-gradient(135deg, #fff1f2 0%, #ffe4e6 50%, #fff7ed 100%)',
        fontFamily: fontFamily || "'Georgia', 'Noto Sans Khmer', serif",
        minHeight: isThumbnail ? 'auto' : undefined,
        height: isThumbnail ? '100%' : undefined,
      }}
    >
      <div className="w-full flex-1 bg-white rounded-2xl shadow-lg border border-rose-100 overflow-hidden flex flex-col">
        {/* Editorial Rose-Gold Header */}
        <header
          className="px-8 py-6 text-white flex items-center gap-6"
          style={{ background: `linear-gradient(135deg, ${deepRose} 0%, ${accent} 100%)` }}
        >
          {profile.profilePreviewUrl ? (
            <img
              src={profile.profilePreviewUrl}
              alt={profile.fullName || 'Profile'}
              className="w-24 h-24 rounded-full object-cover border-[3px] border-rose-100 shadow-md shrink-0 bg-white"
            />
          ) : (
            <div className="w-24 h-24 rounded-full border-[3px] border-rose-100/80 bg-white/15 flex items-center justify-center shrink-0">
              <User size={40} className="text-rose-50" />
            </div>
          )}

          <div className="min-w-0 flex-1">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-wide text-white break-words">
              {profile.fullName || 'Your Name'}
            </h1>
            {!isEmpty(profile.designation) && (
              <p className="mt-1 text-xs uppercase tracking-[0.22em] text-rose-100 font-sans font-medium">
                {profile.designation}
              </p>
            )}
            {contactItems.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-[11px] text-rose-50 font-sans">
                {contactItems.map(({ icon: Icon, value }, idx) => (
                  <span key={idx} className="inline-flex items-center gap-1.5 break-all">
                    <Icon size={11} className="shrink-0 opacity-90" />
                    <span>{value}</span>
                  </span>
                ))}
              </div>
            )}
          </div>
        </header>

        {/* Main Content Grid */}
        <div className="p-8 grid grid-cols-12 gap-7 flex-1 font-sans">
          {/* Left Column (Main Narrative) */}
          <div className="col-span-7 space-y-6">
            {!isEmpty(profile.summary) && (
              <section>
                <SectionTitle icon={User} accent={accent}>
                  Profile
                </SectionTitle>
                <p className="text-xs leading-relaxed text-gray-700 whitespace-pre-line">
                  {profile.summary}
                </p>
              </section>
            )}

            {work.length > 0 && (
              <section>
                <SectionTitle icon={Briefcase} accent={accent}>
                  Experience
                </SectionTitle>
                <div className="space-y-4">
                  {work.map((item, idx) => (
                    <div key={idx} className="pl-3 border-l-2 border-rose-200 space-y-0.5">
                      <div className="flex items-baseline justify-between gap-2">
                        <h3 className="text-xs font-bold text-gray-900">{item.role || 'Role'}</h3>
                        {(item.startDate || item.endDate) && (
                          <span className="text-[10.5px] text-rose-700 font-medium shrink-0">
                            {item.startDate}
                            {item.startDate && item.endDate ? ' – ' : ''}
                            {item.endDate}
                          </span>
                        )}
                      </div>
                      {!isEmpty(item.company) && (
                        <p className="text-[11px] font-semibold text-gray-600">{item.company}</p>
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
                <SectionTitle icon={FolderGit2} accent={accent}>
                  Projects
                </SectionTitle>
                <div className="space-y-2.5">
                  {projects.map((proj, idx) => (
                    <div key={idx} className="p-2.5 rounded-lg bg-rose-50/50 border border-rose-100">
                      <h3 className="text-xs font-bold text-gray-900">{proj.title}</h3>
                      {!isEmpty(proj.description) && (
                        <p className="text-[11px] leading-relaxed text-gray-600 mt-0.5 whitespace-pre-line">
                          {proj.description}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>

          {/* Right Column (Education, Skills, Languages, Certs) */}
          <div className="col-span-5 space-y-6">
            {education.length > 0 && (
              <section>
                <SectionTitle icon={GraduationCap} accent={accent}>
                  Education
                </SectionTitle>
                <div className="space-y-3">
                  {education.map((edu, idx) => (
                    <div key={idx} className="space-y-0.5">
                      {(edu.startDate || edu.endDate) && (
                        <div className="text-[10.5px] font-semibold text-rose-700">
                          {edu.startDate}
                          {edu.startDate && edu.endDate ? ' – ' : ''}
                          {edu.endDate}
                        </div>
                      )}
                      {!isEmpty(edu.degree) && (
                        <div className="text-xs font-bold text-gray-900">{edu.degree}</div>
                      )}
                      {!isEmpty(edu.school) && (
                        <div className="text-[11px] font-medium text-gray-700">{edu.school}</div>
                      )}
                      {!isEmpty(edu.description) && (
                        <p className="text-[11px] text-gray-600 leading-relaxed whitespace-pre-line">
                          {edu.description}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </section>
            )}

            {skills.length > 0 && (
              <section>
                <SectionTitle icon={Code2} accent={accent}>
                  Skills
                </SectionTitle>
                <div className="flex flex-wrap gap-1.5">
                  {skills.map((skill, idx) => (
                    <span
                      key={idx}
                      className="text-[11px] px-2.5 py-1 rounded-full bg-rose-50 text-rose-900 border border-rose-200 font-medium"
                    >
                      {skill.name}
                    </span>
                  ))}
                </div>
              </section>
            )}

            {languages.length > 0 && (
              <section>
                <SectionTitle icon={Languages} accent={accent}>
                  Languages
                </SectionTitle>
                <div className="space-y-2">
                  {languages.map((lang, idx) => {
                    const pct = Math.max(15, Math.min(100, Number(lang.progress) || 85));
                    return (
                      <div key={idx} className="space-y-1">
                        <div className="flex justify-between text-[11px] font-medium text-gray-800">
                          <span>{lang.name}</span>
                          <span className="text-rose-700">{pct}%</span>
                        </div>
                        <div className="w-full h-1.5 rounded-full bg-rose-100 overflow-hidden">
                          <div
                            className="h-full rounded-full"
                            style={{ width: `${pct}%`, backgroundColor: accent }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            )}

            {certifications.length > 0 && (
              <section>
                <SectionTitle icon={Award} accent={accent}>
                  Certifications
                </SectionTitle>
                <div className="space-y-1.5">
                  {certifications.map((cert, idx) => (
                    <div key={idx} className="text-[11px]">
                      <div className="font-bold text-gray-900">{cert.title}</div>
                      <div className="text-gray-600">
                        {cert.issuer}
                        {cert.issuer && cert.year ? ' • ' : ''}
                        {cert.year}
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {interests.length > 0 && (
              <section>
                <SectionTitle icon={Heart} accent={accent}>
                  Interests
                </SectionTitle>
                <div className="flex flex-wrap gap-1.5">
                  {interests.map((item, idx) => (
                    <span
                      key={idx}
                      className="text-[10.5px] px-2 py-0.5 rounded bg-gray-100 text-gray-700"
                    >
                      {item}
                    </span>
                  ))}
                </div>
              </section>
            )}

            {!isEmpty(contact.portfolio) && (
              <section className="pt-2 flex justify-start">
                <PortfolioQrCode url={contact.portfolio} size={68} />
              </section>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default WeddingTemplate;
