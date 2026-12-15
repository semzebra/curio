import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { menu, openAdult, openSettings, recordSpeech, spoken, typeCode } from './helpers';

test.use({
  permissions: ['microphone'],
  launchOptions: {
    args: ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream'],
  },
});

const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true });
/** Vai a uma pasta pela lista "Todas as pastas" do editor. */
const tab = async (page: Page, name: string) => {
  const tree = page.locator('.folder-tree');
  if ((await tree.getAttribute('open')) === null) await tree.getByText('Todas as pastas').click();
  await tree.getByRole('button', { name, exact: true }).click();
};

/** Toca na figura do editor e escolhe uma ação, sem trocar de modo. */
async function act(page: Page, figure: string, action: string) {
  await button(page, figure).click();
  await page
    .getByRole('group', { name: `Ações de ${figure.replace(' (escondida)', '')}` })
    .getByRole('button', { name: action, exact: true })
    .click();
}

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

test('editor esconde, move e desfaz sem trocar de modo', async ({ page }) => {
  await openAdult(page);
  await menu(page, 'Prancha');
  await act(page, 'quero', 'Esconder');
  await expect(button(page, 'quero (escondida)')).toBeVisible();
  await act(page, 'quero (escondida)', 'Mostrar');
  await expect(button(page, 'quero')).toBeVisible();
  await act(page, 'quero', 'Esconder');
  await button(page, 'Desfazer').click();
  await expect(button(page, 'quero')).toBeVisible();

  // mover por dois toques: figura e depois destino
  await act(page, 'comer', 'Mover');
  await expect(page.locator('.moving-bar')).toContainText('Movendo “comer”');
  await button(page, 'beber').click();
  await button(page, 'Voltar à criança').click();
  const comer = (await button(page, 'comer').boundingBox())!;
  const beber = (await button(page, 'beber').boundingBox())!;
  expect(beber.x).toBeLessThan(comer.x);
});

test('arrastar uma figura para outra troca as duas de lugar', async ({ page }) => {
  await openAdult(page);
  await menu(page, 'Prancha');
  const from = (await button(page, 'banheiro').boundingBox())!;
  const to = (await button(page, 'mamãe (escondida)').boundingBox())!;
  const mid = (box: typeof from) => [box.x + box.width / 2, box.y + box.height / 2] as const;
  await page.mouse.move(...mid(from));
  await page.mouse.down();
  await page.mouse.move(...mid(to), { steps: 8 });
  await page.mouse.up();
  // arrastar não abre as ações
  await expect(page.getByRole('group', { name: /Ações de/ })).toHaveCount(0);
  // o aviso de cópia pode empurrar a página; o que vale é a posição relativa
  const after = (await button(page, 'banheiro').boundingBox())!;
  const other = (await button(page, 'mamãe (escondida)').boundingBox())!;
  expect(Math.abs(after.x - to.x)).toBeLessThan(2);
  expect(Math.abs(other.x - from.x)).toBeLessThan(2);
  expect(Math.abs(after.y - other.y - (to.y - from.y))).toBeLessThan(2);
  await button(page, 'Desfazer').click();
  const back = (await button(page, 'banheiro').boundingBox())!;
  expect(Math.abs(back.x - from.x)).toBeLessThan(2);
});

test('esconder várias de uma vez, e só com o teclado', async ({ page }) => {
  await openAdult(page);
  await menu(page, 'Prancha');
  await button(page, 'Esconder várias').click();
  await button(page, 'comer').click();
  await button(page, 'beber').click();
  await expect(button(page, 'comer (escondida)')).toBeVisible();
  await expect(button(page, 'beber (escondida)')).toBeVisible();
  await button(page, 'Terminar').click();

  // teclado: Enter na figura, Tab até a ação, Escape fecha
  await button(page, 'comer (escondida)').focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('group', { name: 'Ações de comer' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('group', { name: /Ações de/ })).toHaveCount(0);
  await expect(button(page, 'comer (escondida)')).toBeFocused();
});

test('o menu do adulto não leva de volta para fora da área', async ({ page }) => {
  await openAdult(page);
  await expect(page.locator('nav').getByRole('button', { name: 'Atividades' })).toHaveCount(0);
});

test('tira uma figura da prancha, e o desfazer e as originais a trazem de volta', async ({
  page,
}) => {
  await openAdult(page);
  await menu(page, 'Prancha');
  await act(page, 'banheiro', 'Tirar');
  await expect(page.getByRole('alert').filter({ hasText: 'foi tirada' })).toBeVisible();
  await expect(button(page, 'banheiro')).toHaveCount(0);
  await button(page, 'Desfazer').click();
  await expect(button(page, 'banheiro')).toBeVisible();

  // núcleo pede uma confirmação
  await act(page, 'quero', 'Tirar');
  await expect(button(page, 'quero')).toBeVisible();
  await page.getByRole('button', { name: 'Confirmar: tirar' }).click();
  await expect(button(page, 'quero')).toHaveCount(0);
  await page.getByRole('button', { name: /Trazer de volta as originais/ }).click();
  await expect(button(page, 'quero')).toBeVisible();

  // pasta com figuras não sai
  await act(page, 'comidas', 'Tirar');
  await expect(page.getByRole('alert').filter({ hasText: 'Esvazie a pasta' })).toBeVisible();
});

test('pasta abre pelas ações, e espaço vazio oferece nova figura', async ({ page }) => {
  await openAdult(page);
  await menu(page, 'Prancha');
  await act(page, 'comidas', 'Abrir');
  await expect(page.getByRole('heading', { name: 'Pasta Comidas' })).toBeVisible();
  await button(page, 'Espaço vazio 17').click();
  await page
    .getByRole('group', { name: 'Espaço vazio' })
    .getByRole('button', { name: 'Nova figura' })
    .click();
  await expect(page.getByLabel('Nome que aparece')).toBeVisible();
});

async function newFolder(page: Page, space: number, name: string) {
  await button(page, `Espaço vazio ${space}`).click();
  await page
    .getByRole('group', { name: 'Espaço vazio' })
    .getByRole('button', { name: 'Nova pasta' })
    .click();
  await page.getByLabel('Nome que aparece').fill(name);
  await button(page, 'Salvar').click();
}

test('pasta dentro de pasta: cria, põe uma figura, fala, desfaz e a cópia restaura', async ({
  page,
  browser,
}) => {
  await openAdult(page);
  await menu(page, 'Prancha');
  await tab(page, 'Comidas');
  await newFolder(page, 17, 'doces');
  await expect(button(page, 'doces')).toBeVisible();
  await button(page, 'Desfazer').click();
  await expect(button(page, 'doces')).toHaveCount(0);
  await newFolder(page, 17, 'doces');
  await act(page, 'doces', 'Abrir');
  await expect(page.getByRole('heading', { name: 'Pasta Doces' })).toBeVisible();
  await expect(page.getByRole('navigation', { name: 'Onde você está' })).toContainText(
    'Início › Comidas › Doces',
  );
  // a pasta nova já tem o núcleo nas mesmas posições
  const coreHere = (await button(page, 'quero').boundingBox())!;
  await tab(page, 'Comidas');
  const coreThere = (await button(page, 'quero').boundingBox())!;
  expect(Math.abs(coreHere.x - coreThere.x)).toBeLessThan(2);
  await act(page, 'doces', 'Abrir');

  // só até o segundo nível
  await button(page, 'Espaço vazio 3').click();
  await page
    .getByRole('group', { name: 'Espaço vazio' })
    .getByRole('button', { name: 'Nova pasta' })
    .click();
  await expect(page.getByRole('alert').filter({ hasText: 'segundo nível' })).toBeVisible();

  await page
    .getByRole('group', { name: 'Espaço vazio' })
    .getByRole('button', { name: 'Nova figura' })
    .click();
  await page.getByLabel('Nome que aparece').fill('brigadeiro');
  await button(page, 'Salvar').click();
  await expect(page.getByRole('heading', { name: 'Pasta Doces' })).toBeVisible();

  await button(page, 'Voltar à criança').click();
  await button(page, 'comidas').click();
  await page.waitForTimeout(600);
  await button(page, 'doces').click();
  await page.waitForTimeout(600);
  await button(page, 'brigadeiro').click();
  expect(await spoken(page)).toContain('brigadeiro');
  await button(page, 'Início').click();
  await expect(button(page, 'comidas')).toBeVisible();

  // a cópia de segurança leva tudo
  await openAdult(page);
  const download = page.waitForEvent('download');
  await button(page, 'Salvar cópia').click();
  const file = await (await download).path();
  const other = await (await browser.newContext({ baseURL: 'http://localhost:4273' })).newPage();
  await recordSpeech(other);
  await other.goto('/');
  await openAdult(other);
  other.on('dialog', (dialog) => void dialog.accept());
  await other.getByLabel('Restaurar cópia').setInputFiles(file);
  await expect(other.getByRole('status')).toContainText('restaurada');
  await button(other, 'Voltar à criança').click();
  await button(other, 'comidas').click();
  await other.waitForTimeout(600);
  await button(other, 'doces').click();
  await other.waitForTimeout(600);
  await expect(button(other, 'brigadeiro')).toBeVisible();
});

test('só se tira uma pasta vazia, e a prancha dela sai junto', async ({ page }) => {
  await openAdult(page);
  await menu(page, 'Prancha');
  await tab(page, 'Comidas');
  await newFolder(page, 17, 'doces');
  await act(page, 'doces', 'Tirar');
  await expect(page.getByRole('alert')).toContainText('a prancha dela vão embora');
  await page.getByRole('button', { name: 'Confirmar: tirar' }).click();
  await expect(button(page, 'doces')).toHaveCount(0);
  await expect(page.locator('.folder-tree').getByText('Doces')).toHaveCount(0);
});

test('leva uma figura de uma prancha para outra', async ({ page }) => {
  await openAdult(page);
  await menu(page, 'Prancha');
  await act(page, 'mamãe (escondida)', 'Mover');
  await tab(page, 'Comidas');
  await expect(page.locator('.moving-bar')).toContainText('Movendo “mamãe”');
  await button(page, 'Espaço vazio 17').click();
  await expect(button(page, 'mamãe (escondida)')).toBeVisible();
  await tab(page, 'Início');
  await expect(button(page, 'mamãe (escondida)')).toHaveCount(0);

  // palavra do núcleo não muda de prancha
  await act(page, 'quero', 'Mover');
  await tab(page, 'Comidas');
  await button(page, 'Espaço vazio 18').click();
  await expect(page.getByRole('alert').filter({ hasText: 'núcleo' })).toBeVisible();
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

  // os jogos abrem pelo menu da criança, não pela área do adulto
  await button(page, 'Atividades').click();
  await page.getByRole('button', { name: /brincar/i }).click();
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
      await menu(page, name);
      expect(await outside(), `${name} em ${width}`).toEqual([]);
    }
  }
});

test('as telas da criança cabem no celular, em pé e deitado', async ({ page }) => {
  const problems: string[] = [];
  const check = async (name: string, size: string) => {
    const found = await page.evaluate(() => {
      const out = new Set<string>();
      for (const el of document.querySelectorAll('.child button, .child img, .child h1')) {
        const r = el.getBoundingClientRect();
        if (r.width === 0) continue;
        if (r.right > innerWidth + 1 || r.left < -1) out.add('fora da tela');
        // as áreas do corpo em "Onde dói?" são desenho; o resto é alvo de toque
        if (el.tagName === 'BUTTON' && !el.closest('.body-map') && (r.width < 44 || r.height < 44))
          out.add(`botão ${Math.round(r.width)}×${Math.round(r.height)}`);
      }
      return [...out];
    });
    if (found.length) problems.push(`${name} ${size}: ${found.join(', ')}`);
  };
  for (const [width, height] of [
    [360, 800],
    [360, 640],
    [800, 360],
  ]) {
    await page.setViewportSize({ width, height });
    for (const item of [
      /meu dia/i,
      /primeiro e depois/i,
      /temporizador/i,
      /como estou/i,
      /onde dói/i,
      /brincar/i,
    ]) {
      await page.goto('/');
      await button(page, 'Atividades').click();
      if (item === undefined) await check('menu', `${width}×${height}`);
      await page.getByRole('button', { name: item }).click();
      await check(String(item), `${width}×${height}`);
    }
    await page.goto('/');
    await button(page, 'Atividades').click();
    await check('menu', `${width}×${height}`);
  }
  expect(problems).toEqual([]);
});

test('como estou: sentimento, ajudas, outra coisa e edição pela família', async ({ page }) => {
  // os nomes dos cartões seguem as letras maiúsculas escolhidas nos ajustes
  const card = (name: string) => page.getByRole('button', { name: new RegExp(`^${name}$`, 'i') });
  await button(page, 'Atividades').click();
  await page.getByRole('button', { name: /como estou/i }).click();

  await card('bravo').click();
  await expect(page.getByRole('heading', { name: /o que ajuda/i })).toBeVisible();
  await expect(card('parar')).toBeVisible();
  await card('quero outra coisa').click();
  await card('água').click();
  expect(await spoken(page)).toEqual(['estou bravo', 'quero água']);

  // a família troca as ajudas de "bravo" e o que vale para todos
  await card('escolher outro sentimento').click();
  await button(page, 'Voltar para a prancha').click();
  await openAdult(page);
  await menu(page, 'Rotina');
  await page
    .getByRole('group', { name: 'Sentimento' })
    .getByRole('button', { name: 'bravo' })
    .click();
  await button(page, 'Tirar parar').click();
  await expect(button(page, 'Tirar parar')).toHaveCount(0);
  await button(page, 'Voltar à criança').click();

  await button(page, 'Atividades').click();
  await page.getByRole('button', { name: /como estou/i }).click();
  await card('bravo').click();
  await expect(card('parar')).toHaveCount(0);
  await expect(card('respirar')).toBeVisible();
});

test('imprimir: uma folha A4 por prancha, e o PDF tem uma página para cada', async ({ page }) => {
  await openAdult(page);
  await menu(page, 'Imprimir');
  const pages = async () => {
    const pdf = (await page.pdf({ preferCSSPageSize: true })).toString('latin1');
    return (pdf.match(/\/Type\s*\/Page[^s]/g) ?? []).length;
  };
  await expect(page.getByRole('region', { name: /Folha:/ })).toHaveCount(5);
  expect(await pages()).toBe(5);

  // escolher só duas pranchas
  await page.getByRole('checkbox', { name: 'Pasta Brinquedos' }).uncheck();
  await page.getByRole('checkbox', { name: 'Pasta Sentir' }).uncheck();
  await page.getByRole('checkbox', { name: 'Pasta Mais coisas' }).uncheck();
  await expect(page.getByRole('region', { name: /Folha:/ })).toHaveCount(2);
  expect(await pages()).toBe(2);

  // figura escondida só aparece se o adulto pedir
  const home = page.getByRole('region', { name: 'Folha: Prancha inicial' });
  const before = await home.locator('.cell').count();
  await page.getByRole('checkbox', { name: 'Incluir as figuras escondidas' }).check();
  expect(await home.locator('.cell').count()).toBeGreaterThan(before);
});

test('ajustes: o adulto pode procurar versão nova, e o app mostra o resultado', async ({
  page,
}) => {
  await recordSpeech(page);
  await page.goto('/');
  await openSettings(page);
  await page.getByRole('button', { name: 'Procurar atualização' }).click();
  await expect(page.getByText(/Você está na versão mais recente/)).toBeVisible();
  await expect(page.getByText('Há uma versão nova do Curió.')).toBeHidden();
});

test('lembrete: depois de mudar a prancha, o app pede uma cópia e some ao salvar', async ({
  page,
}) => {
  await recordSpeech(page);
  await page.goto('/');
  await openAdult(page);
  await menu(page, 'Prancha');
  await expect(page.getByText(/ainda não guardou uma cópia/)).toBeHidden();
  await act(page, 'quero', 'Esconder');
  await expect(page.getByText(/ainda não guardou uma cópia/)).toBeVisible();
  // na página inicial o aviso fica no próprio quadro da cópia
  await menu(page, 'Início');
  await expect(page.getByText(/ainda não estão em nenhuma cópia/)).toBeVisible();
  await menu(page, 'Prancha');
  const download = page.waitForEvent('download');
  await button(page, 'Salvar cópia agora').click();
  await download;
  await expect(page.getByText(/ainda não guardou uma cópia/)).toBeHidden();
});

test('Ajustes mostra os problemas registrados e deixa apagar', async ({ page }) => {
  await recordSpeech(page);
  await page.goto('/');
  await page.evaluate(() =>
    window.dispatchEvent(new ErrorEvent('error', { error: new Error('falha de teste') })),
  );
  await openSettings(page);
  await expect(page.getByText(/falha de teste/)).toBeVisible();
  await button(page, 'Apagar registro').click();
  await expect(page.getByText('Nenhum problema registrado.')).toBeVisible();
});

test('enviar cópia abre o compartilhamento e conta como cópia guardada', async ({ page }) => {
  await recordSpeech(page);
  await page.addInitScript(() => {
    const shared: { name: string; size: number }[] = [];
    Object.assign(window, { shared });
    navigator.canShare = () => true;
    navigator.share = async (data) => {
      for (const file of data?.files ?? []) shared.push({ name: file.name, size: file.size });
    };
  });
  await page.goto('/');
  await openAdult(page);
  await menu(page, 'Prancha');
  await act(page, 'quero', 'Esconder');
  await menu(page, 'Início');
  await expect(page.getByText(/ainda não estão em nenhuma cópia/)).toBeVisible();
  await button(page, 'Enviar cópia').click();
  await expect(page.getByText(/Cópia enviada/)).toBeVisible();
  await expect(page.getByText(/ainda não estão em nenhuma cópia/)).toBeHidden();
  const shared = await page.evaluate(
    () => (window as unknown as { shared: { name: string; size: number }[] }).shared,
  );
  expect(shared).toHaveLength(1);
  expect(shared[0].name).toMatch(/^curio-\d{4}-\d{2}-\d{2}-\d{4}\.curio\.json$/);
  expect(shared[0].size).toBeGreaterThan(1000);
});

test('sem compartilhamento no aparelho, só há Salvar cópia', async ({ page }) => {
  await recordSpeech(page);
  await page.addInitScript(() => Object.assign(navigator, { canShare: undefined }));
  await page.goto('/');
  await openAdult(page);
  await expect(button(page, 'Salvar cópia')).toBeVisible();
  await expect(button(page, 'Enviar cópia')).toBeHidden();
});

test('restaurar avisa quando o aparelho tem mudanças fora de qualquer cópia', async ({ page }) => {
  await recordSpeech(page);
  await page.goto('/');
  await openAdult(page);
  const download = page.waitForEvent('download');
  await button(page, 'Salvar cópia').click();
  const file = await download;
  const path = await file.path();
  await menu(page, 'Prancha');
  await act(page, 'quero', 'Esconder');
  await menu(page, 'Início');
  let question = '';
  page.once('dialog', (dialog) => {
    question = dialog.message();
    void dialog.dismiss();
  });
  await page.locator('input[type=file]').setInputFiles(path);
  await expect.poll(() => question).toContain('serão perdidas');
});

/** Cópia de segurança de quem instalou antes da pasta Mais coisas: "dormir" na prancha inicial. */
function oldBackup() {
  const vocabulary = JSON.parse(readFileSync('src/data/vocabulary.json', 'utf8'));
  const { 'mais-coisas': _board, ...boards } = vocabulary.boards;
  const { 'pasta-mais-coisas': _folder, ...buttons } = vocabulary.buttons;
  boards.inicio.cells[2][4] = 'dormir';
  return JSON.stringify({
    app: 'curio',
    format: 1,
    createdAt: 1_700_000_000_000,
    settings: {},
    library: { ...vocabulary, boards, buttons, hidden: [] },
    routine: {},
    calm: {},
    media: [],
  });
}

test('prancha antiga continua igual; Mais coisas é adicionada à mão e dá para desfazer', async ({
  page,
}) => {
  await openAdult(page);
  page.on('dialog', (dialog) => void dialog.accept());
  await page.getByLabel('Restaurar cópia').setInputFiles({
    name: 'antiga.json',
    mimeType: 'application/json',
    buffer: Buffer.from(oldBackup()),
  });
  await expect(page.getByRole('status').first()).toContainText('restaurada');
  await menu(page, 'Prancha');
  await expect(button(page, 'dormir')).toBeVisible();
  await expect(button(page, 'mais coisas')).toHaveCount(0);
  await expect(page.getByRole('button', { name: /Trazer de volta as originais/ })).toHaveCount(0);

  const before = (await button(page, 'dormir').boundingBox())!;
  await button(page, 'Adicionar Mais coisas').click();
  const panel = page.getByRole('group', { name: 'Adicionar Mais coisas' });
  await expect(panel).toContainText('Dá para desfazer');
  await expect(panel.getByLabel('Qual figura troca de lugar?')).toHaveValue('dormir');
  // o núcleo nunca é oferecido
  await expect(panel.getByRole('option', { name: 'quero' })).toHaveCount(0);
  await panel.getByRole('button', { name: 'Adicionar Mais coisas' }).click();
  const folder = (await button(page, 'mais coisas').boundingBox())!;
  expect(Math.abs(folder.x - before.x)).toBeLessThan(2);
  await expect(button(page, 'dormir')).toHaveCount(0);

  await button(page, 'Desfazer').click();
  await expect(button(page, 'dormir')).toBeVisible();
  await expect(button(page, 'mais coisas')).toHaveCount(0);
});

test('instalação nova já traz Mais coisas com "dormir" dentro', async ({ page }) => {
  await openAdult(page);
  await menu(page, 'Prancha');
  await expect(page.getByRole('button', { name: 'Adicionar Mais coisas' })).toHaveCount(0);
  await tab(page, 'Mais coisas');
  await expect(button(page, 'dormir')).toBeVisible();
});

test('imprimir: pasta dentro de pasta ganha folha própria, com o caminho no título', async ({
  page,
}) => {
  await openAdult(page);
  await menu(page, 'Prancha');
  await tab(page, 'Comidas');
  await newFolder(page, 17, 'doces');
  await menu(page, 'Imprimir');
  await expect(page.getByRole('region', { name: /Folha:/ })).toHaveCount(6);
  const sheet = page.getByRole('region', { name: 'Folha: Pasta Comidas › Doces' });
  await expect(sheet).toBeVisible();
  // a folha mostra o núcleo nas mesmas posições da tela
  await expect(sheet.locator('.cell').first()).toBeVisible();
  const pdf = (await page.pdf({ preferCSSPageSize: true })).toString('latin1');
  expect((pdf.match(/\/Type\s*\/Page[^s]/g) ?? []).length).toBe(6);
});

test('busca: acha sem acento e mostra a figura escondida em um toque', async ({ page }) => {
  await openAdult(page);
  await menu(page, 'Prancha');
  await page.getByRole('searchbox').fill('MAMAE');
  await expect(page.getByText('Início › mamãe · escondida')).toBeVisible();
  await button(page, 'Mostrar “mamãe”').click();
  await expect(page.getByRole('status').filter({ hasText: 'agora aparece' })).toBeVisible();
  await button(page, 'Voltar à criança').click();
  await expect(button(page, 'mamãe')).toBeVisible();
});

test('busca: figura numa pasta escondida mostra o caminho inteiro e revela a pasta', async ({
  page,
}) => {
  await openAdult(page);
  await menu(page, 'Prancha');
  await page.getByRole('searchbox').fill('bola');
  await expect(
    page.getByText('Início › Brinquedos › bola · escondida (pasta brinquedos'),
  ).toBeVisible();
  await button(page, 'Mostrar “bola”').click();
  await button(page, 'Voltar à criança').click();
  await expect(button(page, 'brinquedos')).toBeVisible();
});

test('busca: palavra com desenho se cria em dois toques, na pasta sugerida', async ({ page }) => {
  await openAdult(page);
  await menu(page, 'Prancha');
  await page.getByRole('searchbox').fill('escola');
  await expect(page.getByText('Não há “escola” na prancha.')).toBeVisible();
  await expect(page.getByLabel('Em qual pasta?')).toHaveValue('mais-coisas');
  // toque 1: criar; toque 2: salvar
  await button(page, 'Criar “escola” com este desenho').click();
  await expect(page.getByLabel('Nome que aparece')).toHaveValue('escola');
  await button(page, 'Salvar').click();
  await expect(page.getByRole('heading', { name: 'Pasta Mais coisas' })).toBeVisible();
  await expect(button(page, 'escola')).toBeVisible();
});

test('busca: sem desenho, oferece foto ou outro desenho', async ({ page }) => {
  await openAdult(page);
  await menu(page, 'Prancha');
  await page.getByRole('searchbox').fill('zebra');
  await expect(page.getByText(/Não há desenho com esse nome/)).toBeVisible();
  await button(page, 'Criar “zebra” com foto ou outro desenho').click();
  await expect(page.getByLabel('Nome que aparece')).toHaveValue('zebra');
});

test('temas: adiciona em um toque, com figuras escondidas, sem duplicar, e desfaz', async ({
  page,
}) => {
  await openAdult(page);
  await menu(page, 'Prancha');
  await button(page, 'Temas').click();
  await expect(page.getByText(/ainda não revisado por fonoaudiólogo/).first()).toBeVisible();
  await button(page, 'Adicionar Animais').click();
  await expect(page.getByRole('status').filter({ hasText: 'entrou em Mais coisas' })).toBeVisible();
  await expect(button(page, 'Animais já está adicionado')).toBeDisabled();
  await button(page, 'Ver a pasta Animais').click();
  await expect(page.getByRole('heading', { name: 'Pasta Animais' })).toBeVisible();
  await expect(page.getByRole('navigation', { name: 'Onde você está' })).toContainText(
    'Início › Mais coisas › Animais',
  );
  await expect(button(page, 'gato (escondida)')).toBeVisible();

  // o adulto revela uma das figuras; as outras continuam escondidas
  await act(page, 'gato (escondida)', 'Mostrar');
  await expect(button(page, 'gato')).toBeVisible();
  await expect(button(page, 'cachorro (escondida)')).toBeVisible();
});

test('temas: sem Mais coisas, explica e leva ao editor', async ({ page }) => {
  await openAdult(page);
  page.on('dialog', (dialog) => void dialog.accept());
  await page.getByLabel('Restaurar cópia').setInputFiles({
    name: 'antiga.json',
    mimeType: 'application/json',
    buffer: Buffer.from(oldBackup()),
  });
  await expect(page.getByRole('status').first()).toContainText('restaurada');
  await menu(page, 'Prancha');
  await button(page, 'Temas').click();
  await expect(button(page, 'Adicionar Animais')).toBeDisabled();
  await button(page, 'Adicionar Mais coisas').click();
  await expect(button(page, 'Adicionar Mais coisas')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Prancha inicial' })).toBeVisible();
});

test('trocar pranchas: exporta .obz, importa como pasta nova e recusa arquivo inválido', async ({
  page,
}) => {
  await openAdult(page);
  await menu(page, 'Prancha');
  await button(page, 'Trocar pranchas').click();
  await expect(page.getByText(/são dados da criança/)).toBeVisible();

  // exporta só a pasta Comidas
  await page.getByLabel('O que levar').selectOption('comidas');
  const download = page.waitForEvent('download');
  await button(page, 'Entendi, exportar .obz').click();
  const saved = await download;
  expect(saved.suggestedFilename()).toMatch(/\.obz$/);
  const file = await saved.path();
  await expect(page.getByRole('status').filter({ hasText: 'dados da criança' })).toBeVisible();

  // importa: sempre pasta nova, na pasta escolhida
  await page.getByLabel('Arquivo de prancha').setInputFiles(file);
  const report = page.getByRole('group', { name: 'O que vai entrar' });
  await expect(report).toContainText('1 prancha');
  await expect(page.getByLabel('Em qual pasta?')).toHaveValue('mais-coisas');
  await button(page, 'Importar como pasta nova').click();
  await expect(page.getByRole('status').filter({ hasText: 'Pasta importada' })).toBeVisible();
  await button(page, 'Voltar à prancha').click();
  await tab(page, 'Mais coisas');
  await act(page, 'comidas', 'Abrir');
  await expect(page.getByRole('navigation', { name: 'Onde você está' })).toContainText(
    'Início › Mais coisas › Comidas',
  );
  // as figuras da pasta original continuam intactas, e a cópia traz as mesmas
  await expect(button(page, 'banana')).toBeVisible();

  // desfazer tira a pasta importada
  await button(page, 'Desfazer').click();
  await tab(page, 'Mais coisas');
  await expect(button(page, 'comidas')).toHaveCount(0);

  // arquivo que não é prancha
  await button(page, 'Trocar pranchas').click();
  await page.getByLabel('Arquivo de prancha').setInputFiles({
    name: 'x.obz',
    mimeType: 'application/zip',
    buffer: Buffer.from('isto não é um zip'),
  });
  await expect(page.getByRole('status').filter({ hasText: 'não é uma prancha' })).toBeVisible();
});

test('trocar pranchas: prancha inteira mostra o que fica de fora e pede confirmação', async ({
  page,
}) => {
  await openAdult(page);
  await menu(page, 'Prancha');
  await button(page, 'Trocar pranchas').click();
  const download = page.waitForEvent('download');
  await button(page, 'Entendi, exportar .obz').click();
  const file = await (await download).path();
  await page.getByLabel('Arquivo de prancha').setInputFiles(file);
  const report = page.getByRole('group', { name: 'O que vai entrar' });
  await expect(report).toContainText('ficam de fora');
  await expect(report).toContainText('a pasta passa do segundo nível');
  await expect(button(page, 'Importar assim mesmo')).toBeVisible();
  await button(page, 'Cancelar').click();
  await expect(report).toHaveCount(0);
});
