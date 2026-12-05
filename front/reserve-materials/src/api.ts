import type { AppState } from './types';

/**
 * Адрес сервера. По умолчанию запросы идут на /api (проксируется Vite, см. vite.config.ts).
 * Поменять можно в .env: VITE_API_URL=http://localhost:8080
 *
 * Ожидаемые эндпоинты (подправьте под ваш сервер):
 *   GET  /state                  -> AppState
 *   POST /import                 -> AppState   (тело: сырой JSON-файл)
 *   POST /requests/:id/cancel    -> AppState
 *   GET  /export                 -> JSON-файл с результатом
 * При ошибке сервер отвечает не-2xx и телом { "error": "причина" }.
 */
const BASE: string = import.meta.env.VITE_API_URL ?? '/api';

const parse = async <T>(res: Response): Promise<T> => {
  if (!res.ok) {
    let message = `Ошибка сервера (${res.status})`;
    try {
      const body = await res.json();
      message = body?.error ?? body?.message ?? message;
    } catch {
      /* тело не JSON, оставляем стандартное сообщение */
    }
    throw new Error(message);
  }
  return (await res.json()) as T;
};

export const getState = async (): Promise<AppState> => {
  return parse<AppState>(await fetch(`${BASE}/state`));
};

export const importDataset = async (jsonText: string): Promise<AppState> => {
  const res = await fetch(`${BASE}/import`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: jsonText,
  });
  return parse<AppState>(res);
};

export const cancelReservation = async (requestId: string): Promise<AppState> => {
  const res = await fetch(`${BASE}/requests/${encodeURIComponent(requestId)}/cancel`, {
    method: 'POST',
  });
  return parse<AppState>(res);
};

export const exportResult = async (): Promise<Blob> => {
  const res = await fetch(`${BASE}/export`);
  if (!res.ok) throw new Error(`Не удалось выгрузить результат (${res.status})`);
  return res.blob();
};
