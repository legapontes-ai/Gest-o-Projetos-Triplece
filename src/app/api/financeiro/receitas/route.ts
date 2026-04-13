import { getDb } from '@/lib/database';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  const db = getDb();
  const clienteId = request.nextUrl.searchParams.get('cliente_id');

  let receitas;
  if (clienteId) {
    receitas = db.prepare(`
      SELECT r.*, c.nome_entidade, p.nome as nome_projeto FROM financeiro_receitas r
      JOIN clientes c ON r.cliente_id = c.id
      LEFT JOIN projetos p ON r.projeto_id = p.id
      WHERE r.cliente_id = ? ORDER BY r.created_at DESC
    `).all(clienteId);
  } else {
    receitas = db.prepare(`
      SELECT r.*, c.nome_entidade, p.nome as nome_projeto FROM financeiro_receitas r
      JOIN clientes c ON r.cliente_id = c.id
      LEFT JOIN projetos p ON r.projeto_id = p.id
      ORDER BY r.created_at DESC
    `).all();
  }
  return NextResponse.json(receitas);
}

export async function POST(request: NextRequest) {
  const db = getDb();
  const body = await request.json();

  const result = db.prepare(`
    INSERT INTO financeiro_receitas (cliente_id, projeto_id, rubrica, descricao_item, valor, data_emissao_nf, numero_nf, data_vencimento, data_recebimento, status_pagamento, forma_pagamento, observacoes)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    body.cliente_id, body.projeto_id, body.rubrica, body.descricao_item, body.valor,
    body.data_emissao_nf, body.numero_nf, body.data_vencimento, body.data_recebimento,
    body.status_pagamento || 'pendente', body.forma_pagamento, body.observacoes
  );

  return NextResponse.json({ id: result.lastInsertRowid }, { status: 201 });
}
