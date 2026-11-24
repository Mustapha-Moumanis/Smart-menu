import { useEffect, useRef } from 'react'
import { animate } from 'motion'

/** Counts smoothly from the previous value to the new one. */
export function AnimatedNumber({
  value,
  format,
  className,
}: {
  value: number
  format: (n: number) => string
  className?: string
}) {
  const ref = useRef<HTMLSpanElement>(null)
  const current = useRef(value)

  useEffect(() => {
    const controls = animate(current.current, value, {
      duration: 0.55,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (v) => {
        current.current = v
        if (ref.current) ref.current.textContent = format(v)
      },
    })
    return () => controls.stop()
  }, [value, format])

  return (
    <span ref={ref} className={className}>
      {format(value)}
    </span>
  )
}
