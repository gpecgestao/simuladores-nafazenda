import { servirSimulador } from '@/lib/servir-simulador';
export const dynamic = 'force-dynamic';
export async function GET(req: Request) {
  return servirSimulador('engorda', req.url);
}
