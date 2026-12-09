from pathlib import Path
from playwright.sync_api import sync_playwright
import json,os
root=Path(__file__).resolve().parents[1]
with sync_playwright() as p:
    engine=os.environ.get('BROWSER','chromium')
    browser=getattr(p,engine).launch(**({'executable_path':os.environ['CHROMIUM_PATH']} if engine=='chromium' and os.environ.get('CHROMIUM_PATH') else {}))
    page=browser.new_page(accept_downloads=True)
    errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
    if os.environ.get('TEST_IN_MEMORY')=='1':page.set_content((root/'dist/index.html').read_text(encoding='utf-8'))
    else:page.goto((root/'dist/index.html').as_uri())
    page.wait_for_selector('.asset-item');page.locator('#themeSciFi').click();page.locator('#largeSize').select_option('256');page.locator('#custPrimary').evaluate("e=>{e.value='#123456';e.dispatchEvent(new Event('input'))}");page.locator('[data-id=fire_mod]').check()
    assert page.locator('#savePreset').count()==1, 'Preset export control missing'
    with page.expect_download() as d:page.locator('#savePreset').click()
    data=Path(d.value.path()).read_bytes();preset=json.loads(data)
    assert preset['size']==256 and preset['primary']=='#123456' and preset['mods']==['fire_mod'] and preset['theme']=='sci-fi'
    page.locator('#themeDark').click();page.locator('#preset32').click();page.locator('#resetStyle').click();page.locator('[data-id=fire_mod]').uncheck()
    def load(data):page.locator('#loadPreset').set_input_files({'name':'preset.json','mimeType':'application/json','buffer':data})
    load(data);page.wait_for_function("document.getElementById('presetStatus').textContent.includes('Loaded')");assert page.locator('body').get_attribute('data-theme')=='sci-fi';assert page.locator('#largeSize').input_value()=='256';assert page.locator('#custPrimary').input_value()=='#123456';assert page.locator('[data-id=fire_mod]').is_checked()
    for bad in [b'{broken',json.dumps(dict(preset,primary='not-a-color')).encode(),json.dumps(dict(preset,mods=['unknown'])).encode(),b' '*17000]:
        load(bad);page.wait_for_function("document.getElementById('presetStatus').textContent.includes('Invalid')");assert page.locator('#custPrimary').input_value()=='#123456';assert page.locator('#largeSize').input_value()=='256'
    assert not errors,errors
    print('PASS preset round-trip, invalid JSON, invalid color, unknown modifier, oversized file, no page errors')
    browser.close()
