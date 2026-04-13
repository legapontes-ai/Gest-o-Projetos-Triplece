import { getDb } from '@/lib/database';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const db = getDb();

  const cliente = db.prepare('SELECT * FROM clientes WHERE id = ?').get(id);
  if (!cliente) return NextResponse.json({ error: 'Cliente não encontrado' }, { status: 404 });

  const diretoria = db.prepare('SELECT * FROM diretoria WHERE cliente_id = ? AND ativo = 1 ORDER BY cargo').all(id);
  const projetos = db.prepare('SELECT * FROM projetos WHERE cliente_id = ? ORDER BY created_at DESC').all(id);
  const contatos = db.prepare('SELECT * FROM contatos WHERE cliente_id = ? ORDER BY data_contato DESC').all(id);
  const receitas = db.prepare('SELECT * FROM financeiro_receitas WHERE cliente_id = ? ORDER BY created_at DESC').all(id);

  return NextResponse.json({ ...(cliente as any), diretoria, projetos, contatos, receitas });
}

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const db = getDb();
  const body = await request.json();

  db.prepare(`
    UPDATE clientes SET nome_entidade=?, cnpj=?, inscricao_estadual=?, inscricao_municipal=?,
    endereco=?, bairro=?, cidade=?, estado=?, cep=?, telefone=?, email=?, website=?,
    tipo_entidade=?, data_fundacao=?, observacoes=?, updated_at=datetime('now','localtime')
    WHERE id=?
  `).run(
    body.nome_entidade, body.cnpj, body.inscricao_estadual, body.inscricao_municipal,
    body.endereco, body.bairro, body.cidade, body.estado, body.cep,
    body.telefone, body.email, body.website, body.tipo_entidade, body.data_fundacao, body.observacoes, id
  );

  // Update diretoria
  if (body.diretoria && Array.isArray(body.diretoria)) {
    db.prepare('UPDATE diretoria SET ativo = 0 WHERE cliente_id = ?').run(id);
    const dirStmt = db.prepare(`
      INSERT INTO diretoria (cliente_id, nome, cargo, cpf, rg, endereco, telefone, email, mandato_inicio, mandato_fim)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    for (const m of body.diretoria) {
      dirStmt.run(id, m.nome, m.cargo, m.cpf, m.rg, m.endereco, m.telefone, m.email, m.mandato_inicio, m.mandato_fim);
    }
  }

  return NextResponse.json({ success: true });
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const db = getDb();
  db.prepare('UPDATE clientes SET ativo = 0 WHERE id = ?').run(id);
  return NextResponse.json({ success: true });
}
