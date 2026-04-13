import { getDb } from '@/lib/database';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const db = getDb();

  const projeto = db.prepare(`
    SELECT p.*, c.nome_entidade FROM projetos p
    JOIN clientes c ON p.cliente_id = c.id WHERE p.id = ?
  `).get(id);
  if (!projeto) return NextResponse.json({ error: 'Projeto não encontrado' }, { status: 404 });

  const documentos = db.prepare(`
    SELECT pd.*, cd.nome_documento, cd.area, cd.esfera_governo, cd.obrigatorio
    FROM projeto_documentos pd
    JOIN checklist_documentos cd ON pd.checklist_id = cd.id
    WHERE pd.projeto_id = ? ORDER BY cd.ordem
  `).all(id);

  return NextResponse.json({ ...(projeto as any), documentos });
}

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const db = getDb();
  const body = await request.json();

  if (body.documento_id && body.documento_status) {
    db.prepare('UPDATE projeto_documentos SET status = ?, observacao = ?, data_entrega = ? WHERE id = ?')
      .run(body.documento_status, body.observacao || null, body.data_entrega || null, body.documento_id);
  } else {
    db.prepare(`
      UPDATE projetos SET nome=?, area=?, esfera_governo=?, status=?, valor_estimado=?,
      data_inicio=?, data_fim=?, observacoes=?, updated_at=datetime('now','localtime') WHERE id=?
    `).run(body.nome, body.area, body.esfera_governo, body.status, body.valor_estimado, body.data_inicio, body.data_fim, body.observacoes, id);
  }

  return NextResponse.json({ success: true });
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const db = getDb();
  db.prepare('DELETE FROM projetos WHERE id = ?').run(id);
  return NextResponse.json({ success: true });
}
