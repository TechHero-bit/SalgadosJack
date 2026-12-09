# Cenas verticais para os vídeos (Reels) — Salgados Jack

Para CADA item da tabela abaixo, gere UMA imagem com o built-in image_gen (skill imagegen),
formato VERTICAL retrato 2:3 (1024x1536). Faça uma chamada por item.

Use a foto de referência indicada (caminho relativo a frontend/) como referência visual do
produto: o salgado precisa ter a MESMA aparência (massa, cor, recheio, tamanho mini), mas a
composição deve ser DIFERENTE da foto de referência — é a "outra cena" do vídeo.

Estilo obrigatório para todas:
- fotografia de comida realista, macro, nítida, fundo preto/escuro de estúdio, luz quente lateral
- os salgados empilhados/arrumados sobre uma tábua de madeira escura ou pedra ardósia preta,
  com leve vapor subindo (doces: sem vapor, com açúcar e canela caindo)
- o produto ocupa o TERÇO DO MEIO / SUPERIOR da imagem; o terço de baixo é superfície escura
  quase vazia (lá vai texto da interface por cima)
- tamanho de festa (mini), dourado e crocante
- sem texto, sem logo, sem marca d'água, sem pessoas (no máximo uma mão com luva de nitrilo PRETA)

| arquivo de saída | referência | cena |
|---|---|---|
| coxinha-frango.png | public/assets/produtos/coxinha-frango.jpg | pilha de mini coxinhas, uma aberta mostrando frango desfiado |
| coxinha-queijo-alho.png | public/assets/produtos/coxinha-queijo-alho.jpg | mini coxinhas, uma partida com queijo derretido esticando |
| bolinha-queijo.png | public/assets/produtos/bolinha-queijo.jpg | pirâmide de bolinhas de queijo, uma aberta com queijo puxando |
| croquete-calabresa.png | public/assets/produtos/croquete-calabresa.jpg | croquetes de calabresa enfileirados, um cortado mostrando a calabresa |
| croquete-milho-queijo.png | media/reels-src/novas/croquete-milho-queijo.png | croquetes de milho com queijo, um aberto com creme amarelo de milho |
| enroladinho-salsicha.png | public/assets/produtos/enroladinho-salsicha.jpg | enroladinhos de salsicha empilhados em cruz, um cortado ao meio |
| kibe.png | public/assets/produtos/kibe.jpg | mini kibes fritos em pilha com rodelas de limão ao lado |
| travesseiro-pizza.png | public/assets/produtos/travesseiro-pizza.jpg | travesseiros de pizza, um aberto com queijo, presunto e orégano |
| mini-pastel-carne.png | public/assets/produtos/pastel-carne.jpg | mini pastéis em leque, um mordido com carne moída |
| mini-pastel-frango.png | media/reels-src/novas/pastel-frango.png | mini pastéis em leque, um aberto com frango desfiado |
| mini-pastel-queijo.png | public/assets/produtos/pastel-queijo.jpg | mini pastel sendo puxado ao meio, queijo esticando bastante |
| mini-pastel-queijo-alho.png | public/assets/produtos/pastel-queijo-alho.jpg | mini pastéis com dentes de alho dourado ao lado, um aberto com queijo |
| mini-pastel-pizza.png | public/assets/produtos/pastel-pizza.jpg | mini pastéis com folhas de manjericão e tomate-cereja ao lado, um aberto |
| mini-pastel-doce-de-leite.png | media/reels-src/novas/pastel-doce-de-leite.png | mini pastéis com açúcar e canela, um aberto com doce de leite escorrendo |
| churros-chocolate.png | public/assets/produtos/churros-chocolate.jpg | mini churros em pé num copinho de papel kraft, um com chocolate escorrendo |
| churros-doce-de-leite.png | public/assets/produtos/churros-doce-de-leite.jpg | mini churros empilhados, um partido com doce de leite escorrendo |
| cento-misto-classico.png | public/assets/produtos/cento-misto.jpg | caixa de papelão aberta vista de cima em ângulo, cheia de salgados sortidos (coxinha, kibe, bolinha, croquete, enroladinho) |

Depois de gerar cada uma, COPIE a imagem final de $CODEX_HOME/generated_images/... para
frontend/media/reels-src/vertical/<arquivo de saída>. Não edite nenhum outro arquivo do projeto.
Se uma geração sair errada (produto diferente da referência, texto na imagem), gere de novo.
Ao final, liste os 17 caminhos salvos.
