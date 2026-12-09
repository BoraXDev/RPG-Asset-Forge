"""Exercise the shipped root entry point, not just dist/index.html."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
with sync_playwright() as p:
    engine=os.environ.get('BROWSER','chromium')
    browser=getattr(p,engine).launch(**({'executable_path':os.environ['CHROMIUM_PATH']} if engine=='chromium' and os.environ.get('CHROMIUM_PATH') else {}))
    page=browser.new_page(accept_downloads=True)
    errors=[]
    page.on('pageerror',lambda error: errors.append(str(error)))
    if os.environ.get('TEST_IN_MEMORY')=='1':
        page.set_content((root/'index.html').read_text(encoding='utf-8'))
    else:
        page.goto((root/'index.html').as_uri())
    assert page.locator('.asset-item').count()==160
    page.locator('#catalogSearch').fill('sword_elegant')
    assert page.locator('.asset-item').count()==1
    page.locator('.asset-item').click()
    page.locator('#exportScope').select_option('selected')
    with page.expect_download(timeout=20000) as result:
        page.locator('#btnZip').click()
    from zipfile import ZipFile
    with ZipFile(result.value.path()) as z:
        assert z.testzip() is None
        assert any(name.endswith('sword_elegant.png') for name in z.namelist())
    page.locator('#studioOpen').click()
    assert page.locator('#studioDialog').is_visible()
    assert not errors, errors
    print('PASS root launch, 160 icons, search, ZIP export and visual studio')
    browser.close()
