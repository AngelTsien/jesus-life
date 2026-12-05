import sys, json, asyncio
from playwright.async_api import async_playwright
URL='http://localhost:8765/index.html'
OUT='/workspace/jesus-life/shots/'
# (section index, fraction of the way through the section's own height to land at)
SHOTS=[('hero',0,0.02),('hero-scrolled',0,0.35),('c01-prologue',1,0.08),('c02-nativity-title',2,0.04),('c02-nativity-story',2,0.38),('c04-baptism',4,0.45),('c06-galilee',6,0.4),
 ('c07-miracles-a',7,0.35),('c07-miracles',7,0.5),('c07-miracles-c',7,0.68),('c07-miracles-d',7,0.82),('c09-transfig',9,0.5),('c12-gethsemane',12,0.45),('c14-cross-title',14,0.04),('c14-cross',14,0.42),('c14-cross-verse',14,0.72),('c15-burial',15,0.45),('c16-resurrection',16,0.3),('c16-resurrection-b',16,0.6),('c17-ascension',17,0.5),('c18-epilogue',18,0.45)]
async def run(pw, name, browser_type, ctxopts, tag, shots=True):
    b = await getattr(pw, browser_type).launch()
    ctx = await b.new_context(**ctxopts)
    page = await ctx.new_page()
    errs=[]; 
    page.on('console', lambda m: errs.append(('console.'+m.type, m.text)) if m.type in ('error','warning') else None)
    page.on('pageerror', lambda e: errs.append(('pageerror', str(e))))
    page.on('requestfailed', lambda r: errs.append(('reqfail', r.url)))
    resp = await page.goto(URL, wait_until='load')
    await page.wait_for_timeout(2500)
    info = await page.evaluate("""()=>({secs:document.querySelectorAll('section').length, scenes:document.querySelectorAll('.scene').length, h:document.documentElement.scrollHeight, vh:innerHeight, lenis:!!window.__lenis, introDone:document.getElementById('intro').classList.contains('done')})""")
    print(tag, resp.status, info)
    if shots:
        for (nm, idx, fr) in SHOTS:
            y = await page.evaluate("""([idx,fr])=>{const s=document.querySelectorAll('section')[idx];const r=s.getBoundingClientRect();const top=r.top+scrollY;return top+ (r.height-innerHeight)*fr + (idx==0?0:0)}""",[idx,fr])
            # scroll progressively so scrubs/ST settle
            await page.evaluate("y=>{ if(window.__lenis) window.__lenis.scrollTo(y,{immediate:true}); else window.scrollTo(0,y)}", y)
            await page.wait_for_timeout(900)
            await page.screenshot(path=f'{OUT}{tag}-{nm}.png')
    # scroll through whole page quickly for errors/perf
    H=info['h']; 
    t = await page.evaluate("""async()=>{const H=document.documentElement.scrollHeight;let frames=0,long=0,last=performance.now();let worst=0;
      return await new Promise(res=>{let y=0;const step=()=>{const n=performance.now();const d=n-last;last=n;frames++;if(d>34)long++;worst=Math.max(worst,d);y+=Math.max(14,H/900);if(window.__lenis)window.__lenis.scrollTo(y,{immediate:true});else scrollTo(0,y);if(y<H)requestAnimationFrame(step);else res({frames,long,worst:Math.round(worst)})};requestAnimationFrame(step)})}""")
    print(tag,'scroll-through frames/long>34ms/worst', t)
    print(tag,'ERRORS:', errs if errs else 'none')
    await b.close()
async def main():
    which = sys.argv[1] if len(sys.argv)>1 else 'all'
    async with async_playwright() as pw:
        if which in('all','ipad'):
            await run(pw,'ipad','webkit',dict(viewport={'width':1180,'height':820},device_scale_factor=2,has_touch=True,is_mobile=True),'webkit-ipad')
        if which in('all','iphone'):
            await run(pw,'iphone','webkit',dict(viewport={'width':428,'height':926},device_scale_factor=3,has_touch=True,is_mobile=True,user_agent='Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1'),'webkit-iphone')
        if which in('all','chromium'):
            await run(pw,'chromium','chromium',dict(viewport={'width':1440,'height':900},device_scale_factor=1),'chromium-desktop')
asyncio.run(main())
