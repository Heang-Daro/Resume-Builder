const STATS = [
  { value: '10K+',  label: 'Resumes Created',    gradient: 'var(--gradient-primary)' },
  { value: '95%',   label: 'ATS Pass Rate',       gradient: 'var(--gradient-success)' },
  { value: '50+',   label: 'Pro Templates',        gradient: 'linear-gradient(90deg,#f59e0b,#ef4444)' },
  { value: '4.9★',  label: 'Average Rating',       gradient: 'linear-gradient(90deg,#3b82f6,#06b6d4)' },
]

export default function StatsSection() {
  return (
    <section className="py-14 px-6 bg-white border-y border-gray-100">
      <div className="max-w-5xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8">
        {STATS.map((s, i) => (
          <div key={i} className="text-center">
            <div
              className="text-4xl font-extrabold bg-clip-text text-transparent mb-1"
              style={{ background: s.gradient, WebkitBackgroundClip: 'text', color: 'transparent' }}
            >
              {s.value}
            </div>
            <div className="text-sm text-gray-500 font-medium">{s.label}</div>
          </div>
        ))}
      </div>
    </section>
  )
}