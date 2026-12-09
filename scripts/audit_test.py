from pathlib import Path
from playwright.sync_api import sync_playwright
import os
root=Path(__file__).resolve().parents[1]
with sync_playwright() as p:
 b=getattr(p,os.environ.get('BROWSER','chromium')).launch(**({'executable_path':os.environ['CHROMIUM_PATH']} if os.environ.get('CHROMIUM_PATH') else {}));page=b.new_page(viewport={'width':1440,'height':900},accept_downloads=True)
 page.set_content((root/'dist/index.html').read_text(encoding='utf-8')) if os.environ.get('TEST_IN_MEMORY')=='1' else page.goto((root/'dist/index.html').as_uri());page.wait_for_selector('.asset-item')
 failures=[]
 def check(name,condition):
  print(('PASS ' if condition else 'FAIL ')+name); failures.extend([] if condition else [name])
 box=page.locator('#btnZip').bounding_box();check('export visible without scrolling',box['y']>=0 and box['y']+box['height']<=900)
 page.locator('.asset-item').first.focus();page.keyboard.press('Enter');page.locator('#clearSelection').click();check('clear selection returns focus to icon',page.evaluate("document.activeElement.classList.contains('asset-item')"))
 page.locator('#catalogSearch').fill('sword_elegant');page.locator('.asset-item').click();page.locator('#exportScope').select_option('selected');page.locator('#catalogSearch').fill('not-a-real-icon');check('hidden selection clearly disclosed', 'outside' in page.locator('#selectionInfo').inner_text().lower())
 check('progress has accessible semantics',page.locator('#pCont').get_attribute('role')=='progressbar')
 page.locator('#catalogSearch').fill('');page.locator('#exportScope').select_option('all');page.locator('#largeSize').select_option('1024');check('oversized export explained before click',page.locator('#exportEstimate').count()==1 and 'budget' in page.locator('#exportEstimate').inner_text().lower())
 page.set_viewport_size({'width':320,'height':720});check('320px mobile no horizontal overflow',page.evaluate('document.documentElement.scrollWidth<=innerWidth'))
 b.close();assert not failures,failures
