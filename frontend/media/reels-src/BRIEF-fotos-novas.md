# Fotos de cardápio — produtos novos (Salgados Jack)

Gere UMA imagem por item abaixo com o built-in image_gen (skill imagegen), formato QUADRADO 1:1 (1024x1024).

Estilo obrigatório (igual às fotos atuais do site, veja como referência
frontend/public/assets/produtos/croquete-calabresa.jpg e pastel-carne.jpg):
- fundo totalmente preto, estúdio, luz quente lateral, fotografia de comida realista, macro, nítida
- mão(s) com luva de nitrilo PRETA segurando o salgado
- salgado de festa em tamanho MINI (cabe entre os dedos), dourado e crocante, frito
- sem texto, sem logo, sem marca d'água, sem pratos

Itens (nome do arquivo final -> descrição):
1. croquete-milho-queijo.jpg -> mini croquete empanado (formato cilíndrico curto), partido ao meio mostrando recheio cremoso amarelo de milho verde com queijo derretido; leve vapor
2. pastel-frango.jpg -> dois mini pastéis de feira (massa de pastel com bolhinhas, meia-lua), um partido mostrando recheio de frango desfiado temperado com cheiro-verde; leve vapor
3. pastel-doce-de-leite.jpg -> mini pastel de feira (massa com bolhinhas) polvilhado com açúcar e canela, partido mostrando recheio de doce de leite cremoso escorrendo

Depois de gerar, COPIE cada imagem final de $CODEX_HOME/generated_images/... para
frontend/media/reels-src/novas/<nome-do-arquivo> (pode salvar como .png se vier png; mantenha o nome base).
Não edite nenhum outro arquivo do projeto. Ao final, liste os caminhos salvos.
