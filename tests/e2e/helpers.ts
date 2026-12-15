import { expect, type Page } from '@playwright/test';

/** Troca a voz do navegador por uma que só anota o que seria falado. */
export async function recordSpeech(page: Page, welcomed = true) {
  if (welcomed) await page.addInitScript(() => localStorage.setItem('curio:welcomed', '1'));
  await page.addInitScript(() => {
    const spoken: string[] = [];
    Object.assign(window, { spoken });
    window.speechSynthesis.speak = (u) => {
      spoken.push(u.text);
      setTimeout(() => {
        u.onstart?.(new Event('start') as SpeechSynthesisEvent);
        u.onend?.(new Event('end') as SpeechSynthesisEvent);
      }, 0);
    };
    window.speechSynthesis.cancel = () => {};
  });
}

export const spoken = (page: Page) =>
  page.evaluate(() => (window as unknown as { spoken: string[] }).spoken);

export async function hold(page: Page, name: string | RegExp, ms: number) {
  const box = (await page.getByRole('button', { name }).boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.waitForTimeout(ms);
  await page.mouse.up();
}

/** Atividades → Área do adulto → código (criado na primeira vez). */
export async function openAdult(page: Page) {
  await page.getByRole('button', { name: 'Atividades', exact: true }).click();
  await page.getByRole('button', { name: 'Área do adulto' }).click();
  await typeCode(page);
  await expect(page.getByRole('heading', { name: /O que vamos preparar/ })).toBeVisible();
}

export async function typeCode(page: Page) {
  await expect(page.getByRole('heading', { name: 'Área do adulto' })).toBeVisible();
  const create = await page.getByText('Crie um código').count();
  for (let round = 0; round < (create ? 2 : 1); round++) {
    for (const digit of '1234')
      await page.getByRole('button', { name: digit, exact: true }).click();
  }
}

export const menu = (page: Page, name: string) =>
  page
    .getByRole('navigation', { name: 'Área do adulto' })
    .getByRole('button', { name, exact: true })
    .click();

export async function openSettings(page: Page) {
  await openAdult(page);
  await menu(page, 'Ajustes');
  await expect(page.getByRole('heading', { name: 'Ajustes' })).toBeVisible();
}
