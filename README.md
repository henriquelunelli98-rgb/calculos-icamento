# HL Engenharia - Lift Calculator

App de celular (PWA) feito a partir da planilha DESENVOLVIMENTO. Ele cobre cálculos de dispositivos de içamento: seções, perfis, flexão, flecha e outros. As fórmulas seguem ASME B30.20/BTH-1, NBR 8800, AISC 360 e EN 1993.

- Abra o link no celular e escolha **Adicionar à tela de início**: no iPhone é pelo Safari > Compartilhar; no Android, pelo Chrome > menu.
- Depois de aberto uma vez, funciona sem internet.
- Em ⚙ Configurações dá para trocar o tema (claro/escuro), a cor, o tamanho do texto, as casas decimais e os critérios de cálculo.

## Estrutura
- `index.html`, `app.css`, `js/`: o app.
- `dados/dados.json`: critérios, materiais, perfis e parafusos extraídos da planilha.
- `img/`: figuras.
- `sw.js`: funcionamento offline. Aumente a versão em `CACHE` a cada atualização.
- `ferramentas/servidor.ps1`: servidor local para testar em http://localhost:8080.
