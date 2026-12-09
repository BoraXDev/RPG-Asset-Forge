from pathlib import Path
from playwright.sync_api import sync_playwright
from zipfile import ZipFile
from PIL import Image
import os,json,io
root=Path(__file__).resolve().parents[1]
with sync_playwright() as p:
 engine=os.environ.get('BROWSER','chromium'); b=getattr(p,engine).launch(**({'executable_path':os.environ['CHROMIUM_PATH']} if engine=='chromium' and os.environ.get('CHROMIUM_PATH') else {}));page=b.new_page(viewport={'width':1440,'height':900},accept_downloads=True);errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 page.set_content((root/'dist/index.html').read_text(encoding='utf-8')) if os.environ.get('TEST_IN_MEMORY')=='1' else page.goto((root/'dist/index.html').as_uri());page.wait_for_selector('.asset-item')
 assert page.locator('#studioOpen').count()==1,'Visual studio missing'
 page.locator('#studioOpen').click();page.locator('#studioId').fill('custom_studio_test');page.locator('#studioName').fill('Layered test');page.locator('#studioShape').select_option('rectangle');page.locator('#studioAdd').click();page.locator('#studioColor').fill('#ff0000');page.locator('#studioInherit').uncheck();page.locator('#studioFill').check();page.locator('#studioShape').select_option('diamond');page.locator('#studioAdd').click();page.locator('#studioInherit').uncheck();page.locator('#studioColor').fill('#00ff00');page.locator('#studioFill').check();assert page.locator('#studioLayers option').count()==2
 page.locator('#studioUndo').click();page.locator('#studioRedo').click();page.locator('#studioUp').click();page.locator('#studioCommit').click();assert not page.locator('#studioDialog').is_visible();page.locator('#catalogSearch').fill('custom_studio_test');page.locator('.asset-item').click();page.locator('#exportScope').select_option('selected')
 with page.expect_download() as d:page.locator('#btnAtlas').click()
 with ZipFile(d.value.path()) as z:
  svg=z.read('svg/custom_studio_test.svg').decode();assert svg.count('<path ')==2 and '#ff0000' in svg and '#00ff00' in svg
  im=Image.open(io.BytesIO(z.read('png_3x/custom_studio_test.png'))).convert('RGBA');assert im.getbbox();colors=im.getcolors(100000);assert any(r>200 and g<30 and a>200 for n,(r,g,b,a) in colors);assert any(g>200 and r<30 and a>200 for n,(r,g,b,a) in colors)
  atlas=json.loads(z.read('atlas/phaser.json'));assert atlas['frames']['custom_studio_test']['frame']['w']==72
 with page.expect_download() as d:page.locator('#saveWorkspace').click()
 data=Path(d.value.path()).read_bytes();w=json.loads(data);assert w['version']==2 and len(w['custom'][0]['layers'])==2
 page.locator('#removeCustom').click();page.locator('#loadWorkspace').set_input_files({'name':'workspace.json','mimeType':'application/json','buffer':data});page.wait_for_function("document.getElementById('workspaceStatus').textContent.includes('Loaded')");page.locator('#catalogSearch').fill('custom_studio_test');page.locator('.asset-item').click();page.locator('#editCustom').click();assert page.locator('#studioDialog').is_visible() and page.locator('#studioLayers option').count()==2
 page.locator('#studioCancel').click();page.locator('#studioOpen').click();canvas=page.locator('#studioCanvas');box=canvas.bounding_box();canvas.click(position={'x':box['width']*.25,'y':box['height']*.25});canvas.click(position={'x':box['width']*.75,'y':box['height']*.25});canvas.click(position={'x':box['width']*.5,'y':box['height']*.75});page.locator('#studioFinish').click();assert page.locator('#studioLayers option').count()==1;assert ' L ' in page.locator('#studioPath').input_value();page.set_viewport_size({'width':320,'height':720});assert page.locator('#studioDialog').evaluate('el=>el.scrollWidth<=el.clientWidth');page.locator('#studioCancel').click();page.set_viewport_size({'width':1440,'height':900});page.locator('#palette').select_option('forest');assert page.locator('#custPrimary').input_value()=='#73d6a0';assert not errors,errors;b.close();print('PASS studio layer edit, undo/redo, reorder, SVG/PNG/atlas, workspace migration, reopen and palette')
