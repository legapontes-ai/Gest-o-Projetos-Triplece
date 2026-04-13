'use client';

import { useEffect, useState } from 'react';
import { Building2, FolderOpen, MessageSquare, Globe, DollarSign, TrendingUp, TrendingDown, Wallet } from 'lucide-react';

interface DashboardData {
  totalClientes: number;
  totalProjetos: number;
  projetosAtivos: number;
  totalContatos: number;
  oportunidadesAbertas: number;
  receitaTotal: number;
  receitaRecebida: number;
  receitaPendente: number;
  despesaTotal: number;
  despesaPaga: number;
  saldo: number;
  contatosRecentes: any[];
  projetosPorArea: { area: string; total: number }[];
  projetosPorStatus: { status: string; total: number }[];
}

const fmt = (v: number) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(v);
const areaLabels: Record<string, string> = { esporte: 'Esporte', cultura: 'Cultura', assistencia_social: 'Assist. Social', educacao: 'Educação', saude: 'Saúde', meio_ambiente: 'Meio Ambiente' };
const statusLabels: Record<string, string> = { em_andamento: 'Em Andamento', concluido: 'Concluído', cancelado: 'Cancelado', planejamento: 'Planejamento' };
const fmtDate = (d: string) => { if (!d) return '-'; const p = d.split('-'); return p.length === 3 ? `${p[2]}/${p[1]}/${p[0]}` : d; };

export default function Dashboard() {
  const [data, setData] = useState<DashboardData | null>(null);
  useEffect(() => { fetch('/api/dashboard').then(r => r.json()).then(setData); }, []);

  if (!data) return <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh' }}><span style={{ color: '#64748b' }}>Carregando...</span></div>;

  return (
    <div>
      <h1 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: '24px' }}>Dashboard</h1>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', marginBottom: '24px' }}>
        <SC icon={<Building2 size={20} />} color="#3b82f6" value={data.totalClientes} label="Clientes" />
        <SC icon={<FolderOpen size={20} />} color="#10b981" value={data.projetosAtivos} label="Projetos Ativos" />
        <SC icon={<MessageSquare size={20} />} color="#8b5cf6" value={data.totalContatos} label="Contatos" />
        <SC icon={<Globe size={20} />} color="#f59e0b" value={data.oportunidadesAbertas} label="Oportunidades" />
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', marginBottom: '24px' }}>
        <SC icon={<DollarSign size={20} />} color="#3b82f6" value={fmt(data.receitaTotal)} label="Receita Total" />
        <SC icon={<TrendingUp size={20} />} color="#10b981" value={fmt(data.receitaRecebida)} label="Recebido" />
        <SC icon={<Wallet size={20} />} color="#f59e0b" value={fmt(data.receitaPendente)} label="Pendente" />
        <SC icon={<TrendingDown size={20} />} color="#ef4444" value={fmt(data.despesaPaga)} label="Despesas Pagas" />
        <SC icon={<DollarSign size={20} />} color={data.saldo >= 0 ? '#10b981' : '#ef4444'} value={fmt(data.saldo)} label="Saldo" />
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '16px' }}>
        <div className="card">
          <div className="card-header"><h3 style={{ fontSize: '0.875rem', fontWeight: 600 }}>Contatos Recentes</h3></div>
          <div className="card-body" style={{ padding: 0 }}>
            <table><thead><tr><th>Data</th><th>Cliente</th><th>Colaborador</th><th>Assunto</th></tr></thead>
              <tbody>
                {data.contatosRecentes.length === 0
                  ? <tr><td colSpan={4} style={{ textAlign: 'center', color: '#94a3b8', padding: '32px' }}>Nenhum contato registrado</td></tr>
                  : data.contatosRecentes.map((c: any) => <tr key={c.id}><td>{fmtDate(c.data_contato)}</td><td style={{ fontWeight: 500 }}>{c.nome_entidade}</td><td>{c.colaborador}</td><td>{c.assunto}</td></tr>)
                }
              </tbody>
            </table>
          </div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div className="card">
            <div className="card-header"><h3 style={{ fontSize: '0.875rem', fontWeight: 600 }}>Projetos por Área</h3></div>
            <div className="card-body">
              {data.projetosPorArea.length === 0 ? <p style={{ color: '#94a3b8', fontSize: '0.875rem' }}>Nenhum projeto</p> : data.projetosPorArea.map(p => <div key={p.area} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid #f1f5f9' }}><span style={{ fontSize: '0.875rem' }}>{areaLabels[p.area] || p.area}</span><span style={{ fontSize: '0.875rem', fontWeight: 600 }}>{p.total}</span></div>)}
            </div>
          </div>
          <div className="card">
            <div className="card-header"><h3 style={{ fontSize: '0.875rem', fontWeight: 600 }}>Projetos por Status</h3></div>
            <div className="card-body">
              {data.projetosPorStatus.length === 0 ? <p style={{ color: '#94a3b8', fontSize: '0.875rem' }}>Nenhum projeto</p> : data.projetosPorStatus.map(p => <div key={p.status} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid #f1f5f9' }}><span style={{ fontSize: '0.875rem' }}>{statusLabels[p.status] || p.status}</span><span style={{ fontSize: '0.875rem', fontWeight: 600 }}>{p.total}</span></div>)}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function SC({ icon, color, value, label }: { icon: React.ReactNode; color: string; value: string | number; label: string }) {
  return (
    <div className="stat-card" style={{ display: 'flex', alignItems: 'flex-start', gap: '14px' }}>
      <div style={{ padding: '10px', borderRadius: '10px', background: `${color}15`, color, flexShrink: 0 }}>{icon}</div>
      <div>
        <div className="stat-value" style={{ fontSize: typeof value === 'string' ? '1.125rem' : '1.875rem' }}>{value}</div>
        <div className="stat-label">{label}</div>
      </div>
    </div>
  );
}
