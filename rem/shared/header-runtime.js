const siteRoot = new URL('../', document.currentScript.src);
const href = path => new URL(path, siteRoot).href;
let localePromise;
function locale() {
  if (window.REM_I18N) return Promise.resolve(window.REM_I18N);
  return localePromise ||= new Promise(resolve => {
    const script = document.createElement('script');
    script.src = href('homepage/i18n.js');
    script.onload = () => resolve(window.REM_I18N);
    document.head.append(script);
  });
}
class SiteHeader extends HTMLElement {
  connectedCallback() {
    if (this.shadowRoot) return;
    const root = this.attachShadow({ mode: 'open' });
    root.innerHTML = template;
    const header = root.querySelector('.header');
    // Keep page contrast stable, including over mixed light/dark catalogue columns.
    const propertiesPage = location.pathname.endsWith('/properties.html');
    const contactPage = location.pathname.endsWith('/contact.html');
    header.dataset.theme = propertiesPage || contactPage ? 'dark' : 'light';
    if (contactPage) header.dataset.page = 'contact';
    const navigation = root.querySelector('.navigation');
    const mobile = root.querySelector('.mobile-toggle');
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const routes = { properties:'properties.html', maintenance:'management/index.html#maintenance', cleaning:'management/index.html#cleaning', renovation:'management/index.html#renovation', about:'about.html' };
    root.querySelector('.brand').href = href('index.html');
    root.querySelectorAll('[data-route]').forEach(link => { link.href = href(routes[link.dataset.route] || 'contact.html'); });
    root.querySelectorAll('[data-action]').forEach(button => button.addEventListener('click', () => { location.href = href(button.dataset.action === 'offer' ? 'contact.html?intent=offer#form-title' : 'contact.html#form-title'); }));
    const triggers = [...root.querySelectorAll('.nav-trigger')];
    function menu(trigger) { return root.getElementById(trigger.getAttribute('aria-controls')); }
    function close() {
      triggers.forEach(trigger => { trigger.setAttribute('aria-expanded','false'); menu(trigger).hidden = true; menu(trigger).inert = true; });
    }
    function closeMobile() { navigation.classList.remove('mobile-open'); mobile.setAttribute('aria-expanded','false'); close(); }
    function open(trigger, keyboard = false) {
      const expanded = trigger.getAttribute('aria-expanded') === 'true';
      close();
      if (expanded && !keyboard) return;
      const panel = menu(trigger);
      panel.hidden = false; panel.inert = false; trigger.setAttribute('aria-expanded','true');
      if (!reduced.matches) panel.animate([{opacity:0,transform:'translateY(-8px)'},{opacity:1,transform:'translateY(0)'}],{duration:400,easing:'cubic-bezier(.22,1,.36,1)'});
      if (keyboard) panel.querySelector('a,button')?.focus();
    }
    triggers.forEach(trigger => {
      trigger.addEventListener('click', () => open(trigger));
      trigger.addEventListener('keydown', event => { if(event.key === 'ArrowDown') {event.preventDefault();open(trigger,true);} });
    });
    mobile.addEventListener('click', () => { const opening = mobile.getAttribute('aria-expanded') !== 'true'; close(); navigation.classList.toggle('mobile-open',opening); mobile.setAttribute('aria-expanded',String(opening)); });
    root.addEventListener('keydown', event => { if(event.key === 'Escape') { const active=triggers.find(t=>t.getAttribute('aria-expanded')==='true'); if(active){close();active.focus();}else{closeMobile();mobile.focus();} } });
    root.addEventListener('click', event => { if(event.target.closest('a')) closeMobile(); });
    const outside = event => { if(!event.composedPath().includes(this)) closeMobile(); };
    document.addEventListener('pointerdown',outside);
    document.addEventListener('focusin',outside);
    const pointer = event => {
      if(event.pointerType === 'touch') return;
      root.querySelectorAll('[data-glass-edge]').forEach(button => {
        const b=button.getBoundingClientRect(),distance=Math.hypot(Math.max(b.left-event.clientX,0,event.clientX-b.right),Math.max(b.top-event.clientY,0,event.clientY-b.bottom));
        if(distance<90 && b.width && b.height) {button.dataset.pointerActive='true';button.style.setProperty('--pointer-x',`${event.clientX-b.left}px`);button.style.setProperty('--pointer-y',`${event.clientY-b.top}px`);button.style.setProperty('--pointer-strength',String((1-distance/90)**.65));}
        else delete button.dataset.pointerActive;
      });
    };
    document.addEventListener('pointermove',pointer,{passive:true});
    locale().then(api=>api.registerRoot(root));
    this.cleanup=()=>{document.removeEventListener('pointerdown',outside);document.removeEventListener('focusin',outside);document.removeEventListener('pointermove',pointer);};
  }
  disconnectedCallback(){this.cleanup?.();}
}
customElements.define('rem-site-header',SiteHeader);
