import React, { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import Header from './Header'
import Footer from './Footer'
import About from './About'
import Contact from './Contact'
import './styles.css'
import './contact.css'

function App() {
  const [hash, setHash] = useState(window.location.hash)
  const about = hash.startsWith('#/about')

  useEffect(() => {
    const update = () => setHash(window.location.hash)
    window.addEventListener('hashchange', update)
    return () => window.removeEventListener('hashchange', update)
  }, [])

  useEffect(() => {
    document.title = about ? 'За нас | rem' : 'Контакт | rem'
    window.scrollTo(0, 0)
    if (hash === '#/contact/form') document.getElementById('name')?.focus()
  }, [hash, about])

  return (
    <>
      <Header about={about} />
      {about ? <About /> : <Contact />}
      <Footer />
    </>
  )
}

createRoot(document.getElementById('root')).render(<App />)
