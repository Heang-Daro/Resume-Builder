import { Eye, Star } from 'lucide-react'

const TEMPLATES = [
  { name: 'Modern Pro',    tag: 'Most Popular', gradient: 'linear-gradient(135deg,#8b5cf6,#d13bf6)', stars: 5 },
  { name: 'Clean Minimal', tag: 'ATS Best',     gradient: 'linear-gradient(135deg,#3b82f6,#06b6d4)', stars: 5 },
  { name: 'Bold Creative', tag: 'New',          gradient: 'linear-gradient(135deg,#f59e0b,#ef4444)', stars: 4 },
  { name: 'Executive',     tag: 'Premium',      gradient: 'linear-gradient(135deg,#10b981,#3b82f6)', stars: 5 },
]

function TemplateCard({ name, tag, gradient, stars }) {
  return (
    <div className="group relative rounded-2xl overflow-hidden border border-gray-100 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 bg-white">

      {/* Preview area */}
      <div className="relative h-52 flex items-center justify-center" style={{ background: gradient }}>
        {/* Mock resume lines */}
        <div className="w-28 space-y-2 opacity-30">
          <div className="h-3 bg-white rounded-full w-3/4 mx-auto" />
          <div className="h-2 bg-white rounded-full w-1/2 mx-auto" />
          <div className="h-1.5 bg-white rounded-full mt-3" />
          <div className="h-1.5 bg-white rounded-full w-5/6" />
          <div className="h-1.5 bg-white rounded-full w-4/6" />
          <div className="h-1.5 bg-white rounded-full mt-2" />
          <div className="h-1.5 bg-white rounded-full w-5/6" />
        </div>

        {/* Hover overlay */}
        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
          <button className="flex items-center gap-2 px-4 py-2 bg-white text-gray-900 rounded-xl text-sm font-semibold shadow-lg">
            <Eye size={15} /> Preview
          </button>
        </div>

        {/* Tag badge */}
        <span className="absolute top-3 left-3 px-2.5 py-0.5 rounded-full text-[10px] font-bold text-white bg-black/30 backdrop-blur-sm">
          {tag}
        </span>
      </div>

      {/* Footer */}
      <div className="px-4 py-3 flex items-center justify-between">
        <span className="font-semibold text-sm text-gray-800">{name}</span>
        <div className="flex items-center gap-0.5">
          {Array.from({ length: stars }).map((_, i) => (
            <Star key={i} size={11} className="text-amber-400 fill-amber-400" />
          ))}
        </div>
      </div>
    </div>
  )
}

export default function TemplatesSection() {
  return (
    <section className="py-20 px-6 bg-gray-50" id="templates">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-14">
          <span className="text-xs font-bold uppercase tracking-widest text-purple-500 mb-3 block">
            Templates
          </span>
          <h2 className="text-4xl font-extrabold text-gray-900 mb-3">
            Pick your perfect design
          </h2>
          <p className="text-gray-500 max-w-lg mx-auto">
            All templates are fully customizable and optimized for ATS systems.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {TEMPLATES.map((t) => <TemplateCard key={t.name} {...t} />)}
        </div>

        <div className="text-center mt-10">
          <button className="px-6 py-2.5 rounded-xl border border-gray-200 text-gray-700 font-semibold hover:bg-white hover:shadow-md transition-all text-sm">
            View All Templates →
          </button>
        </div>
      </div>
    </section>
  )
}