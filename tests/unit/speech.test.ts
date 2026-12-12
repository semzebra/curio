import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { buildReport, medianDelay, type Attempt } from '../../src/speech/report';
import { portugueseVoices, voiceStatus } from '../../src/speech/speech';

const voice = (name: string, lang: string, localService: boolean) => ({
  name,
  lang,
  localService,
  voiceURI: name,
});

describe('portugueseVoices', () => {
  it('mantém só português, com pt-BR instalada primeiro', () => {
    const result = portugueseVoices([
      voice('inglês', 'en-US', true),
      voice('portugal', 'pt-PT', true),
      voice('br-internet', 'pt-BR', false),
      voice('br-aparelho', 'pt_BR', true),
      voice('outra', 'ptx', true),
    ]);
    expect(result.map((v) => v.name)).toEqual(['br-aparelho', 'br-internet', 'portugal']);
  });
});

describe('voiceStatus', () => {
  it('avisa quando falta voz ou quando ela só funciona com internet', () => {
    expect(voiceStatus([voice('inglês', 'en-US', true)])).toBe('none');
    expect(voiceStatus([voice('br-internet', 'pt-BR', false)])).toBe('online-only');
    expect(voiceStatus([voice('br', 'pt-BR', false), voice('pt', 'pt-PT', true)])).toBe('ok');
  });
});

const attempt = (delayMs?: number): Attempt => ({
  word: 'água',
  voice: 'v',
  online: false,
  outcome: delayMs === undefined ? 'não começou a falar' : 'falou',
  delayMs,
});

describe('relatório', () => {
  it('calcula a mediana ignorando o que não falou', () => {
    expect(medianDelay([])).toBeUndefined();
    expect(medianDelay([attempt(300), attempt(), attempt(100)])).toBe(200);
    expect(medianDelay([attempt(300), attempt(100), attempt(120)])).toBe(120);
  });

  it('registra se havia internet e quanto demorou', () => {
    const text = buildReport({
      version: '0.0.1',
      device: 'tablet',
      screen: '1280 × 800',
      voices: [voice('Luciana', 'pt-BR', true)],
      attempts: [attempt(150)],
    });
    expect(text).toContain('Luciana (pt-BR, no aparelho)');
    expect(text).toContain('"água" · v · sem internet · falou em 150 ms');
  });
});

describe('ilustrações do teste', () => {
  it('existem em public/symbols', async () => {
    const { TEST_WORDS } = await import('../../src/app/words');
    for (const word of TEST_WORDS) {
      expect(existsSync(`public/symbols/${word.symbol}.svg`), word.symbol).toBe(true);
    }
  });
});
