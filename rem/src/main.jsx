import Header from '../shared/Header.jsx';
import { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { featuredApartments } from './featured-apartments.js';
import { apartments } from './apartments.js';
import { ApartmentDetails, Listing, listingHref, listingUrl } from './properties.jsx';
import '../styles.css';
import { loadApartments } from '../shared/supabase';

const aboutApartment = './about.html';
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
  return <a className="wordmark" href="./index.html" aria-label="REM — недвижности">rem</a>;
}

function PropertyLinks() {
  return propertyLinks.map(([value, label]) => <a key={value} href={listingUrl + '?stay=' + value}>{label}</a>);
}

function ServiceButtons({ onInquiry }) {
  return services.map(service => (
    <button key={service} type="button" onClick={() => onInquiry(service)}>{service}</button>
  ));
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
            <a className="footer-title" href="./index.html">Дома</a>
            <a href={aboutApartment}>За нас</a>
            <a href='./management/index.html'>Услуги</a>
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

listingQuery.delete('apartment');

function App() {
  const [records, setRecords] = useState([...apartments, ...featuredApartments.map(item => ({ ...item, catalog_visible: false }))]);
  const [catalogError, setCatalogError] = useState(false);
  const apartment = records.find(item => item.id === requestedApartment);
  useEffect(() => {
    let live = true;
    loadApartments().then(data => { if (live) setRecords(data); }).catch(() => { if (live) setCatalogError(true); });
    return () => { live = false; };
  }, []);
  const [inquiry] = useState(null);
  const setInquiry = subject => { location.href = './contact.html?subject=' + encodeURIComponent(subject) + '#form-title'; };
  const [information, setInformation] = useState(null);

  useEffect(() => {
    if (apartment) document.title = apartment.name + ' | REM';
    document.getElementById(location.hash.slice(1))?.scrollIntoView();
  }, [apartment?.name]);

  return (
    <>
      <a className="skip-link" href="#main">До содржината</a>
      <Header />
      <main id="main">
        {catalogError && <p role="status" style={{padding:16,background:"#faf6e9"}}>Прикажани се зачуваните апартмани. Новите огласи моментално не се достапни.</p>}
        {apartment
          ? <ApartmentDetails apartment={apartment} backUrl={listingHref(listingQuery)} onInquiry={setInquiry} />
          : <Listing records={records.filter(item => item.catalog_visible !== false)} initialQuery={listingQuery} missingApartment={Boolean(requestedApartment)} />}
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
