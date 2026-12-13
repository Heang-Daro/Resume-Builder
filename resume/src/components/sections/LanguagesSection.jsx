import { Plus, Trash2 } from 'lucide-react'
import InputBox from '../InputBox'

const LEVELS = ['Beginner','Elementary','Intermediate','Upper-Intermediate','Advanced','Native']

export default function LanguagesSection({ resume, update }) {
  const list = resume.languages || []
  const set = (idx, key, val) => update('languages', list.map((l, i) => i === idx ? { ...l, [key]: val } : l))
  const add    = () => update('languages', [...list, { name:'', progress:0 }])
  const remove = (idx) => update('languages', list.filter((_, i) => i !== idx))

  return (
    <div className="space-y-3">
      {list.map((l, idx) => (
        <div key={l._id || idx} className="flex items-center gap-3 p-3 rounded-xl border border-gray-100 bg-gray-50">
          <div className="flex-1">
            <InputBox value={l.name || ''} placeholder="e.g. English"
              onChange={e => set(idx, 'name', e.target.value)} />
          </div>
          <div className="flex flex-col gap-1 w-40 shrink-0">
            <div className="flex justify-between">
              <span className="text-[10px] text-gray-400">Proficiency</span>
              <span className="text-[10px] font-bold text-purple-600">
                {LEVELS[Math.round((l.progress / 100) * (LEVELS.length - 1))] || 'Beginner'}
              </span>
            </div>
            <input type="range" min={0} max={100} step={20}
              value={l.progress || 0}
              onChange={e => set(idx, 'progress', Number(e.target.value))}
              className="w-full accent-purple-500 cursor-pointer"
            />
            <div className="w-full h-1.5 bg-gray-200 rounded-full overflow-hidden">
              <div className="h-full rounded-full transition-all"
                style={{ width:`${l.progress}%`, background:'var(--gradient-primary)' }} />
            </div>
          </div>
          <button onClick={() => remove(idx)} className="p-1.5 text-gray-300 hover:text-red-500 rounded-lg hover:bg-red-50 transition-colors shrink-0">
            <Trash2 size={14} />
          </button>
        </div>
      ))}
      <button onClick={add} className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl border-2 border-dashed border-purple-200 text-purple-600 text-sm font-semibold hover:bg-purple-50 transition-colors">
        <Plus size={16} /> Add Language
      </button>
    </div>
  )
}