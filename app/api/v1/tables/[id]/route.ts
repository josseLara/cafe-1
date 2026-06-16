import { NextRequest } from 'next/server';
import { handleGetTableById } from '@/features/tables/api/get-table-by-id';
import { handleUpdateTable } from '@/features/tables/api/update-table';
import { handleDeleteTable } from '@/features/tables/api/delete-table';
import { handleTableActions } from '@/features/tables/api/table-actions';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  return handleGetTableById(request, id);
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  // 1. Clonamos el request para poder leer el body sin destruir el original
  const clonedRequest = request.clone();
  const body = await clonedRequest.json().catch(() => ({}));

  // Si tiene 'action', manejar como acción especial
  if (body.action) {
    // Reconstruir request pasándole el body que ya extrajimos
    const newRequest = new NextRequest(request.url, {
      method: request.method,
      headers: request.headers,
      body: JSON.stringify(body)
    });
    return handleTableActions(newRequest, id);
  }

  // 2. Si no es una acción, pasamos el 'request' original intacto
  return handleUpdateTable(request, id);
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  return handleDeleteTable(request, id);
}