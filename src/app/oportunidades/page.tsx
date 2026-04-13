'use client';

import { useEffect, useState } from 'react';
import { Plus, Search, Edit, Trash2, ExternalLink, X, Globe, Calendar, DollarSign } from 'lucide-react';

const AREAS: Record<string, string> = { esporte: 'Esporte', cultura: 'Cultura', assistencia_social: 'Assistência Social', educacao: 'Educação', saude: 'Saúde', meio_ambiente: 'Meio Ambiente' };
const ESFERAS: Record<string, string> = { federal: 'Federal', estadual: 'Estadual', municipal: 'Municipal' };
const ESFERA_COLOR: Record<string, string> = { federal: 'badge-blue', estadual: 'badge-green', municipal: 'badge-yellow' };
const STATUS_COLOR: Record<string, string> = { aberta: 'badge-green', encerrada: 'badge-red', em_analise: 'badge-yellow' };
const fmt = (v: number) => v ? new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(v) : '-';
const fmtDate = (d: string) => { if (!d) return '-'; const p = d.split('-'); return p.length === 3 ? `${p[2]}/${p[1]}/${p[0]}` : d; };

export default function OportunidadesPage() {
  const [oportunidades, setOportunidades] = useState<any[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  const [filterEsfera, setFilterEsfera] = useState('');
  const [filterArea, setFilterArea] = useState('');
  const [search, setSearch] = useState('');

  const [form, setForm] = useState({
    titulo: '', esfera_governo: '', orgao: '', area: '', descricao: '',
    valor_maximo: '', data_abertura: '', data_encerramento: '', link: '',
    requisitos: '', status: 'aberta'
  });

  const load = () => {
    let url = '/api/oportunidades?';
    if (filterEsfera) url += `esfera=${filterEsfera}&`;
    if (filterArea) url += `area=${filterArea}&`;
    fetch(url).then(r => r.json()).then(setOportunidades);
  };
  useEffect(() => { load(); }, [filterEsfera, filterArea]);

  const filtered = oportunidades.filter(o => {
    if (!search) return true;
    const s = search.toLowerCase();
    return o.titulo?.toLowerCase().includes(s) || o.orgao?.toLowerCase().includes(s);
  });

  const openNew = () => { setForm({ titulo: '', esfera_governo: '', orgao: '', area: '', descricao: '', valor_maximo: '', data_abertura: '', data_encerramento: '', link: '', requisitos: '', status: 'aberta' }); setEditId(null); setShowModal(true); };

  const openEdit = (o: any) => { setForm({ ...o, valor_maximo: String(o.valor_maximo || '') }); setEditId(o.id); setShowModal(true); };

  const save = async () => {
    if (!form.titulo || !form.esfera_governo || !form.area) return alert('Preencha os campos obrigatórios');
    const body = { ...form, valor_maximo: form.valor_maximo ? Number(form.valor_maximo) : null };
    const method = editId ? 'PUT' : 'POST';
    const url = editId ? `/api/oportunidades/${editId}` : '/api/oportunidades';
    await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    setShowModal(false); load();
  };

  const remove = async (id: number) => { if (!confirm('Excluir oportunidade?')) return; await fetch(`/api/oportunidades/${id}`, { method: 'DELETE' }); load(); };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 700 }}>Oportunidades de Financiamento</h1>
        <button className="btn btn-primary" onClick={openNew}><Plus size={16} /> Nova Oportunidade</button>
      </div>

      <div className="card" style={{ marginBottom: '16px' }}>
        <div className="card-body" style={{ padding: '12px 16px', display: 'flex', gap: '12px' }}>
          <div style={{ position: 'relative', flex: 1 }}>
            <Search size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
            <input placeholder="Buscar por título ou órgão..." value={search} onChange={e => setSearch(e.target.value)} style={{ paddingLeft: '36px' }} />
          </div>
          <select value={filterEsfera} onChange={e => setFilterEsfera(e.target.value)} style={{ width: '160px' }}><option value="">Todas Esferas</option>{Object.entries(ESFERAS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
          <select value={filterArea} onChange={e => setFilterArea(e.target.value)} style={{ width: '180px' }}><option value="">Todas as Áreas</option>{Object.entries(AREAS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="card"><div className="card-body" style={{ textAlign: 'center', padding: '48px', color: '#94a3b8' }}>
          <Globe size={32} style={{ margin: '0 auto 8px', opacity: 0.3 }} /><div>Nenhuma oportunidade encontrada</div>
        </div></div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(360px, 1fr))', gap: '16px' }}>
          {filtered.map(o => (
            <div key={o.id} className="card" style={{ display: 'flex', flexDirection: 'column' }}>
              <div className="card-body" style={{ flex: 1 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
                  <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                    <span className={`badge ${ESFERA_COLOR[o.esfera_governo] || 'badge-gray'}`}>{ESFERAS[o.esfera_governo]}</span>
                    <span className="badge badge-blue">{AREAS[o.area] || o.area}</span>
                  </div>
                  <span className={`badge ${STATUS_COLOR[o.status] || 'badge-gray'}`}>{o.status === 'em_analise' ? 'Em Análise' : o.status === 'aberta' ? 'Aberta' : 'Encerrada'}</span>
                </div>
                <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '8px', lineHeight: 1.3 }}>{o.titulo}</h3>
                {o.orgao && <p style={{ fontSize: '0.8rem', color: '#64748b', marginBottom: '8px' }}>{o.orgao}</p>}
                {o.descricao && <p style={{ fontSize: '0.8rem', color: '#475569', marginBottom: '12px', lineHeight: 1.5 }}>{o.descricao.substring(0, 150)}{o.descricao.length > 150 ? '...' : ''}</p>}
                <div style={{ display: 'flex', gap: '16px', fontSize: '0.8rem', color: '#64748b' }}>
                  {o.valor_maximo && <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><DollarSign size={14} /> {fmt(o.valor_maximo)}</div>}
                  {o.data_encerramento && <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><Calendar size={14} /> Até {fmtDate(o.data_encerramento)}</div>}
                </div>
              </div>
              <div style={{ padding: '12px 20px', borderTop: '1px solid #f1f5f9', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ display: 'flex', gap: '4px' }}>
                  <button className="btn btn-secondary btn-sm" onClick={() => openEdit(o)}><Edit size={14} /></button>
                  <button className="btn btn-danger btn-sm" onClick={() => remove(o.id)}><Trash2 size={14} /></button>
                </div>
                {o.link && <a href={o.link} target="_blank" rel="noopener noreferrer" className="btn btn-primary btn-sm"><ExternalLink size={14} /> Acessar</a>}
              </div>
            </div>
          ))}
        </div>
      )}

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" style={{ maxWidth: '720px' }} onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2 style={{ fontSize: '1.125rem', fontWeight: 600 }}>{editId ? 'Editar' : 'Nova'} Oportunidade</h2>
              <button onClick={() => setShowModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}><X size={20} /></button>
            </div>
            <div className="modal-body">
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div style={{ gridColumn: 'span 2' }}><label>Título *</label><input value={form.titulo} onChange={e => setForm(f => ({ ...f, titulo: e.target.value }))} /></div>
                <div><label>Esfera de Governo *</label><select value={form.esfera_governo} onChange={e => setForm(f => ({ ...f, esfera_governo: e.target.value }))}><option value="">Selecione</option>{Object.entries(ESFERAS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></div>
                <div><label>Área *</label><select value={form.area} onChange={e => setForm(f => ({ ...f, area: e.target.value }))}><option value="">Selecione</option>{Object.entries(AREAS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></div>
                <div><label>Órgão Responsável</label><input value={form.orgao} onChange={e => setForm(f => ({ ...f, orgao: e.target.value }))} placeholder="Ex: Ministério da Cultura" /></div>
                <div><label>Valor Máximo (R$)</label><input type="number" step="0.01" value={form.valor_maximo} onChange={e => setForm(f => ({ ...f, valor_maximo: e.target.value }))} /></div>
                <div><label>Data de Abertura</label><input type="date" value={form.data_abertura} onChange={e => setForm(f => ({ ...f, data_abertura: e.target.value }))} /></div>
                <div><label>Data de Encerramento</label><input type="date" value={form.data_encerramento} onChange={e => setForm(f => ({ ...f, data_encerramento: e.target.value }))} /></div>
                <div style={{ gridColumn: 'span 2' }}><label>Link</label><input type="url" value={form.link} onChange={e => setForm(f => ({ ...f, link: e.target.value }))} placeholder="https://..." /></div>
                <div style={{ gridColumn: 'span 2' }}><label>Descrição</label><textarea rows={3} value={form.descricao} onChange={e => setForm(f => ({ ...f, descricao: e.target.value }))} /></div>
                <div style={{ gridColumn: 'span 2' }}><label>Requisitos</label><textarea rows={3} value={form.requisitos} onChange={e => setForm(f => ({ ...f, requisitos: e.target.value }))} /></div>
                <div><label>Status</label><select value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value }))}><option value="aberta">Aberta</option><option value="em_analise">Em Análise</option><option value="encerrada">Encerrada</option></select></div>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancelar</button>
              <button className="btn btn-primary" onClick={save}>{editId ? 'Salvar' : 'Cadastrar'}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
