import { Plus, Trash2 } from 'lucide-react'
import InputBox from '../InputBox'

const empty = () => ({ school:'', degree:'', startDate:'', endDate:'', desctiption:'' })

export default function EducationSection({ resume, update }) {
  const list = resume.education || []
  const set = (idx, key, val) => update('education', list.map((e, i) => i === idx ? { ...e, [key]: val } : e))
  const add    = () => update('education', [...list, empty()])
  const remove = (idx) => update('education', list.filter((_, i) => i !== idx))

  return (
    <div className="space-y-5">
      {list.map((e, idx) => (
        <div key={e._id || idx} className="p-4 rounded-xl border border-gray-100 bg-gray-50 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-purple-600 uppercase tracking-wide">Education {idx + 1}</span>
            <button onClick={() => remove(idx)} className="p-1.5 text-gray-400 hover:text-red-500 rounded-lg hover:bg-red-50 transition-colors">
              <Trash2 size={14} />
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <InputBox label="School"  value={e.school    || ''} placeholder="University name" onChange={e2 => set(idx,'school',   e2.target.value)} />
            <InputBox label="Degree"  value={e.degree    || ''} placeholder="B.Sc Computer Science" onChange={e2 => set(idx,'degree',   e2.target.value)} />
            <InputBox label="Start"   value={e.startDate || ''} placeholder="2020"            onChange={e2 => set(idx,'startDate',e2.target.value)} />
            <InputBox label="End"     value={e.endDate   || ''} placeholder="2024"            onChange={e2 => set(idx,'endDate',  e2.target.value)} />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-500 mb-1.5">Notes</label>
            <textarea value={e.desctiption || ''} onChange={e2 => set(idx,'desctiption',e2.target.value)}
              placeholder="GPA, honors, activities…" rows={2}
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-400 resize-none transition-all"
            />
          </div>
        </div>
      ))}
      <button onClick={add} className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl border-2 border-dashed border-purple-200 text-purple-600 text-sm font-semibold hover:bg-purple-50 transition-colors">
        <Plus size={16} /> Add Education
      </button>
    </div>
  )
}