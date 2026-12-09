from pathlib import Path
from playwright.sync_api import sync_playwright
from zipfile import ZipFile
from PIL import Image
import os,json,io
root=Path(__file__).resolve().parents[1]
with sync_playwright() as p:
 engine=os.environ.get('BROWSER','chromium'); b=getattr(p,engine).launch(**({'executable_path':os.environ['CHROMIUM_PATH']} if engine=='chromium' and os.environ.get('CHROMIUM_PATH') else {})); page=b.new_page(viewport={'width':1440,'height':900},accept_downloads=True); errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 page.set_content((root/'dist/index.html').read_text(encoding='utf-8')) if os.environ.get('TEST_IN_MEMORY')=='1' else page.goto((root/'dist/index.html').as_uri());page.wait_for_selector('.asset-item')
 assert page.locator('.asset-item').count()==160,'Expanded library missing'
 print('PASS 160 built-in icons')
 page.locator('#catalogSearch').fill('sword_elegant');page.locator('.asset-item').click();page.locator('#toggleCollection').click();page.locator('#catalogSearch').fill('axe_clean');page.locator('.asset-item').click();page.locator('#toggleCollection').click();page.locator('#exportScope').select_option('collection')
 with page.expect_download() as d:page.locator('#btnZip').click()
 with ZipFile(d.value.path()) as z: assert set(a['id'] for a in json.loads(z.read('manifest.json'))['assets'])=={'sword_elegant','axe_clean'}
 print('PASS curated export independent of filter')
 page.locator('#customOpen').click();page.locator('#customId').fill('custom_test');page.locator('#customName').fill('Test icon');page.locator('#customPath').fill('M 2 2 L 22 22 M 2 22 L 22 2');page.locator('#customCommit').click();page.locator('#catalogSearch').fill('custom_test');page.locator('.asset-item').click();page.locator('#toggleCollection').click();page.locator('#exportScope').select_option('selected')
 with page.expect_download() as d:page.locator('#btnZip').click()
 with ZipFile(d.value.path()) as z: assert Image.open(io.BytesIO(z.read('png_3x/custom_test.png'))).getbbox()
 print('PASS custom icon raster export')
 with page.expect_download() as d:page.locator('#saveWorkspace').click()
 data=Path(d.value.path()).read_bytes(); assert len(json.loads(data)['collection'])==3
 page.locator('#removeCustom').click();page.wait_for_function("document.querySelectorAll('.asset-item').length===0")
 def load(data):page.locator('#loadWorkspace').set_input_files({'name':'workspace.json','mimeType':'application/json','buffer':data})
 load(data);page.wait_for_function("document.getElementById('workspaceStatus').textContent.includes('Loaded')");page.locator('#catalogSearch').fill('custom_test');assert page.locator('.asset-item').count()==1
 bad=json.loads(data);bad['custom'][0]['p']='M 0 0" onload="evil';load(json.dumps(bad).encode());page.wait_for_function("document.getElementById('workspaceStatus').textContent.includes('Invalid')");assert page.locator('.asset-item').count()==1
 print('PASS workspace round trip and atomic rejection')
 assert not errors,errors;b.close()
