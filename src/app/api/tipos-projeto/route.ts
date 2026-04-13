import { getDb } from '@/lib/database';
import { NextResponse } from 'next/server';

export async function GET() {
  const db = getDb();
  const tipos = db.prepare('SELECT * FROM tipos_projeto ORDER BY area, nome').all();
  return NextResponse.json(tipos);
}
