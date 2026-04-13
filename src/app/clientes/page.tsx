'use client';

import { useEffect, useState } from 'react';
import { Plus, Search, Edit, Trash2, Users, X, Building2 } from 'lucide-react';

const ESTADOS = ['AC','AL','AP','AM','BA','CE','DF','ES','GO','MA','MT','MS','MG','PA','PB','PR','PE','PI','RJ','RN','RS','RO','RR','SC','SP','SE','TO'];
const TIPOS_ENTIDADE = ['Associação','Fundação','Instituto','ONG','OSC','OSCIP','Cooperativa','Sindicato','Outro'];
const CARGOS = ['Presidente','Vice-Presidente','Secretário(a)','Tesoureiro(a)','Diretor(a)','Conselheiro(a)','Coordenador(a)'];

interface Membro { nome: string; cargo: string; cpf: string; rg: string; endereco: string; telefone: string; email: string; mandato_inicio: string; mandato_fim: string; }
const emptyMembro = (): Membro => ({ nome: '', cargo: '', cpf: '', rg: '', endereco: '', telefone: '', email: '', mandato_inicio: '', mandato_fim: '' });

interface Cliente {
  id?: number; nome_entidade: string; cnpj: string; inscricao_estadual: string; inscricao_municipal: string;
  endereco: string; bairro: string; cidade: string; estado: string; cep: string; telefone: string; email: string;
  website: string; tipo_entidade: string; data_fundacao: string; observacoes: string; diretoria: Membro[];
  membros_diretoria?: number;
}

const emptyCliente = (): Cliente => ({
  nome_entidade: '', cnpj: '', inscricao_estadual: '', inscricao_municipal: '', endereco: '', bairro: '',
  cidade: '', estado: '', cep: '', telefone: '', email: '', website: '', tipo_entidade: '', data_fundacao: '',
  observacoes: '', diretoria: []
});

export default function ClientesPage() {
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState<Cliente>(emptyCliente());
  const [editId, setEditId] = useState<number | null>(null);

  const load = () => fetch(`/api/clientes?search=${search}`).then(r => r.json()).then(setClientes);
  useEffect(() => { load(); }, [search]);

  const openNew = () => { setForm(emptyCliente()); setEditId(null); setShowModal(true); };
  const openEdit = async (id: number) => {
    const data = await fetch(`/api/clientes/${id}`).then(r => r.json());
    setForm({ ...data, diretoria: data.diretoria || [] });
    setEditId(id);
    setShowModal(true);
  };

  const save = async () => {
    if (!form.nome_entidade.trim()) return alert('Nome da entidade é obrigatório');
    const method = editId ? 'PUT' : 'POST';
    const url = editId ? `/api/clientes/${editId}` : '/api/clientes';
    await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) });
    setShowModal(false);
    load();
  };

  const remove = async (id: number) => {
    if (!confirm('Deseja realmente excluir este cliente?')) return;
    await fetch(`/api/clientes/${id}`, { method: 'DELETE' });
    load();
  };

  const setField = (k: string, v: string) => setForm(f => ({ ...f, [k]: v }));
  const addMembro = () => setForm(f => ({ ...f, diretoria: [...f.diretoria, emptyMembro()] }));
  const removeMembro = (i: number) => setForm(f => ({ ...f, diretoria: f.diretoria.filter((_, idx) => idx !== i) }));
  const setMembro = (i: number, k: string, v: string) => setForm(f => {
    const d = [...f.diretoria]; d[i] = { ...d[i], [k]: v }; return { ...f, diretoria: d };
  });

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 700 }}>Clientes</h1>
        <button className="btn btn-primary" onClick={openNew}><Plus size={16} /> Novo Cliente</button>
      </div>

      <div className="card" style={{ marginBottom: '16px' }}>
        <div className="card-body" style={{ padding: '12px 16px' }}>
          <div style={{ position: 'relative' }}>
            <Search size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
            <input placeholder="Buscar por nome, CNPJ ou cidade..." value={search} onChange={e => setSearch(e.target.value)} style={{ paddingLeft: '36px' }} />
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-body" style={{ padding: 0 }}>
          <table>
            <thead><tr><th>Entidade</th><th>CNPJ</th><th>Cidade/UF</th><th>Telefone</th><th>Email</th><th>Diretoria</th><th>Ações</th></tr></thead>
            <tbody>
              {clientes.length === 0 ? (
                <tr><td colSpan={7} style={{ textAlign: 'center', padding: '48px', color: '#94a3b8' }}>
                  <Building2 size={32} style={{ margin: '0 auto 8px', opacity: 0.3 }} />
                  <div>Nenhum cliente cadastrado</div>
                </td></tr>
              ) : clientes.map((c: any) => (
                <tr key={c.id}>
                  <td style={{ fontWeight: 500 }}>{c.nome_entidade}</td>
                  <td style={{ fontFamily: 'monospace', fontSize: '0.8rem' }}>{c.cnpj || '-'}</td>
                  <td>{c.cidade ? `${c.cidade}/${c.estado}` : '-'}</td>
                  <td>{c.telefone || '-'}</td>
                  <td>{c.email || '-'}</td>
                  <td><span className="badge badge-blue"><Users size={12} style={{ marginRight: 4 }} />{c.membros_diretoria || 0}</span></td>
                  <td>
                    <div style={{ display: 'flex', gap: '4px' }}>
                      <button className="btn btn-secondary btn-sm" onClick={() => openEdit(c.id)}><Edit size={14} /></button>
                      <button className="btn btn-danger btn-sm" onClick={() => remove(c.id)}><Trash2 size={14} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" style={{ maxWidth: '900px' }} onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2 style={{ fontSize: '1.125rem', fontWeight: 600 }}>{editId ? 'Editar Cliente' : 'Novo Cliente'}</h2>
              <button onClick={() => setShowModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}><X size={20} /></button>
            </div>
            <div className="modal-body">
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '16px', marginBottom: '20px' }}>
                <div style={{ gridColumn: 'span 2' }}><label>Nome da Entidade *</label><input value={form.nome_entidade} onChange={e => setField('nome_entidade', e.target.value)} /></div>
                <div><label>Tipo de Entidade</label><select value={form.tipo_entidade} onChange={e => setField('tipo_entidade', e.target.value)}><option value="">Selecione</option>{TIPOS_ENTIDADE.map(t => <option key={t} value={t}>{t}</option>)}</select></div>
                <div><label>CNPJ</label><input value={form.cnpj} onChange={e => setField('cnpj', e.target.value)} /></div>
                <div><label>Inscrição Estadual</label><input value={form.inscricao_estadual} onChange={e => setField('inscricao_estadual', e.target.value)} /></div>
                <div><label>Inscrição Municipal</label><input value={form.inscricao_municipal} onChange={e => setField('inscricao_municipal', e.target.value)} /></div>
                <div style={{ gridColumn: 'span 2' }}><label>Endereço</label><input value={form.endereco} onChange={e => setField('endereco', e.target.value)} /></div>
                <div><label>Bairro</label><input value={form.bairro} onChange={e => setField('bairro', e.target.value)} /></div>
                <div><label>Cidade</label><input value={form.cidade} onChange={e => setField('cidade', e.target.value)} /></div>
                <div><label>Estado</label><select value={form.estado} onChange={e => setField('estado', e.target.value)}><option value="">UF</option>{ESTADOS.map(s => <option key={s} value={s}>{s}</option>)}</select></div>
                <div><label>CEP</label><input value={form.cep} onChange={e => setField('cep', e.target.value)} /></div>
                <div><label>Telefone</label><input value={form.telefone} onChange={e => setField('telefone', e.target.value)} /></div>
                <div><label>Email</label><input type="email" value={form.email} onChange={e => setField('email', e.target.value)} /></div>
                <div><label>Website</label><input value={form.website} onChange={e => setField('website', e.target.value)} /></div>
                <div><label>Data de Fundação</label><input type="date" value={form.data_fundacao} onChange={e => setField('data_fundacao', e.target.value)} /></div>
                <div style={{ gridColumn: 'span 3' }}><label>Observações</label><textarea rows={3} value={form.observacoes} onChange={e => setField('observacoes', e.target.value)} /></div>
              </div>

              {/* Diretoria */}
              <div style={{ borderTop: '2px solid #e2e8f0', paddingTop: '20px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                  <h3 style={{ fontSize: '1rem', fontWeight: 600 }}>Composição da Diretoria</h3>
                  <button className="btn btn-secondary btn-sm" onClick={addMembro}><Plus size={14} /> Adicionar Membro</button>
                </div>
                {form.diretoria.length === 0 && <p style={{ color: '#94a3b8', fontSize: '0.875rem', textAlign: 'center', padding: '16px' }}>Nenhum membro adicionado</p>}
                {form.diretoria.map((m, i) => (
                  <div key={i} style={{ border: '1px solid #e2e8f0', borderRadius: '8px', padding: '16px', marginBottom: '12px', position: 'relative' }}>
                    <button onClick={() => removeMembro(i)} style={{ position: 'absolute', top: '8px', right: '8px', background: 'none', border: 'none', cursor: 'pointer', color: '#ef4444' }}><X size={16} /></button>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px' }}>
                      <div><label>Nome *</label><input value={m.nome} onChange={e => setMembro(i, 'nome', e.target.value)} /></div>
                      <div><label>Cargo *</label><select value={m.cargo} onChange={e => setMembro(i, 'cargo', e.target.value)}><option value="">Selecione</option>{CARGOS.map(c => <option key={c} value={c}>{c}</option>)}</select></div>
                      <div><label>CPF</label><input value={m.cpf} onChange={e => setMembro(i, 'cpf', e.target.value)} /></div>
                      <div><label>RG</label><input value={m.rg} onChange={e => setMembro(i, 'rg', e.target.value)} /></div>
                      <div><label>Telefone</label><input value={m.telefone} onChange={e => setMembro(i, 'telefone', e.target.value)} /></div>
                      <div><label>Email</label><input value={m.email} onChange={e => setMembro(i, 'email', e.target.value)} /></div>
                      <div style={{ gridColumn: 'span 3' }}><label>Endereço</label><input value={m.endereco} onChange={e => setMembro(i, 'endereco', e.target.value)} /></div>
                      <div><label>Início Mandato</label><input type="date" value={m.mandato_inicio} onChange={e => setMembro(i, 'mandato_inicio', e.target.value)} /></div>
                      <div><label>Fim Mandato</label><input type="date" value={m.mandato_fim} onChange={e => setMembro(i, 'mandato_fim', e.target.value)} /></div>
                    </div>
                  </div>
                ))}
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
