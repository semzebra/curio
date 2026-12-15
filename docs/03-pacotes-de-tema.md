# Pacotes de tema

> ⚠️ **Vocabulário não revisado por fonoaudiólogo(a).** As listas de Animais e Escola são uma proposta
> inicial. Quem tiver experiência em CAA pode revisá-las sem programar: basta editar os arquivos em
> [`src/data/packs/`](../src/data/packs).

## Como funciona

Em **Área do adulto → Prancha → Temas**, a família vê o conteúdo de cada pacote e o adiciona com um
toque. O pacote entra dentro da pasta **Mais coisas**, com as figuras **escondidas** e a pasta
visível. A família mostra só o que a criança vai usar. Adicionar de novo não duplica nada, e o botão
Desfazer volta ao que estava. Tudo funciona sem internet.

## Formato (`src/data/packs/<id>.json`)

```json
{
  "id": "animais",
  "name": "Animais",
  "symbol": "animais",
  "reviewed": false,
  "words": [{ "id": "gato", "label": "gato", "symbol": "gato", "wordClass": "noun" }]
}
```

- `symbol`: nome do desenho em `public/symbols/` (sem `.svg`). Os desenhos vêm de
  [`design/ilustracoes/gerar.py`](../design/ilustracoes/gerar.py).
- `wordClass`: `person`, `verb`, `descriptive`, `noun`, `social`, `question` ou `negation`.
- Até 12 palavras por pacote: com as 6 do núcleo, a pasta enche as 18 posições.
- `reviewed`: mude para `true` só depois da revisão profissional.

## Palavras

| Animais | Escola |
|---|---|
| cachorro, gato, passarinho, peixe, vaca, cavalo, pato, galinha, porco, sapo, borboleta, macaco | professora, colega, lápis, caderno, mochila, livro, tesoura, cola, lousa, merenda, recreio, desenhar |
