import {test,expect} from '@playwright/test';
// A /tai-chi/ oldal a tusrajzos „Tengely és tempó” (szerzői döntés, 2026-12-12).
for(const width of [360,768,1440])test(`Tengely és tempó page fits at ${width}px`,async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));const failures=[];page.on('response',r=>{if(r.status()>=400&&!r.url().includes('favicon'))failures.push(r.url())});
 await page.setViewportSize({width,height:950});await page.goto('/tai-chi/');await page.evaluate(()=>document.fonts.ready);
 await expect(page.locator('h1')).toHaveCount(1);
 await expect(page.locator('h1')).toContainText('Találj vissza a saját ritmusodhoz');
 for(const id of ['kapuk','kincsek','hova','alapelvek','formaltak','ora','kerdesek','gyakorlas'])await expect(page.locator('#'+id)).toHaveCount(1);
 await expect(page.locator('.practice-facts')).toContainText('10:30-tól');
 await expect(page.locator('.practice-facts')).toContainText('Ingyenes, önkéntes adomány');
 await expect(page.locator('.practice-facts')).toContainText('Hozd magaddal');
 const visible=await page.evaluate(()=>document.body.innerText);
 for(const leftover of ['TESZTÜZEM','PRÓBA','ellenőrizendő','Minta;'])expect(visible).not.toContain(leftover);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth)).toBe(true);
 expect(errors).toEqual([]);expect(failures).toEqual([]);
});
test('homepage Tai Chi door leads to the Tengely és tempó page',async({page})=>{await page.goto('/');await page.locator('.door[href="/tai-chi/"]').click();await expect(page).toHaveURL(/\/tai-chi\/$/);await expect(page.locator('h1')).toContainText('saját ritmusodhoz')});
test('the old #tanar link opens the about section',async({page})=>{await page.goto('/tai-chi/#tanar');await expect(page.locator('#about')).toHaveJSProperty('open',true)});
test('the signup stays hidden without JavaScript, phone and e-mail stay reachable',async({browser})=>{
 const context=await browser.newContext({javaScriptEnabled:false});const page=await context.newPage();await page.goto('/tai-chi/');
 await expect(page.locator('#callback-form')).toBeHidden();await expect(page.locator('.practice-contact a[href^="tel:"]')).toBeVisible();await expect(page.locator('.practice-contact a[href^="mailto:"]')).toBeVisible();await context.close();
});
test('Jövök opens the signup; the individual link selects another time',async({page})=>{
 await page.goto('/tai-chi/');await expect(page.locator('#join-preview')).toBeHidden();
 await page.locator('#join-trigger').click();await expect(page.locator('#callback-form')).toBeVisible();await expect(page.locator('#join-trigger')).toHaveAttribute('aria-expanded','true');
 await page.locator('#individual-trigger').click();await expect(page.locator('[name=time_choice][value=masik]')).toBeChecked();await expect(page.locator('#class-other-time')).toBeVisible();await expect(page.locator('#class-date')).toBeHidden();
});
