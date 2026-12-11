# Design do Curió

- **Mockups:** gerados por `telas/gerar_telas.py` (o quadro visual é privado dos mantenedores).
- **Ilustrações originais:** `ilustracoes/` (60 SVG). Para regenerar: `python3 gerar.py`. Licença: GPL-3.0.
- **Telas:** `telas/gerar_telas.py <pasta-de-saida>` gera os arquivos do quadro. Edições feitas direto no quadro não voltam para este script.

## Decisões de design

- Tablet em paisagem (1280 × 800), Android primeiro; há uma variação em retrato.
- 18 posições (6 × 3), com começo opcional de 9 figuras visíveis. A figura escondida guarda o lugar.
- O núcleo (eu, quero, mais, ajuda, sim, não) fica no mesmo lugar dentro das pastas.
- Um único botão de cor forte na prancha: FALAR.
- Rótulos em caixa alta, fonte Andika, cores por classe de palavra.
- Atividades sem som de erro, placar ou cronômetro.

## Navegação (08/12/2026)

A prancha tem um botão **Atividades**, que abre um menu com rotina, apoios e brincadeiras, sem código.
Só o que muda configurações pede o código ("Área do adulto" no menu, "Mudar" nas telas de rotina). O
cadeado pequeno saiu da prancha; ele só volta se o botão Atividades for desligado nos Ajustes.

## Decisão sobre a implementação

O app deve seguir os mockups, sem versões simplificadas. Foram implementados sem desenho próprio, no
mesmo estilo: jogo "Iguais", páginas Rotina, Progresso e Ajustes, recorte de foto, mover e desfazer no
editor.

## Ainda não desenhado

Instalar no aparelho, voz e teste de som, tom de pele, frases rápidas, teclado, cena visual, parear figuras,
busca de símbolos, gravador, biblioteca de pranchas, ajustes, relatório, backup/impressão, perfis,
dicas de modelagem, créditos.

## A validar

Com a família e um(a) fonoaudiólogo(a): vocabulário, posições, tamanho da grade e se as figuras são
reconhecidas pela criança. Para pessoas, comidas e objetos da rotina, comparar com fotos reais.
