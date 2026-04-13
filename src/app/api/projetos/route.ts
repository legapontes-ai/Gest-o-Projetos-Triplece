import { getDb } from '@/lib/database';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  const db = getDb();
  const clienteId = request.nextUrl.searchParams.get('cliente_id');

  let projetos;
  if (clienteId) {
    projetos = db.prepare(`
      SELECT p.*, c.nome_entidade FROM projetos p
      JOIN clientes c ON p.cliente_id = c.id
      WHERE p.cliente_id = ? ORDER BY p.created_at DESC
    `).all(clienteId);
  } else {
    projetos = db.prepare(`
      SELECT p.*, c.nome_entidade FROM projetos p
      JOIN clientes c ON p.cliente_id = c.id
      ORDER BY p.created_at DESC
    `).all();
  }
  return NextResponse.json(projetos);
}

export async function POST(request: NextRequest) {
  const db = getDb();
  const body = await request.json();

  const result = db.prepare(`
    INSERT INTO projetos (cliente_id, tipo_projeto_id, nome, area, esfera_governo, status, valor_estimado, data_inicio, data_fim, observacoes)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    body.cliente_id, body.tipo_projeto_id, body.nome, body.area, body.esfera_governo,
    body.status || 'em_andamento', body.valor_estimado, body.data_inicio, body.data_fim, body.observacoes
  );

  // Auto-populate checklist
  const docs = db.prepare('SELECT id FROM checklist_documentos WHERE area = ? AND esfera_governo = ?').all(body.area, body.esfera_governo);
  const docStmt = db.prepare('INSERT INTO projeto_documentos (projeto_id, checklist_id) VALUES (?, ?)');
  for (const d of docs as any[]) {
    docStmt.run(result.lastInsertRowid, d.id);
  }

  return NextResponse.json({ id: result.lastInsertRowid }, { status: 201 });
}
