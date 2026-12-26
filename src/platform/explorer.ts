import { DOCUMENTED_ROUTES } from './routes';

export const LOCAL_API_BASE = 'http://127.0.0.1:8787';

export const EXPLORER_ENDPOINTS = DOCUMENTED_ROUTES.filter((route) => route.auth !== 'operator');

export function sandboxResponse(method: string, path: string) {
  return {
    simulated: true,
    label: 'Simulated sandbox response. This is not a live API response.',
    request: { method, path },
    example:
      path === '/api/v1/lessons'
        ? {
            data: [
              {
                id: 'LES-001',
                title: 'How CPU, RAM, Storage and Peripherals Run a Program',
                difficulty: 'Beginner',
                courseId: 'CRS-01',
              },
            ],
            pagination: { page: 1, pageSize: 20, total: 135, totalPages: 7 },
          }
        : path === '/api/v1/health'
          ? { status: 'ok', version: 'v1', hostedProductionApi: false }
          : { data: { note: 'Sandbox example for documentation. Run the local API to inspect a real response.' } },
  };
}
