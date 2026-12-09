from pathlib import Path
from playwright.sync_api import sync_playwright
import os,json
root=Path(__file__).resolve().parents[1]
with sync_playwright() as p:
 engine=os.environ.get('BROWSER','chromium'); b=getattr(p,engine).launch(**({'executable_path':os.environ['CHROMIUM_PATH']} if engine=='chromium' and os.environ.get('CHROMIUM_PATH') else {})); page=b.new_page(viewport={'width':1440,'height':900}); errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 html=(root/'dist/index.html').read_text(encoding='utf-8')
 # Routed test origin supplies real localStorage and reload semantics without contacting a network.
 memory=os.environ.get('TEST_IN_MEMORY')=='1'
 def load(page, saved=None):
  if memory:
   # Synthetic storage only for restricted environments; real origin remains the CI default.
   page.evaluate("saved=>{const m=new Map(saved===null?[]:[['rpg-forge-recovery-v2',saved]]);Object.defineProperty(window,'localStorage',{configurable:true,value:{getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,String(v)),removeItem:k=>m.delete(k)}})}",saved)
   page.set_content(html)
  else:
   page.route('https://forge.test/**',lambda route:route.fulfill(status=200,content_type='text/html',body=html));page.goto('https://forge.test/')
  page.wait_for_selector('.asset-item')
 load(page)
 page.locator('#custStroke').fill('0');page.locator('#studioOpen').click();page.locator('#studioAdd').click();assert page.locator('#studioStroke').input_value()=='0','Zero-width stroke silently replaced'
 page.locator('#studioId').fill('custom_quality');page.locator('#studioName').fill('Quality');page.locator('#studioFill').check();page.locator('#studioDx').fill('2');page.locator('#studioTransform').click();assert page.locator('#studioPath').input_value().startswith('M 7 5');page.locator('#studioUndo').click();assert page.locator('#studioPath').input_value().startswith('M 5 5');page.locator('#studioRedo').click();assert page.locator('#studioPath').input_value().startswith('M 7 5');page.locator('#studioCoordinate').select_option('0');page.locator('#studioCoordinateValue').fill('8');page.locator('#studioCoordinateApply').click();assert page.locator('#studioPath').input_value().startswith('M 8 5');page.locator('#studioCommit').click()
 page.locator('#autoSave').check();page.wait_for_function("localStorage.getItem('rpg-forge-recovery-v2') !== null");
 if memory:
  saved=page.evaluate("localStorage.getItem('rpg-forge-recovery-v2')");page.close();page=b.new_page(viewport={'width':1440,'height':900});page.on('pageerror',lambda e:errors.append(str(e)));load(page,saved)
 else:page.reload();page.wait_for_selector('.asset-item')
 assert page.locator('[data-asset-id=custom_quality]').count()==1;assert page.locator('#autoSave').is_checked()
 page.locator('#studioOpen').click();page.locator('#studioSvgImport').set_input_files({'name':'safe.svg','mimeType':'image/svg+xml','buffer':b'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M 2 2 L 22 22" fill="none" stroke="#ff0000" stroke-width="2"/></svg>'});page.wait_for_function("document.querySelectorAll('#studioLayers option').length === 1");assert page.locator('#studioColor').input_value()=='#ff0000'
 page.locator('#studioSvgImport').set_input_files({'name':'unsafe.svg','mimeType':'image/svg+xml','buffer':b'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><script>alert(1)</script><path d="M 2 2 L 22 22"/></svg>'});page.wait_for_function("document.getElementById('studioError').textContent.length > 0");assert page.locator('#studioLayers option').count()==1
 page.locator('#studioCancel').click();page.locator('#autoSave').uncheck();assert page.evaluate("localStorage.getItem('rpg-forge-recovery-v2')") is None;assert not errors,errors;b.close();print('PASS zero stroke, transforms + undo/redo, reload recovery, SVG allowlist/rejection, storage removal')
