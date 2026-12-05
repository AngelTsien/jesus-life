import asyncio, sys
from playwright.async_api import async_playwright
JS="""async(sel)=>{ // measure avg frame time while scrolling inside a section
 const secs=[...document.querySelectorAll('section')];const s=secs[%d];const r=s.getBoundingClientRect();const top=r.top+scrollY;
 let y=top+innerHeight*0.3;const L=window.__lenis;
 return await new Promise(res=>{let n=0,t0=performance.now(),ds=[],last=t0;const step=()=>{const now=performance.now();ds.push(now-last);last=now;y+=6;L?L.scrollTo(y,{immediate:true}):scrollTo(0,y);if(++n<90)requestAnimationFrame(step);else{ds.shift();ds.sort((a,b)=>a-b);res({avg:Math.round(ds.reduce((a,b)=>a+b,0)/ds.length),med:Math.round(ds[ds.length>>1]),p90:Math.round(ds[Math.floor(ds.length*.9)])})}};requestAnimationFrame(step)})}"""
async def main():
    async with async_playwright() as pw:
        for bt,dsf in [('webkit',1),('chromium',1)]:
            b=await getattr(pw,bt).launch()
            ctx=await b.new_context(viewport={'width':1180,'height':820},device_scale_factor=dsf)
            page=await ctx.new_page(); await page.goto('http://localhost:8765/index.html',wait_until='load'); await page.wait_for_timeout(2500)
            for idx in (2,14,16):
                print(bt,dsf,'sec',idx,'base',await page.evaluate(JS%idx,None))
            for name,css in [('no-fx','#fx{display:none}'),('no-fogs','#fogs{display:none}'),('no-vignette','#vignette{display:none}'),('no-text-cards','.card,.verse,.ch-title{visibility:hidden}'),('no-rays','.rays{display:none}'),('no-fogband','.fogband{display:none}')]:
                await page.add_style_tag(content=css)
                print(bt,dsf,name,'sec2',await page.evaluate(JS%2,None))
            await b.close()
asyncio.run(main())
