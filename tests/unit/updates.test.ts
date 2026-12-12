import { describe, expect, it, vi } from 'vitest';
import { CHECK_EVERY_MS, MIN_GAP_MS, createUpdater } from '../../src/pwa/updates';

function setup() {
  let now = 1_000_000;
  let visible: () => void = () => {};
  let tick: () => void = () => {};
  let every = 0;
  let takeover: () => void = () => {};
  const reload = vi.fn();
  const registration = { update: vi.fn(async () => {}) };
  const updateSW = vi.fn(async () => {});
  let options!: Parameters<Parameters<typeof createUpdater>[0]>[0];
  const updater = createUpdater(
    (given) => {
      options = given;
      return updateSW;
    },
    {
      now: () => now,
      onVisible: (callback) => (visible = callback),
      every: (ms, callback) => {
        every = ms;
        tick = callback;
      },
      onTakeover: (callback) => (takeover = callback),
      reload,
    },
  );
  const registered = () =>
    options.onRegisteredSW('sw.js', registration as unknown as ServiceWorkerRegistration);
  return {
    updater,
    registration,
    updateSW,
    registered,
    needRefresh: () => options.onNeedRefresh(),
    visible: () => visible(),
    tick: () => tick(),
    every: () => every,
    takeover: () => takeover(),
    reload,
    advance: (ms: number) => (now += ms),
  };
}

describe('atualização do app', () => {
  it('só avisa quando há versão nova, e não recarrega sozinho', () => {
    const t = setup();
    t.registered();
    expect(t.updater.get().ready).toBe(false);
    t.needRefresh();
    expect(t.updater.get().ready).toBe(true);
    expect(t.updateSW).not.toHaveBeenCalled();
  });

  it('o adulto aplica a versão nova, e o app recarrega', () => {
    const t = setup();
    t.registered();
    t.needRefresh();
    t.updater.apply();
    expect(t.updateSW).toHaveBeenCalledWith(true);
    expect(t.reload).not.toHaveBeenCalled();
    t.takeover();
    expect(t.reload).toHaveBeenCalled();
  });

  it('procura versão nova de hora em hora', async () => {
    const t = setup();
    t.registered();
    expect(t.every()).toBe(CHECK_EVERY_MS);
    t.tick();
    await Promise.resolve();
    expect(t.registration.update).toHaveBeenCalledTimes(1);
  });

  it('ao voltar para a frente, procura, mas não repete se foi há pouco', async () => {
    const t = setup();
    t.registered();
    t.visible();
    expect(t.registration.update).not.toHaveBeenCalled();
    t.advance(MIN_GAP_MS + 1);
    t.visible();
    await vi.waitFor(() => expect(t.registration.update).toHaveBeenCalledTimes(1));
    t.visible();
    expect(t.registration.update).toHaveBeenCalledTimes(1);
  });

  it('sem internet, a busca falha em silêncio e o estado se recupera', async () => {
    const t = setup();
    t.registered();
    t.registration.update.mockRejectedValueOnce(new Error('offline'));
    t.advance(1000);
    await t.updater.check();
    expect(t.updater.get().checking).toBe(false);
    expect(t.updater.get().checkedAt).toBeDefined();
    expect(t.updater.get().ready).toBe(false);
  });

  it('não faz duas buscas ao mesmo tempo e avisa quem estiver ouvindo', async () => {
    const t = setup();
    t.registered();
    const heard = vi.fn();
    t.updater.subscribe(heard);
    const first = t.updater.check();
    void t.updater.check();
    await first;
    expect(t.registration.update).toHaveBeenCalledTimes(1);
    expect(heard).toHaveBeenCalled();
  });

  it('sem registro do service worker (navegador sem suporte), nada quebra', async () => {
    const t = setup();
    await t.updater.check();
    t.updater.apply();
    expect(t.registration.update).not.toHaveBeenCalled();
  });
});
