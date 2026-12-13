import { ArrowRight } from 'lucide-react'

export default function CTASection({ onGetStarted }) {
  return (
    <section className="py-20 px-6">
      <div className="max-w-3xl mx-auto text-center rounded-3xl p-12 relative overflow-hidden shadow-xl"
        style={{ background: 'var(--gradient-primary)' }}
      >
        {/* Decorative circles */}
        <div className="absolute -top-10 -right-10 w-40 h-40 bg-white/10 rounded-full" />
        <div className="absolute -bottom-10 -left-10 w-32 h-32 bg-white/10 rounded-full" />

        <h2 className="text-3xl md:text-4xl font-extrabold text-white mb-4 relative z-10">
          Ready to land your dream job?
        </h2>
        <p className="text-white/80 mb-8 text-base relative z-10">
          Join thousands of professionals who built their resume with us.
          It's free to get started.
        </p>
        <button
          onClick={onGetStarted}
          className="inline-flex items-center gap-2 px-8 py-3.5 bg-white text-purple-700 font-bold rounded-xl shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all relative z-10"
        >
          Create My Resume <ArrowRight size={17} />
        </button>
      </div>
    </section>
  )
}