export function LogoMark({ className = "h-9 w-9" }) {
  return (
    <svg viewBox="0 0 128 128" className={className} aria-hidden="true">
      <rect width="128" height="128" rx="30" fill="#0B1020" />
      <rect x="1" y="1" width="126" height="126" rx="29" fill="none" stroke="#2A3052" strokeWidth="2" />
      <rect x="40" y="16" width="48" height="12" rx="6" fill="#22D3EE" />
      <path d="M42 30 L86 30 Q96 62 64 108 Q32 62 42 30 Z" fill="#7C5CFF" />
      <path d="M64 66 L64 108" stroke="#0B1020" strokeWidth="3.5" strokeLinecap="round" />
      <circle cx="64" cy="60" r="6.5" fill="#0B1020" />
    </svg>
  );
}

export function Logo({ className = "", markClassName = "h-9 w-9", textClassName = "text-xl" }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <LogoMark className={markClassName} />
      <span className={`font-display font-bold tracking-tight text-white ${textClassName}`}>
        Collab<span className="text-brand-lavender">Board</span>
      </span>
    </span>
  );
}
