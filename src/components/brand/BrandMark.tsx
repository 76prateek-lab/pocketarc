/** The PocketArc mark: a P whose bowl is the arc and whose centre is the A button. */
export function BrandMark({ size = 28 }: { size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true" focusable="false" style={{ flex: 'none' }}>
    <path fill="currentColor" fillRule="evenodd" d="M8 12a6 6 0 0 1 6-6h20a23 23 0 0 1 0 46H22v2a6 6 0 0 1-6 6h-2a6 6 0 0 1-6-6ZM34 14a15 15 0 1 0 0 30a15 15 0 1 0 0-30Z"/>
    <circle cx="34" cy="29" r="9.5" fill="var(--ember)"/>
  </svg>
}
