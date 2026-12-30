# Indicadores de Manutenção: layout, cores e ícones

Retrato da tela na **v2.26.0** (30/12/2026). Portal Controle de Disponibilidade de Frota, Grupo Maroni.

Serve para manter o padrão ao mexer na tela ou para repetir o mesmo visual em outro projeto. Os valores foram tirados do código. Se a tela mudar depois desta versão, vale o código.

| O quê | Onde (repositório WORK_CDF) |
|---|---|
| Estrutura da tela | `src/indicadores.html` |
| Desenho, ícones e cliques | `src/indicadores.js` |
| Cores, grades e tamanhos | `src/styles.css` |
| Cálculos | `src/regras.js` |
| Ícones do menu lateral | `src/nav.js` |

---

## 1. Princípios do visual

- **Tudo em uma tela, sem rolar a página**, no computador. Referência mínima: 1366 x 657 úteis. Listas longas rolam dentro do próprio quadro.
- **A cor nunca informa sozinha.** Sempre há nome, número ou ícone junto.
- **Verde, laranja e vermelho são só para estado** (bom, atenção, ruim). Quantidade é azul.
- **O amarelo Maroni é identidade**, nunca cor de dado.
- **Quadros brancos sobre fundo cinza claro**, com borda fina, cantos arredondados e pouca sombra.
- **Títulos pequenos, em maiúsculas e negrito.** O destaque é do número.
- **Quase tudo é clicável** e abre a lista de casos daquele número.

---

## 2. Os três layouts

| Layout | Onde aparece | Classe no CSS |
|---|---|---|
| A. Visão Geral | VISÃO GERAL | `.painel--ind` |
| B. Painel | CONCESSIONÁRIAS | `.painel--ind-painel` |
| C. SLA | Todos os outros departamentos | `.painel--ind-painel` + `.painel--ind-sla` |

Em todos, o topo é a barra de departamentos: botões em pílula, e o escolhido fica preto com texto branco. No tema escuro inverte.

Os layouts B e C usam uma grade de 9 colunas, com espaço de `.8rem` entre os quadros. Valem a partir de 1100px de largura e 560px de altura. Abaixo disso, os quadros se empilham.

### A. Visão Geral

```
[ Resumo por categoria: GNV | DIESEL | SINISTROS | Total | Carretas ]
[ Por categoria (rosca) ] [ Por etapa (barras) ] [ Por marca (colunas) ]
[ Período: De / Até                                                  ]
[ Aceite da Manutenção  ] [ Reincidência       ] [ MTTR              ]
```

### B. CONCESSIONÁRIAS

```
[ Cenário hoje       ] [ Entraram hoje       ] [ Liberados hoje      ]
[ Aderência          ] [ Casos em tratativa por dia + anel da média  ]
[ de entregas        ] [ MTTR                ] [ Por categoria       ]
[ (altura toda)      ] [ Etapa    ] [ Marca    ] [ Por concessionária ]
```

```css
grid-template-areas:
  "orig orig orig orig orig orig orig orig orig"
  "k1   k1   k1   k2   k2   k2   k3   k3   k3"
  "prev prev prev dia  dia  dia  dia  dia  dia"
  "prev prev prev mttr mttr mttr cat  cat  cat"
  "prev prev prev eta  eta  mar  mar  forn forn";
```

### C. Departamentos com SLA

```
[ SLA de aceite      ] [ Resumo por categoria: GNV | DIESEL | Total  ]
[ (altura toda)      ] [ MTTR: tempo médio | mediana | entregues     ]
[                    ] [ Por etapa           ] [ Por marca           ]
```

```css
grid-template-areas:
  "orig orig orig orig orig orig orig orig orig"
  "sla  sla  sla  res  res  res  res  res  res"
  "sla  sla  sla  mttr mttr mttr mttr mttr mttr"
  "sla  sla  sla  eta  eta  eta  mar  mar  mar";
```

- Não tem a rosca por categoria, porque o resumo já traz os mesmos números.
- SINISTROS tem duas células a mais no resumo: sinistros positivos e sinistros negativos.

---

## 3. Cores

### 3.1 Estado

| Uso | Claro | Escuro | Variável |
|---|---|---|---|
| Bom: no prazo, dentro da meta, programado | `#1baf7a` | `#1baf7a` | `--ind-bom` |
| Atenção: reprogramado | `#e8890c` | `#c78400` | `--ind-alerta` |
| Ruim: excedido, fora da meta, fora do prazo | `#d03b3b` | `#d03b3b` | `--ind-critico` |
| Neutro | `#9aa0a8` | `#6f7580` | `--ind-neutro` |

### 3.2 Categoria

| Categoria | Claro | Escuro | Variável |
|---|---|---|---|
| GNV | `#169a86` | `#1c9f8a` | `--cat-gnv` |
| DIESEL | `#2b5cab` | `#4a82d4` | `--cat-diesel` |
| SINISTROS | `#d4801f` | `#c77a26` | `--cat-sinistro` |
| Total e carretas | `#0b0b0b` | `#f1f1ef` | `--tinta` |

### 3.3 Quantidade

| Uso | Claro | Escuro |
|---|---|---|
| Barras de etapa, marca e concessionária | `#1e3a5f` | `#6fa8dc` |
| Colunas dos casos por dia | `#1e3a8a` | `#4f6fc7` |
| Coluna de hoje | `#3b6ff5` | `#7aa2ff` |
| Anel da média e ícones azuis | `#2f6fd6` | `#5b93ea` |
| Ícone do Cenário hoje | `#1e3a5f` | `#8aa4c8` |

### 3.4 Base

| Uso | Claro | Escuro | Variável |
|---|---|---|---|
| Fundo da página | `#f4f4f1` | `#16171a` | `--plano` |
| Quadros | `#ffffff` | `#1f2126` | `--superficie` |
| Texto principal e números | `#0b0b0b` | `#f1f1ef` | `--tinta` |
| Texto secundário | `#52514e` | `#c2c3c0` | `--tinta-2` |
| Texto pequeno | `#6d6b66` | `#9a9b98` | `--tinta-3` |
| Bordas e divisórias | `#e4e3dd` | `#33363d` | `--hairline` |
| Fundo de células | `#fafaf8` | `#24262c` | `--sutil` |
| Fundo da célula de total e das barras | `#f7f7f4` | `#262930` | `--sutil-2` |
| Ao passar o mouse | `#f4f4f1` | `#292c33` | `--hover` |

### 3.5 Marca e menu lateral

| Uso | Cor |
|---|---|
| Amarelo Maroni | `#f5c518` |
| Fundo do menu lateral, nos dois temas | `#1c1f24` |
| Item ativo | Fundo cinza (18% de branco sobre o fundo), texto branco e fio amarelo à esquerda |

### 3.6 Selo da meta e botão de cálculo

| Peça | Texto (claro) | Texto (escuro) | Fundo (claro) |
|---|---|---|---|
| DENTRO DA META | `#0f7a53` | `#5fd6a6` | verde a 10% |
| FORA DA META | `#b42c2c` | `#f08a8a` | vermelho a 9% |
| Botão "Por usuário" ativo | `#2459ad` | `#8fb8f5` | azul a 9% |

### 3.7 Tons derivados

Os tons claros saem da cor principal, não são cores novas:

| Peça | Cor principal usada |
|---|---|
| Fundo do anel | 15% |
| Fundo das barras do SLA e da aderência | 15% |
| Fundo do círculo dos ícones | 12% a 14% |
| Contorno do círculo dos ícones | 26% a 30% |

Degradê dos anéis:

| Anel | Do tom claro | Ao tom cheio |
|---|---|---|
| Verde | `#5bdcab` | `#1baf7a` |
| Vermelho | `#f08a8a` | `#d03b3b` |
| Azul | `#7fb4ff` | `#2f6fd6` |

---

## 4. Tipografia e medidas

- **Fonte:** Aptos. Na falta dela, Segoe UI Variable, Segoe UI e a fonte do sistema.
- **Base no computador:** 15,36px (96%). Os tamanhos são em `rem`.
- **Cantos:** 10px nos quadros; pílula (999px) em botões, filtros, selos e barras.

| Elemento | Tamanho | Peso |
|---|---|---|
| Título de quadro | .72 a .78rem, maiúsculas | 700 |
| Número do anel | 2,1 a 3,2rem, conforme a altura da tela | 800 |
| Números do movimento do dia | 2,1rem | 800 |
| MTTR, tempo médio (layout C) | 1,9rem | 800 |
| MTTR, mediana e entregues (layout C) | 1,4rem | 700 |
| Números do resumo | 1,6rem | 700 |
| Tempo médio de aceite | 1,55rem | 800 |
| Texto de apoio | .66 a .74rem | 400 a 600 |

**Barras de etapa e marca no layout C:** as linhas se distribuem na altura do quadro. A barra vai de `.5rem` a `.85rem` de altura, e cada linha tem no máximo `5rem`.

---

## 5. Componentes

### Anel (SLA, aderência e média)
- Começa no topo e gira no sentido horário, com ponta branca luminosa.
- Tem um reflexo claro que dá a volta e um pulso na ponta, a cada 3,6s.
- No centro ficam o número, o "%" pequeno no alto e o nome embaixo.
- O número sobe em contagem ao abrir o departamento.

### SLA de aceite (layout C)

| Situação | Anel e borda de cima | Centro do anel | Selo |
|---|---|---|---|
| Tempo médio até 10 min | Verde | % NO PRAZO | DENTRO DA META |
| Tempo médio acima de 10 min | Vermelho | % EXCEDIDO | FORA DA META |

- A meta olha o **tempo médio**, não a porcentagem.
- Em cada caso, é "no prazo" o aceite em menos de 10 minutos.
- Embaixo do anel: o quadro do tempo médio com o selo e as barras "No prazo" (verde) e "Excedido" (vermelha).

### Aderência de entregas (CONCESSIONÁRIAS)
- Mesmo desenho do SLA, com o anel sempre verde.
- Três situações: Programado (verde), Reprogramado (laranja) e Fora do prazo (vermelho).

### Resumo por categoria
- Células com fio de 3px à esquerda na cor da categoria, quadradinho da mesma cor e o número grande.
- A célula do total tem o fio preto e mostra "cavalos + carretas".

### MTTR
- Três números lado a lado, separados por linhas finas.
- No layout C, cada um tem um ícone em círculo. O tempo médio é o maior.

### Casos em tratativa por dia (CONCESSIONÁRIAS)
- Uma coluna por dia, com linhas de grade tracejadas.
- Dia sem caso vira um tracinho cinza. Hoje fica em azul mais claro. O pico tem o número em negrito.
- À direita, o anel azul com a média diária e o pico do período.

### Filtro de período
- Pílula com ícone de calendário e as duas datas, no canto superior direito do quadro da esquerda.
- Começa no mês atual, do dia 1 até hoje.
- Na VISÃO GERAL, são os campos De / Até acima dos quadros de baixo.

### Forma de cálculo ("Por caso" / "Por usuário")
- Botão discreto no canto superior direito: no resumo (layout C) ou nos casos por dia (CONCESSIONÁRIAS). Não aparece na VISÃO GERAL.
- **Por caso (padrão):** conta para o departamento escolhido ao aceitar o caso.
- **Por usuário:** conta para o departamento do perfil de quem aceitou ou recebeu o caso. O botão fica azul.
- Ao reabrir a tela, volta sempre para "Por caso".

---

## 6. Ícones

São desenhos SVG em linha, sem biblioteca externa. Padrão: `viewBox="0 0 24 24"`, sem preenchimento, traço na cor do texto (`currentColor`) e pontas arredondadas.

```html
<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"
     stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
  <!-- desenho da tabela -->
</svg>
```

### 6.1 Dentro da tela

| Ícone | Uso | Cor | Traço | Desenho |
|---|---|---|---|---|
| Certo | No prazo, Programado | Verde | 2.4 | `<path d="M6.5 12.5l3.6 3.6 7.4-8.2"/>` |
| Seta circular | Reprogramado | Laranja | 2.4 | `<path d="M19 12a7 7 0 1 1-2.05-4.95"/><path d="M19.2 4.6v3.8h-3.8"/>` |
| Exclamação | Excedido, Fora do prazo | Vermelho | 2.4 | `<path d="M12 7.2v5.6"/><path d="M12 16.6v.01"/>` |
| Relógio | MTTR, tempo médio | Azul | 2 | `<path d="M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16z"/><path d="M12 7.6V12l3 1.9"/>` |
| Barrinhas | MTTR, mediana | Azul | 2 | `<path d="M5 19v-5M9.7 19V9.5M14.3 19V5M19 19v-7"/>` |
| Certo | MTTR, entregues | Verde | 2 | `<path d="M5.5 12.5l4.2 4.2 8.8-9.4"/>` |
| Relógio | Cenário hoje | Azul escuro | 2.2 | `<circle cx="12" cy="12" r="8"/><path d="M12 7.6V12l3 1.9"/>` |
| Seta para baixo | Entraram hoje | Azul | 2.2 | `<path d="M12 4v10.5M7.5 10.2l4.5 4.5 4.5-4.5M5 19.5h14"/>` |
| Certo | Liberados hoje | Verde | 2.2 | `<path d="M5.5 12.5l4.2 4.2 8.8-9.4"/>` |
| Seta subindo | Mais que ontem | Cinza | 2.2 | `<path d="M5 16.5l5.5-5.5 3.5 3.5L19.5 9M15 9h4.5v4.5"/>` |
| Seta descendo | Menos que ontem | Cinza | 2.2 | `<path d="M5 7.5l5.5 5.5 3.5-3.5 5.5 5.5M15 15h4.5v-4.5"/>` |
| Seta subindo | Pico de casos | Verde | 2 | `<path d="M4 16.5l5.5-5.5 3.5 3.5L19.5 8M15 8h4.5v4.5"/>` |
| Caminhão | Título dos casos por dia | Cinza | 1.8 | `<path d="M2.5 6.5h11v9h-11zM13.5 9.5h4l3 3.2v2.8h-7"/><circle cx="6.5" cy="17" r="1.6"/><circle cx="16.5" cy="17" r="1.6"/>` |
| Calendário | Filtro de período | Cinza | 1.8 | `<rect x="4" y="5.5" width="16" height="14" rx="2.5"/><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4"/>` |
| Três linhas | Forma de cálculo | Cinza; azul se ativo | 2 | `<path d="M4 6.5h16M7 12h10M10 17.5h4"/>` |

**Ícone em círculo** (situações, MTTR e movimento do dia): círculo de 2 a 2,5rem, com fundo claro e contorno fino na mesma cor do ícone.

Quando o quadro fica estreito, o ícone das situações vira um ponto colorido antes do nome.

### 6.2 Menu lateral

| Tela | Desenho |
|---|---|
| Casos Operacional | `<path d="M3 7h11v9H3z"/><path d="M14 10.5h3.6L21 14v2h-7z"/><circle cx="7" cy="18" r="1.7"/><circle cx="17.3" cy="18" r="1.7"/>` |
| Histórico | `<path d="M3.6 12a8.4 8.4 0 1 0 2.4-5.9"/><path d="M3 3.6v4.2h4.2"/><path d="M12 7.8V12l2.9 1.7"/>` |
| Checklists de Manutenção | `<rect x="5" y="4.4" width="14" height="16.6" rx="2"/><path d="M9.2 4.4V3h5.6v1.4"/><path d="M8.6 12.6l2.3 2.3 4.6-4.7"/>` |
| Parceiros Comerciais | `<path d="m11 17 2 2a1 1 0 1 0 3-3"/><path d="m14 14 2.5 2.5a1 1 0 1 0 3-3l-3.88-3.88a3 3 0 0 0-4.24 0l-.88.88a1 1 0 1 1-3-3l2.81-2.81a5.79 5.79 0 0 1 7.06-.87l.47.28a2 2 0 0 0 1.42.25L21 4"/><path d="m21 3 1 11h-2"/><path d="M3 3 2 14l6.5 6.5a1 1 0 1 0 3-3"/><path d="M3 4h8"/>` |
| Mapa de Fornecedores | `<path d="M12 21s-6.6-5.6-6.6-11a6.6 6.6 0 0 1 13.2 0c0 5.4-6.6 11-6.6 11z"/><circle cx="12" cy="10" r="2.4"/>` |
| Painel de Disponibilidade | `<path d="M3.9 18.2a8.4 8.4 0 1 1 16.2 0"/><path d="M12 18.2 16.1 13"/><circle cx="12" cy="18.2" r="1.15"/>` |
| Indicadores de Manutenção | `<path d="M4 20V10"/><path d="M10 20V4"/><path d="M16 20v-7"/><path d="M21 20H3"/>` |
| Gerenciamento de Usuários | `<circle cx="12" cy="8.2" r="3.6"/><path d="M5.2 19.9a6.8 6.8 0 0 1 13.6 0"/>` |
| Importar | `<path d="M12 3.2v9.6"/><path d="M8.2 9.4 12 13.2l3.8-3.8"/><path d="M4.2 16v4.2h15.6V16"/>` |
| FAQ | `<circle cx="12" cy="12" r="8.8"/><path d="M9.5 9.4a2.6 2.6 0 0 1 5 .9c0 1.8-2.5 2.2-2.5 3.8"/><circle cx="12" cy="17.1" r=".55"/>` |
| Sair | `<path d="M14.5 4h3.9A1.6 1.6 0 0 1 20 5.6v12.8a1.6 1.6 0 0 1-1.6 1.6h-3.9"/><path d="M9.6 8.4 13.2 12l-3.6 3.6"/><path d="M13.2 12H4"/>` |
| Recolher menu | `<rect x="3.2" y="4.2" width="17.6" height="15.6" rx="2.4"/><path d="M9.6 4.2v15.6"/>` |

---

## 7. Antes de mudar o layout

1. Conferir em 1366x657, 1536x730 e 1920x960: a página não pode rolar.
2. Conferir nos temas claro e escuro.
3. Testar com muitas etapas (11 ou mais) e com nenhum caso.
4. Usar as variáveis da seção 3, sem escrever cor nova direto no componente.
5. Mudança em CONCESSIONÁRIAS pode afetar os outros departamentos, porque o layout C parte do B.
