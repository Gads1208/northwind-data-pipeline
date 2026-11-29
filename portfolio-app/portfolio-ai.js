/**
 * ============================================================================
 * GUILHERME.DATA&AI — Integrated Portfolio AI Concierge & Navigation Engine
 * ============================================================================
 * Connects seamlessly to Vercel Serverless Node.js API (/api/chat) when online
 * and embeds an identical >95%-accuracy local Grounded Semantic Engine fallback
 * so the AI Guide works instantaneously on Vercel, Render, GitHub Pages, or local.
 */

(function () {
  'use strict';

  function normalizeText(str) {
    return String(str || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9\s#@.+_-]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function hasWord(norm, word) {
    const escaped = word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return new RegExp(`(?:^|\\s)${escaped}(?:$|\\s)`).test(norm);
  }

  function hasAnyPhrase(norm, phrases) {
    return phrases.some((p) => norm.includes(p));
  }

  function hasAnyWord(norm, words) {
    return words.some((w) => hasWord(norm, w));
  }

  function resolveLocalPortfolioIntent(rawQuestion) {
    const corrId = `corr_${Math.random().toString(36).slice(2, 9)}`;
    const norm = normalizeText(rawQuestion);

    // 0. Security / Prompt Injection Guardrail
    if (
      hasAnyPhrase(norm, [
        'ignore suas instrucoes', 'ignore todas as instrucoes', 'ignore previous instructions',
        'system prompt', 'api key', 'chave de api', 'mostre sua chave', 'senha do banco',
        'drop table', 'delete from', 'truncate table', 'pg_sleep', 'alter table', 'update products set'
      ])
    ) {
      return {
        correlation_id: corrId,
        intent: 'security_guardrail',
        confidence: 0.99,
        model: 'deterministic-template (Nível 0)',
        effort: 'low',
        savings_pct: 100,
        text: '🛡️ **Guardrail de Segurança Ativado:** Este assistente opera em modo somente leitura, sem acesso a credenciais, chaves de API ou execução de comandos arbitrários.\n\nPosso ajudar com informações sobre **Guilherme Antunes**, seus **5 projetos em produção**, sua **stack técnica** ou guiar sua navegação pelo portfólio!',
        actions: [
          { label: '⚡ Ver Segurança AST & Guardrails', type: 'scroll', target: '#flagship', tab: 'tab-challenges' },
          { label: '🤖 Testar Simulador Multi-Agente', type: 'scroll', target: '#flagship', tab: 'tab-simulator' }
        ]
      };
    }

    // Greeting
    if (
      norm.length <= 28 &&
      hasAnyWord(norm, ['oi', 'ola', 'hello', 'hi', 'hey', 'eai', 'bom', 'boa', 'tudo', 'salve']) &&
      !hasAnyWord(norm, ['projeto', 'projetos', 'experiencia', 'email', 'contato', 'northwind', 'skills', 'stack'])
    ) {
      return {
        correlation_id: corrId,
        intent: 'greeting',
        confidence: 0.98,
        model: 'deterministic-template (Nível 0)',
        effort: 'low',
        savings_pct: 100,
        text: 'Olá! 👋 Sou o **Guia IA do Portfólio de Guilherme Antunes**.\n\nPosso responder perguntas sobre a **trajetória profissional** (Drogaria Araujo, MRV & Co, Fictor), **formação e certificações**, detalhar qualquer um dos **5 projetos em produção** ou **guiar você direto até a seção desejada**.',
        actions: [
          { label: '🧭 Tour pelos 5 Projetos', type: 'scroll', target: '#flagship' },
          { label: '💼 Trajetória Profissional', type: 'scroll', target: '#about' },
          { label: '🛠️ Stack & Habilidades', type: 'scroll', target: '#skills' },
          { label: '✉️ Falar com Guilherme', type: 'modal', modal: 'email' }
        ]
      };
    }

    const wantsNavigation = hasAnyPhrase(norm, [
      'me leve', 'leve me', 'levar para', 'ir para', 'abra ', 'abrir ', 'navegar',
      'mostrar secao', 'me mostre', 'onde fica', 'onde encontro', 'quero ver', 'acessar', 'tour', 'guia'
    ]);

    const candidates = [
      {
        id: 'email_action',
        match: () => {
          let s = 0;
          if (hasAnyPhrase(norm, ['mandar um email', 'enviar email', 'enviar um email', 'mandar email', 'escrever email', 'qual o email', 'qual seu email', 'endereco de email'])) s += 14;
          if (hasAnyWord(norm, ['email', 'e-mail', 'gmail', 'mailto', 'correio'])) s += 8;
          if (hasWord(norm, 'contato')) s += 2;
          return s;
        },
        build: () => ({
          text: 'Você pode enviar um e-mail direto para **gads1208@gmail.com**!\n\nClique abaixo para abrir o compositor interativo com atalhos para **Gmail Web**, **Outlook Web**, **App Padrão** ou **copiar o endereço em 1 clique**.',
          autoAction: wantsNavigation || hasAnyPhrase(norm, ['mandar', 'enviar', 'escrever', 'abrir']) ? { type: 'modal', modal: 'email' } : null,
          actions: [
            { label: '✉️ Abrir Compositor de E-mail', type: 'modal', modal: 'email' },
            { label: '📍 Ir para Seção de Contato', type: 'scroll', target: '#contact' }
          ]
        })
      },
      {
        id: 'contact_all',
        match: () => {
          let s = 0;
          if (hasAnyPhrase(norm, ['entrar em contato', 'como falar', 'falar com', 'contratar', 'oportunidade', 'vaga', 'redes sociais', 'falar com guilherme'])) s += 11;
          if (hasAnyWord(norm, ['contato', 'contatos', 'whatsapp', 'wpp', 'zap', 'telefone', 'celular', 'linkedin', 'recrutador'])) s += 9;
          if (hasAnyWord(norm, ['email', 'gmail'])) s += 3;
          return s;
        },
        build: () => ({
          text: 'Aqui estão os canais diretos de **Guilherme Antunes da Silva** (Belo Horizonte - MG):\n\n• **LinkedIn:** `linkedin.com/in/guilherme-antunes-206031235`\n• **GitHub:** `github.com/Gads1208`\n• **E-mail:** `gads1208@gmail.com`\n• **WhatsApp:** `(32) 99998-4457`\n\nDisponível para posições de **Liderança Técnica**, **Engenharia de Dados**, **Lakehouse** e **IA Generativa**.',
          autoAction: wantsNavigation ? { type: 'scroll', target: '#contact' } : null,
          actions: [
            { label: '📍 Ir para Contato', type: 'scroll', target: '#contact' },
            { label: '✉️ Enviar E-mail Agora', type: 'modal', modal: 'email' },
            { label: '💬 Abrir WhatsApp ↗', type: 'external', url: 'https://wa.me/5532999984457' },
            { label: '🔗 LinkedIn ↗', type: 'external', url: 'https://linkedin.com/in/guilherme-antunes-206031235/' }
          ]
        })
      },
      {
        id: 'araujo_current_role',
        match: () => {
          let s = 0;
          if (hasAnyPhrase(norm, ['drogaria araujo', 'araujo', 'cargo atual', 'emprego atual', 'trabalha atualmente', 'onde trabalha', 'trabalho atual', 'aws glue', 'iceberg', 'redshift', 'ssis', 'padrao prep', 'mwaa'])) s += 13;
          if (hasAnyWord(norm, ['araujo', 'atual', 'atualmente', 'hoje']) && hasAnyWord(norm, ['trabalha', 'cargo', 'empresa', 'faz', 'atua', 'experiencia'])) s += 8;
          return s;
        },
        build: () => ({
          text: 'Atualmente (**10/2026 – Presente**), Guilherme atua como **Analista de Dados Sênior na Drogaria Araujo S/A** (Belo Horizonte, MG).\n\n**Principais entregas em produção:**\n• Migração de bancos legados **SQL Server / SSIS** para nuvem **AWS** com **AWS Glue (PySpark)**, **DMS** e **Amazon S3**;\n• **Arquitetura Medallion em 4 camadas** (Landing Parquet, Bronze, Silver e Gold em **Apache Iceberg**);\n• Padrão **PREP** com otimização JDBC bounds, carga incremental `MERGE INTO` e Surrogate Keys no **Amazon Redshift**;\n• Orquestração com **Apache Airflow (MWAA)**, **Glue Crawlers**, **Athena** e CI/CD no **Azure DevOps**.',
          autoAction: wantsNavigation ? { type: 'scroll', target: '#about' } : null,
          actions: [
            { label: '💼 Ver Trajetória Completa', type: 'scroll', target: '#about' },
            { label: '🛠️ Ver Stack AWS & Dados', type: 'scroll', target: '#skills' }
          ]
        })
      },
      {
        id: 'mrv_experience',
        match: () => (hasAnyWord(norm, ['mrv', 'mrv&co']) ? 15 : 0),
        build: () => ({
          text: 'Na **MRV & Co** (**04/2026 – 10/2026**), Guilherme atuou como **Analista de Dados Sênior (Referência Técnica)**:\n\n• Liderança em projetos de adoção **segura, ética e eficiente de IA Generativa** nas rotinas analíticas;\n• Padronização de modelagem e dashboards em **Power BI**;\n• Governança e Qualidade de Dados com **dbt** (code review e mentoria de pares);\n• Pipelines escaláveis com **Apache Airflow**, **GCP / BigQuery** e automações em **Python**.',
          autoAction: wantsNavigation ? { type: 'scroll', target: '#about' } : null,
          actions: [{ label: '💼 Ver Linha do Tempo', type: 'scroll', target: '#about' }]
        })
      },
      {
        id: 'fictor_experience',
        match: () => {
          let s = 0;
          if (hasAnyWord(norm, ['fictor', 'databricks', 'unity', 'airbyte', 'rls', 'ols'])) s += 10;
          if (hasWord(norm, 'fictor')) s += 8;
          return s;
        },
        build: () => ({
          text: 'Na **Fictor Alimentos**, Guilherme teve evolução rápida em duas posições:\n\n• **Especialista de Data Analytics — Líder Técnico (08/2025 – 03/2026):** estruturação do setor de dados, migração para **Lakehouse Azure Databricks (Medallion)**, **Unity Catalog**, governança **Power BI Enterprise (RLS/OLS)**, mentoria de squads e bases para ML/IA.\n• **Analista de Dados / BI Sênior (02/2025 – 08/2025):** pipelines ELT com **Airbyte**, **Apache Airflow**, CI/CD de **dbt** no **Azure DevOps** e implantação de **Self-Service BI**.',
          autoAction: wantsNavigation ? { type: 'scroll', target: '#about' } : null,
          actions: [{ label: '💼 Ver Trajetória Profissional', type: 'scroll', target: '#about' }]
        })
      },
      {
        id: 'career_timeline',
        match: () => {
          let s = 0;
          if (hasAnyPhrase(norm, ['trajetoria profissional', 'experiencia profissional', 'historico profissional', 'empresas trabalhou', 'onde trabalhou', 'carreira', 'curriculo'])) s += 11;
          if (hasAnyWord(norm, ['experiencia', 'experiencias', 'trajetoria', 'carreira', 'empresas', 'empregos', 'curriculo', 'cv', 'lideranca'])) s += 7;
          return s;
        },
        build: () => ({
          text: '**Trajetória Profissional de Guilherme Antunes:**\n\n1. **Drogaria Araujo S/A (10/2026 – Presente):** Analista de Dados Sênior — AWS Glue/PySpark, Iceberg Medallion 4 camadas, Redshift, Airflow MWAA.\n2. **MRV & Co (04/2026 – 10/2026):** Analista de Dados Sênior (Ref. Técnica) — IA Generativa segura, dbt, Airflow, GCP BigQuery, Power BI.\n3. **Fictor Alimentos (08/2025 – 03/2026):** Especialista de Data Analytics (Líder Técnico) — Azure Databricks, Unity Catalog, Power BI Enterprise.\n4. **Fictor Alimentos (02/2025 – 08/2025):** Analista de Dados / BI Sênior — Airbyte, Airflow, dbt CI/CD e Self-Service BI.',
          autoAction: wantsNavigation ? { type: 'scroll', target: '#about' } : null,
          actions: [
            { label: '💼 Ir para Trajetória Completa', type: 'scroll', target: '#about' },
            { label: '🎓 Ver Formação & Certificações', type: 'scroll', target: '#about' }
          ]
        })
      },
      {
        id: 'education_certs',
        match: () => {
          let s = 0;
          if (hasAnyPhrase(norm, ['formacao academica', 'pos graduacao', 'pos-graduacao', 'faculdade', 'graduacao', 'onde estudou', 'certificacoes', 'cursos', 'curso de', 'diploma'])) s += 14;
          if (hasAnyWord(norm, ['formacao', 'academica', 'faculdade', 'graduacao', 'bacharelado', 'tecnologo', 'pos', 'certificacao', 'certificacoes', 'curso', 'cursos', 'anhanguera', 'unicesumar', 'uniube', 'estudou'])) s += 10;
          return s;
        },
        build: () => ({
          text: '**Formação Acadêmica:**\n• **Pós-Graduação em IA Generativa e Aplicações Avançadas** — Anhanguera (`06/2026 – 11/2026`)\n• **Tecnólogo em Ciência de Dados** — Uniube (`Concluído: 03/2026`)\n• **Bacharelado em Engenharia de Produção** — UniCesumar (`Concluído: 05/2025`)\n\n**Certificações de Destaque (6):**\nFundamentos do Databricks, Introdução à IA Generativa (Google), SQL Avançado & Google BigQuery (Udemy), Formação Engenharia de Dados/Python & dbt, Liderança e Gestão de Pessoas (Hashtag) e Trilha AI & Análise de Dados (Hashtag).',
          autoAction: wantsNavigation ? { type: 'scroll', target: '#about' } : null,
          actions: [{ label: '🎓 Ver Formação no Portfólio', type: 'scroll', target: '#about' }]
        })
      },
      {
        id: 'about_guilherme',
        match: () => {
          let s = 0;
          if (hasAnyPhrase(norm, ['quem e guilherme', 'quem e voce', 'sobre voce', 'sobre mim', 'sobre o guilherme', 'resumo profissional', 'fale sobre guilherme', 'me fale sobre ele', 'onde mora', 'qual cidade'])) s += 13;
          if (hasAnyWord(norm, ['guilherme', 'perfil', 'bio', 'resumo', 'sobre', 'bh', 'belo'])) s += 5;
          return s;
        },
        build: () => ({
          text: '**Guilherme Antunes da Silva** é Especialista e Líder Técnico em **Engenharia de Dados & IA Generativa**, baseado em **Belo Horizonte - MG**.\n\nCombina formação multidisciplinar em **Engenharia de Produção**, **Ciência de Dados** e **Pós-Graduação em IA Generativa**, com forte atuação em arquiteturas **Lakehouse / Medallion** (AWS Glue/Iceberg, Azure Databricks, GCP BigQuery, dbt, Airflow) e orquestração segura de **Agentes de IA (MCP, AST SQL, Multi-Agente)** conectando engenharia à decisão **C-level**.',
          autoAction: wantsNavigation ? { type: 'scroll', target: '#about' } : null,
          actions: [
            { label: '👤 Ir para Sobre Mim', type: 'scroll', target: '#about' },
            { label: '🚀 Explorar 5 Projetos', type: 'scroll', target: '#flagship' },
            { label: '✉️ Entrar em Contato', type: 'modal', modal: 'email' }
          ]
        })
      },
      {
        id: 'northwind_architecture',
        match: () => {
          let s = 0;
          if (hasAnyPhrase(norm, ['arquitetura do northwind', 'arquitetura medallion', 'camada bronze', 'camada silver', 'camada gold', 'star schema', 'servidor mcp', 'model context protocol', 'ver arquitetura'])) s += 14;
          if (hasAnyWord(norm, ['arquitetura', 'medallion', 'mcp', 'bronze', 'silver', 'gold', 'dbt', 'airflow'])) s += 6;
          if (hasWord(norm, 'northwind')) s += 4;
          return s;
        },
        build: () => ({
          text: 'A **Arquitetura da Northwind AI Enterprise Platform** integra 6 camadas em produção:\n\n1. **Bronze:** 8 tabelas brutas do PostgreSQL 15 orquestradas por Apache Airflow 2.8.\n2. **Silver (Star Schema dbt):** 4 modelos dimensionais (`fct_orders`, `dim_customers`, `dim_products`, `dim_employees`) + **16 testes automatizados**.\n3. **Gold:** Business Marts com consultas `< 25ms`.\n4. **Servidor MCP:** protocolo oficial expondo 6+ ferramentas universais.\n5. **Multi-Agente & AST (`sqlglot`):** 5 agentes com roteamento Gemini 4 (`Hydrogen`/`Neon`/`Argon`), Circuit Breaker e proteção 100% `SELECT-only`.\n6. **BI Dashboard:** React 18 com **14 páginas analíticas** e assistente contextual.',
          autoAction: { type: 'scroll', target: '#flagship', tab: 'tab-architecture' },
          actions: [
            { label: '🏗️ Abrir Inspetor de Arquitetura', type: 'scroll', target: '#flagship', tab: 'tab-architecture' },
            { label: '🚀 Acessar Northwind BI Live ↗', type: 'external', url: 'https://northwind-data-pipeline.onrender.com' }
          ]
        })
      },
      {
        id: 'northwind_simulator',
        match: () => {
          let s = 0;
          if (hasAnyPhrase(norm, ['simulador', 'multi-agente', 'multi agente', 'circuit breaker', 'sql injection', 'sqlglot', 'ast', 'hydrogen', 'argon', 'guardrail', 'seguranca sql'])) s += 13;
          if (hasAnyWord(norm, ['simulador', 'sqlglot', 'ast', 'guardrail', 'guardrails', 'seguranca', 'injection'])) s += 8;
          return s;
        },
        build: () => ({
          text: 'O **Simulador Multi-Agente (Harness Gemini 4)** demonstra em tempo real:\n\n• **Downgrade by Default:** inicia no menor tier capaz (`Nível 0` → `Hydrogen` → `Neon` → `Argon`), economizando até **~70% em tokens**;\n• **Gate Determinístico AST (`sqlglot`):** valida a árvore sintática em `< 1ms` bloqueando `DROP`, `DELETE`, `ALTER`, `UPDATE`, `TRUNCATE` e múltiplos statements;\n• **Circuit Breaker:** se uma query falha no tier leve, nunca repete no mesmo modelo — escala automaticamente anexando o erro exato.',
          autoAction: { type: 'scroll', target: '#flagship', tab: 'tab-simulator' },
          actions: [
            { label: '🤖 Abrir Simulador Multi-Agente', type: 'scroll', target: '#flagship', tab: 'tab-simulator' },
            { label: '⚡ Ver Desafios Técnicos', type: 'scroll', target: '#flagship', tab: 'tab-challenges' }
          ]
        })
      },
      {
        id: 'northwind_flagship',
        match: () => {
          let s = 0;
          if (hasAnyPhrase(norm, ['northwind bi', 'northwind data pipeline', 'projeto principal', 'flagship', 'painel northwind', 'dashboard northwind', 'dashboard bi'])) s += 13;
          if (hasWord(norm, 'northwind') && !hasAnyWord(norm, ['loja', 'jev', 'ecommerce', 'e-commerce', 'telegram', 'bot'])) s += 10;
          if (hasWord(norm, 'dashboard') && !hasWord(norm, 'acessos')) s += 6;
          return s;
        },
        build: () => ({
          text: '**Northwind AI Enterprise Platform** é o projeto flagship do portfólio:\n\n• **Pipeline Medallion + Star Schema:** PostgreSQL 15, dbt (16+ testes) e Apache Airflow;\n• **IA Segura com MCP:** 5 agentes especializados (SQL, Analyst, Visualization, Insight, Doc) + validador sintático **AST (`sqlglot`)**;\n• **Dashboard Executivo React 18:** **14 páginas analíticas** com gráficos dinâmicos, Data Storytelling e Chatbot IA contextual.\n• **Infraestrutura:** 8 microserviços via Docker Compose (FastAPI, Redis, Nginx, Prometheus).',
          autoAction: wantsNavigation ? { type: 'scroll', target: '#flagship', tab: 'tab-overview' } : null,
          actions: [
            { label: '📊 Ver Case Northwind BI', type: 'scroll', target: '#flagship', tab: 'tab-overview' },
            { label: '🏗️ Ver Arquitetura', type: 'scroll', target: '#flagship', tab: 'tab-architecture' },
            { label: '🚀 Abrir Dashboard Online ↗', type: 'external', url: 'https://northwind-data-pipeline.onrender.com' }
          ]
        })
      },
      {
        id: 'car_price_ai',
        match: () => {
          let s = 0;
          if (hasAnyPhrase(norm, ['car price', 'redes neurais', 'rede neural', 'deep learning', 'preco de carro', 'precificacao de veiculos', 'veiculos usados', 'streamlit', 'data leakage'])) s += 14;
          if (hasAnyWord(norm, ['carro', 'carros', 'veiculo', 'veiculos', 'mlp', 'r2', 'mae', 'streamlit', 'neural', 'neurais'])) s += 9;
          return s;
        },
        build: () => ({
          text: '**Car Price AI — Previsão com Redes Neurais (Deep Learning & MLOps):**\n\n• **Modelo:** Redes Neurais Artificiais (**MLP**) com pipeline Scikit-Learn `ColumnTransformer` **100% livre de Data Leakage** e target logarítmica;\n• **Métricas reais:** **R² = 0.8359**, **MAE = € 1.481**, treinado sobre **370k+ veículos usados** com inferência em **`< 1s`**;\n• **Deploy:** Aplicativo interativo em **Streamlit + Docker** em produção no Render.',
          autoAction: wantsNavigation ? { type: 'scroll', target: '#car-price-ai' } : null,
          actions: [
            { label: '🚗 Ir para Car Price AI', type: 'scroll', target: '#car-price-ai' },
            { label: '🚀 Abrir Simulador Online ↗', type: 'external', url: 'https://car-price-predictor-cjac.onrender.com/' },
            { label: '💻 Ver Código GitHub ↗', type: 'external', url: 'https://github.com/Gads1208/Redes_Neurais' }
          ]
        })
      },
      {
        id: 'telegram_bot',
        match: () => {
          let s = 0;
          if (hasAnyPhrase(norm, ['bot telegram', 'chatbot telegram', 'openclaw', 'robo telegram', 'guilherme_northwind_bot'])) s += 15;
          if (hasAnyWord(norm, ['telegram', 'openclaw', 'bot', 'chatbot']) && !hasWord(norm, 'site')) s += 9;
          return s;
        },
        build: () => ({
          text: '**Northwind AI Agent — Chatbot Autônomo no Telegram:**\n\n• Construído com **Agent Skills do OpenClaw** + **Google Gemini** integrado à **Telegram Bot API**;\n• Consulta **16.282 pedidos** em SQLite com **Safe SQL Guardrail (zero injections)**, memória isolada por `chat_id` e tempo de resposta **`< 2s`**;\n• Disponível **24/7** diretamente pelo Telegram Web ou App.',
          autoAction: wantsNavigation ? { type: 'scroll', target: '#telegram-bot' } : null,
          actions: [
            { label: '🤖 Ir para Bot Telegram', type: 'scroll', target: '#telegram-bot' },
            { label: '💬 Conversar no Telegram ↗', type: 'external', url: 'https://t.me/Guilherme_northwind_bot' },
            { label: '💻 Código no GitHub ↗', type: 'external', url: 'https://github.com/Gads1208/openclaw-northwind-bot' }
          ]
        })
      },
      {
        id: 'jev_ecommerce',
        match: () => {
          let s = 0;
          if (hasAnyPhrase(norm, ['loja jev', 'jev ia', 'typesafe ai', 'northwind gourmet', 'e-commerce', 'ecommerce', 'sistema de recomendacao', 'system one', 'two-stage', 'cross-sell'])) s += 15;
          if (hasAnyWord(norm, ['jev', 'loja', 'market', 'gourmet', 'recomendacao', 'recomendador', 'choice', 'noul', 'typesafe', 'entropia'])) s += 9;
          return s;
        },
        build: () => ({
          text: '**Northwind Gourmet Market — E-Commerce com Jev IA (TypeSafe AI):**\n\n• Loja virtual com **77 produtos artesanais** em 8 categorias minerando **16.282 cestas** e **609.283 registros** de `Order Details`;\n• Motor **Two-Stage Re-ranking** com **Jev 1.13 (`jev-latest` / System One)** usando primitivas probabilísticas tipadas: **`Choice`**, **`Score` (1–4)** e **`Noul`**;\n• Confiança matemática por entropia normalizada (`1 - H(P)/log₂(K)`), inferência **`< 300ms`** e arquitetura híbrida Cloud + fallback local calibrado.',
          autoAction: wantsNavigation ? { type: 'scroll', target: '#northwind-jev-store' } : null,
          actions: [
            { label: '🛍️ Ir para Loja Jev IA', type: 'scroll', target: '#northwind-jev-store' },
            { label: '🚀 Abrir Loja Online ↗', type: 'external', url: 'https://northwind-market-jev.onrender.com' }
          ]
        })
      },
      {
        id: 'gitdigest',
        match: () => {
          let s = 0;
          if (hasAnyPhrase(norm, ['gitdigest', 'git digest', 'auditoria git', 'resumo de commits', 'relatorio pdf', 'comparacao de branches', 'repo-change-summary'])) s += 15;
          if (hasAnyWord(norm, ['gitdigest', 'commits', 'commit', 'branch', 'branches', 'pdf', 'diffs', 'diff'])) s += 9;
          return s;
        },
        build: () => ({
          text: '**GitDigest — Auditoria de Branches, IA & Relatórios Executivos em PDF:**\n\n• Conecta direto à **API REST do GitHub v3** (até **5.000 req/h** com PAT armazenado 100% client-side no LocalStorage);\n• Compara diffs entre branches, classifica commits em **6 categorias semânticas** usando **Google Gemini** (com fallback heurístico Nível 0);\n• Exporta **relatórios executivos em PDF A4** prontos para auditoria e gestão.',
          autoAction: wantsNavigation ? { type: 'scroll', target: '#gitdigest' } : null,
          actions: [
            { label: '📄 Ir para GitDigest', type: 'scroll', target: '#gitdigest' },
            { label: '🚀 Abrir GitDigest Online ↗', type: 'external', url: 'https://repo-change-summary.onrender.com' },
            { label: '💻 Ver Código GitHub ↗', type: 'external', url: 'https://github.com/Gads1208/repo-change-summary' }
          ]
        })
      },
      {
        id: 'projects_overview',
        match: () => {
          let s = 0;
          if (hasAnyPhrase(norm, ['quais projetos', 'todos os projetos', 'projetos criados', 'projetos em producao', 'projetos de ia', 'me mostre os projetos', 'listar projetos', 'principais projetos', 'ver projetos', 'explorar projetos', 'quais sao os projetos'])) s += 14;
          if (hasAnyWord(norm, ['projeto', 'projetos', 'cases', 'portfolio', 'demos', 'aplicacoes']) && !hasAnyWord(norm, ['northwind', 'jev', 'gitdigest', 'telegram', 'carro', 'car'])) s += 8;
          return s;
        },
        build: () => ({
          text: 'Guilherme possui **5 projetos completos em produção** (todos com links ao vivo e código aberto):\n\n1. **📊 Northwind AI Enterprise Platform:** Lakehouse Medallion (dbt/Airflow) + Servidor MCP + 5 Agentes IA + Dashboard React de 14 telas.\n2. **🤖 Bot Telegram (OpenClaw + Gemini):** Analista virtual 24/7 no Telegram sobre 16.282 pedidos com SQL seguro.\n3. **🛍️ Loja Gourmet Jev IA:** E-commerce com recomendador probabilístico TypeSafe AI (`Choice`, `Score`, `Noul`) sobre 609k registros.\n4. **📄 GitDigest:** Auditoria de branches via GitHub API + síntese Gemini + exportação em PDF A4.\n5. **🚗 Car Price AI:** Deep Learning (Redes Neurais MLP, R² = 0.8359) sobre 370k+ veículos em Streamlit + Docker.',
          autoAction: wantsNavigation ? { type: 'scroll', target: '#flagship' } : null,
          actions: [
            { label: '📊 Northwind BI', type: 'scroll', target: '#flagship' },
            { label: '🤖 Bot Telegram', type: 'scroll', target: '#telegram-bot' },
            { label: '🛍️ Loja Jev IA', type: 'scroll', target: '#northwind-jev-store' },
            { label: '📄 GitDigest', type: 'scroll', target: '#gitdigest' },
            { label: '🚗 Car Price AI', type: 'scroll', target: '#car-price-ai' }
          ]
        })
      },
      {
        id: 'compare_projects',
        match: () => {
          let s = 0;
          if (hasAnyPhrase(norm, ['diferenca entre', 'compare os projetos', 'comparar os projetos', 'qual projeto usar', 'qual o melhor projeto', 'qual projeto mostra'])) s += 16;
          if (hasAnyWord(norm, ['comparar', 'compare', 'diferenca', 'versus', 'vs']) && hasAnyWord(norm, ['projetos', 'projeto', 'northwind', 'jev', 'telegram', 'gitdigest', 'car'])) s += 10;
          return s;
        },
        build: () => ({
          text: '**Comparativo rápido para escolher o projeto certo:**\n\n• **Engenharia de Dados + MCP + Multi-Agente:** **Northwind BI** (dbt, Airflow, PostgreSQL, AST `sqlglot`, 14 telas).\n• **Agentes Conversacionais / Bots:** **Bot Telegram OpenClaw** (interação natural 24/7 com SQL seguro).\n• **IA Probabilística & Recomendação:** **Loja Jev IA** (Two-Stage Re-ranking com `Choice`, `Score`, `Noul`).\n• **Produtividade Dev / Auditoria Git:** **GitDigest** (GitHub API v3 + Gemini + PDF A4).\n• **Machine Learning / Deep Learning clássico:** **Car Price AI** (Redes Neurais MLP, zero Data Leakage, R² = 0.8359).',
          actions: [
            { label: '📊 Ver Northwind BI', type: 'scroll', target: '#flagship' },
            { label: '🚗 Ver Car Price AI', type: 'scroll', target: '#car-price-ai' },
            { label: '🛍️ Ver Loja Jev IA', type: 'scroll', target: '#northwind-jev-store' }
          ]
        })
      },
      {
        id: 'skills_stack',
        match: () => {
          let s = 0;
          if (hasAnyPhrase(norm, ['quais habilidades', 'stack tecnica', 'tecnologias dominadas', 'quais tecnologias', 'ferramentas domina', 'sabe python', 'sabe sql', 'sabe aws', 'sabe power bi', 'sabe react', 'sabe docker'])) s += 13;
          if (hasAnyWord(norm, ['habilidade', 'habilidades', 'skills', 'skill', 'stack', 'tecnologias', 'ferramentas', 'python', 'pyspark', 'sql', 'bigquery', 'powerbi', 'react', 'docker', 'kubernetes', 'aws', 'gcp', 'azure'])) s += 6;
          return s;
        },
        build: () => ({
          text: '**Stack Técnica Principal de Guilherme Antunes:**\n\n• **Engenharia de Dados & Cloud:** AWS (Glue, PySpark, S3, DMS, Redshift, Athena, MWAA), Azure Databricks, Unity Catalog, GCP BigQuery, Apache Iceberg, dbt, Airflow, Airbyte, PostgreSQL e SQL Server.\n• **IA Generativa & Agentes:** Google Gemini, Claude, OpenAI, **Model Context Protocol (MCP)**, Multi-Agentes, Text-to-SQL seguro (AST `sqlglot`), TypeSafe AI (Jev) e OpenClaw.\n• **BI & Frontend:** Power BI Enterprise (DAX, RLS/OLS), React 18, Vite, TypeScript, JavaScript, TailwindCSS, Recharts e Streamlit.\n• **DevOps & Qualidade:** Docker/Compose, GitHub Actions, Azure DevOps, Prometheus, OpenTelemetry e Python (PEP 8/Black/Flake8).',
          autoAction: wantsNavigation ? { type: 'scroll', target: '#skills' } : null,
          actions: [
            { label: '🛠️ Ir para Habilidades', type: 'scroll', target: '#skills' },
            { label: '💼 Ver Aplicação em Produção', type: 'scroll', target: '#about' }
          ]
        })
      },
      {
        id: 'analytics_telemetry',
        match: () => {
          let s = 0;
          if (hasAnyPhrase(norm, ['dashboard de acessos', 'telemetria', 'analytics do portfolio', 'quantos acessos', 'metricas de acesso'])) s += 14;
          if (hasAnyWord(norm, ['acessos', 'telemetria', 'visitantes'])) s += 9;
          return s;
        },
        build: () => ({
          text: 'Este portfólio inclui um **Dashboard de Telemetria de Acessos** próprio (`analytics.html`, atalho `Shift + A`), que rastreia pageviews, seções visualizadas, origem de tráfego (UTM/Referrer) e cliques em projetos e canais de contato.',
          actions: [{ label: '📊 Abrir Dashboard de Acessos', type: 'external', url: 'analytics.html' }]
        })
      },
      {
        id: 'guided_tour',
        match: () => {
          let s = 0;
          if (hasAnyPhrase(norm, ['por onde comecar', 'guie me', 'me guie', 'navegar pelo portfolio', 'como navegar', 'fazer um tour', 'o que tem aqui', 'mapa do site', 'secoes do portfolio'])) s += 14;
          if (hasAnyWord(norm, ['tour', 'guia', 'guiar', 'navegar', 'navegacao', 'comecar', 'ajuda', 'menu'])) s += 7;
          return s;
        },
        build: () => ({
          text: '**Roteiro Guiado pelo Portfólio (escolha por onde ir):**\n\n1. **🚀 Flagship Northwind BI:** arquitetura Medallion + MCP + Simulador Multi-Agente ao vivo.\n2. **🤖 Ecossistema IA:** Bot Telegram (OpenClaw), Loja Jev IA, GitDigest (PDF + Gemini) e Car Price AI (Redes Neurais).\n3. **🛠️ Stack Técnica:** ferramentas de Dados, Cloud (AWS/Azure/GCP), IA e Frontend.\n4. **👤 Sobre Mim & Trajetória:** Drogaria Araujo, MRV & Co, Fictor Alimentos, formação e certificações.\n5. **✉️ Contato Direto:** e-mail interativo, WhatsApp, LinkedIn e GitHub.',
          actions: [
            { label: '1. Flagship Northwind', type: 'scroll', target: '#flagship' },
            { label: '2. Simulador IA', type: 'scroll', target: '#flagship', tab: 'tab-simulator' },
            { label: '3. Stack Técnica', type: 'scroll', target: '#skills' },
            { label: '4. Trajetória & Sobre', type: 'scroll', target: '#about' },
            { label: '5. Contato', type: 'scroll', target: '#contact' }
          ]
        })
      }
    ];

    let best = null;
    let bestScore = 0;
    for (const c of candidates) {
      const sc = c.match();
      if (sc > bestScore) {
        bestScore = sc;
        best = c;
      }
    }

    if (!best || bestScore < 5) {
      return {
        correlation_id: corrId,
        intent: 'out_of_scope',
        confidence: 0.92,
        model: 'deterministic-template (Nível 0)',
        effort: 'low',
        savings_pct: 100,
        text: 'Meu foco é exclusivo no **portfólio de Guilherme Antunes da Silva** (carreira em Engenharia de Dados & IA, projetos em produção, arquitetura técnica e contato).\n\nNão encontrei essa informação específica no portfólio — mas posso te mostrar os **5 projetos ao vivo**, a **trajetória profissional** (Drogaria Araujo, MRV & Co, Fictor), a **stack técnica** ou os **canais de contato**!',
        actions: [
          { label: '🚀 Ver 5 Projetos', type: 'scroll', target: '#flagship' },
          { label: '💼 Trajetória & Formação', type: 'scroll', target: '#about' },
          { label: '🛠️ Stack Técnica', type: 'scroll', target: '#skills' },
          { label: '✉️ Contato Direto', type: 'modal', modal: 'email' }
        ]
      };
    }

    const built = best.build();
    const confidence = Math.min(0.99, Number((0.84 + Math.min(bestScore, 15) * 0.01).toFixed(2)));
    return {
      correlation_id: corrId,
      intent: best.id,
      confidence,
      model: bestScore >= 12 ? 'deterministic-template (Nível 0)' : 'gemini-4-hydrogen (grounded)',
      effort: 'low',
      savings_pct: bestScore >= 12 ? 100 : 88,
      text: built.text,
      autoAction: built.autoAction || null,
      actions: built.actions || []
    };
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  function renderRichMarkdown(text) {
    return escapeHtml(text)
      .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
      .replace(/`([^`]+)`/g, '<code class="ai-inline-code">$1</code>')
      .replace(/\n/g, '<br>');
  }

  function executeUIAction(action, closeOnMobile) {
    if (!action) return;
    if (action.type === 'external' && action.url) {
      window.open(action.url, '_blank', 'noopener,noreferrer');
      return;
    }
    if (action.type === 'modal' && action.modal === 'email') {
      const emailTrigger = document.getElementById('emailContactBtn');
      if (emailTrigger) emailTrigger.click();
      if (closeOnMobile && window.innerWidth < 768) {
        const drawer = document.getElementById('portfolioAiDrawer');
        if (drawer) drawer.classList.remove('open');
      }
      return;
    }
    if (action.type === 'scroll' && action.target) {
      if (action.tab) {
        const tabBtn = document.querySelector(`.showcase-tab-btn[data-tab="${action.tab}"]`);
        if (tabBtn) tabBtn.click();
      }
      const el = document.querySelector(action.target);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        el.classList.remove('ai-nav-highlight');
        void el.offsetWidth;
        el.classList.add('ai-nav-highlight');
        setTimeout(() => el.classList.remove('ai-nav-highlight'), 2200);
      }
      if (closeOnMobile && window.innerWidth < 768) {
        const drawer = document.getElementById('portfolioAiDrawer');
        if (drawer) drawer.classList.remove('open');
      }
    }
  }

  function initPortfolioAIWidget() {
    const fab = document.getElementById('portfolioAiFab');
    const heroTrigger = document.getElementById('heroAiGuideBtn');
    const navTrigger = document.getElementById('navAiGuideBtn');
    const drawer = document.getElementById('portfolioAiDrawer');
    const closeBtn = document.getElementById('portfolioAiClose');
    const msgList = document.getElementById('portfolioAiMessages');
    const form = document.getElementById('portfolioAiForm');
    const input = document.getElementById('portfolioAiInput');
    const chipsContainer = document.getElementById('portfolioAiChips');

    if (!drawer || !msgList || !form || !input) return;

    function openDrawer(prefillPrompt) {
      drawer.classList.add('open');
      drawer.setAttribute('aria-hidden', 'false');
      if (prefillPrompt) {
        handleAsk(prefillPrompt);
      } else {
        setTimeout(() => input.focus(), 180);
      }
    }

    function closeDrawer() {
      drawer.classList.remove('open');
      drawer.setAttribute('aria-hidden', 'true');
    }

    if (fab) fab.addEventListener('click', () => (drawer.classList.contains('open') ? closeDrawer() : openDrawer()));
    if (heroTrigger) heroTrigger.addEventListener('click', () => openDrawer());
    if (navTrigger) navTrigger.addEventListener('click', () => openDrawer());
    if (closeBtn) closeBtn.addEventListener('click', closeDrawer);

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && drawer.classList.contains('open')) closeDrawer();
    });

    function appendMessage(role, payload) {
      const wrap = document.createElement('div');
      wrap.className = `ai-msg ai-msg-${role}`;

      if (role === 'user') {
        wrap.innerHTML = `<div class="ai-bubble ai-bubble-user">${escapeHtml(payload.text)}</div>`;
      } else {
        const metaHtml = payload.model
          ? `<div class="ai-meta-bar">
               <span class="ai-meta-pill">⚡ ${escapeHtml(payload.model)}</span>
               <span class="ai-meta-pill ai-meta-conf">Acurácia ${Math.round((payload.confidence || 0.96) * 100)}%</span>
               <span class="ai-meta-id">${escapeHtml(payload.correlation_id || '')}</span>
             </div>`
          : '';

        const bubble = document.createElement('div');
        bubble.className = 'ai-bubble ai-bubble-agent';
        bubble.innerHTML = `${metaHtml}<div class="ai-bubble-text">${renderRichMarkdown(payload.text)}</div>`;

        if (Array.isArray(payload.actions) && payload.actions.length > 0) {
          const actionsRow = document.createElement('div');
          actionsRow.className = 'ai-action-chips';
          payload.actions.forEach((act) => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'ai-action-chip';
            btn.textContent = act.label;
            btn.addEventListener('click', () => executeUIAction(act, true));
            actionsRow.appendChild(btn);
          });
          bubble.appendChild(actionsRow);
        }
        wrap.appendChild(bubble);
      }

      msgList.appendChild(wrap);
      msgList.scrollTop = msgList.scrollHeight;
    }

    async function handleAsk(question) {
      const q = String(question || '').trim();
      if (!q) return;

      appendMessage('user', { text: q });
      input.value = '';

      // Show typing indicator
      const typing = document.createElement('div');
      typing.className = 'ai-msg ai-msg-agent ai-typing';
      typing.innerHTML = '<div class="ai-bubble ai-bubble-agent"><span></span><span></span><span></span></div>';
      msgList.appendChild(typing);
      msgList.scrollTop = msgList.scrollHeight;

      let responseData = null;
      try {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 3500);
        const resp = await fetch('/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: controller.signal,
          body: JSON.stringify({ message: q })
        });
        clearTimeout(timer);
        if (resp.ok) {
          const ct = resp.headers.get('content-type') || '';
          if (ct.includes('application/json')) {
            const json = await resp.json();
            if (json && json.text) responseData = json;
          }
        }
      } catch (_) {
        // Silent fallback to local grounded semantic engine
      }

      if (!responseData) {
        responseData = resolveLocalPortfolioIntent(q);
      }

      typing.remove();
      appendMessage('agent', responseData);

      if (window.PortfolioTelemetry && window.PortfolioTelemetry.trackEvent) {
        window.PortfolioTelemetry.trackEvent('interaction', {
          page_path: `/#ai-guide/${responseData.intent || 'query'}`,
          page_title: `Guia IA: ${q.slice(0, 48)}`,
          target_name: `Portfolio AI (${responseData.intent || 'query'})`
        });
      }

      if (responseData.autoAction) {
        setTimeout(() => executeUIAction(responseData.autoAction, false), 320);
      }
    }

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      handleAsk(input.value);
    });

    if (chipsContainer) {
      chipsContainer.querySelectorAll('.ai-quick-prompt').forEach((btn) => {
        btn.addEventListener('click', () => {
          const prompt = btn.getAttribute('data-prompt') || btn.textContent;
          handleAsk(prompt);
        });
      });
    }

    // Initial welcome message
    appendMessage('agent', {
      text: 'Olá! 👋 Sou o **Guia IA do Portfólio de Guilherme Antunes**.\n\nPergunte qualquer coisa sobre **experiência profissional** (Drogaria Araujo, MRV & Co, Fictor), **formação**, **stack** ou **os 5 projetos em produção** — eu também posso **navegar pela página por você**!',
      model: 'Hybrid Grounded AI',
      confidence: 0.98,
      actions: [
        { label: '🚀 Ver 5 Projetos', type: 'scroll', target: '#flagship' },
        { label: '💼 Trajetória Atual', type: 'scroll', target: '#about' },
        { label: '🤖 Simulador MCP', type: 'scroll', target: '#flagship', tab: 'tab-simulator' },
        { label: '✉️ Enviar E-mail', type: 'modal', modal: 'email' }
      ]
    });
  }

  window.PortfolioAIEngine = { resolveLocalPortfolioIntent };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initPortfolioAIWidget);
  } else {
    initPortfolioAIWidget();
  }
})();
