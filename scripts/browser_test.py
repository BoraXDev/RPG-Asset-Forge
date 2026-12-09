from playwright.sync_api import sync_playwright
from pathlib import Path
from zipfile import ZipFile
from PIL import Image
import io,json
import os
root=Path(__file__).resolve().parents[1]
with sync_playwright() as p:
 engine=os.environ.get('BROWSER','chromium'); b=getattr(p,engine).launch(**({'executable_path':os.environ['CHROMIUM_PATH']} if engine=='chromium' and os.environ.get('CHROMIUM_PATH') else {})); page=b.new_page(viewport={'width':1440,'height':1000},accept_downloads=True); errs=[]; page.on('pageerror',lambda e:errs.append(str(e)));page.set_content((root/'dist'/'index.html').read_text(encoding='utf-8')) if os.environ.get('TEST_IN_MEMORY')=='1' else page.goto((root/'dist'/'index.html').as_uri()); page.wait_for_selector('.asset-item');assert page.locator('.asset-item').count()==160; print('PASS 160 cards',flush=True)
 # Test exact offline build without generating repository artifacts.
 page.locator('#catalogSearch').fill('sword_elegant'); assert page.locator('.asset-item').count()==1; page.locator('.asset-item').click();page.locator('#exportScope').select_option('selected');
 def dl(button):
  with page.expect_download(timeout=60000) as d:page.locator(button).click()
  return ZipFile(d.value.path())
 for sel,size in [('scale1x',24),('scale2x',48),('scale3x',72),('scale4x',96),('preset32',32),('preset64',64)]:
  page.locator('#'+sel).click();z=dl('#btnZip');assert z.testzip() is None; png=next(n for n in z.namelist() if n.endswith('.png')); im=Image.open(io.BytesIO(z.read(png))); assert im.size==(size,size) and im.getbbox();assert len(z.namelist())==3; print('PASS export',size,flush=True)
 for size in [128,256,512,1024]:
  page.locator('#largeSize').select_option(str(size));z=dl('#btnZip');assert z.testzip() is None; im=Image.open(io.BytesIO(z.read(f'png_{size}px/sword_elegant.png')));assert im.size==(size,size) and im.getbbox();print('PASS extended export',size,flush=True)
 assert page.locator('#selectedPreview').is_visible();assert 'sword_elegant' in page.locator('#selectedMetadata').inner_text();page.locator('#clearSelection').click();assert not page.locator('#selectedPreview').is_visible();page.locator('.asset-item').click();page.locator('#exportScope').select_option('selected');page.locator('#preset64').click()
 page.locator('[data-id=fire_mod]').check();print('MOD',page.locator('.item-label').inner_text(),page.locator('[data-id=fire_mod]').is_checked(),errs,flush=True);assert 'ignis' in page.locator('.item-label').inner_text().lower(); z=dl('#btnZip'); assert '#ff7540' in z.read('svg/sword_elegant.svg').decode();print('PASS fire',flush=True)
 page.locator('[data-id=ice_mod]').check(); assert '#65d9ff' in page.locator('.icon-plate img').get_attribute('src').replace('%23','#');page.locator('[data-id=void_mod]').check();assert '#ba7cff' in page.locator('.icon-plate img').get_attribute('src').replace('%23','#');print('PASS ice void precedence',flush=True)
 for name in ['fire','ice','void']:page.locator(f'[data-id={name}_mod]').uncheck()
 page.locator('#custStroke').evaluate("e=>{e.value=0;e.dispatchEvent(new Event('input'))}");z=dl('#btnZip');im=Image.open(io.BytesIO(z.read('png_64px/sword_elegant.png')));assert im.getbbox() is None;print('PASS stroke zero',flush=True)
 page.locator('#resetStyle').click();page.locator('#custGlow').evaluate("e=>{e.value=20;e.dispatchEvent(new Event('input'))}");z=dl('#btnZip');assert 'feGaussianBlur' in z.read('svg/sword_elegant.svg').decode();print('PASS glow SVG',flush=True)
 page.locator('#resetStyle').click();page.locator('#catalogSearch').fill('');page.locator('#exportScope').select_option('all');page.locator('#preset32').click();z=dl('#btnAtlas');assert z.testzip() is None;assert len(z.namelist())==324;meta=json.loads(z.read('atlas/metadata.json'));assert len(meta)==160;phaser=json.loads(z.read('atlas/phaser.json'));assert set(phaser['frames'])==set(meta);assert all(phaser['frames'][k]['frame']=={'x':v['x'],'y':v['y'],'w':v['width'],'h':v['height']} for k,v in meta.items());sheet=Image.open(io.BytesIO(z.read('atlas/spritesheet.png')));assert sheet.size==(468,468);assert all(Image.open(io.BytesIO(z.read(f'png_32px/{k}.png'))).getbbox() for k in meta);assert all(Image.open(io.BytesIO(z.read(f'png_32px/{k}.png'))).tobytes()==sheet.crop((v['x'],v['y'],v['x']+32,v['y']+32)).tobytes() for k,v in meta.items());print('PASS full atlas 160 and pixel equivalence',flush=True)
 page.locator('#largeSize').select_option('1024');page.locator('#btnAtlas').click();page.wait_for_function("document.getElementById('statLabel').textContent.includes('pixel budget')");assert not page.locator('#btnZip').is_disabled();page.locator('#preset32').click();print('PASS oversized atlas rejected',flush=True)
 page.locator('#exportScope').select_option('filtered');page.locator('#catalogSearch').fill('nonexistenttt');assert page.locator('.asset-item').count()==0;page.locator('#btnZip').click();assert 'No matching' in page.locator('#statLabel').inner_text();page.locator('#catalogSearch').fill('');page.locator('[data-category=Weapon]').click();assert page.locator('.asset-item').count()==12;z=dl('#btnZip');assert len(z.namelist())==25;print('PASS filter & empty state',flush=True)
 page.locator('#themeSciFi').click();assert page.locator('body').get_attribute('data-theme')=='sci-fi';page.set_viewport_size({'width':390,'height':844});assert page.evaluate('document.documentElement.scrollWidth <= innerWidth');print('PASS theme mobile layout',flush=True);assert not errs,errs;print('PASS no page errors',flush=True);b.close()
