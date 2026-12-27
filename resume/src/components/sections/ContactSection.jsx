import InputBox from '../InputBox'
import { Phone, Mail, MapPin, Link, Link2, Globe, FolderKanban } from 'lucide-react'

export default function ContactSection({ resume, update }) {
  const c = resume.contactInfor || {}
  const set = (key, val) => update('contactInfor', { ...c, [key]: val })

  const fields = [
    { key: 'phone',    label: 'Phone',    placeholder: '+1 234 567 890',     icon: <Phone    size={16} /> },
    { key: 'email',    label: 'Email',    placeholder: 'you@example.com',     icon: <Mail     size={16} /> },
    { key: 'location', label: 'Location', placeholder: 'City, Country',       icon: <MapPin   size={16} /> },
    { key: 'linkedin',  label: 'LinkedIn',  placeholder: 'linkedin.com/in/you',   icon: <Link2        size={16} /> },
    { key: 'github',    label: 'GitHub',    placeholder: 'github.com/you',        icon: <Link         size={16} /> },
    { key: 'website',   label: 'Website',   placeholder: 'yoursite.com',          icon: <Globe        size={16} /> },
    { key: 'portfolio', label: 'Portfolio URL (for QR Code)', placeholder: 'https://portfolio.yoursite.com', icon: <FolderKanban size={16} /> },
  ]

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      {fields.map(f => (
        <InputBox
          key={f.key}
          label={f.label}
          icon={f.icon}
          value={c[f.key] || ''}
          placeholder={f.placeholder}
          onChange={e => set(f.key, e.target.value)}
        />
      ))}
    </div>
  )
}