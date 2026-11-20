import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';

async function ready(page: Page) {
  await page.goto('/');
  await expect(page.getByText('Model terverifikasi', { exact: true })).toBeVisible({ timeout: 30000 });
}
async function sample(page: Page) {
  await page.getByRole('button', { name: /Contoh MNIST/ }).click();
  await expect(page.locator('.predicted-digit')).toHaveText(['7','7','7','7','7','7']);
}

test('two synthesized fingers cannot bridge strokes or end the primary contact', async ({ browser }) => {
  const context = await browser.newContext({ viewport: {width:375,height:812}, hasTouch:true, isMobile:true });
  const page=await context.newPage();
  try {
    await ready(page);await page.locator('canvas').scrollIntoViewIfNeeded();
    const box=(await page.locator('canvas').boundingBox())!;
    const cdp=await context.newCDPSession(page);
    const point=(x:number,y:number,id:number)=>({x:box.x+box.width*x,y:box.y+box.height*y,id});
    const send=async(type:string,points:{x:number;y:number;id:number}[])=>{await cdp.send('Input.dispatchTouchEvent',{type,touchPoints:points});await page.waitForTimeout(60);};
    let requests=0;page.on('request',r=>{if(r.url().endsWith('/api/predict'))requests++;});
    const pixel=(x:number,y:number)=>page.locator('canvas').evaluate((canvas:HTMLCanvasElement,pos)=>[...canvas.getContext('2d')!.getImageData(pos[0],pos[1],1,1).data],[x,y]);
    await send('touchStart',[point(.25,.25,1)]);await send('touchMove',[point(.25,.55,1)]);
    await send('touchStart',[point(.25,.55,1),point(.75,.25,2)]);
    await send('touchMove',[point(.25,.65,1),point(.75,.35,2)]);
    expect(await pixel(280,280)).toEqual([255,255,255,255]);
    await send('touchEnd',[point(.75,.35,2)]);await send('touchMove',[point(.25,.9,1)]);
    expect(await pixel(140,448)).toEqual([23,32,51,255]);
    expect(requests).toBe(0);
    const response=page.waitForResponse(r=>r.url().endsWith('/api/predict'));
    await send('touchEnd',[]);
    expect((await response).ok()).toBe(true);
    await expect.poll(()=>requests).toBe(1);
    await expect(page.locator('.model-cards')).toHaveAttribute('data-result-state','current');
  } finally { await context.close(); }
});

test('pending and failed corruption updates keep clearly labeled previous results', async ({ page }) => {
  await ready(page);await sample(page);
  const previews=await page.locator('.preview-images img').evaluateAll(images=>images.map(image=>(image as HTMLImageElement).src));
  let release!:()=>void;
  const gate=new Promise<void>(resolve=>{release=resolve;});
  await page.route('**/api/predict',async route=>{await gate;await route.continue().catch(()=>{});});
  const response=page.waitForResponse(r=>r.url().endsWith('/api/predict')&&r.request().postDataJSON().level===.3);
  await page.getByRole('slider').fill('0.3');
  await expect(page.locator('.model-cards')).toHaveAttribute('data-result-state','previous');
  await expect(page.locator('.comparison-toolbar')).toContainText('Hasil sebelumnya · Tanpa gangguan');
  await expect(page.locator('.predicted-digit')).toHaveText(['7','7','7','7','7','7']);
  await expect(page.locator('.change-chip')).toHaveText(['Asli','Asli','Asli','Asli','Asli','Asli']);
  expect(await page.locator('.preview-images img').evaluateAll(images=>images.map(image=>(image as HTMLImageElement).src))).toEqual(previews);
  release();expect((await response).ok()).toBe(true);
  await expect(page.locator('.model-cards')).toHaveAttribute('data-result-state','current');
  await page.unroute('**/api/predict');
  await page.route('**/api/predict',route=>route.fulfill({status:503,contentType:'application/json',body:JSON.stringify({detail:'Pembaruan tidak tersedia.'})}));
  await page.getByRole('slider').fill('0.2');
  await expect(page.getByRole('alert')).toContainText('Pembaruan tidak tersedia.');
  await expect(page.locator('.model-cards')).toHaveAttribute('data-result-state','previous');
  await expect(page.locator('.comparison-toolbar')).toContainText('pembaruan gagal');
  await page.getByRole('button',{name:/Hapus/}).click();
  await expect(page.locator('.model-cards')).toHaveAttribute('data-result-state','empty');
  await expect(page.locator('.predicted-digit')).toHaveText(['—','—','—','—','—','—']);
  await expect(page.locator('.preview-images img')).toHaveCount(0);
});

test('all six compact predictions remain beside the mobile slider', async ({ page }) => {
  await page.setViewportSize({width:375,height:812});await ready(page);await sample(page);
  const summary=page.getByRole('region',{name:'Ringkasan prediksi'});
  await expect(summary).toBeVisible();
  await expect(summary.locator('.summary-digit')).toHaveText(['7','7','7','7','7','7']);
  await page.getByRole('slider').evaluate(element=>element.scrollIntoView({block:'center'}));
  for(const digit of await summary.locator('.summary-digit').all()) await expect(digit).toBeInViewport();
  const separation=await page.evaluate(()=>document.querySelector('.summary-digit')!.getBoundingClientRect().y-document.querySelector('#robustness')!.getBoundingClientRect().y);
  expect(separation).toBeLessThan(200);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  await page.screenshot({path:'artifacts/cnn-lab-mobile-summary.png',fullPage:false});
  await page.route('**/api/predict',route=>route.fulfill({status:503,contentType:'application/json',body:JSON.stringify({detail:'Pembaruan tidak tersedia.'})}));
  await page.getByRole('slider').fill('0.3');
  await expect(summary).toContainText('Pembaruan tidak tersedia.');
  await expect(summary.getByRole('button',{name:'Coba lagi prediksi'})).toBeVisible();
  await page.unroute('**/api/predict');
  await summary.getByRole('button',{name:'Coba lagi prediksi'}).click();
  await expect(page.locator('.model-cards')).toHaveAttribute('data-result-state','current');
  await expect(summary.getByRole('button',{name:'Coba lagi prediksi'})).toHaveCount(0);

});
