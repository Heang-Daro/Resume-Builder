import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { RESUME_TEMPLATES } from '../components/templates';
import { ResumeDataComponent } from '../helper/resumeComponentData';

const SAMPLE_RESUME = {
  profileInfo: {
    profilePreviewUrl: '/resume-builder-logo.jpg',
    fullName: 'Resume Builder',
    designation: 'Official In Love Career Template',
    summary:
      'Designed by Resume Builder for ChatInLove. Clean, modern layout crafted to highlight your career journey, core skills, and achievements.',
  },
  contactInfor: {
    email: 'career@inlove.app',
    phone: '+855 12 000 000',
    location: 'Phnom Penh, Cambodia',
    linkedin: 'linkedin.com/company/inlove-app',
    github: 'github.com/inlove-app',
    website: 'inlove.app',
  },
  workExsperiences: [
    {
      company: 'ChatInLove Platform',
      role: 'Product & Engineering Lead',
      startDate: '2023',
      endDate: 'Present',
      description:
        'Built real-time messaging, AI Resume Coach, and cloud media pipelines serving the In Love community.',
    },
    {
      company: 'In Love Studio',
      role: 'Software Engineer',
      startDate: '2020',
      endDate: '2023',
      description:
        'Designed scalable web & mobile experiences with clean typography, responsive templates, and instant PDF export.',
    },
  ],
  education: [
    {
      startDate: '2016',
      endDate: '2020',
      desctiption: 'B.Sc. in Computer Science — Royal University of Phnom Penh',
    },
  ],
  skills: [
    { name: 'React & Tailwind', progress: 92 },
    { name: 'Node.js / Express', progress: 90 },
    { name: 'Java Spring Boot', progress: 88 },
    { name: 'PostgreSQL & MongoDB', progress: 85 },
  ],
  projects: [
    {
      title: 'ChatInLove Resume Bot',
      description: 'AI-powered CV extraction and instant PDF resume generator integrated with messaging.',
    },
  ],
  certifications: [
    { title: 'AWS Certified Developer', issuer: 'Amazon Web Services', year: '2024' },
  ],
  languages: [
    { name: 'Khmer', progress: 100 },
    { name: 'English', progress: 90 },
  ],
  interests: ['Open Source', 'UI/UX Design', 'Tech Mentoring'],
};

const toRawResumeShape = (input) => {
  if (!input || typeof input !== 'object') {
    return SAMPLE_RESUME;
  }
  if (input.profileInfo || input.contactInfor) {
    return input;
  }
  return {
    profileInfo: {
      profilePreviewUrl: input.profilePreviewUrl || '',
      fullName: input.fullName || '',
      designation: input.designation || '',
      summary: input.summary || '',
    },
    contactInfor: {
      email: input.email || '',
      phone: input.phone || '',
      location: input.location || '',
      linkedin: input.linkedin || '',
      github: input.github || '',
      website: input.website || '',
      portfolio: input.portfolio || '',
    },
    workExsperiences: Array.isArray(input.workExsperiences) ? input.workExsperiences : [],
    education: Array.isArray(input.education) ? input.education : [],
    skills: Array.isArray(input.skills) ? input.skills : [],
    projects: Array.isArray(input.projects) ? input.projects : [],
    certifications: Array.isArray(input.certifications) ? input.certifications : [],
    languages: Array.isArray(input.languages) ? input.languages : [],
    interests: Array.isArray(input.interests) ? input.interests : [],
  };
};

export default function BotRenderPage() {
  const [searchParams] = useSearchParams();
  const templateParam = (searchParams.get('template') || 'classic').trim().toLowerCase();
  const [rawResume, setRawResume] = useState(() =>
    typeof window !== 'undefined' && window.__BOT_RESUME_DATA__
      ? window.__BOT_RESUME_DATA__
      : SAMPLE_RESUME,
  );

  useEffect(() => {
    window.__setBotResumeData = (payload) => {
      setRawResume(payload || SAMPLE_RESUME);
    };
    return () => {
      delete window.__setBotResumeData;
    };
  }, []);

  const selectedTemplate = useMemo(() => {
    return (
      RESUME_TEMPLATES.find(
        (t) =>
          (typeof t.id === 'string' && t.id.toLowerCase() === templateParam) ||
          (typeof t.folder === 'string' && t.folder.toLowerCase() === templateParam) ||
          (typeof t.theme === 'string' && t.theme.toLowerCase() === templateParam),
      ) || RESUME_TEMPLATES[0]
    );
  }, [templateParam]);

  const normalizedData = useMemo(
    () => ResumeDataComponent(toRawResumeShape(rawResume)),
    [rawResume],
  );

  if (!selectedTemplate) {
    return <div data-bot-render-ready="true">No template found</div>;
  }

  const TemplateComponent = selectedTemplate.component;

  return (
    <div
      id="bot-resume-canvas"
      data-bot-render-ready="true"
      style={{
        width: '794px',
        minHeight: '1123px',
        margin: '0 auto',
        display: 'flex',
        flexDirection: 'column',
        backgroundColor: '#ffffff',
        fontFamily: "'Noto Sans Khmer', 'Inter', sans-serif",
      }}
    >
      <style>{`
        #bot-resume-canvas > div {
          flex: 1 1 auto;
          min-height: 1123px !important;
        }
        @page {
          size: A4;
          margin: 0;
        }
      `}</style>
      <TemplateComponent
        data={normalizedData}
        template={{ theme: selectedTemplate.id, colorPalette: selectedTemplate.config?.colors ? [selectedTemplate.config.colors.primary] : undefined }}
        fontFamily="'Noto Sans Khmer', 'Inter', sans-serif"
      />
    </div>
  );
}
