"""Run two full-size user export sessions, then verify the interface still works."""
import io, os, time, json
from pathlib import Path
from zipfile import ZipFile
from PIL import Image
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
with sync_playwright() as p:
    engine=os.environ.get('BROWSER','chromium')
    options={'executable_path':os.environ['CHROMIUM_PATH']} if engine=='chromium' and os.environ.get('CHROMIUM_PATH') else {}
    browser=getattr(p,engine).launch(**options)
    page=browser.new_page(viewport={'width':1440,'height':900},accept_downloads=True)
    errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
    if os.environ.get('TEST_IN_MEMORY')=='1':page.set_content((root/'index.html').read_text(encoding='utf-8'))
    else:page.goto((root/'index.html').as_uri())
    page.wait_for_selector('.asset-item');assert page.locator('.asset-item').count()==160
    for size in (256,512):
        page.locator('#exportScope').select_option('all');page.locator('#largeSize').select_option(str(size))
        page.evaluate('''()=>{window.maxGap=0;window.lastTick=performance.now();clearInterval(window.beat);window.beat=setInterval(()=>{const now=performance.now();window.maxGap=Math.max(window.maxGap,now-window.lastTick);window.lastTick=now},50)}''')
        t=time.monotonic()
        with page.expect_download(timeout=120000) as result: page.locator('#btnZip').click()
        elapsed=time.monotonic()-t; gap=page.evaluate('''()=>{clearInterval(window.beat);return Math.round(window.maxGap)}''')
        with ZipFile(result.value.path()) as z:
            assert z.testzip() is None
            png=[n for n in z.namelist() if n.endswith('.png')];assert len(png)==160
            for name in png:
                im=Image.open(io.BytesIO(z.read(name)));assert im.size==(size,size) and im.getbbox()
        print(f'PASS {size}px × 160, {elapsed:.2f}s, max sampled heartbeat gap {gap}ms',flush=True)
        page.locator('#catalogSearch').fill('sword_elegant');assert page.locator('.asset-item').count()==1
        page.locator('.asset-item').click();assert page.locator('#selectedPreview').is_visible()
        page.locator('#catalogSearch').fill('');assert page.locator('.asset-item').count()==160
    page.locator('#studioOpen').click();assert page.locator('#studioDialog').is_visible();page.locator('#studioCancel').click();assert not errors,errors
    print('PASS repeated bulk exports, interactive search, icon inspection and editor after export',flush=True)
    browser.close()
