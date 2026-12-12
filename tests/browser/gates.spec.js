import {test,expect} from '@playwright/test';

function contrastOnWatermark(background,opacity) {
  const rgb=background.match(/[\d.]+/g).slice(0,3).map(Number);
  const linear=rgb.map(c=>{
    const value=(c*(1-opacity)+255*opacity)/255;
    return value<=.04045?value/12.92:((value+.055)/1.055)**2.4;
  });
  return 1.05/(linear[0]*.2126+linear[1]*.7152+linear[2]*.0722+.05);
}

test('each gate highlights in its own green and stays readable over its centered symbol',async({page})=>{
  await page.setViewportSize({width:1440,height:1000});
  await page.goto('/');
  const gates=page.locator('.path-gates .door');
  const backgrounds=[];
  for(let n=0;n<4;n++){
    const gate=gates.nth(n),mark=gate.locator('.line-icon');
    await gate.hover();
    await expect(gate).toHaveCSS('color','rgb(255, 255, 255)');
    // A jelkép kiemeléskor halványabb is lehet (a szöveg fehér lesz): az átmenet végét várjuk,
    // és az olvashatóságot a tényleges kontraszt dönti el, nem az áttetszőség iránya.
    let last=-1;
    await expect.poll(async()=>{const now=await mark.evaluate(el=>Number(getComputedStyle(el).opacity));const settled=now===last;last=now;return settled;},{intervals:[120,120,120,120,120]}).toBe(true);
    const styles=await gate.evaluate(el=>({background:getComputedStyle(el).backgroundColor,opacity:Number(getComputedStyle(el.querySelector('.line-icon')).opacity)}));
    backgrounds.push(styles.background);
    expect(contrastOnWatermark(styles.background,styles.opacity)).toBeGreaterThanOrEqual(4.5);
    for(const element of await gate.locator('h3,p,p span,p strong,.door-link').all())await expect(element).toHaveCSS('color','rgb(255, 255, 255)');
    const card=await gate.boundingBox(),symbol=await mark.boundingBox();
    expect(Math.abs(card.x+card.width/2-symbol.x-symbol.width/2)).toBeLessThan(1);
    expect(Math.abs(card.y+card.height/2-symbol.y-symbol.height/2)).toBeLessThan(1);
  }
  expect(new Set(backgrounds).size).toBe(4);
});

test('keyboard users get the same highlight and can enter the chosen path',async({page})=>{
  await page.goto('/');
  await page.keyboard.press('Tab');
  const gates=page.locator('.path-gates .door');
  for(let n=0;n<4;n++){
    const gate=gates.nth(n);
    await gate.focus();
    expect(await gate.evaluate(el=>el.matches(':focus-visible'))).toBe(true);
    await expect(gate).toHaveCSS('color','rgb(255, 255, 255)');
    await expect(gate).toHaveCSS('outline-style','solid');
  }
  await gates.first().focus();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/tai-chi\/$/);
  await expect(page.locator('h1')).toContainText('saját ritmusodhoz');
});

test('reduced motion keeps the highlight without moving the gate',async({page})=>{
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.goto('/');
  const gate=page.locator('.path-gates .door').first();
  await gate.hover();
  await expect(gate).toHaveCSS('color','rgb(255, 255, 255)');
  await expect(gate).toHaveCSS('transition-duration','0s');
  await expect(gate).toHaveCSS('transform','none');
});

test('a touch user can open a gate with a single tap',async({browser,baseURL})=>{
  const context=await browser.newContext({baseURL,viewport:{width:390,height:844},isMobile:true,hasTouch:true});
  try{
    const page=await context.newPage();
    await page.goto('/');
    const gate=page.locator('.path-gates .door').first();
    await expect(gate).not.toHaveCSS('color','rgb(255, 255, 255)');
    await gate.tap();
    await expect(page).toHaveURL(/\/tai-chi\/$/);
    await expect(page.locator('h1')).toContainText('saját ritmusodhoz');
  }finally{await context.close();}
});
