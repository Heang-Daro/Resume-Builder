import { Plus, Trash2 } from 'lucide-react'
import InputBox from '../InputBox'

const empty = () => ({ company:'', role:'', startDate:'', endDate:'', desctiption:'' })

export default function WorkSection({ resume, update }) {
  const list = resume.workExsperiences || []
  const set = (idx, key, val) => {
    const next = list.map((w, i) => i === idx ? { ...w, [key]: val } : w)
    update('workExsperiences', next)
  }
  const add    = () => update('workExsperiences', [...list, empty()])
  const remove = (idx) => update('workExsperiences', list.filter((_, i) => i !== idx))

  return (
    <div className="space-y-5">
      {list.map((w, idx) => (
        <div key={w._id || idx} className="relative p-4 rounded-xl border border-gray-100 bg-gray-50 space-y-3">
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs font-bold text-purple-600 uppercase tracking-wide">
              Experience {idx + 1}
            </span>
            <button onClick={() => remove(idx)} className="p-1.5 text-gray-400 hover:text-red-500 rounded-lg hover:bg-red-50 transition-colors">
              <Trash2 size={14} />
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <InputBox label="Company"  value={w.company  || ''} placeholder="Company name"  onChange={e => set(idx,'company',  e.target.value)} />
            <InputBox label="Role"     value={w.role     || ''} placeholder="Job title"      onChange={e => set(idx,'role',     e.target.value)} />
            <InputBox label="Start"    value={w.startDate|| ''} placeholder="Jan 2023"       onChange={e => set(idx,'startDate',e.target.value)} />
            <InputBox label="End"      value={w.endDate  || ''} placeholder="Present"        onChange={e => set(idx,'endDate',  e.target.value)} />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-500 mb-1.5">Description</label>
            <textarea value={w.desctiption || ''} onChange={e => set(idx,'desctiption',e.target.value)}
              placeholder="Describe your responsibilities and achievements…"
              rows={3}
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-400 resize-none transition-all"
            />
          </div>
        </div>
      ))}

      <button onClick={add}
        className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl border-2 border-dashed border-purple-200 text-purple-600 text-sm font-semibold hover:bg-purple-50 transition-colors"
      >
        <Plus size={16} /> Add Experience
      </button>
    </div>
  )
}