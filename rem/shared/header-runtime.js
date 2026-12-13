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
    header.dataset.theme = this.getAttribute('surface') || 'light';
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
      if (!reduced.matches) panel.animate([{opacity:0,transform:'translateY(-8px)'},{opacity:1,transform:'translateY(0)'}],{duration:220,easing:'cubic-bezier(.22,1,.36,1)'});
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
    let frame;
    const theme = () => {
      frame=0;
      const y=Math.min(innerHeight-1,this.getBoundingClientRect().bottom+1);
      const tones=[innerWidth*.2,innerWidth*.5,innerWidth*.8].map(x=>{
        for(const node of document.elementsFromPoint(x,y)) {
          if(node===this || node.closest('rem-site-header')) continue;
          const c=getComputedStyle(node).backgroundColor.match(/[\d.]+/g);
          if(c && (c.length<4 || Number(c[3])>.8)) return .2126*Number(c[0])+.7152*Number(c[1])+.0722*Number(c[2])>145 ? 'light':'dark';
        }
        return this.getAttribute('surface') || 'light';
      });
      header.dataset.theme=tones.filter(t=>t==='light').length>=2?'light':'dark';
      this.style.backgroundColor=header.dataset.theme==='dark'?'#02042a':'#fff';
    };
    const scroll=()=>{if(!frame)frame=requestAnimationFrame(theme);};
    window.addEventListener('scroll',scroll,{passive:true});
    window.addEventListener('resize',scroll,{passive:true});
    locale().then(api=>api.registerRoot(root));
    this.cleanup=()=>{document.removeEventListener('pointerdown',outside);document.removeEventListener('focusin',outside);document.removeEventListener('pointermove',pointer);window.removeEventListener('scroll',scroll);window.removeEventListener('resize',scroll);cancelAnimationFrame(frame);};
  }
  disconnectedCallback(){this.cleanup?.();}
}
customElements.define('rem-site-header',SiteHeader);
