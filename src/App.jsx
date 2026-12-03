import { lazy, Suspense, useCallback, useState } from 'react'
import { ChromeScene } from './components/ChromeScene'

const Controls = import.meta.env.DEV ? lazy(() => import('./components/ControlPanel')) : null

export default function App() {
  const [visible, setVisible] = useState(() => new URLSearchParams(location.search).has('controls'))
  const toggle = useCallback(() => setVisible(value => !value), [])
  return <main><div className="sculpture-frame">{Controls
    ? <Suspense fallback={null}><Controls visible={visible} onToggle={toggle} /></Suspense>
    : <ChromeScene frameByHeight />}</div></main>
}
