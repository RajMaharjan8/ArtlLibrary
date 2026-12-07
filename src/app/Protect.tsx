'use client'

import { useEffect } from 'react'

// Deterrent only: blocks right-click, image dragging and the usual devtools / view-source / save shortcuts.
// It stops casual copying; browser menus, screenshots and network tools can't be blocked by any website.
export default function Protect() {
  useEffect(() => {
    const stop = (e: Event) => e.preventDefault()
    const keys = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase()
      const mod = e.ctrlKey || e.metaKey
      if (
        e.key === 'F12' ||
        (mod && e.shiftKey && ['i', 'j', 'c'].includes(k)) || // devtools
        (mod && e.altKey && ['i', 'j', 'c'].includes(k)) || // devtools on Mac
        (mod && ['u', 's'].includes(k)) // view source, save page
      ) e.preventDefault()
    }
    document.addEventListener('contextmenu', stop)
    document.addEventListener('dragstart', stop)
    document.addEventListener('keydown', keys)
    return () => {
      document.removeEventListener('contextmenu', stop)
      document.removeEventListener('dragstart', stop)
      document.removeEventListener('keydown', keys)
    }
  }, [])
  return null
}
