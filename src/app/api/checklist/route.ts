import { getDb } from '@/lib/database';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  const db = getDb();
  const area = request.nextUrl.searchParams.get('area');
  const esfera = request.nextUrl.searchParams.get('esfera');

  let query = 'SELECT * FROM checklist_documentos WHERE 1=1';
  const params: string[] = [];

  if (area) { query += ' AND area = ?'; params.push(area); }
  if (esfera) { query += ' AND esfera_governo = ?'; params.push(esfera); }
  query += ' ORDER BY area, esfera_governo, ordem';

  const docs = db.prepare(query).all(...params);
  return NextResponse.json(docs);
}

export async function POST(request: NextRequest) {
  const db = getDb();
  const body = await request.json();

  const result = db.prepare(`
    INSERT INTO checklist_documentos (area, esfera_governo, nome_documento, descricao, obrigatorio, ordem)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(body.area, body.esfera_governo, body.nome_documento, body.descricao, body.obrigatorio ? 1 : 0, body.ordem || 0);

  return NextResponse.json({ id: result.lastInsertRowid }, { status: 201 });
}
