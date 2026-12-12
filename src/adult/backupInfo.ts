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

export const formatDate = (time: number) =>
  new Date(time).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' });
