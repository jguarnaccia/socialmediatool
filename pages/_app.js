import '../styles/globals.css'
import { useEffect } from 'react'

export default function App({ Component, pageProps }) {
  useEffect(() => {
    // Check for saved dark mode preference
    const savedTheme = localStorage.getItem('darkMode')
    if (savedTheme === 'true') {
      document.documentElement.classList.add('dark')
    }
  }, [])

  return <Component {...pageProps} />
}
