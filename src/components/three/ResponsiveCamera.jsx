import { useEffect } from 'react'
import { useThree } from '@react-three/fiber'

/**
 * Automatically widens perspective FOV only on narrow/portrait mobile canvases
 * so wide 3D BIM buildings stay completely visible without cropping.
 * On desktop/landscape viewports (aspect >= 1.15), camera.fov stays at baseFov unchanged.
 *
 * Also restores `touch-action: pan-y` on mobile viewports when `allowVerticalTouchScroll`
 * is enabled, preventing OrbitControls from hijacking vertical finger scrolling while
 * still allowing smooth horizontal 360° touch rotation.
 */
export function ResponsiveCamera({
  baseFov = 38,
  maxPortraitFov = 54,
  allowVerticalTouchScroll = false,
}) {
  const { camera, size, gl } = useThree()

  useEffect(() => {
    if (!camera || !size.width || !size.height) return
    const aspect = size.width / size.height
    let nextFov = baseFov
    if (aspect < 1.15) {
      const t = Math.min(1, Math.max(0, (1.15 - aspect) / 0.65))
      nextFov = baseFov + (maxPortraitFov - baseFov) * t
    }
    if (Math.abs(camera.fov - nextFov) > 0.05) {
      camera.fov = nextFov
      camera.updateProjectionMatrix()
    }
  }, [camera, size.width, size.height, baseFov, maxPortraitFov])

  useEffect(() => {
    if (!allowVerticalTouchScroll || !gl?.domElement) return
    const applyTouchAction = () => {
      if (window.innerWidth < 1024) {
        gl.domElement.style.touchAction = 'pan-y'
      }
    }
    applyTouchAction()
    const raf = requestAnimationFrame(applyTouchAction)
    window.addEventListener('resize', applyTouchAction, { passive: true })
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', applyTouchAction)
    }
  }, [gl, allowVerticalTouchScroll])

  return null
}
