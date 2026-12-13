import React from 'react'
import {
  Mail, Phone, MapPin, Globe, Link, Link2,
  ExternalLink, Briefcase, GraduationCap,
  Code2, FolderGit2, Award, Heart, Calendar, Languages, User
} from 'lucide-react'

const isEmpty = (val) => !val || (typeof val === 'string' && val.trim() === '')

const SectionHeader = ({ icon: Icon, children, accent }) => (
  <div className="flex items-center gap-3 mb-4 border-b pb-2" style={{ borderColor: '#EFE6DD' }}>
    <div 
      className="w-7 h-7 rounded-full flex items-center justify-center text-white shrink-0 shadow-sm"
      style={{ backgroundColor: accent }}
    >
      <Icon size={14} />
    </div>
    <h3 className="text-sm font-bold uppercase tracking-wider text-gray-800">
      {children}
    </h3>
  </div>
)

const CoffeeTemplate = ({ data, template, fontFamily, accentColor, bg_image, shape_image, layoutStyle, isThumbnail }) => {
  const {
    profile = {}, contact = {}, work = [], education = [],
    skills = [], projects = [], certifications = [],
    languages = [], interests = [],
  } = data || {}

  // Strict Milk Coffee Palette Configuration
  const sidebarBg   = '#3D2314' // Espresso (Dark Rich Coffee)
  const accent = accentColor || '#84624A' // Milk Coffee (Warm Mid-Tone Accent)
  const tagBg       = '#AE8E75' // Latte Art (Light velvety tone for badges)
  const cardBg      = '#EFE6DD' // Cream Foam (Soft background cards)
  const mainCanvas  = '#F9F6F0' // Sweet Milk (Clean crisp paper area)

  const contactItems = [
    { icon: Mail,   value: contact.email    },
    { icon: Phone,  value: contact.phone    },
    { icon: MapPin, value: contact.location },
    { icon: Globe,  value: contact.website  },
    { icon: Link,   value: contact.linkedin },
    { icon: Link2,  value: contact.github   },
  ].filter(i => !isEmpty(i.value))

  return (
    <div
      className="w-full h-full flex shadow-lg overflow-hidden rounded-xl"
      style={{
        backgroundColor: mainCanvas,
        fontFamily: fontFamily || undefined,
        minHeight: isThumbnail ? 'auto' : undefined,
        height: isThumbnail ? '100%' : undefined,
      }}
    >
      
      {/* ================= SIDEBAR (Espresso Dark Mode) ================= */}
      <div className="w-1/3 text-[#F9F6F0] p-8 flex flex-col justify-between" style={{ backgroundColor: sidebarBg }}>
        <div className="space-y-8">
          
          {/* Profile Identity */}
          <div className="flex flex-col items-center text-center pb-6 border-b border-[#84624A]/30">
            {profile.profilePreviewUrl ? (
              <img 
                src={profile.profilePreviewUrl} 
                alt="profile"
                className="w-24 h-24 rounded-full object-cover border-4 mb-4 shadow-md" 
                style={{ borderColor: tagBg }}
              />
            ) : (
              <div 
                className="w-20 h-20 rounded-full flex items-center justify-center mb-4 shadow-inner"
                style={{ backgroundColor: '#84624A' }}
              >
                <User size={36} className="text-[#F9F6F0]" />
              </div>
            )}
            <h1 className="text-xl font-black tracking-tight text-white uppercase">
              {profile.fullName || 'Your Name'}
            </h1>
            {!isEmpty(profile.designation) && (
              <p className="text-xs font-semibold uppercase tracking-wider mt-1 text-[#AE8E75]">
                {profile.designation}
              </p>
            )}
          </div>

          {/* Contact Details */}
          {contactItems.length > 0 && (
            <div className="space-y-3">
              <h4 className="text-[11px] font-bold uppercase tracking-widest text-[#AE8E75]">Contact Info</h4>
              <div className="space-y-2.5">
                {contactItems.map(({ icon: Icon, value }, i) => (
                  <div key={i} className="flex items-center gap-3 text-xs text-[#F9F6F0]/90 break-all">
                    <Icon size={14} className="shrink-0 text-[#AE8E75]" />
                    <span>{value}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Technical Skills (Latte Tag Badges) */}
          {skills.length > 0 && (
            <div className="space-y-3">
              <h4 className="text-[11px] font-bold uppercase tracking-widest text-[#AE8E75]">Skills & Expertise</h4>
              <div className="flex flex-wrap gap-1.5">
                {skills.map((s, i) => (
                  <span 
                    key={i} 
                    className="text-[11px] px-2.5 py-1 rounded text-[#3D2314] font-semibold shadow-sm"
                    style={{ backgroundColor: tagBg }}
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
              <h4 className="text-[11px] font-bold uppercase tracking-widest text-[#AE8E75]">Languages</h4>
              <div className="space-y-2">
                {languages.map((l, i) => (
                  <div key={i} className="text-xs flex justify-between items-center">
                    <span className="text-[#F9F6F0]">{l.name}</span>
                    <span className="text-[10px] px-1.5 py-0.5 rounded font-bold text-[#3D2314]" style={{ backgroundColor: cardBg }}>
                      {l.progress ? `${l.progress}%` : 'Fluent'}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>

        {/* Interests */}
        {interests.length > 0 && (
          <div className="pt-6 mt-6 border-t border-[#84624A]/20 flex flex-wrap gap-1">
            {interests.map((name, i) => (
              <span key={i} className="text-[10px] text-[#AE8E75] lowercase italic">
                #{name}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* ================= MAIN CONTENT (Cream & Clean Canvas) ================= */}
      <div className="w-2/3 p-10 space-y-8 overflow-y-auto bg-white">
        
        {/* About Summary */}
        {!isEmpty(profile.summary) && (
          <div>
            <SectionHeader icon={User} accent={accent}>Professional Summary</SectionHeader>
            <p className="text-xs text-gray-600 leading-relaxed pl-2 border-l-2" style={{ borderColor: accent }}>
              {profile.summary}
            </p>
          </div>
        )}

        {/* Work Experience */}
        {work.length > 0 && (
          <div>
            <SectionHeader icon={Briefcase} accent={accent}>Work Experience</SectionHeader>
            <div className="space-y-5 pl-2">
              {work.map((job, i) => (
                <div key={i} className="relative">
                  <div className="flex flex-col sm:flex-row sm:justify-between sm:items-baseline gap-1">
                    <h4 className="text-sm font-extrabold text-[#3D2314]">{job.role}</h4>
                    {(job.startDate || job.endDate) && (
                      <span className="text-[11px] font-medium text-gray-400 shrink-0 flex items-center gap-1">
                        <Calendar size={12} style={{ color: accent }} /> {job.startDate} – {job.endDate || 'Present'}
                      </span>
                    )}
                  </div>
                  {!isEmpty(job.company) && (
                    <p className="text-xs font-semibold mb-1.5" style={{ color: accent }}>{job.company}</p>
                  )}
                  {!isEmpty(job.description) && (
                    <p className="text-xs text-gray-600 leading-relaxed whitespace-pre-line">{job.description}</p>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Projects (Contrasted Grid Card Panels) */}
        {projects.length > 0 && (
          <div>
            <SectionHeader icon={FolderGit2} accent={accent}>Key Projects</SectionHeader>
            <div className="grid grid-cols-1 gap-4 pl-2">
              {projects.map((p, i) => (
                <div key={i} className="p-3.5 rounded-lg border transition-colors" style={{ backgroundColor: cardBg, borderColor: `${accent}22` }}>
                  <div className="flex items-center justify-between flex-wrap gap-2 mb-1">
                    <h4 className="text-xs font-bold text-[#3D2314] uppercase tracking-wide">{p.title}</h4>
                    <div className="flex items-center gap-3">
                      {!isEmpty(p.github) && (
                        <a href={p.github} target="_blank" rel="noreferrer"
                          className="text-[11px] font-semibold flex items-center gap-1 hover:underline" style={{ color: sidebarBg }}>
                          <Link size={12} /> Source
                        </a>
                      )}
                      {!isEmpty(p.liveDemo) && (
                        <a href={p.liveDemo} target="_blank" rel="noreferrer"
                          className="text-[11px] font-semibold flex items-center gap-1 hover:underline" style={{ color: sidebarBg }}>
                          <ExternalLink size={12} /> Live
                        </a>
                      )}
                    </div>
                  </div>
                  {!isEmpty(p.description) && (
                    <p className="text-xs text-gray-700 leading-relaxed">{p.description}</p>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Education */}
        {education.length > 0 && (
          <div>
            <SectionHeader icon={GraduationCap} accent={accent}>Education</SectionHeader>
            <div className="space-y-4 pl-2">
              {education.map((ed, i) => (
                <div key={i} className="flex justify-between items-start gap-4">
                  <div>
                    {!isEmpty(ed.degree) && <h4 className="text-xs font-bold text-gray-900 uppercase">{ed.degree}</h4>}
                    {!isEmpty(ed.school) && <p className="text-xs font-medium" style={{ color: accent }}>{ed.school}</p>}
                    {!isEmpty(ed.description) && <p className="text-xs text-gray-500 mt-0.5">{ed.description}</p>}
                  </div>
                  {(ed.startDate || ed.endDate) && (
                    <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider shrink-0 px-2 py-0.5 rounded" style={{ backgroundColor: cardBg }}>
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
            <SectionHeader icon={Award} accent={accent}>Certifications</SectionHeader>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pl-2">
              {certifications.map((c, i) => (
                <div key={i} className="flex items-center justify-between text-xs p-2 rounded border border-gray-100" style={{ backgroundColor: `${cardBg}40` }}>
                  <span className="font-semibold text-gray-700 truncate mr-2">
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

export default CoffeeTemplate