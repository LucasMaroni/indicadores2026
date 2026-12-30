(async () => {
  const r = [], ok = (c, t) => r.push((c ? "ok   " : "FALHA ") + t), dorme = ms => new Promise(f => setTimeout(f, ms)), D = window.DADOS;
  addEventListener("error", e => r.push("FALHA erro de script: " + e.message));
  const q = s => [...document.querySelectorAll(s)], fmt = (v, c) => v.toLocaleString("pt-BR", { minimumFractionDigits: c, maximumFractionDigits: c });
  const NM = ["jan","fev","mar","abr","mai","jun","jul","ago","set","out","nov","dez"], grande = innerWidth >= 1100 && innerHeight >= 560;
  const medir = id => { document.getAnimations().forEach(z => z.finish());
    ok(document.documentElement.scrollWidth <= innerWidth, id + ": sem rolagem lateral");
    if (!grande) return;
    const m = document.querySelector(".painel"); ok(m.scrollHeight <= innerHeight + 1, id + ": cabe na altura (" + m.scrollHeight + "/" + innerHeight + ")");
    ok(!document.getElementById("rodape") && !/atualizado em/.test(document.body.innerText), id + ": sem rodapé");
    for (const c of q(".ind")) { const n = c.querySelector(".ind__numeros").lastElementChild.getBoundingClientRect().bottom, b = c.getBoundingClientRect().bottom, g = c.querySelector(".grafico").getBoundingClientRect(); ok(n <= b && g.bottom <= b + 1 && g.height > 90, id + ": contêiner sem corte (" + Math.round(b - n) + "px de folga, gráfico " + Math.round(g.height) + ")"); }
    ok(document.getElementById("tema").getBoundingClientRect().bottom <= innerHeight, id + ": menu inteiro visível");
    for (const e of q(".fato__nome")) if (!/média por mês/.test(e.textContent)) ok(e.getBoundingClientRect().height < 1.9 * parseFloat(getComputedStyle(e).fontSize), id + ": nome em uma linha: " + e.textContent);
    for (const e of q(".ind__meta .selo")) ok(e.getBoundingClientRect().left > e.parentElement.getBoundingClientRect().left + 30, id + ": selo na mesma linha da meta");
    for (const c of q(".ind")) { const k = c.querySelector(".calculo").getBoundingClientRect(), x = c.getBoundingClientRect(), n = c.querySelector(".ind__numeros").lastElementChild.getBoundingClientRect(); ok(k.top >= n.bottom && k.bottom < x.bottom && x.bottom - k.bottom < 30 && k.left - x.left < 30, id + ": botão no canto inferior esquerdo (" + Math.round(k.top - n.bottom) + "px dos números)"); }
    ok(q(".linha-meta").length === (id.startsWith("sinistros") ? 1 : 0), id + ": linha de meta só onde há meta");
    for (const e of q(".linha-meta")) { const g = e.closest(".grafico"), L = e.querySelector("span").getBoundingClientRect(), T = e.querySelector("b").getBoundingClientRect(), z = [...g.querySelectorAll(".coluna")].map(c => ({ v: +c.querySelector(".coluna__valor").textContent.replace(",", "."), r: c.querySelector(".coluna__barra").getBoundingClientRect() }));
      ok(z.every(x => x.v > 3 ? x.r.top < L.top : x.r.top > L.top), id + ": meta passa entre os meses dentro e fora"); ok(z.every(x => x.r.right < T.left || x.r.left > T.right || x.r.top > T.bottom), id + ": nome da meta não cobre barra"); }
    const h = q(".ind").map(c => c.getBoundingClientRect().height); ok(h.every(x => Math.abs(x - h[0]) < 1), id + ": mesma altura");
    for (const c of q(".espera")) ok(c.scrollHeight <= c.clientHeight + 1, id + ": cartão de espera sem corte");
  };
  const lista = document.getElementById("lista"), espera = async f => { for (let k = 0; k < 60 && !f(); k++) await dorme(20); };
  const abre = async b => { delete lista.dataset.qtd; b.click(); await espera(() => lista.dataset.qtd != null); const x = { qtd: +lista.dataset.qtd, soma: +lista.dataset.soma, txt: lista.textContent }; return x; };
  const dica = document.getElementById("dica");
  const passa = e => { const b = e.getBoundingClientRect(); e.dispatchEvent(new PointerEvent("pointermove", { bubbles: true, pointerType: "mouse", clientX: b.left + b.width / 2, clientY: b.top + b.height / 2 })); return dica.getBoundingClientRect(); };
  const cabe = c => c.left >= 0 && c.top >= 0 && c.right <= innerWidth && c.bottom <= innerHeight && dica.scrollWidth <= dica.clientWidth + 1;
  ok(document.querySelector('.mes[aria-pressed="true"]').textContent === "Geral", "abre no Geral");
  r.push("info janela " + innerWidth + "x" + innerHeight);
  try {
    const PT = new URLSearchParams(location.search).get("pt"); for (const id of ["geral", ...D.departamentos.map(d => d.id), "bases"].filter(z => PT == null || (z === "sinistros") === (PT === "1"))) {
      location.hash = id; await dorme(60); medir(id);
      if (id === "geral") { ok(q(".dep").length === 8 && q(".dep__ind").length === 43, "visão geral: 8 departamentos, 43 indicadores"); for (const e of q(".dep__ind")) if (e.querySelector("strong")) { e.scrollIntoView({ block: "center" }); const c = passa(e); ok(!dica.hidden && cabe(c) && dica.querySelectorAll("dd").length >= 2 && !/undefined|NaN/.test(dica.textContent), "visão geral: cartão da dica"); } continue; }
      if (id === "bases") { ok(q(".bases tbody tr").length === 8, "8 bases"); continue; }
      const d = D.departamentos.find(x => x.id === id), com = d.indicadores.filter(i => i.serie);
      ok(q(".ind").length === com.length && q(".espera").length === d.indicadores.length - com.length, id + ": quantidades");
      if (com.length) for (const b of q(".mes").map(e => e.textContent)) {
        q(".mes").find(e => e.textContent === b).click(); await dorme(1300);
        const m = "2026-" + String(NM.indexOf(b) + 1).padStart(2, "0");
        for (const [k, i] of com.entries()) {
          const s = b === "Geral" ? i.geral : i.serie.find(x => x.mes === m), c = q(".ind")[k], nome = id + " " + i.id + " " + b;
          if (!s) { ok(!!c.querySelector(".ind__vazio") && !c.querySelector(".fato"), nome + ": sem dado"); continue; }
          ok(c.querySelector(".ind__valor").textContent.includes(fmt(s.v, i.casas || 0)), nome + ": " + c.querySelector(".ind__valor").textContent);
          const meses = s.por_mes ? i.serie.filter(x => x.mes >= s.de && x.mes <= s.ate).length : 1, tol = 1;
          for (const f of c.querySelectorAll(".fato")) {
            const t = f.querySelector(".fato__nome").textContent, x = await abre(f), g = (s.grupos || []).find(z => z[0] === t);
            const den = /^(Sinistros|Veículos|Notas$)/.test(t), esp = den ? s.den * meses : g ? g[1] : s.num * meses, veio = den ? x.qtd : x.soma;
            ok(Math.abs(esp - veio) < tol && !/undefined|NaN/.test(x.txt), nome + " / " + t + ": lista " + veio.toFixed(1) + " = " + esp.toFixed(1)); lista.close();
          }
          const x = await abre(c.querySelector(".ind__valor")); ok(Math.abs(x.soma - s.num * meses) < tol, nome + " / número principal abre a lista");
          if (b === "Geral") { const campo = lista.querySelector(".busca"), tp = lista.querySelector("td.placa"), placa = (tp || lista.querySelector("tbody td")).textContent; campo.value = placa; campo.dispatchEvent(new Event("input")); ok(+lista.dataset.qtd > 0 && q("#lista td.placa").every(e => e.textContent === placa || e.closest("tr").textContent.includes(placa)), nome + " / busca por placa"); campo.value = "zzzz"; campo.dispatchEvent(new Event("input")); ok(lista.dataset.qtd === "0" && lista.textContent.includes("Nada encontrado"), nome + " / busca vazia"); campo.value = ""; campo.dispatchEvent(new Event("input"));
            const o = q("#lista .ordena"); o.at(-1).click(); const v = [...q("#lista tbody tr td:last-child")].map(e => +e.textContent.replace(/[^\d,-]/g, "").replace(",", ".")); ok(v.every((z, y) => !y || z >= v[y - 1]), nome + " / ordena"); }
          lista.close();
        }
        if (com.length) { const sel = () => document.querySelector('.mes[aria-pressed="true"]').textContent; ok(q('.coluna[aria-current]').every(e => e.querySelector(".coluna__mes").textContent === b), id + " " + b + ": realce no mês do filtro");
          if (b === "Geral" || b === "out") for (const [k, i] of com.entries()) { const l = i.serie.filter(x => x.comparavel && x.v != null); for (const [y, e] of [...q(".ind")[k].querySelectorAll(".coluna")].entries()) { const x = await abre(e); ok(Math.abs(x.soma - l[y].num) < 1 && x.txt.includes(NM[+l[y].mes.slice(5) - 1] + "/2026") && sel() === b, id + " " + i.id + " " + b + ": barra de " + l[y].mes + " abre a lista e não muda o filtro"); lista.close(); } } }
      }
      if (com.length) medir(id + " depois");
      for (const [k, i] of com.entries()) { const l = i.serie.filter(x => x.comparavel && x.v != null); for (const [y, e] of [...q(".ind")[k].querySelectorAll(".coluna")].entries()) {
        e.scrollIntoView({ block: "center" }); const c = passa(e), v = e.querySelector(".coluna__valor").getBoundingClientRect(), t = dica.textContent, s = l[y];
        ok(!dica.hidden && cabe(c) && (!grande || c.left >= v.right || c.right <= v.left) && t.includes(fmt(s.v, i.casas || 0)) && t.includes(fmt(s.num, 0)) && t.includes(fmt(s.den, 0)) && (s.grupos || []).every(g => t.includes(g[0]) && t.includes(fmt(g[1], 0))) && !/undefined|NaN/.test(t), id + " " + i.id + " " + s.mes + ": cartão da dica"); } }
      if (com.length) { passa(document.getElementById("titulo")); ok(dica.hidden, id + ": dica some ao sair"); scrollTo(0, 0); }
      for (const mm of com.length ? ["Geral", "out", "ultimo"] : [""]) { if (mm) { const l = q(".mes"); (l.find(e => e.textContent === mm) || l.at(-1)).click(); }
      for (const b of q(".calculo, .espera")) { b.click(); await dorme(20); const x = document.getElementById("detalhe"); ok(x.open && x.textContent.length > 80 && !/undefined|NaN|null/.test(x.textContent), id + ": janela de cálculo"); ok(x.scrollWidth <= x.clientWidth + 1 && [...x.querySelectorAll(".termo")].every(e => e.scrollWidth <= e.clientWidth + 1), id + ": janela sem corte"); { const m = x.querySelector(".calc__corpo"), p = x.querySelector("footer").getBoundingClientRect(), j = x.getBoundingClientRect(); ok(m.scrollWidth <= m.clientWidth + 1 && p.bottom <= j.bottom + 1 && j.bottom <= innerHeight, id + ": rodapé da janela à vista"); x.querySelector(".fechar--principal").click(); ok(!x.open, id + ": Entendi fecha"); b.click(); await dorme(20); ok(x.open, id + ": abre de novo"); } if (b.className === "calculo") { const N = e => +e.textContent.replace(/[^\d,]/g, "").replace(",", "."), c = [...x.querySelectorAll(".conta")].at(-1).querySelectorAll("b"), t = [...x.querySelectorAll(".calc__tarefas tbody .num")]; ok(Math.abs(N(c[0]) / N(c[1]) - N(c[2])) <= .56, id + ": a conta do exemplo fecha " + [...c].map(e => e.textContent)); if (t.length) ok(t.length === 3 && Math.abs(t.reduce((a, e) => a + N(e), 0) - N(c[0])) <= 2, id + ": tarefas somam o total"); } x.querySelector(".fechar").click(); } }
      ok(!/undefined|NaN|Infinity/.test(document.body.innerText), id + ": texto limpo");
    }
    document.getElementById("tema").click(); ok(document.documentElement.dataset.tema === "escuro" && getComputedStyle(document.body).backgroundColor === "rgb(22, 23, 26)", "tema escuro liga"); document.getElementById("tema").click(); ok(!document.documentElement.dataset.tema, "tema claro volta");
  } catch (e) { r.push("FALHA " + e.stack); }
  document.body.replaceChildren(Object.assign(document.createElement("pre"), { id: "res", textContent: r.join("\n") }));
})();
