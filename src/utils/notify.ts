import { notifications } from '@mantine/notifications';
import { parseDrfError } from './drfErrors';

export function notifySuccess(title: string, message?: string) {
  notifications.show({
    title,
    message: message ?? '',
    color: 'statusGreen',
  });
}

export function notifyInfo(title: string, message?: string) {
  notifications.show({
    title,
    message: message ?? '',
    color: 'statusBlue',
  });
}

export function notifyError(error: unknown, title = 'Erro na operação') {
  const parsed = parseDrfError(error);
  notifications.show({
    title,
    message: parsed.message,
    color: 'statusRed',
    autoClose: 6000,
  });
  return parsed;
}
