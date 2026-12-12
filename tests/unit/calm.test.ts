import { describe, expect, it } from 'vitest';
import { decodeBackup, encodeBackup } from '../../src/data/backup';
import {
  CALM_FEELINGS,
  DEFAULT_CALM,
  calmFeelings,
  commonRequests,
  feelingPhrase,
  helpPhrase,
  helpsFor,
  parseCalm,
} from '../../src/data/calm';
import { defaultLibrary, removeButton, toggleHidden } from '../../src/data/library';
import { findPicture } from '../../src/data/pictures';
import { DEFAULT_ROUTINE } from '../../src/data/routine';
import { DEFAULT_SETTINGS } from '../../src/data/settings';

const library = () => defaultLibrary('all');

describe('como estou', () => {
  it('os sentimentos vêm da prancha: o que a família esconde ou tira some daqui', () => {
    expect(calmFeelings(library()).map((f) => f.id)).toEqual(CALM_FEELINGS);
    const hidden = toggleHidden(library(), 'bravo');
    expect(calmFeelings(hidden).map((f) => f.id)).not.toContain('bravo');
    const removed = removeButton(library(), 'medo');
    expect(calmFeelings(removed).map((f) => f.id)).not.toContain('medo');
  });

  it('nunca fica sem sentimentos, mesmo se todos forem escondidos', () => {
    let lib = library();
    for (const id of CALM_FEELINGS) lib = toggleHidden(lib, id);
    expect(calmFeelings(lib)).toHaveLength(CALM_FEELINGS.length);
  });

  it('cada sentimento tem de 4 a 6 ajudas, e todas existem', () => {
    for (const id of CALM_FEELINGS) {
      const helps = helpsFor(library(), DEFAULT_CALM, id);
      expect(helps.length, id).toBeGreaterThanOrEqual(4);
      expect(helps.length, id).toBeLessThanOrEqual(6);
    }
    expect(commonRequests(library(), DEFAULT_CALM).map((p) => p.id)).toContain('agua');
  });

  it('figura tirada da prancha deixa de aparecer, sem quebrar', () => {
    const lib = removeButton(library(), 'mamae');
    expect(helpsFor(lib, DEFAULT_CALM, 'triste').map((p) => p.id)).not.toContain('mamae');
  });

  it('frases faladas fazem sentido', () => {
    const lib = library();
    expect(feelingPhrase(findPicture(lib, 'medo')!)).toBe('estou com medo');
    expect(feelingPhrase(findPicture(lib, 'barulho')!)).toBe('está muito barulho');
    expect(helpPhrase(findPicture(lib, 'banheiro')!)).toBe('quero ir ao banheiro');
    expect(helpPhrase(findPicture(lib, 'rotina:fone')!)).toBe('quero o fone');
    expect(helpPhrase({ id: 'x', label: 'pipoca', symbol: 'curio' })).toBe('quero pipoca');
  });

  it('dado estranho volta ao padrão, e o que está certo é mantido', () => {
    expect(parseCalm(null)).toEqual(DEFAULT_CALM);
    expect(parseCalm({ helps: { triste: [1, 2] }, common: 'x' })).toEqual(DEFAULT_CALM);
    const mine = parseCalm({ helps: { triste: ['agua'] }, common: ['mamae'] });
    expect(mine.helps.triste).toEqual(['agua']);
    expect(mine.helps.bravo).toEqual(DEFAULT_CALM.helps.bravo);
    expect(mine.common).toEqual(['mamae']);
  });

  it('vai e volta na cópia de segurança; cópia antiga ganha o padrão', async () => {
    const calm = { ...DEFAULT_CALM, common: ['agua'] };
    const text = await encodeBackup(library(), DEFAULT_SETTINGS, [], 1, DEFAULT_ROUTINE, calm);
    expect(decodeBackup(text).calm.common).toEqual(['agua']);
    const old = JSON.parse(text);
    delete old.calm;
    expect(decodeBackup(JSON.stringify(old)).calm).toEqual(DEFAULT_CALM);
  });
});
