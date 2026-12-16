interface BrandLogoProps {
  className?: string
}

/**
 * Custom HitOff single-colour geometric monogram: angled strike-pillars forming an "H"
 * with a kinetic diagonal crossbar and impact node.
 */
export function BrandLogo({ className = 'w-7 h-7' }: BrandLogoProps) {
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className} aria-label="HitOff logo">
      <path d="M6 6.5C6 5.67 6.67 5 7.5 5H11C11.55 5 12 5.45 12 6V25.5C12 26.33 11.33 27 10.5 27H7C6.45 27 6 26.55 6 26V6.5Z" fill="currentColor" />
      <path d="M20 6C20 5.45 20.45 5 21 5H24.5C25.33 5 26 5.67 26 6.5V26C26 26.55 25.55 27 25 27H21.5C20.67 27 20 26.33 20 25.5V6Z" fill="currentColor" />
      <path d="M10.5 18.2L21.5 12.2V16.6L10.5 22.6V18.2Z" fill="currentColor" />
      <circle cx="16" cy="12" r="2.2" fill="currentColor" />
    </svg>
  )
}
