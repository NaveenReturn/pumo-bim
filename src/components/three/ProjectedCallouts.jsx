import React, { useMemo } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'

/**
 * Projects 3D world positions to 2D viewport pixel coordinates inside useFrame,
 * mutating DOM element transforms directly via refs.
 * Avoids React 19 + Drei <Html> nested-root unmount race conditions completely.
 */
export function CalloutProjector({ callouts, itemRefs }) {
  const { camera, size } = useThree()
  const vec = useMemo(() => new THREE.Vector3(), [])

  useFrame(() => {
    for (let i = 0; i < callouts.length; i++) {
      const el = itemRefs.current[i]
      if (!el) continue
      const pos = callouts[i].pos
      vec.set(pos[0], pos[1], pos[2]).project(camera)

      const visible = vec.z > -1 && vec.z < 1 && vec.x > -1.05 && vec.x < 1.05 && vec.y > -1.05 && vec.y < 1.05
      if (!visible) {
        el.style.opacity = '0'
        continue
      }

      const rawX = (vec.x * 0.5 + 0.5) * size.width
      const rawY = (-vec.y * 0.5 + 0.5) * size.height
      const padX = size.width < 640 ? 14 : 24
      const maxX = Math.max(padX, size.width - (size.width < 640 ? 155 : 210))
      const x = Math.min(Math.max(rawX, padX), maxX)
      const y = Math.min(Math.max(rawY, 80), size.height - 80)
      el.style.opacity = '1'
      el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-12px, -50%)`
    }
  })

  return null
}

export function CalloutOverlay({ callouts, itemRefs, accent = '#00E5FF', visible = true, isDark = true }) {
  if (!visible) return null
  const displayAccent = !isDark && accent === '#00E5FF' ? '#0284C7' : accent
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden z-[5]">
      {callouts.map((c, idx) => (
        <div
          key={c.id || c.tag}
          ref={(el) => {
            itemRefs.current[idx] = el
          }}
          style={{ opacity: 0, willChange: 'transform, opacity' }}
          className="absolute top-0 left-0 flex items-center gap-2 whitespace-nowrap transition-opacity duration-200"
        >
          <span
            className="w-2.5 h-2.5 rounded-full shrink-0"
            style={{
              backgroundColor: displayAccent,
              boxShadow: `0 0 12px ${displayAccent}`,
            }}
          />
          <div
            className="glass-panel-strong px-2 py-1 sm:px-3 sm:py-1.5 rounded border max-w-[150px] sm:max-w-none"
            style={{ borderColor: `${displayAccent}55` }}
          >
            <div
              className="font-mono-tech text-[9px] sm:text-[10px] font-semibold tracking-wider uppercase truncate"
              style={{ color: displayAccent }}
            >
              {c.label || c.tag}
            </div>
            <div className="font-mono-tech text-[8px] sm:text-[9px] text-slate-600 dark:text-slate-300 tracking-wide truncate">
              {c.detail || c.sub}
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}
