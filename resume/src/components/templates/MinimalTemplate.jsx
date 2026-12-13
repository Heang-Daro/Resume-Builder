import {
  Mail, Phone, MapPin, Globe, Link, Link2,
  ExternalLink, Briefcase, GraduationCap,
  Code2, FolderGit2, Award, Heart, Calendar, Languages, User
} from 'lucide-react'

const isEmpty = (val) => !val || (typeof val === 'string' && val.trim() === '')

const Divider = ({ accent }) => (
  <div className="w-8 h-0.5 mb-3 rounded-full" style={{ background: accent }} />
)

const SectionTitle = ({ icon: Icon, children, accent }) => (
  <div className="mb-3">
    <div className="flex items-center gap-2">
      <Icon size={14} style={{ color: accent }} />
      <h3 className="text-xs font-bold uppercase tracking-widest" style={{ color: accent }}>
        {children}
      </h3>
    </div>
    <Divider accent={accent} />
  </div>
)

const ProgressBar = ({ value = 0, accent }) => (
  <div className="w-full h-1 rounded-full bg-gray-100 overflow-hidden mt-1">
    <div className="h-full rounded-full" style={{ width: Math.min(100, value || 0) + '%', background: accent }} />
  </div>
)

const MinimalTemplate = ({
  data,
  customConfig = {},
  pageConfig = {},
  fontFamily,
  accentColor,
  bg_image,
  shape_image,
  layoutStyle,
}) => {
  const {
    width        = 794,
    height       = 1123,
    marginTop    = 40,
    marginBottom = 40,
    marginLeft   = 48,
    marginRight  = 48,
  } = pageConfig;
  const {
    profile = {}, contact = {}, work = [], education = [],
    skills = [], projects = [], certifications = [],
    languages = [], interests = [],
  } = data || {}

  const accent = accentColor || customConfig?.colorPalette?.[0] || '#2563eb'
  const accentBorder = accent + '22'

  const contactItems = [
    { icon: Mail,   value: contact.email    },
    { icon: Phone,  value: contact.phone    },
    { icon: MapPin, value: contact.location },
    { icon: Globe,  value: contact.website  },
    { icon: Link,   value: contact.linkedin },
    { icon: Link2,  value: contact.github   },
  ].filter(i => !isEmpty(i.value))

  return (
    <div className="bg-white text-gray-800 p-10 font-sans" style={{ fontFamily: fontFamily || undefined }}>

      {/* Header — clean, left-aligned */}
      <div className="mb-8 pb-6 border-b-2" style={{ borderColor: accent }}>
        <div className="flex items-center gap-5">
            {profile.profilePreviewUrl ? (
            <img src={profile.profilePreviewUrl} alt="profile"
              className={`w-16 h-16 ${shape_image || 'rounded-full'} object-cover shrink-0`} />
          ) : (
            <div className="w-14 h-14 rounded-full flex items-center justify-center shrink-0"
              style={{ background: accent + '20' }}>
              <User size={24} style={{ color: accent }} />
            </div>
          )}
          <div>
            <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">
              {profile.fullName || 'Your Name'}
            </h1>
            {!isEmpty(profile.designation) && (
              <p className="text-sm font-medium mt-0.5" style={{ color: accent }}>
                {profile.designation}
              </p>
            )}
          </div>
        </div>

        {contactItems.length > 0 && (
          <div className="flex flex-wrap gap-x-5 gap-y-1 mt-4">
            {contactItems.map(({ icon: Icon, value }, i) => (
              <span key={i} className="flex items-center gap-1.5 text-[12px] text-gray-500">
                <Icon size={12} style={{ color: accent }} /> {value}
              </span>
            ))}
          </div>
        )}
      </div>

      <div className="grid grid-cols-3 gap-8">

        {/* Left col */}
        <div className="col-span-1 space-y-6">
          {!isEmpty(profile.summary) && (
            <div>
              <SectionTitle icon={User} accent={accent}>About</SectionTitle>
              <p className="text-[12px] text-gray-600 leading-relaxed">{profile.summary}</p>
            </div>
          )}

          {skills.length > 0 && (
            <div>
              <SectionTitle icon={Code2} accent={accent}>Skills</SectionTitle>
              <div className="space-y-2">
                {skills.map((s, i) => (
                  <div key={i}>
                    <span className="text-[12px] text-gray-700">{s.name}</span>
                    <ProgressBar value={s.progress} accent={accent}/>
                  </div>
                ))}
              </div>
            </div>
          )}

          {languages.length > 0 && (
            <div>
              <SectionTitle icon={Languages} accent={accent}>Languages</SectionTitle>
              <div className="space-y-2">
                {languages.map((l, i) => (
                  <div key={i}>
                    <span className="text-[12px] text-gray-700">{l.name}</span>
                    <ProgressBar value={l.progress} accent={accent} />
                  </div>
                ))}
              </div>
            </div>
          )}

          {interests.length > 0 && (
            <div>
              <SectionTitle icon={Heart} accent={accent}>Interests</SectionTitle>
              <div className="flex flex-wrap gap-1.5">
                {interests.map((name, i) => (
                  <span key={i} className="text-[11px] px-2 py-0.5 rounded border"
                    style={{ color: accent, borderColor: accentBorder }}>
                    {name}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right col */}
        <div className="col-span-2 space-y-6">
          {work.length > 0 && (
            <div>
              <SectionTitle icon={Briefcase} accent={accent}>Experience</SectionTitle>
              <div className="space-y-4">
                {work.map((job, i) => (
                  <div key={i}>
                    <div className="flex justify-between items-baseline">
                      <h4 className="text-sm font-bold text-gray-900">{job.role}</h4>
                      {(job.startDate || job.endDate) && (
                        <span className="text-[11px] text-gray-400 flex items-center gap-1">
                          <Calendar size={10} /> {job.startDate} – {job.endDate || 'Present'}
                        </span>
                      )}
                    </div>
                    {!isEmpty(job.company) && (
                      <p className="text-[12px] font-medium mb-1" style={{ color: accent }}>{job.company}</p>
                    )}
                    {!isEmpty(job.description) && (
                      <p className="text-[12px] text-gray-600 leading-relaxed">{job.description}</p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {education.length > 0 && (
            <div>
              <SectionTitle icon={GraduationCap} accent={accent}>Education</SectionTitle>
              <div className="space-y-3">
                {education.map((ed, i) => (
                  <div key={i}>
                    {!isEmpty(ed.degree) && <h4 className="text-sm font-bold text-gray-900">{ed.degree}</h4>}
                    {!isEmpty(ed.school) && <p className="text-[12px]" style={{ color: accent }}>{ed.school}</p>}
                    {!isEmpty(ed.description) && <p className="text-[12px] text-gray-600">{ed.description}</p>}
                    {(ed.startDate || ed.endDate) && (
                      <span className="text-[11px] text-gray-400">{ed.startDate} – {ed.endDate || 'Present'}</span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {projects.length > 0 && (
            <div>
              <SectionTitle icon={FolderGit2} accent={accent}>Projects</SectionTitle>
              <div className="space-y-3">
                {projects.map((p, i) => (
                  <div key={i}>
                    <div className="flex items-center gap-2">
                      <h4 className="text-sm font-bold text-gray-900">{p.title}</h4>
                      {!isEmpty(p.github) && (
                        <a href={p.github} target="_blank" rel="noreferrer"
                          className="text-[11px] flex items-center gap-1 hover:underline" style={{ color: accent }}>
                          <Link size={11} /> GitHub
                        </a>
                      )}
                      {!isEmpty(p.liveDemo) && (
                        <a href={p.liveDemo} target="_blank" rel="noreferrer"
                          className="text-[11px] flex items-center gap-1 hover:underline" style={{ color: accent }}>
                          <ExternalLink size={11} /> Live
                        </a>
                      )}
                    </div>
                    {!isEmpty(p.description) && (
                      <p className="text-[12px] text-gray-600 leading-relaxed">{p.description}</p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {certifications.length > 0 && (
            <div>
              <SectionTitle icon={Award} accent={accent}>Certifications</SectionTitle>
              {certifications.map((c, i) => (
                <div key={i} className="flex justify-between text-[12px]">
                  <span className="font-medium text-gray-800">
                    {c.title}{c.issuer ? ' — ' + c.issuer : ''}
                  </span>
                  {!isEmpty(c.year) && <span className="text-gray-400">{c.year}</span>}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default MinimalTemplate