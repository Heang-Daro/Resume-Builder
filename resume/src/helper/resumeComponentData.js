// Normalizes raw MongoDB resume document into a clean shape
// that every template receives as `data`.
// All keys are guaranteed to exist — templates never need to null-check.

const isEmpty = (val) => !val || (typeof val === 'string' && val.trim() === '')

const filterList = (arr, hasContentFn) =>
  (arr || []).filter(hasContentFn)

const hasAnyString = (obj) =>
  obj && Object.values(obj).some(v => typeof v === 'string' && v.trim() !== '')

export function ResumeDataComponent(resume) {
  if (!resume) return emptyData()

  return {
    profile: {
      profilePreviewUrl: resume.profileInfo?.profilePreviewUrl || '',
      fullName:          resume.profileInfo?.fullName          || '',
      designation:       resume.profileInfo?.designation       || '',
      summary:           resume.profileInfo?.summary           || '',
    },

    contact: {
      email:     resume.contactInfor?.email     || '',
      phone:     resume.contactInfor?.phone     || '',
      location:  resume.contactInfor?.location  || '',
      linkedin:  resume.contactInfor?.linkedin  || '',
      github:    resume.contactInfor?.github    || '',
      website:   resume.contactInfor?.website   || '',
      portfolio: resume.contactInfor?.portfolio || '',
    },

    // ── Arrays: filter out empty placeholder rows ─────────────────────────
    work: filterList(resume.workExsperiences, (w) =>
      !isEmpty(w.company) || !isEmpty(w.role) || !isEmpty(w.description)
    ).map(w => ({
      company:   w.company   || '',
      role:      w.role      || '',
      startDate: w.startDate || '',
      endDate:   w.endDate   || '',
      // Handle both spellings from the backend (desctiption vs description)
      description: w.description || w.desctiption || '',
    })),

    education: filterList(resume.education, (e) =>
      !isEmpty(e.startDate) || !isEmpty(e.endDate) || !isEmpty(e.desctiption) || !isEmpty(e.description)
    ).map(e => ({
      school:      e.school      || '',
      degree:      e.degree      || '',
      startDate:   e.startDate   || '',
      endDate:     e.endDate     || '',
      description: e.description || e.desctiption || '',
    })),

    skills: filterList(resume.skills, s => !isEmpty(s.name))
      .map(s => ({ name: s.name || '', progress: s.progress || 0 })),

    projects: filterList(resume.projects, p => !isEmpty(p.title))
      .map(p => ({
        title:       p.title       || '',
        description: p.description || '',
        github:      p.github      || '',
        liveDemo:    p.liveDemo    || '',
      })),

    certifications: filterList(resume.certifications, hasAnyString)
      .map(c => ({
        title:  c.title  || '',
        issuer: c.issuer || '',
        year:   c.year   || '',
      })),

    languages: filterList(resume.languages, l => !isEmpty(l.name))
      .map(l => ({ name: l.name || '', progress: l.progress || 0 })),

    interests: (resume.interests || []).filter(v => !isEmpty(v)),
  }
}

function emptyData() {
  return {
    profile: { profilePreviewUrl:'', fullName:'', designation:'', summary:'' },
    contact: { email:'', phone:'', location:'', linkedin:'', github:'', website:'', portfolio:'' },
    work: [], education: [], skills: [], projects: [],
    certifications: [], languages: [], interests: [],
  }
}