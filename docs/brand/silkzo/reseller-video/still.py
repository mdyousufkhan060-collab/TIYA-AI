import asyncio,sys,base64,io
from playwright.async_api import async_playwright
from PIL import Image
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--allow-file-access-from-files"]); g=await b.new_page(viewport={"width":1080,"height":1920})
        g.on('pageerror',lambda e:print('ERR',e)); g.on('console',lambda m:print(m.text)); await g.goto("file:///home/claude/szv/page.html"); print(await g.evaluate("ready()"))
        # file:// taints canvas -> use screenshots here
        T=[float(x) for x in sys.argv[1].split(',')]; n=len(T); c=int(sys.argv[2]) if len(sys.argv)>2 else 6; w=1920//c; h=w*16//9; o=Image.new('RGB',(w*c,h*((n+c-1)//c)))
        for i,t in enumerate(T):
            await g.evaluate("t=>draw(t)",t); im=Image.open(io.BytesIO(await g.screenshot(type="jpeg",quality=92))); o.paste(im.resize((w,h),Image.LANCZOS),(w*(i%c),h*(i//c)))
        o.save('sheet.png'); await b.close()
asyncio.run(main())
