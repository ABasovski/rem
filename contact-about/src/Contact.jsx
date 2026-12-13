import React, { useState } from 'react'

export default function Contact() {
  const [notice, setNotice] = useState('')
  function submit(event) {
    event.preventDefault()
    setNotice('Пораката не е испратена. Формата сè уште не е поврзана со сервер.')
  }

  return (
    <main className="contact-page">
      <img className="scene" src="./house.webp" alt="" />
      <h1>Стапете во контакт</h1>
      <p>Ќе ни биде драго да<br />ни пишете!</p>
      <form onSubmit={submit} aria-labelledby="form-title">
        <h2 id="form-title">Контактирајте нè</h2>
        <label htmlFor="name">Име</label>
        <input id="name" name="name" autoComplete="name" placeholder="Твоето име тука" required />
        <label htmlFor="email">Email</label>
        <input type="email" id="email" name="email" autoComplete="email" placeholder="Твојот емаил тука" required />
        <label htmlFor="message">Порака</label>
        <textarea id="message" name="message" placeholder="Твојата порака тука" required />
        <button type="submit">поднеси</button>
        {notice && <span role="status">{notice}</span>}
      </form>
    </main>
  )
}
