import { getDb } from '@/lib/database';
import { NextRequest, NextResponse } from 'next/server';

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const db = getDb();
  const body = await request.json();

  db.prepare(`
    UPDATE oportunidades SET titulo=?, esfera_governo=?, orgao=?, area=?, descricao=?,
    valor_maximo=?, data_abertura=?, data_encerramento=?, link=?, requisitos=?, status=?
    WHERE id=?
  `).run(
    body.titulo, body.esfera_governo, body.orgao, body.area, body.descricao,
    body.valor_maximo, body.data_abertura, body.data_encerramento, body.link,
    body.requisitos, body.status, id
  );

  return NextResponse.json({ success: true });
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const db = getDb();
  db.prepare('DELETE FROM oportunidades WHERE id = ?').run(id);
  return NextResponse.json({ success: true });
}
