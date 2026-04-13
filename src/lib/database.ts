import Database from 'better-sqlite3';
import path from 'path';

const DB_PATH = path.join(process.cwd(), 'data', 'gestao.db');

let db: Database.Database | null = null;

export function getDb(): Database.Database {
  if (!db) {
    const fs = require('fs');
    const dir = path.dirname(DB_PATH);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    db = new Database(DB_PATH);
    db.pragma('journal_mode = WAL');
    db.pragma('foreign_keys = ON');
    initializeDatabase(db);
  }
  return db;
}

function initializeDatabase(db: Database.Database) {
  db.exec(`
    -- Clientes (Entidades)
    CREATE TABLE IF NOT EXISTS clientes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nome_entidade TEXT NOT NULL,
      cnpj TEXT,
      inscricao_estadual TEXT,
      inscricao_municipal TEXT,
      endereco TEXT,
      bairro TEXT,
      cidade TEXT,
      estado TEXT,
      cep TEXT,
      telefone TEXT,
      email TEXT,
      website TEXT,
      tipo_entidade TEXT,
      data_fundacao TEXT,
      observacoes TEXT,
      ativo INTEGER DEFAULT 1,
      created_at TEXT DEFAULT (datetime('now','localtime')),
      updated_at TEXT DEFAULT (datetime('now','localtime'))
    );

    -- Composição da Diretoria
    CREATE TABLE IF NOT EXISTS diretoria (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      cliente_id INTEGER NOT NULL,
      nome TEXT NOT NULL,
      cargo TEXT NOT NULL,
      cpf TEXT,
      rg TEXT,
      endereco TEXT,
      telefone TEXT,
      email TEXT,
      mandato_inicio TEXT,
      mandato_fim TEXT,
      ativo INTEGER DEFAULT 1,
      created_at TEXT DEFAULT (datetime('now','localtime')),
      FOREIGN KEY (cliente_id) REFERENCES clientes(id) ON DELETE CASCADE
    );

    -- Tipos de Projetos
    CREATE TABLE IF NOT EXISTS tipos_projeto (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nome TEXT NOT NULL,
      area TEXT NOT NULL,
      descricao TEXT,
      esfera_governo TEXT,
      created_at TEXT DEFAULT (datetime('now','localtime'))
    );

    -- Projetos vinculados a clientes
    CREATE TABLE IF NOT EXISTS projetos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      cliente_id INTEGER NOT NULL,
      tipo_projeto_id INTEGER,
      nome TEXT NOT NULL,
      area TEXT NOT NULL,
      esfera_governo TEXT NOT NULL,
      status TEXT DEFAULT 'em_andamento',
      valor_estimado REAL,
      data_inicio TEXT,
      data_fim TEXT,
      observacoes TEXT,
      created_at TEXT DEFAULT (datetime('now','localtime')),
      updated_at TEXT DEFAULT (datetime('now','localtime')),
      FOREIGN KEY (cliente_id) REFERENCES clientes(id) ON DELETE CASCADE,
      FOREIGN KEY (tipo_projeto_id) REFERENCES tipos_projeto(id)
    );

    -- Checklist de Documentos
    CREATE TABLE IF NOT EXISTS checklist_documentos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      area TEXT NOT NULL,
      esfera_governo TEXT NOT NULL,
      nome_documento TEXT NOT NULL,
      descricao TEXT,
      obrigatorio INTEGER DEFAULT 1,
      ordem INTEGER DEFAULT 0,
      created_at TEXT DEFAULT (datetime('now','localtime'))
    );

    -- Documentos do Projeto (vinculação checklist x projeto)
    CREATE TABLE IF NOT EXISTS projeto_documentos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      projeto_id INTEGER NOT NULL,
      checklist_id INTEGER NOT NULL,
      status TEXT DEFAULT 'pendente',
      observacao TEXT,
      data_entrega TEXT,
      created_at TEXT DEFAULT (datetime('now','localtime')),
      FOREIGN KEY (projeto_id) REFERENCES projetos(id) ON DELETE CASCADE,
      FOREIGN KEY (checklist_id) REFERENCES checklist_documentos(id)
    );

    -- Registro de Contatos/Atendimentos
    CREATE TABLE IF NOT EXISTS contatos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      cliente_id INTEGER NOT NULL,
      colaborador TEXT NOT NULL,
      data_contato TEXT NOT NULL,
      pessoa_contatada TEXT NOT NULL,
      cargo_pessoa TEXT,
      meio_contato TEXT DEFAULT 'telefone',
      assunto TEXT NOT NULL,
      descricao TEXT,
      solucao TEXT,
      proxima_acao TEXT,
      data_proxima_acao TEXT,
      created_at TEXT DEFAULT (datetime('now','localtime')),
      FOREIGN KEY (cliente_id) REFERENCES clientes(id) ON DELETE CASCADE
    );

    -- Controle Financeiro - Receitas (pagamentos ao escritório)
    CREATE TABLE IF NOT EXISTS financeiro_receitas (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      cliente_id INTEGER NOT NULL,
      projeto_id INTEGER,
      rubrica TEXT NOT NULL,
      descricao_item TEXT NOT NULL,
      valor REAL NOT NULL,
      data_emissao_nf TEXT,
      numero_nf TEXT,
      data_vencimento TEXT,
      data_recebimento TEXT,
      status_pagamento TEXT DEFAULT 'pendente',
      forma_pagamento TEXT,
      observacoes TEXT,
      created_at TEXT DEFAULT (datetime('now','localtime')),
      FOREIGN KEY (cliente_id) REFERENCES clientes(id) ON DELETE CASCADE,
      FOREIGN KEY (projeto_id) REFERENCES projetos(id)
    );

    -- Despesas do Escritório
    CREATE TABLE IF NOT EXISTS financeiro_despesas (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      categoria TEXT NOT NULL,
      descricao TEXT NOT NULL,
      fornecedor TEXT,
      valor REAL NOT NULL,
      data_despesa TEXT NOT NULL,
      data_vencimento TEXT,
      data_pagamento TEXT,
      numero_documento TEXT,
      status TEXT DEFAULT 'pendente',
      forma_pagamento TEXT,
      observacoes TEXT,
      created_at TEXT DEFAULT (datetime('now','localtime'))
    );

    -- Oportunidades de Financiamento
    CREATE TABLE IF NOT EXISTS oportunidades (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      titulo TEXT NOT NULL,
      esfera_governo TEXT NOT NULL,
      orgao TEXT,
      area TEXT NOT NULL,
      descricao TEXT,
      valor_maximo REAL,
      data_abertura TEXT,
      data_encerramento TEXT,
      link TEXT,
      requisitos TEXT,
      status TEXT DEFAULT 'aberta',
      created_at TEXT DEFAULT (datetime('now','localtime'))
    );
  `);

  // Seed checklist de documentos se estiver vazio
  const count = db.prepare('SELECT COUNT(*) as c FROM checklist_documentos').get() as any;
  if (count.c === 0) {
    seedChecklist(db);
  }

  // Seed tipos de projeto se estiver vazio
  const countTipos = db.prepare('SELECT COUNT(*) as c FROM tipos_projeto').get() as any;
  if (countTipos.c === 0) {
    seedTiposProjeto(db);
  }
}

function seedTiposProjeto(db: Database.Database) {
  const tipos = [
    { nome: 'Projeto Esportivo - Incentivo ao Esporte', area: 'esporte', esfera: 'federal', descricao: 'Lei de Incentivo ao Esporte (Lei 11.438/2006)' },
    { nome: 'Projeto Esportivo - Vida Saudável', area: 'esporte', esfera: 'estadual', descricao: 'Programas estaduais de incentivo ao esporte' },
    { nome: 'Projeto Cultural - Lei Rouanet', area: 'cultura', esfera: 'federal', descricao: 'Lei Federal de Incentivo à Cultura (Lei 8.313/91)' },
    { nome: 'Projeto Cultural - Lei Aldir Blanc', area: 'cultura', esfera: 'federal', descricao: 'Lei Aldir Blanc de apoio ao setor cultural' },
    { nome: 'Projeto Cultural - ProAC', area: 'cultura', esfera: 'estadual', descricao: 'Programa de Ação Cultural estadual' },
    { nome: 'Projeto Social - FNAS', area: 'assistencia_social', esfera: 'federal', descricao: 'Fundo Nacional de Assistência Social' },
    { nome: 'Projeto Social - CRAS/CREAS', area: 'assistencia_social', esfera: 'municipal', descricao: 'Programas municipais de assistência social' },
    { nome: 'Projeto Social - Emenda Parlamentar', area: 'assistencia_social', esfera: 'federal', descricao: 'Projetos via emendas parlamentares' },
    { nome: 'Projeto Educacional - FNDE', area: 'educacao', esfera: 'federal', descricao: 'Fundo Nacional de Desenvolvimento da Educação' },
    { nome: 'Projeto Educacional - PAR', area: 'educacao', esfera: 'federal', descricao: 'Plano de Ações Articuladas' },
    { nome: 'Projeto Educacional - Municipal', area: 'educacao', esfera: 'municipal', descricao: 'Programas municipais de educação' },
    { nome: 'Projeto de Saúde - SUS', area: 'saude', esfera: 'federal', descricao: 'Programas do Sistema Único de Saúde' },
    { nome: 'Projeto Ambiental - FNMA', area: 'meio_ambiente', esfera: 'federal', descricao: 'Fundo Nacional do Meio Ambiente' },
  ];

  const stmt = db.prepare('INSERT INTO tipos_projeto (nome, area, descricao, esfera_governo) VALUES (?, ?, ?, ?)');
  for (const t of tipos) {
    stmt.run(t.nome, t.area, t.descricao, t.esfera);
  }
}

function seedChecklist(db: Database.Database) {
  const docs = [
    // ESPORTE - FEDERAL
    { area: 'esporte', esfera: 'federal', nome: 'Estatuto Social atualizado e registrado', ordem: 1 },
    { area: 'esporte', esfera: 'federal', nome: 'Ata de eleição da diretoria vigente', ordem: 2 },
    { area: 'esporte', esfera: 'federal', nome: 'CNPJ atualizado', ordem: 3 },
    { area: 'esporte', esfera: 'federal', nome: 'Certidão Negativa de Débitos Federais (CND)', ordem: 4 },
    { area: 'esporte', esfera: 'federal', nome: 'Certidão de Regularidade do FGTS (CRF)', ordem: 5 },
    { area: 'esporte', esfera: 'federal', nome: 'Certidão Negativa de Débitos Trabalhistas (CNDT)', ordem: 6 },
    { area: 'esporte', esfera: 'federal', nome: 'Plano de Trabalho detalhado', ordem: 7 },
    { area: 'esporte', esfera: 'federal', nome: 'Orçamento detalhado do projeto', ordem: 8 },
    { area: 'esporte', esfera: 'federal', nome: 'Declaração de contrapartida', ordem: 9 },
    { area: 'esporte', esfera: 'federal', nome: 'Comprovante de conta bancária específica', ordem: 10 },

    // ESPORTE - ESTADUAL
    { area: 'esporte', esfera: 'estadual', nome: 'Estatuto Social registrado em cartório', ordem: 1 },
    { area: 'esporte', esfera: 'estadual', nome: 'CNPJ atualizado', ordem: 2 },
    { area: 'esporte', esfera: 'estadual', nome: 'Ata de eleição e posse da diretoria', ordem: 3 },
    { area: 'esporte', esfera: 'estadual', nome: 'Certidões negativas (federal, estadual, municipal)', ordem: 4 },
    { area: 'esporte', esfera: 'estadual', nome: 'Plano de Trabalho', ordem: 5 },
    { area: 'esporte', esfera: 'estadual', nome: 'Cronograma de execução física e financeira', ordem: 6 },
    { area: 'esporte', esfera: 'estadual', nome: 'Declaração de adimplência com o Estado', ordem: 7 },

    // ESPORTE - MUNICIPAL
    { area: 'esporte', esfera: 'municipal', nome: 'Estatuto Social', ordem: 1 },
    { area: 'esporte', esfera: 'municipal', nome: 'CNPJ', ordem: 2 },
    { area: 'esporte', esfera: 'municipal', nome: 'Ata de diretoria vigente', ordem: 3 },
    { area: 'esporte', esfera: 'municipal', nome: 'Certidões negativas municipais', ordem: 4 },
    { area: 'esporte', esfera: 'municipal', nome: 'Plano de Trabalho simplificado', ordem: 5 },
    { area: 'esporte', esfera: 'municipal', nome: 'Comprovante de endereço da entidade', ordem: 6 },

    // CULTURA - FEDERAL
    { area: 'cultura', esfera: 'federal', nome: 'Cadastro no SALIC/Versalic atualizado', ordem: 1 },
    { area: 'cultura', esfera: 'federal', nome: 'Estatuto Social atualizado', ordem: 2 },
    { area: 'cultura', esfera: 'federal', nome: 'CNPJ atualizado', ordem: 3 },
    { area: 'cultura', esfera: 'federal', nome: 'Ata de eleição da diretoria', ordem: 4 },
    { area: 'cultura', esfera: 'federal', nome: 'Certidão Negativa de Débitos Federais', ordem: 5 },
    { area: 'cultura', esfera: 'federal', nome: 'Certidão de Regularidade FGTS', ordem: 6 },
    { area: 'cultura', esfera: 'federal', nome: 'CNDT - Certidão Negativa de Débitos Trabalhistas', ordem: 7 },
    { area: 'cultura', esfera: 'federal', nome: 'Projeto Cultural detalhado', ordem: 8 },
    { area: 'cultura', esfera: 'federal', nome: 'Planilha orçamentária', ordem: 9 },
    { area: 'cultura', esfera: 'federal', nome: 'Currículo dos principais envolvidos', ordem: 10 },
    { area: 'cultura', esfera: 'federal', nome: 'Plano de distribuição/democratização', ordem: 11 },
    { area: 'cultura', esfera: 'federal', nome: 'Plano de divulgação', ordem: 12 },
    { area: 'cultura', esfera: 'federal', nome: 'Plano de acessibilidade', ordem: 13 },

    // CULTURA - ESTADUAL
    { area: 'cultura', esfera: 'estadual', nome: 'Cadastro no sistema cultural do Estado', ordem: 1 },
    { area: 'cultura', esfera: 'estadual', nome: 'Estatuto Social', ordem: 2 },
    { area: 'cultura', esfera: 'estadual', nome: 'CNPJ', ordem: 3 },
    { area: 'cultura', esfera: 'estadual', nome: 'Ata de diretoria vigente', ordem: 4 },
    { area: 'cultura', esfera: 'estadual', nome: 'Certidões negativas (todas as esferas)', ordem: 5 },
    { area: 'cultura', esfera: 'estadual', nome: 'Projeto cultural com cronograma', ordem: 6 },
    { area: 'cultura', esfera: 'estadual', nome: 'Orçamento detalhado', ordem: 7 },

    // CULTURA - MUNICIPAL
    { area: 'cultura', esfera: 'municipal', nome: 'Registro no conselho municipal de cultura', ordem: 1 },
    { area: 'cultura', esfera: 'municipal', nome: 'Estatuto Social', ordem: 2 },
    { area: 'cultura', esfera: 'municipal', nome: 'CNPJ', ordem: 3 },
    { area: 'cultura', esfera: 'municipal', nome: 'Certidões negativas municipais', ordem: 4 },
    { area: 'cultura', esfera: 'municipal', nome: 'Projeto simplificado', ordem: 5 },

    // ASSISTÊNCIA SOCIAL - FEDERAL
    { area: 'assistencia_social', esfera: 'federal', nome: 'Inscrição no CNAS (Conselho Nacional de Assistência Social)', ordem: 1 },
    { area: 'assistencia_social', esfera: 'federal', nome: 'CEBAS - Certificação de Entidades Beneficentes', ordem: 2 },
    { area: 'assistencia_social', esfera: 'federal', nome: 'Estatuto Social com finalidade assistencial', ordem: 3 },
    { area: 'assistencia_social', esfera: 'federal', nome: 'CNPJ atualizado', ordem: 4 },
    { area: 'assistencia_social', esfera: 'federal', nome: 'Ata de eleição da diretoria', ordem: 5 },
    { area: 'assistencia_social', esfera: 'federal', nome: 'Certidão Negativa de Débitos Federais', ordem: 6 },
    { area: 'assistencia_social', esfera: 'federal', nome: 'CRF - FGTS', ordem: 7 },
    { area: 'assistencia_social', esfera: 'federal', nome: 'CNDT', ordem: 8 },
    { area: 'assistencia_social', esfera: 'federal', nome: 'Plano de Trabalho conforme modelo FNAS', ordem: 9 },
    { area: 'assistencia_social', esfera: 'federal', nome: 'Relatório de atividades do ano anterior', ordem: 10 },
    { area: 'assistencia_social', esfera: 'federal', nome: 'Demonstrações contábeis', ordem: 11 },
    { area: 'assistencia_social', esfera: 'federal', nome: 'Plano de aplicação de recursos', ordem: 12 },

    // ASSISTÊNCIA SOCIAL - ESTADUAL
    { area: 'assistencia_social', esfera: 'estadual', nome: 'Inscrição no Conselho Estadual de Assistência Social', ordem: 1 },
    { area: 'assistencia_social', esfera: 'estadual', nome: 'Estatuto Social', ordem: 2 },
    { area: 'assistencia_social', esfera: 'estadual', nome: 'CNPJ', ordem: 3 },
    { area: 'assistencia_social', esfera: 'estadual', nome: 'Ata de diretoria', ordem: 4 },
    { area: 'assistencia_social', esfera: 'estadual', nome: 'Certidões negativas', ordem: 5 },
    { area: 'assistencia_social', esfera: 'estadual', nome: 'Plano de Trabalho', ordem: 6 },
    { area: 'assistencia_social', esfera: 'estadual', nome: 'Comprovante de funcionamento', ordem: 7 },

    // ASSISTÊNCIA SOCIAL - MUNICIPAL
    { area: 'assistencia_social', esfera: 'municipal', nome: 'Inscrição no CMAS (Conselho Municipal de Assistência Social)', ordem: 1 },
    { area: 'assistencia_social', esfera: 'municipal', nome: 'Estatuto Social', ordem: 2 },
    { area: 'assistencia_social', esfera: 'municipal', nome: 'CNPJ', ordem: 3 },
    { area: 'assistencia_social', esfera: 'municipal', nome: 'Ata de diretoria', ordem: 4 },
    { area: 'assistencia_social', esfera: 'municipal', nome: 'Certidões negativas municipais', ordem: 5 },
    { area: 'assistencia_social', esfera: 'municipal', nome: 'Plano de Trabalho', ordem: 6 },

    // EDUCAÇÃO - FEDERAL
    { area: 'educacao', esfera: 'federal', nome: 'Cadastro no SIMEC atualizado', ordem: 1 },
    { area: 'educacao', esfera: 'federal', nome: 'Estatuto Social com finalidade educacional', ordem: 2 },
    { area: 'educacao', esfera: 'federal', nome: 'CNPJ atualizado', ordem: 3 },
    { area: 'educacao', esfera: 'federal', nome: 'Ata de eleição da diretoria', ordem: 4 },
    { area: 'educacao', esfera: 'federal', nome: 'Certidão Negativa de Débitos Federais', ordem: 5 },
    { area: 'educacao', esfera: 'federal', nome: 'CRF - FGTS', ordem: 6 },
    { area: 'educacao', esfera: 'federal', nome: 'CNDT', ordem: 7 },
    { area: 'educacao', esfera: 'federal', nome: 'Plano de Trabalho conforme FNDE', ordem: 8 },
    { area: 'educacao', esfera: 'federal', nome: 'Diagnóstico da situação educacional', ordem: 9 },
    { area: 'educacao', esfera: 'federal', nome: 'Projeto pedagógico', ordem: 10 },
    { area: 'educacao', esfera: 'federal', nome: 'Cronograma de execução', ordem: 11 },

    // EDUCAÇÃO - ESTADUAL
    { area: 'educacao', esfera: 'estadual', nome: 'Registro no Conselho Estadual de Educação', ordem: 1 },
    { area: 'educacao', esfera: 'estadual', nome: 'Estatuto Social', ordem: 2 },
    { area: 'educacao', esfera: 'estadual', nome: 'CNPJ', ordem: 3 },
    { area: 'educacao', esfera: 'estadual', nome: 'Certidões negativas', ordem: 4 },
    { area: 'educacao', esfera: 'estadual', nome: 'Projeto pedagógico', ordem: 5 },
    { area: 'educacao', esfera: 'estadual', nome: 'Plano de Trabalho', ordem: 6 },

    // EDUCAÇÃO - MUNICIPAL
    { area: 'educacao', esfera: 'municipal', nome: 'Registro no Conselho Municipal de Educação', ordem: 1 },
    { area: 'educacao', esfera: 'municipal', nome: 'Estatuto Social', ordem: 2 },
    { area: 'educacao', esfera: 'municipal', nome: 'CNPJ', ordem: 3 },
    { area: 'educacao', esfera: 'municipal', nome: 'Certidões negativas municipais', ordem: 4 },
    { area: 'educacao', esfera: 'municipal', nome: 'Proposta pedagógica', ordem: 5 },
  ];

  const stmt = db.prepare(
    'INSERT INTO checklist_documentos (area, esfera_governo, nome_documento, obrigatorio, ordem) VALUES (?, ?, ?, 1, ?)'
  );

  for (const d of docs) {
    stmt.run(d.area, d.esfera, d.nome, d.ordem);
  }
}
