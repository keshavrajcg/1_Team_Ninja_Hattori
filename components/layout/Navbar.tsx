const links = [
  { href: "/reception", label: "Reception" },
  { href: "/queue", label: "Live Queue" },
  { href: "/doctor", label: "Doctor" },
];

export default function Navbar() {
  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
      <nav
        aria-label="Main navigation"
        className="mx-auto flex w-full max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8"
      >
        <a href="/" className="flex items-center gap-2" aria-label="TriageQ home">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-700 text-lg font-black text-white">
            T
          </span>
          <span className="text-lg font-extrabold tracking-tight text-slate-900">
            Triage<span className="text-teal-700">Q</span>
          </span>
        </a>

        <div className="flex flex-wrap items-center gap-1 sm:gap-2">
          {links.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="rounded-lg px-3 py-2 text-sm font-semibold text-slate-600 transition hover:bg-teal-50 hover:text-teal-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
            >
              {link.label}
            </a>
          ))}
        </div>
      </nav>
    </header>
  );
}
