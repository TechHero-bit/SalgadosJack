# Cenas de mesa em camadas para os Reels — Salgados Jack

Objetivo: cada produto vira um vídeo com câmera "3D" (parallax). Para isso preciso de 3 imagens
por produto, geradas com o built-in image_gen (skill imagegen). Faça APENAS os itens do seu LOTE
(indicado na mensagem que te chamou). Caminhos relativos à pasta frontend/.

## Por produto
1. `media/reels-src/cena/<id>-cena.png` — VERTICAL 2:3 (1024x1536). Foto realista do produto
   SERVIDO num prato/tábua sobre uma mesa de madeira, num bar/salão de festa aconchegante à noite,
   luzes quentes desfocadas (bokeh) ao fundo, profundidade de campo rasa, câmera a ~35° de cima,
   bem perto do prato. Acessórios discretos nas laterais (copo de guaraná ou chopp, guardanapo,
   potinho de molho) e no máximo uma pessoa MUITO desfocada ao fundo, sem rosto nítido.
   O prato fica CENTRALIZADO, ocupando ~80% da largura, com o centro do prato a ~40% da altura
   (o terço de baixo da imagem é mesa, porque lá entra texto). Use a foto de referência do produto
   para a aparência do salgado (mesma massa, cor, recheio, tamanho mini). Sem texto, logo ou marca d'água.
2. `media/reels-src/cena/<id>-fundo.png` — EDIÇÃO da imagem 1: remova o prato e toda a comida,
   preenchendo a mesa de madeira de forma natural. Mantenha todo o resto (luzes, acessórios,
   enquadramento) igual. Mesmo tamanho 1024x1536.
3. `media/reels-src/cena/<id>-prato.png` — EDIÇÃO da imagem 1: só o prato com a comida, recortado,
   com FUNDO TRANSPARENTE (PNG com alfa), sem a mesa, sem sombra no chão, bordas limpas.
   Peça explicitamente fundo transparente ao image_gen e preserve o alfa.

Confira cada resultado: comida igual à referência, prato inteiro (não cortado) no recorte,
fundo realmente transparente na imagem 3, e nenhuma mão/dedo deformado. Se falhar, gere de novo.
Copie os finais de $CODEX_HOME/generated_images/... para os caminhos acima. Não edite outros arquivos.
Ao final, liste os arquivos salvos.

## Produtos
| lote | id | referência | como servir |
|---|---|---|---|
| A | coxinha-frango | public/assets/produtos/coxinha-frango.jpg | prato branco com mini coxinhas, uma aberta mostrando frango |
| A | coxinha-queijo-alho | public/assets/produtos/coxinha-queijo-alho.jpg | prato com mini coxinhas, uma partida com queijo esticando |
| A | bolinha-queijo | public/assets/produtos/bolinha-queijo.jpg | prato com bolinhas de queijo, uma aberta com queijo puxando |
| A | croquete-calabresa | public/assets/produtos/croquete-calabresa.jpg | tábua com croquetes de calabresa, um cortado |
| A | croquete-milho-queijo | media/reels-src/novas/croquete-milho-queijo.png | prato com croquetes de milho, um aberto com creme de milho e queijo |
| A | enroladinho-salsicha | public/assets/produtos/enroladinho-salsicha.jpg | prato com enroladinhos, um cortado mostrando a salsicha |
| A | kibe | public/assets/produtos/kibe.jpg | prato com mini kibes e rodelas de limão |
| A | travesseiro-pizza | public/assets/produtos/travesseiro-pizza.jpg | prato com travesseiros de pizza, um aberto com queijo e presunto |
| A | cento-misto-classico | public/assets/produtos/cento-misto.jpg | travessa grande com salgados sortidos (coxinha, kibe, bolinha, croquete, enroladinho) |
| B | mini-pastel-carne | public/assets/produtos/pastel-carne.jpg | cestinha/prato com mini pastéis retangulares, um aberto com carne |
| B | mini-pastel-frango | media/reels-src/novas/pastel-frango-v2.png (se não existir, use public/assets/produtos/pastel-carne.jpg só para o formato) | mini pastéis retangulares, um aberto com frango desfiado |
| B | mini-pastel-queijo | public/assets/produtos/pastel-queijo.jpg | mini pastéis, um aberto com queijo esticando |
| B | mini-pastel-queijo-alho | public/assets/produtos/pastel-queijo-alho.jpg | mini pastéis com alho dourado ao lado, um aberto com queijo |
| B | mini-pastel-pizza | public/assets/produtos/pastel-pizza.jpg | mini pastéis com tomate-cereja e manjericão, um aberto |
| B | mini-pastel-doce-de-leite | media/reels-src/novas/pastel-doce-de-leite.png | mini pastéis com açúcar e canela, um aberto com doce de leite |
| B | churros-chocolate | public/assets/produtos/churros-chocolate.jpg | prato com mini churros e potinho de chocolate, um escorrendo chocolate (mesa de festa de aniversário) |
| B | churros-doce-de-leite | public/assets/produtos/churros-doce-de-leite.jpg | prato com mini churros, um partido com doce de leite (mesa de festa de aniversário) |
