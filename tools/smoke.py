"""Optional browser checks. Start the local Node server first."""
import csv
import os
import sys
from playwright.sync_api import sync_playwright, expect

url = sys.argv[1] if len(sys.argv) > 1 else 'http://127.0.0.1:3080/'
with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=os.getenv("CHROMIUM"))
    for width in [360, 1366]:
        page = browser.new_page(viewport={"width": width, "height": 900})
        assert page.goto(url).ok
        expect(page.locator('#diff')).to_have_text('Rs -80.00', timeout=15000)
        assert page.locator('#a option').count() == 116
        assert page.locator('#a optgroup').all_text_contents()[3].startswith('Islamabad')
        assert page.locator('#a optgroup').nth(3).get_attribute('label') == '03 Dec 2026'
        assert page.locator('#a optgroup').nth(4).get_attribute('label') == '26 Nov 2026'
        assert page.locator('#a optgroup').nth(5).get_attribute('label') == '19 Nov 2026'
        assert page.locator('#a optgroup').nth(0).get_attribute('label') == '24 Dec 2026'
        assert page.locator('#first').get_attribute('href').endswith('Annex_17.12.2026.pdf#page=2')
        assert page.locator('#second').get_attribute('href').endswith('Annex_24.12.2026.pdf#page=2')
        with page.expect_download() as latest:
            page.click('#save')
        with latest.value.path().open(encoding='utf-8-sig') as f:
            latest_records = list(csv.reader(f))
        assert latest_records[0][2:] == ['Sukkur · 17 Dec 2026 PKR', 'Sukkur · 24 Dec 2026 PKR']
        assert latest_records[1][2:] == ['3440.00', '3400.00']
        assert latest_records[-1][3].endswith('Annex_24.12.2026.pdf#page=2')
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
        page.click('#swap')
        expect(page.locator('#diff')).to_have_text('+Rs 80.00')
        page.fill('#q0', '-1')
        expect(page.locator('#save')).to_be_disabled()
        page.click('#reset')
        page.select_option('#a', '4')
        page.select_option('#b', '9')
        expect(page.locator('#diff')).to_have_text('+Rs 168.33')
        page.fill('#q0', '0')
        expect(page.locator('#diff')).to_have_text('+Rs 20.31')
        page.click('#reset')
        page.select_option('#a', '14')
        page.select_option('#b', '47')
        with page.expect_download() as event:
            page.click('#save')
        with event.value.path().open(encoding='utf-8-sig') as f:
            records = list(csv.reader(f))
        assert records[0][2:] == ['Islamabad · 03 Dec 2026 PKR', 'Khuzdar · 10 Dec 2026 PKR']
        assert records[1][2:] == ['3603.20', '3265.32']
        for i, suffix in enumerate(['Annex_03.12.2026.pdf#page=1', 'SPI-Annexture_10.12.2026.pdf#page=3']):
            link = page.locator(['#first', '#second'][i]).get_attribute('href')
            assert link.endswith(suffix) and records[-1][i+2] == link
        print(width, 'passed', url)
        page.close()
    browser.close()
