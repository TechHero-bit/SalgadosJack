# Reels cinematográficos — imagens de cada produto

Mesmo roteiro da Coxinha de Frango (veja BRIEF-coxinha-cinematico.md e a pasta
cinematico/coxinha-frango/ como referência de enquadramento), agora com uma DIREÇÃO DE ARTE
própria para cada produto (lista abaixo).

Para cada produto, gere com o built-in image_gen (skill imagegen) QUATRO imagens VERTICAIS 2:3
(1024x1536) e salve em `frontend/media/reels-src/cinematico/<id>/`:

1. `overhead.png` — vista EXATAMENTE DE CIMA (flat lay, câmera a 90°, sem perspectiva). A peça
   de servir indicada na direção (sempre REDONDA vista de cima) fica centralizada na horizontal,
   com o centro a 45% da altura da imagem, ocupando ~85% da largura. Os salgados ficam arrumados
   em círculo (pontas/lados para fora) e no centro um salgado partido mostrando o recheio.
   Ao redor só a superfície e no máximo dois objetos de cena nos cantos, cortados pela borda.
   Sem vapor.
2. `macro-cena.png` — close macro lateral (câmera na altura da mesa, ~10°): UM salgado partido
   ao meio, as duas metades levemente afastadas mostrando o recheio, sobre o apoio indicado;
   fundo do ambiente indicado MUITO desfocado. O salgado fica centralizado, ocupando ~70% da
   largura, com o centro a ~40% da altura. Profundidade de campo bem rasa.
3. `macro-fundo.png` — EDIÇÃO da imagem 2: remova o salgado e o apoio, deixando só o fundo
   desfocado e a superfície, preenchidos de forma natural. Mesmo tamanho e enquadramento.
4. `macro-salgado.png` — EDIÇÃO da imagem 2: só o salgado partido (com o apoio embaixo),
   recortado, com FUNDO TRANSPARENTE (PNG com alfa), bordas limpas. MESMO tamanho (1024x1536)
   e mesma posição da imagem 2 — não recorte nem reposicione. Preserve o alfa.

## Regras para NÃO parecer IA (valem para todas)

- Fotografia de comida de publicidade, real, nítida, luz de uma fonte principal só (lateral,
  quente), sombras com direção coerente. Nada de brilho mágico, raios de luz, aura, faíscas,
  fumaça dramática, reflexos impossíveis ou bokeh exagerado em forma de estrela.
- Salgado de festa em tamanho MINI, com imperfeições reais: empanado irregular, farelinhos soltos,
  tamanhos levemente diferentes entre si, um ou outro mais tostado. Nada simétrico demais,
  nada plástico/encerado, sem brilho de óleo exagerado.
- Recheio com textura verdadeira (fibras, pedacinhos, queijo puxando de forma natural), cores
  naturais, sem saturação de desenho animado.
- Aparência IGUAL à foto do cardápio indicada (formato, cor do empanado, recheio).
- Objetos de cena simples, reais e coerentes com o Brasil; sem texto, sem rótulo, sem logo,
  sem marca d'água, sem mãos, sem pessoas.

Confira cada imagem antes de salvar: a 1 tem de ser realmente de cima (peça redonda, não oval);
recheio visível; nada deformado; contorno do recorte limpo e alinhado à imagem 2.
Se falhar, gere de novo. Copie os finais de $CODEX_HOME/generated_images/... para os caminhos
acima. Não edite nenhum outro arquivo do projeto (em especial, não crie nem altere direcao.json).

## Situação (atualize ao retomar)

Todos os 17 produtos têm as 4 imagens e o reel renderizado (NÃO refaça):
coxinha-queijo-alho, bolinha-queijo, mini-pastel-carne, mini-pastel-frango,
enroladinho-salsicha, mini-pastel-pizza, mini-pastel-doce-de-leite, churros-chocolate,
kibe, croquete-calabresa, croquete-milho-queijo, travesseiro-pizza, cento-misto-classico,
mini-pastel-queijo, mini-pastel-queijo-alho, churros-doce-de-leite (e coxinha-frango).
Observações (13/12/2026): o macro-salgado.png do croquete-milho-queijo foi refeito por
diferença entre macro-cena e macro-fundo (o gerado vinha sem alfa e com aura dourada);
mini-pastel-queijo usa macro_zoom 1.15. Pendências menores, se quiser refazer: no overhead do
mini-pastel-queijo-alho o pastel partido está no anel, não no centro (o centro tem alho);
no close do cento-misto-classico o kibe de trás encosta na borda direita.

## Direção de arte por produto

Foto de referência de cada um: `frontend/public/assets/produtos/<foto>`.

### coxinha-queijo-alho — foto: coxinha-queijo-alho.jpg
Cozinha rústica de interior. Overhead: tábua redonda de ardósia escura sobre mesa de madeira de
demolição; dentes de alho com casca e raminhos de salsinha entre as coxinhas. Macro: coxinha em
pé partida, queijo branco cremoso com pontinhos de alho; apoio: tábua pequena de madeira; fundo:
cozinha à noite com uma luz âmbar de pendente, réstia de alho pendurada (desfocada).

### bolinha-queijo — foto: bolinha-queijo.jpg
Boteco de esquina. Overhead: cesta redonda de palha forrada com papel manteiga amassado, cheia
de bolinhas; mesa de fórmica vermelha antiga; canto: guardanapo de papel. Macro: bolinha partida
com o queijo esticando entre as metades; apoio: o papel manteiga; fundo: balcão de boteco com
garrafas e luz de neon quente bem desfocadas (sem texto legível).

### croquete-calabresa — foto: croquete-calabresa.jpg
Bar noturno. Overhead: tábua redonda de madeira escura com marcas de faca; rodelas de calabresa
tostadas e pimentas biquinho espalhadas; canto: copo de cerveja (sem marca). Macro: croquete
partido mostrando calabresa moída avermelhada; apoio: tábua de madeira; fundo: bar à noite com
luzes âmbar.

### croquete-milho-queijo — foto: croquete-milho-queijo.jpg (milho PICADO, não grãos inteiros)
Fim de tarde no interior. Overhead: travessa redonda de cerâmica artesanal cor creme sobre
mesa de madeira clara; palha de milho seca e uma espiga partida num canto. Macro: croquete
partido com creme de milho picado e queijo derretido; apoio: palha de milho; fundo: varanda
com luz dourada de pôr do sol bem desfocada.

### enroladinho-salsicha — foto: enroladinho-salsicha.jpg
Festa de aniversário infantil. Overhead: prato redondo de papelão dourado (de festa) sobre
toalha branca; enroladinhos em leque; canto: dois potinhos com ketchup e mostarda.
Macro: enroladinho partido mostrando a salsicha; apoio: guardanapo de papel; fundo: mesa de
festa com luzinhas coloridas e balões bem desfocados.

### kibe — foto: kibe.jpg
Casa de esfiha/árabe. Overhead: tábua redonda de madeira de oliveira; folhas de hortelã e
meias-luas de limão; canto: potinho de coalhada seca com azeite. Macro: kibe partido mostrando
carne com trigo; apoio: tábua de oliveira; fundo: parede de azulejos estampados com luz quente
de fim de tarde, desfocada.

### travesseiro-pizza — foto: travesseiro-pizza.jpg
Pizzaria. Overhead: pá/tábua redonda de pizza de madeira, salpicada de farinha; folhas de
manjericão e tomates-cereja; canto: potinho de orégano. Macro: travesseiro partido com queijo
derretido e molho de tomate; apoio: tábua de pizza; fundo: forno a lenha com brasas
alaranjadas bem desfocadas.

### mini-pastel-carne — foto: pastel-carne.jpg
Feira livre. Overhead: bandeja redonda de alumínio forrada com papel manteiga; pastéis em
círculo; canto: copo de caldo de cana. Macro: pastel partido com carne moída temperada; apoio:
papel manteiga; fundo: barraca de feira com lona listrada e luz do dia, desfocada.

### mini-pastel-frango — foto: pastel-frango.jpg (use também novas/pastel-frango-v2.png)
Pastelaria de bairro. Overhead: cesta redonda de arame forrada com papel; cheiro-verde picado
espalhado; canto: vidrinho de pimenta. Macro: pastel partido com frango desfiado e cheiro-verde;
apoio: o papel; fundo: balcão de pastelaria com azulejo branco e luz quente, desfocado.

### mini-pastel-queijo — foto: pastel-queijo.jpg
Lanchonete clássica. Overhead: prato redondo de ágata branca com borda azul sobre mesa de
madeira; pastéis em círculo. Macro: pastel partido com queijo esticando; apoio: prato de
ágata; fundo: lanchonete antiga com luz de fim de tarde pela janela, desfocada.

### mini-pastel-queijo-alho — foto: pastel-queijo-alho.jpg
Rústico noturno. Overhead: tábua redonda de ardósia; alho assado partido e raminhos de
alecrim; canto: potinho de azeite. Macro: pastel partido com queijo e alho dourado; apoio:
ardósia; fundo: cozinha escura com luz de vela/âmbar.

### mini-pastel-pizza — foto: pastel-pizza.jpg
Cantina italiana. Overhead: tábua redonda de madeira clara sobre toalha xadrez vermelha e
branca; manjericão e tomate fatiado. Macro: pastel partido com queijo, presunto e tomate;
apoio: tábua; fundo: cantina com garrafas e luz quente, desfocada.

### mini-pastel-doce-de-leite — foto: pastel-doce-de-leite.jpg
Café da tarde em casa de vó. Overhead: prato redondo de porcelana branca com borda florida
discreta, pastéis polvilhados com açúcar e canela; canto: potinho de doce de leite com colher
e xícara de café. Macro: pastel partido com doce de leite escorrendo; apoio: o prato; fundo:
cozinha clara com luz suave de janela (dia), desfocada.

### churros-chocolate — foto: churros-chocolate.jpg
Cafeteria à noite. Overhead: prato redondo de cerâmica escura; mini churros em círculo com
açúcar e canela; canto: potinho de chocolate derretido. Macro: churro partido com recheio de
chocolate escorrendo; apoio: o prato; fundo: cafeteria com luz baixa âmbar.

### churros-doce-de-leite — foto: churros-doce-de-leite.jpg
Quermesse/parque à noite. Overhead: tábua redonda de madeira clara com papel kraft; churros
em círculo; canto: cone de papel kraft. Macro: churro partido com doce de leite cremoso;
apoio: papel kraft; fundo: quermesse com varal de lâmpadas bem desfocado.

### cento-misto-classico — foto: cento-misto.jpg
Mesa de festa. Overhead: tábua redonda grande de madeira com os clássicos misturados em anéis
(coxinhas, bolinhas de queijo, kibes, enroladinhos, croquetes); no centro uma coxinha partida.
Macro: trio de salgados juntos (uma coxinha partida na frente, uma bolinha e um kibe atrás);
apoio: tábua de madeira; fundo: festa com luzes quentes desfocadas.
