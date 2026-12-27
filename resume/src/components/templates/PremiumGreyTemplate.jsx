import React from 'react'
import {
  Mail, Phone, MapPin, Globe, Link, Link2,
  ExternalLink, Briefcase, GraduationCap,
  Code2, FolderGit2, Award, Heart, Calendar, Languages, FolderKanban, User
} from 'lucide-react'
import PortfolioQrCode from './PortfolioQrCode.jsx'

const isEmpty = (val) => !val || (typeof val === 'string' && val.trim() === '')

const SectionHeader = ({ icon: Icon, children }) => (
  <div className="flex items-center gap-2 mb-4">
    <div className="bg-[#2D3748] text-white px-3 py-1 rounded-full flex items-center gap-1.5 shadow-sm">
      <Icon size={12} />
      <span className="text-[10px] font-bold uppercase tracking-widest">{children}</span>
    </div>
    <div className="h-[1px] bg-gray-200 flex-grow" />
  </div>
)

const PremiumGreyTemplate = ({ data, fontFamily, accentColor, bg_image, shape_image, layoutStyle, isThumbnail }) => {
  const {
    profile = {}, contact = {}, work = [], education = [],
    skills = [], projects = [], certifications = [],
    languages = [], interests = [],
  } = data || {}

  // Exact Matte Charcoal & White Palette matching your image layout
  const sidebarBg = '#2D3748' // Dark Slate/Charcoal

  const contactItems = [
    { icon: Mail,   value: contact.email    },
    { icon: Phone,  value: contact.phone    },
    { icon: MapPin, value: contact.location },
    { icon: Globe,  value: contact.website  },
    { icon: Link,   value: contact.linkedin },
    { icon: Link2,  value: contact.github   },
    { icon: FolderKanban, value: contact.portfolio },
  ].filter(i => !isEmpty(i.value))

  return (
    <div
      className="w-full h-full bg-white font-sans flex shadow-xl border border-gray-100 rounded-xl overflow-hidden"
      style={{
        fontFamily: fontFamily || undefined,
        minHeight: isThumbnail ? 'auto' : undefined,
        height: isThumbnail ? '100%' : undefined,
      }}
    >
      
      {/* ================= LEFT SIDEBAR (Dark Charcoal Panel) ================= */}
      <div className="w-1/3 text-gray-100 p-8 flex flex-col justify-between" style={{ backgroundColor: sidebarBg }}>
        <div className="space-y-8">
          
          {/* Avatar & Header Name */}
          <div className="flex flex-col items-center text-center pb-6 border-b border-gray-600/40">
            {profile.profilePreviewUrl ? (
              <img 
                src={profile.profilePreviewUrl} 
                alt="profile"
                className="w-24 h-24 rounded-full object-cover border-4 border-gray-500/30 mb-4 shadow-md" 
              />
            ) : (
              <div className="w-20 h-20 rounded-full flex items-center justify-center mb-4 bg-gray-600/40 shadow-inner">
                <User size={36} className="text-gray-300" />
              </div>
            )}
            <h1 className="text-xl font-black tracking-tight text-white uppercase break-words w-full">
              {profile.fullName || 'Your Name'}
            </h1>
            {!isEmpty(profile.designation) && (
              <p className="text-xs font-medium uppercase tracking-wider mt-1.5 text-gray-400 bg-gray-800/40 px-3 py-0.5 rounded-full">
                {profile.designation}
              </p>
            )}
          </div>

          {/* Contact List */}
          {contactItems.length > 0 && (
            <div className="space-y-3">
              <h4 className="text-[10px] font-bold uppercase tracking-widest text-gray-400">Contact Details</h4>
              <div className="space-y-2.5">
                {contactItems.map(({ icon: Icon, value }, i) => (
                  <div key={i} className="flex items-center gap-3 text-xs text-gray-300 break-all">
                    <div className="w-5 h-5 rounded bg-gray-700 flex items-center justify-center shrink-0">
                      <Icon size={12} className="text-gray-400" />
                    </div>
                    <span>{value}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Skills Grid (Square Pill Tags) */}
          {skills.length > 0 && (
            <div className="space-y-3">
              <h4 className="text-[10px] font-bold uppercase tracking-widest text-gray-400">Skills & Expertise</h4>
              <div className="flex flex-wrap gap-1.5">
                {skills.map((s, i) => (
                  <span 
                    key={i} 
                    className="text-[11px] px-2.5 py-1 rounded bg-gray-700/50 text-gray-200 border border-gray-600/30 font-medium"
                  >
                    {s.name}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Languages */}
          {languages.length > 0 && (
            <div className="space-y-3">
              <h4 className="text-[10px] font-bold uppercase tracking-widest text-gray-400">Languages</h4>
              <div className="space-y-2">
                {languages.map((l, i) => (
                  <div key={i} className="text-xs flex justify-between items-center bg-gray-700/30 px-2 py-1.5 rounded">
                    <span className="text-gray-300">{l.name}</span>
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-gray-800 text-gray-400 font-bold">
                      {l.progress ? `${l.progress}%` : 'Fluent'}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>

        {/* Interests Section */}
        {interests.length > 0 && (
          <div className="pt-6 mt-6 border-t border-gray-600/30 flex flex-wrap gap-1.5">
            {interests.map((name, i) => (
              <span key={i} className="text-[10px] text-gray-400 font-medium tracking-wide">
                • {name}
              </span>
            ))}
          </div>
        )}

        {/* Portfolio QR Code */}
        {!isEmpty(contact.portfolio) && (
          <div className="pt-4 flex justify-center">
            <PortfolioQrCode url={contact.portfolio} size={68} darkBg />
          </div>
        )}
      </div>

      {/* ================= RIGHT MAIN CONTENT (Structured Clean Canvas) ================= */}
      <div className="w-2/3 p-10 space-y-8 overflow-y-auto">
        
        {/* Profile Summary */}
        {!isEmpty(profile.summary) && (
          <div>
            <SectionHeader icon={User}>About Me</SectionHeader>
            <p className="text-xs text-gray-600 leading-relaxed pl-1">
              {profile.summary}
            </p>
          </div>
        )}

        {/* Work Experience */}
        {work.length > 0 && (
          <div>
            <SectionHeader icon={Briefcase}>Experience</SectionHeader>
            <div className="space-y-5 pl-1">
              {work.map((job, i) => (
                <div key={i} className="relative border-l border-gray-200 pl-4 ml-1">
                  <div className="absolute w-2.5 h-2.5 bg-gray-400 rounded-full -left-[5.5px] top-1.5 border border-white" />
                  <div className="flex flex-col sm:flex-row sm:justify-between sm:items-baseline gap-1">
                    <h4 className="text-sm font-bold text-gray-900">{job.role}</h4>
                    {(job.startDate || job.endDate) && (
                      <span className="text-[11px] font-medium text-gray-400 shrink-0 flex items-center gap-1 bg-gray-50 px-2 py-0.5 rounded">
                        <Calendar size={11} /> {job.startDate} – {job.endDate || 'Present'}
                      </span>
                    )}
                  </div>
                  {!isEmpty(job.company) && (
                    <p className="text-xs font-semibold text-gray-500 mb-1.5">{job.company}</p>
                  )}
                  {!isEmpty(job.description) && (
                    <p className="text-xs text-gray-600 leading-relaxed whitespace-pre-line">{job.description}</p>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Projects (Framed Grid Box) */}
        {projects.length > 0 && (
          <div>
            <SectionHeader icon={FolderGit2}>Projects</SectionHeader>
            <div className="grid grid-cols-1 gap-3 pl-1">
              {projects.map((p, i) => (
                <div key={i} className="p-3.5 rounded-lg border border-gray-200 bg-gray-50/30 hover:bg-gray-50 transition-colors">
                  <div className="flex items-center justify-between flex-wrap gap-2 mb-1">
                    <h4 className="text-xs font-bold text-gray-800 uppercase tracking-wide">{p.title}</h4>
                    <div className="flex items-center gap-3">
                      {!isEmpty(p.github) && (
                        <a href={p.github} target="_blank" rel="noreferrer"
                          className="text-[11px] font-semibold flex items-center gap-1 text-gray-500 hover:text-gray-900 hover:underline">
                          <Link size={11} /> Source
                        </a>
                      )}
                      {!isEmpty(p.liveDemo) && (
                        <a href={p.liveDemo} target="_blank" rel="noreferrer"
                          className="text-[11px] font-semibold flex items-center gap-1 text-gray-500 hover:text-gray-900 hover:underline">
                          <ExternalLink size={11} /> Live Demo
                        </a>
                      )}
                    </div>
                  </div>
                  {!isEmpty(p.description) && (
                    <p className="text-xs text-gray-600 leading-relaxed">{p.description}</p>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Education */}
        {education.length > 0 && (
          <div>
            <SectionHeader icon={GraduationCap}>Education</SectionHeader>
            <div className="space-y-4 pl-1">
              {education.map((ed, i) => (
                <div key={i} className="flex justify-between items-start gap-4">
                  <div>
                    {!isEmpty(ed.degree) && <h4 className="text-xs font-bold text-gray-900 uppercase">{ed.degree}</h4>}
                    {!isEmpty(ed.school) && <p className="text-xs font-medium text-gray-500">{ed.school}</p>}
                    {!isEmpty(ed.description) && <p className="text-xs text-gray-400 mt-0.5">{ed.description}</p>}
                  </div>
                  {(ed.startDate || ed.endDate) && (
                    <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider shrink-0 bg-gray-100 px-2 py-0.5 rounded">
                      {ed.startDate} – {ed.endDate || 'Present'}
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Certifications Block */}
        {certifications.length > 0 && (
          <div>
            <SectionHeader icon={Award}>Certifications & Awards</SectionHeader>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pl-1">
              {certifications.map((c, i) => (
                <div key={i} className="flex items-center justify-between text-xs p-2 rounded border border-gray-100 bg-gray-50/50">
                  <span className="font-medium text-gray-700 truncate mr-2">
                    {c.title}{c.issuer ? ` (${c.issuer})` : ''}
                  </span>
                  {!isEmpty(c.year) && <span className="text-[10px] font-bold text-gray-400 shrink-0">{c.year}</span>}
                </div>
              ))}
            </div>
          </div>
        )}

      </div>
    </div>
  )
}

export default PremiumGreyTemplate