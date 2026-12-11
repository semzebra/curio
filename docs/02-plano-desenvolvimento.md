# Curió: plano de desenvolvimento

> Versão 1.0 · 07/12/2026
> Base: [dossiê](01-dossie-pesquisa.md) e [mockups](../design/README.md).
> Os códigos como `CO-01` se referem ao catálogo do dossiê (seção 8).

## 1. Meta

Colocar o Curió num tablet Android, funcionando sem internet, para uma criança pequena que ainda não fala começar a se comunicar. Depois, dar à família o controle para personalizar. Só então ampliar.

## 2. Decisões adotadas

| Tema | Decisão | Observação |
|---|---|---|
| Projeto | Próprio, aproveitando ideias do Fala Junto com crédito | Compatibilidade por `.obf/.obz` |
| Aparelho | Tablet Android em paisagem, tela de referência 1280 × 800 | iPad depois |
| Grade | 6 × 3 fixas; começo com 9 visíveis | Esconder nunca reorganiza |
| Dados | Só no aparelho, sem conta e sem rastreamento | |
| Voz | Voz do tablet primeiro; gravação da família na v0.2; voz neural na v0.4 | |
| Stack | TypeScript, React, Vite, Dexie, `vite-plugin-pwa` | Prancha, fotos e vozes no Dexie; ajustes, rotina e registro de uso em `localStorage` |
| Testes | Vitest e Playwright | |
| Licença | GPL-3.0 (código, ilustrações e documentos) | Decidida em 10/12/2026 |
| Idioma | Interface e conteúdo em pt-BR; textos separados do código | Código e nomes de arquivos em inglês |

Versões consultadas no npm em 07/12/2026: React 19.3, Vite 8.4, Dexie 4.4, vite-plugin-pwa 2.0, Vitest 5.1, Playwright 1.65, TypeScript 7.0. Ambiente local: Node 22.21. Na criação do projeto, conferir se as ferramentas funcionam com TypeScript 7 e Vite 8; se não, fixar a versão anterior.

## 3. Estrutura do projeto

```
curio/
├── public/
│   ├── symbols/            ilustrações .svg
│   └── icons/              ícones do PWA
├── src/
│   ├── app/                inicialização, rotas, temas
│   ├── board/              prancha, barra de frase, célula
│   ├── speech/             gravação → voz neural → voz do sistema
│   ├── input/              segurar para ativar, filtro de toques repetidos
│   ├── data/               banco local, modelos, vocabulário inicial (JSON)
│   ├── adult/              código, editor, ajustes, cópia de segurança
│   ├── supports/           primeiro/depois, agenda, temporizador
│   ├── activities/         jogos
│   └── i18n/               textos
├── tests/
├── design/                 já existe
└── docs/                   já existe
```

**Regras**

- `board` não depende de `activities`, `supports` nem `adult`. Um erro nessas áreas não pode derrubar a prancha.
- A fala passa por uma única interface, para trocar o motor de voz sem mexer nas telas.
- A posição da figura pertence à prancha (matriz de células), não ao botão.
- O vocabulário inicial é um arquivo de dados, para que fonoaudiólogos revisem sem programar.

## 4. Etapas

Cada etapa termina em algo que dá para usar no tablet. Não há datas: o ritmo depende do tempo disponível.

### Etapa 0 — Fundação e teste de voz

- [x] Criar o repositório Git, o projeto e as verificações automáticas (tipos, testes, formatação).
- [x] PWA instalável que abre em modo avião.
- [x] Página de teste de voz: listar vozes pt-BR, ouvir palavras do núcleo, medir o tempo entre toque e som.
- [ ] Testar no tablet real (passos no [README](../README.md)).

*Situação em 07/12/2026:* instalável e offline conferidos só no Chrome do computador.

**Pronto quando:** o app instala no tablet, abre sem internet e fala "água" sem internet.
**Decisão ao final:** a voz do tablet é aceitável? Se não for, a gravação ou o áudio pré-gerado sobem para a v0.1.

### v0.1 — Falar (primeiro uso com a criança)

- [x] Prancha 6 × 3 com cores por classe (`CO-01`, `ED-06`).
- [x] Barra de frase: falar, apagar, início (`CO-02`).
- [x] Núcleo fixo e pastas Comidas, Brinquedos e Sentir (`CO-03`, `CO-04`).
- [x] Começo com 9 figuras ou todas (`CO-05`, `CO-06`).
- [x] Segurar para ativar e ignorar toques repetidos, ajustáveis (`AC-02`, `AC-03`).
- [x] Instruções para fixar a tela no Android (`AD-07`).
- [x] Ajustes mínimos atrás de um código: voz, velocidade, grade, maiúsculas (`AD-01`).

*Situação em 07/12/2026:* implementada e conferida só no Chrome do computador (testes automáticos).
Falta validar no tablet real: voz, toque, fixação de tela e uso em modo avião.

**Pronto quando:** um toque fala em todas as figuras, tudo funciona em modo avião, a criança não sai da prancha por um toque comum e o app reabre onde as configurações estavam.

### v0.2 — Personalizar (a família no controle)

- [x] Editor de prancha: mostrar, esconder, mover, desfazer (`ED-04`).
- [x] Nova figura com foto da câmera ou galeria, com recorte (`ED-01`, `ED-02`).
- [x] Gravar a própria voz por figura (`VO-02`).
- [x] Texto falado diferente do rótulo (`VO-04`).
- [x] Salvar e restaurar cópia de segurança, com lembrete (`DA-01`).

**Pronto quando:** a mãe ou o pai adiciona uma foto com voz em menos de 1 minuto e a cópia restaura tudo em outro aparelho.

### v0.3 — Rotina e primeira atividade (fecha o P0)

- [x] Primeiro → Depois (`AP-01`).
- [x] "Cadê?" (`AT-01`).
- [x] Assistente do primeiro acesso (`ON-01` a `ON-04`).
- [x] Layout em retrato (`AC-11`).
- [ ] Temas de alto contraste, escuro e baixo estímulo (`AC-08`; não estão nos mockups).

**Pronto quando:** uma família que não conhece o projeto instala e usa sem ajuda.

*Situação em 07/12/2026:* v0.2 e v0.3 (menos os temas) implementadas, junto com todas as telas dos
mockups: frase em tela cheia, meu dia, temporizador, calma, onde dói, iguais e canta comigo. Conferidas
só no Chrome do computador. Os critérios "menos de 1 minuto" e "usa sem ajuda" dependem de teste com a
família.

### v0.4 e seguintes — rumo à 1.0

Voz neural offline · agenda, temporizador, calma e dor · demais atividades e treino de fala · `.obf/.obz` · impressão · varredura · relatório de uso · cenas visuais · teclado.

A ordem será decidida pelo que o uso real mostrar.

## 5. Ilustrações

- As 60 existentes entram como estão na v0.1.
- Cada figura nova segue o mesmo traço, gerada por `design/ilustracoes/gerar.py`.
- Faltam para o vocabulário completo do dossiê: pronomes, verbos e descritivos do núcleo, além dos temas casa, corpo, animais, transporte e lugares.
- Testar o reconhecimento com a criança antes de desenhar em quantidade. Onde o desenho não funcionar, usar foto.
- Mulberry entra como biblioteca de busca na v0.2, se o desenho próprio não cobrir o necessário.

## 6. Reaproveitamento do Fala Junto

- Antes de copiar qualquer arquivo, ler o `LICENSE` e manter o aviso de autoria em `NOTICE`.
- Usar o vocabulário como lista de conferência, não como importação direta: o layout é diferente.
- Reescrever a lógica em TypeScript.
- Registrar o crédito na tela "Sobre".

## 7. Testes

| O quê | Como |
|---|---|
| Posições não mudam ao esconder ou revelar | Teste automático |
| Frase, pastas e núcleo | Teste automático |
| Funcionamento offline e atualização sem perder dados | Playwright |
| Cópia de segurança e restauração | Teste automático |
| Voz, toque e desempenho | Manual, no tablet |
| Compreensão das figuras e conforto | Observação com a criança e a família |

**Observação de uso:** anotar o que a criança toca, o que procura e não acha, o que a incomoda. Sem metas de desempenho para a criança e sem tirar o app como consequência de comportamento.

## 8. Como testar no tablet

- **Durante o desenvolvimento:** cabo USB com `adb reverse`, que abre o servidor local no tablet sem publicar nada. É preciso instalar o `adb`, que não está neste computador.
- **Para uso diário:** publicar em hospedagem estática com HTTPS (GitHub Pages ou Cloudflare Pages). Isso torna o app acessível pela internet e só será feito com a sua autorização.

## 9. Riscos

| Risco | Resposta |
|---|---|
| Voz do tablet ruim ou ausente sem internet | Testar na etapa 0; gravação ou áudio pré-gerado |
| Figuras não reconhecidas | Testar cedo; permitir fotos |
| Grade de 18 muito densa para a criança | Começo com 9; avaliar grade menor |
| Perda de dados | Armazenamento persistente e cópia na v0.2 |
| Falta de revisão profissional | Procurar fonoaudiólogo(a) antes de ampliar o vocabulário |
| Escopo crescer antes do primeiro uso | Os mockups são o alvo (decisão de 07/12/2026) |

## 10. O que levantar com cada família

1. Modelo do tablet e versão do Android.
2. Comidas, brinquedos e interesses favoritos.
3. Palavras ou sons que a criança já usa, e como pede as coisas hoje.
4. Sons, cores ou imagens que incomodam.
5. Se há fonoaudiólogo(a) ou terapeuta acompanhando que possa opinar.
