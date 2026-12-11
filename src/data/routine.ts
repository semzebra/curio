export type Routine = {
  first: string;
  then: string;
  agenda: string[];
  /** quantos passos do dia já foram feitos */
  done: number;
  timerMinutes: number;
  timerThen: string;
};

export const TIMER_OPTIONS = [1, 2, 3, 5, 10, 15];
export const AGENDA_MAX = 6;

export const DEFAULT_ROUTINE: Routine = {
  first: 'rotina:escovar',
  then: 'brincar',
  agenda: ['acordar', 'escovar', 'roupa', 'escola', 'parque', 'banho'].map((s) => `rotina:${s}`),
  done: 0,
  timerMinutes: 1,
  timerThen: 'rotina:banho',
};

const KEY = 'curio:routine';

export function parseRoutine(value: unknown): Routine {
  const v = (typeof value === 'object' && value !== null ? value : {}) as Record<string, unknown>;
  const d = DEFAULT_ROUTINE;
  const text = (x: unknown, fallback: string) => (typeof x === 'string' ? x : fallback);
  const agenda =
    Array.isArray(v.agenda) && v.agenda.every((x) => typeof x === 'string')
      ? (v.agenda as string[]).slice(0, AGENDA_MAX)
      : d.agenda;
  return {
    first: text(v.first, d.first),
    then: text(v.then, d.then),
    agenda,
    done: Number.isInteger(v.done) ? Math.max(0, Math.min(v.done as number, agenda.length)) : 0,
    timerMinutes: TIMER_OPTIONS.includes(v.timerMinutes as number)
      ? (v.timerMinutes as number)
      : d.timerMinutes,
    timerThen: text(v.timerThen, d.timerThen),
  };
}

export function loadRoutine(): Routine {
  try {
    return parseRoutine(JSON.parse(localStorage.getItem(KEY) ?? '{}'));
  } catch {
    return DEFAULT_ROUTINE;
  }
}

export function saveRoutine(routine: Routine) {
  try {
    localStorage.setItem(KEY, JSON.stringify(routine));
  } catch {
    // sem armazenamento, vale até fechar o app
  }
}
