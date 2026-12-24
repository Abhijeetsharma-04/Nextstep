export default function Logo({ size = 32 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true" className="inline-block shrink-0 align-middle">
      <rect width="40" height="40" rx="10" fill="#6340d8" />
      <path d="M8 31h8v-7h8v-7h8V9" fill="none" stroke="#fff" strokeWidth="4" />
    </svg>
  )
}
