import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as pw:
        for tag,opts in [('iphone',dict(viewport={'width':428,'height':926},device_scale_factor=2,has_touch=True,is_mobile=True)),('ipad',dict(viewport={'width':1180,'height':820},device_scale_factor=1,has_touch=True,is_mobile=True))]:
            b=await pw.webkit.launch(); ctx=await b.new_context(**opts); page=await ctx.new_page()
            errs=[]; page.on('console',lambda m: errs.append(m.text) if m.type=='error' else None); page.on('pageerror',lambda e: errs.append(str(e)))
            await page.goto('http://localhost:8765/index.html',wait_until='load'); await page.wait_for_timeout(2500)
            for i in range(5):
                y=await page.evaluate("i=>{const w=document.querySelector('.signs-wrap');const r=w.getBoundingClientRect();return r.top+scrollY+(r.height-innerHeight)*((i+.45)/5)}",i)
                await page.evaluate("y=>(window.__lenis?window.__lenis.scrollTo(y,{immediate:true}):window.scrollTo(0,y))",y); await page.wait_for_timeout(1000)
                await page.screenshot(path=f'/workspace/jesus-life/shots/webkit-{tag}-sign{i+1}.png')
            print(tag,errs or 'no errors'); await b.close()
asyncio.run(main())
