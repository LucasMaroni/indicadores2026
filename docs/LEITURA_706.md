# Leitura do 706 (histórico de manutenções)

O leitor está em `gerar_dados.py` (função `ler_706`). Ele reconhece as colunas pelo título, então aceita os dois formatos abaixo.

## 1. Os dois formatos

| | Oficial (v11, `.xls`) | Base anual tratada (`.xlsx`) |
|---|---|---|
| Uso | Atualizações do projeto | Carga inicial de 2026 |
| Aba | `Sheet1` | `Base` |
| Cabeçalho | Segunda linha | Primeira linha da tabela |
| Linhas | Uma por O.S. | Uma por O.S. |
| Datas | Número serial do Excel | Data pronta |
| Situação da O.S. | Não tem: é calculada (regra 3) | `Situação da O.S` |
| Marca e modelo | Tem | Não tem: usa as 3 primeiras letras do chassi |
| Período | 01 a 29/12/2026 (6.837 O.S.) | Janeiro a novembro de 2026 (73.205 O.S.) |

## 2. Colunas usadas

| Dado | Título no v11 | Título na base anual |
|---|---|---|
| O.S. | `OS` | `O.S` |
| Placa | `Placa` | `Placa` |
| Setor | `Setor OS` | `Setor` |
| Classificação | `Classificacao` | `Classificação` |
| Conjunto | `Conjunto` | `Conjunto` |
| Abertura | `Data/Hora Entrada` | `Data entrada` |
| Fechamento | `Data Encerramento` | `Data encerramento` |
| Operação | `Operação` | `Operação` |
| Chassi | `Chassi` | `Chassi` |
| Filial | `Filial OS` | `Filial` |
| Última alteração | `Data Atualização` | `Data atualização` |
| Itens da O.S. | Última coluna, sem título | Não usa |

## 3. Regras

1. **Não usar `Total`, `Custo Mão de obra` e `Custo peças` como custo.** O valor vem dobrado. Nas 16.577 O.S. de 2026 com nota só delas, 12.592 (76%) têm `Total` igual a exatamente 2 vezes a nota. Dezembro, no formato oficial, repete o problema. O custo sai do 141, cruzado pelo número da O.S.
2. **O.S. repetida em dois arquivos:** vale a de `Data Atualização` mais recente.
3. **O.S. cancelada:** todos os itens estão como `(Cancelado)` na última coluna. `Situação Item` mostra só o primeiro item e não serve sozinha. Cancelada fica fora de todas as contas.
4. **Placa de uso interno:** `RAM2021` fica fora (4.150 O.S. na base anual), como já é feito na Campanha.
5. **Locação:** manda a `Classificação` (com `LOCACAO` sai, com `FROTA` fica). Só quando ela não diz, vale a `Operação`, que mostra a situação no dia da extração e não na data da O.S.
6. **Caminhão ou carreta:** pela marca. Sem marca, pelo chassi. `Tipo Veiculo` não é confiável. Em outubro, marca e chassi deram o mesmo resultado em todas as O.S. em que os dois foram reconhecidos.
7. **Setores só são comparáveis a partir de julho de 2026.** Até junho, boa parte das O.S. estava em `MANUTENÇÃO CORPORATIVA` (751 em junho, 42 em julho).
8. **Setor sem departamento definido** aparece como aviso ao atualizar. Para incluir, edite `setores` em `configuracao.json`.

## 4. Extração mensal

- Extrair o v11 do dia 01 ao último dia do mês e salvar no SharePoint, em `706 - Ordens de serviço`, com o nome começando por `706`.
- Extrair o 141 do mesmo período, com o nome começando por `141`.
- A ficha define a data de corte no dia 05 do mês seguinte.
- O.S. de meses anteriores que foram fechadas depois só se atualizam se o período delas for extraído de novo.
- Uma versão antiga do v11 (outubro) não trazia a lista de itens no fim. O gerador avisa se isso acontecer.

## 5. Conferências feitas

- As duas cargas somam 80.042 O.S., sem perda: 73.205 + 6.837.
- Outubro foi lido no formato oficial e comparado com a base anual (8.671 O.S.): placa igual em 99,97%, setor em 99,7%, classificação em 99,9% e data de entrada em 99,99%.
- Os indicadores foram refeitos por um cálculo separado. Só três meses diferiram, por três O.S. que existem apenas no arquivo de dezembro.

**O 706 tem nomes, telefones e possíveis CPFs. Não publicar nem enviar para fora.** O painel leva só placa, número da O.S., conjunto e valores.
