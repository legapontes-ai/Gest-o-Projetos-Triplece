'use client';

import { useEffect, useState } from 'react';
import { Plus, FileCheck, X, Filter } from 'lucide-react';

const AREAS: Record<string, string> = { esporte: 'Esporte', cultura: 'Cultura', assistencia_social: 'Assistência Social', educacao: 'Educação', saude: 'Saúde', meio_ambiente: 'Meio Ambiente' };
const ESFERAS: Record<string, string> = { federal: 'Federal', estadual: 'Estadual', municipal: 'Municipal' };
const ESFERA_COLOR: Record<string, string> = { federal: '#3b82f6', estadual: '#10b981', municipal: '#f59e0b' };

export default function ChecklistPage() {
  const [docs, setDocs] = useState<any[]>([]);
  const [filterArea, setFilterArea] = useState('');
  const [filterEsfera, setFilterEsfera] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ area: '', esfera_governo: '', nome_documento: '', descricao: '', obrigatorio: true, ordem: 0 });

  const load = () => {
    let url = '/api/checklist?';
    if (filterArea) url += `area=${filterArea}&`;
    if (filterEsfera) url += `esfera=${filterEsfera}&`;
    fetch(url).then(r => r.json()).then(setDocs);
  };
  useEffect(() => { load(); }, [filterArea, filterEsfera]);

  const save = async () => {
    if (!form.area || !form.esfera_governo || !form.nome_documento) return alert('Preencha os campos obrigatórios');
    await fetch('/api/checklist', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) });
    setShowModal(false); load();
    setForm({ area: '', esfera_governo: '', nome_documento: '', descricao: '', obrigatorio: true, ordem: 0 });
  };

  // Group by area > esfera
  const grouped: Record<string, Record<string, any[]>> = {};
  docs.forEach(d => {
    if (!grouped[d.area]) grouped[d.area] = {};
    if (!grouped[d.area][d.esfera_governo]) grouped[d.area][d.esfera_governo] = [];
    grouped[d.area][d.esfera_governo].push(d);
  });

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 700 }}>Checklist de Documentos</h1>
        <button className="btn btn-primary" onClick={() => setShowModal(true)}><Plus size={16} /> Novo Documento</button>
      </div>

      <div className="card" style={{ marginBottom: '16px' }}>
        <div className="card-body" style={{ padding: '12px 16px', display: 'flex', gap: '12px', alignItems: 'center' }}>
          <Filter size={16} color="#94a3b8" />
          <select value={filterArea} onChange={e => setFilterArea(e.target.value)} style={{ width: '200px' }}>
            <option value="">Todas as Áreas</option>
            {Object.entries(AREAS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
          <select value={filterEsfera} onChange={e => setFilterEsfera(e.target.value)} style={{ width: '200px' }}>
            <option value="">Todas as Esferas</option>
            {Object.entries(ESFERAS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </div>
      </div>

      {Object.keys(grouped).length === 0 ? (
        <div className="card"><div className="card-body" style={{ textAlign: 'center', padding: '48px', color: '#94a3b8' }}>
          <FileCheck size={32} style={{ margin: '0 auto 8px', opacity: 0.3 }} />
          <div>Nenhum documento no checklist</div>
        </div></div>
      ) : (
        Object.entries(grouped).map(([area, esferas]) => (
          <div key={area} style={{ marginBottom: '24px' }}>
            <h2 style={{ fontSize: '1.125rem', fontWeight: 600, marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <FileCheck size={18} color="#3b82f6" /> {AREAS[area] || area}
            </h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))', gap: '16px' }}>
              {Object.entries(esferas).map(([esfera, items]) => (
                <div key={esfera} className="card">
                  <div className="card-header" style={{ background: `${ESFERA_COLOR[esfera]}10` }}>
                    <h3 style={{ fontSize: '0.875rem', fontWeight: 600, color: ESFERA_COLOR[esfera] }}>{ESFERAS[esfera] || esfera}</h3>
                    <span className="badge badge-gray">{items.length} docs</span>
                  </div>
                  <div className="card-body" style={{ padding: 0 }}>
                    {items.map((doc: any, i: number) => (
                      <div key={doc.id} style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '10px 16px', borderBottom: i < items.length - 1 ? '1px solid #f1f5f9' : 'none' }}>
                        <span style={{ width: '24px', height: '24px', borderRadius: '50%', background: '#f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.7rem', fontWeight: 600, color: '#64748b', flexShrink: 0 }}>{doc.ordem || i + 1}</span>
                        <span style={{ flex: 1, fontSize: '0.85rem' }}>{doc.nome_documento}</span>
                        <span className={`badge ${doc.obrigatorio ? 'badge-red' : 'badge-gray'}`} style={{ fontSize: '0.65rem' }}>{doc.obrigatorio ? 'Obrigatório' : 'Opcional'}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))
      )}

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" style={{ maxWidth: '560px' }} onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2 style={{ fontSize: '1.125rem', fontWeight: 600 }}>Novo Documento no Checklist</h2>
              <button onClick={() => setShowModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}><X size={20} /></button>
            </div>
            <div className="modal-body">
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div><label>Área *</label><select value={form.area} onChange={e => setForm(f => ({ ...f, area: e.target.value }))}><option value="">Selecione</option>{Object.entries(AREAS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></div>
                <div><label>Esfera de Governo *</label><select value={form.esfera_governo} onChange={e => setForm(f => ({ ...f, esfera_governo: e.target.value }))}><option value="">Selecione</option>{Object.entries(ESFERAS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></div>
                <div style={{ gridColumn: 'span 2' }}><label>Nome do Documento *</label><input value={form.nome_documento} onChange={e => setForm(f => ({ ...f, nome_documento: e.target.value }))} /></div>
                <div style={{ gridColumn: 'span 2' }}><label>Descrição</label><textarea rows={2} value={form.descricao} onChange={e => setForm(f => ({ ...f, descricao: e.target.value }))} /></div>
                <div><label>Ordem</label><input type="number" value={form.ordem} onChange={e => setForm(f => ({ ...f, ordem: Number(e.target.value) }))} /></div>
                <div style={{ display: 'flex', alignItems: 'end', paddingBottom: '4px' }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                    <input type="checkbox" checked={form.obrigatorio} onChange={e => setForm(f => ({ ...f, obrigatorio: e.target.checked }))} style={{ width: 'auto' }} /> Obrigatório
                  </label>
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancelar</button>
              <button className="btn btn-primary" onClick={save}>Adicionar</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
