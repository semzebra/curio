import type { BackupDates } from '../data/db';

export const needsBackup = ({ changedAt, backupAt }: BackupDates) =>
  changedAt !== undefined && (backupAt === undefined || changedAt > backupAt);

const DAY = 24 * 60 * 60 * 1000;
/** depois de quantos dias com mudanças fora de qualquer cópia o app lembra */
export const REMIND_AFTER_DAYS = 7;

/**
 * Quando lembrar de guardar uma cópia: nunca fez uma (e já personalizou), ou a
 * última tem mais de uma semana e há mudanças que ela não leva.
 */
export function backupReminder(dates: BackupDates, now: number): 'never' | 'old' | undefined {
  if (!needsBackup(dates)) return undefined;
  if (dates.backupAt === undefined) return 'never';
  return now - dates.backupAt > REMIND_AFTER_DAYS * DAY ? 'old' : undefined;
}

/** Tamanho aproximado da cópia, em megabytes (as fotos e vozes são a maior parte). */
export const backupMegabytes = (blobs: { size: number }[]) =>
  blobs.reduce((total, blob) => total + blob.size, 0) / 1e6;

const two = (n: number) => String(n).padStart(2, '0');

/** curio-2026-12-14-1430.curio.json: a data e a hora dizem qual cópia é a mais nova. */
export function backupFileName(at: number): string {
  const d = new Date(at);
  return `curio-${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}-${two(d.getHours())}${two(d.getMinutes())}.curio.json`;
}

/** O que perguntar antes de trocar o conteúdo do aparelho por uma cópia. */
export function restoreQuestion(dates: BackupDates, createdAt: number): string {
  const lines = [
    `Trocar as figuras e vozes deste aparelho pela cópia de ${formatDate(createdAt)}?`,
  ];
  if (needsBackup(dates)) {
    lines.push(
      'Atenção: este aparelho tem mudanças que não estão em nenhuma cópia, e elas serão perdidas. Para guardá-las, cancele e use "Salvar cópia" antes.',
    );
  }
  if (dates.changedAt !== undefined && createdAt < dates.changedAt) {
    lines.push(
      `Esta cópia é mais antiga que a última mudança feita aqui (${formatDate(dates.changedAt)}).`,
    );
  }
  return lines.join('\n\n');
}

const TYPES = ['application/json', 'text/plain'];

/**
 * Arquivo pronto para o compartilhamento do celular. Alguns navegadores só aceitam
 * certos tipos; devolve `undefined` se nenhum for aceito.
 */
export function shareableFile(text: string, name: string): File | undefined {
  if (typeof navigator === 'undefined' || typeof navigator.canShare !== 'function') return;
  for (const type of TYPES) {
    const file = new File([text], name, { type });
    if (navigator.canShare({ files: [file] })) return file;
  }
}

export const canShareBackup = () =>
  shareableFile('{}', 'curio.curio.json') !== undefined && typeof navigator.share === 'function';

export const formatDate = (time: number) =>
  new Date(time).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' });
