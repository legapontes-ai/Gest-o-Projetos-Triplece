import { getDb } from '@/lib/database';
import { NextResponse } from 'next/server';

export async function GET() {
  const db = getDb();

  const totalClientes = (db.prepare('SELECT COUNT(*) as c FROM clientes WHERE ativo = 1').get() as any).c;
  const totalProjetos = (db.prepare('SELECT COUNT(*) as c FROM projetos').get() as any).c;
  const projetosAtivos = (db.prepare("SELECT COUNT(*) as c FROM projetos WHERE status = 'em_andamento'").get() as any).c;
  const totalContatos = (db.prepare('SELECT COUNT(*) as c FROM contatos').get() as any).c;
  const oportunidadesAbertas = (db.prepare("SELECT COUNT(*) as c FROM oportunidades WHERE status = 'aberta'").get() as any).c;

  const receitaTotal = (db.prepare("SELECT COALESCE(SUM(valor),0) as total FROM financeiro_receitas").get() as any).total;
  const receitaRecebida = (db.prepare("SELECT COALESCE(SUM(valor),0) as total FROM financeiro_receitas WHERE status_pagamento = 'recebido'").get() as any).total;
  const receitaPendente = (db.prepare("SELECT COALESCE(SUM(valor),0) as total FROM financeiro_receitas WHERE status_pagamento = 'pendente'").get() as any).total;
  const despesaTotal = (db.prepare("SELECT COALESCE(SUM(valor),0) as total FROM financeiro_despesas").get() as any).total;
  const despesaPaga = (db.prepare("SELECT COALESCE(SUM(valor),0) as total FROM financeiro_despesas WHERE status = 'pago'").get() as any).total;

  const contatosRecentes = db.prepare(`
    SELECT co.*, c.nome_entidade FROM contatos co
    JOIN clientes c ON co.cliente_id = c.id
    ORDER BY co.data_contato DESC LIMIT 5
  `).all();

  const projetosPorArea = db.prepare(`
    SELECT area, COUNT(*) as total FROM projetos GROUP BY area
  `).all();

  const projetosPorStatus = db.prepare(`
    SELECT status, COUNT(*) as total FROM projetos GROUP BY status
  `).all();

  return NextResponse.json({
    totalClientes,
    totalProjetos,
    projetosAtivos,
    totalContatos,
    oportunidadesAbertas,
    receitaTotal,
    receitaRecebida,
    receitaPendente,
    despesaTotal,
    despesaPaga,
    saldo: receitaRecebida - despesaPaga,
    contatosRecentes,
    projetosPorArea,
    projetosPorStatus,
  });
}
