import { expect, test, type Page } from '@playwright/test';
import { hold, menu, openSettings, recordSpeech, spoken, typeCode } from './helpers';

const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true });
const sentence = (page: Page) =>
  page.getByRole('list', { name: 'Frase' }).locator('li:not(.waiting)');

test.beforeEach(async ({ page }) => {
  await recordSpeech(page);
  await page.goto('/');
});

test('monta uma frase passando por uma pasta e fala tudo', async ({ page }) => {
  await button(page, 'quero').click();
  await button(page, 'comidas').click();
  await page.waitForTimeout(600);
  await button(page, 'banana').click();
  await button(page, 'Falar a frase').click();

  await expect(sentence(page)).toHaveText(['QUERO', 'BANANA']);
  expect(await spoken(page)).toEqual(['quero', 'comidas', 'banana', 'quero banana']);

  await button(page, 'Apagar a última').click();
  await expect(sentence(page)).toHaveText(['QUERO']);
  await button(page, 'Início').click();
  await expect(button(page, 'comidas')).toBeVisible();
});

test('toque repetido não duplica a palavra', async ({ page }) => {
  await button(page, 'mais').click();
  await button(page, 'mais').click();
  await expect(sentence(page)).toHaveCount(1);
});

test('começa com 9 figuras e revelar não move nenhuma', async ({ page }) => {
  await expect(page.locator('.grid .cell')).toHaveCount(9);
  const before = await button(page, 'quero').boundingBox();
  await openSettings(page);
  await page.getByLabel('Todas: 18 figuras').check();
  await button(page, 'Voltar à criança').click();
  await expect(page.locator('.grid .cell')).toHaveCount(18);
  expect(await button(page, 'quero').boundingBox()).toEqual(before);
});

test('o botão Atividades abre o menu, e a área do adulto pede código', async ({ page }) => {
  await button(page, 'Atividades').click();
  await expect(page.getByRole('button', { name: /primeiro e depois/i })).toBeVisible();
  await button(page, 'Área do adulto').click();
  await expect(page.getByText('Crie um código')).toBeVisible();
});

test('o botão Atividades pode exigir segurar ou dar lugar ao cadeado', async ({ page }) => {
  await openSettings(page);
  await page.getByLabel('Como ele responde').selectOption('hold');
  await button(page, 'Voltar à criança').click();
  await button(page, 'Atividades').click();
  await expect(button(page, 'quero')).toBeVisible();
  await hold(page, 'Atividades', 1200);
  await expect(page.getByRole('button', { name: /primeiro e depois/i })).toBeVisible();

  await button(page, 'Área do adulto').click();
  await typeCode(page);
  await menu(page, 'Ajustes');
  await page.getByLabel('Como ele responde').selectOption('hidden');
  await button(page, 'Voltar à criança').click();
  await expect(button(page, 'Atividades')).toHaveCount(0);
  await button(page, 'Área do adulto (segure)').click();
  await expect(button(page, 'quero')).toBeVisible();
  await hold(page, 'Área do adulto (segure)', 2200);
  await expect(page.getByText('Digite o código')).toBeVisible();
});

test('ajustes e código continuam depois de reabrir', async ({ page }) => {
  await openSettings(page);
  await page.getByLabel('Letras maiúsculas').uncheck();
  await page.getByLabel('Segurar para a figura responder').selectOption('400');
  await page.reload();

  await expect(button(page, 'quero')).toHaveText('quero');
  await button(page, 'quero').click();
  await expect(sentence(page)).toHaveCount(0);
  await hold(page, 'quero', 600);
  await expect(sentence(page)).toHaveCount(1);

  await button(page, 'Atividades').click();
  await page.waitForTimeout(100);
  await hold(page, 'Atividades', 600);
  await button(page, 'Área do adulto').click();
  for (const digit of '9999') await button(page, digit).click();
  await expect(page.getByRole('alert')).toHaveText('Código incorreto.');
  for (const digit of '1234') await button(page, digit).click();
  await expect(page.getByRole('heading', { name: /O que vamos preparar/ })).toBeVisible();
});

test('quem usava a v0.1 com 18 figuras continua com 18', async ({ browser }) => {
  const page = await (await browser.newContext({ baseURL: 'http://localhost:4273' })).newPage();
  await recordSpeech(page);
  await page.addInitScript(() =>
    localStorage.setItem('curio:settings', '{"mode":"all","pin":"1234"}'),
  );
  await page.goto('/');
  await expect(page.locator('.grid .cell')).toHaveCount(18);
});

test('cabe na tela sem rolar, em celulares, tablets menores e em pé', async ({ page }) => {
  await openSettings(page);
  await page.getByLabel('Todas: 18 figuras').check();
  await button(page, 'Voltar à criança').click();
  for (const [width, height] of [
    [1280, 800],
    [1024, 600],
    [960, 600],
    [800, 1280],
    [600, 960],
    // celulares: em pé e deitados, do mais estreito ao mais comprido
    [360, 640],
    [360, 800],
    [412, 915],
    [640, 360],
    [800, 360],
    [915, 412],
    // tamanhos de transição: janela dividida, dobrável, notebook, quadrado
    [1366, 768],
    [700, 700],
    [540, 720],
    [480, 800],
    [568, 320],
  ]) {
    await page.setViewportSize({ width, height });
    await expect(page.locator('.grid .cell')).toHaveCount(18);
    // a prancha troca de layout quando a tela muda; espera ela se acomodar
    await page.evaluate(
      () => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))),
    );
    const outside = await page.evaluate(() => {
      const parts = [...document.querySelectorAll('.grid .cell, .bar button, .cell span')];
      return parts
        .filter((el) => {
          const r = el.getBoundingClientRect();
          return (
            r.right > innerWidth + 1 ||
            r.bottom > innerHeight + 1 ||
            el.scrollWidth > el.clientWidth + 1
          );
        })
        .map((el) => el.textContent);
    });
    expect(outside, `${width}x${height}`).toEqual([]);
    // alvo de toque para uma criança pequena: nada abaixo de 56 px
    const tooSmall = await page.evaluate(() =>
      [...document.querySelectorAll('.grid .cell, .bar button')]
        .filter((el) => {
          const r = el.getBoundingClientRect();
          return r.width < 56 || r.height < 56;
        })
        .map((el) => el.getAttribute('aria-label')),
    );
    expect(tooSmall, `${width}x${height} pequenos`).toEqual([]);
  }
});

test('a prancha se adapta a qualquer medida realista, sem faixas de tamanho', async ({ page }) => {
  await openSettings(page);
  await page.getByLabel('Todas: 18 figuras').check();
  await button(page, 'Voltar à criança').click();
  const problems: string[] = [];
  for (const width of [320, 360, 400, 480, 560, 600, 700, 800, 900, 1024, 1280, 1600]) {
    for (const height of [320, 360, 480, 560, 640, 800, 1000, 1280]) {
      // janelas minúsculas nos dois sentidos não existem em aparelhos de verdade
      if (width < 560 && height < 560) continue;
      await page.setViewportSize({ width, height });
      await page.evaluate(
        () => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))),
      );
      const found = await page.evaluate(() => {
        const out = new Set<string>();
        for (const el of document.querySelectorAll('.grid .cell, .bar button, .cell span')) {
          const r = el.getBoundingClientRect();
          if (r.right > innerWidth + 1 || r.bottom > innerHeight + 1) out.add('fora da tela');
          if (el.scrollWidth > el.clientWidth + 1) out.add('texto cortado');
          if (el.matches('.cell, .bar button') && (r.width < 56 || r.height < 56))
            out.add(`${Math.round(r.width)}×${Math.round(r.height)} px`);
        }
        return [...out];
      });
      if (found.length) problems.push(`${width}×${height}: ${found.join(', ')}`);
    }
  }
  expect(problems).toEqual([]);
});
