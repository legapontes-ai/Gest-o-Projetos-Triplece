'use client';

import { useEffect, useState } from 'react';
import { Plus, Edit, Trash2, DollarSign, TrendingUp, TrendingDown, AlertCircle, X } from 'lucide-react';

const fmt = (v: number) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(v || 0);
const fmtDate = (d: string) => { if (!d) return '-'; const p = d.split('-'); return p.length === 3 ? `${p[2]}/${p[1]}/${p[0]}` : d; };
const today = () => new Date().toISOString().split('T')[0];

const STATUS_BADGE: Record<string, string> = { pendente: 'badge-yellow', recebido: 'badge-green', pago: 'badge-green', vencido: 'badge-red', cancelado: 'badge-gray' };
const FORMAS_PAG = ['PIX', 'Transferência', 'Boleto', 'Cartão', 'Dinheiro', 'Outro'];
const CAT_DESPESAS = ['Aluguel', 'Energia', 'Internet', 'Telefone', 'Material de Escritório', 'Transporte', 'Alimentação', 'Software', 'Impostos', 'Contabilidade', 'Marketing', 'Salários', 'Outros'];

export default function FinanceiroPage() {
  const [tab, setTab] = useState<'receitas' | 'despesas'>('receitas');
  const [receitas, setReceitas] = useState<any[]>([]);
  const [despesas, setDespesas] = useState<any[]>([]);
  const [clientes, setClientes] = useState<any[]>([]);
  const [projetos, setProjetos] = useState<any[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  const [formRec, setFormRec] = useState({ cliente_id: '', projeto_id: '', rubrica: '', descricao_item: '', valor: '', data_emissao_nf: '', numero_nf: '', data_vencimento: '', data_recebimento: '', status_pagamento: 'pendente', forma_pagamento: '', observacoes: '' });
  const [formDesp, setFormDesp] = useState({ categoria: '', descricao: '', fornecedor: '', valor: '', data_despesa: today(), data_vencimento: '', data_pagamento: '', numero_documento: '', status: 'pendente', forma_pagamento: '', observacoes: '' });

  const loadReceitas = () => fetch('/api/financeiro/receitas').then(r => r.json()).then(setReceitas);
  const loadDespesas = () => fetch('/api/financeiro/despesas').then(r => r.json()).then(setDespesas);

  useEffect(() => {
    loadReceitas(); loadDespesas();
    fetch('/api/clientes').then(r => r.json()).then(setClientes);
    fetch('/api/projetos').then(r => r.json()).then(setProjetos);
  }, []);

  // Stats
  const recTotal = receitas.reduce((s, r) => s + (r.valor || 0), 0);
  const recRecebido = receitas.filter(r => r.status_pagamento === 'recebido').reduce((s, r) => s + (r.valor || 0), 0);
  const recPendente = receitas.filter(r => r.status_pagamento === 'pendente').reduce((s, r) => s + (r.valor || 0), 0);
  const despTotal = despesas.reduce((s, d) => s + (d.valor || 0), 0);
  const despPago = despesas.filter(d => d.status === 'pago').reduce((s, d) => s + (d.valor || 0), 0);
  const despPendente = despesas.filter(d => d.status === 'pendente').reduce((s, d) => s + (d.valor || 0), 0);

  const openNewReceita = () => { setFormRec({ cliente_id: '', projeto_id: '', rubrica: '', descricao_item: '', valor: '', data_emissao_nf: '', numero_nf: '', data_vencimento: '', data_recebimento: '', status_pagamento: 'pendente', forma_pagamento: '', observacoes: '' }); setEditId(null); setShowModal(true); };
  const openNewDespesa = () => { setFormDesp({ categoria: '', descricao: '', fornecedor: '', valor: '', data_despesa: today(), data_vencimento: '', data_pagamento: '', numero_documento: '', status: 'pendente', forma_pagamento: '', observacoes: '' }); setEditId(null); setShowModal(true); };

  const editReceita = (r: any) => { setFormRec({ ...r, cliente_id: String(r.cliente_id), projeto_id: String(r.projeto_id || ''), valor: String(r.valor) }); setEditId(r.id); setShowModal(true); };
  const editDespesa = (d: any) => { setFormDesp({ ...d, valor: String(d.valor) }); setEditId(d.id); setShowModal(true); };

  const saveReceita = async () => {
    if (!formRec.cliente_id || !formRec.rubrica || !formRec.descricao_item || !formRec.valor) return alert('Preencha os campos obrigatórios');
    const body = { ...formRec, cliente_id: Number(formRec.cliente_id), projeto_id: formRec.projeto_id ? Number(formRec.projeto_id) : null, valor: Number(formRec.valor) };
    const method = editId ? 'PUT' : 'POST';
    const url = editId ? `/api/financeiro/receitas/${editId}` : '/api/financeiro/receitas';
    await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    setShowModal(false); loadReceitas();
  };

  const saveDespesa = async () => {
    if (!formDesp.categoria || !formDesp.descricao || !formDesp.valor) return alert('Preencha os campos obrigatórios');
    const body = { ...formDesp, valor: Number(formDesp.valor) };
    const method = editId ? 'PUT' : 'POST';
    const url = editId ? `/api/financeiro/despesas/${editId}` : '/api/financeiro/despesas';
    await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    setShowModal(false); loadDespesas();
  };

  const removeReceita = async (id: number) => { if (!confirm('Excluir?')) return; await fetch(`/api/financeiro/receitas/${id}`, { method: 'DELETE' }); loadReceitas(); };
  const removeDespesa = async (id: number) => { if (!confirm('Excluir?')) return; await fetch(`/api/financeiro/despesas/${id}`, { method: 'DELETE' }); loadDespesas(); };

  const clienteProjetos = formRec.cliente_id ? projetos.filter(p => String(p.cliente_id) === formRec.cliente_id) : projetos;

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 700 }}>Controle Financeiro</h1>
        <button className="btn btn-primary" onClick={tab === 'receitas' ? openNewReceita : openNewDespesa}>
          <Plus size={16} /> {tab === 'receitas' ? 'Nova Receita' : 'Nova Despesa'}
        </button>
      </div>

      {/* Tabs */}
      <div className="tab-nav" style={{ marginBottom: '20px' }}>
        <button className={`tab-btn ${tab === 'receitas' ? 'active' : ''}`} onClick={() => setTab('receitas')}>Receitas</button>
        <button className={`tab-btn ${tab === 'despesas' ? 'active' : ''}`} onClick={() => setTab('despesas')}>Despesas</button>
      </div>

      {tab === 'receitas' ? (
        <>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', marginBottom: '20px' }}>
            <div className="stat-card"><div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}><DollarSign size={18} color="#3b82f6" /><div><div className="stat-value" style={{ fontSize: '1.125rem' }}>{fmt(recTotal)}</div><div className="stat-label">Total Receitas</div></div></div></div>
            <div className="stat-card"><div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}><TrendingUp size={18} color="#10b981" /><div><div className="stat-value" style={{ fontSize: '1.125rem' }}>{fmt(recRecebido)}</div><div className="stat-label">Recebido</div></div></div></div>
            <div className="stat-card"><div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}><AlertCircle size={18} color="#f59e0b" /><div><div className="stat-value" style={{ fontSize: '1.125rem' }}>{fmt(recPendente)}</div><div className="stat-label">Pendente</div></div></div></div>
          </div>
          <div className="card"><div className="card-body" style={{ padding: 0 }}>
            <table>
              <thead><tr><th>Cliente</th><th>Projeto</th><th>Rubrica</th><th>Item</th><th>Valor</th><th>NF</th><th>Vencimento</th><th>Recebimento</th><th>Status</th><th>Ações</th></tr></thead>
              <tbody>
                {receitas.length === 0 ? <tr><td colSpan={10} style={{ textAlign: 'center', padding: '40px', color: '#94a3b8' }}>Nenhuma receita registrada</td></tr> : receitas.map(r => (
                  <tr key={r.id}>
                    <td style={{ fontWeight: 500 }}>{r.nome_entidade}</td>
                    <td>{r.nome_projeto || '-'}</td>
                    <td>{r.rubrica}</td>
                    <td>{r.descricao_item}</td>
                    <td style={{ fontWeight: 600 }}>{fmt(r.valor)}</td>
                    <td>{r.numero_nf ? <span className="badge badge-green">{r.numero_nf}</span> : <span className="badge badge-gray">N/A</span>}</td>
                    <td>{fmtDate(r.data_vencimento)}</td>
                    <td>{fmtDate(r.data_recebimento)}</td>
                    <td><span className={`badge ${STATUS_BADGE[r.status_pagamento] || 'badge-gray'}`}>{r.status_pagamento}</span></td>
                    <td><div style={{ display: 'flex', gap: '4px' }}><button className="btn btn-secondary btn-sm" onClick={() => editReceita(r)}><Edit size={14} /></button><button className="btn btn-danger btn-sm" onClick={() => removeReceita(r.id)}><Trash2 size={14} /></button></div></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div></div>
        </>
      ) : (
        <>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', marginBottom: '20px' }}>
            <div className="stat-card"><div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}><TrendingDown size={18} color="#ef4444" /><div><div className="stat-value" style={{ fontSize: '1.125rem' }}>{fmt(despTotal)}</div><div className="stat-label">Total Despesas</div></div></div></div>
            <div className="stat-card"><div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}><DollarSign size={18} color="#10b981" /><div><div className="stat-value" style={{ fontSize: '1.125rem' }}>{fmt(despPago)}</div><div className="stat-label">Pago</div></div></div></div>
            <div className="stat-card"><div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}><AlertCircle size={18} color="#f59e0b" /><div><div className="stat-value" style={{ fontSize: '1.125rem' }}>{fmt(despPendente)}</div><div className="stat-label">Pendente</div></div></div></div>
          </div>
          <div className="card"><div className="card-body" style={{ padding: 0 }}>
            <table>
              <thead><tr><th>Categoria</th><th>Descrição</th><th>Fornecedor</th><th>Valor</th><th>Data</th><th>Vencimento</th><th>Pagamento</th><th>Status</th><th>Ações</th></tr></thead>
              <tbody>
                {despesas.length === 0 ? <tr><td colSpan={9} style={{ textAlign: 'center', padding: '40px', color: '#94a3b8' }}>Nenhuma despesa registrada</td></tr> : despesas.map(d => (
                  <tr key={d.id}>
                    <td><span className="badge badge-blue">{d.categoria}</span></td>
                    <td style={{ fontWeight: 500 }}>{d.descricao}</td>
                    <td>{d.fornecedor || '-'}</td>
                    <td style={{ fontWeight: 600 }}>{fmt(d.valor)}</td>
                    <td>{fmtDate(d.data_despesa)}</td>
                    <td>{fmtDate(d.data_vencimento)}</td>
                    <td>{fmtDate(d.data_pagamento)}</td>
                    <td><span className={`badge ${STATUS_BADGE[d.status] || 'badge-gray'}`}>{d.status}</span></td>
                    <td><div style={{ display: 'flex', gap: '4px' }}><button className="btn btn-secondary btn-sm" onClick={() => editDespesa(d)}><Edit size={14} /></button><button className="btn btn-danger btn-sm" onClick={() => removeDespesa(d.id)}><Trash2 size={14} /></button></div></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div></div>
        </>
      )}

      {/* Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" style={{ maxWidth: '800px' }} onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2 style={{ fontSize: '1.125rem', fontWeight: 600 }}>
                {editId ? 'Editar' : 'Nova'} {tab === 'receitas' ? 'Receita' : 'Despesa'}
              </h2>
              <button onClick={() => setShowModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}><X size={20} /></button>
            </div>
            <div className="modal-body">
              {tab === 'receitas' ? (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                  <div><label>Cliente *</label><select value={formRec.cliente_id} onChange={e => setFormRec(f => ({ ...f, cliente_id: e.target.value, projeto_id: '' }))}><option value="">Selecione</option>{clientes.map((c: any) => <option key={c.id} value={c.id}>{c.nome_entidade}</option>)}</select></div>
                  <div><label>Projeto</label><select value={formRec.projeto_id} onChange={e => setFormRec(f => ({ ...f, projeto_id: e.target.value }))}><option value="">Selecione</option>{clienteProjetos.map((p: any) => <option key={p.id} value={p.id}>{p.nome}</option>)}</select></div>
                  <div><label>Rubrica *</label><input value={formRec.rubrica} onChange={e => setFormRec(f => ({ ...f, rubrica: e.target.value }))} placeholder="Ex: Elaboração de Projeto" /></div>
                  <div><label>Descrição do Item *</label><input value={formRec.descricao_item} onChange={e => setFormRec(f => ({ ...f, descricao_item: e.target.value }))} /></div>
                  <div><label>Valor (R$) *</label><input type="number" step="0.01" value={formRec.valor} onChange={e => setFormRec(f => ({ ...f, valor: e.target.value }))} /></div>
                  <div><label>Status</label><select value={formRec.status_pagamento} onChange={e => setFormRec(f => ({ ...f, status_pagamento: e.target.value }))}><option value="pendente">Pendente</option><option value="recebido">Recebido</option><option value="vencido">Vencido</option><option value="cancelado">Cancelado</option></select></div>
                  <div><label>Emissão NF</label><input type="date" value={formRec.data_emissao_nf} onChange={e => setFormRec(f => ({ ...f, data_emissao_nf: e.target.value }))} /></div>
                  <div><label>Número NF</label><input value={formRec.numero_nf} onChange={e => setFormRec(f => ({ ...f, numero_nf: e.target.value }))} /></div>
                  <div><label>Vencimento</label><input type="date" value={formRec.data_vencimento} onChange={e => setFormRec(f => ({ ...f, data_vencimento: e.target.value }))} /></div>
                  <div><label>Recebimento</label><input type="date" value={formRec.data_recebimento} onChange={e => setFormRec(f => ({ ...f, data_recebimento: e.target.value }))} /></div>
                  <div><label>Forma de Pagamento</label><select value={formRec.forma_pagamento} onChange={e => setFormRec(f => ({ ...f, forma_pagamento: e.target.value }))}><option value="">Selecione</option>{FORMAS_PAG.map(f => <option key={f} value={f}>{f}</option>)}</select></div>
                  <div style={{ gridColumn: 'span 2' }}><label>Observações</label><textarea rows={2} value={formRec.observacoes} onChange={e => setFormRec(f => ({ ...f, observacoes: e.target.value }))} /></div>
                </div>
              ) : (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                  <div><label>Categoria *</label><select value={formDesp.categoria} onChange={e => setFormDesp(f => ({ ...f, categoria: e.target.value }))}><option value="">Selecione</option>{CAT_DESPESAS.map(c => <option key={c} value={c}>{c}</option>)}</select></div>
                  <div><label>Descrição *</label><input value={formDesp.descricao} onChange={e => setFormDesp(f => ({ ...f, descricao: e.target.value }))} /></div>
                  <div><label>Fornecedor</label><input value={formDesp.fornecedor} onChange={e => setFormDesp(f => ({ ...f, fornecedor: e.target.value }))} /></div>
                  <div><label>Valor (R$) *</label><input type="number" step="0.01" value={formDesp.valor} onChange={e => setFormDesp(f => ({ ...f, valor: e.target.value }))} /></div>
                  <div><label>Data da Despesa *</label><input type="date" value={formDesp.data_despesa} onChange={e => setFormDesp(f => ({ ...f, data_despesa: e.target.value }))} /></div>
                  <div><label>Status</label><select value={formDesp.status} onChange={e => setFormDesp(f => ({ ...f, status: e.target.value }))}><option value="pendente">Pendente</option><option value="pago">Pago</option><option value="vencido">Vencido</option><option value="cancelado">Cancelado</option></select></div>
                  <div><label>Vencimento</label><input type="date" value={formDesp.data_vencimento} onChange={e => setFormDesp(f => ({ ...f, data_vencimento: e.target.value }))} /></div>
                  <div><label>Pagamento</label><input type="date" value={formDesp.data_pagamento} onChange={e => setFormDesp(f => ({ ...f, data_pagamento: e.target.value }))} /></div>
                  <div><label>Nº Documento</label><input value={formDesp.numero_documento} onChange={e => setFormDesp(f => ({ ...f, numero_documento: e.target.value }))} /></div>
                  <div><label>Forma de Pagamento</label><select value={formDesp.forma_pagamento} onChange={e => setFormDesp(f => ({ ...f, forma_pagamento: e.target.value }))}><option value="">Selecione</option>{FORMAS_PAG.map(f => <option key={f} value={f}>{f}</option>)}</select></div>
                  <div style={{ gridColumn: 'span 2' }}><label>Observações</label><textarea rows={2} value={formDesp.observacoes} onChange={e => setFormDesp(f => ({ ...f, observacoes: e.target.value }))} /></div>
                </div>
              )}
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancelar</button>
              <button className="btn btn-primary" onClick={tab === 'receitas' ? saveReceita : saveDespesa}>
                {editId ? 'Salvar' : 'Cadastrar'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
