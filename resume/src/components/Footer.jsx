const LINKS = {
  Product:  ['Templates', 'Features', 'Pricing', 'Changelog'],
  Company:  ['About', 'Blog', 'Careers', 'Contact'],
  Support:  ['Help Center', 'Privacy Policy', 'Terms of Service'],
}

export default function Footer() {
  return (
    <footer className="bg-gray-950 text-gray-400 pt-14 pb-8 px-6">
      <div className="max-w-6xl mx-auto">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-10 mb-12">

          {/* Brand */}
          <div className="col-span-2 md:col-span-1">
            <div
              className="text-xl font-extrabold bg-clip-text text-transparent mb-3"
              style={{ background: 'var(--gradient-primary)', WebkitBackgroundClip: 'text', color: 'transparent' }}
            >
              Resume Builder
            </div>
            <p className="text-sm leading-relaxed">
              The fastest way to build a professional, ATS-friendly resume that gets you hired.
            </p>
          </div>

          {Object.entries(LINKS).map(([group, links]) => (
            <div key={group}>
              <h4 className="text-white font-semibold text-sm mb-4">{group}</h4>
              <ul className="space-y-2.5">
                {links.map(link => (
                  <li key={link}>
                    <a href="#" className="text-sm hover:text-white transition-colors">{link}</a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="border-t border-gray-800 pt-6 flex flex-col sm:flex-row justify-between items-center gap-3">
          <p className="text-xs">© {new Date().getFullYear()} Resume Builder. All rights reserved.</p>
          <div className="flex gap-5 text-xs">
            <a href="#" className="hover:text-white transition-colors">Privacy</a>
            <a href="#" className="hover:text-white transition-colors">Terms</a>
            <a href="#" className="hover:text-white transition-colors">Cookies</a>
          </div>
        </div>
      </div>
    </footer>
  )
}