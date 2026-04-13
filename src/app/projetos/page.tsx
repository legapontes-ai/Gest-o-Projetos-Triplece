'use client';

import { useEffect, useState } from 'react';
import { Plus, Search, Edit, Trash2, Eye, X, FolderOpen, FileCheck, Check } from 'lucide-react';

const AREAS: Record<string, string> = { esporte: 'Esporte', cultura: 'Cultura', assistencia_social: 'Assistência Social', educacao: 'Educação', saude: 'Saúde', meio_ambiente: 'Meio Ambiente' };
const ESFERAS: Record<string, string> = { federal: 'Federal', estadual: 'Estadual', municipal: 'Municipal' };
const STATUS: Record<string, string> = { planejamento: 'Planejamento', em_andamento: 'Em Andamento', concluido: 'Concluído', cancelado: 'Cancelado' };
const STATUS_BADGE: Record<string, string> = { planejamento: 'badge-blue', em_andamento: 'badge-yellow', concluido: 'badge-green', cancelado: 'badge-red' };
const fmt = (v: number) => v ? new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(v) : '-';
const fmtDate = (d: string) => { if (!d) return '-'; const p = d.split('-'); return p.length === 3 ? `${p[2]}/${p[1]}/${p[0]}` : d; };

export default function ProjetosPage() {
  const [projetos, setProjetos] = useState<any[]>([]);
  const [clientes, setClientes] = useState<any[]>([]);
  const [tipos, setTipos] = useState<any[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [showDetail, setShowDetail] = useState(false);
  const [detail, setDetail] = useState<any>(null);
  const [editId, setEditId] = useState<number | null>(null);
  const [filterArea, setFilterArea] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [search, setSearch] = useState('');

  const [form, setForm] = useState({ cliente_id: '', tipo_projeto_id: '', nome: '', area: '', esfera_governo: '', status: 'em_andamento', valor_estimado: '', data_inicio: '', data_fim: '', observacoes: '' });

  const load = () => fetch('/api/projetos').then(r => r.json()).then(setProjetos);
  useEffect(() => { load(); fetch('/api/clientes').then(r => r.json()).then(setClientes); fetch('/api/tipos-projeto').then(r => r.json()).then(setTipos); }, []);

  const filtered = projetos.filter(p => {
    if (filterArea && p.area !== filterArea) return false;
    if (filterStatus && p.status !== filterStatus) return false;
    if (search && !p.nome.toLowerCase().includes(search.toLowerCase()) && !p.nome_entidade?.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const openNew = () => { setForm({ cliente_id: '', tipo_projeto_id: '', nome: '', area: '', esfera_governo: '', status: 'em_andamento', valor_estimado: '', data_inicio: '', data_fim: '', observacoes: '' }); setEditId(null); setShowModal(true); };
  const openEdit = (p: any) => { setForm({ ...p, cliente_id: String(p.cliente_id), tipo_projeto_id: String(p.tipo_projeto_id || ''), valor_estimado: String(p.valor_estimado || '') }); setEditId(p.id); setShowModal(true); };

  const openDetail = async (id: number) => {
    const data = await fetch(`/api/projetos/${id}`).then(r => r.json());
    setDetail(data);
    setShowDetail(true);
  };

  const save = async () => {
    if (!form.nome || !form.cliente_id || !form.area || !form.esfera_governo) return alert('Preencha os campos obrigatórios');
    const body = { ...form, cliente_id: Number(form.cliente_id), tipo_projeto_id: form.tipo_projeto_id ? Number(form.tipo_projeto_id) : null, valor_estimado: form.valor_estimado ? Number(form.valor_estimado) : null };
    const method = editId ? 'PUT' : 'POST';
    const url = editId ? `/api/projetos/${editId}` : '/api/projetos';
    await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    setShowModal(false); load();
  };

  const remove = async (id: number) => { if (!confirm('Excluir projeto?')) return; await fetch(`/api/projetos/${id}`, { method: 'DELETE' }); load(); };

  const updateDocStatus = async (docId: number, status: string) => {
    await fetch(`/api/projetos/${detail.id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ documento_id: docId, documento_status: status, data_entrega: status === 'entregue' ? new Date().toISOString().split('T')[0] : null }) });
    const data = await fetch(`/api/projetos/${detail.id}`).then(r => r.json());
    setDetail(data);
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 700 }}>Projetos</h1>
        <button className="btn btn-primary" onClick={openNew}><Plus size={16} /> Novo Projeto</button>
      </div>

      <div className="card" style={{ marginBottom: '16px' }}>
        <div className="card-body" style={{ padding: '12px 16px', display: 'flex', gap: '12px', alignItems: 'center' }}>
          <div style={{ position: 'relative', flex: 1 }}>
            <Search size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
            <input placeholder="Buscar..." value={search} onChange={e => setSearch(e.target.value)} style={{ paddingLeft: '36px' }} />
          </div>
          <select value={filterArea} onChange={e => setFilterArea(e.target.value)} style={{ width: '180px' }}><option value="">Todas as Áreas</option>{Object.entries(AREAS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
          <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)} style={{ width: '180px' }}><option value="">Todos os Status</option>{Object.entries(STATUS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
        </div>
      </div>

      <div className="card">
        <div className="card-body" style={{ padding: 0 }}>
          <table>
            <thead><tr><th>Projeto</th><th>Cliente</th><th>Área</th><th>Esfera</th><th>Status</th><th>Valor</th><th>Período</th><th>Ações</th></tr></thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr><td colSpan={8} style={{ textAlign: 'center', padding: '48px', color: '#94a3b8' }}><FolderOpen size={32} style={{ margin: '0 auto 8px', opacity: 0.3 }} /><div>Nenhum projeto</div></td></tr>
              ) : filtered.map(p => (
                <tr key={p.id}>
                  <td style={{ fontWeight: 500 }}>{p.nome}</td>
                  <td>{p.nome_entidade}</td>
                  <td><span className="badge badge-blue">{AREAS[p.area] || p.area}</span></td>
                  <td>{ESFERAS[p.esfera_governo] || p.esfera_governo}</td>
                  <td><span className={`badge ${STATUS_BADGE[p.status] || 'badge-gray'}`}>{STATUS[p.status] || p.status}</span></td>
                  <td>{fmt(p.valor_estimado)}</td>
                  <td style={{ fontSize: '0.8rem' }}>{fmtDate(p.data_inicio)} - {fmtDate(p.data_fim)}</td>
                  <td>
                    <div style={{ display: 'flex', gap: '4px' }}>
                      <button className="btn btn-secondary btn-sm" onClick={() => openDetail(p.id)} title="Ver detalhes"><Eye size={14} /></button>
                      <button className="btn btn-secondary btn-sm" onClick={() => openEdit(p)}><Edit size={14} /></button>
                      <button className="btn btn-danger btn-sm" onClick={() => remove(p.id)}><Trash2 size={14} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Form Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2 style={{ fontSize: '1.125rem', fontWeight: 600 }}>{editId ? 'Editar Projeto' : 'Novo Projeto'}</h2>
              <button onClick={() => setShowModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}><X size={20} /></button>
            </div>
            <div className="modal-body">
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div style={{ gridColumn: 'span 2' }}><label>Nome do Projeto *</label><input value={form.nome} onChange={e => setForm(f => ({ ...f, nome: e.target.value }))} /></div>
                <div><label>Cliente *</label><select value={form.cliente_id} onChange={e => setForm(f => ({ ...f, cliente_id: e.target.value }))}><option value="">Selecione</option>{clientes.map((c: any) => <option key={c.id} value={c.id}>{c.nome_entidade}</option>)}</select></div>
                <div><label>Tipo de Projeto</label><select value={form.tipo_projeto_id} onChange={e => setForm(f => ({ ...f, tipo_projeto_id: e.target.value }))}><option value="">Selecione</option>{tipos.map((t: any) => <option key={t.id} value={t.id}>{t.nome}</option>)}</select></div>
                <div><label>Área *</label><select value={form.area} onChange={e => setForm(f => ({ ...f, area: e.target.value }))}><option value="">Selecione</option>{Object.entries(AREAS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></div>
                <div><label>Esfera de Governo *</label><select value={form.esfera_governo} onChange={e => setForm(f => ({ ...f, esfera_governo: e.target.value }))}><option value="">Selecione</option>{Object.entries(ESFERAS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></div>
                <div><label>Status</label><select value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value }))}>{Object.entries(STATUS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></div>
                <div><label>Valor Estimado (R$)</label><input type="number" step="0.01" value={form.valor_estimado} onChange={e => setForm(f => ({ ...f, valor_estimado: e.target.value }))} /></div>
                <div><label>Data Início</label><input type="date" value={form.data_inicio} onChange={e => setForm(f => ({ ...f, data_inicio: e.target.value }))} /></div>
                <div><label>Data Fim</label><input type="date" value={form.data_fim} onChange={e => setForm(f => ({ ...f, data_fim: e.target.value }))} /></div>
                <div style={{ gridColumn: 'span 2' }}><label>Observações</label><textarea rows={3} value={form.observacoes} onChange={e => setForm(f => ({ ...f, observacoes: e.target.value }))} /></div>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancelar</button>
              <button className="btn btn-primary" onClick={save}>{editId ? 'Salvar' : 'Criar Projeto'}</button>
            </div>
          </div>
        </div>
      )}

      {/* Detail Modal with Checklist */}
      {showDetail && detail && (
        <div className="modal-overlay" onClick={() => setShowDetail(false)}>
          <div className="modal" style={{ maxWidth: '800px' }} onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <div>
                <h2 style={{ fontSize: '1.125rem', fontWeight: 600 }}>{detail.nome}</h2>
                <p style={{ fontSize: '0.8rem', color: '#64748b' }}>{detail.nome_entidade} | {AREAS[detail.area]} | {ESFERAS[detail.esfera_governo]}</p>
              </div>
              <button onClick={() => setShowDetail(false)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}><X size={20} /></button>
            </div>
            <div className="modal-body">
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px', marginBottom: '24px' }}>
                <div><span style={{ fontSize: '0.7rem', color: '#64748b', textTransform: 'uppercase' }}>Status</span><br /><span className={`badge ${STATUS_BADGE[detail.status]}`}>{STATUS[detail.status]}</span></div>
                <div><span style={{ fontSize: '0.7rem', color: '#64748b', textTransform: 'uppercase' }}>Valor</span><br /><span style={{ fontWeight: 600 }}>{fmt(detail.valor_estimado)}</span></div>
                <div><span style={{ fontSize: '0.7rem', color: '#64748b', textTransform: 'uppercase' }}>Período</span><br /><span>{fmtDate(detail.data_inicio)} - {fmtDate(detail.data_fim)}</span></div>
              </div>

              <h3 style={{ fontSize: '0.875rem', fontWeight: 600, marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <FileCheck size={16} /> Checklist de Documentos
                {detail.documentos?.length > 0 && <span className="badge badge-blue">{detail.documentos.filter((d: any) => d.status === 'entregue').length}/{detail.documentos.length}</span>}
              </h3>

              {(!detail.documentos || detail.documentos.length === 0) ? (
                <p style={{ color: '#94a3b8', fontSize: '0.875rem', textAlign: 'center', padding: '20px' }}>Nenhum documento no checklist</p>
              ) : (
                <div style={{ border: '1px solid #e2e8f0', borderRadius: '8px', overflow: 'hidden' }}>
                  {detail.documentos.map((doc: any) => (
                    <div key={doc.id} style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '10px 14px', borderBottom: '1px solid #f1f5f9' }}>
                      <button
                        onClick={() => updateDocStatus(doc.id, doc.status === 'entregue' ? 'pendente' : 'entregue')}
                        style={{
                          width: '24px', height: '24px', borderRadius: '6px', border: `2px solid ${doc.status === 'entregue' ? '#10b981' : '#d1d5db'}`,
                          background: doc.status === 'entregue' ? '#10b981' : 'white', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0
                        }}
                      >
                        {doc.status === 'entregue' && <Check size={14} color="white" />}
                      </button>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontSize: '0.875rem', fontWeight: 500, textDecoration: doc.status === 'entregue' ? 'line-through' : 'none', color: doc.status === 'entregue' ? '#94a3b8' : '#1e293b' }}>
                          {doc.nome_documento}
                        </div>
                        {doc.data_entrega && <div style={{ fontSize: '0.7rem', color: '#94a3b8' }}>Entregue em {fmtDate(doc.data_entrega)}</div>}
                      </div>
                      <span className={`badge ${doc.obrigatorio ? 'badge-red' : 'badge-gray'}`} style={{ fontSize: '0.65rem' }}>
                        {doc.obrigatorio ? 'Obrigatório' : 'Opcional'}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
