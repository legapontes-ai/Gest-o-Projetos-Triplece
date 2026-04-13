'use client';

import { useEffect, useState } from 'react';
import { Plus, Search, MessageSquare, Phone, Mail, Video, User, X, ChevronDown, ChevronUp, Monitor } from 'lucide-react';

const MEIOS: Record<string, { label: string; icon: any }> = {
  telefone: { label: 'Telefone', icon: Phone },
  email: { label: 'Email', icon: Mail },
  presencial: { label: 'Presencial', icon: User },
  whatsapp: { label: 'WhatsApp', icon: MessageSquare },
  videoconferencia: { label: 'Videoconferência', icon: Video },
  outro: { label: 'Outro', icon: Monitor },
};

const fmtDate = (d: string) => { if (!d) return '-'; const p = d.split('-'); return p.length === 3 ? `${p[2]}/${p[1]}/${p[0]}` : d; };
const today = () => new Date().toISOString().split('T')[0];

export default function ContatosPage() {
  const [contatos, setContatos] = useState<any[]>([]);
  const [clientes, setClientes] = useState<any[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [expanded, setExpanded] = useState<number | null>(null);
  const [search, setSearch] = useState('');
  const [filterCliente, setFilterCliente] = useState('');

  const [form, setForm] = useState({
    cliente_id: '', colaborador: '', data_contato: today(), pessoa_contatada: '', cargo_pessoa: '',
    meio_contato: 'telefone', assunto: '', descricao: '', solucao: '', proxima_acao: '', data_proxima_acao: ''
  });

  const load = () => {
    const url = filterCliente ? `/api/contatos?cliente_id=${filterCliente}` : '/api/contatos';
    fetch(url).then(r => r.json()).then(setContatos);
  };
  useEffect(() => { load(); fetch('/api/clientes').then(r => r.json()).then(setClientes); }, []);
  useEffect(() => { load(); }, [filterCliente]);

  const filtered = contatos.filter(c => {
    if (!search) return true;
    const s = search.toLowerCase();
    return c.colaborador?.toLowerCase().includes(s) || c.pessoa_contatada?.toLowerCase().includes(s) || c.assunto?.toLowerCase().includes(s) || c.nome_entidade?.toLowerCase().includes(s);
  });

  const save = async () => {
    if (!form.cliente_id || !form.colaborador || !form.pessoa_contatada || !form.assunto) return alert('Preencha os campos obrigatórios');
    await fetch('/api/contatos', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...form, cliente_id: Number(form.cliente_id) }) });
    setShowModal(false); load();
    setForm({ cliente_id: '', colaborador: '', data_contato: today(), pessoa_contatada: '', cargo_pessoa: '', meio_contato: 'telefone', assunto: '', descricao: '', solucao: '', proxima_acao: '', data_proxima_acao: '' });
  };

  const MeioIcon = ({ meio }: { meio: string }) => { const M = MEIOS[meio]?.icon || MessageSquare; return <M size={14} />; };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 700 }}>Registro de Contatos</h1>
        <button className="btn btn-primary" onClick={() => setShowModal(true)}><Plus size={16} /> Novo Contato</button>
      </div>

      <div className="card" style={{ marginBottom: '16px' }}>
        <div className="card-body" style={{ padding: '12px 16px', display: 'flex', gap: '12px' }}>
          <div style={{ position: 'relative', flex: 1 }}>
            <Search size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
            <input placeholder="Buscar por colaborador, contato ou assunto..." value={search} onChange={e => setSearch(e.target.value)} style={{ paddingLeft: '36px' }} />
          </div>
          <select value={filterCliente} onChange={e => setFilterCliente(e.target.value)} style={{ width: '250px' }}>
            <option value="">Todos os Clientes</option>
            {clientes.map((c: any) => <option key={c.id} value={c.id}>{c.nome_entidade}</option>)}
          </select>
        </div>
      </div>

      <div className="card">
        <div className="card-body" style={{ padding: 0 }}>
          {filtered.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '48px', color: '#94a3b8' }}>
              <MessageSquare size={32} style={{ margin: '0 auto 8px', opacity: 0.3 }} />
              <div>Nenhum contato registrado</div>
            </div>
          ) : (
            filtered.map(c => (
              <div key={c.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                <div
                  style={{ display: 'flex', alignItems: 'center', padding: '12px 16px', cursor: 'pointer', gap: '16px' }}
                  onClick={() => setExpanded(expanded === c.id ? null : c.id)}
                >
                  <div style={{ width: '90px', fontSize: '0.8rem', color: '#64748b', flexShrink: 0 }}>{fmtDate(c.data_contato)}</div>
                  <div style={{ width: '130px', fontWeight: 500, flexShrink: 0 }}>{c.colaborador}</div>
                  <div style={{ width: '180px', flexShrink: 0, fontSize: '0.875rem' }}>{c.nome_entidade}</div>
                  <div style={{ width: '140px', flexShrink: 0, fontSize: '0.875rem' }}>{c.pessoa_contatada}</div>
                  <div style={{ flex: 1, fontSize: '0.875rem' }}>{c.assunto}</div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexShrink: 0 }}>
                    <span className="badge badge-gray"><MeioIcon meio={c.meio_contato} /> {MEIOS[c.meio_contato]?.label || c.meio_contato}</span>
                    {expanded === c.id ? <ChevronUp size={16} color="#94a3b8" /> : <ChevronDown size={16} color="#94a3b8" />}
                  </div>
                </div>
                {expanded === c.id && (
                  <div style={{ padding: '0 16px 16px 16px', background: '#fafbfc' }}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', padding: '16px', background: 'white', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                      {c.cargo_pessoa && <div><span style={{ fontSize: '0.7rem', color: '#64748b', textTransform: 'uppercase' }}>Cargo</span><p style={{ fontSize: '0.875rem', margin: '4px 0 0' }}>{c.cargo_pessoa}</p></div>}
                      {c.descricao && <div style={{ gridColumn: 'span 2' }}><span style={{ fontSize: '0.7rem', color: '#64748b', textTransform: 'uppercase' }}>Descrição</span><p style={{ fontSize: '0.875rem', margin: '4px 0 0', whiteSpace: 'pre-wrap' }}>{c.descricao}</p></div>}
                      {c.solucao && <div style={{ gridColumn: 'span 2' }}><span style={{ fontSize: '0.7rem', color: '#64748b', textTransform: 'uppercase' }}>Solução Fornecida</span><p style={{ fontSize: '0.875rem', margin: '4px 0 0', whiteSpace: 'pre-wrap', color: '#059669' }}>{c.solucao}</p></div>}
                      {c.proxima_acao && <div><span style={{ fontSize: '0.7rem', color: '#64748b', textTransform: 'uppercase' }}>Próxima Ação</span><p style={{ fontSize: '0.875rem', margin: '4px 0 0' }}>{c.proxima_acao}</p></div>}
                      {c.data_proxima_acao && <div><span style={{ fontSize: '0.7rem', color: '#64748b', textTransform: 'uppercase' }}>Data Próxima Ação</span><p style={{ fontSize: '0.875rem', margin: '4px 0 0' }}>{fmtDate(c.data_proxima_acao)}</p></div>}
                    </div>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" style={{ maxWidth: '800px' }} onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2 style={{ fontSize: '1.125rem', fontWeight: 600 }}>Novo Registro de Contato</h2>
              <button onClick={() => setShowModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}><X size={20} /></button>
            </div>
            <div className="modal-body">
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div><label>Cliente *</label><select value={form.cliente_id} onChange={e => setForm(f => ({ ...f, cliente_id: e.target.value }))}><option value="">Selecione</option>{clientes.map((c: any) => <option key={c.id} value={c.id}>{c.nome_entidade}</option>)}</select></div>
                <div><label>Colaborador (Triplece) *</label><input value={form.colaborador} onChange={e => setForm(f => ({ ...f, colaborador: e.target.value }))} placeholder="Nome do colaborador" /></div>
                <div><label>Data do Contato *</label><input type="date" value={form.data_contato} onChange={e => setForm(f => ({ ...f, data_contato: e.target.value }))} /></div>
                <div><label>Meio de Contato</label><select value={form.meio_contato} onChange={e => setForm(f => ({ ...f, meio_contato: e.target.value }))}>{Object.entries(MEIOS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}</select></div>
                <div><label>Pessoa Contatada *</label><input value={form.pessoa_contatada} onChange={e => setForm(f => ({ ...f, pessoa_contatada: e.target.value }))} placeholder="Com quem falou" /></div>
                <div><label>Cargo da Pessoa</label><input value={form.cargo_pessoa} onChange={e => setForm(f => ({ ...f, cargo_pessoa: e.target.value }))} placeholder="Cargo/função" /></div>
                <div style={{ gridColumn: 'span 2' }}><label>Assunto *</label><input value={form.assunto} onChange={e => setForm(f => ({ ...f, assunto: e.target.value }))} placeholder="Assunto do contato" /></div>
                <div style={{ gridColumn: 'span 2' }}><label>Descrição Detalhada</label><textarea rows={3} value={form.descricao} onChange={e => setForm(f => ({ ...f, descricao: e.target.value }))} placeholder="Descreva detalhadamente o contato realizado..." /></div>
                <div style={{ gridColumn: 'span 2' }}><label>Solução Fornecida</label><textarea rows={3} value={form.solucao} onChange={e => setForm(f => ({ ...f, solucao: e.target.value }))} placeholder="Qual solução foi dada ou encaminhamento realizado..." /></div>
                <div><label>Próxima Ação</label><input value={form.proxima_acao} onChange={e => setForm(f => ({ ...f, proxima_acao: e.target.value }))} placeholder="O que deve ser feito em seguida" /></div>
                <div><label>Data Próxima Ação</label><input type="date" value={form.data_proxima_acao} onChange={e => setForm(f => ({ ...f, data_proxima_acao: e.target.value }))} /></div>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancelar</button>
              <button className="btn btn-primary" onClick={save}>Registrar Contato</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
