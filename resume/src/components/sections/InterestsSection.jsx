import { Plus, X } from 'lucide-react'
import { useState } from 'react'

export default function InterestsSection({ resume, update }) {
  const list = resume.interests || []
  const [input, setInput] = useState('')

  const add = () => {
    const val = input.trim()
    if (!val || list.includes(val)) return
    update('interests', [...list, val])
    setInput('')
  }

  const remove = (idx) => update('interests', list.filter((_, i) => i !== idx))

  return (
    <div className="space-y-4">
      {/* Tag cloud */}
      <div className="flex flex-wrap gap-2 min-h-12">
        {list.map((item, idx) => (
          <span key={idx}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium text-white shadow-sm"
            style={{ background: 'var(--gradient-primary)' }}
          >
            {item}
            <button onClick={() => remove(idx)} className="hover:text-white/70 transition-colors">
              <X size={13} />
            </button>
          </span>
        ))}
        {list.length === 0 && (
          <p className="text-sm text-gray-400 italic">No interests added yet.</p>
        )}
      </div>

      {/* Add input */}
      <div className="flex gap-2">
        <input
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), add())}
          placeholder="Type an interest and press Enter…"
          className="flex-1 px-3.5 py-2.5 text-sm bg-white border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-400 transition-all"
        />
        <button onClick={add}
          className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-white text-sm font-semibold shadow-md hover:opacity-90 transition-all"
          style={{ background: 'var(--gradient-primary)' }}
        >
          <Plus size={15} /> Add
        </button>
      </div>
    </div>
  )
}