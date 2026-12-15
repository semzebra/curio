<div align="center">

<img src="public/symbols/curio-cantando.svg" alt="Curió, um passarinho cantando" width="180">

# Curió

**Cada figura ganha voz.**

Comunicação Aumentativa e Alternativa (CAA) em português, livre, gratuita e que funciona sem internet.

**[Abrir o Curió](https://curio.semzebra.com.br)** · [Como contribuir](CONTRIBUTING.md) · [Plano](docs/02-plano-desenvolvimento.md) · [Pesquisa](docs/01-dossie-pesquisa.md)

[![CI](https://github.com/semzebra/curio/actions/workflows/ci.yml/badge.svg)](https://github.com/semzebra/curio/actions/workflows/ci.yml)
[![Licença: GPL-3.0](https://img.shields.io/badge/licen%C3%A7a-GPL--3.0-a4472a)](LICENSE)

<img src="docs/img/prancha.png" alt="Prancha do Curió com 18 figuras coloridas, barra de frase e botão Falar" width="820">

</div>

## Para que serve

Muitas crianças, entre elas várias autistas, ainda não falam ou falam pouco. No Curió elas tocam numa
figura, ouvem a palavra, montam frases e mostram o que querem ou sentem. Ouvir a palavra a cada toque
também apoia o treino da fala.

O projeto nasceu para ser uma alternativa aberta a aplicativos pagos ou difíceis de adaptar. Qualquer
família, terapeuta ou escola pode usar, copiar e melhorar.

> [!IMPORTANT]
> O Curió está em desenvolvimento e ainda não foi validado em tablets reais nem por profissionais. Não
> é um dispositivo médico e não substitui o acompanhamento de fonoaudiólogo(a).

## O que já faz

- **Comunicar:** prancha de 6 × 3 com posições fixas e cores por classe de palavra, pastas, barra de
  frase e frase em tela cheia.
- **Rotina e calma:** meu dia, primeiro e depois, temporizador, sentimentos, onde dói.
- **Brincar:** cadê?, iguais e canta comigo.
- **Família:** esconder e mover figuras sem bagunçar a prancha, criar figuras com foto e voz própria,
  salvar e restaurar cópia de segurança, criar pastas, adicionar temas prontos (Animais e Escola) e trocar pranchas em Open Board Format (`.obz`).

| Atividades | Primeiro e depois | Sentimentos |
|---|---|---|
| ![Menu de atividades](docs/img/atividades.png) | ![Tela primeiro e depois](docs/img/primeiro-depois.png) | ![Tela de sentimentos](docs/img/sentimentos.png) |

## Como usar

1. Abra **<https://curio.semzebra.com.br>** no Chrome do tablet ou do celular.
2. Instale: menu ⋮ → **Adicionar à tela inicial** (ou **Instalar app**).
3. Abra pelo ícone. Depois do primeiro acesso, funciona sem internet.

- O botão **Atividades** abre rotina, apoios e brincadeiras.
- Para mudar figuras e ajustes: **Atividades → Área do adulto** e crie um código de 4 números.
- Para a criança não sair do app, [fixe a tela](https://support.google.com/android/answer/9455138) no
  Android.
- A voz é a do aparelho: é preciso ter uma voz em português instalada, de preferência uma que funcione sem internet. A área do adulto avisa quando ela falta. Dá para gravar a voz da família em cada figura.
- No iPhone, abra no Safari e use Compartilhar → **Adicionar à Tela de Início**. Para a criança não sair do app, use o Acesso Guiado.
- O primeiro acesso baixa cerca de 1 MB.

## Privacidade

Sem conta, sem anúncios e sem rastreamento. Figuras, fotos, gravações e ajustes ficam só no aparelho,
e o app não os envia a lugar nenhum. Por isso, **salve cópias de segurança**: limpar os dados do
navegador apaga tudo. O site é hospedado no GitHub Pages, que registra os acessos conforme a
[política do GitHub](https://docs.github.com/pt/site-policy/privacy-policies/github-general-privacy-statement).

## Desenvolvimento

Requer [Node.js](https://nodejs.org) 22.12 ou mais novo e, para os testes de navegador, o Google
Chrome.

```bash
git clone https://github.com/semzebra/curio.git
cd curio
npm ci
npm run dev
```

| Comando | Faz |
|---|---|
| `npm run dev` | servidor que atualiza a tela ao salvar |
| `npm run build` | gera o app em `dist/` |
| `npm run preview` | serve o app gerado, com uso offline, em <http://localhost:4173> |
| `npm run check` | formatação, tipos, testes e navegador: o mesmo que o CI roda |
| `npm run format` | formata o código |

React, TypeScript, Vite, Dexie (IndexedDB), `fflate` (zip do `.obz`) e `vite-plugin-pwa`; testes com Vitest e Playwright.

```
src/board        prancha e frase          src/data    vocabulário, banco, cópia de segurança
src/supports     rotina e calma           src/speech  voz do aparelho e gravações
src/activities   jogos                    src/adult   área do adulto
design/          ilustrações e mockups    docs/       pesquisa e plano
```

### Testar num tablet por cabo USB

Com a [depuração USB](https://developer.android.com/studio/debug/dev-options) ativa e o `adb`
instalado:

```bash
npm run build
npm run preview -- --port 4173 --strictPort
```

Em outro terminal, `adb reverse tcp:4173 tcp:4173` e abra `http://localhost:4173` no Chrome do tablet.

## Publicação

Todo push ou pull request passa por `npm run check`. Quando o commit está na `main` e tudo passa, o
GitHub Actions publica exatamente o build testado em <https://curio.semzebra.com.br> (veja
[ci.yml](.github/workflows/ci.yml)). Quem já usa o app recebe a versão nova depois de fechá-lo por
completo; ela nunca troca no meio do uso.

## Contribuir

Famílias, fonoaudiólogos, terapeutas, professores, designers e programadores são bem-vindos. Relatar o
que a criança não entendeu já é uma contribuição valiosa. Comece pelo [guia de contribuição](CONTRIBUTING.md)
e pelo [código de conduta](CODE_OF_CONDUCT.md). Falhas de segurança: veja [SECURITY.md](SECURITY.md).

## Licença e créditos

Código, ilustrações e documentos: [GNU GPL versão 3](LICENSE). Você pode usar, estudar, modificar e
redistribuir; versões distribuídas continuam abertas.

- Fonte [Andika](https://software.sil.org/andika/), SIL Open Font License.
- Ideias de funcionalidades inspiradas em TD Snap, AsTeRICS Grid, Expressia e
  [Fala Junto](https://github.com/mbraick/fala-junto).
