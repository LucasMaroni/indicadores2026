/* Desenha o painel a partir de dados.js (gerado por gerar_dados.py). Nenhum número é escrito aqui: sem dado, a tela diz o que falta. */
(function () {
  "use strict";
  const $ = id => document.getElementById(id);
  const D = window.DADOS;
  if (!D) {
    $("titulo").textContent = "Ainda não há dados";
    $("subtitulo").textContent = "Rode o Atualizar painel.bat, na pasta do projeto, e abra esta página de novo.";
    return;
  }

  /* ───────── Ajudantes ───────── */
  // Todo texto entra como texto, nunca como HTML: os nomes vêm das planilhas
  function el(tag, props, ...filhos) {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(props || {})) {
      if (v == null || v === false) continue;
      if (k === "ao") for (const [ev, f] of Object.entries(v)) e.addEventListener(ev, f);
      else if (k === "estilo") Object.assign(e.style, v);
      else e.setAttribute(k, v === true ? "" : v);
    }
    e.append(...filhos.flat().filter(f => f != null && f !== false));
    return e;
  }
  const NOMES = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
  const LONGOS = ["Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho", "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"];
  const mesLongo = m => LONGOS[+m.slice(5) - 1] + " de " + m.slice(0, 4);
  const mesCurto = m => NOMES[+m.slice(5) - 1];
  const mesAno = m => mesCurto(m) + "/" + m.slice(0, 4);
  const n = (v, casas = 0) => v.toLocaleString("pt-BR", { minimumFractionDigits: casas, maximumFractionDigits: casas });
  const valor = (i, v, casas = i.casas || 0) => i.un === "R$" ? "R$ " + n(v, casas) : n(v, casas) + " " + (i.un === "dias" && n(v, casas) === "1" ? "dia" : i.un);

  // "Custo médio de manutenção" vira "Custo Médio de Manutenção"
  const titulo = t => t.split(" ").map((p, k) => k && /^(a|e|o|as|os|de|da|do|das|dos|em|por)$/.test(p) ? p : p[0].toUpperCase() + p.slice(1)).join(" ");
  D.departamentos.forEach(d => d.indicadores.forEach(i => { i.nome = titulo(i.nome); }));

  /* ───────── Situação de cada indicador ───────── */
  const temBase = i => Array.isArray(i.serie);
  const doMes = (i, m) => m === "geral" ? i.geral || null : temBase(i) ? i.serie.find(s => s.mes === m && s.v != null && s.comparavel) : null;
  const comparaveis = i => i.serie.filter(s => s.comparavel && s.v != null && (i.soma_parciais || !s.parcial));
  function situacao(i, s) {
    if (i.meta.valor == null) return null;   // sem meta: nenhum selo no contêiner
    const ok = i.sentido === "maior" ? s.v >= i.meta.valor : s.v <= i.meta.valor;
    return ok ? ["Dentro da meta", "selo--ok"] : ["Fora da meta", "selo--fora"];
  }

  const todos = D.departamentos.flatMap(d => d.indicadores);
  const mesesDe = l => [...new Set(l.filter(temBase).flatMap(i => i.serie.filter(s => s.comparavel).map(s => s.mes)))].sort();
  // Na visão geral só entram meses em que os departamentos podem ser comparados entre si
  const mesesDaTela = tela => { const d = D.departamentos.find(x => x.id === tela); return d ? mesesDe(d.indicadores) : mesesDe(todos).filter(m => m >= D.desde); };
  // Abre sempre no Geral; os meses são escolhidos só na barra de meses
  const estado = { tela: "geral", mes: "geral" };

  /* ───────── Dica (igual à do Portal) ─────────
     Uma só para a tela inteira: todo elemento com data-dica participa. Quem está em "cartoes" mostra um cartão
     com os dados em linhas; nas barras ele fica parado ao lado da barra, sem cobrir o valor dela. */
  const cartoes = new WeakMap();
  let alvoDica = null;
  const dica = $("dica");
  const escondeDica = () => { dica.hidden = true; alvoDica = null; };
  document.addEventListener("pointermove", ev => {
    const alvo = ev.pointerType !== "touch" && ev.target.closest && ev.target.closest("[data-dica]");
    if (!alvo) { escondeDica(); return; }
    if (alvo !== alvoDica) {
      const cartao = cartoes.get(alvo);
      dica.classList.toggle("dica--cartao", !!cartao);
      dica.replaceChildren(...(cartao ? cartao() : [alvo.dataset.dica]));
      dica.hidden = false; alvoDica = alvo;
    }
    const barra = cartoes.has(alvo) && alvo.querySelector(".coluna__barra");
    if (barra) {
      const b = barra.getBoundingClientRect(), g = alvo.getBoundingClientRect(), L = dica.offsetWidth, A = dica.offsetHeight;
      const deitada = alvo.closest(".grafico--deitado");
      const direita = deitada ? alvo.querySelector(".coluna__valor").getBoundingClientRect().right + 16 : b.right + 28, esquerda = (deitada ? g.left - 12 : b.left - 28) - L;
      const lado = direita + L <= innerWidth - 8 ? direita : esquerda;
      dica.style.transform = "translate(" + Math.max(8, lado) + "px, " + Math.max(8, Math.min(g.top + g.height / 2 - A / 2, innerHeight - A - 8)) + "px)";
      return;
    }
    const x = Math.min(ev.clientX + 12, innerWidth - dica.offsetWidth - 8), y = Math.max(ev.clientY - dica.offsetHeight - 10, 8);
    dica.style.transform = "translate(" + Math.max(8, x) + "px, " + y + "px)";
  });
  document.addEventListener("pointerleave", escondeDica);

  /* ───────── Ícones (Layout-Indicadores-Manutencao.md, seção 6) ───────── */
  const ICONES = {
    fechar: ["M6 6l12 12M18 6L6 18"],
    calculo: ["M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17z", "M12 11.2v5", "M12 7.8v.1"],
    custo: ["M5 19v-5M9.7 19V9.5M14.3 19V5M19 19v-7"],
    tempo: ["M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16z", "M12 7.6V12l3 1.9"],
  };
  function icone(nome) {
    const NS = "http://www.w3.org/2000/svg", s = document.createElementNS(NS, "svg");
    s.setAttribute("viewBox", "0 0 24 24"); s.setAttribute("aria-hidden", "true"); s.setAttribute("class", "icone");
    for (const d of ICONES[nome]) { const c = document.createElementNS(NS, "path"); c.setAttribute("d", d); s.append(c); }
    return s;
  }

  /* ───────── Entrada (mesmo efeito do Portal: indicadores.js) ─────────
     O número sobe em contagem a partir do ÚLTIMO valor mostrado naquele lugar, e as barras crescem só no primeiro
     desenho de cada departamento. Quem pediu menos movimento ao Windows vê o valor final direto. */
  const menosMovimento = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  const ultimoValor = new Map(), barrasAnimadas = new Set();
  let contagens = [];
  function contando(chave, alvo, texto) {
    const de = ultimoValor.has(chave) ? ultimoValor.get(chave) : 0, parado = de === alvo || menosMovimento();
    ultimoValor.set(chave, alvo);
    const no = document.createTextNode(texto(parado ? alvo : de));
    if (!parado) contagens.push({ no, pinta: k => { no.data = texto(k === 1 ? alvo : de + (alvo - de) * k); } });
    return no;
  }
  function animarNumeros() {
    const l = contagens, DUR = 1100, t0 = performance.now();
    contagens = [];
    let acabou = false;
    // Garantia: mesmo que o navegador pare de desenhar (aba em segundo plano), o valor final sempre aparece
    if (l.length) setTimeout(() => { acabou = true; l.forEach(c => c.pinta(1)); }, DUR + 100);
    if (l.length) (function passo(agora) {
      if (acabou) return;
      const t = Math.min(1, Math.max(0, (agora - t0) / DUR)), k = 1 - Math.pow(1 - t, 3);
      l.forEach(c => c.pinta(k));
      if (t < 1 && l[0].no.isConnected) requestAnimationFrame(passo);
    })(t0);
  }

  /* ───────── Peças ───────── */
  const parte = (i, s) => (i.un === "R$" ? "R$ " + n(s.num) : n(s.num) + " " + i.un) + " ÷ " + n(s.den) + " " + i.partes[1];

  const por = i => "por " + (i.por || "veículo"), rotuloDivisor = i => i.por ? i.partes[1][0].toUpperCase() + i.partes[1].slice(1) : "Veículos";

  // "nov/2026" ou, no filtro GERAL, "jul a nov/2026"
  const periodo = (i, mes = estado.mes) => mes !== "geral" ? mesAno(mes) : i.geral ? mesCurto(i.geral.de) + " a " + mesAno(i.geral.ate) : "todos os meses";

  // Cartão da dica: mês, resultado, comparação e as linhas da conta
  function cartaoDica(i, s) {
    const porMes = s.por_mes ? ", média por mês" : "", reais = v => "R$ " + n(v);
    const linha = (tipo, t, v) => el("div", { class: "dica__" + tipo }, el("dt", null, t), el("dd", null, v));
    return [
      el("p", { class: "dica__titulo" }, s.mes === "geral" ? periodo(i) : mesLongo(s.mes)),
      el("p", { class: "dica__valor" }, valor(i, s.v)),
      s.mes === "geral" ? null : s.parcial ? el("p", { class: "ind__comp" }, "Mês parcial, com dados " + s.parcial) : comparacao(i, s),
      el("dl", { class: "dica__linhas" }, (s.grupos || []).map(([g, v]) => linha("grupo", g, reais(v))),
        linha("total", i.partes[0] + porMes, i.un === "R$" ? reais(s.num) : n(s.num) + " " + i.un), linha("qtd", rotuloDivisor(i) + porMes, n(s.den))),
    ].filter(Boolean);
  }
  function comCartao(e, i, s) { if (s) { e.dataset.dica = ""; cartoes.set(e, () => cartaoDica(i, s)); } return e; }

  function graficoMeses(i, dep, anima) {
    const l = i.serie.filter(s => s.comparavel && s.v != null), meta = i.meta.valor;
    const topo = Math.max(...l.map(s => s.v), meta || 0);   // a linha da meta sempre cabe no gráfico
    const deitado = i.un === "R$";   // custo: barras na horizontal; dias: na vertical
    const cols = l.map(s => {
      const atual = s.mes === estado.mes;   // a barra só abre a lista do mês dela: quem filtra é a barra de meses
      return comCartao(el("button", {
        class: "coluna", style: "--v:" + (topo ? s.v / topo : 0), type: "button", "aria-current": atual && "true",
        "aria-label": mesAno(s.mes) + ": " + valor(i, s.v) + ". " + parte(i, s) + (s.parcial ? ". Mês parcial" : ""),
        ao: { click: () => abrirLista(i, dep, "valor", null, s.mes) },
      },
        el("span", { class: "coluna__valor" }, n(s.v, i.casas || 0)),
        el("span", { class: "coluna__barra" }),
        el("span", { class: "coluna__mes" }, mesCurto(s.mes))), i, s);
    });
    return el("div", { class: "grafico" + (deitado ? " grafico--deitado" : "") + (meta != null && l.length > 3 ? " grafico--margem" : ""), role: "group", "aria-label": i.nome + " por mês, em " + i.un + " " + por(i) },
      el("div", { class: "grade", "aria-hidden": "true" }, [25, 50, 75, 100].map(y => el("span", { style: "--y:" + y + "%" }))),
      el("div", { class: "colunas" + (anima ? " colunas--anima" : "") }, cols),
      meta != null && !deitado && el("div", { class: "linha-meta", "aria-hidden": "true" }, el("span", { style: "--v:" + meta / topo }, el("b", null, "Meta: " + n(meta, i.casas || 0)))));
  }

  function comparacao(i, s) {
    const l = i.serie.filter(x => x.comparavel && x.v != null && x.mes < s.mes), a = l[l.length - 1];
    if (!a || !a.v) return null;
    const p = (s.v / a.v - 1) * 100, r = Math.round(p);
    if (!r) return el("p", { class: "ind__comp" }, "Igual a " + mesAno(a.mes));
    const bom = (r < 0) === (i.sentido === "menor");
    return el("p", { class: "ind__comp ind__comp--" + (bom ? "bom" : "ruim") }, el("b", null, (r < 0 ? "▼ " : "▲ ") + n(Math.abs(r)) + "%"), " em relação a " + mesAno(a.mes));
  }

  function cartaoComDados(i, dep, anima) {
    const conta = (lugar, v, texto) => contando(dep.id + "|" + i.id + "|" + lugar, v, texto), reais = v => "R$ " + n(v);
    const s = doMes(i, estado.mes);
    const selo = s ? situacao(i, s) : null;
    const porMes = s && s.por_mes ? ", média por mês" : "";
    // Todo número abre a lista do que está por trás dele, como no Portal
    const fato = (t, v, qual, grupo) => el("button", { class: "fato fato--" + (grupo ? "grupo" : qual === "qtd" ? "qtd" : "total"), type: "button", "aria-label": "Ver a lista: " + i.nome + ", " + t, "data-dica": "Clique para ver " + (qual === "qtd" ? "a lista de " + i.partes[1] : i.un === "R$" ? i.conta ? "as notas" : "o custo por O.S." : i.por === "nota" ? "os dias de cada nota" : "os dias de cada O.S."), ao: { click: () => abrirLista(i, dep, qual, grupo) } },
      el("span", { class: "fato__nome" }, t), el("span", { class: "fato__valor" }, v));
    const antigo = temBase(i) && i.serie.some(x => x.mes === estado.mes && !x.comparavel);
    return el("article", { class: "cartao ind", "aria-label": i.nome, "data-ind": i.id },
      el("header", { class: "ind__topo" }, el("span", { class: "circulo" }, icone(i.un === "R$" ? "custo" : "tempo")), el("h2", { class: "cartao__nome" }, i.nome)),
      el("div", { class: "ind__corpo" },
        el("div", { class: "ind__numeros" },
          s ? el("button", { class: "ind__valor", type: "button", "aria-label": "Ver a lista: " + i.nome + ", " + valor(i, s.v), "data-dica": parte(i, s) + " · clique para ver a lista", ao: { click: () => abrirLista(i, dep, "valor") } }, conta("valor", s.v, v => valor(i, v)))
            : el("p", { class: "ind__vazio" }, "Sem dado em " + periodo(i) + ". " + (antigo ? "Este indicador só é comparável a partir de " + mesAno(D.desde) + "." : i.sem_dado || "O relatório 141 desta pasta vai até " + D.cobertura["141"] + ".")),
          s && s.mes !== "geral" && (s.parcial ? el("p", { class: "ind__comp" }, "Mês parcial, com dados " + s.parcial) : comparacao(i, s)),
          s && el("span", { class: "folga", "aria-hidden": "true" }),
          s && el("div", { class: "ind__fatos" },
            s.grupos && s.grupos.map(([g, v]) => fato(g, conta(g, v, reais), "valor", g)),
            fato(i.partes[0] + porMes, conta("num", s.num, i.un === "R$" ? reais : v => n(v) + " " + i.un), "valor"),
            fato(rotuloDivisor(i) + porMes, conta("den", s.den, v => n(v)), "qtd")),
          !/valor a informar$/i.test(i.meta.txt) && el("p", { class: "ind__meta" }, el("span", null, "Meta 2027: " + i.meta.txt), selo && el("span", { class: "selo " + selo[1] }, selo[0]))),
        graficoMeses(i, dep, anima),
        el("button", { class: "calculo", type: "button", "aria-label": "Como é calculado: " + i.nome, ao: { click: () => abrir(i, dep) } }, icone("calculo"), "Como é calculado")));
  }

  const SITUACAO_BASE = { pronta: ["Em uso", "selo--ok"], existe: ["Existe, falta trazer", "selo--aviso"], parcial: ["Incompleta", "selo--aviso"], falta: ["Falta", "selo--fora"] };

  function cartaoEspera(i, dep) {
    const f = D.fontes[i.fonte];
    return el("button", { class: "cartao espera", type: "button", "aria-label": "O que falta: " + i.nome, "data-dica": "Clique para ver o que falta", ao: { click: () => abrir(i, dep) } },
      el("span", { class: "cartao__nome" }, i.nome),
      i.meta.txt && !/valor a informar$/i.test(i.meta.txt) && el("span", { class: "espera__linha" }, "Meta 2027: ", el("b", null, i.meta.txt)),
      el("span", { class: "espera__linha" }, "Falta: ", el("b", null, f.nome)));
  }

  /* ───────── Detalhe ───────── */
  const caixa = $("detalhe");
  // Simples de propósito: a regra em uma frase, a conta com números reais e as tarefas que entraram
  function conta(i, s) {
    const reais = v => "R$ " + n(v), num = v => i.un === "R$" ? reais(v) : n(v) + " " + i.un;
    const termo = (v, nome, cor) => el("div", { class: "termo" + (cor ? " termo--" + cor : "") }, el("b", null, v), el("span", null, nome)), sinal = x => el("i", null, x);
    return [
      s.grupos && el("div", { class: "conta" }, s.grupos.flatMap(([g, v], k) => [k > 0 && sinal("+"), termo(reais(v), g)]), sinal("="), termo(num(s.num), i.partes[0], "total")),
      el("div", { class: "conta" }, termo(num(s.num), i.partes[0]), sinal("÷"), termo(n(s.den), rotuloDivisor(i)), sinal("="), termo(valor(i, s.v), "Resultado", "final")),
    ];
  }
  function abrir(i, dep) {
    const f = D.fontes[i.fonte], bloco = (t, ...c) => [el("h3", null, t), ...c], meses = temBase(i) ? comparaveis(i) : [];
    const botao = (classe, ...c) => el("button", { class: classe, type: "button", ao: { click: () => caixa.close() } }, ...c), partes = [];
    if (temBase(i)) {
      // O exemplo é o que está na tela. Sem dado no mês, ou no Geral feito pela média dos meses, usa o último mês fechado
      const tela = doMes(i, estado.mes), s = tela && !tela.por_mes ? tela : meses[meses.length - 1];
      partes.push(el("p", { class: "calc__regra" }, i.simples),
        bloco("Exemplo real: " + periodo(i, s.mes) + (s.parcial ? " (" + s.parcial + ")" : ""), ...conta(i, s)));
      if (tela && tela.por_mes) partes.push(bloco("Geral: média dos " + meses.length + " meses", el("p", null, "(" + meses.map(x => n(x.v, i.casas || 0)).join(" + ") + ") ÷ " + meses.length + " = ", el("b", null, valor(i, tela.v)))));
      // Sempre todas as tarefas do indicador, mesmo a que não teve nota no mês
      const doExemplo = i.conta && new Map(i.conta[s.mes].entram.map(r => [r[0], r[2]])), tarefas = i.conta && [...new Set([...i.conta.geral.entram.map(r => r[0]), ...doExemplo.keys()])].map(t => [t, doExemplo.get(t) || 0]);
      if (tarefas) partes.push(bloco("Tarefas consideradas", el("table", { class: "calc__tarefas" },
        el("tbody", null, tarefas.map(r => el("tr", null, el("td", null, r[0]), el("td", { class: "num" }, "R$ " + n(r[1]))))),
        el("tfoot", null, el("tr", null, el("td", null, i.partes[0]), el("td", { class: "num" }, "R$ " + n(s.num)))))));
      partes.push(bloco("Não entra", el("p", null, i.nao_entra)));
    } else {
      partes.push(bloco("Cálculo", el("p", null, i.formula + ".")), bloco("Meta 2027", el("p", null, i.meta.txt)),
        bloco("Base que falta", el("p", null, f.nome)), bloco("O que precisa vir", el("p", null, f.precisa)),
        bloco("O que existe hoje", el("p", null, f.hoje)), bloco("Com quem falar", el("p", null, f.quem)));
    }
    caixa.replaceChildren(
      el("header", null, el("div", null, el("h2", { id: "detalhe-titulo" }, i.nome), el("p", null, (temBase(i) ? "Como é calculado · " : "O que falta · ") + dep.nome)), botao("fechar", icone("fechar"), "Fechar")),
      el("div", { class: "calc__corpo", tabindex: "0" }, partes.flat().filter(Boolean)),
      el("footer", null, botao("fechar fechar--principal", "Entendi"), botao("fechar", "Fechar")));
    caixa.showModal();
  }
  caixa.addEventListener("click", e => { if (e.target === caixa) caixa.close(); });

  /* ───────── Lista por trás do número ─────────
     Um arquivo por departamento (casos/<departamento>.js), lido no primeiro clique. */
  const lista = $("lista"), lidos = new Map(), PAGINA = 200;
  const semAcento = v => String(v).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  function lerCasos(dep) {
    if (!lidos.has(dep)) lidos.set(dep, new Promise((ok, erro) => {
      const falhou = () => { lidos.delete(dep); erro(new Error("lista")); };
      document.head.append(el("script", { src: "casos/" + dep + ".js", ao: { load: () => window.CASOS && window.CASOS[dep] ? ok(window.CASOS[dep]) : falhou(), error: falhou } }));
    }));
    return lidos.get(dep);
  }
  const quando = v => !v ? "Em aberto" : v.slice(8, 10) + "/" + v.slice(5, 7) + "/" + v.slice(0, 4) + v.slice(10);
  const celula = (tipo, v) => tipo === "R$" ? "R$ " + n(v, 2) : tipo === "dias" ? n(v, 1) : tipo === "num" ? n(v) : tipo === "data" ? quando(v) : tipo === "mes" ? mesAno(v) : v || "–";
  const numerica = tipo => ["R$", "dias", "num"].includes(tipo);

  async function abrirLista(i, dep, qual, grupo, mes = estado.mes) {
    escondeDica();
    const cabeca = (sub) => el("header", { class: "janela__topo" }, el("div", null, el("h2", { id: "lista-titulo" }, i.nome + (grupo ? " · " + grupo : "")), el("p", { class: "janela__sub" }, sub)),
      el("button", { class: "fechar", type: "button", ao: { click: () => lista.close() } }, "Fechar"));
    const base = dep.nome + " · " + periodo(i, mes), geral = mes === "geral";
    const mostrar = (...partes) => { lista.replaceChildren(...partes); if (!lista.open) lista.showModal(); };
    mostrar(cabeca(base + " · carregando…"));
    let c;
    try { c = (await lerCasos(dep.id))[i.id][qual]; }
    catch (e) { mostrar(cabeca(base), el("p", null, "A lista não foi encontrada. Rode o Atualizar painel.bat e abra a página de novo.")); return; }
    if (!lista.open) return;                      // fechou antes de terminar de ler
    const col = [["Mês", "mes"], ...c.col], colTipo = col.findIndex(x => x[0] === "Tipo"), ultima = col.length - 1, tipoSoma = col[ultima][1];
    const linhas = c.l.filter(l => (geral ? l[0] >= i.geral.de && l[0] <= i.geral.ate : l[0] === mes) && (!grupo || l[colTipo] === grupo));
    const busca = linhas.map(l => semAcento(l.map((v, k) => celula(col[k][1], v)).join(" ")));
    const visiveis = col.map((_, k) => k).filter(k => k || (geral && !col.some(x => x[1] === "data")));
    let ordem = { k: ultima, desc: true }, limite = PAGINA, termo = "";
    const oQue = q => n(q) + " " + (qual === "qtd" && i.un === "R$" && !i.conta ? (q === 1 ? "veículo" : geral ? "veículos, contados em cada mês" : "veículos") : i.conta && qual === "valor" ? (q === 1 ? "lançamento" : "lançamentos") : i.por === "nota" ? (q === 1 ? "nota" : "notas") : "O.S.");
    const sub = el("p", { class: "janela__sub" }), corpo = el("tbody"), pe = el("div", { class: "lista__pe" }), topo = el("tr");
    function pintar() {
      const palavras = semAcento(termo).split(/\s+/).filter(Boolean);
      const l = linhas.filter((_, k) => palavras.every(p => busca[k].includes(p)));
      const s = ordem.desc ? -1 : 1, t = col[ordem.k][1];
      l.sort((a, b) => s * (numerica(t) ? a[ordem.k] - b[ordem.k] : String(a[ordem.k]).localeCompare(String(b[ordem.k]), "pt-BR", { numeric: true })));
      const soma = l.reduce((x, y) => x + y[ultima], 0);
      lista.dataset.qtd = l.length; lista.dataset.soma = soma;
      sub.textContent = [oQue(l.length), "soma " + (tipoSoma === "R$" ? "R$ " + n(soma, 2) : n(soma, tipoSoma === "dias" ? 1 : 0) + (tipoSoma === "dias" ? " dias" : " O.S.")), base].join(" · ");
      topo.replaceChildren(...visiveis.map(k => el("th", { scope: "col", class: numerica(col[k][1]) ? "num" : null, "aria-sort": ordem.k === k ? (ordem.desc ? "descending" : "ascending") : null },
        el("button", { class: "ordena", type: "button", ao: { click: () => { ordem = ordem.k === k ? { k, desc: !ordem.desc } : { k, desc: numerica(col[k][1]) }; pintar(); topo.children[visiveis.indexOf(k)].firstChild.focus(); } } }, col[k][0], el("span", { "aria-hidden": "true" }, ordem.k === k ? (ordem.desc ? " ▼" : " ▲") : "")))));
      corpo.replaceChildren(...l.slice(0, limite).map(r => el("tr", null, visiveis.map(k => el("td", { class: [!r[k] && col[k][1] === "txt" && "vazio", numerica(col[k][1]) && "num", col[k][0] === "Placa" && "placa"].filter(Boolean).join(" ") || null }, !r[k] && ["O.S.", "Placa"].includes(col[k][0]) ? "Sem " + (col[k][0] === "Placa" ? "placa" : "O.S.") : celula(col[k][1], r[k]))))));
      pe.replaceChildren(...[!l.length && el("p", null, "Nada encontrado para essa busca."),
        l.length > limite && el("button", { class: "link", type: "button", ao: { click: () => { limite += PAGINA; pintar(); } } }, "Mostrar mais (" + n(l.length - limite) + " restantes)")].filter(Boolean));
    }
    const campo = el("input", { class: "busca", type: "search", placeholder: i.por === "nota" ? "Buscar por nota, fornecedor…" : "Buscar por placa, O.S., nota…", "aria-label": "Buscar na lista", ao: { input: e => { termo = e.target.value; limite = PAGINA; pintar(); } } });
    const h = cabeca(""); h.querySelector(".janela__sub").replaceWith(sub);
    pintar();
    mostrar(h, campo, el("div", { class: "lista__rolagem", tabindex: "0", role: "region", "aria-label": "Lista" }, el("table", null, el("thead", null, topo), corpo), pe));
    campo.focus();
  }
  lista.addEventListener("click", e => { if (e.target === lista) lista.close(); });

  /* ───────── Telas ───────── */
  function telaGeral() {
    return el("div", { class: "deps" }, D.departamentos.map(d => {
      const com = d.indicadores.filter(temBase).length;
      return el("article", { class: "cartao dep", "aria-label": d.nome },
        el("header", { class: "dep__topo" },
          el("div", null, el("h2", null, d.nome), el("p", null, d.responsavel)),
          el("span", { class: "selo" + (com ? " selo--ok" : "") }, com + " de " + d.indicadores.length + " com dados")),
        el("ul", { class: "dep__lista" }, d.indicadores.map(i => {
          const s = doMes(i, estado.mes);
          return el("li", null, comCartao(el("button", { class: "dep__ind", type: "button", "aria-label": d.nome + ": " + i.nome, ao: { click: () => { escondeDica(); temBase(i) ? ir(d.id) : abrir(i, d); } } }, el("span", null, i.nome),
            s ? el("strong", null, contando("geral|" + d.id + "|" + i.id, s.v, v => valor(i, v))) : el("span", { class: "vazio" }, temBase(i) ? "Sem dado no mês" : "Aguardando base")), i, s));
        })),
        el("footer", { class: "dep__pe" }, el("button", { class: "link", type: "button", ao: { click: () => ir(d.id) } }, "Abrir " + d.nome)));
    }));
  }
  function telaDepartamento(d) {
    const com = d.indicadores.filter(temBase), sem = d.indicadores.filter(i => !temBase(i));
    const anima = !barrasAnimadas.has(d.id);
    barrasAnimadas.add(d.id);
    // Três com dados e um esperando: o que espera ocupa o quarto quadro, e os quatro ficam do mesmo tamanho
    const quarto = com.length === 3 && sem.length === 1;
    return [
      com.length > 0 && el("div", { class: "inds", "data-n": String(com.length) }, com.map(i => cartaoComDados(i, d, anima)), quarto && cartaoEspera(sem[0], d)),
      sem.length > 0 && !quarto && el("section", { class: "aguarda" }, el("h2", { class: "secao" }, "Aguardando base", el("span", null, String(sem.length))),
        el("div", { class: "esperas" }, sem.map(i => cartaoEspera(i, d)))),
    ];
  }
  function telaBases() {
    const ordem = ["pronta", "existe", "parcial", "falta"];
    const l = Object.entries(D.fontes).sort((a, b) => ordem.indexOf(a[1].situacao) - ordem.indexOf(b[1].situacao));
    return el("section", { class: "cartao bases" }, el("table", null,
      el("thead", null, el("tr", null, ["Base", "Situação", "Indicadores", "O que precisa vir", "O que existe hoje", "Com quem falar"].map((c, k) => el("th", { scope: "col", class: k === 2 ? "qtd" : null }, c)))),
      el("tbody", null, l.map(([id, f]) => el("tr", null,
        el("td", null, f.nome), el("td", null, el("span", { class: "selo " + SITUACAO_BASE[f.situacao][1] }, SITUACAO_BASE[f.situacao][0])),
        el("td", { class: "qtd" }, String(todos.filter(i => i.fonte === id).length)), el("td", null, f.precisa), el("td", null, f.hoje), el("td", null, f.quem))))));
  }

  const opcoes = [["geral", "Visão geral"], ...D.departamentos.map(d => [d.id, d.nome])];
  const ir = tela => { if (location.hash === "#" + tela) return; location.hash = tela; };

  function desenhar() {
    const foco = document.activeElement && document.activeElement.getAttribute("aria-label");
    const { tela } = estado, d = D.departamentos.find(x => x.id === tela), bases = tela === "bases";
    const com = todos.filter(temBase).length, doTempo = mesesDaTela(tela), meses = doTempo.length ? ["geral", ...doTempo] : [];
    if (meses.length && !meses.includes(estado.mes)) estado.mes = "geral";   // mês que este departamento não tem
    $("opcoes").hidden = bases;
    $("opcoes").replaceChildren(...opcoes.map(([id, nome]) => el("button", { class: "opcao", type: "button", "aria-pressed": String(id === tela), ao: { click: () => ir(id) } }, nome)));
    $("meses").hidden = bases || (d && !d.indicadores.some(temBase));
    $("meses").replaceChildren(...meses.map(m => el("button", { class: "mes", type: "button", "aria-pressed": String(m === estado.mes), "aria-label": m === "geral" ? "Ver todos os meses" : "Ver " + mesAno(m), ao: { click: () => { estado.mes = m; desenhar(); } } }, m === "geral" ? "Geral" : mesCurto(m))));
    $("titulo").textContent = bases ? "Bases de dados" : d ? d.nome : "Visão geral";
    $("subtitulo").textContent = bases ? "De onde vem cada indicador e o que ainda falta receber"
      : d ? "" : com + " de " + todos.length + " indicadores com dados · " + (estado.mes === "geral" ? "todos os meses fechados" : mesAno(estado.mes));
    $("subtitulo").hidden = !!d;
    $("conteudo").replaceChildren(...[bases ? telaBases() : d ? telaDepartamento(d) : telaGeral()].flat().filter(Boolean));
    animarNumeros();
    document.querySelectorAll("a.lateral__item").forEach(a => (a.dataset.tela === "bases") === bases ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current"));
    document.title = $("titulo").textContent + " | Indicadores de Manutenção";
    document.body.dataset.tela = bases ? "bases" : d ? "departamento" : "geral";
    // Redesenhar não pode tirar o teclado do lugar
    if (foco) { const e = [...document.querySelectorAll("button[aria-label]")].find(x => x.getAttribute("aria-label") === foco); if (e) { e.focus({ preventScroll: true }); escondeDica(); } }
  }
  function daUrl() {
    const h = location.hash.slice(1);
    estado.tela = h === "bases" || opcoes.some(o => o[0] === h) ? h : "geral";
    escondeDica(); desenhar(); scrollTo(0, 0);
  }
  /* Tema: claro por padrão, como no Portal. A escolha fica guardada neste computador. */
  const raiz = document.documentElement, botaoTema = $("tema");
  function aplicarTema(escuro) {
    if (escuro) raiz.dataset.tema = "escuro"; else delete raiz.dataset.tema;
    botaoTema.lastElementChild.textContent = escuro ? "Tema claro" : "Tema escuro";
  }
  let escuro = false;
  try { escuro = localStorage.getItem("indicadores:tema") === "escuro"; } catch (e) { /* sessão privada */ }
  aplicarTema(escuro);
  botaoTema.addEventListener("click", () => {
    escuro = !escuro; aplicarTema(escuro);
    try { localStorage.setItem("indicadores:tema", escuro ? "escuro" : "claro"); } catch (e) { /* idem */ }
  });

  addEventListener("hashchange", daUrl);
  daUrl();
})();
