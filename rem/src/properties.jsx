import { useLayoutEffect, useRef, useState } from 'react';
import { apartments, city, stays } from './apartments.js';

const filters = [
  ['rooms', 'Број на соби', [['1', '1 спална'], ['2', '2 спални'], ['3', '3 спални']]],
  ['location', 'Локација', [['skopje', 'Скопје']]],
  ['type', 'Тип на имот', [['apartment', 'Апартман']]],
];
const vehicles = [
  ['Honda for Two Person', 'HONDA FOR', 'TWO PERSON'],
  ['Honda Family', 'HONDA FAMILY'],
  ['Honda Premium', 'HONDA', 'PREMIUM'],
];
const statistics = [
  ['47%', 'Имоти под наш менаџмент'],
  ['38%', 'Продадени станови побрзо од очекувано'],
  ['77%', 'Имоти целосно реновирани од нас'],
  ['100%', 'Сопственици што ни го доверија имотот'],
];

export const listingUrl = './properties.html';

export function listingHref(query) {
  return query.size ? (query.has('apartment') ? './property.html' : listingUrl) + '?' + query : listingUrl;
}

function Photo({ tile, sheet = 'apartments', label, image }) {
  const [columns, rows] = sheet === 'apartments' ? [4, 3] : [2, 2];
  const x = (tile % columns) * 100 / (columns - 1);
  const y = Math.floor(tile / columns) * 100 / (rows - 1);

  return (
    <div
      className={'photo ' + sheet}
      style={{ '--x': x + '%', '--y': y + '%', ...(image ? { backgroundImage: `url(${image})`, backgroundSize: 'cover', backgroundPosition: 'center' } : {}) }}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    />
  );
}

function ApartmentPhoto({ apartment }) {
  const frameRef = useRef(null);

  useLayoutEffect(() => {
    const frame = frameRef.current;

    function updateShift() {
      const { top, height } = frame.getBoundingClientRect();
      const viewportHeight = window.innerHeight;
      // Track the frame from its first appearance to its exit above the viewport.
      const progress = Math.min(1, Math.max(0, (viewportHeight - top) / (viewportHeight + height)));
      frame.style.setProperty('--photo-shift', (progress * 16 - 8) + '%');
    }

    updateShift();
    window.addEventListener('scroll', updateShift, { passive: true });
    window.addEventListener('resize', updateShift);
    return () => {
      window.removeEventListener('scroll', updateShift);
      window.removeEventListener('resize', updateShift);
    };
  }, []);

  return (
    <div className="apartment-photo relative overflow-hidden" ref={frameRef}>
      <Photo tile={apartment.tile} image={apartment.image} label={'Илустративна фотографија за ' + apartment.name} />
    </div>
  );
}

function Facts({ bedrooms, bathrooms, area, rooms }) {
  return (
    <>
      <span>{rooms ?? bedrooms} {rooms ? 'соби' : bedrooms === 1 ? 'спална' : 'спални'}</span>
      <span>{bathrooms} {bathrooms === 1 ? 'бања' : 'бањи'}</span>
      <span>{area}m²</span>
    </>
  );
}

function PropertyCard({ apartment, query }) {
  const link = new URLSearchParams(query);
  link.set('apartment', apartment.id);

  return (
    <a className="property-card block min-w-0 bg-white no-underline" href={listingHref(link)}>
      <Photo tile={apartment.tile} image={apartment.image} />
      <div className="property-copy">
        <p>Апартман</p>
        <h2>{apartment.name}</h2>
        {apartment.price != null && <p>{Number(apartment.price).toLocaleString()} €</p>}
        <p>{apartment.location || city}</p>
        <div className="card-facts flex flex-wrap justify-around"><Facts {...apartment} /></div>
      </div>
    </a>
  );
}

export function Listing({ initialQuery, missingApartment, records = apartments }) {
  const locationKey = apartment => !apartment.location || /скопје|skopje/i.test(apartment.location) ? 'skopje' : apartment.location;
  const listingFilters = filters.map(([name, label, options]) => [name, label,
    name === 'rooms' ? [...new Set([1, 2, 3, ...records.map(record => record.bedrooms)])].sort((a,b) => a-b).map(count => [String(count), `${count} спални`]) :
    name === 'location' ? [...new Map(records.map(record => [locationKey(record), record.location || city])).entries()] : options
  ]);
  const [query, setQuery] = useState(() => {
    const validQuery = new URLSearchParams(initialQuery);
    for (const [name, , options] of filters) {
      if (name === 'rooms' && Number(validQuery.get(name)) >= 1 && Number(validQuery.get(name)) <= 20) continue;
      if (name === 'location' && (validQuery.get(name) || '').length <= 200) continue;
      if (!options.some(([value]) => value === validQuery.get(name))) validQuery.delete(name);
    }
    if (!Object.hasOwn(stays, validQuery.get('stay'))) validQuery.delete('stay');
    return validQuery;
  });

  const rooms = query.get('rooms');
  const stay = query.get('stay');
  const matches = records.filter(apartment =>
    (!rooms || apartment.bedrooms === Number(rooms)) && (!stay || apartment.stay === stay) && (!query.get('location') || locationKey(apartment) === query.get('location')),
  );

  function changeFilter(event) {
    const { name, value } = event.target;
    const next = new URLSearchParams(query);
    if (value) next.set(name, value);
    else next.delete(name);
    history.replaceState(null, '', location.pathname + (next.size ? '?' + next : ''));
    setQuery(next);
  }

  return (
    <>
      <h1 className="sr-only">Недвижности</h1>
      <div className="catalog grid min-h-[65vh] bg-navy">
        <aside className="sidebar" aria-label="Филтри за недвижности">
          <form className="filters grid" onSubmit={event => event.preventDefault()}>
            {listingFilters.map(([name, label, options]) => (
              <label key={name}>
                {label}
                <select name={name} value={query.get(name) ?? ''} onChange={changeFilter}>
                  <option value="">Сите</option>
                  {options.map(([value, option]) => <option key={value} value={value}>{option}</option>)}
                </select>
              </label>
            ))}
            {stay && <a className="clear-stay" href={listingUrl}>{stays[stay]} ×</a>}
          </form>
        </aside>
        <section className="catalog-content" aria-label="Апартмани">
          {missingApartment && <p className="mb-6">Апартманот не е пронајден. Разгледајте ги другите апартмани.</p>}
          <p className="sr-only" aria-live="polite">Пронајдени апартмани: {matches.length}</p>
          <div className="property-grid grid items-start">
            {matches.map(apartment => <PropertyCard key={apartment.id} apartment={apartment} query={query} />)}
            {matches.length === 0 && <p className="col-span-full">Нема апартмани за избраните филтри.</p>}
          </div>
        </section>
      </div>
    </>
  );
}

export function ApartmentDetails({ apartment, backUrl, onInquiry }) {
  return (
    <article className="bg-cream">
      <div className="detail-body">
        <section className="apartment-intro" aria-labelledby="apartment-title">
          <div className="detail-topline flex items-baseline justify-between gap-3">
            <p>Апартман</p>
            <a className="back" href={backUrl}>‹ Сите недвижности</a>
          </div>
          <div className="apartment-layout grid items-center">
            <ApartmentPhoto apartment={apartment} />
            <div className="apartment-copy">
              <h1 id="apartment-title">{apartment.name}</h1>
              <p className="location">{apartment.location || city}</p>
              <p className="description">{apartment.description}</p>
              <h2>Карактеристики</h2>
              <div className="detail-facts flex flex-wrap"><Facts {...apartment} /></div>
              <dl className="detail-meta flex flex-wrap">
                <div><dt>Тип на имот</dt><dd>Апартман</dd></div>
                <div><dt>Категорија</dt><dd>{stays[apartment.stay]}</dd></div>
              </dl>
              <button className="action" type="button" onClick={() => onInquiry(apartment.name)}>Контактирај нè</button>
            </div>
          </div>
        </section>
        <section className="stats grid grid-cols-4 text-center" aria-label="REM во бројки">
          {statistics.map(([value, label]) => <div key={value}><strong>{value}</strong><p>{label}</p></div>)}
        </section>
        <section className="detail-about grid items-start gap-5" id="about">
          <h2>Зошто REM?</h2>
          <div>
            <h3>REM е вашиот центар за управување во светот на недвижностите, кој ги обединува професионалноста, довербата и современиот пристап.</h3>
            <p>Нудиме професионални решенија приспособени на вашите потреби. Од изборот на имот до неговото одржување, нашиот тим ве води низ секој чекор.</p>
            <button className="action pink" type="button" onClick={() => onInquiry('Резервација — ' + apartment.name)}>Резервирај</button>
          </div>
        </section>
      </div>
      <section id="vehicles">
        <div className="vehicle-banner text-center text-white">
          <h2>Ти треба и возило додека си во Скопје?</h2>
          <p>Комбинирај го својот апартман со нашата Rent a Car услуга<br />и добиј комплетно логистичко решение за твоето патување.</p>
        </div>
        <div className="vehicle-grid grid grid-cols-3">
          {vehicles.map(([name, firstLine, secondLine], tile) => (
            <div key={name} className="vehicle-card flex flex-col items-start bg-navy text-white">
              <Photo tile={tile} sheet="extras" label={name} />
              <h3>{firstLine}{secondLine && <><br />{secondLine}</>}</h3>
              <button className="action pink" type="button" onClick={() => onInquiry('Возило — ' + name)}>Резервирај возило →</button>
            </div>
          ))}
        </div>
      </section>
      <section className="dream relative isolate overflow-hidden text-white">
        <div className="dream-image absolute inset-0 -z-10"><Photo tile={3} sheet="extras" /></div>
        <div className="dream-copy">
          <h2>Дали сонуваш за твојот вистински дом?</h2>
          <p>Во REM сме тука за да го претвориме тој сон во реалност без стрес. Те водиме низ секој чекор од наоѓање на вистинскиот простор што одговара на твојот живот, до целосна правна и техничка сигурност. Твое е само да го замислиш домот, ние се грижиме да го отклучиш.</p>
        </div>
      </section>
    </article>
  );
}
