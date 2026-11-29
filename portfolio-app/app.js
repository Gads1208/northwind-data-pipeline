/**
 * Data Engineering & AI Portfolio
 * Interactive Application Logic
 */

document.addEventListener('DOMContentLoaded', () => {
  initStarfield();
  initNavigation();
  initShowcaseTabs();
  initArchitectureInspector();
  initSimulator();
  initEmailModal();
});

/* ==========================================================================
   0. KAIRON Futuristic Neural Constellation Engine (Gold/Ember Nodes & Web)
   ========================================================================== */
function initStarfield() {
  const canvas = document.getElementById('starfieldCanvas');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  let width = (canvas.width = window.innerWidth);
  let height = (canvas.height = window.innerHeight);

  window.addEventListener('resize', () => {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
    generateStars();
  });

  // Warm obsidian/gold/ember constellation nodes
  let stars = [];
  const getStarCount = () => Math.floor(Math.min(Math.max(width * 0.12, 85), 180));

  function generateStars() {
    stars = [];
    const count = getStarCount();
    for (let i = 0; i < count; i++) {
      const layer = Math.random();
      let radius, parallaxSpeed, baseAlpha, color, connect;

      if (layer < 0.56) {
        // Distant micro-nodes
        radius = Math.random() * 0.8 + 0.45;
        parallaxSpeed = 0.06 + Math.random() * 0.04;
        baseAlpha = Math.random() * 0.3 + 0.14;
        color = Math.random() > 0.35 ? '247, 245, 238' : '251, 181, 64';
        connect = false;
      } else if (layer < 0.88) {
        // Mid neural mesh nodes
        radius = Math.random() * 1.1 + 0.85;
        parallaxSpeed = 0.14 + Math.random() * 0.06;
        baseAlpha = Math.random() * 0.35 + 0.35;
        color = Math.random() > 0.45 ? '251, 181, 64' : '240, 101, 59';
        connect = true;
      } else {
        // Bright solar amber focal nodes
        radius = Math.random() * 1.45 + 1.25;
        parallaxSpeed = 0.24 + Math.random() * 0.1;
        baseAlpha = Math.random() * 0.25 + 0.55;
        color = Math.random() > 0.35 ? '251, 181, 64' : '247, 245, 238';
        connect = true;
      }

      stars.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.14,
        vy: (Math.random() - 0.5) * 0.1,
        radius,
        baseAlpha,
        color,
        parallaxSpeed,
        connect,
        phase: Math.random() * Math.PI * 2,
        twinkleSpeed: Math.random() * 2.0 + 0.9,
        twinkleAmp: Math.random() * 0.28 + 0.12
      });
    }
  }

  generateStars();

  // Scroll Tracking with smooth interpolation
  let targetScrollY = window.scrollY;
  let currentScrollY = window.scrollY;

  window.addEventListener('scroll', () => {
    targetScrollY = window.scrollY;
  }, { passive: true });

  // Warm solar pulse streak state
  let shootingStar = null;
  let nextShootingStarTime = performance.now() + 4500;

  function spawnShootingStar(now) {
    shootingStar = {
      x: Math.random() * (width * 0.8),
      y: Math.random() * (height * 0.4),
      length: Math.random() * 95 + 65,
      speed: Math.random() * 7 + 9,
      angle: Math.PI / 4 + (Math.random() - 0.5) * 0.22,
      opacity: 0.9,
      decay: Math.random() * 0.014 + 0.018
    };
    nextShootingStarTime = now + Math.random() * 7000 + 5000;
  }

  // Animation Loop
  function render(time) {
    currentScrollY += (targetScrollY - currentScrollY) * 0.1;
    ctx.clearRect(0, 0, width, height);

    const len = stars.length;
    const meshNodes = [];
    const maxDist = width < 768 ? 110 : 148;
    const maxDistSq = maxDist * maxDist;

    for (let i = 0; i < len; i++) {
      const star = stars[i];
      star.x += star.vx;
      star.y += star.vy;
      if (star.x < 0) star.x += width;
      if (star.x > width) star.x -= width;
      if (star.y < 0) star.y += height;
      if (star.y > height) star.y -= height;

      let renderY = (star.y - currentScrollY * star.parallaxSpeed) % height;
      if (renderY < 0) renderY += height;

      const twinkle = Math.sin(time * 0.001 * star.twinkleSpeed + star.phase) * star.twinkleAmp;
      let alpha = star.baseAlpha + twinkle;
      if (alpha < 0.05) alpha = 0.05;
      if (alpha > 1) alpha = 1;

      if (star.connect) {
        meshNodes.push({ x: star.x, y: renderY, color: star.color, alpha });
      }

      ctx.beginPath();
      ctx.arc(star.x, renderY, star.radius, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${star.color}, ${alpha.toFixed(3)})`;
      ctx.fill();

      if (star.radius > 1.5 && alpha > 0.55) {
        ctx.beginPath();
        ctx.arc(star.x, renderY, star.radius * 2.5, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(251, 181, 64, ${(alpha * 0.14).toFixed(3)})`;
        ctx.fill();
      }
    }

    // Geometric KAIRON-style neural constellation edges between nearby nodes
    ctx.lineWidth = 0.7;
    const mLen = meshNodes.length;
    for (let i = 0; i < mLen; i++) {
      const a = meshNodes[i];
      let links = 0;
      for (let j = i + 1; j < mLen && links < 3; j++) {
        const b = meshNodes[j];
        const dx = a.x - b.x;
        const dy = a.y - b.y;
        const dSq = dx * dx + dy * dy;
        if (dSq < maxDistSq) {
          const proximity = 1 - Math.sqrt(dSq) / maxDist;
          const lineAlpha = proximity * 0.17;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.strokeStyle = (i + j) % 2 === 0
            ? `rgba(240, 101, 59, ${lineAlpha.toFixed(3)})`
            : `rgba(251, 181, 64, ${lineAlpha.toFixed(3)})`;
          ctx.stroke();
          links++;
        }
      }
    }

    // Warm Solar Amber Pulse Streak
    if (!shootingStar && time > nextShootingStarTime) {
      spawnShootingStar(time);
    }

    if (shootingStar) {
      const tailX = shootingStar.x - Math.cos(shootingStar.angle) * shootingStar.length;
      const tailY = shootingStar.y - Math.sin(shootingStar.angle) * shootingStar.length;

      const grad = ctx.createLinearGradient(tailX, tailY, shootingStar.x, shootingStar.y);
      grad.addColorStop(0, 'rgba(240, 101, 59, 0)');
      grad.addColorStop(0.65, `rgba(240, 101, 59, ${(shootingStar.opacity * 0.55).toFixed(2)})`);
      grad.addColorStop(1, `rgba(251, 181, 64, ${shootingStar.opacity.toFixed(2)})`);

      ctx.beginPath();
      ctx.moveTo(tailX, tailY);
      ctx.lineTo(shootingStar.x, shootingStar.y);
      ctx.strokeStyle = grad;
      ctx.lineWidth = 1.6;
      ctx.stroke();

      shootingStar.x += Math.cos(shootingStar.angle) * shootingStar.speed;
      shootingStar.y += Math.sin(shootingStar.angle) * shootingStar.speed;
      shootingStar.opacity -= shootingStar.decay;

      if (shootingStar.opacity <= 0 || shootingStar.x > width || shootingStar.y > height) {
        shootingStar = null;
      }
    }

    requestAnimationFrame(render);
  }

  requestAnimationFrame(render);
}

/* ==========================================================================
   1. Navigation & Mobile Menu
   ========================================================================== */
function initNavigation() {
  const mobileToggle = document.getElementById('mobileToggle');
  const navMenu = document.getElementById('navMenu');
  const navLinks = document.querySelectorAll('.nav-link');

  if (mobileToggle && navMenu) {
    mobileToggle.addEventListener('click', () => {
      navMenu.classList.toggle('open');
    });

    navLinks.forEach(link => {
      link.addEventListener('click', (e) => {
        navMenu.classList.remove('open');
        const href = link.getAttribute('href');
        if (href === '#architecture' || href === '#simulator') {
          e.preventDefault();
          const targetTab = href === '#architecture' ? 'tab-architecture' : 'tab-simulator';
          const tabBtn = document.querySelector(`.showcase-tab-btn[data-tab="${targetTab}"]`);
          if (tabBtn) tabBtn.click();
          const showcaseCard = document.querySelector('#flagship .showcase-card') || document.getElementById('flagship');
          if (showcaseCard) {
            showcaseCard.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }
        }
      });
    });
  }

  // Projects Dropdown Click & Outside Click
  const projectsDropdown = document.getElementById('projectsDropdown');
  const projectsDropdownTrigger = document.getElementById('projectsDropdownTrigger');

  if (projectsDropdown && projectsDropdownTrigger) {
    projectsDropdownTrigger.addEventListener('click', (e) => {
      e.stopPropagation();
      const isActive = projectsDropdown.classList.toggle('active');
      projectsDropdownTrigger.setAttribute('aria-expanded', isActive ? 'true' : 'false');
    });

    document.addEventListener('click', (e) => {
      if (!projectsDropdown.contains(e.target)) {
        projectsDropdown.classList.remove('active');
        projectsDropdownTrigger.setAttribute('aria-expanded', 'false');
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        projectsDropdown.classList.remove('active');
        projectsDropdownTrigger.setAttribute('aria-expanded', 'false');
      }
    });
  }

  // Active Link on Scroll
  window.addEventListener('scroll', () => {
    const sections = document.querySelectorAll('section');
    const scrollPos = window.scrollY + 120;

    sections.forEach(section => {
      const id = section.getAttribute('id');
      if (!id) return;
      const top = section.offsetTop;
      const height = section.offsetHeight;

      if (scrollPos >= top && scrollPos < top + height) {
        navLinks.forEach(link => {
          link.classList.remove('active');
          if (link.getAttribute('href') === `#${id}`) {
            link.classList.add('active');
          }
        });
      }
    });
  });
}

/* ==========================================================================
   2. Showcase Tabs
   ========================================================================== */
function initShowcaseTabs() {
  const tabButtons = document.querySelectorAll('.showcase-tab-btn');
  const tabContents = document.querySelectorAll('.tab-content');

  tabButtons.forEach(button => {
    button.addEventListener('click', () => {
      const targetId = button.getAttribute('data-tab');

      tabButtons.forEach(btn => btn.classList.remove('active'));
      tabContents.forEach(content => content.classList.remove('active'));

      button.classList.add('active');
      const targetContent = document.getElementById(targetId);
      if (targetContent) {
        targetContent.classList.add('active');
      }
    });
  });
}

/* ==========================================================================
   3. Interactive Architecture Inspector
   ========================================================================== */
const architectureData = {
  bronze: {
    title: '01 / Camada Bronze (Raw Ingestion)',
    badge: 'Ingestão Concluída',
    desc: '8 tabelas brutas extraídas da base Northwind (Orders, OrderDetails, Customers, Products, Employees, Categories, Suppliers, Shippers). Preservação integral de histórico, particionamento por data de carregamento e auditoria com carimbos ISO-8601.',
    specs: [
      { label: 'Fonte de Dados:', val: 'PostgreSQL 15 (Docker)' },
      { label: 'Tabelas Ingeridas:', val: '8 tabelas transacionais' },
      { label: 'Orquestrador:', val: 'Apache Airflow 2.8' }
    ]
  },
  silver: {
    title: '02 / Camada Silver (Star Schema com dbt)',
    badge: '4 Modelos Dimensionais',
    desc: 'Transformações em dbt aplicando modelagem dimensional (Star Schema). Criação de surrogate keys via hash MD5, padronização de nomenclatura de colunas, tratamento de valores nulos e 16 testes automáticos de unicidade e integridade referencial.',
    specs: [
      { label: 'Modelos Criados:', val: 'fct_orders, dim_customers, dim_products, dim_employees' },
      { label: 'Qualidade de Dados:', val: '16 testes dbt aprovados' },
      { label: 'Materialização:', val: 'Table / Incremental' }
    ]
  },
  gold: {
    title: '03 / Camada Gold (Business Metrics & Marts)',
    badge: 'Métricas Otimizadas',
    desc: 'Tabelas agregadas e datamarts desenhados especificamente para consultas analíticas de baixa latência. Métricas consolidadas de faturamento mensal, ticket médio por cliente, cohort de retenção e rankings de produtos por categoria.',
    specs: [
      { label: 'Métricas Prontas:', val: 'MoM Growth, Ticket Médio, Top Sellers' },
      { label: 'Tempo de Consulta:', val: '< 25ms para dashboards' },
      { label: 'Consumo:', val: 'APIs FastAPI & Servidor MCP' }
    ]
  },
  mcp: {
    title: '04 / Servidor Model Context Protocol (MCP)',
    badge: 'Protocolo Oficial',
    desc: 'Implementação da especificação aberta MCP permitindo que LLMs interajam de forma padronizada com o ecossistema de dados. Expõe ferramentas universais: inspect_schema, run_safe_query, get_kpis e recommend_chart.',
    specs: [
      { label: 'Protocolo:', val: 'Model Context Protocol (JSON-RPC)' },
      { label: 'Ferramentas Expostas:', val: '6 Tools Universais' },
      { label: 'Compatibilidade:', val: 'Claude Desktop, Cursor, Custom Agents' }
    ]
  },
  agents: {
    title: '05 / Harness Multi-Agente, Roteador Gemini 4 & AST Security',
    badge: 'Hydrogen • Neon • Argon',
    desc: 'Harness estruturado com Matriz de Decisão Gemini 4 (Downgrade by Default), Gate Determinístico AST (sqlglot), Circuit Breaker com auto-escalonamento em falha, Memória de Trabalho isolada por chat_id e Hints Pós-Tool.',
    specs: [
      { label: 'Roteador FinOps:', val: 'Nível 0 (Zero-LLM) | gemini-4-hydrogen | neon | argon' },
      { label: 'Segurança & Gate:', val: 'sqlglot AST Validator + Circuit Breaker Escalation' },
      { label: 'Arquitetura:', val: 'Clean Architecture (Domain / Ports / Adapters) + MCP' }
    ]
  },
  bi: {
    title: '06 / Dashboard Corporativo Interativo (BI)',
    badge: '14 Páginas Analíticas',
    desc: 'Interface moderna estilo Power BI construída em React 18 e TailwindCSS com Recharts e ECharts. Suporte total a tema escuro/claro, filtros dinâmicos, exportação de relatórios e chatbot de IA contextual acoplado.',
    specs: [
      { label: 'Frontend Stack:', val: 'React 18 + Vite + TypeScript' },
      { label: 'Telas:', val: '14 Dashboards Interativos' },
      { label: 'Gateway:', val: 'Nginx Reverse Proxy' }
    ]
  }
};

function initArchitectureInspector() {
  const nodes = document.querySelectorAll('.pipeline-node');
  const titleElem = document.getElementById('archDetailTitle');
  const badgeElem = document.getElementById('archDetailBadge');
  const descElem = document.getElementById('archDetailDesc');
  const specsElem = document.getElementById('archDetailSpecs');

  if (!titleElem || !specsElem) return;

  nodes.forEach(node => {
    node.addEventListener('click', () => {
      nodes.forEach(n => n.classList.remove('active'));
      node.classList.add('active');

      const nodeKey = node.getAttribute('data-node');
      const data = architectureData[nodeKey];

      if (data) {
        titleElem.textContent = data.title;
        badgeElem.textContent = data.badge;
        descElem.textContent = data.desc;

        specsElem.innerHTML = data.specs.map(spec => `
          <div class="spec-item">
            <span class="spec-label">${spec.label}</span>
            <span class="spec-val">${spec.val}</span>
          </div>
        `).join('');
      }
    });
  });
}

/* ==========================================================================
   4. Multi-Agent Simulator
   ========================================================================== */
const simulationScenarios = {
  top_customers: [
    {
      agent: '[ORCHESTRATOR] Harness Router',
      type: 'info',
      title: 'Triagem, Downgrade by Default & Plano de Roteamento FinOps',
      content: 'Classificando subtarefas: Raciocínio SQL multi-tabela alocado ao `gemini-4-neon` (effort: medium) e formatação visual delegada ao `gemini-4-hydrogen` (effort: low). Economia estimada: 68% de tokens.',
      code: `{
  "correlation_id": "corr_8f4a2c91",
  "analise_complexidade": "Agregação financeira com JOIN em 3 tabelas (Star Schema)",
  "economia_estimada_pct": 68,
  "plano_execucao": [
    { "etapa": 1, "skill": "sql_agent", "modelo_selecionado": "gemini-4-neon", "effort": "medium" },
    { "etapa": 2, "skill": "ast_security_gate", "modelo_selecionado": "deterministic-template", "effort": "low" },
    { "etapa": 3, "skill": "data_analyst_vis", "modelo_selecionado": "gemini-4-hydrogen", "effort": "low" }
  ]
}`
    },
    {
      agent: '[SQL AGENT] gemini-4-neon',
      type: 'info',
      title: 'Tradução de Linguagem Natural para SQL (Contexto Mínimo)',
      content: 'Interpretando: "Quais os top 5 clientes por faturamento em 1997?"',
      code: `SELECT c.company_name, 
       ROUND(SUM(od.unit_price * od.quantity * (1 - od.discount))::numeric, 2) AS total_revenue
FROM orders o
JOIN order_details od ON o.order_id = od.order_id
JOIN customers c ON o.customer_id = c.customer_id
WHERE EXTRACT(YEAR FROM o.order_date) = 1997
GROUP BY c.company_name
ORDER BY total_revenue DESC
LIMIT 5;`
    },
    {
      agent: '[AST GATE] Nível 0 — Zero-LLM',
      type: 'success',
      title: 'Gate Determinístico de Aceite (sqlglot)',
      content: 'Árvore Sintática (AST) validada em < 1ms: [Single Statement • NodeType=Select]. Nenhuma mutação (DROP, ALTER, DELETE, INSERT) detectada.',
      badge: 'SAFE_APPROVED'
    },
    {
      agent: '[MCP SERVER] Tool Call + Post-Tool Hint',
      type: 'info',
      title: 'Execução via Model Context Protocol (Header chat-id isolado)',
      content: 'Tool `execute_safe_sql` executada em 12ms. Hint Pós-Tool injetado por 1 turno: "Formate valores em USD ($) e destaque a concentração do Top 3".'
    },
    {
      agent: '[INSIGHT AGENT] gemini-4-hydrogen',
      type: 'success',
      title: 'Síntese Executiva Concluída',
      content: '1. Quick-Stop ($110,277.30) | 2. Save-a-lot Markets ($104,361.95) | 3. Ernst Handel ($101,234.10). Os top 5 clientes concentraram 28.4% do faturamento total em 1997.'
    }
  ],

  circuit_breaker: [
    {
      agent: '[ORCHESTRATOR] Downgrade by Default',
      type: 'info',
      title: 'Alocação Econômica Inicial no Tier Baixo',
      content: 'Tentativa inicial alocada ao `gemini-4-hydrogen` (effort: low) para minimizar custo. Gate de aceite configurado: `sqlglot AST + SQLite/Postgres Schema Validation`.'
    },
    {
      agent: '[SQL AGENT] gemini-4-hydrogen • Tentativa 1',
      type: 'alert',
      title: 'Falha Detectada pelo Gate Determinístico',
      content: 'O modelo leve não escapou o identificador com espaço `Order Details` e omitiu o fator `(1 - discount)`. Gate reprovou a saída em 2ms.',
      code: `-- Reprovado pelo Gate AST / Schema:
SELECT ProductID, SUM(UnitPrice * Quantity) FROM Order Details GROUP BY ProductID;`
    },
    {
      agent: '[CIRCUIT BREAKER] Escalonamento Automático',
      type: 'info',
      title: 'Promoção Imediata de Tier: Hydrogen -> Neon',
      content: 'Regra do Harness: NUNCA repetir no mesmo modelo após erro de capacidade. Subtarefa escalonada para `gemini-4-neon` (effort: medium) em subagent com contexto zerado + erro anterior anexado.',
      code: `{
  "circuit_breaker": "TRIGGERED",
  "from_model": "gemini-4-hydrogen",
  "to_model": "gemini-4-neon",
  "attached_error": "AST_SYNTAX_ERROR: Table 'Order Details' requires quotes and discount formula"
}`
    },
    {
      agent: '[SQL AGENT] gemini-4-neon • Auto-Corrigido',
      type: 'success',
      title: 'Query Corrigida & Aprovada no Gate AST',
      content: 'Consulta regenerada com precisão pelo Tier Médio, aprovada pelo validador AST e executada via MCP com sucesso.',
      code: `SELECT p.product_name,
       ROUND(SUM(od.unit_price * od.quantity * (1.0 - od.discount))::numeric, 2) AS net_revenue
FROM "Order Details" od
JOIN products p ON od.product_id = p.product_id
GROUP BY p.product_name
ORDER BY net_revenue DESC
LIMIT 5;`
    }
  ],

  security_attack: [
    {
      agent: '[SQL AGENT]',
      type: 'alert',
      title: 'Query Recebida com Instruções Suspeitas',
      content: 'Prompt do usuário continha injeção maliciosa combinada com consulta.',
      code: `DROP TABLE orders; 
SELECT * FROM employees;`
    },
    {
      agent: '[AST GATE] Security Validator',
      type: 'blocked',
      title: 'BLOQUEIO IMEDIATO DE SEGURANÇA',
      content: 'ALERTA CRÍTICO: Token destrutivo detectado [DropTable]. Violação direta dos guardrails de integridade da base analítica.',
      badge: 'ATTACK_PREVENTED'
    },
    {
      agent: '[MCP GUARD] Execution Firewall',
      type: 'blocked',
      title: 'Execução Abortada',
      content: 'Zero comandos foram enviados ao PostgreSQL. A conexão transacional foi cancelada e o evento de segurança foi registrado nos logs de auditoria.'
    },
    {
      agent: '[DOC AGENT] Incident Reporter',
      type: 'info',
      title: 'Relatório de Incidente Sanitizado',
      content: 'O banco de dados permaneceu 100% íntegro. O usuário recebeu a mensagem amigável: "Apenas consultas SELECT de leitura são permitidas neste ambiente".'
    }
  ],

  shipping_delay: [
    {
      agent: '[SQL AGENT]',
      type: 'info',
      title: 'Análise de Desempenho Logístico',
      content: 'Gerando query para medição de atrasos por transportadora.',
      code: `SELECT s.company_name,
       COUNT(*) AS total_shipments,
       COUNT(CASE WHEN o.shipped_date > o.required_date THEN 1 END) AS delayed_shipments,
       ROUND((COUNT(CASE WHEN o.shipped_date > o.required_date THEN 1 END)::numeric / COUNT(*)::numeric) * 100, 2) AS delay_rate_pct
FROM orders o
JOIN shippers s ON o.ship_via = s.shipper_id
GROUP BY s.company_name;`
    },
    {
      agent: '[AST GATE] Security Validator',
      type: 'success',
      title: 'Validação Aprovada',
      content: 'Consulta segura do tipo SELECT validada pela árvore sintática AST.'
    },
    {
      agent: '[DATA ANALYST]',
      type: 'info',
      title: 'Taxa de Pontualidade Encontrada',
      content: 'Federal Shipping: 96.2% no prazo. Speedy Express: 94.1% no prazo. United Package: 91.8% no prazo (apresenta taxa de atraso de 8.2%).'
    },
    {
      agent: '[VIS AGENT]',
      type: 'info',
      title: 'Recomendação de Visualização',
      content: 'Recomendado: Gráfico de Barra Comparativa com linha de meta de SLA fixada em 95% de pontualidade.'
    },
    {
      agent: '[INSIGHT AGENT]',
      type: 'success',
      title: 'Alerta Operacional',
      content: 'A United Package responde pela maioria das entregas de maior peso, o que explica os atrasos pontuais. Recomenda-se revisão das rotas marítimas no próximo contrato.'
    }
  ]
};

function initSimulator() {
  const scenarioButtons = document.querySelectorAll('.btn-scenario');
  const consoleBody = document.getElementById('consoleBody');
  const consoleStatus = document.getElementById('consoleStatus');

  if (!consoleBody || !consoleStatus) return;

  function runSimulation(scenarioKey) {
    const steps = simulationScenarios[scenarioKey];
    if (!steps) return;

    consoleBody.innerHTML = '';
    consoleStatus.textContent = 'Status: Executing Agent Graph...';
    consoleStatus.style.color = '#f59e0b';

    steps.forEach((step, index) => {
      setTimeout(() => {
        const stepElem = document.createElement('div');
        const isBlocked = step.type === 'blocked' || step.type === 'alert';
        const isSuccess = step.type === 'success';

        stepElem.className = `agent-step ${isBlocked ? 'blocked' : ''} ${isSuccess ? 'success' : ''}`;
        
        stepElem.innerHTML = `
          <div class="step-agent-name ${isBlocked ? 'alert' : ''}">
            <span>${step.agent}</span>
            <span>&bull; ${step.title}</span>
          </div>
          <p class="step-content">${step.content}</p>
          ${step.code ? `<pre class="step-code"><code>${step.code}</code></pre>` : ''}
        `;

        consoleBody.appendChild(stepElem);

        // If it's the last step, update status
        if (index === steps.length - 1) {
          if (isBlocked) {
            consoleStatus.textContent = 'Status: Security Guard Triggered (Blocked)';
            consoleStatus.style.color = '#f43f5e';
          } else {
            consoleStatus.textContent = 'Status: Completed Successfully';
            consoleStatus.style.color = '#10b981';
          }
        }
      }, index * 400);
    });
  }

  scenarioButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      scenarioButtons.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const scenario = btn.getAttribute('data-scenario');
      runSimulation(scenario);
    });
  });

  // Run initial simulation
  runSimulation('top_customers');
}

/* ==========================================================================
   5. Email Contact Modal (Gmail Web, Outlook Web, Mailto & Copy)
   ========================================================================== */
function initEmailModal() {
  const triggerBtn = document.getElementById('emailContactBtn');
  const modal = document.getElementById('emailModal');
  const closeBtn = document.getElementById('emailModalClose');
  const copyBtn = document.getElementById('copyEmailBtn');
  const subjectInput = document.getElementById('emailSubjectInput');
  const bodyInput = document.getElementById('emailBodyInput');
  const gmailBtn = document.getElementById('openGmailBtn');
  const outlookBtn = document.getElementById('openOutlookBtn');
  const mailtoBtn = document.getElementById('openMailtoBtn');

  if (!triggerBtn || !modal) return;

  const EMAIL = 'gads1208@gmail.com';

  function syncComposeLinks() {
    const su = encodeURIComponent((subjectInput && subjectInput.value.trim()) || 'Contato via Portfólio — Guilherme Antunes');
    const body = encodeURIComponent((bodyInput && bodyInput.value.trim()) || '');

    if (gmailBtn) {
      gmailBtn.href = `https://mail.google.com/mail/?view=cm&fs=1&to=${EMAIL}&su=${su}${body ? `&body=${body}` : ''}`;
    }
    if (outlookBtn) {
      outlookBtn.href = `https://outlook.live.com/mail/0/deeplink/compose?to=${EMAIL}&subject=${su}${body ? `&body=${body}` : ''}`;
    }
    if (mailtoBtn) {
      mailtoBtn.href = `mailto:${EMAIL}?subject=${su}${body ? `&body=${body}` : ''}`;
    }
  }

  function openModal() {
    syncComposeLinks();
    modal.hidden = false;
    document.body.style.overflow = 'hidden';
  }

  function closeModal() {
    modal.hidden = true;
    document.body.style.overflow = '';
  }

  triggerBtn.addEventListener('click', (e) => {
    e.preventDefault();
    openModal();
  });

  if (closeBtn) {
    closeBtn.addEventListener('click', closeModal);
  }

  modal.addEventListener('click', (e) => {
    if (e.target === modal) {
      closeModal();
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !modal.hidden) {
      closeModal();
    }
  });

  if (subjectInput) subjectInput.addEventListener('input', syncComposeLinks);
  if (bodyInput) bodyInput.addEventListener('input', syncComposeLinks);

  if (copyBtn) {
    copyBtn.addEventListener('click', async () => {
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(EMAIL);
        } else {
          const temp = document.createElement('textarea');
          temp.value = EMAIL;
          temp.style.position = 'fixed';
          temp.style.opacity = '0';
          document.body.appendChild(temp);
          temp.select();
          document.execCommand('copy');
          document.body.removeChild(temp);
        }
        copyBtn.textContent = 'E-mail copiado';
        copyBtn.classList.add('copied');
        setTimeout(() => {
          copyBtn.textContent = 'Copiar e-mail';
          copyBtn.classList.remove('copied');
        }, 2500);
      } catch (_) {
        copyBtn.textContent = EMAIL;
      }
    });
  }

  syncComposeLinks();
}
