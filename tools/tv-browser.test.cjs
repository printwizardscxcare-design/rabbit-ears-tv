const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');const path=require('node:path');
const {chromium}=require(process.env.RABBIT_TV_PLAYWRIGHT||'playwright');
const root=path.resolve(__dirname,'..'),script=fs.readFileSync(path.join(root,'app/src/main/assets/tv.js'),'utf8'),css=fs.readFileSync(path.join(root,'app/src/main/assets/tv.css'),'utf8');
const source=process.env.RABBIT_TV_SITE_SOURCE;
test('TV remote UI: channels, focus, favorites, themes, captions, persistence and Back', {timeout:180000},async()=>{
 const browser=await chromium.launch({headless:true,...(process.env.RABBIT_TV_BROWSER_EXE?{executablePath:process.env.RABBIT_TV_BROWSER_EXE}:{})});
 try{
 const context=await browser.newContext({viewport:{width:1280,height:720}});
 await context.route('**/*',async route=>{
  const u=new URL(route.request().url());if(u.hostname!=='rabbit-ears.stream')return route.abort();
  if(!source)return route.continue();
  const file=path.join(source,u.pathname==='/'?'index.html':u.pathname);
  const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.png':'image/png','.woff2':'font/woff2'};
  try{await route.fulfill({contentType:types[path.extname(file)]||'application/octet-stream',body:fs.readFileSync(file)});}catch{await route.fulfill({status:404,body:'Not found'});}
 });
 await context.addInitScript(()=>{localStorage.setItem('re_welcomed','true');HTMLMediaElement.prototype.load=function(){};HTMLMediaElement.prototype.play=function(){return Promise.resolve();};});
 const page=await context.newPage();const errors=[];page.on('pageerror',e=>{if(e.stack?.includes('tv.js'))errors.push(e.message);});
 async function inject(){await page.waitForFunction(()=>window.REUI);await page.addStyleTag({content:css});await page.addScriptTag({content:script});await page.waitForFunction(()=>window.RabbitTV?.ready);await page.evaluate(()=>{automaticPlaybackRecovery?.stop();clearTimeout(playbackTimer);});}
 await page.goto('https://rabbit-ears.stream/#tv');await inject();
 assert.ok(await page.locator('.re-tv-channel').count()>50);assert.equal(await page.evaluate(()=>RabbitTV.back()),false,'Back at top guide hands exit to the native app');
 const chosen=await page.evaluate(()=>Number(document.activeElement.dataset.channel));assert.ok(Number.isFinite(chosen));
 // Directional keys move actual focus rather than scrolling the web page or flipping twice.
 const first=await page.evaluate(()=>document.activeElement.dataset.channel);await page.keyboard.press('ArrowRight');assert.notEqual(await page.evaluate(()=>document.activeElement.dataset.channel),first);await page.keyboard.press('ArrowLeft');
 await page.keyboard.press('Enter');assert.ok(await page.locator('#re-tv-layer').isHidden());assert.equal(await page.evaluate(()=>store.get('re_tv_channel')),chosen);
 assert.ok(await page.locator('#screen').isVisible(),'TV picture and themed bezel remain visible behind controls');
 const screenBox=await page.locator('#screen').boundingBox();assert.ok(screenBox.width>800&&screenBox.height>400);
 // Fullscreen is a video-only viewport, preserving the playing media element.
 await page.getByRole('button',{name:'Fullscreen',exact:true}).focus();await page.keyboard.press('Enter');
 assert.equal(await page.evaluate(()=>document.body.classList.contains('tv-picture-full')),true);
 let fullBox=await page.locator('#screen').boundingBox();assert.ok(Math.abs(fullBox.x)<1&&Math.abs(fullBox.y)<1&&Math.abs(fullBox.width-1280)<1&&Math.abs(fullBox.height-720)<1);
 await page.waitForTimeout(5300);assert.ok(await page.locator('#re-tv-controls').isHidden());
 await page.evaluate(()=>RabbitTV.key('ok'));await page.getByRole('button',{name:'Exit full',exact:true}).focus();await page.keyboard.press('Enter');
 assert.equal(await page.evaluate(()=>document.body.classList.contains('tv-picture-full')),false);
 const identity=await page.evaluate(()=>{window.qaVideo=document.getElementById('vid');return true;});assert.ok(identity);
 await page.getByRole('button',{name:'Favorite',exact:true}).focus();await page.keyboard.press('Enter');assert.ok(await page.evaluate(ch=>store.get('re_tv_favorites',[]).includes(ch),chosen));
 for(const skin of ['retro','theatre','stadium','modern','cozy','metal','ivory','pixel','gutter']){
  await page.evaluate(()=>RabbitTV.themes());await page.locator(`[data-skin-choice="${skin}"]`).focus();await page.keyboard.press('Enter');assert.equal(await page.locator('body').getAttribute('data-skin'),skin);assert.equal(await page.evaluate(()=>store.get('re_skin')),skin);
  const box=await page.locator('#re-tv-layer').boundingBox();assert.ok(box.x>=0&&box.x+box.width<=1281);assert.ok(box.y>=0&&box.y+box.height<=721);
  await page.evaluate(()=>{RabbitTV.back();document.querySelector('#re-tv-layer header button').click();});
  await page.getByRole('button',{name:'Fullscreen',exact:true}).focus();await page.keyboard.press('Enter');
  const full=await page.locator('#screen').boundingBox();assert.ok(Math.abs(full.x)<1&&Math.abs(full.y)<1&&Math.abs(full.width-1280)<1&&Math.abs(full.height-720)<1,skin+' fills viewport');
  assert.equal(await page.evaluate(()=>qaVideo===document.getElementById('vid')),true);
  await page.getByRole('button',{name:'Exit full',exact:true}).focus();await page.keyboard.press('Enter');

 }
 await page.evaluate(()=>RabbitTV.captions());await page.getByRole('button',{name:'Yellow captions',exact:true}).focus();await page.keyboard.press('Enter');assert.equal(await page.evaluate(()=>store.get('re_caption_style')),'yellow');
 await page.getByRole('button',{name:'Español',exact:true}).focus();await page.keyboard.press('Enter');assert.equal(await page.evaluate(()=>store.get('re_caption_language')),'es');
 assert.equal(await page.evaluate(()=>qaVideo===document.getElementById('vid')),true,'Menus preserve the current video node');
 await page.evaluate(()=>RabbitTV.guide(true));assert.ok(await page.locator('.re-tv-channel').count()>=1);
 await page.reload();await inject();assert.equal(await page.evaluate(()=>store.get('re_skin')),'gutter');assert.equal(await page.evaluate(()=>store.get('re_caption_style')),'yellow');assert.ok(await page.evaluate(ch=>store.get('re_tv_favorites').includes(ch),chosen));
 await page.evaluate(()=>RabbitTV.guide());await page.keyboard.press('Enter');await page.waitForTimeout(5300);assert.ok(await page.locator('#re-tv-controls').isHidden());await page.evaluate(()=>RabbitTV.key('ok'));assert.ok(await page.locator('#re-tv-controls').isVisible());
 assert.equal(await page.evaluate(()=>RabbitTV.back()),true);assert.equal(await page.evaluate(()=>RabbitTV.back()),true);assert.equal(await page.evaluate(()=>RabbitTV.back()),false);
 assert.deepEqual(errors,[]);
 await context.close();
 }finally{await browser.close();}
});
