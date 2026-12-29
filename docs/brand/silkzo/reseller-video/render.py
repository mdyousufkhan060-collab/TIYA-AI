import asyncio,json,sys,subprocess,os,base64
from playwright.async_api import async_playwright
a,b,out=float(sys.argv[1]),float(sys.argv[2]),sys.argv[3]
FPS=30
async def main():
    ff=subprocess.Popen(['ffmpeg','-v','error','-y','-f','image2pipe','-framerate',str(FPS),'-c:v','mjpeg','-i','-','-c:v','libx264','-preset','veryfast','-crf','18','-pix_fmt','yuv420p','-r',str(FPS),out+'.part.mp4'],stdin=subprocess.PIPE)
    async with async_playwright() as p:
        br=await p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--allow-file-access-from-files"])
        pg=await br.new_page(viewport={"width":1080,"height":1920})
        await pg.goto("http://127.0.0.1:8099/page.html")
        await pg.evaluate("ready()")
        n0,n1=round(a*FPS),round(b*FPS)
        for n in range(n0,n1):
            d=await pg.evaluate("t=>frame(t)",n/FPS)
            ff.stdin.write(base64.b64decode(d[23:]))
            if n%300==0: print(out,n-n0,'/',n1-n0,flush=True)
        await br.close()
    ff.stdin.close();r=ff.wait()
    if r==0: os.rename(out+'.part.mp4',out+'.mp4')
asyncio.run(main())
