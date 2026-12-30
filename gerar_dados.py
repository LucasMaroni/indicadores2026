"""Lê os relatórios 141 e 706 do Rodopar e a exportação SLA do Protocolo de notas e grava painel/dados.js, que o painel abre sozinho.

As planilhas só são lidas, nunca alteradas. As regras estão na pasta docs.
Arquivos usados: todo 141*.xls(x), 706*.xls(x) e sla*.csv da pasta do SharePoint (pasta_bases em configuracao.json).
Se uma base não estiver lá, vale a cópia da pasta dados ou desta pasta, com aviso. O nome não importa depois do número: as colunas é que são
reconhecidas. O 706 pode vir no formato oficial (v11, .xls) ou na base anual tratada (.xlsx).
"""
import csv
import hashlib
import inspect
import json
import re
import sys
import unicodedata
from concurrent.futures import ProcessPoolExecutor
from datetime import datetime
from pathlib import Path

import numpy as np
import pandas as pd

PASTA = Path(__file__).resolve().parent
EPOCA = pd.Timestamp("1899-12-30")


def norm(v):
    t = unicodedata.normalize("NFD", str(v if v is not None else ""))
    return re.sub(r"\s+", " ", "".join(c for c in t if not unicodedata.combining(c))).strip().upper()


def numero(s):
    return pd.to_numeric(s, errors="coerce")


def data(s):
    """Aceita número serial do Excel (formato oficial) ou data já pronta (base anual)."""
    n = numero(s.where(s.map(lambda v: isinstance(v, (int, float)))))
    serial = EPOCA + pd.to_timedelta((n * 86400).round(), unit="s")
    return serial.where(n.notna(), pd.to_datetime(s.where(n.isna()), errors="coerce"))


# ───────── 141: notas fiscais ─────────
def nome_fornecedor(v):
    """Tira o código da frente e o CPF que o nome de MEI pode trazer (LGPD)."""
    t = re.sub(r"^[\d.]+\s*-\s*", "", str(v or "").strip())
    return re.sub(r"\s+", " ", re.sub(r"\d{3}\.?\d{3}\.?\d{3}-?\d{2}", " ", t)).strip()


def ler_141(caminho, filial):
    import xlrd
    livro = xlrd.open_workbook(caminho, on_demand=True)
    cab, linhas = None, []
    for aba in livro.sheets():                      # a segunda aba é continuação, sem cabeçalho
        for r in range(aba.nrows):
            v = aba.row_values(r)
            if "VR. NOTA" in v:
                cab = [str(c).strip() for c in v]
            elif isinstance(v[0], float):           # DAT. REFER numérica = item de nota
                linhas.append(v)
    if cab is None:
        raise SystemExit(f"Não achei o cabeçalho do 141 em {Path(caminho).name}")
    d = pd.DataFrame(linhas, columns=cab)
    d["VR. NOTA"] = numero(d["VR. NOTA"].replace("", np.nan)).ffill()   # o Rodopar não repete valor igual ao da linha de cima
    d = d[numero(d["Filial"]) == filial]                                 # filtrar só DEPOIS de preencher
    forn = d["FORNECEDOR"].astype(str).str.split(" - ").str[0]
    cnpj = d["CNPJ FORNECEDOR"].astype(str).where(d["CNPJ FORNECEDOR"] != "", "COD" + forn)
    s = pd.DataFrame({
        "nota": cnpj + "|" + d["Nº DOCTO."].astype(str).str.strip() + "|" + d["SERIE"].astype(str).str.strip(),
        "os": numero(d["OS"]), "vr": d["VR. NOTA"], "data": EPOCA + pd.to_timedelta(numero(d["DAT. REFER"]), unit="D"),
        "peso": (numero(d["QTD"]) * numero(d["VL UNIT"])).fillna(0),
        "tarefa": d["TAREFA"].map(lambda v: str(v or "").split(" - ")[0].strip()),
        "tarefa_nome": d["TAREFA"].map(lambda v: re.sub(r"\s+", " ", str(v or "")).strip()),
        "doc": d["Nº DOCTO."].map(lambda v: re.sub(r"\.0$", "", str(v)).strip()),
        "fornecedor": d["FORNECEDOR"].map(nome_fornecedor),
        "placa": d["Placa"].map(lambda v: re.sub(r"[\s-]", "", str(v or "")).upper()), "chassi": d["Chassi"].map(lambda v: norm(v)[:3]),
    })
    s["arquivo"] = Path(caminho).name
    return s.reset_index(drop=True)


def ratear(itens):
    """Valor da nota dividido entre os itens dela, para chegar ao custo de cada O.S. Cada nota conta uma vez só."""
    g = itens.groupby("nota")["peso"]
    soma, qtd = g.transform("sum"), g.transform("size")
    itens["valor"] = np.where(soma > 0, itens["vr"] * itens["peso"] / soma.where(soma > 0, 1), itens["vr"] / qtd)
    return itens


# ───────── 706: ordens de serviço ─────────
COLUNAS_706 = {   # nome interno: títulos aceitos (sem acento, maiúsculos)
    "os": ["OS", "O.S"], "placa": ["PLACA"], "setor": ["SETOR OS", "SETOR"], "classif": ["CLASSIFICACAO"],
    "conjunto": ["CONJUNTO"], "entrada": ["DATA/HORA ENTRADA", "DATA ENTRADA"], "encerrada": ["DATA ENCERRAMENTO"],
    "operacao": ["OPERACAO"], "chassi": ["CHASSI"], "marca": ["MARCA"], "atualizada": ["DATA ATUALIZACAO"],
    "situacao": ["SITUACAO DA O.S"], "item": ["SITUACAO ITEM"], "filial": ["FILIAL OS", "FILIAL"], "total": ["TOTAL", "TOTAL (R$)"],
}
OBRIGATORIAS = ["os", "placa", "setor", "classif", "entrada", "encerrada", "operacao", "chassi", "filial"]


def abas_706(caminho):
    if str(caminho).lower().endswith(".xls"):
        import xlrd
        livro = xlrd.open_workbook(caminho, on_demand=True)
        for a in livro.sheets():
            yield a.name, (a.row_values(r) for r in range(a.nrows))
    else:
        import openpyxl
        livro = openpyxl.load_workbook(caminho, read_only=True, data_only=True)
        for a in livro.worksheets:
            yield a.title, a.iter_rows(values_only=True)


def ler_706(caminho, filial):
    for nome, linhas in abas_706(caminho):
        pos = None
        for i, l in enumerate(linhas):
            cab = [norm(c) for c in l]
            pos = {k: next((cab.index(t) for t in ts if t in cab), None) for k, ts in COLUNAS_706.items()}
            if all(pos[k] is not None for k in OBRIGATORIAS):
                break
            pos = None
            if i >= 10:
                break
        if pos is None:
            continue
        # v11: depois da última coluna com título vem a lista de itens da O.S. com a situação de cada um
        itens = max(i for i, c in enumerate(cab) if c) + 1
        dados = [[l[p] if p is not None and p < len(l) else None for p in pos.values()] + [l[itens] if itens < len(l) else None]
                 for l in linhas if l and pos["os"] < len(l) and isinstance(l[pos["os"]], (int, float, str)) and str(l[pos["os"]]).strip()]
        d = pd.DataFrame(dados, columns=[*pos, "itens"], dtype=object)
        d["os"] = numero(d["os"])
        d = d[d["os"].notna() & (numero(d["filial"]) == filial)].copy()
        for c in ("entrada", "encerrada", "atualizada"):
            d[c] = data(d[c])
        d["placa"] = d["placa"].map(lambda v: re.sub(r"[\s-]", "", str(v or "")).upper())
        for c in ("setor", "classif", "operacao", "marca"):
            d[c] = d[c].map(lambda v: "" if v is None or v != v else norm(v))
        d["conjunto"] = d["conjunto"].map(lambda v: "" if v is None or v != v else str(v).strip())
        d["chassi"] = d["chassi"].map(lambda v: norm(v)[:3])
        d["cancelada"] = cancelada(d, pos["situacao"] is not None)
        d["arquivo"], d["anual"] = Path(caminho).name, pos["situacao"] is not None
        d["sem_lista"] = pos["situacao"] is None and not d["itens"].map(norm).str.contains("(", regex=False).any()
        return d.drop(columns=["itens", "item", "situacao", "filial"]).reset_index(drop=True)
    raise SystemExit(f"Não reconheci as colunas do 706 em {Path(caminho).name}")


def cancelada(d, tem_situacao):
    """O.S. cancelada = todos os itens cancelados. A base anual já traz pronto; no v11 sai da última coluna."""
    if tem_situacao:
        return d["situacao"].map(norm).eq("CANCELADA")
    lista = d["itens"].map(norm)
    todos = lista.str.contains("(CANCELADO)", regex=False) & ~lista.str.contains(r"\((?:EFETUADO|PROGRAMADO)\)")
    return todos | (d["item"].map(norm).eq("CANCELADO") & ~lista.str.contains("(", regex=False))


# ───────── Protocolo de notas: exportação SLA (sla-AAAA-MM-DD.csv) ─────────
def ler_protocolo(caminho):
    """Uma linha por nota. "Entrou" e "Saiu da etapa" são da ASSINATURA DO GESTOR, e não da etapa atual: só a nota que ainda
    espera a assinatura vem sem saída, e as que já foram para o Fiscal ou o Financeiro trazem as duas datas."""
    dia = lambda v: pd.to_datetime(v, format="%d/%m/%Y", errors="coerce")
    with open(caminho, encoding="utf-8-sig", newline="") as f:
        d = pd.DataFrame(list(csv.DictReader(f, delimiter=";")))
    falta = {"NF", "Fornecedor", "CNPJ", "Etapa atual", "Entrou na etapa em", "Saiu da etapa em", "Gestor"} - set(d.columns)
    if falta:
        raise SystemExit(f"Faltam colunas em {Path(caminho).name}: {', '.join(sorted(falta))}")
    s = pd.DataFrame({"nf": d["NF"].str.strip(), "fornecedor": d["Fornecedor"].map(nome_fornecedor), "etapa": d["Etapa atual"].str.strip(),
                      "gestor": d["Gestor"].map(norm), "entrou": dia(d["Entrou na etapa em"]), "saiu": dia(d["Saiu da etapa em"])})
    s["nota"] = d["CNPJ"].where(d["CNPJ"].str.strip().ne(""), s["fornecedor"]).str.strip() + "|" + s["nf"]
    if s["entrou"].isna().any() or (s["saiu"].isna() & d["Saiu da etapa em"].ne("ainda na etapa")).any() or (s["saiu"] < s["entrou"]).any():
        raise SystemExit(f"ERRO: há data que não consegui ler, ou saída antes da entrada, em {Path(caminho).name}.")
    m = re.search(r"\d{4}-\d{2}-\d{2}", Path(caminho).name)
    s["extraido"] = pd.Timestamp(m.group()) if m else s[["entrou", "saiu"]].max().max()
    return s


# ───────── Contas ─────────
def preparar_os(os_, cfg):
    e = cfg["escopo"]
    os_ = os_.sort_values(["atualizada", "anual"], na_position="first").drop_duplicates("os", keep="last").copy()  # repetida: vale a mais nova
    internas = {re.sub(r"[\s-]", "", p).upper() for p in e["placas_internas"]}
    marca = {m: t for t, ms in cfg["tipo_por_marca"].items() for m in ms}
    chassi = {m: t for t, ms in cfg["tipo_por_chassi"].items() for m in ms}
    os_["tipo"] = os_["marca"].map(marca).fillna(os_["chassi"].map(chassi)).fillna("?")
    os_["dep"] = os_["setor"].map(cfg["setores"])
    os_["interna"] = os_["placa"].isin(internas) | os_["placa"].eq("")
    # Locação: manda a classificação da O.S.; só sem ela vale a operação, que é a do dia da extração e não a da época
    os_["locacao"] = os_["classif"].str.contains("LOCACAO") | (~os_["classif"].str.contains("FROTA") & os_["operacao"].eq("LOCACAO"))
    return os_


def do_departamento(os_, dep):
    q = os_[os_["dep"].eq(dep["id"]) & ~os_["cancelada"] & ~os_["interna"] & ~os_["locacao"]]
    return q[q["tipo"].eq("caminhao")] if dep.get("so_caminhoes") else q


def geral(i):
    """Filtro GERAL: todos os meses comparáveis e fechados juntos, pela regra de acumulado da ficha do indicador."""
    l = [s for s in i["serie"] if s["comparavel"] and s["v"] is not None and (i.get("soma_parciais") or not s.get("parcial"))]
    if not l:
        return None
    soma = lambda k: sum(s[k] for s in l)
    g = {"mes": "geral", "de": l[0]["mes"], "ate": l[-1]["mes"], "num": soma("num"), "den": soma("den")}
    if i["acumulado"].startswith("Média simples"):
        # O mesmo veículo aparece em vários meses: somar contaria repetido, então mostra a média por mês
        return {**g, "v": soma("v") / len(l), "num": g["num"] / len(l), "den": g["den"] / len(l), "por_mes": True}
    g["v"] = g["num"] / g["den"]
    if "grupos" in l[0]:
        g["grupos"] = [[nome, sum(s["grupos"][k][1] for s in l)] for k, (nome, _) in enumerate(l[0]["grupos"])]
    return g


def lista(colunas, linhas):
    """O que está por trás de um número da tela. A 1ª posição de cada linha é o mês; as outras seguem as colunas."""
    return {"col": colunas, "l": linhas}


def linhas_os(q, desde, ate):
    q = q[q["entrada"].dt.strftime("%Y-%m") >= desde].sort_values("entrada")
    fim = (q["entrada"].dt.to_period("M").dt.end_time.dt.floor("s")).clip(upper=ate)
    dias = (q["encerrada"].fillna(fim).clip(upper=fim) - q["entrada"]).dt.total_seconds().clip(lower=0) / 86400
    dia = lambda d: d.strftime("%Y-%m-%d %H:%M") if d == d else ""
    return lista([["O.S.", "txt"], ["Placa", "txt"], ["Conjunto", "txt"], ["Abertura", "data"], ["Encerramento", "data"], ["Dias no mês", "dias"]],
                 [[t.entrada.strftime("%Y-%m"), str(int(t.os)), t.placa, t.conjunto.capitalize(), dia(t.entrada), dia(t.encerrada), round(d, 4)] for t, d in zip(q.itertuples(), dias)])


def custo_medio(os_, itens, dep, meses, desde):
    q = do_departamento(os_, dep)
    c = itens.loc[itens["os"].isin(q["os"]), ["os", "valor", "data"]].merge(q[["os", "placa", "conjunto"]], on="os")
    por_mes = c.groupby(c["data"].dt.strftime("%Y-%m"))["valor"].sum()
    veic = q.groupby(q["entrada"].dt.strftime("%Y-%m"))["placa"].nunique()
    serie, maiores = [], {}
    for m in meses:
        num, den = float(por_mes.get(m, 0)), int(veic.get(m, 0))
        serie.append({"mes": m, "v": num / den if den else None, "num": num, "den": den})
    for m in [*meses, "geral"]:
        mes = c["data"].dt.strftime("%Y-%m")
        topo = c[mes.ge(desde) & mes.isin(meses) if m == "geral" else mes == m].groupby(["os", "placa", "conjunto"])["valor"].sum().sort_values(ascending=False).head(10)
        maiores[m] = [[p, int(o), cj.capitalize(), round(v, 2)] for (o, p, cj), v in topo.items() if v > 0]
    vale = [m for m in meses if m >= desde]
    g = c.assign(mes=c["data"].dt.strftime("%Y-%m")).groupby(["mes", "os", "placa", "conjunto"])["valor"].sum()
    v = q.assign(mes=q["entrada"].dt.strftime("%Y-%m")).groupby(["mes", "placa"])["os"].nunique()
    casos = {"valor": lista([["O.S.", "txt"], ["Placa", "txt"], ["Conjunto", "txt"], ["Valor", "R$"]],
                            [[m, str(int(o)), p, cj.capitalize(), round(x, 2)] for (m, o, p, cj), x in g.items() if m in vale and x]),
             "qtd": lista([["Placa", "txt"], ["O.S. no mês", "num"]], [[m, p, int(x)] for (m, p), x in v.items() if m in vale])}
    return serie, maiores, casos


def sinistros_do_setor(os_, dep):
    """O que conta como sinistro: toda O.S. do setor, menos a cancelada e a de carreta. Vale para o custo e para o tempo."""
    return os_[os_["dep"].eq(dep["id"]) & ~os_["cancelada"] & os_["tipo"].ne("carreta")]


def custo_por_tarefa(os_, itens, dep, ind, meses, desde, cfg, ate):
    """Sinistros: valor total das notas do 141 com TAREFA de sinistro ÷ quantidade de O.S. do setor no 706.
    Carreta fica fora dos dois lados. Nota sem O.S. e sem placa entra: não há como saber o veículo dela."""
    x = itens[itens["tarefa"].isin([*ind["tarefas"], *ind["tarefas_fora"]])].copy()
    x["mes"], x["grupo"], x["fora"] = x["data"].dt.strftime("%Y-%m"), x["tarefa"].map(ind["tarefas"]), x["tarefa"].map(ind["tarefas_fora"])
    carretas = os_[os_["tipo"].eq("carreta")]
    chassi = {m for m, t in ((m, t) for t, ms in cfg["tipo_por_chassi"].items() for m in ms) if t == "carreta"}
    carreta = x["grupo"].notna() & (x["os"].isin(carretas["os"]) | x["chassi"].isin(chassi) | (x["placa"].ne("") & x["placa"].isin(carretas["placa"])))
    x.loc[carreta, "grupo"], x.loc[carreta, "fora"] = None, "Carretas"
    q = sinistros_do_setor(os_, dep)
    sinistros = q.groupby(q["entrada"].dt.strftime("%Y-%m"))["os"].nunique()
    serie, maiores, conta = [], {}, {}
    for m in [*meses, "geral"]:
        t = x[x["mes"].ge(desde) & x["mes"].isin(meses) if m == "geral" else x["mes"] == m]
        d = t[t["grupo"].notna()]
        if m != "geral":
            num, den = float(d["valor"].sum()), int(sinistros.get(m, 0))
            grupos = d.groupby("grupo")["valor"].sum()
            serie.append({"mes": m, "v": num / den if den else None, "num": num, "den": den,
                          "grupos": [[g, float(grupos.get(g, 0))] for g in dict.fromkeys(ind["tarefas"].values())]})
        # Uma linha por O.S.; a nota sem O.S. aparece pelo número dela, para dar para regularizar
        chave = d["os"].map(lambda o: "" if o != o else str(int(o))).where(d["os"].notna(), "NF " + d["doc"])
        topo = d.assign(ref=chave).sort_values("valor", ascending=False).groupby(["ref", "placa"]).agg(f=("fornecedor", "first"), v=("valor", "sum")).sort_values("v", ascending=False).head(10)
        maiores[m] = [[p or "Sem placa", r, f.title(), round(v, 2)] for (r, p), f, v in zip(topo.index, topo["f"], topo["v"])]
        linhas = lambda q, c: [[k, int(v.nota.nunique()), float(v.valor.sum())] for k, v in sorted(q.groupby(c), key=lambda kv: -kv[1].valor.sum())]
        conta[m] = {"entram": linhas(d, "tarefa_nome"), "fora": linhas(t[t["grupo"].isna()], "fora")}
    d = x[x["grupo"].notna() & x["mes"].ge(desde) & x["mes"].isin(meses)]
    d = d.assign(ref=d["os"].map(lambda o: "" if o != o else str(int(o)))).groupby(["mes", "data", "nota", "doc", "fornecedor", "grupo", "ref", "placa"])["valor"].sum()
    casos = {"valor": lista([["Lançamento", "data"], ["Nota", "txt"], ["Fornecedor", "txt"], ["Tipo", "txt"], ["O.S.", "txt"], ["Placa", "txt"], ["Valor", "R$"]],
                            [[m, dt.strftime("%Y-%m-%d"), doc, f.title(), g, o, p, round(v, 2)] for (m, dt, _, doc, f, g, o, p), v in d.items()]),
             "qtd": linhas_os(q[q["entrada"].dt.strftime("%Y-%m").isin(meses)], desde, ate)}
    return serie, maiores, conta, casos


def tempo_medio(os_, dep, meses, ate, desde):
    """Sinistros: dias das O.S. ÷ quantidade de O.S. do setor. Mesma contagem do custo."""
    q = sinistros_do_setor(os_, dep)
    serie, maiores = [], {}
    for m in meses:
        p = pd.Period(m, "M")
        fim = min(p.end_time.floor("s"), ate)
        x = q[q["entrada"].dt.strftime("%Y-%m") == m]
        dias = (x["encerrada"].fillna(fim).clip(upper=fim) - x["entrada"]).dt.total_seconds().clip(lower=0) / 86400
        den = int(x["os"].nunique())
        s = {"mes": m, "v": float(dias.sum()) / den if den else None, "num": float(dias.sum()), "den": den}
        if ate < p.end_time.floor("s"):
            s["parcial"] = ate.strftime("até %d/%m")
        serie.append(s)
        topo = x.assign(dias=dias).sort_values("dias", ascending=False).head(10)
        maiores[m] = [[t.placa, int(t.os), t.conjunto.capitalize(), round(t.dias, 1)] for t in topo.itertuples()]
    os_mes = linhas_os(q, desde, ate)
    return serie, maiores, {"valor": os_mes, "qtd": os_mes}


def tempo_notas(prot, gestor):
    """Dias corridos da entrada para assinatura até a saída ÷ notas assinadas. A nota conta no mês em que foi assinada, com o
    tempo todo; a que ainda espera assinatura entra só quando for assinada (ficha, item 4.7). Cancelada ou recusada não conta."""
    q = prot[prot["gestor"].eq(norm(gestor)) & prot["saiu"].notna() & ~prot["etapa"].map(norm).str.contains("CANCELAD|RECUSAD")].copy()
    q["dias"], q["mes"] = (q["saiu"] - q["entrou"]).dt.days, q["saiu"].dt.strftime("%Y-%m")
    inicio, ate = prot["entrou"].min(), prot["extraido"].max()
    dia, meses, serie, maiores = (lambda d: d.strftime("%Y-%m-%d")), sorted(q["mes"].unique()), [], {}
    for m in meses:
        x, p = q[q["mes"] == m], pd.Period(m, "M")
        s = {"mes": m, "v": float(x["dias"].sum()) / len(x), "num": float(x["dias"].sum()), "den": len(x)}
        if ate.normalize() < p.end_time.normalize():
            s["parcial"] = ate.strftime("até %d/%m")
        elif inicio > p.start_time:
            s["parcial"] = inicio.strftime("desde %d/%m")
        serie.append(s)
    for m in [*meses, "geral"]:
        x = (q if m == "geral" else q[q["mes"] == m]).sort_values("dias", ascending=False, kind="stable").head(10)
        maiores[m] = [[t.nf, t.entrou.strftime("%d/%m"), t.fornecedor.title(), t.dias] for t in x.itertuples()]
    notas = lista([["Nota", "txt"], ["Fornecedor", "txt"], ["Situação hoje", "txt"], ["Chegou para assinar", "data"], ["Assinada", "data"], ["Dias", "dias"]],
                  [[t.mes, t.nf, t.fornecedor.title(), t.etapa, dia(t.entrou), dia(t.saiu), t.dias] for t in q.sort_values("saiu").itertuples()])
    return serie, maiores, {"valor": notas, "qtd": notas}


def montar(cfg, os_, itens, prot=None):
    os_, itens = preparar_os(os_, cfg), ratear(itens)
    desde = cfg["escopo"]["setores_valem_desde"]
    faixa = lambda s: sorted(s.dropna().dt.strftime("%Y-%m").unique())
    m706, m141 = faixa(os_["entrada"]), faixa(itens["data"])
    ate706 = os_["entrada"].max()
    ate706 = min(ate706.normalize() + pd.Timedelta(hours=23, minutes=59, seconds=59), pd.Period(ate706, "M").end_time.floor("s"))
    deps, casos = [], {}
    for dep in cfg["departamentos"]:
        saida = {"id": dep["id"], "nome": dep["nome"], "responsavel": dep["responsavel"], "indicadores": []}
        for ind in dep["indicadores"]:
            i = {**cfg["modelos"][ind["modelo"]], **ind}
            i["id"] = ind.get("id", ind["modelo"])
            if ind["modelo"] == "custo":
                i["serie"], i["maiores"], lista_ind = custo_medio(os_, itens, dep, [m for m in m706 if m in m141], desde)
                i["partes"], i["lista"] = ["Notas lançadas", "veículos"], ["Placa", "O.S.", "Conjunto", "Custo no mês"]
            elif ind["modelo"] == "custo_tarefa":
                i["serie"], i["maiores"], i["conta"], lista_ind = custo_por_tarefa(os_, itens, dep, ind, [m for m in m706 if m in m141], desde, cfg, ate706)
                i["partes"], i["lista"], i["titulo_lista"] = ["Valor Total", "sinistros"], ["Placa", "O.S. ou nota", "Fornecedor", "Custo no mês"], "Maiores custos de"
                i["por"] = "sinistro"
                for k in ("tarefas", "tarefas_fora"):
                    i.pop(k)
            elif ind["modelo"] == "tempo_os":
                i["serie"], i["maiores"], lista_ind = tempo_medio(os_, dep, m706, ate706, desde)
                i["partes"], i["lista"] = ["Dias em manutenção", "sinistros"], ["Placa", "O.S.", "Conjunto", "Dias no mês"]
                i["por"], i["casas"] = "sinistro", 1
            elif ind["modelo"] == "notas" and prot is not None and ind.get("gestor_protocolo"):
                i["serie"], i["maiores"], lista_ind = tempo_notas(prot, i.pop("gestor_protocolo"))
                i["partes"], i["lista"], i["titulo_lista"] = ["Dias até assinar", "notas"], ["Nota", "Chegou em", "Fornecedor", "Dias"], "Notas mais demoradas de"
                # O Protocolo não tem mês inteiro antes de dezembro: o acumulado usa todas as notas assinadas
                i["por"], i["casas"], i["soma_parciais"] = "nota", 1, True
                i["sem_dado"] = f"O arquivo do Protocolo de notas vai de {prot['entrou'].min():%d/%m/%Y} a {prot['extraido'].max():%d/%m/%Y}."
            for s in i.get("serie", []):
                s["comparavel"] = s["mes"] >= desde
            if "serie" in i:
                casos.setdefault(dep["id"], {})[i["id"]] = lista_ind
                i["geral"] = geral(i)
                if ind["modelo"] == "tempo_os":      # cada O.S. está em um mês só: as maiores do período saem das maiores de cada mês
                    fechados = [s["mes"] for s in i["serie"] if s["comparavel"] and not s.get("parcial")]
                    i["maiores"]["geral"] = sorted((l for m in fechados for l in i["maiores"][m]), key=lambda l: -l[3])[:10]
            saida["indicadores"].append(i)
        deps.append(saida)
    return {
        "geradoEm": datetime.now().strftime("%d/%m/%Y %H:%M"), "desde": desde, "motivoSetores": cfg["escopo"]["motivo_setores"],
        "cobertura": {"706": os_["entrada"].max().strftime("%d/%m/%Y"), "141": itens["data"].max().strftime("%d/%m/%Y"),
                      **({} if prot is None else {"Protocolo": prot["extraido"].max().strftime("%d/%m/%Y")})},
        "fontes": cfg["fontes"], "departamentos": deps,
    }, os_, itens, casos


def conferir(d, os_, itens, prot=None):
    """O que a pessoa precisa saber antes de confiar no número. Aparece na tela preta ao atualizar."""
    print(f"706: {len(os_):,} O.S. até {d['cobertura']['706']}  |  141: {itens['nota'].nunique():,} notas até {d['cobertura']['141']}")
    if prot is not None:
        print(f"Protocolo: {len(prot):,} notas até {d['cobertura']['Protocolo']}, {int(prot['saiu'].isna().sum())} esperando assinatura")
        for g in (i["gestor_protocolo"] for dep in CFG["departamentos"] for i in dep["indicadores"] if i.get("gestor_protocolo")):
            if not prot["gestor"].eq(norm(g)).any():
                print(f"AVISO: o gestor {g} não aparece no Protocolo. Confira o nome em configuracao.json.")
    erro = abs(itens.groupby("nota")["valor"].sum() - itens.groupby("nota")["vr"].first()).max()
    if erro > 0.01:
        raise SystemExit(f"ERRO: o rateio de uma nota não fecha com o valor dela (diferença {erro:.2f}). dados.js não foi gravado.")
    if itens["vr"].isna().any():
        raise SystemExit("ERRO: há nota sem valor no 141. dados.js não foi gravado.")
    for a in sorted(set(os_.loc[os_["sem_lista"], "arquivo"])):
        print(f"AVISO: {a} não traz a lista de itens no fim (não é o v11 oficial). O.S. com só um item cancelado saem como canceladas.")
    novos = sorted(set(os_.loc[os_["dep"].isna(), "setor"]) - set(CFG["setores"]) - {""})
    if novos:
        print("AVISO: setor novo no 706, fora do painel até entrar em configuracao.json:", ", ".join(novos))
    for ind in (i for dep in CFG["departamentos"] for i in dep["indicadores"] if i["modelo"] == "custo_tarefa"):
        t = itens[itens["tarefa_nome"].map(norm).str.contains("SINISTR|ACIDENTE") & ~itens["tarefa"].isin([*ind["tarefas"], *ind["tarefas_fora"]])]
        for nome in sorted(set(t["tarefa_nome"])):
            print(f"AVISO: tarefa de sinistro nova no 141, fora da conta até entrar em configuracao.json: {nome}")
    sem_tipo = os_[os_["tipo"].eq("?") & os_["dep"].eq("preventivas")]
    if len(sem_tipo):
        print(f"AVISO: {len(sem_tipo)} O.S. de Preventivas sem marca reconhecida ficaram fora.")
    fora = itens[itens["os"].notna() & ~itens["os"].isin(os_["os"])]
    if len(fora):
        print(f"AVISO: R$ {fora['valor'].sum():,.0f} em notas de O.S. que não estão no 706 (O.S. de anos anteriores): sem setor, ficaram fora.")


CFG = json.loads((PASTA / "configuracao.json").read_text(encoding="utf-8"))


def arquivo_guardado(caminho, filial):
    """Planilha que não mudou não é lida de novo: assim, trocar uma meta e atualizar leva segundos. Mudou a planilha ou
    a regra de leitura, lê outra vez. A pasta .cache pode ser apagada sem problema."""
    a = Path(caminho).stat()
    regra = "".join(inspect.getsource(f) for f in (norm, numero, data, nome_fornecedor, ler_141, abas_706, ler_706, cancelada)) + repr(COLUNAS_706)
    chave = hashlib.sha256(f"{regra}|{filial}|{Path(caminho).name}|{a.st_size}|{a.st_mtime_ns}".encode()).hexdigest()[:20]
    return PASTA / ".cache" / f"{chave}.pkl"


def carregar(a141, a706):
    filial = CFG["escopo"]["filial"]
    planilhas = [(ler_141, a) for a in a141] + [(ler_706, a) for a in a706]
    guardados = [arquivo_guardado(a, filial) for _, a in planilhas]
    novas = [k for k, g in enumerate(guardados) if not g.exists()]
    if novas:
        guardados[0].parent.mkdir(exist_ok=True)
        with ProcessPoolExecutor(max_workers=min(3, len(novas))) as ex:
            lidas = {k: ex.submit(planilhas[k][0], str(planilhas[k][1]), filial) for k in novas}
            for k, x in lidas.items():
                x.result().to_pickle(guardados[k])
    dados = [pd.read_pickle(g) for g in guardados]
    for velho in set(guardados[0].parent.glob("*.pkl")) - set(guardados):
        velho.unlink()                           # leitura de planilha que saiu da pasta ou mudou
    notas, ordens = pd.concat(dados[:len(a141)]), pd.concat(dados[len(a141):])
    # A mesma nota em dois arquivos (períodos que se sobrepõem) conta uma vez: vale a do último arquivo
    ultimo = notas.groupby("nota")["arquivo"].transform("last")
    return notas[notas["arquivo"] == ultimo].reset_index(drop=True), ordens.reset_index(drop=True)


def carregar_protocolo(arquivos):
    """A mesma nota em duas exportações conta uma vez: vale a da exportação mais nova."""
    if not arquivos:
        return None
    return pd.concat([ler_protocolo(a) for a in arquivos]).sort_values("extraido", kind="stable").drop_duplicates("nota", keep="last").reset_index(drop=True)


def main():
    def achar(padrao, *tipos):
        """Procura no SharePoint. Só quando a base não está lá usa as pastas deste computador, para não misturar versões."""
        serve = lambda a: a.suffix.lower() in tipos and not a.name.startswith("~")
        sharepoint = Path.home() / CFG["pasta_bases"]
        if achados := sorted(a for a in sharepoint.rglob(padrao) if a.is_file() and serve(a)):
            return achados
        por_nome = {a.name: a for pasta in (PASTA, PASTA / "dados") for a in pasta.glob(padrao) if serve(a)}
        if por_nome:
            print(f"AVISO: não achei {padrao} no SharePoint. Usei a cópia deste computador, que pode estar desatualizada.")
        return [por_nome[n] for n in sorted(por_nome)]
    a141, a706 = achar("141*", ".xls", ".xlsx"), achar("706*", ".xls", ".xlsx")
    if not a141 or not a706:
        raise SystemExit("Coloque no SharePoint pelo menos um relatório 141 e um 706.")
    sla = achar("sla*.csv", ".csv")
    print("Lendo:", *[a.name for a in a141 + a706 + sla], sep="\n  ")
    itens, os_ = carregar(a141, a706)
    prot = carregar_protocolo(sla)
    d, os_, itens, casos = montar(CFG, os_, itens, prot)
    conferir(d, os_, itens, prot)
    destino = PASTA / "painel" / "dados.js"
    destino.write_text("window.DADOS = " + json.dumps(d, ensure_ascii=False, separators=(",", ":")) + ";\n", encoding="utf-8")
    # As listas ficam em um arquivo por departamento, lido só quando alguém clica num número: a tela abre leve
    pasta = destino.parent / "casos"
    pasta.mkdir(exist_ok=True)
    for dep, l in casos.items():
        texto = json.dumps({"geradoEm": d["geradoEm"], **l}, ensure_ascii=False, separators=(",", ":"))
        (pasta / f"{dep}.js").write_text(f'(window.CASOS = window.CASOS || {{}})["{dep}"] = {texto};\n', encoding="utf-8")
    print(f"Pronto: {destino.name} gravado. Abra painel\\index.html.")
    return d


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    main()
