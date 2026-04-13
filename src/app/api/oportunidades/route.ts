import { getDb } from '@/lib/database';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  const db = getDb();
  const esfera = request.nextUrl.searchParams.get('esfera');
  const area = request.nextUrl.searchParams.get('area');

  let query = 'SELECT * FROM oportunidades WHERE 1=1';
  const queryParams: string[] = [];

  if (esfera) { query += ' AND esfera_governo = ?'; queryParams.push(esfera); }
  if (area) { query += ' AND area = ?'; queryParams.push(area); }
  query += ' ORDER BY data_encerramento ASC';

  const oportunidades = db.prepare(query).all(...queryParams);
  return NextResponse.json(oportunidades);
}

export async function POST(request: NextRequest) {
  const db = getDb();
  const body = await request.json();

  const result = db.prepare(`
    INSERT INTO oportunidades (titulo, esfera_governo, orgao, area, descricao, valor_maximo, data_abertura, data_encerramento, link, requisitos, status)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    body.titulo, body.esfera_governo, body.orgao, body.area, body.descricao,
    body.valor_maximo, body.data_abertura, body.data_encerramento, body.link,
    body.requisitos, body.status || 'aberta'
  );

  return NextResponse.json({ id: result.lastInsertRowid }, { status: 201 });
}
