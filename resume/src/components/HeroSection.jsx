import { ArrowRight, Sparkles } from 'lucide-react'

export default function HeroSection({ onGetStarted }) {
  return (
    <section className="relative flex flex-col items-center justify-center text-center py-28 px-6 overflow-hidden">

      {/* Background blobs */}
      <div className="absolute inset-0 -z-10 pointer-events-none">
        <div className="absolute top-10 left-1/4 w-72 h-72 bg-purple-300/20 rounded-full blur-3xl" />
        <div className="absolute bottom-10 right-1/4 w-72 h-72 bg-violet-300/20 rounded-full blur-3xl" />
      </div>

      {/* Badge */}
      <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-purple-200 bg-purple-50 text-purple-700 text-xs font-semibold mb-6 shadow-sm">
        <Sparkles size={13} />
        Free &amp; ATS-Friendly Resume Builder
      </div>

      {/* Heading */}
      <h1 className="text-5xl md:text-6xl font-extrabold text-gray-900 leading-tight mb-5 max-w-3xl">
        Build Your{' '}
        <span
          className="bg-clip-text text-transparent"
          style={{ background: 'var(--gradient-primary)', WebkitBackgroundClip: 'text', color: 'transparent' }}
        >
          Professional
        </span>{' '}
        Resume
      </h1>

      <p className="text-gray-500 text-lg max-w-xl mb-10 leading-relaxed">
        Create stunning, ATS-friendly resumes in minutes.
        Choose from beautiful templates and land your dream job.
      </p>

      {/* CTAs */}
      <div className="flex flex-col sm:flex-row gap-3">
        <button
          onClick={onGetStarted}
          className="bg-gradient-primary flex items-center gap-2 px-7 py-3 rounded-xl text-white font-semibold shadow-lg shadow-purple-300/40 hover:opacity-90 transition-all"
          style={{ background: 'var(--gradient-primary)' }}
        >
          Get Started Free <ArrowRight size={17} />
        </button>
        <button className="px-7 py-3 rounded-xl border border-gray-200 text-gray-700 font-semibold hover:bg-gray-50 transition-all">
          View Templates
        </button>
      </div>

      {/* Social proof */}
      <p className="mt-8 text-xs text-gray-400 font-medium tracking-wide">
        ✦ Trusted by 10,000+ job seekers worldwide
      </p>
    </section>
  )
}