export function Logo() {
  return <span className="brand"><svg aria-hidden="true" viewBox="0 0 40 40" width="37" height="37"><rect x=".5" y=".5" width="39" height="39" rx="8" fill="#d3fa52" /><path d="M12 6.5h6.8l-2.4 12.2 8.1-5.6 1.3-6.6h6.9l-5.3 27h-6.9l2.5-12.6-8.2 5.7-1.3 6.9H6.7z" fill="#101718" /></svg>Handshake</span>;
}

export function Company({
  id
}: {
  id: string;
}) {
  return <svg aria-hidden="true" viewBox="0 0 56 56" width="54" height="54">
    <rect width="56" height="56" rx="12" fill={id === 'orbit' ? '#2e4eed' : id === 'fern' ? '#106145' : '#ff7050'} />
    {id === 'orbit' ? <g fill="none" stroke="white" strokeWidth="2.35" transform="rotate(-36 28 28)">
      <ellipse cx="28" cy="28" rx="21.3" ry="8.8" /><ellipse cx="28" cy="28" rx="13.9" ry="16.7" /><circle cx="28" cy="28" r="4" fill="white" stroke="none" />
    </g> : id === 'fern' ? <path fill="#dbffba" d="M12 34C12 13 27 10 44 12c-1 18-6 27-24 27L37 18 16 44l-4-1Z" /> : <g fill="#fff8da"><circle cx="20" cy="19" r="9" /><circle cx="36" cy="19" r="9" /><path d="M12 29h32L28 47Z" /></g>}
  </svg>;
}
// Original paper glider illustration. All paths are in local coordinates.

export function Glider() {
  return <svg className="glider" viewBox="0 0 260 128" fill="none" aria-hidden="true">
    <path d="M-6 117C34 88 71 157 112 109S67 61 75 90c8 31 56 2 83-29" stroke="#27223f" strokeWidth="1.7" strokeDasharray="5 6" strokeLinecap="round" />
    <g stroke="#151925" strokeLinejoin="round" strokeWidth="2.2">
      <path d="m126 50 111-29-53 84-18-31-15 13 4-26Z" fill="#1b1a24" transform="translate(1 4)" />
      <path d="m123 49 111-30-54 82-15-33-15 16 2-25Z" fill="#daff54" />
      <path d="m150 84 2-25 82-40-69 49Z" fill="#94b83f" />
      <path d="m150 84 10-22 74-43-69 49Z" fill="#fff" />
      <path d="m180 101-20-39 74-43Z" fill="#d9ff53" />
      <path d="m103 21 3 9 9 3-9 3-3 10-3-10-9-3 9-3Z" fill="white" />
      <path d="m223 83 3 9 9 3-9 3-3 9-3-9-9-3 9-3Z" fill="white" />
      <path d="m59 49 2 5 5 2-5 2-2 6-2-6-5-2 5-2Z" strokeWidth="1.5" fill="#e6ff9b" />
    </g>
  </svg>;
}
