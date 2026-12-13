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
  const about = window.location.pathname.endsWith('/about.html') || hash.startsWith('#/about')

  useEffect(() => {
    const update = () => setHash(window.location.hash)
    window.addEventListener('hashchange', update)
    return () => window.removeEventListener('hashchange', update)
  }, [])

  useEffect(() => {
    document.title = about ? 'За нас | rem' : 'Контакт | rem'
    window.scrollTo(0, 0)
    if (hash === '#/contact/form' || hash === '#form-title') document.getElementById('name')?.focus()
    const params = new URLSearchParams(location.search)
    const message = document.querySelector('textarea[name="message"]')
    let english = false
    try { english = localStorage.getItem('rem.homepage.language') === 'en' } catch { /* Use the original Macedonian copy if storage is unavailable. */ }
    if (message && !message.value) {
      if (params.get('intent') === 'offer') message.value = english ? 'I would like to list a property.\nLocation: \nArea: \n' : 'Сакам да понудам имот.\nЛокација: \nПовршина: \n'
      else if (params.get('subject')) message.value = (english ? 'I am interested in: ' : 'Заинтересиран/а сум за: ') + params.get('subject')
    }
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
