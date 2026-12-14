import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  backupFileName,
  backupMegabytes,
  backupReminder,
  restoreQuestion,
} from '../../src/adult/backupInfo';
import { clearErrors, errorsAsText, loadErrors, logError } from '../../src/data/errors';

const DAY = 24 * 60 * 60 * 1000;

describe('lembrete de cópia', () => {
  const now = 100 * DAY;
  it('não lembra quando nada mudou', () => {
    expect(backupReminder({}, now)).toBeUndefined();
    expect(backupReminder({ changedAt: now - DAY, backupAt: now - DAY }, now)).toBeUndefined();
  });
  it('lembra de quem personalizou e nunca guardou uma cópia', () => {
    expect(backupReminder({ changedAt: now }, now)).toBe('never');
  });
  it('lembra quando a última cópia tem mais de uma semana e há mudanças depois dela', () => {
    expect(backupReminder({ changedAt: now - 1, backupAt: now - 8 * DAY }, now)).toBe('old');
  });
  it('com cópia recente, não incomoda', () => {
    expect(backupReminder({ changedAt: now - 1, backupAt: now - 2 * DAY }, now)).toBeUndefined();
  });
  it('soma o tamanho de fotos e vozes em megabytes', () => {
    expect(backupMegabytes([{ size: 2_500_000 }, { size: 500_000 }])).toBe(3);
  });
});

describe('registro de erros', () => {
  beforeEach(() => {
    const data = new Map<string, string>();
    vi.stubGlobal('localStorage', {
      getItem: (key: string) => data.get(key) ?? null,
      setItem: (key: string, value: string) => void data.set(key, value),
      removeItem: (key: string) => void data.delete(key),
    });
  });
  it('guarda só os últimos 20, em uma linha e sem textos longos', () => {
    for (let i = 0; i < 25; i++) logError('tela', new Error(`falha ${i}\ncom   quebra`), i);
    const saved = loadErrors();
    expect(saved).toHaveLength(20);
    expect(saved[0].message).toBe('Error: falha 5 com quebra');
    logError('janela', 'x'.repeat(500));
    expect(loadErrors().at(-1)!.message).toHaveLength(200);
  });
  it('apaga, e o texto para copiar leva versão e aparelho', () => {
    logError('promessa', new Error('x'), 0);
    expect(errorsAsText(loadErrors(), '1.2.3', 'Chrome')).toContain('Curió 1.2.3\nChrome');
    clearErrors();
    expect(loadErrors()).toEqual([]);
  });
  it('um armazenamento corrompido não quebra nada', () => {
    localStorage.setItem('curio:errors', '{não é json');
    expect(loadErrors()).toEqual([]);
  });
});

describe('compartilhar a cópia com outra pessoa', () => {
  const at = new Date(2026, 11, 14, 9, 5).getTime();
  it('o nome do arquivo leva data e hora', () => {
    expect(backupFileName(at)).toBe('curio-2026-12-14-0905.curio.json');
  });
  it('restaurar sem mudanças soltas pergunta só pela cópia', () => {
    const question = restoreQuestion({ changedAt: at - 1000, backupAt: at - 500 }, at);
    expect(question).toContain('pela cópia de');
    expect(question).not.toContain('Atenção');
    expect(question).not.toContain('mais antiga');
  });
  it('avisa quando o aparelho tem mudanças que ainda não estão em cópia nenhuma', () => {
    expect(restoreQuestion({ changedAt: at }, at + 1000)).toContain('serão perdidas');
  });
  it('avisa quando a cópia é mais antiga que a última mudança daqui', () => {
    const question = restoreQuestion({ changedAt: at, backupAt: at }, at - 86_400_000);
    expect(question).toContain('mais antiga');
    expect(question).not.toContain('serão perdidas');
  });
});
