"""Release regression: native export round-trip and unsaved editor inputs."""
from pathlib import Path
from playwright.sync_api import sync_playwright
from zipfile import ZipFile
import os
root=Path(__file__).resolve().parents[1]
with sync_playwright() as p:
    engine=os.getenv('BROWSER','chromium')
    b=getattr(p,engine).launch(**({'executable_path':os.environ['CHROMIUM_PATH']} if engine=='chromium' and os.getenv('CHROMIUM_PATH') else {}))
    page=b.new_page(viewport={'width':1440,'height':1000},accept_downloads=True)
    errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
    if os.getenv('TEST_IN_MEMORY')=='1':page.set_content((root/'dist/index.html').read_text(encoding='utf-8'))
    else:page.goto((root/'dist/index.html').as_uri())
    page.wait_for_selector('.asset-item')
    # Exercise the actual exporter and importer for every builtin (without glow).
    result=page.evaluate("""()=>{const settings={primary:'#b8a880',stroke:2,glow:0};const failures=[];for(const a of [...assets,...expansionAssets]){try{const layers=importSvgLayers(svgFor(a,settings));if(layers.length!==1||layers[0].p!==validatePath(a.p)||layers[0].stroke!==2||layers[0].color!==settings.primary||layers[0].fill)failures.push(a.id);}catch(e){failures.push(a.id+': '+e.message);}}return failures;}""")
    assert not result,result
    print('PASS 160 unfiltered exported SVGs re-import with exact canonical geometry/style')
    rejected=page.evaluate("""()=>{const wrap=s=>'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">'+s+'</svg>';const path='<path d="M 2 2 L 20 20"/>';const cases=[wrap('<script>alert(1)</script>'+path),wrap('<path d="M 2 2 L 20 20" onload="alert(1)"/>'),wrap('<image href="https://example.invalid/x"/>'),wrap('<path d="M 2 2 L 20 20" fill="url(https://example.invalid/x)"/>'),wrap('<g><g>'+path+'</g></g>'),wrap('<foreignObject>'+path+'</foreignObject>'),wrap(path.repeat(13)), '<!DOCTYPE svg [<!ENTITY x "x">]>'+wrap(path),wrap('<path d="M 2 2 A 5 5 0 2 0 20 20"/>')];return cases.map(s=>{try{importSvgLayers(s);return false}catch(e){return true}});}""")
    assert all(rejected),rejected
    print('PASS 9 unsafe/unsupported SVG fixtures rejected')
    page.locator('#catalogSearch').fill('sword_elegant');page.locator('.asset-item').click();page.locator('#exportScope').select_option('selected')
    with page.expect_download() as dl:page.locator('#btnZip').click()
    with ZipFile(dl.value.path()) as z:svg=z.read('svg/sword_elegant.svg')
    page.locator('#studioOpen').click()
    def upload(data):page.locator('#studioSvgImport').set_input_files({'name':'test.svg','mimeType':'image/svg+xml','buffer':data});page.wait_for_function("!document.getElementById('studioSvgImport').disabled")
    upload(svg)
    assert page.locator('#studioLayers option').count()==1, page.locator('#studioError').inner_text()
    print('PASS own exported SVG round trip')
    upload(b'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><g transform="scale(2)"><path d="M 2 2 L 20 20"/></g></svg>')
    assert page.locator('#studioLayers option').count()==1 and page.locator('#studioError').inner_text()
    print('PASS unsupported group rejected atomically')
    page.locator('#studioId').fill('custom_roundtrip');page.locator('#studioName').fill('Round trip')
    page.locator('#studioPath').fill('M 2 2 L 18 18')
    page.locator('#studioCommit').click()
    assert page.locator('#studioDialog').is_visible(), 'Unapplied path silently discarded on Save'
    assert 'Apply' in page.locator('#studioError').inner_text()
    page.locator('#studioApplyPath').click();page.locator('#studioCommit').click()
    assert not page.locator('#studioDialog').is_visible()
    print('PASS pending path cannot be silently discarded on Save')
    assert not errors,errors
    b.close()
