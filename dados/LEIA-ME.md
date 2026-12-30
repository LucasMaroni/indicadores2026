# Dados

O lugar oficial das extrações é o SharePoint (`Indicadores de Manutenção 2026` > `00 - Bases gerais`). Esta pasta é a reserva: só é lida quando a base não está lá. Os arquivos ficam só no computador: o `.gitignore` impede que subam para o GitHub.

| Base | Nome do arquivo | Período | De onde vem |
|---|---|---|---|
| **141** | começa com `141` (`.xls`) | Dia 01 ao último dia do mês | Rodopar, resumo de notas fiscais de entrada |
| **706** | começa com `706` (`.xls`, formato v11) | Dia 01 ao último dia do mês | Rodopar, histórico de manutenções realizadas |
| **SLA** | `sla-AAAA-MM-DD.csv` | Exportar depois do último dia do mês | Protocolo de notas fiscais |

- Pode haver mais de um arquivo de cada base. Se a mesma nota ou O.S. aparecer em dois, ela conta uma vez.
- A pasta principal do projeto também serve de reserva.
- Não abra e salve as planilhas antes de usar: o programa espera o arquivo como saiu do sistema.
