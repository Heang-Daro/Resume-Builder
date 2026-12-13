import { useState } from 'react'
import { Layout, Sparkles, ArrowRight, Loader2 } from 'lucide-react'
import InputBox from './InputBox.jsx'
import { Resume } from '../util/resume'

const CreateResume = ({ setCurrentPage }) => {
  const [title,   setTitle]   = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const onHandlerCreate = async (e) => {
    e.preventDefault()
    if (!title.trim()) return

    setLoading(true)
    await Resume.Create({title})
    setLoading(false)
    setSuccess(true)

    setTimeout(() => setSuccess(false), 2000)
  }

  return (
    <div
      className="relative overflow-hidden rounded-2xl p-[1.5px] shadow-xl"
      style={{ background: 'var(--gradient-primary)' }}
    >
      {/* Inner card */}
      <div className="relative bg-white dark:bg-gray-950 rounded-2xl p-7">

        {/* Decorative blobs */}
        <div
          className="absolute -top-10 -right-10 w-40 h-40 rounded-full opacity-10 blur-2xl pointer-events-none"
          style={{ background: 'var(--gradient-primary)' }}
        />
        <div
          className="absolute -bottom-8 -left-8 w-32 h-32 rounded-full opacity-10 blur-2xl pointer-events-none"
          style={{ background: 'var(--gradient-success)' }}
        />

        {/* Header */}
        <div className="flex items-center gap-3 mb-6">
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center shadow-md shrink-0"
            style={{ background: 'var(--gradient-primary)' }}
          >
            <Sparkles size={18} className="text-white" />
          </div>
          <div>
            <h2 className="text-base font-bold text-gray-900 dark:text-white leading-tight">
              Create New Resume
            </h2>
            <p className="text-xs text-gray-400 mt-0.5">Give your resume a memorable title</p>
          </div>
        </div>

        {/* Form */}
        <form onSubmit={onHandlerCreate} className="space-y-4 relative z-10">
          <InputBox
            label="Resume Title"
            value={title}
            icon={<Layout size={17} />}
            placeholder="e.g. Software Engineer 2025"
            onChange={(e) => setTitle(e.target.value)}
            required
          />

          <button
            type="submit"
            disabled={loading || !title.trim()}
            className={`
              relative w-full flex items-center justify-center gap-2
              py-2.5 rounded-xl text-sm font-bold text-white
              shadow-lg transition-all duration-300
              disabled:opacity-50 disabled:cursor-not-allowed
              ${success
                ? 'scale-95'
                : 'hover:scale-[1.02] hover:shadow-xl active:scale-95'}
            `}
            style={{
              background: success
                ? 'var(--gradient-success)'
                : 'var(--gradient-primary)',
            }}
          >
            {/* Shimmer overlay */}
            {!loading && !success && (
              <span
                className="absolute inset-0 rounded-xl overflow-hidden"
                aria-hidden
              >
                <span className="absolute inset-0 translate-x-[-100%] animate-[shimmer_2s_infinite] bg-gradient-to-r from-transparent via-white/20 to-transparent" />
              </span>
            )}

            {loading ? (
              <>
                <Loader2 size={16} className="animate-spin" />
                Creating…
              </>
            ) : success ? (
              <>
                <span className="text-base">✓</span>
                Created!
              </>
            ) : (
              <>
                Create Now
                <ArrowRight size={16} />
              </>
            )}
          </button>
        </form>

      </div>
    </div>
  )
}

export default CreateResume