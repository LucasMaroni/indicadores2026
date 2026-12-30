# Análise dos indicadores de manutenção

Base: 8 fichas de departamento, `RELAÇÃO DE METAS MANUTENÇÃO.xlsx` e relatórios 141 e 706. Data: 29/12/2026.

## 1. Situação

São **43 indicadores em 8 departamentos**. Com o 141, o 706 e o Protocolo de notas, **7** estão calculados. Os outros 36 dependem de bases que faltam ou, no caso das notas, de ligar cada departamento.

| Departamento | Responsável | Indicadores | Com dados |
|---|---|---|---|
| Carretas | José Carlos | 8 | 1 |
| Check-list | Antônio Rinaldo | 2 | 0 |
| Concessionárias | Flávio Marcante | 5 | 1 |
| Oficina e Estoque | Ruberval Tamarindo | 5 | 0 |
| Periféricos | Mirella Trincade | 7 | 0 |
| Preventivas | Carlos Cipriano | 7 | 1 |
| S.O.S | Dilton Dantas | 5 | 1 |
| Sinistros | Wesley Duarte Assumpção | 4 | 3 |

## 2. Os indicadores

| Indicador | Departamentos | Meta 2027 | Fonte |
|---|---|---|---|
| Custo médio de manutenção | Carretas, Concessionárias, Preventivas, S.O.S, Sinistros | Orçamento 2027, **sem valor** | 141 + 706 |
| Tempo médio de manutenção | Sinistros | **Sem valor** | 706 |
| Tempo médio de interrupção | Todos, menos Check-list e Sinistros | 20% abaixo da média de 2026 | Portal |
| Tempo médio de primeira tratativa | Todos, menos Check-list e Sinistros | ≤ 10 min carregado, ≤ 20 min vazio | Portal |
| Horas extras | Todos | Redução sobre 2026, **sem valor** | Ponto Sênior |
| Análise e assinatura de notas | Todos, menos Check-list | ≤ 3 dias | Protocolo de notas |
| Acuracidade de estoque | Carretas (2 locais), Oficina, Periféricos | ≤ 5% de divergência | Inventário mensal |
| Plano preventivo de carretas | Carretas | ≤ 50 vencidas, ≤ 5 críticas | Planilha de revisões |
| Plano preventivo de caminhões | Preventivas | ≤ 40 vencidas, ≤ 1 crítica | Planilha de revisões |
| Aferição de tacógrafos | Preventivas | ≤ 40 vencidas, ≤ 1 crítica | Planilha de revisões |
| Adesão de check-list | Check-list | ≥ 90% | Check-lists e abastecimentos |
| Funcionalidade de rastreamento e de câmeras | Periféricos | ≥ 97% | Sistemas dos equipamentos |

## 3. Bases que faltam, por ordem de ganho

| Base | Indicadores que libera | O que pedir | O que já existe |
|---|---|---|---|
| Portal, exportação de Ocorrências | 12 | Abertura, aceite, departamento, carregado ou vazio, fechamento e entrega, desde jan/2026 | O Portal já exporta essas colunas |
| Ponto Sênior | 8 | Total mensal de horas extras por departamento, sem nomes | Nada encontrado |
| Protocolo de notas | 7 | Exportação SLA todo mês, depois do último dia | Exportação de 29/12, com notas desde 17/11/2026. Em uso em Sinistros |
| Inventário de estoque | 4 | Contagem mensal de 50 itens | Nada; a ficha diz que não há histórico em 2026 |
| Revisões e tacógrafos | 3 | Foto do último dia de cada mês, com placa e status | Planilha de caminhões e tacógrafos; falta a de carretas |
| Rastreamento e câmeras | 2 | Todos os equipamentos instalados e a situação de cada um | Lista de câmeras com problema, sem o total |
| Check-list | 1 | Lista de check-lists com placa e hora, e a jornada da equipe | Abastecimentos com posto e hora |

Falta também o **141 de dezembro** para fechar o custo do mês.

## 4. Resultados de 2026 (Filial 1)

| Indicador | Jul | Ago | Set | Out | Nov | Média |
|---|---|---|---|---|---|---|
| Custo médio, Carretas (R$) | 1.238 | 1.057 | 1.359 | 853 | 813 | 1.064 |
| Custo médio, Concessionárias (R$) | 5.671 | 5.048 | 4.451 | 4.233 | 2.041 | 4.289 |
| Custo médio, Preventivas (R$) | 1.327 | 1.722 | 1.303 | 1.036 | 702 | 1.218 |
| Custo médio, S.O.S (R$) | 878 | 614 | 696 | 626 | 659 | 695 |
| Custo médio, Sinistros (R$) | 3.821 | 29.255 | 22.727 | 10.623 | 4.298 | 10.685 |
| Tempo médio, Sinistros (dias) | 8,3 | 8,2 | 4,2 | 4,6 | 4,5 | 5,6 |

Antes de julho os setores do Rodopar eram outros, por isso o painel mostra esses meses só no detalhe, fora da média.

## 5. Como o cálculo foi feito

- **Departamento da O.S.:** pelo setor do 706. Preventivas reúne CWS Scania, Revisões Caminhões Concessionárias e Tacógrafos, como na Campanha de Manutenção.
- **Custo:** cada nota conta uma vez. O valor é dividido entre os itens dela para chegar à O.S. O mês é o do lançamento (`DAT. REFER`).
- **Veículos:** placas distintas com O.S. aberta no mês naquele departamento.
- **Ficam fora:** O.S. canceladas, veículos de locação e a placa de uso interno. O custo de Sinistros tem regra própria, abaixo.
- **Só caminhões** em Preventivas.
- **Filtro GERAL:** junta os meses comparáveis e fechados (hoje, julho a novembro). Segue a ficha: média simples dos meses. Em Sinistros, custo e tempo usam o total do período ÷ a quantidade de sinistros do período.
- **Tempo de Sinistros (definido em 29/12/2026):** dias das O.S. abertas no mês, contados até o fechamento ou até o último dia do mês ÷ quantidade dessas O.S. Mesma contagem do custo. A ficha pede a divisão por veículo.

### Sinistros: valor do 141 ÷ quantidade do 706 (definido em 29/12/2026)

- **Valor:** entram as notas com TAREFA 1.960 (NFE sinistro), 3.478 (peças, veículos acidentados) e 3.595 (serviços, veículos acidentados, frota). O setor da O.S. não decide o valor.
- **Tarefas fora:** 3.527 e 3.528 (TKS, que é locação), 1.958 (NFS sinistro: só obras e reformas prediais, sem O.S.), 3.832 (avaria de carga cobrada por clientes), 3.869 (reposição por furto) e 2.537 (uma nota de avaria).
- **Quantidade de sinistros:** O.S. do setor SINISTRO no 706, abertas no mês. Cancelada e carreta não contam.
- **Abrangência:** carretas ficam fora do valor e da quantidade. A carreta é reconhecida pela marca ou, quando a marca vem vazia (base anual), pelo começo do chassi.
- **Meses:** de julho em diante. Antes disso o setor SINISTRO quase não era usado no 706 (2 O.S. em janeiro, nenhuma em fevereiro).
- **Notas sem O.S.** entram no valor, porque a TAREFA é de sinistro (em novembro, R$ 192.909 em 16 notas).
- As tarefas ficam em `configuracao.json`. Tarefa de sinistro nova no 141 gera aviso ao atualizar.
- **Para conferir com o fornecedor:** notas 156440 e 156621 da Rota Oeste, de março, têm o mesmo valor (R$ 35.000), a mesma emissão e a mesma O.S. (250569). As duas estão somadas.

### Tempo de análise e assinatura de notas (definido em 30/12/2026, começou por Sinistros)

- **Base:** `sla-AAAA-MM-DD.csv`, exportado do Protocolo de notas. `Entrou` e `Saiu da etapa` são da assinatura do gestor, não da etapa atual: só a nota que ainda espera assinatura vem sem saída.
- **Conta:** dias corridos entre a chegada e a assinatura ÷ notas assinadas. A nota conta no mês em que foi assinada (ficha, item 4.7). O departamento sai do nome do gestor (`gestor_protocolo`, em `configuracao.json`).
- **Resultado de Sinistros:** novembro, desde o dia 17, 69 ÷ 34 = 2,0 dias. Dezembro, até o dia 29, 80 ÷ 20 = 4,0 dias. Geral, 149 ÷ 54 = 2,8 dias.
- **Esperando assinatura em 29/12:** 7 notas de Sinistros. Entram quando forem assinadas.
- **Duas notas em "Correção de OS"** (12218 e 12220) contam como assinadas em 22/12.
- **Filial:** o arquivo não informa a filial, então entram todas as notas do gestor.
- **Prazo:** o sistema usa SLA de 2 dias, e a ficha usa meta de 3. O painel segue a ficha.

## 6. Pontos a decidir

1. **Filial.** As fichas dizem "Todos os CNPJs Transmaroni", e o projeto usa só a filial 1. As O.S. são todas da filial 1, mas parte das notas delas foi lançada em outras. No S.O.S isso deixa fora R$ 1,55 milhão no ano, **20% do custo do setor**. Em Carretas são 9% e em Concessionárias, 5%.
2. **Tempo de Sinistros.** O exemplo da ficha (out/2026: 372 dias ÷ 73 veículos = 5) não se repete com os dados. O painel divide por O.S. e chega a 306 ÷ 66 = 4,6 dias. Falta saber como os 73 foram contados.
3. **Sinistro positivo ou negativo.** A ficha pede só os negativos, e o 706 não tem esse campo. Hoje entram todos.
4. **Setores sem departamento:** Manutenção Externa Outras Oficinas, Thermo King, Avaria e Manutenção Corporativa não estão em nenhum departamento.
5. **Metas sem valor:** custo médio, tempo de Sinistros e horas extras.
6. **Notas de manutenção sem O.S.:** R$ 20,0 milhões de janeiro a novembro. Sem O.S. não há setor, então não entram em nenhum departamento.

## 7. Correções nas fichas

- **Custo médio:** o texto alterna entre "cavalos" e "ativos" em Carretas, Concessionárias e S.O.S. O cálculo usa todos os veículos nesses três.
- **Horas extras e notas:** há trechos que citam "Sinistros" em fichas de outros departamentos.
- **Primeira tratativa:** a fórmula é em minutos, mas a unidade informada é horas.
- **Sinistros, item 2.4:** usa divisão onde as outras fichas usam multiplicação.
- **Planos preventivos:** falta definir o que é "vencida" e o que é "crítica".
- **Check-list:** a ficha está incompleta (23 campos obrigatórios em branco).
- **Sem ficha:** a relação de metas traz Notas Fiscais, Gestão Operacional e Gestão Administrativa, que não têm ficha e por isso não estão no painel.

## 8. Arquivos do projeto

| Arquivo | Para quê |
|---|---|
| `painel/index.html` | O painel. Abre com dois cliques, sem internet |
| `painel/casos/` | Listas de notas e O.S. que abrem ao clicar nos números. Têm placas e fornecedores: uso interno |
| `Layout-Indicadores-Manutencao.md` | Padrão visual e de interação do portal, seguido pelo painel |
| `sla-AAAA-MM-DD.csv` | Exportação SLA do Protocolo de notas. Pode haver mais de uma: vale a mais nova para cada nota |
| `Atualizar painel.bat` | Lê as extrações da pasta `dados` e atualiza o painel |
| `configuracao.json` | Metas, setores, responsáveis e bases. É o único arquivo para editar à mão |
| `gerar_dados.py` | Leitura do 141 e do 706 e os cálculos |
| `LEITURA_706.md` e `LEITURA_141_RESUMO_NOTAS_FISCAIS.md` | Regras de leitura de cada relatório |
