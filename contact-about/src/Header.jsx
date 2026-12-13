import React, { useEffect, useRef } from 'react'
import '@fontsource-variable/manrope'
import './Header.css'

const groups = [
  {
    label: 'Недвижности',
    target: 'properties',
    items: [
      'Пронајди имот',
      'Понуди го твојот имот'
    ]
  },
  {
    label: 'Менаџирање',
    target: 'management',
    items: [
      'Одржување на имот',
      'Професионално чистење',
      'Реновирање'
    ]
  }
]

export default function Header({ about }) {
  const nav = useRef(null)

  useEffect(() => {
    function dismiss(event) {
      nav.current.querySelectorAll('details[open]').forEach(menu => {
        if (
          !menu.contains(event.target) ||
          event.target.closest('a')
        ) {
          menu.open = false
        }
      })
    }

    document.addEventListener('click', dismiss)
    document.addEventListener('focusin', dismiss)

    return () => {
      document.removeEventListener('click', dismiss)
      document.removeEventListener('focusin', dismiss)
    }
  }, [])

  function escape(event) {
    if (event.key !== 'Escape') return

    const menu = nav.current.querySelector('details[open]')

    if (menu) {
      menu.open = false
      menu.querySelector('summary').focus()
    }
  }

  return (
    <header className="glass-bar">

      {/* Logo */}

      <a className="logo" href="#/contact">
        rem
      </a>

      {/* Navigation */}

      <nav
        ref={nav}
        onKeyDown={escape}
        aria-label="Главно мени"
      >

        {/* Dropdown menus */}

        {groups.map(group => (
          <details
            key={group.target}
            name="navigation"
          >
            <summary>
              {group.label}
            </summary>

            <div>
              {group.items.map(item => (
                <a
                  key={item}
                  href="#/contact/form"
                >
                  {item}

                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 16 16"
                    fill="none"
                    aria-hidden="true"
                  >
                    <path
                      d="M2 8h11m-5-5 5 5-5 5"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>

                </a>
              ))}
            </div>

          </details>
        ))}

        {/* About us */}

        <a
          href="#/about"
          aria-current={about ? 'page' : undefined}
        >
          За нас
        </a>

      </nav>

      {/* Get started button */}

      <a
        className="start"
        href="#/contact/form"
      >
        Започни
      </a>

    </header>
  )
}