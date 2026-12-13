/* Navigation only: keep every colleague-owned tag, class and page style intact. */
(() => {
  const root=new URL('../',document.currentScript.src);
  const paths={ 'rem':'index.html', 'Дома':'index.html','Home':'index.html','За нас':'about.html','About us':'about.html','Услуги':'management/index.html','Services':'management/index.html','Контакт':'contact.html#form-title','Contact':'contact.html#form-title','Недвижности':'properties.html','Properties':'properties.html','Имот за краток престој':'properties.html?stay=short','Имот за долг престој':'properties.html?stay=long','Купопродажба на имот':'properties.html?stay=sale','Менаџирање':'management/index.html','Реновирање':'management/index.html#renovation','Чистење':'management/index.html#cleaning','Одржување':'management/index.html#maintenance','Други услуги':'contact.html?subject=Други%20услуги#form-title','Partners':'contact.html?subject=Partners#form-title' };
  const bound=new WeakSet();
  function wire(){
    document.querySelectorAll('footer a,footer nav span,footer .legal>span').forEach(node=>{
      const label=node.textContent.trim().replace(/\s+/g,' '),path=paths[label] || Object.entries(paths).find(([key])=>window.REM_I18N?.t(key)===label)?.[1];
      if(!path)return;
      const url=new URL(path,root).href;
      if(node.tagName==='A')node.href=url;
      else if(!bound.has(node)){bound.add(node);node.setAttribute('role','link');node.tabIndex=0;node.addEventListener('click',()=>location.href=url);node.addEventListener('keydown',e=>{if(e.key==='Enter')location.href=url;});}
    });
    document.querySelectorAll('.service .learn').forEach(button=>{
      if(bound.has(button))return;bound.add(button);
      button.addEventListener('click',()=>{const label=button.closest('.service').querySelector('h2').textContent.trim();location.href=new URL('contact.html?subject='+encodeURIComponent(label)+'#form-title',root).href;});
    });
  }
  new MutationObserver(wire).observe(document.body,{childList:true,subtree:true});wire();
})();
