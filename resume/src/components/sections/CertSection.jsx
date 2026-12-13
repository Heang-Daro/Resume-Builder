import { Plus, Trash2, Award } from 'lucide-react'
import InputBox from '../InputBox'

const empty = () => ({ title:'', issuer:'', year:'' })

export default function CertSection({ resume, update }) {
  const list = resume.certifications || []
  const set = (idx, key, val) => update('certifications', list.map((c, i) => i === idx ? { ...c, [key]: val } : c))
  const add    = () => update('certifications', [...list, empty()])
  const remove = (idx) => update('certifications', list.filter((_, i) => i !== idx))

  return (
    <div className="space-y-4">
      {list.map((c, idx) => (
        <div key={c._id || idx} className="flex items-center gap-3 p-4 rounded-xl border border-gray-100 bg-gray-50">
          <Award size={20} className="text-purple-400 shrink-0" />
          <div className="flex-1 grid grid-cols-1 sm:grid-cols-3 gap-3">
            <InputBox label="Certificate" value={c.title  || ''} placeholder="AWS Solutions Architect" onChange={e => set(idx,'title', e.target.value)} />
            <InputBox label="Issuer"      value={c.issuer || ''} placeholder="Amazon"                  onChange={e => set(idx,'issuer',e.target.value)} />
            <InputBox label="Year"        value={c.year   || ''} placeholder="2024"                    onChange={e => set(idx,'year',  e.target.value)} />
          </div>
          <button onClick={() => remove(idx)} className="p-1.5 text-gray-300 hover:text-red-500 rounded-lg hover:bg-red-50 transition-colors shrink-0">
            <Trash2 size={14} />
          </button>
        </div>
      ))}
      <button onClick={add} className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl border-2 border-dashed border-purple-200 text-purple-600 text-sm font-semibold hover:bg-purple-50 transition-colors">
        <Plus size={16} /> Add Certification
      </button>
    </div>
  )
}