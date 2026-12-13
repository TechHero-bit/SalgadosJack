# Coxinha de Frango — imagens para vídeo cinematográfico

Gere com o built-in image_gen (skill imagegen). Todas VERTICAIS 2:3 (1024x1536), fotografia de
comida de publicidade, ultra realista, nítida, luz quente lateral de estúdio, tons dourados,
sem texto, sem logo, sem marca d'água, sem mãos. Referência de aparência do salgado:
frontend/public/assets/produtos/coxinha-frango.jpg e frontend/media/reels-src/cena/coxinha-frango-cena.png
(mini coxinha de festa, formato de gota, empanada dourada e crocante, recheio de frango desfiado
cremoso com cheiro-verde). Salve em frontend/media/reels-src/coxinha/.

1. `overhead.png` — vista EXATAMENTE DE CIMA (flat lay, câmera a 90° apontando para baixo, sem
   perspectiva). Tábua REDONDA de ardósia preta sobre mesa de madeira escura. Sobre a tábua, ~10 mini
   coxinhas deitadas em círculo, com as pontas apontando para fora, como uma flor/mandala; no centro
   uma coxinha partida ao meio mostrando o recheio de frango desfiado. Folhinhas de salsinha e
   farelinho de empanado espalhados. A tábua fica centralizada na horizontal, com o centro da tábua a
   45% da altura da imagem, ocupando ~85% da largura. Ao redor, só madeira escura (pode ter um
   guardanapo de linho e um potinho de molho nos cantos, cortados pela borda). Sem vapor.
2. `macro-cena.png` — close macro lateral (câmera na altura da mesa, ~10°): UMA mini coxinha em pé,
   partida ao meio, as duas metades levemente afastadas mostrando o recheio de frango desfiado
   cremoso, sobre uma pequena tábua de madeira; fundo de bar à noite com luzes quentes MUITO
   desfocadas (bokeh grande e redondo). A coxinha fica centralizada, ocupando ~70% da largura, com o
   centro a ~40% da altura. Profundidade de campo bem rasa.
3. `macro-fundo.png` — EDIÇÃO da imagem 2: remova a coxinha e a tábua, deixando só o fundo de bar
   desfocado e a superfície da mesa, preenchidos de forma natural. Mesmo tamanho e enquadramento.
4. `macro-coxinha.png` — EDIÇÃO da imagem 2: só a coxinha partida (com a tábua embaixo), recortada,
   com FUNDO TRANSPARENTE (PNG com alfa), bordas limpas. Peça fundo transparente e preserve o alfa.

Confira cada uma: a imagem 1 tem de ser realmente de cima (círculo da tábua redondo, não oval);
recheio visível; nada deformado. Se falhar, gere de novo. Copie os finais de
$CODEX_HOME/generated_images/... para os caminhos acima. Não edite outros arquivos. Liste os arquivos.
