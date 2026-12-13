import React from 'react'

export default function Footer() {
  return (
    <footer>
      <section id="about">
        <a className="logo" href="./index.html" aria-label="rem">
          <svg viewBox="0 0 80 44" aria-hidden="true">
            <text x="0" y="35" fontFamily="Arial, sans-serif" fontSize="44" fontWeight="700" fill="currentColor">rem</text>
          </svg>
        </a>
        <p lang="en">More Comfortable.<br />More Classy.</p>
      </section>
      <nav aria-label="Подножје">
        <section><h3><a href="./index.html">Дома</a></h3>
          <a href="./about.html">За нас</a><a href="./management/index.html">Услуги</a><a href="./contact.html#form-title">Контакт</a>
        </section>
        <section id="properties"><h3>Недвижности</h3>
          <span>Имот за краток престој</span><span>Имот за долг престој</span><span>Купопродажба на имот</span>
        </section>
        <section id="management"><h3>Менаџирање</h3>
          <span>Реновирање</span><span>Чистење</span><span>Одржување</span><span>Други услуги</span>
        </section>
      </nav>
      <div className="legal" lang="en">
        <small>© 2022 rem. All rights reserved</small>
        <span>Terms of Service</span><span>Policy service</span><span>Cookie Policy</span><span>Partners</span>
      </div>
    </footer>
  )
}
