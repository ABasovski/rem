import React, { useRef, useState } from 'react'
import { supabase } from '../../rem/shared/supabase'

export default function Contact() {
  const [notice, setNotice] = useState('')
  const [busy, setBusy] = useState(false)
  const [sent, setSent] = useState(false)
  const submission = useRef(crypto.randomUUID())
  const submitting = useRef(false)
  async function submit(event) {
    event.preventDefault()
    if (submitting.current) return
    const form = event.currentTarget
    const values = new FormData(form)
    if (values.get('website')) return
    submitting.current = true; setBusy(true); setNotice(''); setSent(false)
    try {
      const { error } = await supabase.rpc('website_submit_enquiry', {
        p_submission_id: submission.current,
        p_name: String(values.get('name')).trim(),
        p_email: String(values.get('email')).trim(),
        p_message: String(values.get('message')).trim(),
        p_source: ('contact' + location.search).slice(0, 300),
      })
      if (error) throw error
      form.reset(); submission.current = crypto.randomUUID(); setSent(true)
      setNotice('Вашата порака е успешно испратена. Ќе ве контактираме наскоро.')
    } catch (error) {
      setNotice(error.message?.includes('wait') ? 'Ве молиме почекајте пред повторно да испратите порака.' : 'Пораката не е испратена. Проверете ја врската и обидете се повторно.')
    } finally { submitting.current = false; setBusy(false) }
  }

  return (
    <main className="contact-page">
      <img className="scene" src="./house.webp" alt="" />
      <h1>Стапете во контакт</h1>
      <p>Ќе ни биде драго да<br />ни пишете!</p>
      <form onSubmit={submit} aria-labelledby="form-title" aria-busy={busy}>
        <h2 id="form-title">Контактирајте нè</h2>
        <label htmlFor="name">Име</label>
        <input id="name" name="name" autoComplete="name" maxLength={120} placeholder="Твоето име тука" required />
        <label htmlFor="email">Email</label>
        <input type="email" id="email" name="email" autoComplete="email" maxLength={254} placeholder="Твојот емаил тука" required />
        <label htmlFor="message">Порака</label>
        <textarea id="message" name="message" maxLength={5000} placeholder="Твојата порака тука" required />
        <div hidden aria-hidden="true"><label htmlFor="website">Website</label><input id="website" name="website" tabIndex={-1} autoComplete="off" /></div>
        <button type="submit" disabled={busy}>{busy ? 'Се испраќа…' : 'поднеси'}</button>
        {notice && <span role={sent ? 'status' : 'alert'}>{notice}</span>}
      </form>
    </main>
  )
}
