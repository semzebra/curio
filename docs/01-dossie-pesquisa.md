# Curió: dossiê de pesquisa e base de produto

> PWA de código aberto de Comunicação Aumentativa e Alternativa (CAA) para crianças neurodivergentes.
> A criança toca em uma figura, ouve o nome e mostra o que quer.
>
> Versão 1.0 · pesquisa feita em 07/12/2026 · base para os mockups

## Como ler este documento

- **Fatos sobre outros produtos e estudos** têm a fonte na seção 18.
- **Propostas** (vocabulário, prioridades, telas, arquitetura) são recomendações de projeto. Precisam ser validadas com fonoaudiólogo(a), terapeuta ocupacional, famílias e com as próprias crianças.
- **⚠️** marca o que não foi possível confirmar.
- **Prioridades:** `P0` = primeira versão utilizável · `P1` = versão 1.0 · `P2` = depois.

## Sumário

1. [Resumo executivo](#1-resumo-executivo)
2. [Nome do projeto](#2-nome-do-projeto)
3. [Quem vamos atender](#3-quem-vamos-atender)
4. [O que a pesquisa científica diz](#4-o-que-a-pesquisa-científica-diz)
5. [Análise dos produtos existentes](#5-análise-dos-produtos-existentes)
6. [Lacunas e nosso posicionamento](#6-lacunas-e-nosso-posicionamento)
7. [Princípios do produto](#7-princípios-do-produto)
8. [Catálogo de funcionalidades](#8-catálogo-de-funcionalidades)
9. [Vocabulário e organização das pranchas](#9-vocabulário-e-organização-das-pranchas)
10. [Atividades e jogos](#10-atividades-e-jogos)
11. [Treino de fala](#11-treino-de-fala)
12. [Diretrizes de design e inventário de telas](#12-diretrizes-de-design-e-inventário-de-telas)
13. [Arquitetura técnica](#13-arquitetura-técnica)
14. [Licenças: código, símbolos e vozes](#14-licenças-código-símbolos-e-vozes)
15. [Privacidade, segurança e ética](#15-privacidade-segurança-e-ética)
16. [Roteiro e como medir sucesso](#16-roteiro-e-como-medir-sucesso)
17. [Riscos e decisões em aberto](#17-riscos-e-decisões-em-aberto)
18. [Fontes](#18-fontes)

---

## 1. Resumo executivo

**O problema.** As soluções mais completas de CAA são pagas, algumas presas a um sistema operacional ou aparelho, e as gratuitas costumam exigir muita configuração do adulto ou ter pouco conteúdo pronto em português do Brasil.

**A proposta.** Um app que abre e já fala em pt-BR, funciona sem internet, não exige conta, é gratuito, cresce junto com a criança e é simples para a família.

**Dez decisões que este dossiê recomenda:**

1. **Local-first:** tudo funciona offline e os dados ficam no aparelho.
2. **Posição fixa das palavras:** a palavra nunca muda de lugar quando o vocabulário cresce.
3. **Vocabulário essencial + temas + fotos pessoais**, nunca só substantivos e pedidos.
4. **Revelar aos poucos** (ocultar sem reorganizar), em vez de trocar de prancha a cada fase.
5. **Voz em camadas:** gravação da família, voz neural offline e voz do sistema.
6. **Símbolos com licença aberta** por padrão; ARASAAC como pacote opcional.
7. **Formato aberto** `.obf/.obz` para importar e exportar.
8. **Modo criança travado**, com área do adulto protegida.
9. **Atividades separadas da comunicação.** A voz da criança nunca é "prêmio" de um jogo.
10. **Sem anúncios, rastreadores ou gamificação viciante.**

---

## 2. Nome do projeto

### Escolha: **Curió**

*Slogan sugerido:* **"Curió: cada figura ganha voz."**

**Por quê:**

- O curió é um passarinho brasileiro conhecido por **aprender o canto ouvindo e imitando**. Isso combina com a ideia central da CAA: o adulto mostra, a criança ouve e experimenta no próprio tempo.
- Curto, com duas sílabas simples (cu-ri-ó), fácil para família e criança.
- Dá um mascote natural, sem usar o quebra-cabeça, símbolo que parte da comunidade autista rejeita.

**Identificador sugerido:** `curio-caa` (repositório e pacote).

**Checagem feita (07/12/2026):**

| Item | Resultado |
|---|---|
| App de CAA chamado "Curió" na busca web | Nenhum encontrado |
| `curio-caa` e `curiocaa` no GitHub (usuário/org) e npm | Livres |
| `curio-caa.com`, `.app`, `.com.br`, `.org.br` | Sem resolução DNS. ⚠️ Isso não garante que estejam livres para registro |
| `curio` (sem sufixo) | Já ocupado no npm, GitHub e domínios |
| Marca no INPI | ⚠️ **Não verificado.** Fazer antes de divulgar |
| Uso de "Curio" em inglês | ⚠️ Há outros produtos com esse nome, o que pesa se o projeto for internacional |

**Alternativas:** *Prosinha* (já é nome de coleção de livros de educação infantil) e *Vozeio* (livre nas checagens, mas sugere algazarra).

**Descartado:** *Fala Junto*, porque já existe um app aberto de CAA com esse nome (ver 5.4).

---

## 3. Quem vamos atender

### 3.1 Público principal

Crianças de cerca de **2 a 12 anos** com necessidades complexas de comunicação: autistas não oralizadas ou minimamente verbais, crianças com apraxia de fala, síndrome de Down, paralisia cerebral, atraso de linguagem ou deficiência intelectual.

### 3.2 Público de apoio

Pais e cuidadores (quem mais configura e modela), fonoaudiólogos, terapeutas ocupacionais, psicopedagogos e professores, incluindo o Atendimento Educacional Especializado (AEE).

### 3.3 Personas para os mockups (fictícias)

| Persona | Situação | O que precisa |
|---|---|---|
| **Léo, 3 anos** | Não fala; aponta e puxa o adulto | Poucos botões grandes, fotos reais, resposta imediata |
| **Bia, 6 anos** | Repete frases de desenhos; poucas palavras funcionais | Frases prontas e palavras soltas lado a lado, recusar e comentar |
| **Davi, 9 anos** | Monta frases, está se alfabetizando | Grade densa, teclado, previsão de palavras |
| **Sofia, 5 anos** | Dificuldade motora | Alvos grandes, tempo de toque ajustável, varredura |
| **Ana, mãe** | Usa só o celular, pouco tempo | Começar em 5 minutos, adicionar foto em poucos toques |
| **Carla, fono** | Atende várias crianças | Perfis, exportação, relatório simples, impressão |

---

## 4. O que a pesquisa científica diz

| Achado | Implicação para o produto |
|---|---|
| Revisões sistemáticas (Schlosser & Wendt, 2008; White et al., 2021) não encontraram evidência de que a CAA prejudique a fala em crianças autistas. Os ganhos de fala observados tendem a ser **modestos e variam muito** entre crianças. | Dizer com honestidade: apoia a comunicação e pode ajudar a fala. **Não prometer que a criança vai falar.** |
| Metanálise recente indica que CAA com apoio de imagens, combinada a intervenções naturalistas do desenvolvimento, favorece a linguagem de crianças autistas minimamente verbais. | Pensar o app para brincadeira e rotina, não só para "sessão de treino". |
| **Modelagem** (o adulto usa as figuras enquanto fala) tem resultados em geral positivos, mas há revisão que classifica a evidência como mista. | Ter um "modo modelagem" e dicas curtas para a família. |
| Revisão sobre CAA e autismo (Mifsud, 2026) aponta que o foco da área ainda é ensinar a **fazer pedidos**. | Oferecer desde o início comentar, recusar, perguntar, cumprimentar e falar de sentimentos. |
| **PECS** (troca de figuras, seis fases) é classificado como prática baseada em evidência pelo NCAEP (2020). | Permitir uso compatível com quem já usa troca de figuras. PECS é um método próprio, com formação e marca; não anunciar o app como "PECS". |
| **Cenas visuais** (foto ou vídeo com pontos tocáveis) têm resultados promissores com pré-escolares autistas, em estudos pequenos. | Incluir cenas visuais em `P1`. |
| **Processamento gestáltico de linguagem** é um conceito **contestado**, com base de evidência fraca. | Permitir botões de frase inteira, sem estruturar o app em torno dessa teoria. |
| O **abandono** de recursos de CAA é alto (uma revisão cita 30% a 50% de abandono ou subuso). Pesam a falta de apoio à família, a sobrecarga dos pais, o desalinhamento com o profissional e a insatisfação com o sistema. | A experiência do **adulto** é tão importante quanto a da criança. |
| Levantamento brasileiro (UNESP) reuniu **269 vocábulos em 18 temas** para avaliar crianças de 2 a 11 anos sem linguagem oral. Os autores tratam a lista como ponto de partida. | Usar como insumo do vocabulário inicial. ⚠️ Não encontramos lista de vocabulário essencial em pt-BR validada por frequência de uso. |
| A ISAAC-Brasil descreve um sistema robusto com vocabulário essencial, vocabulário personalizado, frases rápidas e alfabeto/teclado. | Esses quatro blocos são requisito da versão 1.0. |

---

## 5. Análise dos produtos existentes

### 5.1 TD Snap (Tobii Dynavox) — referência de completude

Comercial, para **iPadOS e Windows**. Fonte principal: manual e notas da versão 1.41 (06/10/2026).

**Conjuntos de páginas:** Core First (essencial, com símbolos), Motor Plan (planejamento motor, cerca de 2.700 palavras), Express (frases e temas), Text (alfabetizados), Scanning, Aphasia; PODD e Gateway são de terceiros e pagos à parte.

**Estrutura de uso**
- Barra de mensagem: falar, apagar, limpar, desfazer, refazer, compartilhar, pausar o acesso.
- Barra lateral: palavras essenciais, **QuickFires** (frases rápidas), **Topics** (temas), teclado, painel, formas das palavras.
- Botão **"visitar"**: abre uma página, aceita uma escolha e volta sozinho.
- **Busca de palavra** que mostra o caminho até ela.
- **Filtro de vocabulário:** esconde o que não está na lista escolhida (nos conjuntos Motor Plan).

**Apoios visuais (dentro dos temas):** Primeiro/Depois, mini agenda, roteiros de frases sociais e **temporizador visual** com alarme.

**Edição:** adicionar, mover, redimensionar, ocultar, seleção múltipla, gravação de voz no botão, pista auditiva, várias ações por botão (incluindo vídeo do YouTube), estilos, tamanho de grade por página, importar/exportar páginas, impressão.

**Acesso:** toque, toque com tempo mínimo, toque ao soltar, toque auditivo (ouve antes de escolher), mouse com permanência, rastreio ocular, varredura.

**Voz:** vozes instaladas, voz pessoal (Acapela), vozes neurais, integração com ElevenLabs (precisa de internet, com voz local de reserva), exceções de pronúncia.

**Equipe e dados:** vários usuários, backup e sincronização na nuvem, registro de uso de botões, **contagem de modelagem**, senha, bloqueio do aparelho (modo quiosque/Acesso Guiado).

**Personalização de símbolos:** tons de pele e cabelo variados.

**O que aprender:** consistência de layout, apoios visuais integrados à comunicação, busca com caminho, modo modelagem.
**Limitações para o nosso público:** custo, plataformas restritas, curva de aprendizado grande, símbolos proprietários (PCS). Os conjuntos em português listados nas fontes incluem versões de Portugal; ⚠️ confirmar a cobertura atual de pt-BR.

### 5.2 AsTeRICS Grid — referência aberta e web

Gratuito, **AGPL-3.0** (documentação CC BY-SA 4.0), feito com Vue.js, PouchDB e Workbox. Funciona offline no navegador e pode ser instalado.

- Editor de grades: copiar, colar, clonar, mover; foto pela câmera; busca em ARASAAC e OpenSymbols.
- Tipos de elemento: normal, barra de frase, previsão de palavras, player do YouTube, elementos com dados ao vivo; **grade global** presente em todas as páginas.
- **Formas de palavra** (conjugação, plural) por etiquetas.
- **Acesso muito amplo:** toque, permanência do cursor, varredura, direcional, sequencial, códigos de Huffman, som no microfone; olho e cabeça por meio do AsTeRICS Framework.
- Vozes do sistema e on-line; troca de idioma e tradução de pranchas.
- Usuários locais ou on-line com **sincronização criptografada**; backup em arquivo.
- Casa inteligente (openHAB, Home Assistant), rádio, podcasts.

**Limitações documentadas:** qualidade da voz varia por navegador e é fraca em iPad (a própria FAQ não recomenda iPad para vozes offline); não há equipe dedicada a produzir pranchas prontas; senha perdida significa dados on-line perdidos.

**O que aprender:** arquitetura offline, acessibilidade de entrada, grade global.
**Onde podemos fazer melhor:** simplicidade para famílias, conteúdo pronto em pt-BR, interface pensada para criança.

### 5.3 Expressia — referência brasileira

Produto comercial da Colibri Interfaces, divulgado pela TiX. Android, iOS e web. Exige conta.

**Comunicação alternativa:** cartões e pranchas; mais de 50 mil pictogramas anunciados; fotos; busca de imagens; gravação de voz; grade fixa; PIN; vários perfis; varredura vocal; pranchas por link; biblioteca de pranchas prontas ("Pranchoteca").

**Atividades adaptadas:** associação, pareamento e contação de histórias, com enunciado e respostas gravados; central de atividades prontas; envio por link, que a pessoa faz sem instalar; profissional acompanha resultados.

**Planos (conforme o site):** gratuito com limites; **PRO R$ 59/mês** (vozes naturais, criação ilimitada de atividades, envio e resultados). A App Store lista também um plano "Essencial" de R$ 29. Imprimir/salvar em PDF e usar em vários aparelhos aparecem como recursos pagos. Há tablet vendido com licença. ⚠️ Preços podem ter mudado.

**Queixas vistas em avaliações da App Store (amostra pequena):** voz robótica, falha de áudio, pedido de fotos maiores. ⚠️ Uso offline não está documentado.

**O que aprender:** unir comunicação e atividades; atividade por link; linguagem voltada à família e ao profissional brasileiro.

### 5.4 Fala Junto — o vizinho mais próximo

[github.com/mbraick/fala-junto](https://github.com/mbraick/fala-junto): PWA em pt-BR, **MIT**, para crianças autistas não verbais (4 a 13 anos). Segundo o README:

- Cerca de 750 figuras, 15 pastas, símbolos Mulberry e OpenMoji.
- Cores por classe de palavra, frases, voz do aparelho, **gravação por figura**.
- Ocultar figuras sem mover as outras, segurar para ativar, ignorar toques repetidos.
- Jogo "Cadê?", Primeiro/Depois, "encontrar palavra", modo foco, dicas para a família.
- Varredura com 1 ou 2 acionadores, relatório local em CSV, `.obf/.obz`, offline, sem conta.

No momento da consulta: 17 commits, sem estrelas ou forks, código em JavaScript puro, sem etapa de build visível.

> **Decisão (07/12/2026):** criar o Curió, apostando em design, atividades, apoios visuais e experiência do adulto. A licença MIT do Fala Junto permite reaproveitar com os devidos créditos.

### 5.5 Outros produtos

| Produto | Perfil | O que vale observar |
|---|---|---|
| **Proloquo2Go / Proloquo** | iOS, pago (um blog cita US$ 249,99 pelo Proloquo2Go) | Vocabulário essencial progressivo (Crescendo), planejamento motor, bilíngue |
| **LAMP Words for Life** | Pago (cerca de US$ 300) | Planejamento motor: cada palavra tem sempre o mesmo caminho |
| **TouchChat (WordPower)** | Pago | Grades de 25 a 108 botões, varredura |
| **CoughDrop** | Web e móvel, assinatura | Nuvem, relatórios, metas; criou o Open Board Format |
| **Cboard** | PWA **GPL-3.0**, React | Mais de 40 idiomas, Mulberry e ARASAAC, exporta `.obf` |
| **Avaz** | iPad e Android, pago | Apoios de comportamento, participação da família |
| **Livox** | Brasileiro, pago | Foco também em dificuldades motoras |
| **Matraquinha** | Brasileiro | Figuras faladas, simplicidade |
| **Papuguinho** | Gratuito, IFSP Jacareí | Frases por ícones, "estúdio" para criar e imprimir pranchas, testado em escola municipal |
| **ComuniCAA** | Gratuito, IFPE | Prancha digital para tablet |
| **Falaê** | PUCRS/HP, para instituições | App + plataforma web de cadastro |

⚠️ Preços e recursos desta tabela vêm em parte de blogs, alguns de concorrentes.

### 5.6 Matriz comparativa

✅ tem · ◐ parcial · — não identificado nas fontes · ⚠️ não confirmado

| Recurso | TD Snap | AsTeRICS | Expressia | Fala Junto | **Curió (meta)** |
|---|---|---|---|---|---|
| Código aberto | — | ✅ | — | ✅ | ✅ |
| Gratuito completo | — | ✅ | ◐ | ✅ | ✅ |
| Offline | ✅ | ✅ | ⚠️ | ✅ | ✅ |
| Sem conta obrigatória | ◐ | ✅ | — | ✅ | ✅ |
| Conteúdo pronto em pt-BR | ⚠️ | ◐ | ✅ | ✅ | ✅ |
| Voz neural offline em pt-BR | ⚠️ | — | ⚠️ | — | ✅ |
| Gravar voz | ✅ | ⚠️ | ✅ | ✅ | ✅ |
| Apoios visuais | ✅ | — | — | ◐ | ✅ |
| Atividades e jogos | ◐ | — | ✅ | ◐ | ✅ |
| Cenas visuais | ✅ | — | — | — | ✅ |
| Varredura | ✅ | ✅ | ✅ | ✅ | ✅ |
| Rastreio ocular | ✅ | ◐ | — | — | ◐ (`P2`) |
| Registro de uso | ✅ | — | ◐ | ✅ | ✅ |
| `.obf/.obz` | ⚠️ | ⚠️ | — | ✅ | ✅ |

---

## 6. Lacunas e nosso posicionamento

**Onde há espaço:**

1. **Começar sem configurar:** assistente de poucos passos que já entrega uma prancha adequada.
2. **Voz boa, offline e gratuita** em português do Brasil.
3. **Design infantil calmo e bonito**, sem parecer software clínico nem jogo barulhento.
4. **Comunicação + apoios visuais + atividades** com o mesmo vocabulário e as mesmas figuras.
5. **Orientação à família** dentro do app, no momento de uso.
6. **Dois usos, um app:** celular da mãe e tablet da criança.

**Frase de posicionamento:** *Para famílias e terapeutas de crianças que ainda não falam ou falam pouco, o Curió é um app de comunicação gratuito e aberto que funciona sem internet e fica pronto em minutos.*

**Fora do escopo:** diagnóstico, substituição de terapia, avaliação automática de fala, rede social, loja.

---

## 7. Princípios do produto

1. **Comunicação é direito, não recompensa.** Nunca bloquear a prancha por comportamento ou desempenho.
2. **Presumir competência.** Não limitar a criança a "água, banheiro, comer".
3. **Mesmo lugar, sempre.** Posição estável favorece a memória motora.
4. **Um toque, uma resposta.** Fala imediata, sem confirmação nem animação que atrase.
5. **Previsibilidade.** Nada se move, pisca ou toca sozinho.
6. **A criança pode dizer não.** "Não", "parar", "acabou" e "ajuda" sempre visíveis.
7. **Personalizável sem quebrar.** Todo ajuste pode ser desfeito.
8. **Respeito sensorial.** Som, movimento, cor e vibração controláveis.
9. **O adulto aprende junto.**
10. **Os dados são da família.**

---

## 8. Catálogo de funcionalidades

### 8.1 Primeiros passos

| ID | Funcionalidade | Prio |
|---|---|---|
| ON-01 | Assistente: nome ou apelido, tamanho de grade, voz, tom de pele dos símbolos | P0 |
| ON-02 | Experimentar sem cadastro | P0 |
| ON-03 | Guia de instalação na tela inicial (Android, iOS, computador) | P0 |
| ON-04 | Aviso e teste de voz em português no aparelho | P0 |
| ON-05 | Tutorial curto do adulto, que pode ser pulado e revisto | P1 |
| ON-06 | Sugestão de grade por um teste leve de toque (sem pontuação nem diagnóstico) | P2 |

### 8.2 Comunicação (o coração)

| ID | Funcionalidade | Prio |
|---|---|---|
| CO-01 | Grade de figuras com rótulo; toque fala na hora | P0 |
| CO-02 | Barra de frase: falar tudo, apagar último, limpar | P0 |
| CO-03 | Pastas/categorias com Início e Voltar sempre no mesmo lugar | P0 |
| CO-04 | Núcleo de palavras essenciais presente em todas as páginas | P0 |
| CO-05 | Tamanhos de grade: 1×2, 2×2, 3×3, 3×4, 4×6, 6×8, 7×10 | P0 (até 4×6) |
| CO-06 | Mostrar/ocultar botões sem mover os demais | P0 |
| CO-07 | Modo "uma palavra" (fala e não acumula) ou "montar frase" | P0 |
| CO-08 | Voltar à página inicial após a escolha (opcional) | P1 |
| CO-09 | Frases rápidas ("preciso de uma pausa", "não entendi") | P1 |
| CO-10 | Botões de frase inteira, incluindo trechos favoritos da criança | P1 |
| CO-11 | Busca de palavra mostrando o caminho | P1 |
| CO-12 | Formas das palavras (plural, tempo verbal, gênero) | P1 |
| CO-13 | Teclado com letras e sílabas, com fala | P1 |
| CO-14 | Previsão de palavras | P2 |
| CO-15 | Cenas visuais: foto com áreas tocáveis | P1 |
| CO-16 | Histórico de frases e favoritas | P1 |
| CO-17 | Mostrar a frase em tela cheia para o interlocutor | P1 |
| CO-18 | Compartilhar frase como texto ou imagem | P2 |
| CO-19 | Botão de emergência: "estou com dor", "meu nome é…", contato do responsável | P1 |
| CO-20 | Mapa de dor no corpo + escala de intensidade | P1 |
| CO-21 | Quadro de desenho livre | P2 |

### 8.3 Voz e áudio

| ID | Funcionalidade | Prio |
|---|---|---|
| VO-01 | Voz do sistema em pt-BR com velocidade e tom | P0 |
| VO-02 | Gravar áudio por botão (família, irmãos, a própria criança) | P0 |
| VO-03 | Voz neural offline baixável | P1 |
| VO-04 | Texto de fala diferente do rótulo | P0 |
| VO-05 | Dicionário de pronúncia (nomes próprios, apelidos) | P1 |
| VO-06 | Destaque de cada palavra enquanto a frase é falada | P1 |
| VO-07 | Volume e sons de interface independentes; modo silencioso dos efeitos | P0 |
| VO-08 | Fala lenta e fala por sílabas sob demanda | P1 |
| VO-09 | Sons reais (animais, objetos) como complemento | P2 |
| VO-10 | Outros idiomas e prancha bilíngue | P2 |

### 8.4 Edição e personalização

| ID | Funcionalidade | Prio |
|---|---|---|
| ED-01 | Criar botão: foto da câmera/galeria ou símbolo + rótulo + áudio | P0 |
| ED-02 | Recortar e enquadrar foto | P0 |
| ED-03 | Busca de símbolos em português, offline no pacote padrão | P0 |
| ED-04 | Criar, duplicar, mover, ocultar e excluir botões e pastas, com desfazer | P0 |
| ED-05 | Adicionar rápido: segurar uma célula vazia na área do adulto | P1 |
| ED-06 | Cores por classe de palavra, ajustáveis | P0 |
| ED-07 | Tons de pele e cabelo | P1 |
| ED-08 | Remover fundo da foto, no próprio aparelho | P2 |
| ED-09 | Várias ações por botão (falar, abrir pasta, vídeo, temporizador) | P1 |
| ED-10 | Biblioteca de pranchas prontas por situação (escola, consulta, parque, festa) | P1 |
| ED-11 | Editar no celular e enviar ao tablet por arquivo ou QR code | P1 |
| ED-12 | Imagem gerada por IA, sempre revisada pelo adulto | P2 |

### 8.5 Acesso e acessibilidade

| ID | Funcionalidade | Prio |
|---|---|---|
| AC-01 | Alvos grandes e espaçamento ajustável | P0 |
| AC-02 | Segurar para ativar (tempo configurável) | P0 |
| AC-03 | Ignorar toques repetidos | P0 |
| AC-04 | Ativar ao soltar o dedo | P1 |
| AC-05 | Toque auditivo: 1º toque anuncia, 2º confirma | P1 |
| AC-06 | Varredura com 1 ou 2 acionadores (teclado/Bluetooth) | P1 |
| AC-07 | Permanência do cursor (ponteiro de cabeça ou olho que emula mouse) | P2 |
| AC-08 | Alto contraste, tema escuro, fundo neutro | P0 |
| AC-09 | Maiúsculas ou minúsculas; escolha de fonte | P0 |
| AC-10 | Ocultar texto ou ocultar imagem | P1 |
| AC-11 | Retrato e paisagem, celular a desktop | P0 |
| AC-12 | Área do adulto compatível com leitor de tela (WCAG 2.2 AA como meta) | P1 |

### 8.6 Apoios visuais (rotina e autorregulação)

| ID | Funcionalidade | Prio |
|---|---|---|
| AP-01 | **Primeiro → Depois** | P0 |
| AP-02 | Agenda visual do dia, com marcar como feito | P1 |
| AP-03 | Passo a passo de tarefas (escovar os dentes, lavar as mãos) | P1 |
| AP-04 | **Temporizador visual**, alarme opcional e suave | P1 |
| AP-05 | Quadro de escolhas (2 a 4 opções montadas na hora) | P1 |
| AP-06 | "Mudança de planos" para avisar imprevistos | P1 |
| AP-07 | Termômetro de emoções + estratégias de calma | P1 |
| AP-08 | Cartão de pausa sempre acessível | P1 |
| AP-09 | Histórias sociais com fotos próprias e narração | P2 |
| AP-10 | Quadro de fichas (opcional, desligado por padrão, nunca condiciona a comunicação) | P2 |
| AP-11 | Calendário e contagem até um evento | P2 |

### 8.7 Apoio ao adulto

| ID | Funcionalidade | Prio |
|---|---|---|
| AD-01 | Área protegida por PIN ou gesto de adulto | P0 |
| AD-02 | **Modo modelagem:** toques do adulto são destacados e contados à parte | P1 |
| AD-03 | Palavra da semana, com ideias de situações para usar | P1 |
| AD-04 | Dicas curtas: esperar, não exigir repetição, comentar mais que perguntar | P1 |
| AD-05 | Vários perfis de criança | P1 |
| AD-06 | "Passaporte de comunicação": como a criança se comunica, gostos, o que acalma | P1 |
| AD-07 | Orientação para travar o aparelho (fixar tela no Android, Acesso Guiado no iOS) | P0 |

### 8.8 Registro de progresso

| ID | Funcionalidade | Prio |
|---|---|---|
| RE-01 | Registro de uso **desligado por padrão**, local, fácil de apagar | P1 |
| RE-02 | Palavras mais usadas, palavras novas, tamanho das frases | P1 |
| RE-03 | Separar uso da criança do uso em modelagem | P1 |
| RE-04 | Exportar PDF/CSV para o profissional | P1 |
| RE-05 | Diário de observações do adulto | P2 |

Sem notas, rankings ou "metas falhadas". Menos uso num dia não é fracasso.

### 8.9 Dados, compartilhamento e impressão

| ID | Funcionalidade | Prio |
|---|---|---|
| DA-01 | Backup e restauração em arquivo, com lembrete | P0 |
| DA-02 | Importar e exportar `.obf/.obz` | P1 |
| DA-03 | **Imprimir pranchas e cartões** (plano B sem bateria e troca de figuras) | P1 |
| DA-04 | Compartilhar prancha por arquivo, link ou QR | P1 |
| DA-05 | Sincronização opcional, criptografada, auto-hospedável | P2 |
| DA-06 | Galeria comunitária com moderação | P2 |

---

## 9. Vocabulário e organização das pranchas

⚠️ **Proposta inicial.** Precisa de revisão por fonoaudiólogo(a) com experiência em CAA.

### 9.1 Quatro camadas

1. **Essencial:** palavras que servem em muitas situações.
2. **Temas:** substantivos e expressões por assunto.
3. **Pessoal:** família, comida favorita, brinquedos, lugares, com fotos reais.
4. **Letras:** alfabeto, sílabas e teclado.

### 9.2 Núcleo inicial sugerido (36 palavras)

| Classe | Palavras |
|---|---|
| Pessoas/pronomes | eu, você, meu |
| Verbos | querer, ir, comer, beber, brincar, olhar, ajudar, parar, pegar, fazer, gostar, abrir, ter, dar |
| Descritivos | mais, grande, pequeno, bom, ruim, diferente |
| Perguntas | o quê, onde, quem |
| Social e controle | sim, não, oi, tchau, obrigado, acabou |
| Lugar e tempo | aqui, fora, em cima, agora |

"Não", "parar", "ajudar", "acabou" e "mais" devem aparecer já na menor grade que as comportar.

### 9.3 Progressão sem mudar de lugar

O layout completo é desenhado primeiro; as fases só **revelam** células.

| Fase | Visível | Foco |
|---|---|---|
| 1 | 2 a 4 | Causa e efeito, "mais", "acabou", item favorito |
| 2 | 9 a 12 | Pedir, recusar, pedir ajuda |
| 3 | 24 | Combinar duas palavras, comentar |
| 4 | 48+ | Frases, perguntas, sentimentos, narrar |

As fases são um apoio para o adulto, não pré-requisitos. Trocar o **tamanho** da grade muda posições, portanto vale escolher desde cedo uma grade que comporte crescimento (decisão do adulto, com aviso claro).

### 9.4 Temas iniciais (alinhar com os 18 temas do levantamento da UNESP)

Pessoas · Comidas · Bebidas · Sentimentos · Corpo e saúde · Higiene e banheiro · Roupas · Brincadeiras e brinquedos · Casa · Escola · Lugares · Animais · Transporte · Natureza e tempo · Rotina · Cores, formas e números · Perguntas e conversa · Festas e datas brasileiras.

Incluir o que é daqui: arroz e feijão, pão de queijo, açaí, cuscuz, festa junina, Carnaval, recreio, merenda. Permitir variação regional ("mandioca / aipim / macaxeira").

### 9.5 Cores (chave de Fitzgerald modificada)

| Classe | Cor |
|---|---|
| Pessoas e pronomes | Amarelo |
| Verbos | Verde |
| Descritivos | Azul |
| Substantivos | Laranja |
| Social e preposições | Rosa |
| Perguntas | Roxo |
| Advérbios | Marrom |
| Conjunções e outros | Branco |
| Negação e alerta | Vermelho (variação comum) |

Há esquemas diferentes; o importante é **ser consistente** e permitir que a escola mantenha o seu. Usar a cor na borda ou no fundo suave, nunca como única informação.

---

## 10. Atividades e jogos

Ficam em área separada e usam as **mesmas figuras e vozes** da prancha.

| ID | Atividade | Habilidade | Prio |
|---|---|---|---|
| AT-01 | **Cadê?** (ouvir e tocar a figura) | Compreensão | P0 |
| AT-02 | Parear figuras iguais | Discriminação visual | P1 |
| AT-03 | Parear foto ↔ símbolo | Generalização | P1 |
| AT-04 | Parear figura ↔ palavra escrita | Alfabetização | P1 |
| AT-05 | Classificar por categoria | Linguagem e conceitos | P1 |
| AT-06 | Que som é esse? | Discriminação auditiva | P1 |
| AT-07 | Ouvir e repetir | Fala (ver seção 11) | P1 |
| AT-08 | Completar a frase | Estrutura de frase | P1 |
| AT-09 | Sequência de acontecimentos | Narrativa | P1 |
| AT-10 | Como a pessoa está se sentindo? | Emoções | P1 |
| AT-11 | Onde dói? | Corpo e saúde | P2 |
| AT-12 | Memória | Atenção | P2 |
| AT-13 | Cores, formas, números, quantidades | Conceitos | P2 |
| AT-14 | Montar sílabas e palavras | Alfabetização | P2 |
| AT-15 | Música com lacuna (a criança completa) | Participação e fala | P2 |
| AT-16 | Causa e efeito (toque gera resposta) | Intenção comunicativa | P1 |
| AT-17 | Histórias interativas narradas | Linguagem em contexto | P2 |
| AT-18 | Criador de atividades para o profissional | Personalização | P2 |

**Regras comuns**

- Sem cronômetro, vidas, placar de erros ou som de "errado".
- Depois de 2 tentativas, dar uma pista; depois, mostrar a resposta com naturalidade.
- Dificuldade ajustável (número de opções).
- Celebração discreta, configurável e desligável.
- Sessões curtas, com começo e fim visíveis ("3 de 5").
- Sair a qualquer momento.

---

## 11. Treino de fala

**Objetivo:** dar oportunidades de ouvir e experimentar, sem cobrar.

| ID | Recurso | Prio |
|---|---|---|
| FA-01 | Ouvir de novo quantas vezes quiser | P0 |
| FA-02 | Fala normal, lenta e por sílabas | P1 |
| FA-03 | Gravar a própria voz e comparar com o modelo | P1 |
| FA-04 | Pausa de espera após o modelo (convite, não exigência) | P1 |
| FA-05 | Foto ou vídeo curto da boca articulando | P2 |
| FA-06 | Listas de palavras por som-alvo, montadas pelo fonoaudiólogo | P2 |
| FA-07 | Indicador visual de "ouvi um som", sem julgar a pronúncia | P2 |

**Não fazer na versão 1:** nota automática de pronúncia. A recomendação é não confiar em reconhecimento de fala para julgar fala infantil atípica: o erro frustraria a criança, e alguns navegadores processam o áudio em servidores externos.

Gravações ficam só no aparelho e podem ser apagadas.

---

## 12. Diretrizes de design e inventário de telas

### 12.1 Diretrizes

- **Calmo:** fundo neutro, cor com função, uma ação principal por tela.
- **Estável:** navegação sempre na mesma posição.
- **Sem surpresas:** nada de som ou vídeo automático, pop-up ou animação decorativa; respeitar `prefers-reduced-motion`.
- **Literal:** textos curtos, sem ironia ou expressão figurada.
- **Alvos:** no modo criança, mínimo recomendado de 64 × 64 px quando a grade permitir; o botão ocupa toda a célula.
- **Retorno:** destaque visível e imediato no botão tocado.
- **Sem armadilhas:** gestos de arrastar e pinçar não executam nada no modo criança.
- **Símbolo + palavra** juntos por padrão.
- **Temas:** claro, escuro, baixo estímulo, alto contraste.
- **Identidade:** mascote curió discreto, que não aparece sobre a prancha.

### 12.2 Inventário de telas para os mockups

**Entrada**
1. Boas-vindas
2. Instalar no aparelho
3. Perfil da criança
4. Tamanho da grade
5. Voz e teste de som
6. Símbolos e tom de pele

**Modo criança**
7. ⭐ Prancha principal (barra de frase + grade + navegação)
8. ⭐ Prancha dentro de um tema
9. Frase em tela cheia
10. Frases rápidas
11. Teclado
12. Cena visual
13. Dor e emergência
14. Sentimentos e calma
15. Primeiro → Depois
16. Agenda do dia
17. Temporizador
18. Menu de atividades
19. Atividade "Cadê?"
20. Atividade de parear
21. Ouvir e repetir

**Área do adulto**
22. PIN
23. ⭐ Início do adulto
24. ⭐ Editor de prancha
25. ⭐ Editor de botão (imagem, texto, voz, cor)
26. Busca de símbolos
27. Gravador de voz
28. Mostrar/ocultar vocabulário
29. Biblioteca de pranchas
30. Configurações: acesso, sensorial, voz
31. Relatório de uso
32. Backup, importar, exportar, imprimir
33. Perfis
34. Dicas de modelagem
35. Sobre, créditos e licenças

⭐ = desenhar primeiro. Para cada uma: celular (retrato) e tablet (paisagem).

### 12.3 Esboço da prancha principal (tablet)

\`\`\`
┌────────────────────────────────────────────────────────────┐
│ [eu] [querer] [água]                      [▶ falar] [⌫] [✕]│  barra de frase
├──────────┬─────────────────────────────────────────────────┤
│ Início   │  eu      querer   comer    mais     ajudar      │
│ Voltar   │  você    ir       beber    acabou   parar       │
│ Temas    │  não     sim      brincar  gostar   onde        │
│ Rápidas  │  Pessoas Comidas  Sentir   Brincar  Lugares     │
│ Dor      │                                                 │
└──────────┴─────────────────────────────────────────────────┘
\`\`\`

### 12.4 Fluxos a prototipar

1. Do primeiro acesso à primeira palavra falada (meta: menos de 3 minutos).
2. Pedir algo: abrir tema → escolher → falar.
3. Adicionar uma foto nova (meta: menos de 1 minuto).
4. Entrar e sair da área do adulto sem a criança conseguir por acaso.

---

## 13. Arquitetura técnica

### 13.1 Stack recomendada

| Camada | Sugestão | Motivo |
|---|---|---|
| Linguagem | TypeScript | Segurança e facilidade para contribuir |
| Interface | React + Vite | Comunidade grande. Svelte é alternativa mais leve |
| Estilo | CSS com variáveis (ou Tailwind) | Temas sensoriais |
| PWA | \`vite-plugin-pwa\` (Workbox) | Offline e atualização controlada |
| Dados | IndexedDB com Dexie | Guarda fotos e áudios |
| Idiomas | i18next | pt-BR primeiro, preparado para outros |
| Testes | Vitest + Playwright | Inclui cenários offline |
| Hospedagem | Estática (GitHub Pages, Cloudflare Pages) | Sem servidor nas primeiras versões |

### 13.2 Voz

Ordem de preferência por botão:

1. **Gravação** da família.
2. **Voz neural offline (Piper)**, ou áudios pré-gerados para o vocabulário padrão.
3. **Voz do sistema** (Web Speech API).

Cuidados:

- A Web Speech API depende das vozes instaladas. No iOS, a primeira fala precisa partir de um toque, e as vozes disponíveis a apps web são limitadas.
- Modelos Piper pt-BR têm cerca de **63 MB cada**: faber, cadu, jeff (médios) e edresson (baixo). Download opcional, com aviso.
- ⚠️ Pelos nomes, parecem vozes masculinas; **não encontramos voz infantil ou feminina pt-BR** no catálogo consultado. Ouvir antes de decidir.
- **Pré-gerar** o áudio das palavras do vocabulário padrão evita espera e travamento em aparelhos fracos. Gerar na hora só palavras novas e frases.
- ⚠️ Não há medições para celulares simples. Fazer um teste técnico logo no início.

### 13.3 Offline e armazenamento

- Todo o essencial (app, núcleo, símbolos padrão, áudios) em cache na instalação.
- Pedir armazenamento persistente (\`navigator.storage.persist()\`).
- No iOS, orientar a instalar na tela inicial e fazer backup; as fontes divergem sobre regras de limpeza de dados.
- Atualização do app **nunca** no meio do uso e nunca alterando a prancha da criança.

### 13.4 Modelo de dados (rascunho)

\`\`\`ts
type Profile = {
  id: string; name: string; homeBoardId: string;
  voice: VoiceSettings; access: AccessSettings; sensory: SensorySettings;
};

type Board = {
  id: string; name: string; rows: number; cols: number;
  cells: (string | null)[][];   // id do botão ou vazio
};

type Button = {
  id: string; label: string; vocalization?: string;
  imageId?: string; audioId?: string;
  wordClass?: 'pessoa' | 'verbo' | 'descritivo' | 'substantivo' | 'social' | 'pergunta' | 'outro';
  hidden: boolean;
  actions: Action[];            // falar, abrir prancha, voltar, temporizador…
};

type Asset = { id: string; blob: Blob; license?: string; author?: string };

type UsageEvent = { at: number; profileId: string; buttonId: string; modeling: boolean };
\`\`\`

Alinhado ao Open Board Format (\`format\`, \`grid.rows/columns/order\`, \`buttons\`, \`images\`, \`sounds\`, \`load_board\`, \`manifest.json\` no \`.obz\`). Recursos próprios usam o prefixo \`ext_\`. ⚠️ Os campos foram lidos em uma cópia da especificação; validar com a original e com arquivos reais.

### 13.5 Qualidade

- Resposta ao toque abaixo de 100 ms; fala gravada quase imediata.
- Funcionar em tablet Android simples.
- Teste em aparelhos reais: Android, iPad, iPhone e computador.
- Um erro em atividade ou configuração nunca pode derrubar a prancha.

---

## 14. Licenças: código, símbolos e vozes

### 14.1 Código

> **Decisão (10/12/2026):** o Curió usa **GPL-3.0**. O texto abaixo registra a análise feita antes.

**Recomendação: AGPL-3.0.** Mantém abertas as versões modificadas, inclusive as oferecidas como serviço web. É a licença do AsTeRICS Grid.
**Alternativa: MIT ou Apache-2.0**, se a prioridade for adoção ampla, aceitando versões fechadas.
Documentação e pranchas originais: **CC BY-SA 4.0**.

⚠️ O motor Piper atual (\`piper1-gpl\`) é **GPL-3.0** e incorpora o espeak-ng. Isso pesa contra uma licença permissiva se o motor for distribuído junto.

### 14.2 Símbolos

| Conjunto | Licença | Uso sugerido |
|---|---|---|
| **Mulberry** (cerca de 3.100) | CC BY-SA 4.0 | Base padrão |
| **OpenMoji** | CC BY-SA 4.0 | Complemento |
| **ARASAAC** (cerca de 12.900 no OpenSymbols) | CC BY-**NC**-SA | Pacote opcional, com atribuição; proíbe uso comercial |
| **Sclera** | CC BY-NC | Opcional |
| **Fotos da família** | Da família | Sempre disponível |
| PCS, SymbolStix, METACOM | Proprietárias | Não usar |

- O ARASAAC tem busca em pt-BR pela API (\`api.arasaac.org/v1/pictograms/br/search/{termo}\`).
- Atribuição: pictogramas de Sergio Palao para o ARASAAC (arasaac.org), propriedade do Governo de Aragão, licença CC BY-NC-SA.
- A API do OpenSymbols exige chave secreta, que não pode ficar no código do navegador.
- ⚠️ Mulberry pode não cobrir itens brasileiros. Mapear as lacunas do vocabulário inicial e desenhar símbolos próprios abertos.
- Não copiar layouts de sistemas proprietários (LAMP, PODD, Proloquo, TD Snap). Aprender os princípios e criar o nosso.

### 14.3 Vozes

| Voz Piper pt-BR | Licença do conjunto de dados |
|---|---|
| faber, cadu, jeff | CC0 |
| edresson | CC BY 4.0 |

O repositório de vozes é MIT. Conferir cada ficha de modelo antes de publicar.

---

## 15. Privacidade, segurança e ética

### 15.1 Privacidade desde o projeto

- Sem conta, anúncios, rastreadores ou analytics de terceiros.
- Dados no aparelho; envio só por ação explícita do adulto.
- Pedir o mínimo: apelido basta; nada de diagnóstico ou data de nascimento obrigatórios.
- Câmera e microfone só quando usados, com explicação.
- Botão "apagar tudo".

### 15.2 Lei brasileira

- **LGPD, art. 14:** o tratamento de dados de crianças deve seguir o melhor interesse.
- **ECA Digital (Lei 15.211/2025):** traz obrigações para serviços digitais de provável acesso por menores, como supervisão parental. Contas, sincronização ou galeria comunitária podem ativar exigências adicionais.
- ⚠️ Pedir revisão jurídica antes de lançar qualquer recurso on-line.

### 15.3 Ética

- Ouvir **autistas adultos** e usuários de CAA nas decisões.
- Não prometer cura, fala ou resultado clínico; não apresentar como dispositivo médico.
- Não usar linguagem que trate a criança como problema.
- Evitar o quebra-cabeça como símbolo.
- Representar diversidade de pele, cabelo, deficiência e composição familiar.
- Links externos, vídeos e web só na área do adulto ou em lista aprovada por ele.

---

## 16. Roteiro e como medir sucesso

### 16.1 Fases

| Fase | Entrega |
|---|---|
| **0. Descoberta** | Testar os concorrentes, conversar com famílias e fono, protótipo de voz |
| **1. Design** | Mockups das telas ⭐, teste de usabilidade em papel ou protótipo |
| **2. MVP (P0)** | Prancha, frase, voz, gravação, edição básica, offline, backup, Primeiro/Depois, "Cadê?" |
| **3. Piloto** | 3 a 5 famílias e 1 profissional, por algumas semanas |
| **4. Versão 1.0 (P1)** | Voz neural, apoios visuais, atividades, varredura, \`.obf\`, impressão, relatórios |
| **5. Comunidade (P2)** | Sincronização, galeria, outros idiomas, criador de atividades |

### 16.2 Sinais de sucesso

- Família chega à primeira palavra falada em menos de 3 minutos.
- Adulto adiciona uma foto em menos de 1 minuto.
- App usado no dia a dia depois de 4 semanas (relato no piloto, sem rastreamento).
- Crescimento de palavras diferentes e de funções (pedir, recusar, comentar).
- Funciona em modo avião em todos os aparelhos testados.

### 16.3 Comunidade aberta

README em português e inglês, guia de contribuição, código de conduta, convite a fonos, designers e famílias, processo de revisão para pranchas e símbolos.

---

## 17. Riscos e decisões em aberto

### 17.1 Riscos

| Risco | Como reduzir |
|---|---|
| Escopo grande demais | Entregar o P0 antes de qualquer P1 |
| Voz ruim ou lenta | Teste técnico na fase 0; áudios pré-gerados |
| Perda de dados | Backup fácil, lembretes, armazenamento persistente |
| Falta de validação clínica | Parceria com fonoaudiólogo(a) antes do vocabulário final |
| Símbolos insuficientes | Mapear lacunas cedo |
| Abandono pela família | Início rápido e orientação no contexto |
| Duplicar projeto existente | Avaliar o Fala Junto (5.4) |

### 17.2 Decisões tomadas depois da pesquisa

- **Nome:** Curió.
- **Projeto:** próprio, sem partir do código do Fala Junto.
- **Aparelho prioritário:** tablet Android; iPad depois.
- **Licença:** GPL-3.0.
- **Símbolos:** ilustrações originais; Mulberry como possível biblioteca de busca.

---

## 18. Fontes

### Produtos
- TD Snap: [produto](https://us.tobiidynavox.com/products/td-snap) · [visão geral](https://us.tobiidynavox.com/pages/td-snap) · [manual v1.41](https://download.mytobiidynavox.com/Snap/documents/TD_Snap_UsersManual_en-US.pdf) · [notas de versão](https://download.mytobiidynavox.com/Snap/documents/ReleaseNotes/TD_Snap_Release_Notes.pdf)
- AsTeRICS Grid: [repositório](https://github.com/asterics/AsTeRICS-Grid) · [documentação](https://github.com/asterics/Asterics-AAC/tree/master/docs/documentation_user)
- Expressia: [site](https://expressia.life/) · [App Store](https://apps.apple.com/br/app/expressia/id1559140004) · [TiX](https://tix.life/produtos/expressia/) · [RETACE/IFRS](https://cta-api.ifrs.edu.br/repositorio/recurso-ta/expressia)
- [Fala Junto](https://github.com/mbraick/fala-junto) · [Cboard](https://github.com/cboard-org/cboard) · [ComuniCAA](https://comunicaa.app.br/) · [Papuguinho (reportagem)](https://www.sonoticiaboa.com.br/2026/08/30/aplicativo-criancas-autistas-gratuito-comunicacao) · [Falaê (PUCRS)](https://www.pucrs.br/revista/voz-a-quem-nao-tem/)
- Comparativos (blogs): [ChirpBot](https://chirpbot.ai/blog/best-aac-apps-2026.html) · [Spectrum Unlocked](https://www.spectrumunlocked.com/blog/best-aac-apps-and-devices) · [ZeloBlu](https://www.zeloblu.com/blog/comparativo-apps-autismo)

### Pesquisa
- [CAA e fala no autismo, revisão de 2008 (DARE)](https://www.ncbi.nlm.nih.gov/books/NBK76412/)
- [CAA e produção de fala, revisão de 2021](https://link.springer.com/article/10.1007/s10803-021-04868-2)
- [Metanálise: intervenções naturalistas e CAA](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC12208088/)
- [Foco em pedidos (Mifsud, 2026)](https://onlinelibrary.wiley.com/doi/full/10.1111/1460-6984.70251)
- [Intervenções de CAA que promovem comentários](https://www.tandfonline.com/doi/full/10.1080/07434618.2025.2477694)
- [PECS (AFIRM)](https://afirm.fpg.unc.edu/wp-content/uploads/PECS-Resource-Packet-Sam-AFIRM-Team-Updated-2025.pdf) · [NCAEP 2020](https://ncaep.fpg.unc.edu/wp-content/uploads/EBP-Report-2020.pdf)
- [Cenas visuais em vídeo](https://pmc.ncbi.nlm.nih.gov/articles/PMC8492768/)
- [Análise crítica do processamento gestáltico](https://www.researchgate.net/publication/380809045_Natural_language_acquisition_and_gestalt_language_processing_A_critical_analysis_of_their_application_to_autism_and_speech_language_therapy)
- [Abandono de dispositivos](https://www.tandfonline.com/doi/full/10.1080/07434618.2023.2199859) · [Experiências de pais](https://pmc.ncbi.nlm.nih.gov/articles/PMC9266194/)
- [Vocábulos para crianças sem linguagem oral (UNESP)](https://repositorio.unesp.br/handle/11449/109766)
- [Cartilha ISAAC-Brasil](https://www.isaacbrasil.org.br/uploads/9/7/5/4/97548634/cartilhacaafinalsab.pdf)
- [Cores em pranchas (PrAACtical AAC)](https://praacticalaac.org/strategy/communication-boards-colorful-considerations/)
- [Design sensorial para autistas](https://www.accessibility.com/blog/sensory-friendly-design-creating-digital-spaces-that-support-autistic-users)

### Tecnologia, licenças e lei
- [ARASAAC, termos de uso](https://aulaabierta.arasaac.org/en/terms-of-use) · [Mulberry](https://github.com/mulberrysymbols/mulberry-symbols) · [OpenSymbols](https://www.opensymbols.org/) · [API OpenSymbols](https://www.opensymbols.org/api)
- [Open Board Format](https://github.com/open-aac/openboardformat) · [cópia da especificação](https://github.com/shayc/open-board-format/blob/main/docs/external/open-board-format.md)
- [Vozes Piper pt-BR](https://huggingface.co/rhasspy/piper-voices/tree/main/pt/pt_BR) · [motor Piper](https://github.com/OHF-Voice/piper1-gpl)
- [Web Speech API, guia](https://textintoaudio.com/speechsynthesis-developer-guide) · [PWA no iOS](https://synthetixis.com/writing/pwa-ios-2026)
- [ECA Digital e LGPD](https://cognitiojuris.com.br/a-protecao-de-dados-de-criancas-e-adolescentes-no-ambiente-digital-dialogo-entre-a-lei-no-15-211-2025-e-a-lgpd/)

### Limites desta pesquisa
- Os apps não foram instalados nem testados; a análise vem de páginas, documentação e manuais.
- Do manual do TD Snap foram lidos o sumário e as seções mais relevantes, não o texto inteiro.
- Vários estudos foram consultados por resumo. Conferir o texto completo antes de citá-los publicamente.
