import { expect, test, type Page } from '@playwright/test';
import { menu, openAdult, recordSpeech, spoken, typeCode } from './helpers';

test.use({
  permissions: ['microphone'],
  launchOptions: {
    args: ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream'],
  },
});

const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true });

async function addFigure(page: Page, label: string) {
  await openAdult(page);
  await page.getByRole('button', { name: /Nova figura/ }).click();
  await page.getByLabel('Galeria').setInputFiles('public/icons/icon-512.png');
  await button(page, 'Usar foto').click();
  await page.getByLabel('Nome que aparece').fill(label);
  await button(page, 'Gravar a minha voz').click();
  await page.waitForTimeout(700);
  await button(page, 'Parar gravação').click();
  await expect(button(page, 'Ouvir gravação')).toBeVisible();
  await button(page, 'Salvar').click();
  await expect(page.getByRole('heading', { name: 'Pasta Comidas' })).toBeVisible();
}

test.beforeEach(async ({ page }) => {
  await recordSpeech(page);
  await page.goto('/');
});

test('figura nova com foto e voz aparece na prancha e continua depois de reabrir', async ({
  page,
}) => {
  await addFigure(page, 'pipoca');
  await page.reload();
  await button(page, 'comidas').click();
  await page.waitForTimeout(600);
  await expect(button(page, 'pipoca').locator('img')).toHaveAttribute('src', /^blob:/);
  await button(page, 'pipoca').click();
  // a gravação substitui a voz do aparelho
  expect(await spoken(page)).toEqual(['comidas']);
});

test('cópia de segurança restaura em outro aparelho', async ({ page, browser }) => {
  await addFigure(page, 'pipoca');
  await menu(page, 'Início');
  await expect(page.getByText('Há mudanças que ainda não estão')).toBeVisible();
  const download = page.waitForEvent('download');
  await button(page, 'Salvar cópia').click();
  const file = await (await download).path();
  await expect(page.getByText('Há mudanças que ainda não estão')).toHaveCount(0);

  const other = await (await browser.newContext({ baseURL: 'http://localhost:4273' })).newPage();
  await recordSpeech(other);
  await other.goto('/');
  await openAdult(other);
  other.on('dialog', (dialog) => void dialog.accept());
  await other.getByLabel('Restaurar cópia').setInputFiles(file);
  await expect(other.getByRole('status')).toContainText('restaurada');
  await button(other, 'Voltar à criança').click();
  await button(other, 'comidas').click();
  await expect(button(other, 'pipoca').locator('img')).toHaveAttribute('src', /^blob:/);
});

test('editor esconde, move e desfaz', async ({ page }) => {
  await openAdult(page);
  await menu(page, 'Prancha');
  await button(page, 'Esconder quero').click();
  await expect(button(page, 'Mostrar quero')).toBeVisible();
  await button(page, 'Desfazer').click();
  await expect(button(page, 'Esconder quero')).toBeVisible();

  await button(page, 'Mover').click();
  await button(page, 'Mover comer').click();
  await button(page, 'Mover beber').click();
  await button(page, 'Voltar à criança').click();
  const comer = (await button(page, 'comer').boundingBox())!;
  const beber = (await button(page, 'beber').boundingBox())!;
  expect(beber.x).toBeLessThan(comer.x);
});

test('primeiro acesso escolhe quantas figuras aparecem', async ({ browser }) => {
  const page = await (await browser.newContext({ baseURL: 'http://localhost:4273' })).newPage();
  await recordSpeech(page, false);
  await page.goto('/');
  await button(page, 'Preparar o aparelho').click();
  await page.getByRole('button', { name: /Todas · 18/ }).click();
  await button(page, 'Continuar').click();
  await expect(page.locator('.grid .cell')).toHaveCount(18);
  await page.reload();
  await expect(page.locator('.grid .cell')).toHaveCount(18);
});

test('frase grande, rotina, apoios e atividades abrem e voltam', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));

  await button(page, 'quero').click();
  await button(page, 'Mostrar a frase grande').click();
  await expect(page.getByRole('button', { name: /ouvir de novo/i })).toBeVisible();
  await button(page, 'Voltar para a prancha').click();

  for (const [shortcut, content] of [
    [/Primeiro e depois/, /pronto/i],
    [/Meu dia/, /pronto/i],
    [/Temporizador/, /começar/i],
    [/Calma/, /triste/i],
    [/Onde dói/, /barriga/i],
  ]) {
    await openAdult(page);
    await page.getByRole('button', { name: shortcut }).click();
    await expect(page.getByRole('button', { name: content }).first()).toBeVisible();
    await button(page, 'Voltar para a prancha').click();
  }

  await openAdult(page);
  await menu(page, 'Atividades');
  for (const name of [/cadê/i, /iguais/i, /canta comigo/i]) {
    await page.getByRole('button', { name }).click();
    await button(page, 'Voltar para as atividades').click();
  }
  expect(errors).toEqual([]);
});

test('rotina abre sem código, e mudar pede o código e cai na configuração', async ({ page }) => {
  await button(page, 'Atividades').click();
  await page.getByRole('button', { name: /meu dia/i }).click();
  await page.getByRole('button', { name: /pronto/i }).click();
  await button(page, 'Mudar').click();
  await button(page, 'Voltar').click();
  await expect(page.getByRole('heading', { name: /meu dia/i })).toBeVisible();
  await button(page, 'Mudar').click();
  await typeCode(page);
  await expect(page.getByRole('heading', { name: 'Rotina' })).toBeVisible();
});

test('código e área do adulto cabem em qualquer largura', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 640 });
  await page.getByRole('button', { name: 'Atividades', exact: true }).click();
  await page.getByRole('button', { name: 'Área do adulto' }).click();
  const outside = () =>
    page.evaluate(() =>
      [...document.querySelectorAll('main *, .content *')]
        .filter((el) => el.getBoundingClientRect().right > innerWidth + 1)
        .map((el) => `${el.tagName}.${el.className}`),
    );
  await typeCode(page);
  for (const width of [320, 360, 480, 640, 700, 820, 1024, 1280]) {
    await page.setViewportSize({ width, height: 800 });
    for (const name of ['Início', 'Prancha', 'Rotina', 'Progresso', 'Ajustes']) {
      await page.locator('nav').getByRole('button', { name, exact: true }).click();
      expect(await outside(), `${name} em ${width}`).toEqual([]);
    }
  }
});
