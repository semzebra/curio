# Mudanças

O formato segue [Keep a Changelog](https://keepachangelog.com/pt-BR/1.1.0/).

## Não lançado

### Adicionado

- A prancha se adapta a qualquer tela: o app escolhe o formato (6, 4 ou 3 colunas, barra no alto ou controles embaixo) que dá as maiores figuras, e tamanhos, textos e espaços crescem e encolhem com a janela. Nenhum alvo de toque fica abaixo de 56 px.
- Campos de formulário mais redondos: listas, barras deslizantes (com a parte percorrida pintada), caixas e textos.
- A área do adulto se adapta à largura: menu ao lado ou em faixa no alto, e teclado do código em 5 ou 3 colunas.
- Aviso ao adulto quando o aparelho não tem voz em português, ou só tem voz que pede internet.
- Aviso de navegador antigo, em vez de tela em branco.
- Como instalar no Android e no iPhone, e como fixar a tela (Acesso Guiado no iPhone) com o celular em uso.

- Editor de pranchas: mover uma figura para outra prancha (troque de aba com a figura escolhida), tirar qualquer figura (núcleo e pastas pedem um segundo toque; pasta só sai vazia) e trazer de volta as figuras originais.

- Como estou: os sentimentos vêm da pasta Sentir da prancha (feliz, triste, bravo, com medo, cansado e barulho), cada um com 4 a 5 ajudas próprias, e o botão “quero outra coisa” traz pedidos para qualquer sentimento (água, banheiro, comer, ajuda, mamãe, papai). A família edita tudo em Rotina → Como estou, e a cópia de segurança leva junto.

- Imprimir pranchas: uma folha A4 deitada por prancha, com as figuras nas mesmas posições da tela, para imprimir ou salvar em PDF direto do app (área do adulto → Imprimir). Funciona sem internet.

- Atualização do app: ele procura versão nova sozinho (ao voltar para a frente e de hora em hora) e avisa o adulto, com o botão "Atualizar agora". Em Ajustes dá para procurar na hora. Nunca recarrega sozinho na tela da criança.

- Proteção dos dados: lembrete de cópia de segurança em todas as páginas da área do adulto (para quem nunca guardou uma, ou tem cópia com mais de uma semana e mudanças depois dela), com o botão "Salvar cópia agora"; tamanho aproximado da cópia na página inicial; e, em Ajustes, o registro dos últimos problemas do app, só no aparelho, que o adulto pode copiar ou apagar.

### Mudado

- Trocar pranchas em Open Board Format: em Prancha → Trocar pranchas, a família exporta um `.obz` (todas as pranchas ou uma pasta, com desenhos, fotos e vozes) e importa `.obf`/`.obz` de outros aplicativos. O arquivo exportado avisa que tem dados da criança. A importação entra sempre como pasta nova, sem trocar nem mover nada; quando a grade não é 6 × 3, quando a pasta passa do segundo nível, ou quando há ações ou links da internet que o Curió não tem, a tela mostra o que cabe e o que fica de fora e pede confirmação. O arquivo é tratado como não confiável: limite de tamanho (também depois de descompactar), nenhum endereço de fora é carregado, caminhos só dentro do pacote e tipo de imagem e som conferido pelo conteúdo. Usa a biblioteca `fflate` para o zip.
- Temas: em Prancha → Temas, dois pacotes prontos, Animais e Escola (12 palavras cada, com desenhos novos), entram dentro de "Mais coisas" com um toque. As figuras entram escondidas e a pasta, visível; adicionar de novo não duplica nada, e dá para desfazer. Os pacotes são arquivos de dados (`src/data/packs/*.json`), revisáveis sem programar, e funcionam sem internet. O vocabulário ainda não foi revisado por fonoaudiólogo(a).
- Busca "O que a criança quer dizer?" na página Prancha: acha a palavra sem diferenciar acento nem maiúscula, no nome e no texto falado, e mostra o caminho ("Início › Comidas › banana"). Se a figura ou uma pasta do caminho está escondida, um toque mostra tudo. Se a palavra não existe mas há desenho, oferece criar já com o nome e o desenho, na pasta que combina; sem desenho, oferece foto ou outro desenho. Se a pasta está cheia, oferece outra ou uma pasta nova; nunca empurra figuras.
- Pasta "Mais coisas": quem instala o Curió agora recebe, na prancha inicial, uma pasta no lugar de "dormir", com "dormir" dentro. A prancha de quem já usa o app não muda sozinha: no editor, "Adicionar Mais coisas" explica que uma figura vai trocar de lugar com a pasta, sugere "dormir" (nunca o núcleo nem pastas), deixa escolher outra e pode ser desfeito. Se a figura estava escondida, a pasta também entra escondida. "Só as 9 do começo" e "Trazer de volta as originais" não duplicam nem movem nada por causa dela; cópias de segurança antigas abrem como estavam.
- A família cria pastas: tocar num espaço vazio da prancha oferece Nova figura ou Nova pasta, e pasta pode ficar dentro de pasta (até o segundo nível). A pasta nova já nasce com o núcleo nas mesmas posições das outras e o resto livre. Dá para trocar o nome e o desenho. No editor, o caminho ("Início › Comidas › Doces") e a lista "Todas as pastas" substituem as abas. Uma pasta sem as próprias figuras (só o núcleo) pode ser tirada, e a prancha dela sai junto, com confirmação. A impressão mostra o caminho de cada pasta no título.
- Editor de pranchas sem modos: ele mostra a prancha como a criança vê, com as figuras escondidas esmaecidas. Tocar numa figura abre as ações dela (Mostrar/Esconder, Editar, Mover, Tirar e, nas pastas, Abrir); tocar num espaço vazio oferece Nova figura. Arrastar uma figura troca de lugar (no toque, depois de segurar um instante), e o mover por dois toques continua. "Esconder várias" esconde ou mostra a cada toque. Desfazer, bloqueios e confirmações são os mesmos.
- Compartilhar a prancha com outra pessoa da família: o botão "Enviar cópia" (onde o aparelho tem compartilhamento) abre o WhatsApp, o e-mail ou o Drive direto, sem procurar o arquivo. O nome do arquivo leva data e hora, e Restaurar mostra a data e a hora da cópia. Antes de trocar o conteúdo, o app avisa se o aparelho tem mudanças que ainda não estão em nenhuma cópia, ou se a cópia é mais antiga que a última mudança feita ali.
- Celulares grandes (como o Galaxy S24 FE no navegador, 412×780) passam a ter 3 colunas largas em vez de 4 espremidas com cara de tablet: a prancha agora prefere figuras mais largas quando o ganho de altura é o mesmo.
- Menos peso: o app deixa de baixar a fonte `latin-ext` (cerca de 160 KB), que o português não usa. Todos os caracteres do app continuam na fonte; só três símbolos decorativos usam a fonte do aparelho, como antes.
- Cadeado da prancha com mais contraste, e "barulho" com desenho próprio (criança tapando os ouvidos), que não se confunde mais com o pedido "quero o fone".
- Onde dói: as áreas do corpo ficaram maiores e se encostam sem se sobrepor, para o toque no celular deitado.
- Aparelho lento ou sem acesso ao armazenamento: o app mostra "Abrindo o Curió…" em vez de tela em branco, a criança já tem a prancha padrão depois de 4 segundos e, se os dados chegarem, eles entram sozinhos. O aviso ao adulto explica que as figuras não foram apagadas e oferece "Tentar de novo".
- A cópia de segurança converte fotos e vozes de forma mais leve, para não travar aparelhos simples.
- As telas da criança fora da prancha (menu de Atividades, Meu dia, Primeiro e depois, Temporizador, Como estou, Onde dói, jogos e frase grande) passam a ter tamanho mínimo legível e cabem no celular; o botão do adulto vira só o cadeado em telas estreitas.
- As pastas têm desenho próprio, com a aba encaixada no contorno e fundo azulado, para não se confundirem com as palavras.
- A área do adulto não tem mais o item Atividades, que levava para fora dela; os jogos abrem pelo botão Atividades da prancha.
- O app abre em Chrome 87+ e Safari 14+ (antes, só nos mais novos).
- Os textos dizem “aparelho” em vez de “tablet”.

## 0.2.0

Primeira versão pública.

### Adicionado

- Prancha de comunicação offline com barra de frase, pastas e frase em tela cheia.
- Botão Atividades: meu dia, primeiro e depois, temporizador, sentimentos, onde dói e jogos.
- Área do adulto: editor de prancha, figuras com foto e voz, cópia de segurança e registro opcional.
- Publicação automática em <https://curio.semzebra.com.br>.
