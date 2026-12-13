import { Zap, Layout, Download, Shield, Palette, CheckCircle } from 'lucide-react'

const FEATURES = [
  {
    icon: <Zap size={22} />,
    title: 'Lightning Fast',
    desc: 'Build a complete resume in under 5 minutes with our guided editor.',
    gradient: 'var(--gradient-primary)',
  },
  {
    icon: <Layout size={22} />,
    title: 'Pro Templates',
    desc: 'Choose from dozens of recruiter-approved, modern templates.',
    gradient: 'linear-gradient(135deg,#3b82f6,#06b6d4)',
  },
  {
    icon: <Download size={22} />,
    title: 'Export Anywhere',
    desc: 'Download as PDF, share a live link, or copy to clipboard instantly.',
    gradient: 'var(--gradient-success)',
  },
  {
    icon: <Shield size={22} />,
    title: 'ATS Optimized',
    desc: 'Every template passes Applicant Tracking Systems with flying colors.',
    gradient: 'linear-gradient(135deg,#f59e0b,#ef4444)',
  },
  {
    icon: <Palette size={22} />,
    title: 'Fully Customizable',
    desc: 'Change colors, fonts, layouts and sections to match your style.',
    gradient: 'linear-gradient(135deg,#8b5cf6,#ec4899)',
  },
  {
    icon: <CheckCircle size={22} />,
    title: 'Real-time Preview',
    desc: 'See every change reflected live as you type — no surprises.',
    gradient: 'linear-gradient(135deg,#10b981,#3b82f6)',
  },
]

export default function FeaturesSection() {
  return (
    <section className="py-20 px-6 bg-white" id="features">
      <div className="max-w-6xl mx-auto">

        {/* Header */}
        <div className="text-center mb-14">
          <span className="text-xs font-bold uppercase tracking-widest text-purple-500 mb-3 block">
            Why choose us
          </span>
          <h2 className="text-4xl font-extrabold text-gray-900 mb-3">
            Everything you need to get hired
          </h2>
          <p className="text-gray-500 max-w-xl mx-auto">
            Powerful features designed to make your resume stand out from the crowd.
          </p>
        </div>

        {/* Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {FEATURES.map((f, i) => (
            <div
              key={i}
              className="group relative p-6 rounded-2xl border border-gray-100 bg-gray-50 hover:bg-white hover:shadow-lg hover:-translate-y-1 transition-all duration-300"
            >
              {/* Icon */}
              <div
                className="w-11 h-11 rounded-xl flex items-center justify-center text-white mb-4 shadow-sm"
                style={{ background: f.gradient }}
              >
                {f.icon}
              </div>
              <h3 className="text-base font-bold text-gray-900 mb-1">{f.title}</h3>
              <p className="text-sm text-gray-500 leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}