# BarraKite

App da guarderia de kite na **Praia da Barra do Ceará, Fortaleza – CE**, para praticantes de kitesurf.

## O que o app faz

- **Condições** — vento ao vivo em nós da Praia da Barra do Ceará (Open-Meteo), gráfico hora a hora, melhor janela do dia, sugestão de tamanho de kite e tábua de maré de Fortaleza (Porto de Mucuripe).
- **Downwind GPS** — crie um grupo com código de 4 caracteres, compartilhe com os amigos e acompanhe a trilha e os km neste aparelho (geolocalização do navegador).
- **Rankings** — registre seu salto mais alto (m) e a maior distância em km do downwind e veja os rankings da sessão.
- **Guarderia** — onde estamos (R. Dr. José Roberto Sales, 951 A - Barra do Ceará, Fortaleza - CE, 60332-810), como chegar, mapa e WhatsApp da guarderia. Clientes podem pedir para montar o kite (nome, tamanho, dia/horário, prancha e trapézio junto) e solicitar outros serviços — o pedido abre o WhatsApp da guarderia com a mensagem pronta.

## Paleta

Azul `#0B5FA5`, azul claro `#29A9E1`, laranja `#FF7A00` e branco.

## Como usar

É um site estático, sem backend e sem build. Basta abrir o arquivo `index.html` no navegador, ou publicar a pasta em qualquer hospedagem estática (GitHub Pages, Netlify, Vercel etc.).

- `index.html` — estrutura do app (4 abas)
- `styles.css` — visual azul, laranja e branco
- `app.js` — vento ao vivo, maré, GPS, rankings e WhatsApp

## Instalação no celular (PWA)

- **Android (Chrome):** menu ⋮ → “Instalar app” ou “Adicionar à tela inicial”.
- **iPhone (Safari):** Compartilhar → “Adicionar à Tela de Início”.

## Observações da versão pública

- O vento ao vivo precisa de internet (Open-Meteo). Sem internet, a tábua de maré embutida continua disponível.
- Rankings e trilhas de downwind ficam salvos neste aparelho (localStorage / sessão) — não são compartilhados entre aparelhos nesta versão pública.
- A tábua de maré embutida cobre 04 a 07/12/2026 (fonte: tabuademares.com). A maré de dias posteriores precisa ser atualizada nesta versão estática.
