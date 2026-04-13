import { getDb } from '@/lib/database';
import { NextRequest, NextResponse } from 'next/server';

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const db = getDb();
  const body = await request.json();

  db.prepare(`
    UPDATE financeiro_receitas SET rubrica=?, descricao_item=?, valor=?, data_emissao_nf=?,
    numero_nf=?, data_vencimento=?, data_recebimento=?, status_pagamento=?, forma_pagamento=?, observacoes=?
    WHERE id=?
  `).run(
    body.rubrica, body.descricao_item, body.valor, body.data_emissao_nf,
    body.numero_nf, body.data_vencimento, body.data_recebimento,
    body.status_pagamento, body.forma_pagamento, body.observacoes, id
  );

  return NextResponse.json({ success: true });
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const db = getDb();
  db.prepare('DELETE FROM financeiro_receitas WHERE id = ?').run(id);
  return NextResponse.json({ success: true });
}
