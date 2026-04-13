import { getDb } from '@/lib/database';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  const db = getDb();
  const clienteId = request.nextUrl.searchParams.get('cliente_id');

  let contatos;
  if (clienteId) {
    contatos = db.prepare(`
      SELECT co.*, c.nome_entidade FROM contatos co
      JOIN clientes c ON co.cliente_id = c.id
      WHERE co.cliente_id = ? ORDER BY co.data_contato DESC
    `).all(clienteId);
  } else {
    contatos = db.prepare(`
      SELECT co.*, c.nome_entidade FROM contatos co
      JOIN clientes c ON co.cliente_id = c.id
      ORDER BY co.data_contato DESC
    `).all();
  }
  return NextResponse.json(contatos);
}

export async function POST(request: NextRequest) {
  const db = getDb();
  const body = await request.json();

  const result = db.prepare(`
    INSERT INTO contatos (cliente_id, colaborador, data_contato, pessoa_contatada, cargo_pessoa, meio_contato, assunto, descricao, solucao, proxima_acao, data_proxima_acao)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    body.cliente_id, body.colaborador, body.data_contato, body.pessoa_contatada,
    body.cargo_pessoa, body.meio_contato, body.assunto, body.descricao,
    body.solucao, body.proxima_acao, body.data_proxima_acao
  );

  return NextResponse.json({ id: result.lastInsertRowid }, { status: 201 });
}
