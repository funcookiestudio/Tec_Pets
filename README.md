# Tec Pets

Jogo de bichinho virtual com pets robôs (HTML + Three.js).

Publicado no Cloudflare (Worker `tec-pets-push`, que entrega o jogo e os avisos; ver `push-server/wrangler.toml`)
e também pelo GitHub Pages, a partir da branch `main`.

Para rodar no computador, use um servidor local (ex.: `python -m http.server`); abrir o `index.html` direto não carrega os modelos.

## App instalável (PWA)
O jogo pode ser instalado no celular e no computador e funciona sem internet.
Depois de mudar qualquer arquivo, rode `python build-sw.py` antes de enviar, para os aparelhos receberem a atualização.
