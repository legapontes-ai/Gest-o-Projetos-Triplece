import { getDb } from '@/lib/database';
import { NextRequest, NextResponse } from 'next/server';

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const db = getDb();
  const body = await request.json();

  db.prepare(`
    UPDATE financeiro_despesas SET categoria=?, descricao=?, fornecedor=?, valor=?,
    data_despesa=?, data_vencimento=?, data_pagamento=?, numero_documento=?,
    status=?, forma_pagamento=?, observacoes=? WHERE id=?
  `).run(
    body.categoria, body.descricao, body.fornecedor, body.valor,
    body.data_despesa, body.data_vencimento, body.data_pagamento, body.numero_documento,
    body.status, body.forma_pagamento, body.observacoes, id
  );

  return NextResponse.json({ success: true });
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const db = getDb();
  db.prepare('DELETE FROM financeiro_despesas WHERE id = ?').run(id);
  return NextResponse.json({ success: true });
}
