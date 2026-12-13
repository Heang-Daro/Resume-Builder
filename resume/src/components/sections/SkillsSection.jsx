import { Plus, Trash2 } from 'lucide-react'
import InputBox from '../InputBox'

export default function SkillsSection({ resume, update }) {
  const list = resume.skills || []
  const set = (idx, key, val) => update('skills', list.map((s, i) => i === idx ? { ...s, [key]: val } : s))
  const add    = () => update('skills', [...list, { name:'', progress:0 }])
  const remove = (idx) => update('skills', list.filter((_, i) => i !== idx))

  return (
    <div className="space-y-3">
      {list.map((s, idx) => (
        <div key={s._id || idx} className="flex items-center gap-3 p-3 rounded-xl border border-gray-100 bg-gray-50">
          <div className="flex-1">
            <InputBox value={s.name || ''} placeholder="e.g. React.js"
              onChange={e => set(idx, 'name', e.target.value)} />
          </div>
          {/* Progress slider */}
          <div className="flex flex-col items-center gap-1 w-36 shrink-0">
            <div className="flex items-center justify-between w-full">
              <span className="text-[10px] text-gray-400">Level</span>
              <span className="text-xs font-bold text-purple-600">{s.progress}%</span>
            </div>
            <input type="range" min={0} max={100} step={5}
              value={s.progress || 0}
              onChange={e => set(idx, 'progress', Number(e.target.value))}
              className="w-full accent-purple-500 cursor-pointer"
            />
            {/* Bar */}
            <div className="w-full h-1.5 bg-gray-200 rounded-full overflow-hidden">
              <div className="h-full rounded-full transition-all"
                style={{ width:`${s.progress}%`, background:'var(--gradient-primary)' }} />
            </div>
          </div>
          <button onClick={() => remove(idx)} className="p-1.5 text-gray-300 hover:text-red-500 rounded-lg hover:bg-red-50 transition-colors shrink-0">
            <Trash2 size={14} />
          </button>
        </div>
      ))}
      <button onClick={add} className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl border-2 border-dashed border-purple-200 text-purple-600 text-sm font-semibold hover:bg-purple-50 transition-colors">
        <Plus size={16} /> Add Skill
      </button>
    </div>
  )
}