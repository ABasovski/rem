const assert=require('node:assert/strict');
const fs=require('node:fs');
const {execFileSync}=require('node:child_process');
const {chromium}=require('@playwright/test');
const base=process.env.REM_TEST_URL || 'http://127.0.0.1:4173/';
const original=(branch,path)=>execFileSync('git',['show',branch+':'+path],{encoding:'utf8'}).replace(/\r\n/g,'\n');
// The colleagues' entire stylesheets, catalogue and Contact/About layouts stay intact.
for(const [branch,path] of [['origin/main','rem/styles.css'],['origin/main','rem/src/apartments.js'],['origin/main','rem/public/management/styles.css'],['origin/sara/contact-about','contact-about/src/styles.css'],['origin/sara/contact-about','contact-about/src/contact.css']])assert.equal(fs.readFileSync(path,'utf8'),original(branch,path),path+' was redesigned');
assert.equal(fs.readFileSync('contact-about/src/Contact.jsx','utf8').replace('src="./house.webp"','src="/house.webp"'),original('origin/sara/contact-about','contact-about/src/Contact.jsx'));
assert.equal(fs.readFileSync('contact-about/src/About.jsx','utf8').replace('href="./contact.html#form-title"','href="#/contact/form"'),original('origin/sara/contact-about','contact-about/src/About.jsx'));
const management=fs.readFileSync('rem/public/management/index.html','utf8');
assert.equal(management.match(/<main>[\s\S]*?<\/main>/)[0],original('origin/main','rem/public/management/index.html').match(/<main>[\s\S]*?<\/main>/)[0]);

(async()=>{
 const browser=await chromium.launch({headless:true});
 try{
  for(const width of [320,390,1440]){
   const context=await browser.newContext({viewport:{width,height:900},reducedMotion:'reduce'});
   const page=await context.newPage(),errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   page.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url())});
   for(const route of ['index.html','properties.html','property.html?apartment=family-suite-limak','contact.html','about.html','management/index.html']){
    await page.goto(new URL(route,base).href);
    await page.locator('.language-toggle').waitFor();
    const circle=await page.locator('.language-toggle').boundingBox();
    assert.ok(circle && circle.x>=0 && circle.x+circle.width<=width+1,route+' header does not fit');
    assert.equal(Math.round(circle.width),Math.round(circle.height));
    assert.equal(await page.locator('h1').count(),1,route+' missing page body');
    await page.locator('.get-started').click();
    await page.waitForURL('**/contact.html#form-title');
    await page.locator('.contact-page form').waitFor();
   }
   await page.goto(new URL('index.html',base).href);
   if(width<768)await page.locator('.mobile-toggle').click();
   await page.locator('.nav-trigger').first().click();
   await page.locator('.dropdown [data-action="offer"]').click();
   await page.waitForURL('**/contact.html?intent=offer#form-title');
   assert.match(await page.locator('#message').inputValue(),/Сакам да понудам имот/);
   await page.goto(new URL('index.html',base).href);
   await page.locator('.hero-actions a').click();
   await page.waitForURL('**/properties.html');
   assert.equal(await page.locator('.property-card').count(),21);
   await page.locator('.property-card').first().click();
   await page.waitForURL('**/property.html?apartment=*');
   await page.getByRole('heading',{name:'Residence Opatija',exact:true}).waitFor();
   await page.locator('.apartment-copy .action').click();
   await page.waitForURL('**/contact.html?subject=*');
   assert.match(await page.locator('#message').inputValue(),/Residence Opatija/);
   await page.goto(new URL('index.html',base).href);
   await page.locator('.property-card').first().click();
   await page.waitForURL('**/property.html?apartment=featured-family');
   await page.getByRole('heading',{name:'MODERN FAMILY RESIDANCE',exact:true}).waitFor();
   assert.match(await page.locator('.apartment-photo .photo').getAttribute('style'),/property-1.webp/);
   await page.locator('.back').click();
   await page.waitForURL('**/properties.html');
   await page.locator('.language-toggle').click();
   assert.equal(await page.locator('html').getAttribute('lang'),'en');
   assert.equal(await page.locator('.get-started').innerText(),'Get started');
   await page.goto(new URL('about.html',base).href);
   await page.locator('rem-site-header .language-toggle').waitFor();
   await page.waitForFunction(()=>document.documentElement.lang==='en');
   assert.equal(await page.locator('.get-started').innerText(),'Get started');
   assert.deepEqual(errors,[]);
   await context.close();
  }
  console.log('PASS: 18 desktop/mobile page loads, original body stylesheet/data preservation, shared headers, Home → Properties → product → Contact, offer enquiries, featured product data and saved EN/MK. No form submitted.');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
