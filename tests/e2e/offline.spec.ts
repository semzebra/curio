import { expect, test } from '@playwright/test';
import { openSettings, recordSpeech, spoken } from './helpers';

test.beforeEach(async ({ page }) => recordSpeech(page));

test('abre a prancha e fala sem internet', async ({ page, context }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));

  await page.goto('/');
  await page.evaluate(() => navigator.serviceWorker.ready);

  await context.setOffline(true);
  await page.reload();

  await page.getByRole('button', { name: 'quero', exact: true }).click();
  expect(await spoken(page)).toEqual(['quero']);
  const broken = await page.evaluate(async () => {
    await document.fonts.ready;
    return [...document.images]
      .filter((i) => !i.complete || i.naturalWidth === 0)
      .map((i) => i.src);
  });
  expect(broken).toEqual([]);
  expect(await page.evaluate(() => document.fonts.check('700 16px Andika'))).toBe(true);
  expect(errors).toEqual([]);
});

test('o teste de voz continua disponível nos ajustes', async ({ page }) => {
  await page.goto('/');
  await openSettings(page);
  await page.getByRole('button', { name: 'Teste de voz e relatório' }).click();
  await page.getByRole('button', { name: 'água' }).click();
  await expect(page.getByLabel('Relatório do teste')).toHaveValue(/"água"/);
});

test('o manifesto permite instalar', async ({ page, request }) => {
  await page.goto('/');
  const href = await page.locator('link[rel="manifest"]').getAttribute('href');
  const manifest = await (await request.get(new URL(href!, page.url()).href)).json();
  expect(manifest.name).toBe('Curió');
  expect(manifest.icons.map((i: { sizes: string }) => i.sizes)).toContain('512x512');
  for (const icon of manifest.icons) {
    expect((await request.get(`/${icon.src}`)).ok(), icon.src).toBe(true);
  }
});

test('navegador antigo vê um aviso em vez de tela em branco', async ({ page }) => {
  await page.addInitScript(() =>
    Object.defineProperty(window, 'structuredClone', { value: undefined }),
  );
  await page.goto('/');
  await expect(
    page.getByRole('heading', { name: /precisa de um navegador mais novo/ }),
  ).toBeVisible();
  await expect(page.locator('#root')).toBeHidden();
});

test('sem voz instalada ou só com voz pela internet, o adulto é avisado', async ({ page }) => {
  await page.addInitScript(() => {
    const online = [{ name: 'pt online', lang: 'pt-BR', localService: false, voiceURI: 'pt' }];
    window.speechSynthesis.getVoices = () => online as SpeechSynthesisVoice[];
  });
  await page.goto('/');
  await openSettings(page);
  await expect(
    page.getByRole('alert').filter({ hasText: 'só funcionam com internet' }),
  ).toBeVisible();
  await expect(page.getByText('Acesso Guiado').first()).toBeVisible();
  await expect(page.getByText(/Instalar no aparelho|Para instalar/)).toBeVisible();
});
