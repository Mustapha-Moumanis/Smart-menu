import type { CSSProperties, Key, ReactNode, Ref } from 'react'

// Lets JSX use <model-viewer>. Attributes with a dash (camera-controls,
// ar-modes, ...) are passed through as they are.
declare module 'react' {
  namespace JSX {
    interface IntrinsicElements {
      'model-viewer': {
        key?: Key
        ref?: Ref<HTMLElement>
        src?: string
        poster?: string
        alt?: string
        ar?: boolean
        className?: string
        style?: CSSProperties
        children?: ReactNode
        [attribute: `${string}-${string}`]: string | boolean | undefined
      }
    }
  }
}
