/* Latif Khan's mark: his dholak seen side-on, the rope lacing drawn as one zigzag. */
export function Mark({ size = 30 }: { size?: number }) {
  return (
    <svg className="mark" width={size || undefined} height={size || undefined} viewBox="0 0 64 64" aria-hidden="true">
      <g fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinejoin="round" strokeLinecap="round">
        <path d="M12 19h40c3 4 3 22 0 26H12c-3-4-3-22 0-26z" />
        <path d="M15 21l6 22 6-22 5 22 5-22 6 22 6-22" />
      </g>
    </svg>
  );
}

export default function Logo({ size = 30 }: { size?: number }) {
  return (
    <span className="logo">
      <Mark size={size} />
      <span className="logo-word">Latif Khan</span>
    </span>
  );
}
