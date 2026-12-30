# Leitura do relatório 141 — Resumo de Notas Fiscais de Entrada (Rodopar)

> Memória de leitura. Objetivo: responder **"qual o valor total de cada nota fiscal"** a partir do
> export `141 - resumo_notas_entradas_vr_liquido vN.xls`.
> Estudado e validado em 29/12/2026 com o arquivo v8 (período 01/01/2026 a 30/11/2026,
> 116.162 linhas de item, 52.018 notas, 21 filiais).

> **ESCOPO: trabalhamos APENAS com a Filial 1** (`001 - TRANSMARONI TRANSP BRASIL RODOV LTDA - SAO PAULO/SP`,
> coluna `Filial` = 1). As demais filiais são descartadas. As regras de leitura valem para o arquivo
> inteiro; o recorte da filial 1 é aplicado **depois** do forward-fill (veja a seção 0).

---

## 0. Escopo — somente Filial 1

- **Filtro:** coluna **`Filial` = 1**, que é a filial que lançou a nota. **Não** filtrar por `Fil OS`: há 102 linhas da filial 1 com OS de outra filial (`Fil OS` 110 = 99, 111 = 2, 4 = 1), e elas são notas da filial 1. `Fil OS` fica vazio em 45.237 linhas (notas sem OS).
- **Ordem:** (1) ler todas as abas → (2) forward-fill → (3) filtrar `Filial = 1` → (4) agrupar por nota. Se o filtro vier antes do forward-fill, a primeira linha da filial pode herdar um valor de outra filial.
- **A filial 1 continua precisando da Sheet2.** Ela ocupa a Sheet1 inteira (65.532 itens) e as primeiras 32.575 linhas da Sheet2. O bloco é contínuo e termina na linha `TOTAL DA FILIAL:` da Sheet2 (linha 32.576 no Excel), logo antes de `002 - ...`.
- **Números da filial 1 no v8** (01/01 a 30/11/2026):

| Item | Valor |
|---|---|
| Linhas de item | 98.107 |
| Notas | 43.280 |
| Tarefas distintas | 164 |
| **Σ VR. NOTA (1 por nota)** | **R$ 2.042.976.636,17** |
| Σ VR. LIQ (1 por nota) | R$ 2.041.483.280,26 |
| Notas com retenção (VR. LIQ ≠ VR. NOTA) | 2.464 |
| Notas inteiras em branco (recuperadas pelo forward-fill) | 5.505 |
| `TOTAL DA FILIAL` do relatório (inflado, só para validar) | VR. NOTA 3.963.841.736,94 / VR. LIQ 3.962.346.720,53 |

- **Por família de tarefa (filial 1)** — mapa completo em `TAREFAS_141_FILIAL1.csv`:

| Família | Tarefas | Notas | VR. NOTA (R$) |
|---|---:|---:|---:|
| Imobilizado ⚠️ não é custo | 13 | 3.197 | 1.194.643.187 |
| Retorno/remessa/doação/pallet ⚠️ não é compra | 5 | 1.118 | 228.590.382 |
| Pneus | 3 | 846 | 184.174.252 |
| Combustível | 6 | 827 | 122.964.016 |
| Pedágio e estacionamento | 4 | 197 | 87.534.908 |
| **Manutenção de frota** | 36 | 26.791 | 56.166.567 |
| Aluguéis e locações | 6 | 308 | 40.807.337 |
| Pessoal e benefícios | 15 | 1.115 | 35.959.494 |
| Administrativo e serviços PJ | 35 | 3.635 | 29.096.068 |
| Operação (fretes, carga/descarga…) | 13 | 2.153 | 25.510.228 |
| Rastreamento e GR | 7 | 1.005 | 24.954.666 |
| **Acidentes, sinistros e avarias** | 9 | 968 | 8.572.747 |
| Predial, máquinas e equipamentos | 12 | 1.120 | 4.002.784 |

---

## 1. Resumo das regras (TL;DR)

1. **Ler todas as abas** (`Sheet1`, `Sheet2`, …), na ordem. O .xls estoura 65.536 linhas e o restante continua na aba seguinte, **sem cabeçalho**.
2. **Descartar linhas que não são item**: título, período, cabeçalho de filial (`001 - TRANSMARONI ...`) e `TOTAL DA FILIAL:`. Linha de item = coluna `DAT. REFER` é data (número serial no .xls).
3. **Preencher para baixo (forward-fill)** `VR. NOTA` e `VR. LIQ` na ordem original das linhas, **antes** de agrupar. Célula em branco = "mesmo valor da linha de cima".
   - Em seguida, **filtrar `Filial = 1`** (escopo do projeto), sempre **depois** do forward-fill.
4. **Agrupar por nota** com a chave `Filial + CNPJ FORNECEDOR + Nº DOCTO. + SERIE` e pegar **um** valor por nota (o primeiro). **Nunca somar** `VR. NOTA`/`VR. LIQ` entre as linhas.
5. **Valor da nota = `VR. NOTA`** (bruto). `VR. LIQ` = líquido a pagar ao fornecedor (bruto − retenções).
6. **`QTD × VL UNIT` não serve para o total da nota.** Use só para **ratear** o valor da nota entre itens/OS/placas.
7. **Não usar o "TOTAL DA FILIAL"** do relatório: ele está inflado (soma o valor da nota em cada linha de item).

---

## 2. Estrutura do arquivo

| Linha | Conteúdo |
|---|---|
| 1 | vazia |
| 2 | `PERÍODO:01/01/2026 À 30/11/2026` |
| 3 | cabeçalho de filial: `001 - TRANSMARONI TRANSP BRASIL RODOV LTDA - SAO PAULO/SP` |
| 4 | **cabeçalho das colunas** (localizar pela célula `VR. NOTA`) |
| 5… | linhas de item |
| no meio | `TOTAL DA FILIAL:` \| VR. NOTA \| VR. LIQ → seguido do cabeçalho da próxima filial |

- A `Sheet2` começa direto em linhas de item (sem cabeçalho) e usa as **mesmas 35 colunas** da `Sheet1`.
- No v8: Sheet1 = 65.532 itens, Sheet2 = 50.630 itens. **21.531 notas têm linhas na Sheet2**. Todas as filiais a partir da 002 estão só na Sheet2.

### Colunas (35)
`DAT. REFER`, `EMISSÃO`, `Filial`, `Nº DOCTO.`, `SERIE`, `TIPONF`, `FORNECEDOR`, `CNPJ FORNECEDOR`,
**`VR. NOTA`**, **`VR. LIQ`**, `USUÁRIO`, `TAREFA`, `SERVIÇO`, `COD PROD`, `PRODUTO`, **`QTD`**, **`VL UNIT`**,
`CFOP`, `Fil OS`, `OS`, `Cod Veiculo`, `Placa`, `Chassi`, `Data Vencimento`, `Login Atualização`,
`Nome Usuário Atualização`, `Base ICMS`, `VL ICMS`, `CST ICMS`, `Base PIS`, `VL PIS`, `CST PIS`,
`Base COFINS`, `VL COFINS`, `CST COFINS`.

- Datas vêm como número serial do Excel (ex.: `46050` = 28/01/2026).
- Uma linha = um item (produto/serviço) da nota. A nota se repete em tantas linhas quantos itens tiver.

---

## 3. Armadilha nº 1 — células em branco = "igual à linha de cima"

O Rodopar exporta com **"suprimir valor repetido"** nas colunas de valor. O valor não some: só não é
impresso quando é **igual ao da linha imediatamente acima**, **mesmo que seja outra nota**.

Colunas afetadas: `VR. NOTA`, `VR. LIQ`, `Base ICMS`, `VL ICMS`, `Base PIS`, `VL PIS`, `Base COFINS`, `VL COFINS`.
Não afetadas: `QTD`, `VL UNIT` (sempre impressas).

Exemplo real (Sheet2) — notas **diferentes**, todas de R$ 451,38:

| Nº DOCTO. | VR. NOTA | VR. LIQ |
|---|---|---|
| 6460 | 451,38 | 451,38 |
| 6466 | *(branco)* | *(branco)* |
| 6462 | *(branco)* | *(branco)* |
| 6476 | *(branco)* | *(branco)* |

Consequências:
- **6.180 notas (12%) vêm com `VR. NOTA` em branco em todas as linhas.** Quem pega "o primeiro valor preenchido da nota" perde essas notas, ou cai num fallback errado.
- A mesma nota pode aparecer em **blocos não contíguos** (4.960 notas). Cada bloco reimprime o valor na primeira linha. Por isso é preciso agrupar pela chave e não confiar na posição.

**Como tratar:** forward-fill na ordem original do arquivo (Sheet1 → Sheet2), depois agrupar.

**Prova:** com o forward-fill, a soma de `VR. NOTA` e de `VR. LIQ` em todas as linhas reproduz
**ao centavo** o `TOTAL DA FILIAL` de todas as 19 filiais que têm rodapé (diferença 0,00). Ou seja,
o forward-fill recupera exatamente o valor que o Rodopar tem por linha. Após o forward-fill, nenhuma
nota fica sem valor, e nenhuma nota tem dois valores diferentes de `VR. LIQ`.

---

## 4. Armadilha nº 2 — o "TOTAL DA FILIAL" está inflado

O rodapé soma o valor da nota **em cada linha de item**. Uma nota de 10 itens entra 10 vezes.

| Filial 001 | Valor |
|---|---|
| `TOTAL DA FILIAL` do relatório (VR. NOTA) | R$ 3.963.841.736,94 |
| Soma correta (1 valor por nota) | **R$ 2.042.976.636,17** |

**Nunca** use o rodapé como total de compras. Use-o só para validar a leitura (veja a seção 8).

---

## 5. Chave da nota

`Filial | CNPJ FORNECEDOR | Nº DOCTO. | SERIE`

- `Nº DOCTO.` sozinho **não** é único: são 36.279 números distintos para 52.018 notas (números se repetem entre fornecedores).
- `CNPJ + Nº DOCTO.` dá 51.691, ainda com colisões. Com `SERIE`, dá 52.018. Incluir `Filial` (e `TIPONF`) não muda a contagem, mas deixa a chave mais segura.
- Ler `Nº DOCTO.` e `SERIE` como **texto** (há valores como `SEMPA 28/01`, `ND`, `U`, `E`).
- 14 linhas vêm sem CNPJ. Para elas, usar o código do fornecedor (parte antes do ` - ` em `FORNECEDOR`).

---

## 6. VR. NOTA × VR. LIQ — qual usar

| Coluna | Significado | Quando usar |
|---|---|---|
| `VR. NOTA` | Valor **bruto** da nota | **Custo** (manutenção, compras, indicadores) |
| `VR. LIQ` | Valor **líquido** = bruto − retenções (ISS, INSS, IR, PIS/COFINS/CSLL retidos) | Valor a **pagar** ao fornecedor (financeiro) |

- São iguais em 49.000 notas e diferentes em **3.018**, quase todas de **serviço** (`NFS` 1.752, `NSM` 813, `NSR` 253, `NKS` 82, `NST` 49…). A retenção mediana é de 4,65% (PCC). Ex.: NFS 983 CMA Ambiental: nota R$ 10.000,00, líquido R$ 9.385,00.
- Total do período (1 valor por nota): **VR. NOTA R$ 2.393.977.727,55** e **VR. LIQ R$ 2.392.208.333,56**.
- Para custo de manutenção, o padrão é **`VR. NOTA`**. Usar `VR. LIQ` subestima o custo das notas de serviço.

---

## 7. Quando (não) usar `QTD × VL UNIT`

**Para o total da nota: nunca.** `VR. NOTA` (com forward-fill) existe para 100% das notas.
A soma dos itens bate com `VR. NOTA` (tolerância de 1%) em só 88,5% das notas. Na soma geral, os itens
dão R$ 3,25 bi contra R$ 2,39 bi de notas. Os motivos:

| Motivo | Sinal | Tipos mais afetados | Exemplo |
|---|---|---|---|
| **Item repetido por parcela**: cada `Data Vencimento` repete todos os itens | itens = k × nota | NI, NFR, NSM, NER | NER 672222: 16 itens repetidos 8×; soma R$ 5,1 mi, nota R$ 642.875,00 |
| **Item repetido por OS/veículo** (rateio) | itens > nota | NEM, NFE, serviços | NEM 331063: cada peça em 2 OS |
| **Desconto** na nota (VL UNIT sem desconto) | itens 1–50% acima | NFE, NEM, NCM, TKS | NFE 334066: itens 2.950,04, nota 2.802,54 |
| **IPI / ST / frete / despesas** fora do VL UNIT | itens 1–50% abaixo | **NPP** (pneus), NFE, NEM, NRB | NPP 1106622 Michelin: 330 × 2.366,67 = 781.001,10, nota 849.043,49 |
| **VL UNIT diferente do valor da nota** (imobilizado) | qualquer | **NI** | NI 2573741 Mercedes: VL UNIT 1.043.521,71, nota 639.000,00 |
| **Nota sem item** (VL UNIT vazio) | itens = 0 | **NEE** (energia), 161 notas | NEE 47876180 ESCELSA: nota 625,66, sem produto |

Atenção: **nem toda linha repetida é duplicação.** Ex.: NFR 357950 Facchini tem 2 linhas idênticas
(250 pneus × 1.020,04 cada) e a nota é de 510.020,00, ou seja, as duas linhas são reais. Por isso não
dá para simplesmente remover linhas duplicadas e somar. Mesmo dividindo pelo número de parcelas, a
soma dos itens bate em só ~91% das notas.

### Uso correto do VL UNIT: rateio do valor da nota
Para custo **por OS, placa ou produto**, distribuir o `VR. NOTA` proporcionalmente ao peso de cada linha:

```
peso_linha   = QTD × VL UNIT
valor_linha  = VR_NOTA_da_nota × peso_linha / Σ peso_linha (todas as linhas da nota)
```

- A soma de `valor_linha` de uma nota é exatamente `VR. NOTA`, mesmo com linhas repetidas por parcela (cada cópia leva a fração dela). Desconto, IPI e frete ficam distribuídos proporcionalmente.
- Se `Σ peso_linha = 0` (ex.: NEE), dividir igualmente pelas linhas, ou atribuir à nota sem OS.
- Linhas sem `OS` ficam como custo da nota sem OS. Não descartar a nota.

---

## 8. Algoritmo de referência (Python / pandas)

```python
import xlrd, pandas as pd, numpy as np

def ler_141(caminho):
    wb = xlrd.open_workbook(caminho, on_demand=True)      # só leitura
    cab, linhas = None, []
    for sh in wb.sheets():                                 # TODAS as abas, em ordem
        for r in range(sh.nrows):
            v = sh.row_values(r)
            if 'VR. NOTA' in v:                            # linha de cabeçalho
                cab = [str(c).strip() for c in v]; continue
            if isinstance(v[0], float):                    # DAT. REFER numérica = item
                linhas.append(v)                           # descarta título/filial/TOTAL
    df = pd.DataFrame(linhas, columns=cab)

    num = lambda s: pd.to_numeric(s.replace('', np.nan), errors='coerce')
    # 1) forward-fill nas colunas com "suprimir repetidos" (ordem original!)
    for c in ['VR. NOTA', 'VR. LIQ', 'Base ICMS', 'VL ICMS', 'Base PIS', 'VL PIS', 'Base COFINS', 'VL COFINS']:
        df[c] = num(df[c]).ffill()
    df['QTD'], df['VL UNIT'] = num(df['QTD']), num(df['VL UNIT'])

    # 1.1) ESCOPO: só Filial 1 (sempre DEPOIS do forward-fill)
    df = df[df['Filial'].astype(int) == 1].copy()

    # 2) chave da nota
    forn = df['FORNECEDOR'].astype(str).str.split(' - ').str[0]
    cnpj = df['CNPJ FORNECEDOR'].astype(str).where(df['CNPJ FORNECEDOR'] != '', 'COD' + forn)
    df['NOTA'] = (df['Filial'].astype(int).astype(str) + '|' + cnpj + '|' +
                  df['Nº DOCTO.'].astype(str).str.strip() + '|' + df['SERIE'].astype(str).str.strip())

    # 3) um valor por nota (NUNCA somar entre linhas)
    notas = df.groupby('NOTA', sort=False).agg(
        filial=('Filial', 'first'), fornecedor=('FORNECEDOR', 'first'), doc=('Nº DOCTO.', 'first'),
        serie=('SERIE', 'first'), tipo=('TIPONF', 'first'), emissao=('EMISSÃO', 'first'),
        dat_refer=('DAT. REFER', 'first'), vr_nota=('VR. NOTA', 'first'), vr_liq=('VR. LIQ', 'first'),
        linhas=('NOTA', 'size'))
    notas['retencao'] = notas.vr_nota - notas.vr_liq

    # 4) rateio por linha (para custo por OS/placa)
    df['peso'] = (df['QTD'] * df['VL UNIT']).fillna(0)
    soma = df.groupby('NOTA')['peso'].transform('sum')
    n = df.groupby('NOTA')['peso'].transform('size')
    df['valor_rateado'] = np.where(soma > 0, df['VR. NOTA'] * df['peso'] / soma, df['VR. NOTA'] / n)
    return df, notas
```

Em JavaScript (SheetJS, como no `painel-calculo.js`), a lógica é a mesma: concatenar as linhas de
`livro.SheetNames.map(...)` (não só da primeira aba), guardar o último `VR. NOTA` não vazio visto
(`ultimo = vazio(v) ? ultimo : v`) e atribuí-lo à linha, **antes** de agrupar por nota.

### Checagens de validação (rodar sempre)
1. **Rodapé:** para a filial 1, `Σ VR. NOTA (forward-fill) de todas as linhas da filial 1` deve ser igual ao `TOTAL DA FILIAL` da 001 (col. VR. NOTA), e o mesmo para VR. LIQ. No v8: 3.963.841.736,94 / 3.962.346.720,53. Se não bater, a leitura perdeu linhas (aba não lida, filtro errado) ou a ordem foi alterada antes do forward-fill.
2. **Unicidade:** nenhuma nota com mais de um valor distinto de `VR. NOTA` após o forward-fill.
3. **Sem nulos:** nenhuma nota com `vr_nota` vazio.
4. **Rateio:** `Σ valor_rateado` por nota = `vr_nota`.

---

## 9. Erros comuns (não fazer)

| Erro | Efeito |
|---|---|
| Somar a coluna `VR. NOTA`/`VR. LIQ` direto no Excel (sem forward-fill) | Mistura notas contadas uma vez com notas zeradas. No v8, deu R$ 1,75 bi em vez de R$ 2,39 bi |
| Somar `VR. NOTA` com forward-fill sem agrupar | Repete o valor em cada item. Dá o total inflado do rodapé (R$ 3,96 bi só na filial 001) |
| Pegar "o valor preenchido da nota" sem forward-fill | 6.180 notas (12%) ficam sem valor |
| Usar `QTD × VL UNIT` como total da nota | Erra ~11,5% das notas (parcelas, rateio por OS, desconto, IPI, NI, NEE) |
| Ler só a primeira aba | Perde tudo da Sheet2 (no v8: 50.630 itens, filiais 002 em diante) |
| Usar `Nº DOCTO.` como chave | Junta notas de fornecedores diferentes |
| Usar `VR. LIQ` como custo | Subestima as notas de serviço com retenção |

---

## 10. Coluna TAREFA (classificação da nota)

- **Cada nota tem uma única `TAREFA`**: nenhuma das 52.018 notas tem mais de uma. Dá para somar o valor por tarefa sem contar nada em dobro.
- No v8 há **442 tarefas** distintas no arquivo inteiro e **164 na filial 1**, que é o que vale para o projeto. O mapa da filial 1 está em `TAREFAS_141_FILIAL1.csv` (família, código, descrição, notas e valor).
- Na filial 1, manutenção de frota usa 36 tarefas, pneus 3 (1.288, 2.557, 1.389) e acidentes/sinistros/avarias 9. Das tarefas com filial no nome, a filial 1 só usa as de "FILIAL 1"/"FL1" (15 tarefas; ex.: 3.832 AVARIAS ND FILIAL 1, 3.810 CTE SERVIÇO DE GUINCHO TKS - FL1, 3.759 DESPESAS COM VIAGENS FILIAL 1). Nenhuma tarefa com nome de outra filial aparece nela.
- **A mesma descrição aparece com vários códigos** (71 casos; ex.: `NFE COMPRA DE PNEUS` = 1.288, 3.520, 3.391, 3.577, além das tarefas "FILIAL nn"). Filtrar por **família/palavra-chave da descrição**, não por um código só. Normalizar acentos e espaços antes de comparar.
- **Não são custo de compra**: imobilizado (`NOTA FISCAL DE ENTRADA DE IMOBILIZADO`, `NI -`, `BENS DE NATUREZA PERMANENTE`) e retorno/remessa/doação/pallet/transferência. Juntos, somam R$ 1,67 bi dos R$ 2,39 bi do v8.

---

## 11. Observação sobre o Painel de Indicadores (`painel-calculo.js`)

Situação em 29/12/2026, sem alteração feita:
- `reduzir()` (linha ~1322) usa **só a primeira aba**. Um 141 com mais de 65.536 linhas perde a Sheet2. Com os 141 mensais isso ainda não acontece, mas acontece num 141 anual.
- `custoPorOs()` (linha ~476) pega o maior `VR. NOTA` preenchido da nota e, se a nota vier toda em branco, usa como valor a soma `QTD × VL UNIT`. Pela seção 3, essas notas deveriam receber o forward-fill. O fallback infla notas com parcelas e ignora desconto/IPI. O rateio proporcional em si está correto.
