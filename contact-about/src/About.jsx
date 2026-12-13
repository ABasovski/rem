import React from 'react'

export default function About() {
  return (
    <main className="about-page">
      <section className="profile founder">
        <div className="copy">
          <h1>За нас</h1>
          <h2>Кои сме ние?</h2>
          <p>REM е вашиот доверлив партнер за недвижности, кој нуди професионални решенија приспособени на вашите потреби.</p>
        </div>
        <figure>
          <img src="filip.jpg" alt="Филип Крстевски" />
          <figcaption>Филип Крстевски<span lang="en">founder</span></figcaption>
        </figure>
      </section>
      <svg className="ribbon" viewBox="0 0 1510 354" preserveAspectRatio="none" aria-hidden="true">
        <defs>
          <linearGradient id="blue">
            <stop stopColor="#010109"/>
            <stop offset=".385" stopColor="#050731"/>
            <stop offset=".6" stopColor="#224cae"/>
            <stop offset=".78" stopColor="#5188df"/>
            <stop offset="1" stopColor="#86b0eb"/>
          </linearGradient>
        </defs>
        <path fill="url(#blue)" d="M0 0H704a80 80 0 0 1 80 80 79 79 0 0 0 79 79H1510V354H809a60 60 0 0 1-60-60 60 60 0 0 0-60-60H0Z"/>
      </svg>
      <section className="profile sales">
        <figure>
          <img src="alina.jpg" alt="Алина Христовска" />
          <figcaption>Алина Христовска<span lang="en">Sales manager</span></figcaption>
        </figure>
        <div className="copy">
          <h2>Кои сме ние?</h2>
          <p>REM е вашиот доверлив партнер за недвижности, кој нуди професионални решенија приспособени на вашите потреби.</p>
          <a className="contact" href="./contact.html#form-title">Контактирај нè</a>
        </div>
      </section>
    </main>
  )
}
