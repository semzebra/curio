# Como contribuir com o Curió

Obrigado por ajudar. Não é preciso programar: observações de uso, revisão de vocabulário, desenhos e
textos fazem muita falta.

## Formas de ajudar

| Quem | Como |
|---|---|
| Famílias e cuidadores | [Relatar um problema](https://github.com/semzebra/curio/issues/new/choose) ou o que a criança não entendeu |
| Fonoaudiólogos e terapeutas | Revisar [o vocabulário](src/data/vocabulary.json) e [os textos de apoio](src/data/content.ts) |
| Designers e ilustradores | Novas figuras no mesmo traço ([design](design/README.md)) |
| Programadores | Resolver uma issue |

> [!WARNING]
> Issues e pull requests são públicos. **Nunca publique nome, foto, voz, diagnóstico ou cópia de
> segurança de uma criança.** Descreva a situação sem identificar ninguém.

## Princípios que toda mudança respeita

1. **A posição das figuras não muda sozinha.** Esconder guarda o lugar.
2. **A prancha não pode quebrar** por causa de jogos, rotina ou área do adulto.
3. **Funciona sem internet** e não envia dados para fora do aparelho.
4. **Sem som de erro, placar, anúncio ou recompensa que prenda a atenção.**
5. **Uma figura, um assunto:** contorno escuro, sem degradê.
6. Mudança visual na tela da criança começa por uma issue com um esboço ou captura.

## Ambiente

Node.js 22.12+ e Google Chrome.

```bash
npm ci
npm run dev
```

Antes de abrir o pull request:

```bash
npm run format
npm run check
```

## Pull requests

1. Faça um fork e um ramo a partir da `main`.
2. Mudanças pequenas e com um assunto só.
3. Escreva ou ajuste testes para o que mudou. Regras de prancha e dados ficam em `tests/unit`; o que a
   pessoa vê e toca, em `tests/e2e`.
4. Se mudou a tela, anexe uma captura.
5. O CI precisa passar. Depois da aprovação e do merge, a publicação é automática.

Código e nomes de arquivos são em inglês; interface, comentários, documentos e mensagens de commit, em
português do Brasil.

## Ilustrações

As figuras são geradas por `design/ilustracoes/gerar.py`. Copie os SVG usados pelo app para
`public/symbols/`. Contribua apenas com desenhos seus ou com licença compatível, informando a origem.

## Licença das contribuições

Ao enviar uma contribuição, você concorda que ela seja distribuída sob a [GPL-3.0](LICENSE) e declara
que tem o direito de enviá-la.
