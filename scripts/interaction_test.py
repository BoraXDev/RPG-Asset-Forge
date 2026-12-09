"""Exercise the shipped entry using real browser controls and rapid input."""
import os, time, json
from pathlib import Path
from zipfile import ZipFile
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
with sync_playwright() as p:
    engine=os.environ.get('BROWSER','chromium')
    browser=getattr(p,engine).launch(**({'executable_path':os.environ['CHROMIUM_PATH']} if engine=='chromium' and os.environ.get('CHROMIUM_PATH') else {}))
    page=browser.new_page(viewport={'width':1440,'height':900},accept_downloads=True)
    errors=[]; page.on('pageerror',lambda e:errors.append(str(e)))
    if os.environ.get('TEST_IN_MEMORY')=='1': page.set_content((root/'index.html').read_text(encoding='utf-8'))
    else: page.goto((root/'index.html').as_uri())
    page.set_default_timeout(10000);page.wait_for_selector('.asset-item'); assert page.locator('.asset-item').count()==160
    page.evaluate("window.originalCard=document.querySelector('.asset-item'); window.originalImage=originalCard.querySelector('img')")
    slider=page.locator('#custGlow'); slider.scroll_into_view_if_needed(); r=slider.bounding_box(); start=time.monotonic()
    slider.focus();page.keyboard.press('Home')
    for _ in range(20):page.keyboard.press('ArrowRight')
    page.keyboard.press('End')
    page.evaluate("()=>{const e=document.getElementById('custGlow');for(let i=1;i<=30;i++){e.value=i;e.dispatchEvent(new Event('input',{bubbles:true}))}}")
    page.wait_for_function("document.querySelector('.asset-item img').src.includes('stdDeviation%3D%222.5%22')")
    page.wait_for_function("document.querySelector('.asset-item img').src.includes('feGaussianBlur')")
    print('Slider interaction seconds:',round(time.monotonic()-start,2),flush=True)
    assert page.evaluate("originalCard===document.querySelector('.asset-item') && originalImage===document.querySelector('.asset-item img')"), 'Style updates destroy catalog cards/images'
    page.locator('#resetStyle').click(); page.wait_for_function("!document.querySelector('.asset-item img').src.includes('feGaussianBlur')")
    for _ in range(4):
        page.locator('#catalogSearch').fill('sword_elegant');page.locator('.asset-item').click();page.locator('#exportScope').select_option('selected');page.locator('#preset64').click()
        with page.expect_download(timeout=20000) as d:page.locator('#btnZip').click()
        with ZipFile(d.value.path()) as z: assert z.testzip() is None and len(z.namelist())==3
        page.locator('#catalogSearch').fill('');assert page.locator('.asset-item').count()==160
        page.locator('#themeSciFi').click();page.locator('#themeDark').click()
    page.locator('#exportScope').select_option('all');page.locator('#largeSize').select_option('512');page.locator('#btnZip').click();page.locator('#cancelExport').click();page.wait_for_function("!document.getElementById('btnZip').disabled");assert 'cancel' in page.locator('#statLabel').inner_text().lower()
    page.locator('#preset32').click();page.locator('#exportScope').select_option('selected')
    with page.expect_download(timeout=20000) as d:page.locator('#btnZip').click()
    with ZipFile(d.value.path()) as z:assert z.testzip() is None; assert json.loads(z.read('manifest.json'))['version']==json.loads((root/'package.json').read_text())['version'], 'Export manifest version mismatch'
    assert not errors,errors
    print('PASS rapid slider, repeated export, search/theme changes, cancel/retry, version metadata')
    browser.close()
