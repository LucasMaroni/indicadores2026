# Indicadores de Manutenção 2026

Painel web dos indicadores de manutenção, separado por departamento. Site: https://lucasmaroni.github.io/indicadores2026/

> **Atenção:** o repositório e o site são públicos, com os dados do painel (placas, fornecedores e valores). As planilhas e o SLA nunca sobem.

## Bases usadas hoje

| Base | O que traz | Usada em |
|---|---|---|
| **141** (Rodopar) | Notas fiscais de entrada | Custo médio de manutenção |
| **706** (Rodopar) | Ordens de serviço | Custo médio e tempo médio de manutenção |
| **SLA** (Protocolo de notas) | Chegada e assinatura de cada nota | Tempo de análise e assinatura de notas |

## Indicadores calculados

| Indicador | Departamentos | Conta |
|---|---|---|
| Custo médio de manutenção | Sinistros | Notas com tarefa de sinistro ÷ O.S. do setor SINISTRO |
| Custo médio de manutenção | Carretas, Concessionárias, Preventivas, S.O.S | Notas das O.S. do departamento ÷ veículos com O.S. no mês |
| Tempo médio de manutenção | Sinistros | Dias das O.S. ÷ quantidade de O.S. |
| Tempo de análise e assinatura de notas | Sinistros | Dias até assinar ÷ notas assinadas |

São 7 indicadores com dados, de 43 previstos. Os outros aparecem no painel como "Aguardando base". A situação de cada um está em [docs/ANALISE_INDICADORES.md](docs/ANALISE_INDICADORES.md).

## Como usar

**Primeira vez**

1. Instale o Python 3.12.
2. Na pasta do projeto, rode `pip install -r requirements.txt`.

**Todo mês**

1. Coloque as extrações do 141, do 706 e do SLA no SharePoint: `ProTech - Manutenção Corporativa` > `Indicadores de Manutenção 2026` > `00 - Bases gerais`. O OneDrive traz os arquivos para o computador.
2. Dê dois cliques em `Atualizar painel.bat`. Leva cerca de 1 minuto.
3. Leia os avisos da tela preta. O painel abre sozinho no fim.

4. Envie as mudanças da pasta `painel` para o GitHub (commit e push). O site se atualiza sozinho em poucos minutos.

Para só consultar neste computador, abra `painel/index.html`.

## Estrutura

```
├── Atualizar painel.bat     Atualiza e abre o painel
├── configuracao.json        Metas, setores, tarefas e textos. É o único arquivo para editar à mão
├── gerar_dados.py           Lê as três bases e faz as contas
├── requirements.txt         Bibliotecas do Python
├── dados/                   Reserva local das extrações (não sobem)
├── painel/                  O site
│   ├── index.html
│   ├── estilo.css
│   ├── painel.js
│   ├── logo.png
│   ├── dados.js             Gerado, com os números do site
│   └── casos/               Listas por departamento, geradas
├── docs/                    Regras de leitura, análise e padrão visual
├── .github/workflows/       Publica o site a cada envio
└── testes/                  Conferência automática das telas
```

## Documentação

- [Análise dos indicadores](docs/ANALISE_INDICADORES.md): situação, regras de cálculo e pontos a decidir
- [Leitura do 141](docs/LEITURA_141_RESUMO_NOTAS_FISCAIS.md)
- [Leitura do 706](docs/LEITURA_706.md)
- [Padrão visual](docs/Layout-Indicadores-Manutencao.md)

## Regras que não podem ser esquecidas

- Só entram dados da **Filial 1** no 141 e no 706. O SLA não informa a filial.
- Os setores do 706 só são comparáveis **de julho de 2026 em diante**.
- A coluna `Total` do 706 vem dobrada. O custo sai sempre do 141.
- Em Sinistros, **carretas e O.S. canceladas não contam**.

## Testes

Com o painel já atualizado, rode no PowerShell 7:

```powershell
./testes/testar.ps1
```

Abre o painel no Edge em cinco tamanhos de tela e compara os números, as listas e o layout com os dados. O esperado é `falhas: 0` em todas as linhas.
