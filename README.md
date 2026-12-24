# 🔥 Chama — sua ofensiva para parar de fumar (e outros vícios)

**📲 Instale no celular:** https://lucaowashingtonpaulino-a11y.github.io/chama/ · [Como instalar (PDF)](Como-instalar-o-Chama.pdf)

App **gratuito e de código aberto** para acompanhar a jornada de parar de fumar, no estilo da ofensiva do Duolingo: um foguinho que cresce e muda de cor a cada dia, e um mascote que torce por você, sem bronca nem julgamento.

- ➕ Vários vícios ao mesmo tempo: cada um com a sua ofensiva, troca rápida no topo da tela inicial e uma **ofensiva geral** (dias seguidos sem nenhum deles)
- ⭐ Avaliação, 🐞 relato de problema (abre o e-mail da pessoa já preenchido) e 💛 contribuição por Pix, em Ajustes → "Ajude o Chama"
- 🔥 Foguinho de partículas que evolui aos poucos, dia a dia: amarelinho → laranja → vermelho → azul (30–120 dias) → roxo (200 dias) → cósmico (1 ano) → estelar (2 anos) → dourado (3 anos) → lendário (5 anos). Reage ao toque: passar o dedo faz vento, tocar solta uma labareda. Leve: a chama é gravada uma vez como animação em loop e depois só repetida (1 desenho por quadro), e pausa fora da tela
- 🐣 Mascote: a pessoa **escolhe o nome** logo no início (veja a lista abaixo) e também a cor e os acessórios. Alguns acessórios só abrem com a ofensiva
- ✅ Check-in diário honesto. Na recaída, uma pergunta por tela: quantidade (tragos, cigarros ou maços), hora, gatilho, intensidade, o que aconteceu e o que fazer no lugar
- 🫁 "Seu corpo se recuperando": linha do tempo baseada em evidências (OMS, NHS, CDC, INCA), com fontes
- 🎯 Gatilhos: ranking e plano de troca de rotina (ciclo do hábito de Duhigg)
- 🆘 Modo SOS: timer de 5 minutos, respiração guiada, seu motivo e seus gatilhos principais
- 📅 Calendário, estatísticas, dinheiro economizado, cigarros evitados e conquistas
- 🧩 Módulos: cigarro, álcool, outras drogas, pornografia, jogos/apostas, redes sociais, açúcar e um personalizado, em que a pessoa dá nome ao hábito (ex.: vape) e as perguntas passam a usar esse nome
- 🔔 Mensagens de incentivo com base em pesquisa: planos leve, equilibrado e intenso, inspirados no estudo txt2stop e na revisão Cochrane de 2019 (mensagens de texto aumentam em cerca de 50% a chance de parar). As mensagens usam seu nome, seu motivo, seus gatilhos e a próxima conquista
- 📚 Conteúdo além do cigarro: Anna Lembke (*Nação Dopamina*), Johann Hari, Gabor Maté, Maia Szalavitz, entrevista motivacional, prevenção de recaída baseada em mindfulness, planos "se… então" (Gollwitzer), manejo de contingência, modelo I-PACE (pornografia, apostas, redes), Cochrane sobre jogo, NIDA
- 🪟 Visual claro, no estilo Liquid Glass da Apple: vidro que refrata o fundo (Chrome/Android) e barra de abas no estilo do iPhone, com uma gota que desliza com efeito de mola e pode ser arrastada
- 📱 Widgets: Android (tela inicial) e iPhone (tela inicial e tela de bloqueio), com o foguinho, os dias, a próxima meta e a economia
- 🔒 Privacidade: sem conta, os dados ficam **só no seu aparelho** (localStorage). Com conta (Google ou e-mail), uma cópia só sua fica no Firebase e volta em qualquer celular.

> ⚠️ Este app não substitui acompanhamento médico ou psicológico. No Brasil, o SUS oferece tratamento gratuito para parar de fumar (Disque Saúde **136**) e os CAPS AD atendem álcool e outras drogas. CVV: **188** (24h).

## Nome do mascote

Quem escolhe é a pessoa, no primeiro acesso, e dá para trocar depois em Conquistas. As opções seguem estes critérios: curto, fofo, fácil de falar, ligado a força, luz ou recomeço, e **sem lembrar o ato de fumar ou usar**.

| Nome | Por quê |
|---|---|
| Faísca | Pequena e cheia de energia: o começo de todo fogo |
| Fôlego | Dá nome ao que a pessoa recupera a cada dia |
| Fênix | Renasce depois de cair: combina com recomeçar após uma recaída |
| Lumi | Vem de "luz"; neutro, serve para qualquer módulo |
| Foguinho | Direto: a ofensiva em forma de amigo |
| Tochinha | Uma luz que você carrega pelo caminho |

Evitados de propósito:

- **Fuminho e Fumaça:** remetem a fumar.
- **Brasinha:** a brasa é a ponta acesa do cigarro.
- **Bituca:** é o resto do cigarro.
- **Pito:** é gíria para cigarro.
- **Brisa:** é gíria para o efeito de drogas.
- **Isqueiro e Pavio:** são o gesto de acender.

Para mudar a lista, edite `MASCOT_NAMES` em `data.js`.

## Por que PWA (e não React Native/Flutter)?

O app é um **PWA**: HTML, CSS e JavaScript puros, **sem build e sem dependências**.

- **Uma base só para iPhone e Android.** Abra o link no celular e toque em "Adicionar à tela inicial". Ele vira um app com ícone e funciona offline.
- **Publicação gratuita**: GitHub Pages hospeda de graça. A App Store cobra US$ 99/ano e a Play Store US$ 25 (uma vez).
- **Fácil de manter**: qualquer pessoa que sabe um pouco de HTML/JS contribui, sem precisar de Xcode, Android Studio, SDKs ou `npm install`.
- Se um dia quiser as lojas, o mesmo código pode ser empacotado com o [Capacitor](https://capacitorjs.com) (veja abaixo).

Limitação honesta: no navegador, as notificações só aparecem com o app aberto ou usado recentemente. Notificação agendada com o app fechado precisa da versão empacotada com o plugin `@capacitor/local-notifications`.

## Rodar localmente

Precisa só de um servidor estático qualquer (o service worker não funciona abrindo o arquivo direto):

```powershell
npx serve .
```

ou

```powershell
python -m http.server 8000
```

Depois abra `http://localhost:8000`. Testes da lógica (ofensiva, economia, recaídas):

```powershell
node test.js
```

## Estrutura

| Arquivo | O que tem |
|---|---|
| `data.js` | Conteúdo: módulos, marcos de recuperação, gatilhos, falas do mascote, fontes |
| `logic.js` | Regras puras: ofensiva, economia, recaídas, conquistas (testadas em `test.js`) |
| `art.js` | SVG do mascote |
| `fire.js` | Foguinho de partículas (canvas), com vento e labareda ao toque |
| `app.js` | Telas e interações |
| `style.css` | Visual claro, estilo Liquid Glass |
| `glass.js` | Refração do vidro (filtro SVG no `backdrop-filter`; só no Chromium, nos outros fica o vidro fosco) |
| `tabbar.js` | Barra de abas estilo iPhone: gota com física de mola, arrastar entre abas, teclado ←/→ |
| `build.js` | Copia o app para `www/`, a pasta que o Capacitor empacota |
| `android/` | Projeto Android gerado pelo Capacitor, com o widget (`ChamaWidgetProvider`, `ChamaWidgetPlugin`) |
| `ios/`, `native/ios/` | Projeto iOS e os arquivos Swift do widget, para adicionar no Xcode |
| `sw.js`, `manifest.json` | PWA: offline e instalação |

## Como alterar…

- **Data do último cigarro**: ⚙️ Ajustes → "Data e hora do último uso" → Salvar. A ofensiva recalcula na hora.
- **Preço do maço / cigarros por dia**: ⚙️ Ajustes → "Cigarros por dia", "Unidades por maço" e "Preço do maço".
- **Gatilhos e planos**: ⚙️ Ajustes → caixa "Gatilhos e planos", um por linha, no formato `Gatilho | plano`. Exemplo: `Churrasco | Levar chiclete e ficar perto de quem não fuma`. "Restaurar gatilhos do módulo" volta ao padrão.
- **Gatilhos padrão de um módulo (no código)**: edite `triggers` do módulo em `data.js`.
- **Marcos de recuperação**: `milestones` em `data.js`, no formato `[horas, título, texto]`. Cite a fonte em `sources`.

## Publicar

**GitHub Pages (grátis):** suba a pasta para um repositório e ative em Settings → Pages → Branch `main` / root. O link `https://SEU-USUARIO.github.io/chama/` já é o app: é só abrir no celular e instalar. O service worker busca sempre a versão nova na rede e só usa o cache quando o aparelho está offline.

**Lojas e widgets (Capacitor):** o projeto já vem configurado (`package.json`, `capacitor.config.json`, `android/`, `ios/`). Na versão empacotada, as notificações chegam com o app fechado (7 dias agendados por vez) e os widgets são atualizados a cada mudança.

```powershell
npm install
```

**Android** (precisa do [Android Studio](https://developer.android.com/studio), que já traz Java e o SDK):

```powershell
npm run android
```

No Android Studio, clique em ▶ para rodar no celular ou no emulador. Para a Play Store: Build → Generate Signed Bundle. Para usar o widget, segure o dedo na tela inicial → Widgets → Chama.

**iPhone** (precisa de um Mac com Xcode; a conta Apple Developer só é exigida para publicar):

```powershell
npm run ios
```

No Xcode, uma vez só:

1. Arraste `native/ios/ChamaWidgetPlugin.swift` e `native/ios/ChamaViewController.swift` para a pasta `App`.
2. Em `Main.storyboard`, selecione o Bridge View Controller e troque a classe para `ChamaViewController`.
3. File → New → Target → **Widget Extension**, com o nome `ChamaWidget` (desmarque "Include Configuration App Intent"). Troque o arquivo gerado pelo `native/ios/ChamaWidget.swift`.
4. Nos dois targets (App e ChamaWidget): Signing & Capabilities → + App Groups → `group.org.chama.app`.
5. ▶ para rodar. O widget aparece ao segurar a tela inicial → + → Chama.

## Contribuir

1. Faça um fork e crie um branch.
2. Mudou regra de ofensiva/economia? Rode `node test.js` e adicione um teste.
3. Conteúdo de saúde **sempre com fonte** e linguagem honesta ("é comum…", "estudos sugerem…"), sem prometer resultado.
4. Tom do mascote: amigo que torce, **nunca** bronca ou culpa.
5. Abra um Pull Request.

Ideias abertas: tradução, mais módulos, gráfico de vontade por horário, versão com notificações agendadas.

## Licença

MIT. Use, copie e melhore à vontade.


## Antes de lançar: contato e Pix

Preencha em `data.js`:

```js
const CONTACT = { email: 'seu-email@exemplo.com', pix: 'sua-chave-pix', version: '1.0.0' };
```

Sem servidor: avaliações e relatos abrem o app de e-mail da pessoa com a mensagem pronta, e ela decide se envia. Enquanto estiver vazio, as opções avisam que ainda não foram configuradas.

## Conta e progresso na nuvem (opcional)

Quem quiser pode entrar **com Google** ou **criar conta com e-mail e senha** (Ajustes → Sua conta). O progresso é salvo no Firebase (projeto `chama-app-6ac7a`, banco em São Paulo) e volta ao entrar em outro celular. Sem login, tudo continua só no aparelho.

- `cloud.js`: login e sincronização. O SDK do Firebase só é baixado por quem toca em "Entrar".
- `firestore.rules`: cada pessoa só lê e grava o próprio documento `users/{uid}`. Já estão aplicadas no console; se mudar, cole de novo em Firestore → Regras.
- A configuração em `data.js` (`FIREBASE`) é pública por natureza; quem protege os dados são as regras.
- **Feedback** (avaliar, problema, sugestão) fica salvo na coleção `feedback`. Qualquer pessoa envia; só contas listadas na coleção `admins` (editada apenas pelo console do Firebase) leem e apagam, pela "📥 Caixa de feedback" em Ajustes. Nenhum e-mail, id ou senha de administrador fica no código.
- **Painel do administrador**: além do feedback, mostra quantas pessoas têm conta, quantas estão ativas e as ofensivas, a partir de um resumo anônimo (`stats/{uid}`: dias desde o último uso, recorde, vício, nº de vícios, última atividade). Sem e-mail, nome, motivo ou anotações.
- **Cadastro**: nome completo, data de nascimento e nome de usuário único (`profiles/{uid}`, só o dono lê; `usernames/{nome}` garante que não se repete e permite entrar com o nome de usuário).
- Para usar o login em outro domínio, adicione-o em Authentication → Configurações → Domínios autorizados.
