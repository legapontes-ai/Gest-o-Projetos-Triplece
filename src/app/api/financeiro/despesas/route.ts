import { getDb } from '@/lib/database';
import { NextRequest, NextResponse } from 'next/server';

export async function GET() {
  const db = getDb();
  const despesas = db.prepare('SELECT * FROM financeiro_despesas ORDER BY data_despesa DESC').all();
  return NextResponse.json(despesas);
}

export async function POST(request: NextRequest) {
  const db = getDb();
  const body = await request.json();

  const result = db.prepare(`
    INSERT INTO financeiro_despesas (categoria, descricao, fornecedor, valor, data_despesa, data_vencimento, data_pagamento, numero_documento, status, forma_pagamento, observacoes)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    body.categoria, body.descricao, body.fornecedor, body.valor, body.data_despesa,
    body.data_vencimento, body.data_pagamento, body.numero_documento,
    body.status || 'pendente', body.forma_pagamento, body.observacoes
  );

  return NextResponse.json({ id: result.lastInsertRowid }, { status: 201 });
}
