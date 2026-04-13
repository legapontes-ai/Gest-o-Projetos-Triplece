import { getDb } from '@/lib/database';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  const db = getDb();
  const search = request.nextUrl.searchParams.get('search') || '';

  let clientes;
  if (search) {
    clientes = db.prepare(
      `SELECT * FROM clientes WHERE ativo = 1 AND (nome_entidade LIKE ? OR cnpj LIKE ? OR cidade LIKE ?) ORDER BY nome_entidade`
    ).all(`%${search}%`, `%${search}%`, `%${search}%`);
  } else {
    clientes = db.prepare('SELECT * FROM clientes WHERE ativo = 1 ORDER BY nome_entidade').all();
  }

  // Attach diretoria count
  const stmt = db.prepare('SELECT COUNT(*) as c FROM diretoria WHERE cliente_id = ? AND ativo = 1');
  const result = (clientes as any[]).map(c => ({
    ...c,
    membros_diretoria: (stmt.get(c.id) as any).c
  }));

  return NextResponse.json(result);
}

export async function POST(request: NextRequest) {
  const db = getDb();
  const body = await request.json();

  const stmt = db.prepare(`
    INSERT INTO clientes (nome_entidade, cnpj, inscricao_estadual, inscricao_municipal, endereco, bairro, cidade, estado, cep, telefone, email, website, tipo_entidade, data_fundacao, observacoes)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const result = stmt.run(
    body.nome_entidade, body.cnpj, body.inscricao_estadual, body.inscricao_municipal,
    body.endereco, body.bairro, body.cidade, body.estado, body.cep,
    body.telefone, body.email, body.website, body.tipo_entidade, body.data_fundacao, body.observacoes
  );

  // Insert diretoria members if provided
  if (body.diretoria && Array.isArray(body.diretoria)) {
    const dirStmt = db.prepare(`
      INSERT INTO diretoria (cliente_id, nome, cargo, cpf, rg, endereco, telefone, email, mandato_inicio, mandato_fim)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    for (const m of body.diretoria) {
      dirStmt.run(result.lastInsertRowid, m.nome, m.cargo, m.cpf, m.rg, m.endereco, m.telefone, m.email, m.mandato_inicio, m.mandato_fim);
    }
  }

  return NextResponse.json({ id: result.lastInsertRowid }, { status: 201 });
}
