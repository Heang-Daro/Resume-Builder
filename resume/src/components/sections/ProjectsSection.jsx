import { Plus, Trash2, ExternalLink, Link } from 'lucide-react'
import InputBox from '../InputBox'

const empty = () => ({ title: '', description: '', github: '', liveDemo: '' })

export default function ProjectsSection({ resume, update }) {
  const list = resume.projects || []
  const set = (idx, key, val) => update('projects', list.map((p, i) => i === idx ? { ...p, [key]: val } : p))
  const add    = () => update('projects', [...list, empty()])
  const remove = (idx) => update('projects', list.filter((_, i) => i !== idx))

  return (
    <div className="space-y-5">
      {list.map((p, idx) => (
        <div key={p._id || idx} className="p-4 rounded-xl border border-gray-100 bg-gray-50 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-purple-600 uppercase tracking-wide">Project {idx + 1}</span>
            <button onClick={() => remove(idx)} className="p-1.5 text-gray-400 hover:text-red-500 rounded-lg hover:bg-red-50 transition-colors">
              <Trash2 size={14} />
            </button>
          </div>

          <InputBox
            label="Title"
            value={p.title || ''}
            placeholder="Project name"
            onChange={e => set(idx, 'title', e.target.value)}
          />

          <div>
            <label className="block text-xs font-semibold text-gray-500 mb-1.5">Description</label>
            <textarea
              value={p.description || ''}
              onChange={e => set(idx, 'description', e.target.value)}
              placeholder="What did you build and what technologies did you use?"
              rows={3}
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-400 resize-none transition-all"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <InputBox
              label="GitHub URL"
              icon={<Link size={15} />}
              value={p.github || ''}
              placeholder="github.com/you/repo"
              onChange={e => set(idx, 'github', e.target.value)}
            />
            <InputBox
              label="Live Demo"
              icon={<ExternalLink size={15} />}
              value={p.liveDemo || ''}
              placeholder="yourproject.com"
              onChange={e => set(idx, 'liveDemo', e.target.value)}
            />
          </div>
        </div>
      ))}

      <button
        onClick={add}
        className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl border-2 border-dashed border-purple-200 text-purple-600 text-sm font-semibold hover:bg-purple-50 transition-colors"
      >
        <Plus size={16} /> Add Project
      </button>
    </div>
  )
}