'use strict';

// Canonical Macedonian copy and its English translation, shared by static and dynamic UI.
(() => {
  const copy = {
    'Прескокни до содржината': 'Skip to content',
    'REM — Дома': 'REM — Home',
    'Главна навигација': 'Main navigation',
    'Отвори навигација': 'Open navigation',
    'Затвори навигација': 'Close navigation',
    'Недвижности': 'Properties',
    'Најди имот': 'Find a property',
    'Понуди имот': 'List your property',
    'Менаџирање': 'Management',
    'Одржување': 'Maintenance',
    'Чистење': 'Cleaning',
    'Реновирање': 'Renovation',
    'За нас': 'About us',
    'Повеќе за нас': 'More about us',
    'Започни': 'Get started',
    'Домот е': 'Home matters',
    'најважен.': 'most.',
    'Биди спокоен во секое време.': 'Peace of mind, every day.',
    'Одговорноста е наша.': 'We take care of the rest.',
    '// Издвоени недвижности': '// Featured properties',
    '// Издвоени': '// Featured',
    '// Издвоена недвижност': '// Featured property',
    'Истражете ги нашите': 'Explore our',
    'издвоени недвижности': 'featured properties',
    '6 соби': '6 rooms',
    '3 бањи': '3 bathrooms',
    'REM во бројки': 'REM in numbers',
    'Продадени станови': 'Apartments sold',
    'побрзо од очекувано': 'sooner than expected',
    'Сопственици што ни': 'Owners who trust us',
    'го доверија имотот': 'with their property',
    'Имоти под наш': 'Properties under our',
    'менаџмент': 'management',
    'Имоти целосно': 'Properties fully',
    'реновирани од нас': 'renovated by us',
    'Зошто REM?': 'Why REM?',
    'Во': 'At',
    'REM е вашиот центар за управување во светот на недвижностите, кој ги обединува професионалноста, довербата и современиот пристап.': 'REM is your real estate management partner, bringing together professionalism, trust and a modern approach.',
    'продажба, изнајмување и управување со недвижности, приспособени на вашите потреби. Со транспарентна комуникација и посветеност, го правиме секој чекор од процесот поедноставен и посигурен. Нашата цел е да ви помогнеме да го пронајдете вистинскиот простор за живот, работа или инвестиција.': 'property sales, rentals and management tailored to your needs. Through clear communication and dedication, we make every step simpler and more secure. Our aim is to help you find the right space to live, work or invest.',
    'Контактирајте нè': 'Contact us',
    'Дали сонуваш за твојот': 'Dreaming of your',
    'вистински дом?': 'perfect home?',
    'сме тука за да го претвориме тој сон во реалност без стрес. Те водиме низ секој чекор од наоѓање на вистинскиот простор што одговара на твојот живот, до целосна правна и техничка сигурност. Твое е само да го замислиш домот, а ние се грижиме да го отклучиш.': 'we are here to make that dream a reality, without the stress. We guide you through every step, from finding a space that fits your life to handling the legal and technical details. Imagine your home, and we will take care of the rest.',
    'Услуги за недвижности': 'Real estate services',
    'прилагодени за вас': 'tailored to you',
    'Услуги': 'Services',
    'Станбени недвижности': 'Residential properties',
    'Управување со имот': 'Property management',
    'Купопродажба на недвижности': 'Property sales',
    'Станбени': 'Residential',
    'недвижности': 'properties',
    'Управување': 'Property',
    'со имот': 'management',
    'на имот': 'management',
    'Купопродажба на': 'Buying and selling',
    'Купопродажба': 'Property sales',
    'Погледни': 'Explore',
    'Често поставувани': 'Frequently asked',
    'прашања': 'questions',
    'ако имате прашања што сакате да ги поставите,': 'If there is anything you would like to ask,',
    'ние ќе ви одговориме на сите.': 'we are here to answer your questions.',
    'Што сè опфаќа целосното управување со имот во REM?': 'What does full property management at REM include?',
    'Целосното управување значи дека ние ја преземаме секоја обврска наместо вас — од подготовка на просторот и селекција на проверени закупци или гости, до редовно чистење, техничко одржување, плаќање сметки и тековна комуникација. Вие добивате редовни извештаи и сигурен приход, без никаков секојдневен ангажман.': 'Full management means we take care of every responsibility, from preparing your space and selecting tenants or guests to regular cleaning, maintenance, bills and ongoing communication. You receive regular reports and rental income without the day-to-day work.',
    'На кои локации работи REM?': 'Where does REM operate?',
    'За достапните локации и недвижности, испратете ни барање со посакуваната локација. Ќе ви помогнеме да ја пронајдете услугата што одговара на вашите потреби.': 'Send us an enquiry with your preferred location to find out about available properties and service areas. We will help you find the service that fits your needs.',
    'Како се формираат цените и провизиите за вашите услуги?': 'How are your prices and fees determined?',
    'Цената зависи од видот на услугата, имотот и обемот на ангажманот. Подгответе барање со вашите потреби за индивидуална понуда.': 'Pricing depends on the service, the property and the scope of work. Send us your requirements for a personalised quote.',
    'Какви дополнителни услуги нудите покрај посредувањето и менаџментот?': 'What other services do you offer besides brokerage and management?',
    'Покрај посредувањето и управувањето со имот, можете да се информирате за реновирање, чистење, одржување и rent a car услуги.': 'Alongside brokerage and property management, you can ask us about renovation, cleaning, maintenance and car rental services.',
    'Искуства': 'Stories',
    'од клиенти': 'from our clients',
    'Имам стан во Центар што го издавам, но со моето работно време едноставно немав капацитет да се занимавам со чистење по секој гостин, предавање клучеви и ситни поправки. Откако го препуштив на тимот на REM, буквално немам ниту еден повик или обврска.': 'I rent out an apartment in the city centre, but my working hours left me no time to handle cleaning after guests, key handovers and small repairs. Since handing it over to REM, I no longer have to deal with the calls or daily tasks.',
    'Живеам во Германија веќе три години и станот во Карпош ми стоеше празен од страв да не го дадам на погрешни луѓе. REM го презема целиот процес го подготвија просторот, најдоа сериозни закупци и го средија целиот договор. Сега имам сигурен месечен приход и мирна глава, знаејќи дека некој на терен редовно го контролира имотот.': 'I have lived in Germany for three years, and my apartment in Karposh stood empty because I was worried about finding the right tenants. REM handled everything: preparing the property, finding tenants and arranging the agreement. I now receive monthly rental income and have peace of mind knowing someone checks the property regularly.',
    'Најмногу ми значи што во REM сè е на едно место. Кога ми доаѓаат деловни партнери или гости од странство, тие се грижат и за подготовката на апартманот и за rent-a-car превозот од аеродром. Ретко се наоѓа тим што вака детално ја презема одговорноста од почеток до крај.': 'What I value most is having everything in one place at REM. When business partners or guests visit from abroad, they prepare the apartment and arrange car rental for the airport journey. It is rare to find a team that handles every detail from start to finish.',
    'Владимир Андонов': 'Vladimir Andonov',
    'Марко Јовановски': 'Marko Jovanovski',
    'Дијана Ставрова': 'Dijana Stavrova',
    '5 од 5 ѕвезди': '5 out of 5 stars',
    '4 од 5 ѕвезди': '4 out of 5 stars',
    'Дома': 'Home',
    'Други услуги': 'Other services',
    'Имот за краток': 'Property for short',
    'Имот за долг': 'Property for long',
    'престој': 'stays',
    'Контакт': 'Contact',
    'Затвори': 'Close',
    'Заинтересиран/а сум': 'I am interested',
    '// Твојот следен чекор': '// Your next step',
    'Кажете ни каков простор барате.': 'Tell us what kind of space you are looking for.',
    'Кажете ни нешто повеќе за вашиот имот.': 'Tell us a little more about your property.',
    'Кажете ни каков простор или услуга барате.': 'Tell us what kind of space or service you need.',
    'Име и презиме': 'Full name',
    'Е-пошта': 'Email',
    'Телефон': 'Phone',
    '(незадолжително)': '(optional)',
    'Вашето барање': 'Your enquiry',
    'Контактот наскоро ќе биде достапен. Дотогаш можете да го подготвите и преземете вашето барање.': 'Contact details will be available soon. For now, you can prepare and download your enquiry.',
    'Подготви барање': 'Prepare enquiry',
    'Вашето барање е подготвено. Преземете го и зачувајте го за подоцна. Барањето не е испратено.': 'Your enquiry is ready to download and save for later. It has not been sent.',
    'Преземи барање ↓': 'Download enquiry ↓',
    'Барањето ќе се отвори во вашата апликација за е-пошта, од каде што можете да го испратите.': 'Your enquiry will open in your email app, where you can send it.',
    'Продолжи кон е-пошта': 'Continue to email',
    'Во ред': 'OK',
    'Најавување': 'Sign in',
    'Најавувањето ќе биде достапно наскоро.': 'Sign-in will be available soon.',
    'Информациите ќе бидат достапни наскоро.': 'This information will be available soon.',
    'Заинтересиран/а сум за:': 'I am interested in:',
    'Сакам да понудам имот.': 'I would like to list a property.',
    'Локација:': 'Location:',
    'Површина:': 'Area:',
    'REM — Барање': 'REM — Enquiry',
    'REM — Домот е најважен.': 'REM — Home matters most.',
    'REM — продажба, изнајмување и управување со недвижности. Пронајдете го вашиот вистински дом.': 'REM — property sales, rentals and management. Find the home that is right for you.',
    'Спална соба со кремаст кревет и поглед кон градина': 'Bedroom with a cream bed and garden views',
    'Светла луксузна дневна соба со големи прозорци': 'Bright luxury living room with large windows',
    'Модерна дневна соба со заоблен беж кауч': 'Modern living room with a curved beige sofa',
    'Пространа тераса со панорамски поглед кон Скопје на зајдисонце': 'Spacious terrace with panoramic sunset views of Skopje',
    'Дневна соба со сив кауч и балкон со поглед кон планина': 'Living room with a grey sofa and a balcony overlooking the mountains',
    'Отворена балконска врата со поглед кон зелените ридови': 'Open balcony door overlooking green hills',
    'Современа семејна куќа': 'Contemporary family home',
    'Куќа опкружена со зеленило': 'House surrounded by greenery',
    'Модерна станбена зграда': 'Modern apartment building',
    'Посредување при издавање имот': 'Property rental brokerage',
    'Професионално чистење': 'Professional cleaning',
    'Уреден апартман': 'Furnished apartment',
    'Клучеви од нов дом': 'Keys to a new home',
    'Осветлени станбени згради': 'Illuminated apartment buildings',
    'Детал од модерна фасада': 'Modern facade detail',
    'Автомобил на пат низ есенска шума': 'Car on a road through an autumn forest',
    'Бел автомобил на пат': 'White car on the road',
    'Црн автомобил за изнајмување': 'Black rental car',
  };

  Object.assign(copy, {
  "До содржината": "Skip to content",
  "Број на соби": "Bedrooms",
  "Сите": "All",
  "1 спална": "1 bedroom",
  "2 спални": "2 bedrooms",
  "3 спални": "3 bedrooms",
  "Локација": "Location",
  "Скопје": "Skopje",
  "Тип на имот": "Property type",
  "Апартман": "Apartment",
  "Пронајдени апартмани:": "Apartments found:",
  "Скопје, Северна Македонија": "Skopje, North Macedonia",
  "спални": "bedrooms",
  "спална": "bedroom",
  "бања": "bathroom",
  "бањи": "bathrooms",
  "соби": "rooms",
  "Имот за краток престој": "Short-stay property",
  "Имот за долг престој": "Long-stay property",
  "Купопродажба на имот": "Property sales",
  "Контактирај нè": "Contact us",
  "Име": "Name",
  "Порака": "Message",
  "Подгответе нацрт во вашата апликација за е-пошта.": "Prepare a draft in your email app.",
  "Отвори нацрт": "Open draft",
  "‹ Сите недвижности": "‹ All properties",
  "Карактеристики": "Features",
  "Категорија": "Category",
  "Краток престој": "Short stay",
  "Долг престој": "Long stay",
  "Имоти под наш менаџмент": "Properties under our management",
  "Продадени станови побрзо од очекувано": "Apartments sold sooner than expected",
  "Имоти целосно реновирани од нас": "Properties fully renovated by us",
  "Сопственици што ни го доверија имотот": "Owners who trust us with their property",
  "Резервирај": "Enquire about booking",
  "Резервирај возило →": "Enquire about a vehicle →",
  "Ти треба и возило додека си во Скопје?": "Need a vehicle during your stay in Skopje?",
  "Комбинирај го својот апартман со нашата Rent a Car услуга": "Combine your apartment with our car rental service",
  "и добиј комплетно логистичко решение за твоето патување.": "for a complete travel solution.",
  "Дали сонуваш за твојот вистински дом?": "Dreaming of your perfect home?",
  "Стапете во контакт": "Get in touch",
  "Ќе ни биде драго да": "We would love to",
  "ни пишете!": "hear from you!",
  "поднеси": "Submit",
  "Кои сме ние?": "Who are we?",
  "REM е вашиот доверлив партнер за недвижности, кој нуди професионални решенија приспособени на вашите потреби.": "REM is your trusted real estate partner, providing professional solutions tailored to your needs.",
  "Филип Крстевски": "Filip Krstevski",
  "Алина Христовска": "Alina Hristovska",
  "Целосно управување": "Complete management",
  "со вашиот имот": "of your property",
  "Ослободете се од секојдневните оперативни обврски со REM Management. Од темелно": "Let REM Management handle your day-to-day property responsibilities. From thorough",
  "реновирање и техничко одржување до професионално чистење, се грижиме за сѐ на едно": "renovation and maintenance to professional cleaning, we take care of everything in one",
  "место, за вашиот имот да ја зачува и зголеми својата вредност.": "place, helping your property retain and enhance its value.",
  "Редовна грижа и техничко": "Regular care and technical",
  "одржување за вашиот имот, со": "maintenance for your property, with",
  "брза и сигурна поддршка.": "prompt, dependable support.",
  "Дознај повеќе": "Learn more",
  "Професионално чистење за": "Professional cleaning for a",
  "чист, уреден и пријатен": "clean, tidy and welcoming",
  "простор во секое време.": "space at all times.",
  "Модернизација и подобрување на": "Modernisation and improvements to",
  "просторот со решенија": "your space, with solutions",
  "приспособени на вашите потреби.": "tailored to your needs.",
  "Ако имате прашања што сакате да ги поставите,": "If there is anything you would like to ask,",
  "Што сѐ опфаќа целосното управување со имот во REM?": "What does full property management at REM include?",
  "За да проверите дали услугата е достапна за вашиот имот, наведете ги градот и населбата во вашето барање до REM.": "Include your city and neighbourhood in your enquiry to check service availability for your property.",
  "Како се формираат цените и провизиите за вашите услуги?": "How are your prices and fees determined?",
  "За понуда наведете ја големината на имотот, неговата состојба, кои услуги ви се потребни и колку често.": "For a quote, tell us the size and condition of your property, which services you need and how often.",
  "Какви дополнителни услуги нудите покрај посредувањето и менаџментот?": "What other services do you offer besides brokerage and management?",
  "Може да изберете редовно техничко одржување, професионално чистење или реновирање на просторот.": "Choose regular maintenance, professional cleaning or renovation of your space.",
  "Твоето име тука": "Your name",
  "Твојот емаил тука": "Your email",
  "Твојата порака тука": "Your message",
  "Пораката не е испратена. Формата сè уште не е поврзана со сервер.": "Your message has not been sent. This form is not connected to a server yet.",
  "Недвижности | REM": "Properties | REM",
  "Имот | REM": "Property | REM",
  "Контакт | rem": "Contact | REM",
  "Контакт | REM": "Contact | REM",
  "За нас | rem": "About us | REM",
  "За нас | REM": "About us | REM",
  "Целосно управување со вашиот имот | REM Management": "Full property management | REM Management",
  "Нудиме професионални решенија приспособени на вашите потреби. Од изборот на имот до неговото одржување, нашиот тим ве води низ секој чекор.": "We provide professional solutions tailored to your needs. From choosing a property to its maintenance, our team guides you through every step.",
  "Во REM сме тука за да го претвориме тој сон во реалност без стрес. Те водиме низ секој чекор од наоѓање на вистинскиот простор што одговара на твојот живот, до целосна правна и техничка сигурност. Твое е само да го замислиш домот, ние се грижиме да го отклучиш.": "At REM, we help make that dream a reality without the stress. We guide you from finding the right space for your life through the legal and technical details. Imagine your home, and we will help you unlock it.",
  "Модерно уреден апартман со топли дрвени детали и пространа спална соба. Топлата светлина и неутралните тонови создаваат пријатен простор за престој.": "A modern apartment with warm wooden details and a spacious bedroom. Warm lighting and neutral tones create a welcoming space."
});

  Object.assign(copy, {
  "Дневната и трпезаријата се поврзани во отворен простор со високи прозорци и меки, природни тонови.": "The living and dining areas form an open space with tall windows and soft, natural tones.",
  "Модерно уреден апартман со топли дрвени детали и пространа спална соба. Топлата светлина и неутралните тонови создаваат пријатен простор за престој.": "A modern apartment with warm wooden details and a spacious bedroom. Warm lighting and neutral tones create a welcoming space.",
  "Компактен апартман со светол дневен простор и одделна трпезарија.": "A compact apartment with a bright living area and a separate dining room.",
  "Дуплекс со отворена кујна и скали до горното ниво.": "A duplex with an open kitchen and stairs to the upper level.",
  "Големите прозорци го отвораат дневниот простор кон градот и внесуваат попладневна светлина.": "Large windows open the living space to the city and bring in afternoon light.",
  "Апартман со поглед на градските светла од дневната зона.": "An apartment with views of the city lights from the living area.",
  "Семеен апартман со пространа софа и светла дневна соба.": "A family apartment with a spacious sofa and a bright living room.",
  "Дневна соба со топли дрвени детали и удобно катче за седење.": "A living room with warm wooden details and a comfortable sitting area.",
  "Мирни природни тонови и дневен простор со поглед кон зеленило.": "Calm natural tones and a living space overlooking greenery.",
  "Простран дневен простор со светли ѕидови и неутрален мебел.": "A spacious living area with light walls and neutral furniture.",
  "Отворен распоред со поврзани дневна и трпезариска зона.": "An open layout connecting the living and dining areas.",
  "Светол апартман со удобен дневен простор и издвоено место за јадење.": "A bright apartment with a comfortable living area and a separate dining space.",
  "Удобен распоред со простор за седење покрај прозорците.": "A comfortable layout with seating beside the windows.",
  "Бутик апартман со дрвени детали и внимателно избран мебел.": "A boutique apartment with wooden details and carefully chosen furnishings.",
  "Светол дневен простор со големи прозорци и поглед кон околината.": "A bright living area with large windows and views of the surroundings.",
  "Отворен дневен простор со нагласени архитектонски детали.": "An open living space with distinctive architectural details.",
  "Апартман со приватен двор и светла спална соба.": "An apartment with a private courtyard and a bright bedroom.",
  "Спална соба во топли тонови со меко амбиентално осветлување.": "A bedroom in warm tones with soft ambient lighting.",
  "Отворена кујна што се надоврзува на дневниот простор.": "An open kitchen adjoining the living space.",
  "Дневен простор со големи стаклени површини и отворен поглед.": "A living space with large windows and open views.",
  "Современ дом со надворешен простор и уредено зеленило.": "A contemporary home with outdoor space and landscaped greenery."
});

  const normalise = value => value.trim().replace(/\s+/g, ' ');
  const reverse = new Map(Object.entries(copy).map(([mk, en]) => [en, mk]));
  const originals = new WeakMap();
  const attributes = new WeakMap();
  let language = 'mk';
  try { if (localStorage.getItem('rem.homepage.language') === 'en') language = 'en'; } catch { /* Local files/private browsing may disallow storage. */ }
  const roots = new Set([document.body]);
  const toggles = new Set();
  const bound = new WeakSet();
  const originalTitle = document.title;
  const description = document.querySelector('meta[name="description"]');
  const originalDescription = description?.content;
  const translatedAttributes = ['aria-label', 'alt', 'placeholder', 'title'];

  function english(value) {
    const key = normalise(value);
    if (copy[key]) return copy[key];
    // Accessible gallery/card descriptions combine an existing label and image caption.
    if (key.includes(' — ')) {
      const parts = key.split(' — ');
      if (parts.some(part => copy[part])) return parts.map(part => copy[part] || part).join(' — ');
    }
    if (key.startsWith('Илустративна фотографија за ')) return key.replace('Илустративна фотографија за ', 'Illustrative photograph for ');
    if (key.startsWith('Илустративна недвижност од почетната страница. Прикажана цена: ')) return key.replace('Илустративна недвижност од почетната страница. Прикажана цена: ', 'Illustrative property from the homepage. Displayed price: ').replace('Контактирајте го REM за повеќе информации.', 'Contact REM for more information.');
    if (key.startsWith('Погледни ')) return key.replace('Погледни ', 'View ').replace(' со тераса', ' with terrace').replace(' со поглед', ' with a view').replace(' долари за m²', ' dollars per m²');
    return null;
  }
  function translateValue(value, previous) {
    let original = previous && (value === previous.rendered || value === previous.original) ? previous.original : value;
    const en = english(original);
    if (en === null) return null;
    const rendered = language === 'mk' ? original : original.match(/^\s*/)[0] + en + original.match(/\s*$/)[0];
    return { original, rendered };
  }
  function translateText(node) {
    if (node.parentElement?.closest('script, style, textarea, .language-toggle')) return;
    const result = translateValue(node.nodeValue, originals.get(node));
    if (!result) return;
    originals.set(node, result);
    if (node.nodeValue !== result.rendered) node.nodeValue = result.rendered;
  }
  function translateAttribute(element, name) {
    if (!element.hasAttribute(name) || element.matches('.language-toggle')) return;
    const stored = attributes.get(element) || {};
    const result = translateValue(element.getAttribute(name), stored[name]);
    if (!result) return;
    attributes.set(element, { ...stored, [name]: result });
    if (element.getAttribute(name) !== result.rendered) element.setAttribute(name, result.rendered);
  }
  function translateTree(root) {
    if (root.nodeType === Node.TEXT_NODE) { translateText(root); return; }
    if (root.nodeType === Node.DOCUMENT_FRAGMENT_NODE) { root.childNodes.forEach(translateTree); return; }
    if (root.nodeType !== Node.ELEMENT_NODE) return;
    [root, ...root.querySelectorAll('*')].forEach(element => translatedAttributes.forEach(name => translateAttribute(element, name)));
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) translateText(walker.currentNode);
  }
  function t(value) { return language === 'en' ? (english(value) || value) : (reverse.get(normalise(value)) || value); }
  function setLanguage(next) {
    language = next === 'en' ? 'en' : 'mk';
    document.documentElement.lang = language;
    roots.forEach(translateTree);
    document.title = t(originalTitle);
    if (description) description.content = t(originalDescription);
    toggles.forEach(toggle => {
      toggle.querySelector('span').textContent = language.toUpperCase();
      toggle.setAttribute('aria-label', language === 'mk' ? 'Switch to English' : 'Промени на македонски');
      toggle.title = language === 'mk' ? 'Switch to English' : 'Промени на македонски';
    });
    try { localStorage.setItem('rem.homepage.language', language); } catch { /* Preference remains active for this page. */ }
    window.dispatchEvent(new Event('resize'));
  }
  const observer = new MutationObserver(records => records.forEach(record => {
    if (record.type === 'characterData') translateText(record.target);
    else if (record.type === 'attributes') translateAttribute(record.target, record.attributeName);
    else record.addedNodes.forEach(translateTree);
  }));
  function registerRoot(root) {
    roots.add(root);
    observer.observe(root, { subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:translatedAttributes });
    root.querySelectorAll('.language-toggle').forEach(toggle => {
      toggles.add(toggle);
      if(!bound.has(toggle)) {bound.add(toggle);toggle.addEventListener('click',()=>setLanguage(language==='mk'?'en':'mk'));}
    });
    setLanguage(language);
  }
  window.REM_I18N = { t, setLanguage, registerRoot, get language() { return language; } };
  registerRoot(document.body);
})();
