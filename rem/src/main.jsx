import { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { apartments } from './apartments.js';
import { ApartmentDetails, Listing, listingHref, listingUrl } from './properties.jsx';
import '../styles.css';

const aboutApartment = './index.html?apartment=family-suite-limak';
const propertyLinks = [
  ['short', 'Имот за краток престој'],
  ['long', 'Имот за долг престој'],
  ['sale', 'Купопродажба на имот'],
];
const services = ['Реновирање', 'Чистење', 'Одржување'];
const policyCopy = {
  'Terms of Service': 'Условите за конкретен престој се потврдуваат при резервација.',
  'Policy service': 'За информации за услугите, користете го контактот во менито.',
  'Cookie Policy': 'Оваа страница не поставува колачиња.',
};

function Wordmark() {
  return <a className="wordmark" href={listingUrl} aria-label="REM — недвижности">rem</a>;
}

function PropertyLinks() {
  return propertyLinks.map(([value, label]) => <a key={value} href={listingUrl + '?stay=' + value}>{label}</a>);
}

function ServiceButtons({ onInquiry }) {
  return services.map(service => (
    <button key={service} type="button" onClick={() => onInquiry(service)}>{service}</button>
  ));
}

function Header({ aboutHref, onInquiry }) {
  const nav = useRef(null);

  useEffect(() => {
    function closeOtherMenus(event) {
      for (const menu of nav.current.querySelectorAll('details[open]')) {
        if (!menu.contains(event.target)) menu.open = false;
      }
    }
    document.addEventListener('click', closeOtherMenus);
    return () => document.removeEventListener('click', closeOtherMenus);
  }, []);

  function closeOnEscape(event) {
    if (event.key !== 'Escape') return;
    const menu = event.target.closest('details[open]');
    if (!menu) return;
    menu.open = false;
    menu.querySelector('summary').focus();
  }

  return (
    <header className="header relative z-2 flex items-center bg-navy text-white">
      <Wordmark />
      <nav className="primary-nav flex items-center" aria-label="Главно мени" ref={nav} onKeyDown={closeOnEscape}>
        <details className="nav-menu">
          <summary className="active">Недвижности</summary>
          <div className="nav-panel">
            <a href={listingUrl}>Сите недвижности</a>
            <PropertyLinks />
          </div>
        </details>
        <details className="nav-menu">
          <summary>Менаџирање</summary>
          <div className="nav-panel">
            <ServiceButtons onInquiry={subject => {
              nav.current.querySelector('details[open]').open = false;
              onInquiry(subject);
            }} />
          </div>
        </details>
        <a className="nav-link" href={aboutHref}>За нас</a>
      </nav>
      <button className="start pill ml-auto whitespace-nowrap" type="button" onClick={() => onInquiry('Општо прашање')}>Започни</button>
    </header>
  );
}

function Footer({ onInquiry, onInformation }) {
  return (
    <footer className="footer bg-navy">
      <div className="footer-content flex justify-between gap-7">
        <div>
          <Wordmark />
          <p>More Comfortable.<br />More Classy.</p>
        </div>
        <nav className="footer-nav grid" aria-label="Мени во подножјето">
          <div>
            <a className="footer-title" href={listingUrl}>Дома</a>
            <a href={aboutApartment + '#about'}>За нас</a>
            <a href={aboutApartment + '#vehicles'}>Услуги</a>
            <button type="button" onClick={() => onInquiry('Општо прашање')}>Контакт</button>
          </div>
          <div>
            <a className="footer-title" href={listingUrl}>Недвижности</a>
            <PropertyLinks />
          </div>
          <div>
            <span className="footer-title">Менаџирање</span>
            <ServiceButtons onInquiry={onInquiry} />
            <button type="button" onClick={() => onInquiry('Други услуги')}>Други услуги</button>
          </div>
        </nav>
      </div>
      <div className="footer-bottom flex flex-wrap items-baseline justify-between">
        <span>© 2022 rem. All rights reserved</span>
        <div className="flex flex-wrap">
          {Object.keys(policyCopy).map(title => (
            <button key={title} type="button" onClick={() => onInformation(title)}>{title}</button>
          ))}
          <button type="button" onClick={() => onInquiry('Партнерство')}>Partners</button>
        </div>
      </div>
    </footer>
  );
}

function Dialogs({ inquiry, information, onInquiryClose, onInformationClose }) {
  const inquiryDialog = useRef(null);
  const informationDialog = useRef(null);

  useEffect(() => {
    if (inquiry) inquiryDialog.current.showModal();
  }, [inquiry]);

  useEffect(() => {
    if (information) informationDialog.current.showModal();
  }, [information]);

  function composeDraft(event) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const body = fields.get('message') + '\n\n' + fields.get('name') + '\n' + fields.get('email');
    location.href = 'mailto:?subject=' + encodeURIComponent('REM — ' + inquiry)
      + '&body=' + encodeURIComponent(body);
  }

  return (
    <>
      <dialog className="modal bg-cream" ref={inquiryDialog} onClose={onInquiryClose} aria-labelledby="inquiry-title">
        <button className="close" type="button" aria-label="Затвори" onClick={() => inquiryDialog.current.close()}>×</button>
        <h2 id="inquiry-title">Контактирај нè</h2>
        <p>{inquiry}</p>
        <form onSubmit={composeDraft}>
          <label>Име<input name="name" required autoComplete="name" /></label>
          <label>Е-пошта<input name="email" type="email" required autoComplete="email" /></label>
          <label>Порака<textarea name="message" rows={4} required /></label>
          <p className="modal-note">Подгответе нацрт во вашата апликација за е-пошта.</p>
          <button className="action" type="submit">Отвори нацрт</button>
        </form>
      </dialog>
      <dialog className="modal bg-cream" ref={informationDialog} onClose={onInformationClose} aria-labelledby="information-title">
        <button className="close" type="button" aria-label="Затвори" onClick={() => informationDialog.current.close()}>×</button>
        <h2 id="information-title">{information}</h2>
        <p>{policyCopy[information]}</p>
      </dialog>
    </>
  );
}

const listingQuery = new URLSearchParams(location.search);
const requestedApartment = listingQuery.get('apartment');
const apartment = apartments.find(item => item.id === requestedApartment);
listingQuery.delete('apartment');

function App() {
  const [inquiry, setInquiry] = useState(null);
  const [information, setInformation] = useState(null);

  useEffect(() => {
    if (apartment) document.title = apartment.name + ' | REM';
    document.getElementById(location.hash.slice(1))?.scrollIntoView();
  }, []);

  return (
    <>
      <a className="skip-link" href="#main">До содржината</a>
      <Header aboutHref={apartment ? '#about' : aboutApartment + '#about'} onInquiry={setInquiry} />
      <main id="main">
        {apartment
          ? <ApartmentDetails apartment={apartment} backUrl={listingHref(listingQuery)} onInquiry={setInquiry} />
          : <Listing initialQuery={listingQuery} missingApartment={Boolean(requestedApartment)} />}
      </main>
      <Footer onInquiry={setInquiry} onInformation={setInformation} />
      <Dialogs
        inquiry={inquiry}
        information={information}
        onInquiryClose={() => setInquiry(null)}
        onInformationClose={() => setInformation(null)}
      />
    </>
  );
}

createRoot(document.getElementById('root')).render(<App />);
