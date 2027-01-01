'use client'

import { Star } from 'lucide-react'
import type { CSSProperties } from 'react'
import { ICONS } from '@/lib/palette'
import type { IconKey, Stars } from '@/lib/types'
import { cn } from '@/lib/utils'

/**
 * One shared woodcut filter chain: a fine turbulence wobbles every edge like a
 * hand-carved block, a coarse turbulence punches uneven ink coverage holes.
 */
export function StampDefs() {
  return (
    <svg aria-hidden="true" focusable="false" className="pointer-events-none absolute h-0 w-0 overflow-hidden">
      <defs>
        <filter id="stamp-ink" x="-12%" y="-12%" width="124%" height="124%" colorInterpolationFilters="sRGB">
          <feTurbulence type="fractalNoise" baseFrequency="0.07" numOctaves="2" seed="7" result="wobble" />
          <feDisplacementMap
            in="SourceGraphic"
            in2="wobble"
            scale="2"
            xChannelSelector="R"
            yChannelSelector="G"
            result="rough"
          />
          <feTurbulence type="fractalNoise" baseFrequency="0.028" numOctaves="3" seed="19" result="coarse" />
          <feColorMatrix
            in="coarse"
            type="matrix"
            values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  2.1 0 0 0 -0.2"
            result="mask"
          />
          <feComposite in="rough" in2="mask" operator="in" />
        </filter>
      </defs>
    </svg>
  )
}

interface StampProps {
  iconKey: IconKey
  /** ink colour, defaults to the seal vermilion */
  ink?: string
  /** 0 = icon only (project marks), 1–3 = star rating printed under the icon */
  stars?: Stars | 0
  rotation?: number
  press?: boolean
  /** disable multiply blending when stamping light ink onto a dark surface */
  flat?: boolean
  className?: string
  style?: CSSProperties
}

export function Stamp({ iconKey, ink, stars = 0, rotation = -6, press, flat, className, style }: StampProps) {
  const { Icon } = ICONS[iconKey]
  const hasStars = stars > 0
  return (
    <svg
      viewBox="0 0 120 120"
      aria-hidden="true"
      focusable="false"
      className={cn('stamp-mark', press && 'stamp-press', className)}
      style={
        {
          '--stamp-ink': ink ?? 'var(--color-seal)',
          mixBlendMode: flat ? 'normal' : undefined,
          transform: press ? undefined : `rotate(${rotation}deg)`,
          ...style,
        } as CSSProperties
      }
    >
      <g filter="url(#stamp-ink)" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="60" cy="60" r="53" strokeWidth="6" />
        <circle cx="60" cy="60" r="45" strokeWidth="1.3" />
        <Icon x={35.5} y={hasStars ? 18 : 35.5} width={49} height={49} strokeWidth={2} />
        {hasStars &&
          [0, 1, 2].map((i) => (
            <Star
              key={i}
              x={39 + i * 14.5}
              y={85}
              width={12}
              height={12}
              strokeWidth={2.2}
              fill={i < stars ? 'currentColor' : 'none'}
              opacity={i < stars ? 1 : 0.3}
            />
          ))}
      </g>
    </svg>
  )
}
