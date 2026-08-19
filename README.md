# AP102 — Central residencial

Dashboard residencial para o apartamento AP102, em Lajeado/RS, com clima, manchetes, gastos compartilhados, regras de convivência e minijogos.

## Estado do projeto

Aplicação web estática executada no navegador. O repositório não define etapa de instalação nem de compilação, salvo quando indicado abaixo.

## Funcionalidades

- Clima de Lajeado/RS via Open-Meteo
- Manchetes com fallback local
- Calculadora de gastos e exportação
- Regras de convivência
- Tetris e Space Invaders integrados
- Interface responsiva com tema espacial

## Tecnologias

- HTML5
- CSS3
- JavaScript
- Netlify Functions
- Open-Meteo
- html2canvas
- jsPDF

## Estrutura principal

- `index.html — interface`
- `style.css — estilos`
- `script.js — clima, notícias, gastos e jogos`
- `netlify/functions/headlines.js — função de manchetes`
- `netlify.toml — publicação da raiz e Functions`

## Executar localmente

Não há dependências de pacote nem comando de build registrado para este projeto. Abra `index.html` em um navegador moderno.

## Como usar

- Abra a central e aguarde o carregamento do clima.
- Use a área de gastos para registrar e exportar a divisão.
- Acesse regras e minijogos pelas seções da página.

## Integrações

- Open-Meteo para dados meteorológicos.
- A função `headlines` exige ambiente Netlify; localmente a interface pode usar manchetes de fallback.

## Testes

Não foi identificado script de teste automatizado. Valide manualmente os fluxos descritos em **Como usar**, em desktop e em viewport móvel.

## Publicação

- O `netlify.toml` define `publish = "."` e `functions = "netlify/functions"`.
- Não há comando de build.

## Limitações e segurança

- Sem autenticação ou backend de usuários.
- Dados externos dependem de rede.
- A exportação acontece no navegador.


## Requisitos

- Navegador moderno (Chrome, Edge, Firefox ou Safari)
- **Netlify CLI** (opcional) — para testar manchetes com Functions localmente: `netlify dev`

## Repositório

[thomasrangelbugs/ap102-room-dashboard](https://github.com/thomasrangelbugs/ap102-room-dashboard)

## Autor

**Thomas Rangel Bugs** — [github.com/thomasrangelbugs](https://github.com/thomasrangelbugs)
