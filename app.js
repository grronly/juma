{
/* ---------- utilidades ---------- */
const $ = s => document.querySelector(s);
const CHAVE = 'casa-em-dia:v1';
const { COLECOES, APP_ID, mesclar, lerArquivo } = window.Mescla;
const brl = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
const fmt = c => brl.format((c || 0) / 100);
const esc = s => String(s ?? '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
const p2 = n => String(n).padStart(2, '0');
const iso = d => `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`;
const hoje = () => iso(new Date());
const dataLocal = s => { const [y, m, d] = String(s).split('-').map(Number); return new Date(y, (m || 1) - 1, d || 1); };
const novoId = () => Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 9);
const soma = (arr, f) => arr.reduce((t, r) => t + (f ? f(r) : r), 0);
function parseValor(t) {
  t = String(t || '').replace(/[R$\s]/g, '');
  if (!t) return 0;
  if (t.includes(',')) t = t.replace(/\./g, '').replace(',', '.');
  const n = Number(t);
  return isFinite(n) && n >= 0 ? Math.round(n * 100) : NaN;
}
const valorTexto = c => c ? (c / 100).toFixed(2).replace('.', ',') : '';
const nomeMes = m => dataLocal(m + '-01').toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
const nomeDia = s => {
  if (s === hoje()) return 'Hoje';
  const ontem = new Date(); ontem.setDate(ontem.getDate() - 1);
  if (s === iso(ontem)) return 'Ontem';
  return dataLocal(s).toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'short' });
};
const dataCurta = s => dataLocal(s).toLocaleDateString('pt-BR', { day: 'numeric', month: 'short' });

/* ---------- ícones ---------- */
const P = {
  recibo: 'M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6M9 16h3',
  ciclo: 'M4 12a8 8 0 0 1 14-5.3L20 9M20 4v5h-5M20 12a8 8 0 0 1-14 5.3L4 15M4 20v-5h5',
  carrinho: 'M3 4h2l2.4 11h10.2L20 8H6.2M9 20a1 1 0 1 0 0-.01M17 20a1 1 0 1 0 0-.01',
  estrela: 'm12 3 2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.6 6.6 19.5l1.2-6-4.5-4.2 6.1-.7z',
  casa: 'M3 11 12 4l9 7v8a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z',
  raio: 'M13 3 5 13h6l-1 8 8-10h-6z',
  garfo: 'M7 3v8a2 2 0 0 0 4 0V3M9 11v10M17 3c-2 1-3 4-3 7h3v11',
  carro: 'M5 16v-5l2-5h10l2 5v5M3 16h18v3h-3v-1H6v1H3zM7.5 13h.01M16.5 13h.01',
  coracao: 'M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.5-7 10-7 10z',
  ticket: 'M4 7h16v3a2 2 0 0 0 0 4v3H4v-3a2 2 0 0 0 0-4zM14 7v10',
  tag: 'M3 12V4h8l10 10-8 8zM7.5 7.5h.01',
  carteira: 'M4 6a2 2 0 0 1 2-2h11M4 6v13a1 1 0 0 0 1 1h13a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2H5a1 1 0 0 1-1-1zM16 14h.01',
  pasta: 'M4 8h16v11H4zM9 8V5h6v3M4 13h16',
  mais: 'M12 5v14M5 12h14',
  menos: 'M5 12h14',
  gota: 'M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z',
  check: 'M5 12.5 10 17l9-10',
  esq: 'M15 5l-7 7 7 7',
  dir: 'M9 5l7 7-7 7',
  baixar: 'M12 3v12m0 0-4-4m4 4 4-4M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2',
  subir: 'M12 15V3m0 0L8 7m4-4 4 4M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2'
};
const ic = n => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${P[n] || P.tag}"/></svg>`;
const quad = (n, cor) => `<span class="ico" style="--t:${cor}">${ic(n)}</span>`;

/* ---------- categorias ---------- */
const CATS = {
  saida: [
    { id: 'mercado', nome: 'Mercado', ic: 'carrinho', c: '#F5C84A' },
    { id: 'casa', nome: 'Casa', ic: 'casa', c: '#A9D1BF' },
    { id: 'contas', nome: 'Contas', ic: 'raio', c: '#F2B08F' },
    { id: 'alimentacao', nome: 'Comida fora', ic: 'garfo', c: '#F1A9C1' },
    { id: 'transporte', nome: 'Transporte', ic: 'carro', c: '#A8C3EC' },
    { id: 'saude', nome: 'Saúde', ic: 'coracao', c: '#DDB3EC' },
    { id: 'lazer', nome: 'Lazer', ic: 'ticket', c: '#C2B9F2' },
    { id: 'outros', nome: 'Outros', ic: 'tag', c: '#D9D8D0' }
  ],
  entrada: [
    { id: 'salario', nome: 'Salário', ic: 'carteira', c: '#9EDCB3' },
    { id: 'freela', nome: 'Freela', ic: 'pasta', c: '#9ED8D3' },
    { id: 'outrasEntradas', nome: 'Outras entradas', ic: 'mais', c: '#D6EAAE' }
  ]
};
const CAT_ASSIN = { id: 'assinaturas', nome: 'Assinaturas', ic: 'ciclo', c: '#E9E2C8' };
const catDe = id => [...CATS.saida, ...CATS.entrada].find(c => c.id === id) || CATS.saida[7];
const GRUPOS = [
  { id: 'mercado', nome: 'Mercado', ic: 'carrinho', c: '#F5C84A', cat: 'mercado' },
  { id: 'limpeza', nome: 'Limpeza', ic: 'gota', c: '#A8C3EC', cat: 'casa' },
  { id: 'casa', nome: 'Casa', ic: 'casa', c: '#A9D1BF', cat: 'casa' }
];
const CORES = ['#F5C84A', '#A9D1BF', '#F2B08F', '#A8C3EC', '#F1A9C1', '#C2B9F2'];

/* ---------- dados ---------- */
function vazio() {
  const dados = {}; COLECOES.forEach(c => dados[c] = []);
  return { perfil: { eu: null, nomes: { juan: 'Juan', maicon: 'Maicon' } }, dados, ultimaExportacao: null, ultimaImportacao: null };
}
function carregar() {
  try {
    const raw = localStorage.getItem(CHAVE);
    if (raw) {
      const o = JSON.parse(raw);
      const base = vazio();
      o.perfil = { ...base.perfil, ...(o.perfil || {}) };
      o.dados = o.dados || {};
      COLECOES.forEach(c => { if (!Array.isArray(o.dados[c])) o.dados[c] = []; });
      return o;
    }
  } catch (e) { /* segue com dados vazios */ }
  return vazio();
}
let st = carregar();
let avisouMemoria = false;
function salvar() {
  try { localStorage.setItem(CHAVE, JSON.stringify(st)); }
  catch (e) { if (!avisouMemoria) { aviso('Não consegui guardar os dados neste navegador.'); avisouMemoria = true; } }
}
const vivos = col => st.dados[col].filter(r => !r.excluido);
function gravar(col, campos, id) {
  const agora = Date.now();
  if (id) {
    const i = st.dados[col].findIndex(r => r.id === id);
    if (i >= 0) { st.dados[col][i] = { ...st.dados[col][i], ...campos, editadoEm: agora }; salvar(); return st.dados[col][i]; }
  }
  const r = { ...campos, id: novoId(), criadoEm: agora, editadoEm: agora, excluido: false };
  st.dados[col].push(r); salvar(); return r;
}
function excluir(col, id) {
  const r = st.dados[col].find(x => x.id === id);
  if (r) { r.excluido = true; r.editadoEm = Date.now(); salvar(); }
}
const pega = (col, id) => st.dados[col].find(r => r.id === id && !r.excluido);
const nomeQuem = k => k === 'ambos' ? 'Os dois' : (st.perfil.nomes[k] || '');

/* ---------- contas do mês ---------- */
let mesAtual = hoje().slice(0, 7);
function fimDoMes(m) { const d = dataLocal(m + '-01'); return new Date(d.getFullYear(), d.getMonth() + 1, 0, 23, 59, 59).getTime(); }
function assinaturasDoMes(m) { const fim = fimDoMes(m); return vivos('assinaturas').filter(a => a.ativa !== false && a.criadoEm <= fim); }
function proximaCobranca(dia) {
  const b = new Date(), y = b.getFullYear(), m = b.getMonth(), d = b.getDate();
  const dim = (yy, mm) => new Date(yy, mm + 1, 0).getDate();
  let alvo = new Date(y, m, Math.min(dia, dim(y, m)));
  if (alvo.getDate() < d) alvo = new Date(y, m + 1, Math.min(dia, dim(y, m + 1)));
  return { data: alvo, dias: Math.round((alvo - new Date(y, m, d)) / 864e5) };
}
const quando = n => n === 0 ? 'hoje' : n === 1 ? 'amanhã' : `em ${n} dias`;
function totais(m) {
  const g = vivos('gastos').filter(r => (r.data || '').slice(0, 7) === m);
  const ent = g.filter(r => r.tipo === 'entrada'), sai = g.filter(r => r.tipo !== 'entrada');
  const assin = assinaturasDoMes(m);
  const entrou = soma(ent, r => r.valor), gastos = soma(sai, r => r.valor), fixo = soma(assin, a => a.valor);
  const porCat = {};
  sai.forEach(r => { porCat[r.categoria] = (porCat[r.categoria] || 0) + r.valor; });
  const cats = Object.entries(porCat).map(([id, v]) => ({ ...catDe(id), v }));
  if (fixo) cats.push({ ...CAT_ASSIN, v: fixo });
  cats.sort((a, b) => b.v - a.v);
  return { entrou, gastos, fixo, saiu: gastos + fixo, sobra: entrou - gastos - fixo, cats, lanc: g.length };
}

/* ---------- folha (bottom sheet) e avisos ---------- */
const folha = $('#folha'), veu = $('#veu'), corpo = $('#folhaCorpo');
let aoEnviar = null, aoFechar = null;
function abrir(html, { enviar, montar, fechar } = {}) {
  acoes.aoMudarSeg = null;
  corpo.innerHTML = html; aoEnviar = enviar || null; aoFechar = fechar || null;
  folha.hidden = false; veu.hidden = false; document.body.style.overflow = 'hidden';
  if (montar) montar(corpo);
}
function fechar() {
  folha.hidden = true; veu.hidden = true; document.body.style.overflow = ''; corpo.innerHTML = '';
  aoEnviar = null; const f = aoFechar; aoFechar = null; if (f) f();
}
veu.addEventListener('click', fechar);
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !folha.hidden) fechar(); });
corpo.addEventListener('submit', e => { e.preventDefault(); if (aoEnviar) aoEnviar(e.target); });
let timerAviso;
function aviso(t) { const a = $('#aviso'); a.textContent = t; a.classList.add('on'); clearTimeout(timerAviso); timerAviso = setTimeout(() => a.classList.remove('on'), 2600); }
function confirmar(titulo, texto, rotulo, acao) {
  abrir(`<h2>${esc(titulo)}</h2><p class="sub">${esc(texto)}</p>
    <div class="acoes duas"><button class="btn" type="button" data-a="fechar">Voltar</button>
    <button class="btn pri" type="button" data-a="confirmar" style="background:var(--bad);color:#fff">${esc(rotulo)}</button></div>`);
  acoes.confirmar = () => { fechar(); acao(); };
}

/* peças de formulário */
const seg = (campo, opcoes, atual) => `<input type="hidden" name="${campo}" value="${esc(atual)}">
  <div class="seg" data-grupo="${campo}">${opcoes.map(([v, t]) => `<button type="button" data-a="seg" data-campo="${campo}" data-v="${esc(v)}" aria-pressed="${v === atual}">${esc(t)}</button>`).join('')}</div>`;
const chipsCampo = (campo, opcoes, atual) => `<input type="hidden" name="${campo}" value="${esc(atual)}">
  <div class="chips" data-grupo="${campo}" style="flex-wrap:wrap">${opcoes.map(([v, t]) => `<button type="button" class="chip" data-a="seg" data-campo="${campo}" data-v="${esc(v)}" aria-pressed="${v === atual}">${esc(t)}</button>`).join('')}</div>`;
const quemOpcoes = () => [['juan', st.perfil.nomes.juan], ['maicon', st.perfil.nomes.maicon], ['ambos', 'Os dois']];
const campo = (rot, html) => `<label class="campo"><span>${rot}</span>${html}</label>`;
const inValor = (nome, c, extra = '') => `<input class="in valor-in" name="${nome}" inputmode="decimal" autocomplete="off" placeholder="R$ 0,00" value="${valorTexto(c)}" ${extra}>`;
function lerValor(form, nome, obrigatorio = true) {
  const v = parseValor(form.elements[nome].value);
  if (isNaN(v) || (obrigatorio && v <= 0)) { aviso('Confira o valor.'); form.elements[nome].focus(); return null; }
  return v;
}
const btnExcluir = rotulo => `<button class="btn perigo cheio" type="button" data-a="excluirAtual">${rotulo}</button>`;

/* ---------- telas ---------- */
const tela = $('#tela');
const TITULOS = { inicio: 'Casa em Dia', gastos: 'Gastos', assinaturas: 'Assinaturas', lista: 'Lista da casa', sonhos: 'Sonhos' };
let vista = 'inicio';
const filtro = { tipo: 'tudo', cat: 'todas', quem: 'todos' };
let grupoLista = 'mercado';

const seletorMes = () => `<div class="mes"><button data-a="mes" data-d="-1" aria-label="Mês anterior">${ic('esq')}</button>
  <b>${esc(nomeMes(mesAtual))}</b><button data-a="mes" data-d="1" aria-label="Próximo mês">${ic('dir')}</button></div>`;

function telaInicio() {
  const t = totais(mesAtual);
  const pct = t.entrou > 0 ? t.saiu / t.entrou : (t.saiu > 0 ? 1 : 0);
  const C = 2 * Math.PI * 48;
  const semana = vivos('assinaturas').filter(a => a.ativa !== false).map(a => ({ ...a, p: proximaCobranca(a.dia) })).filter(a => a.p.dias <= 7).sort((a, b) => a.p.dias - b.p.dias);
  const pendentes = vivos('lista').filter(i => !i.comprado);
  const guardado = soma(vivos('depositos').filter(d => pega('sonhos', d.sonhoId)), d => d.valor);
  const maior = t.cats[0]?.v || 1;
  return `${seletorMes()}
  <section class="hero">
    <div class="hero-top">
      <div class="anel">
        <svg viewBox="0 0 116 116"><circle class="fundo" cx="58" cy="58" r="48"/>
        <circle class="valor${pct > 1 ? ' estourou' : ''}" cx="58" cy="58" r="48" stroke-dasharray="${C}" stroke-dashoffset="${C}" data-alvo="${C * (1 - Math.min(pct, 1))}"/></svg>
        <div class="num">${t.entrou > 0 ? `<span>${Math.round(pct * 100)}<small>%</small></span>` : '<span>–</span>'}</div>
      </div>
      <div>
        <p class="rot">Sobra no mês</p>
        <p class="grande">${fmt(t.sobra)}</p>
        <div class="linha"><span>Entrou <b>${fmt(t.entrou)}</b></span><span>Saiu <b>${fmt(t.saiu)}</b></span></div>
      </div>
    </div>
    <button class="acao" data-a="novoGasto">${ic('mais')} Novo gasto</button>
  </section>
  <div class="grade">
    <a class="card" href="#gastos">${quad('recibo', '#F5C84A')}<h3>Gastos</h3><p>${t.lanc} ${t.lanc === 1 ? 'lançamento' : 'lançamentos'}</p><p class="val">${fmt(t.gastos)}</p></a>
    <a class="card" href="#assinaturas">${semana.length ? `<span class="selo alerta">${semana.length} na semana</span>` : ''}${quad('ciclo', '#E9E2C8')}<h3>Assinaturas</h3><p>Fixo do mês</p><p class="val">${fmt(t.fixo)}</p></a>
    <a class="card" href="#lista">${pendentes.length ? `<span class="selo">${pendentes.length}</span>` : ''}${quad('carrinho', '#A9D1BF')}<h3>Lista da casa</h3><p>${pendentes.length ? `${pendentes.length} para comprar` : 'Tudo comprado'}</p></a>
    <a class="card" href="#sonhos">${quad('estrela', '#C2B9F2')}<h3>Sonhos</h3><p>Guardado</p><p class="val">${fmt(guardado)}</p></a>
    ${semana.length ? `<a class="card larga" href="#assinaturas" style="padding:6px 0">
      ${semana.map(a => `<div class="item" style="cursor:inherit">${quad('ciclo', '#E9E2C8')}<div><div class="t">${esc(a.nome)}</div><div class="s">Cobra ${quando(a.p.dias)}${a.cartao ? ' · ' + esc(a.cartao) : ''}</div></div><div class="v">${fmt(a.valor)}</div></div>`).join('')}
    </a>` : ''}
  </div>
  <div class="secao"><h2>Para onde foi</h2><span>${esc(nomeMes(mesAtual).split(' ')[0])}</span></div>
  ${t.cats.length ? `<div class="card" style="cursor:default"><div class="barras">${t.cats.map(c => `
    <div class="barra">${quad(c.ic, c.c)}<div><div class="nome">${esc(c.nome)}<small>${t.saiu ? Math.round(c.v / t.saiu * 100) : 0}%</small></div>
    <div class="trilho"><i style="width:${Math.max(3, c.v / maior * 100)}%;--c:${c.c}"></i></div></div><div class="v">${fmt(c.v)}</div></div>`).join('')}
  </div></div>` : `<div class="card vazio" style="cursor:default"><b>Nenhum gasto neste mês</b>Toque em Novo gasto para lançar o primeiro.</div>`}`;
}

function telaGastos() {
  const doMes = vivos('gastos').filter(r => (r.data || '').slice(0, 7) === mesAtual);
  const catsPresentes = [...new Set(doMes.map(r => r.categoria))].map(catDe);
  if (filtro.cat !== 'todas' && !catsPresentes.some(c => c.id === filtro.cat)) filtro.cat = 'todas';
  const lista = doMes.filter(r => (filtro.tipo === 'tudo' || (filtro.tipo === 'entrada') === (r.tipo === 'entrada'))
    && (filtro.cat === 'todas' || r.categoria === filtro.cat) && (filtro.quem === 'todos' || r.quem === filtro.quem))
    .sort((a, b) => b.data.localeCompare(a.data) || b.criadoEm - a.criadoEm);
  const dias = {};
  lista.forEach(r => (dias[r.data] = dias[r.data] || []).push(r));
  const sai = soma(lista.filter(r => r.tipo !== 'entrada'), r => r.valor), ent = soma(lista.filter(r => r.tipo === 'entrada'), r => r.valor);
  const chip = (grupo, v, t) => `<button class="chip" data-a="filtro" data-g="${grupo}" data-v="${esc(v)}" aria-pressed="${filtro[grupo] === v}">${esc(t)}</button>`;
  return `${seletorMes()}
  <div class="seg">${[['tudo', 'Tudo'], ['saida', 'Saídas'], ['entrada', 'Entradas']].map(([v, t]) => `<button data-a="filtro" data-g="tipo" data-v="${v}" aria-pressed="${filtro.tipo === v}">${t}</button>`).join('')}</div>
  <div class="chips">${chip('cat', 'todas', 'Todas')}${catsPresentes.map(c => chip('cat', c.id, c.nome)).join('')}</div>
  <div class="chips">${chip('quem', 'todos', 'Todos')}${quemOpcoes().map(([v, t]) => chip('quem', v, t)).join('')}</div>
  <div class="grade" style="margin-bottom:4px">
    <div class="card" style="cursor:default"><p>Saídas</p><p class="val">${fmt(sai)}</p></div>
    <div class="card" style="cursor:default"><p>Entradas</p><p class="val" style="color:var(--ok)">${fmt(ent)}</p></div>
  </div>
  ${lista.length ? Object.entries(dias).map(([d, rs]) => `<p class="dia">${esc(nomeDia(d))}</p><div class="lista">${rs.map(r => {
    const c = catDe(r.categoria), e = r.tipo === 'entrada';
    return `<button class="item" data-a="editarGasto" data-id="${esc(r.id)}">${quad(c.ic, c.c)}<div><div class="t">${esc(r.descricao || c.nome)}</div><div class="s">${esc(c.nome)}${r.quem ? ' · ' + esc(nomeQuem(r.quem)) : ''}</div></div><div class="v${e ? ' mais' : ''}">${e ? '+' : '−'} ${fmt(r.valor)}</div></button>`;
  }).join('')}</div>`).join('') : `<div class="lista vazio"><b>Nada por aqui</b>${doMes.length ? 'Nenhum lançamento com esses filtros.' : 'Ainda não há lançamentos neste mês.'}</div>`}
  <p class="nota">As assinaturas entram no total do Início, separadas destes lançamentos.</p>`;
}

function telaAssinaturas() {
  const todas = vivos('assinaturas').map(a => ({ ...a, p: proximaCobranca(a.dia) }));
  const ativas = todas.filter(a => a.ativa !== false).sort((a, b) => a.p.dias - b.p.dias);
  const pausadas = todas.filter(a => a.ativa === false);
  const total = soma(ativas, a => a.valor);
  const linha = a => `<button class="item" data-a="editarAssinatura" data-id="${esc(a.id)}">${quad('ciclo', a.ativa === false ? '#E6E4DC' : '#E9E2C8')}
    <div><div class="t">${esc(a.nome)}</div><div class="s">Dia ${a.dia}${a.cartao ? ' · ' + esc(a.cartao) : ''}${a.quem ? ' · ' + esc(nomeQuem(a.quem)) : ''}</div></div>
    <div class="v">${fmt(a.valor)}<small>${a.ativa === false ? 'pausada' : 'cobra ' + quando(a.p.dias)}</small></div></button>`;
  return `<section class="hero" style="padding:20px 22px">
    <p class="rot">Total fixo por mês</p><p class="grande">${fmt(total)}</p>
    <div class="linha"><span><b>${ativas.length}</b> ${ativas.length === 1 ? 'assinatura ativa' : 'assinaturas ativas'}</span><span>No ano <b>${fmt(total * 12)}</b></span></div>
  </section>
  ${ativas.length ? `<div class="lista">${ativas.map(linha).join('')}</div>` : `<div class="lista vazio"><b>Nenhuma assinatura ainda</b>Cadastre streaming, internet, academia, nuvem e o que mais cobrar todo mês.</div>`}
  ${pausadas.length ? `<div class="secao"><h2>Pausadas</h2><span>fora do total</span></div><div class="lista">${pausadas.map(linha).join('')}</div>` : ''}`;
}

function telaLista() {
  const g = GRUPOS.find(x => x.id === grupoLista);
  const itens = vivos('lista').filter(i => i.grupo === grupoLista);
  const falta = itens.filter(i => !i.comprado).sort((a, b) => a.criadoEm - b.criadoEm);
  const feitos = itens.filter(i => i.comprado).sort((a, b) => (b.compradoEm || 0) - (a.compradoEm || 0));
  const conta = id => vivos('lista').filter(i => i.grupo === id && !i.comprado).length;
  const linha = i => `<div class="compra${i.comprado ? ' feita' : ''}">
    <button class="check" data-a="marcar" data-id="${esc(i.id)}" aria-label="${i.comprado ? 'Desmarcar' : 'Marcar como comprado'}: ${esc(i.nome)}">${ic('check')}</button>
    <button class="t" data-a="editarItem" data-id="${esc(i.id)}">${esc(i.nome)}</button>
    <span class="qtd">${esc(i.qtd || '')}</span></div>`;
  return `<div class="seg">${GRUPOS.map(x => `<button data-a="grupo" data-v="${x.id}" aria-pressed="${x.id === grupoLista}">${x.nome}${conta(x.id) ? ` · ${conta(x.id)}` : ''}</button>`).join('')}</div>
  <form class="rapido" id="rapido"><input class="in" name="nome" placeholder="Adicionar em ${esc(g.nome.toLowerCase())}…" autocomplete="off" enterkeyhint="done">
  <button class="btn ama" aria-label="Adicionar item">${ic('mais')}</button></form>
  ${falta.length ? `<div class="lista">${falta.map(linha).join('')}</div>` : `<div class="lista vazio"><b>Nada faltando em ${esc(g.nome.toLowerCase())}</b>Escreva acima o que precisa comprar.</div>`}
  ${feitos.length ? `<div class="secao"><h2>Comprados</h2><button data-a="limparComprados">Limpar</button></div><div class="lista">${feitos.map(linha).join('')}</div>` : ''}
  <p class="nota">Ao marcar um item, você escolhe se ele vira gasto.</p>`;
}

function guardadoDe(id) { return soma(vivos('depositos').filter(d => d.sonhoId === id), d => d.valor); }
function telaSonhos() {
  const sonhos = vivos('sonhos').sort((a, b) => a.criadoEm - b.criadoEm);
  const total = soma(sonhos, s => guardadoDe(s.id));
  return `<section class="hero" style="padding:20px 22px">
    <p class="rot">Guardado nos sonhos</p><p class="grande">${fmt(total)}</p>
    <div class="linha"><span><b>${sonhos.length}</b> ${sonhos.length === 1 ? 'sonho' : 'sonhos'}</span></div>
  </section>
  ${sonhos.length ? sonhos.map(s => {
    const g = guardadoDe(s.id), pct = s.meta ? Math.min(100, Math.max(0, g / s.meta * 100)) : 0;
    return `<button class="sonho" data-a="abrirSonho" data-id="${esc(s.id)}">
      <div class="cab">${quad('estrela', s.cor || CORES[0])}<div><h3>${esc(s.nome)}</h3><span class="meta">${s.meta ? `Meta ${fmt(s.meta)}` : 'Sem meta definida'}</span></div>${ic('dir')}</div>
      <p class="guardado">${fmt(g)}</p>
      ${s.meta ? `<span class="meta">${Math.round(pct)}% · faltam ${fmt(Math.max(0, s.meta - g))}</span><div class="prog"><i style="width:${pct}%;--c:${s.cor || CORES[0]}"></i></div>` : ''}
    </button>`;
  }).join('') : `<div class="lista vazio"><b>Qual é o primeiro sonho?</b>Uma viagem, um sofá novo, uma reserva. Crie e vá guardando aos poucos.</div>`}`;
}

const TELAS = { inicio: telaInicio, gastos: telaGastos, assinaturas: telaAssinaturas, lista: telaLista, sonhos: telaSonhos };
function render() {
  tela.innerHTML = TELAS[vista]();
  $('#titulo').textContent = TITULOS[vista];
  $('#ola').textContent = st.perfil.eu ? `Olá, ${nomeQuem(st.perfil.eu)}` : 'Olá';
  document.querySelectorAll('.nav a').forEach(a => a.classList.toggle('ativo', a.dataset.v === vista));
  const anel = tela.querySelector('.anel .valor');
  if (anel) requestAnimationFrame(() => requestAnimationFrame(() => { anel.style.strokeDashoffset = anel.dataset.alvo; }));
  const rapido = $('#rapido');
  if (rapido) rapido.addEventListener('submit', e => {
    e.preventDefault();
    const nome = rapido.elements.nome.value.trim(); if (!nome) return;
    gravar('lista', { nome, qtd: '', grupo: grupoLista, comprado: false, compradoEm: null });
    render(); const n = $('#rapido'); n && n.elements.nome.focus();
  });
}
function rota() {
  const h = location.hash.slice(1);
  vista = TELAS[h] ? h : 'inicio';
  render(); window.scrollTo(0, 0);
}
window.addEventListener('hashchange', rota);

/* ---------- formulários ---------- */
function formGasto(id, inicial) {
  const r = id ? pega('gastos', id) : null;
  const d = { tipo: 'saida', valor: 0, descricao: '', categoria: 'mercado', data: hoje(), quem: st.perfil.eu || 'juan', ...(r || {}), ...(inicial || {}) };
  const opcCat = t => CATS[t].map(c => [c.id, c.nome]);
  abrir(`<form><h2>${r ? 'Editar lançamento' : 'Novo lançamento'}</h2>
    ${seg('tipo', [['saida', 'Saída'], ['entrada', 'Entrada']], d.tipo)}
    ${campo('Valor', inValor('valor', d.valor))}
    ${campo('Descrição', `<input class="in" name="descricao" value="${esc(d.descricao)}" placeholder="Ex.: compra da semana" autocomplete="off">`)}
    <label class="campo"><span>Categoria</span><div id="catArea">${chipsCampo('categoria', opcCat(d.tipo), d.categoria)}</div></label>
    <div class="lado">${campo('Data', `<input class="in" type="date" name="data" value="${esc(d.data)}" required>`)}
    <label class="campo"><span>Quem pagou</span><select class="in" name="quem">${quemOpcoes().map(([v, t]) => `<option value="${v}"${v === d.quem ? ' selected' : ''}>${esc(t)}</option>`).join('')}</select></label></div>
    <div class="acoes"><button class="btn pri cheio">Salvar</button>${r ? btnExcluir('Excluir lançamento') : ''}</div></form>`, {
    montar: c => { if (!r) c.querySelector('[name=valor]').focus(); },
    enviar: f => {
      const valor = lerValor(f, 'valor'); if (valor == null) return;
      const tipo = f.elements.tipo.value;
      let categoria = f.elements.categoria.value;
      if (!CATS[tipo].some(c => c.id === categoria)) categoria = CATS[tipo][0].id;
      gravar('gastos', { tipo, valor, descricao: f.elements.descricao.value.trim(), categoria, data: f.elements.data.value || hoje(), quem: f.elements.quem.value }, r && r.id);
      fechar(); aviso(r ? 'Lançamento atualizado' : 'Lançamento salvo'); render();
    }
  });
  acoes.aoMudarSeg = (campoNome, v) => {
    if (campoNome !== 'tipo') return;
    $('#catArea').innerHTML = chipsCampo('categoria', opcCat(v), CATS[v][0].id);
  };
  acoes.excluirAtual = () => confirmar('Excluir lançamento?', 'Ele some daqui e do celular do outro na próxima importação.', 'Excluir', () => { excluir('gastos', r.id); aviso('Lançamento excluído'); render(); });
}

function formAssinatura(id) {
  const r = id ? pega('assinaturas', id) : null;
  const d = { nome: '', valor: 0, dia: new Date().getDate(), cartao: '', quem: st.perfil.eu || 'juan', ativa: true, ...(r || {}) };
  abrir(`<form><h2>${r ? 'Editar assinatura' : 'Nova assinatura'}</h2>
    ${campo('Nome', `<input class="in" name="nome" value="${esc(d.nome)}" placeholder="Ex.: streaming de séries" required autocomplete="off">`)}
    ${campo('Valor por mês', inValor('valor', d.valor))}
    <div class="lado">${campo('Dia da cobrança', `<input class="in" type="number" name="dia" min="1" max="31" value="${d.dia}" required>`)}
    ${campo('Cartão', `<input class="in" name="cartao" value="${esc(d.cartao)}" placeholder="Ex.: Nubank" autocomplete="off">`)}</div>
    <label class="campo"><span>Quem paga</span>${seg('quem', quemOpcoes(), d.quem)}</label>
    <label class="campo"><span>Situação</span>${seg('ativa', [['sim', 'Ativa'], ['nao', 'Pausada']], d.ativa === false ? 'nao' : 'sim')}</label>
    <div class="acoes"><button class="btn pri cheio">Salvar</button>${r ? btnExcluir('Excluir assinatura') : ''}</div></form>`, {
    montar: c => { if (!r) c.querySelector('[name=nome]').focus(); },
    enviar: f => {
      const nome = f.elements.nome.value.trim(); if (!nome) { aviso('Dê um nome para a assinatura.'); return; }
      const valor = lerValor(f, 'valor'); if (valor == null) return;
      const dia = Math.min(31, Math.max(1, parseInt(f.elements.dia.value, 10) || 1));
      gravar('assinaturas', { nome, valor, dia, cartao: f.elements.cartao.value.trim(), quem: f.elements.quem.value, ativa: f.elements.ativa.value === 'sim' }, r && r.id);
      fechar(); aviso('Assinatura salva'); render();
    }
  });
  acoes.excluirAtual = () => confirmar('Excluir assinatura?', 'Ela sai do total fixo. Se só parou por um tempo, você pode deixá-la pausada.', 'Excluir', () => { excluir('assinaturas', r.id); aviso('Assinatura excluída'); render(); });
}

function formItem(id) {
  const r = id ? pega('lista', id) : null;
  const d = { nome: '', qtd: '', grupo: grupoLista, ...(r || {}) };
  abrir(`<form><h2>${r ? 'Editar item' : 'Novo item'}</h2>
    ${campo('Item', `<input class="in" name="nome" value="${esc(d.nome)}" required autocomplete="off" placeholder="Ex.: café">`)}
    ${campo('Quantidade', `<input class="in" name="qtd" value="${esc(d.qtd)}" autocomplete="off" placeholder="Ex.: 2 pacotes">`)}
    <label class="campo"><span>Onde fica</span>${seg('grupo', GRUPOS.map(g => [g.id, g.nome]), d.grupo)}</label>
    <div class="acoes"><button class="btn pri cheio">Salvar</button>${r ? btnExcluir('Tirar da lista') : ''}</div></form>`, {
    montar: c => { if (!r) c.querySelector('[name=nome]').focus(); },
    enviar: f => {
      const nome = f.elements.nome.value.trim(); if (!nome) return;
      const grupo = f.elements.grupo.value;
      gravar('lista', r ? { nome, qtd: f.elements.qtd.value.trim(), grupo } : { nome, qtd: f.elements.qtd.value.trim(), grupo, comprado: false, compradoEm: null }, r && r.id);
      grupoLista = grupo; fechar(); render();
    }
  });
  acoes.excluirAtual = () => { excluir('lista', r.id); fechar(); aviso('Item retirado'); render(); };
}

function marcarComprado(id) {
  const r = pega('lista', id); if (!r) return;
  if (r.comprado) { gravar('lista', { comprado: false, compradoEm: null }, id); render(); return; }
  const g = GRUPOS.find(x => x.id === r.grupo) || GRUPOS[0];
  abrir(`<form><h2>Comprou ${esc(r.nome)}?</h2><p class="sub">Se quiser, já lance quanto custou. Fica em ${esc(catDe(g.cat).nome)}.</p>
    ${campo('Quanto custou (opcional)', inValor('valor', 0))}
    <label class="campo"><span>Quem pagou</span>${seg('quem', quemOpcoes(), st.perfil.eu || 'juan')}</label>
    <div class="acoes"><button class="btn pri cheio">Marcar e lançar gasto</button>
    <button class="btn cheio" type="button" data-a="soMarcar">Só marcar como comprado</button></div></form>`, {
    enviar: f => {
      const valor = lerValor(f, 'valor', false); if (valor == null) return;
      gravar('lista', { comprado: true, compradoEm: Date.now() }, id);
      if (valor > 0) gravar('gastos', { tipo: 'saida', valor, descricao: r.nome, categoria: g.cat, data: hoje(), quem: f.elements.quem.value });
      fechar(); aviso(valor > 0 ? 'Comprado e lançado nos gastos' : 'Marcado como comprado'); render();
    }
  });
  acoes.soMarcar = () => { gravar('lista', { comprado: true, compradoEm: Date.now() }, id); fechar(); render(); };
}

function formSonho(id) {
  const r = id ? pega('sonhos', id) : null;
  const d = { nome: '', meta: 0, cor: CORES[vivos('sonhos').length % CORES.length], ...(r || {}) };
  abrir(`<form><h2>${r ? 'Editar sonho' : 'Novo sonho'}</h2>
    ${campo('Nome do sonho', `<input class="in" name="nome" value="${esc(d.nome)}" required autocomplete="off" placeholder="Ex.: viagem de fim de ano">`)}
    ${campo('Meta (opcional)', inValor('meta', d.meta))}
    <label class="campo"><span>Cor</span><input type="hidden" name="cor" value="${d.cor}"><div class="chips" data-grupo="cor">${CORES.map(c => `<button type="button" class="chip" data-a="seg" data-campo="cor" data-v="${c}" aria-pressed="${c === d.cor}" aria-label="Cor" style="width:44px;background:${c};border-color:${c === d.cor ? 'var(--ink)' : c}"></button>`).join('')}</div></label>
    <div class="acoes"><button class="btn pri cheio">Salvar</button>${r ? btnExcluir('Excluir sonho') : ''}</div></form>`, {
    montar: c => { if (!r) c.querySelector('[name=nome]').focus(); },
    enviar: f => {
      const nome = f.elements.nome.value.trim(); if (!nome) return;
      const meta = lerValor(f, 'meta', false); if (meta == null) return;
      const s = gravar('sonhos', { nome, meta, cor: f.elements.cor.value }, r && r.id);
      fechar(); render(); if (!r) abrirSonho(s.id);
    }
  });
  acoes.aoMudarSeg = (c, v) => { if (c === 'cor') corpo.querySelectorAll('[data-campo=cor]').forEach(b => b.style.borderColor = b.dataset.v === v ? 'var(--ink)' : b.dataset.v); };
  acoes.excluirAtual = () => confirmar('Excluir este sonho?', `O histórico de ${fmt(guardadoDe(r.id))} guardados some junto. O dinheiro de verdade continua onde está.`, 'Excluir', () => {
    excluir('sonhos', r.id); vivos('depositos').filter(x => x.sonhoId === r.id).forEach(x => excluir('depositos', x.id)); aviso('Sonho excluído'); render();
  });
}

function abrirSonho(id) {
  const s = pega('sonhos', id); if (!s) return;
  const deps = vivos('depositos').filter(d => d.sonhoId === id).sort((a, b) => b.data.localeCompare(a.data) || b.criadoEm - a.criadoEm);
  const g = guardadoDe(id), pct = s.meta ? Math.min(100, Math.max(0, g / s.meta * 100)) : 0;
  abrir(`<div class="cab" style="display:flex;gap:12px;align-items:center;margin:6px 0 14px">${quad('estrela', s.cor || CORES[0])}<h2 style="margin:0;flex:1">${esc(s.nome)}</h2></div>
    <div class="caixa"><p>Já guardado</p><p style="font-size:32px;font-weight:800;color:var(--ink);margin:0">${fmt(g)}</p>
    ${s.meta ? `<p>${Math.round(pct)}% da meta de ${fmt(s.meta)}</p><div class="prog"><i style="width:${pct}%;--c:${s.cor || CORES[0]}"></i></div>` : ''}</div>
    <div class="acoes duas" style="margin-top:0"><button class="btn ama" type="button" data-a="deposito" data-v="1">${ic('mais')} Guardar</button>
    <button class="btn" type="button" data-a="deposito" data-v="-1">${ic('menos')} Retirar</button></div>
    <div class="secao"><h2>Histórico</h2><button data-a="editarSonho">Editar sonho</button></div>
    ${deps.length ? `<div class="lista historico">${deps.map(d => `<div class="item">${quad(d.valor >= 0 ? 'mais' : 'menos', d.valor >= 0 ? (s.cor || CORES[0]) : '#E6E4DC')}
      <div><div class="t">${esc(d.nota || (d.valor >= 0 ? 'Guardado' : 'Retirado'))}</div><div class="s">${esc(dataCurta(d.data))}${d.quem ? ' · ' + esc(nomeQuem(d.quem)) : ''}</div></div>
      <div class="v${d.valor >= 0 ? ' mais' : ''}">${d.valor >= 0 ? '+' : '−'} ${fmt(Math.abs(d.valor))}<button type="button" data-a="apagarDep" data-id="${esc(d.id)}" style="display:block;margin-left:auto;border:0;background:none;color:var(--mute);font-size:12px;padding:4px 0;cursor:pointer">apagar</button></div></div>`).join('')}</div>`
      : `<div class="lista vazio"><b>Nenhum valor ainda</b>Toque em Guardar quando separar dinheiro para este sonho.</div>`}`);
  acoes.editarSonho = () => formSonho(id);
  acoes.deposito = ds => formDeposito(id, Number(ds.v));
  acoes.apagarDep = ds => confirmar('Apagar este valor?', 'Ele sai do total do sonho.', 'Apagar', () => { excluir('depositos', ds.id); render(); abrirSonho(id); });
}

function formDeposito(sonhoId, sinal) {
  const s = pega('sonhos', sonhoId);
  abrir(`<form><h2>${sinal > 0 ? 'Guardar em' : 'Retirar de'} ${esc(s.nome)}</h2>
    ${campo('Valor', inValor('valor', 0))}
    <div class="lado">${campo('Data', `<input class="in" type="date" name="data" value="${hoje()}" required>`)}
    <label class="campo"><span>Quem</span><select class="in" name="quem">${quemOpcoes().map(([v, t]) => `<option value="${v}"${v === (st.perfil.eu || 'juan') ? ' selected' : ''}>${esc(t)}</option>`).join('')}</select></label></div>
    ${campo('Observação (opcional)', `<input class="in" name="nota" autocomplete="off" placeholder="${sinal > 0 ? 'Ex.: sobra de dezembro' : 'Ex.: pagamento da passagem'}">`)}
    <div class="acoes"><button class="btn ${sinal > 0 ? 'ama' : 'pri'} cheio">${sinal > 0 ? 'Guardar' : 'Retirar'}</button></div></form>`, {
    montar: c => c.querySelector('[name=valor]').focus(),
    enviar: f => {
      const v = lerValor(f, 'valor'); if (v == null) return;
      gravar('depositos', { sonhoId, valor: v * sinal, data: f.elements.data.value || hoje(), quem: f.elements.quem.value, nota: f.elements.nota.value.trim() });
      aviso(sinal > 0 ? 'Guardado' : 'Retirado'); render(); abrirSonho(sonhoId);
    }
  });
}

/* ---------- exportar e importar ---------- */
const contar = () => COLECOES.map(c => vivos(c).length);
function dataHora(ms) { return ms ? new Date(ms).toLocaleString('pt-BR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : 'nunca'; }
function abrirDados() {
  const [g, a, l, s, d] = contar();
  const temExemplo = COLECOES.some(c => vivos(c).some(r => r.id.startsWith('ex-')));
  abrir(`<h2>Dados</h2>
    <div class="caixa"><p>Neste celular</p><p style="color:var(--ink);font-weight:600">${g} lançamentos · ${a} assinaturas · ${l} itens · ${s} sonhos · ${d} valores guardados</p></div>
    <label class="campo"><span>Este celular é do</span>${seg('eu', [['juan', st.perfil.nomes.juan], ['maicon', st.perfil.nomes.maicon]], st.perfil.eu || 'juan')}</label>
    <div class="caixa"><p><b style="color:var(--ink)">Exportar</b> gera um arquivo com tudo deste celular. Mande para o outro pelo WhatsApp.</p><p>Última exportação: ${esc(dataHora(st.ultimaExportacao))}</p>
    <button class="btn ama cheio" type="button" data-a="exportar" style="margin-top:8px">${ic('subir')} Exportar atualização</button></div>
    <div class="caixa"><p><b style="color:var(--ink)">Importar</b> lê o arquivo do outro celular, adiciona o que falta e mantém a edição mais recente de cada coisa.</p><p>Última importação: ${esc(dataHora(st.ultimaImportacao))}</p>
    <button class="btn pri cheio" type="button" data-a="importar" style="margin-top:8px">${ic('baixar')} Importar atualização</button>
    <button class="btn cheio" type="button" data-a="colar" style="margin-top:8px;background:transparent">Colar texto da atualização</button></div>
    ${temExemplo ? `<button class="btn perigo cheio" type="button" data-a="tirarExemplos">Apagar dados de exemplo</button>` : ''}`);
  acoes.aoMudarSeg = (c, v) => { if (c === 'eu') { st.perfil.eu = v; salvar(); render(); } };
}
function pacote() {
  return { app: APP_ID, versao: 1, exportadoEm: new Date().toISOString(), de: nomeQuem(st.perfil.eu) || '', dados: st.dados };
}
async function exportar() {
  const texto = JSON.stringify(pacote());
  const d = new Date();
  const nome = `casa-em-dia-${iso(d)}-${p2(d.getHours())}${p2(d.getMinutes())}.json`;
  let compartilhou = false;
  try {
    const arq = new File([texto], nome, { type: 'application/json' });
    if (navigator.canShare && navigator.canShare({ files: [arq] })) { await navigator.share({ files: [arq], title: 'Atualização do Casa em Dia' }); compartilhou = true; }
  } catch (e) { if (e && e.name === 'AbortError') return; }
  if (!compartilhou) {
    try {
      const url = URL.createObjectURL(new Blob([texto], { type: 'application/json' }));
      const a = document.createElement('a'); a.href = url; a.download = nome; document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 5000);
    } catch (e) { /* segue para o texto */ }
  }
  st.ultimaExportacao = Date.now(); salvar();
  abrir(`<h2>Atualização pronta</h2>
    <p class="sub">${compartilhou ? 'Arquivo enviado. Do outro lado, é só tocar em Importar.' : `O arquivo ${esc(nome)} foi baixado. Se não apareceu, copie o texto abaixo e mande pelo WhatsApp.`}</p>
    <textarea class="in" readonly id="txtExport">${esc(texto)}</textarea>
    <div class="acoes"><button class="btn ama cheio" type="button" data-a="copiar">Copiar texto</button><button class="btn cheio" type="button" data-a="fechar">Pronto</button></div>`);
  acoes.copiar = async () => {
    const t = $('#txtExport');
    try { await navigator.clipboard.writeText(t.value); aviso('Texto copiado'); }
    catch (e) { t.focus(); t.select(); try { document.execCommand('copy'); aviso('Texto copiado'); } catch (e2) { aviso('Selecione e copie o texto'); } }
  };
}
function importarTexto(texto) {
  let arquivo;
  try { arquivo = lerArquivo(texto); } catch (e) { aviso(e.message); return; }
  const { dados, resumo } = mesclar(st.dados, arquivo.dados);
  st.dados = dados; st.ultimaImportacao = Date.now(); salvar(); render();
  const nada = !resumo.novos && !resumo.atualizados && !resumo.removidos;
  abrir(`<h2>${nada ? 'Vocês já estavam iguais' : 'Atualização importada'}</h2>
    <p class="sub">${arquivo.de ? `Do celular de ${esc(arquivo.de)}, ` : ''}exportada em ${esc(new Date(arquivo.exportadoEm).toLocaleString('pt-BR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }))}.</p>
    <div class="caixa resumo"><div><b>${resumo.novos}</b><span>novos</span></div><div><b>${resumo.atualizados}</b><span>atualizados</span></div><div><b>${resumo.removidos}</b><span>apagados</span></div></div>
    <p class="nota">${resumo.iguais === 1 ? '1 registro já estava igual e ficou' : `${resumo.iguais} registros já estavam iguais e ficaram`} como estava${resumo.iguais === 1 ? '' : 'm'}.${resumo.ignorados ? (resumo.ignorados === 1 ? ' 1 linha com defeito foi ignorada.' : ` ${resumo.ignorados} linhas com defeito foram ignoradas.`) : ''}</p>
    <div class="acoes"><button class="btn pri cheio" type="button" data-a="fechar">Pronto</button></div>`);
}
$('#arquivo').addEventListener('change', e => {
  const f = e.target.files[0]; e.target.value = '';
  if (!f) return;
  const leitor = new FileReader();
  leitor.onload = () => importarTexto(String(leitor.result));
  leitor.onerror = () => aviso('Não consegui ler o arquivo.');
  leitor.readAsText(f);
});
function colar() {
  abrir(`<form><h2>Colar atualização</h2><p class="sub">Cole aqui o texto que veio do outro celular.</p>
    <textarea class="in" name="texto" placeholder='{"app":"casa-em-dia", ...}'></textarea>
    <div class="acoes"><button class="btn pri cheio">Importar</button></div></form>`, {
    montar: c => c.querySelector('textarea').focus(),
    enviar: f => { const t = f.elements.texto.value.trim(); if (t) importarTexto(t); }
  });
}

/* ---------- boas-vindas e exemplos ---------- */
function exemplos() {
  const agora = Date.now(), d = new Date();
  const dia = n => { const x = new Date(d.getFullYear(), d.getMonth(), Math.max(1, d.getDate() - n)); return iso(x); };
  let k = 0;
  const r = o => ({ ...o, id: `ex-${(k++).toString(36)}-${agora.toString(36)}`, criadoEm: agora - 9e8, editadoEm: agora, excluido: false });
  const G = [
    ['entrada', 520000, 'Salário', 'salario', 9, 'juan'], ['entrada', 430000, 'Salário', 'salario', 9, 'maicon'], ['entrada', 85000, 'Identidade visual', 'freela', 3, 'juan'],
    ['saida', 41260, 'Compra do mês', 'mercado', 8, 'ambos'], ['saida', 8790, 'Feira', 'mercado', 1, 'maicon'], ['saida', 18900, 'Conta de luz', 'contas', 6, 'juan'],
    ['saida', 12000, 'Internet', 'contas', 6, 'maicon'], ['saida', 6450, 'Pizza de sexta', 'alimentacao', 2, 'juan'], ['saida', 9000, 'Gasolina', 'transporte', 4, 'maicon'],
    ['saida', 4590, 'Farmácia', 'saude', 5, 'juan'], ['saida', 7000, 'Cinema', 'lazer', 0, 'ambos'], ['saida', 3290, 'Produtos de limpeza', 'casa', 3, 'maicon']
  ].map(([tipo, valor, descricao, categoria, n, quem]) => r({ tipo, valor, descricao, categoria, data: dia(n), quem }));
  const A = [['Streaming de séries', 5590, 15, 'Nubank', 'juan'], ['Música', 2190, (d.getDate() + 2) % 28 + 1, 'Nubank', 'maicon'], ['Academia', 11990, 5, 'Inter', 'maicon'], ['Nuvem de fotos', 990, (d.getDate() + 5) % 28 + 1, 'Nubank', 'juan']]
    .map(([nome, valor, dia, cartao, quem]) => r({ nome, valor, dia, cartao, quem, ativa: true }));
  const L = [['Café', '2 pacotes', 'mercado'], ['Arroz', '5 kg', 'mercado'], ['Leite', '6 caixas', 'mercado'], ['Banana', '1 cacho', 'mercado'], ['Detergente', '', 'limpeza'], ['Papel higiênico', '1 fardo', 'limpeza'], ['Lâmpada da sala', '', 'casa']]
    .map(([nome, qtd, grupo]) => r({ nome, qtd, grupo, comprado: false, compradoEm: null }));
  const S = [r({ nome: 'Viagem de fim de ano', meta: 800000, cor: '#F5C84A' }), r({ nome: 'Reserva de emergência', meta: 1500000, cor: '#A9D1BF' }), r({ nome: 'Sofá novo', meta: 0, cor: '#F2B08F' })];
  const D = [[S[0], 150000, 40], [S[0], 120000, 10], [S[1], 300000, 60], [S[1], 50000, 5], [S[2], 40000, 2]]
    .map(([s, valor, n]) => r({ sonhoId: s.id, valor, data: iso(new Date(d.getFullYear(), d.getMonth(), d.getDate() - n)), quem: 'ambos', nota: '' }));
  st.dados.gastos.push(...G); st.dados.assinaturas.push(...A); st.dados.lista.push(...L); st.dados.sonhos.push(...S); st.dados.depositos.push(...D);
  salvar();
}
function boasVindas() {
  abrir(`<form><h2>Bem-vindos ao Casa em Dia</h2><p class="sub">Gastos, assinaturas, lista da casa e sonhos, num lugar só. Os dados ficam neste celular, e vocês trocam atualizações pelo botão Dados.</p>
    <label class="campo"><span>Este celular é do</span>${seg('eu', [['juan', 'Juan'], ['maicon', 'Maicon']], 'juan')}</label>
    <div class="acoes"><button class="btn pri cheio">Começar</button><button class="btn cheio" type="button" data-a="comExemplos">Ver com dados de exemplo</button></div></form>`, {
    enviar: f => { st.perfil.eu = f.elements.eu.value; salvar(); fechar(); render(); }
  });
  acoes.comExemplos = () => { st.perfil.eu = corpo.querySelector('[name=eu]').value; exemplos(); fechar(); render(); aviso('Exemplos carregados. Dá para apagar em Dados.'); };
}

/* ---------- ações (cliques) ---------- */
const acoes = {
  fechar,
  seg: ds => {
    const area = corpo.querySelector(`[data-grupo="${ds.campo}"]`);
    if (area) area.querySelectorAll('[data-a=seg]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.v === ds.v)));
    const inp = corpo.querySelector(`input[name="${ds.campo}"]`); if (inp) inp.value = ds.v;
    if (acoes.aoMudarSeg) acoes.aoMudarSeg(ds.campo, ds.v);
  },
  mes: ds => { const d = dataLocal(mesAtual + '-01'); d.setMonth(d.getMonth() + Number(ds.d)); mesAtual = iso(d).slice(0, 7); render(); },
  filtro: ds => { filtro[ds.g] = ds.v; render(); },
  grupo: ds => { grupoLista = ds.v; render(); },
  novoGasto: () => formGasto(),
  editarGasto: ds => formGasto(ds.id),
  editarAssinatura: ds => formAssinatura(ds.id),
  editarItem: ds => formItem(ds.id),
  marcar: ds => marcarComprado(ds.id),
  limparComprados: () => confirmar('Limpar comprados?', `Os itens marcados em ${GRUPOS.find(g => g.id === grupoLista).nome.toLowerCase()} saem da lista.`, 'Limpar', () => {
    vivos('lista').filter(i => i.grupo === grupoLista && i.comprado).forEach(i => excluir('lista', i.id)); render();
  }),
  abrirSonho: ds => abrirSonho(ds.id),
  exportar: () => exportar(),
  importar: () => $('#arquivo').click(),
  colar: () => colar(),
  tirarExemplos: () => confirmar('Apagar exemplos?', 'Só os dados de exemplo saem. O que vocês lançaram fica.', 'Apagar', () => {
    COLECOES.forEach(c => vivos(c).filter(r => r.id.startsWith('ex-')).forEach(r => excluir(c, r.id))); render(); aviso('Exemplos apagados');
  })
};
function clique(e) {
  const b = e.target.closest('[data-a]'); if (!b) return;
  const f = acoes[b.dataset.a]; if (!f) return;
  e.preventDefault(); f(b.dataset, b, e);
}
const limparGanchos = () => { acoes.aoMudarSeg = null; };
tela.addEventListener('click', clique);
corpo.addEventListener('click', clique);
$('#btnDados').addEventListener('click', () => { limparGanchos(); abrirDados(); });
$('#fab').addEventListener('click', () => {
  limparGanchos();
  if (vista === 'assinaturas') formAssinatura();
  else if (vista === 'lista') formItem();
  else if (vista === 'sonhos') formSonho();
  else formGasto();
});

/* ---------- início ---------- */
rota();
if (!st.perfil.eu) boasVindas();
try {
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
} catch (e) { /* o app funciona sem modo offline */ }
}
