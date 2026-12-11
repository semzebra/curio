import type { BackupDates } from '../data/db';

export const needsBackup = ({ changedAt, backupAt }: BackupDates) =>
  changedAt !== undefined && (backupAt === undefined || changedAt > backupAt);

export const formatDate = (time: number) =>
  new Date(time).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' });
