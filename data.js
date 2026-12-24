// Conteúdo dos módulos. Cada marco: h = horas desde o último uso.
// Linguagem honesta: "em geral", "é comum", "estudos sugerem" — nunca promessa.
const H = { d: 24, w: 168, m: 720, y: 8760 };

const SOURCES = {
  who: ['OMS — Tobacco: health benefits of smoking cessation', 'https://www.who.int/news-room/questions-and-answers/item/tobacco-health-benefits-of-smoking-cessation'],
  nhs: ['NHS Better Health — Quit smoking: what happens when you quit', 'https://www.nhs.uk/better-health/quit-smoking/'],
  cdc: ['CDC — Benefits of Quitting', 'https://www.cdc.gov/tobacco/about/benefits-of-quitting.html'],
  sg2020: ['U.S. Surgeon General (2020) — Smoking Cessation: A Report of the Surgeon General', 'https://www.hhs.gov/surgeongeneral/reports-and-publications/tobacco/2020-cessation-sgr-full-report/index.html'],
  inca: ['INCA — Tratamento do tabagismo no SUS (Disque Saúde 136)', 'https://www.gov.br/inca/pt-br/assuntos/gestor-e-profissional-de-saude/controle-do-tabagismo/tratamento'],
  smokefree: ['Smokefree.gov — Manage cravings (a vontade costuma passar em minutos)', 'https://smokefree.gov/challenges-when-quitting/cravings-triggers/how-manage-cravings'],
  mehta: ['Mehta et al. (2018) BMJ Open — Short-term abstinence from alcohol and changes in cardiovascular risk factors, liver function tests and cancer-related growth factors', 'https://bmjopen.bmj.com/content/8/5/e020673'],
  devisser: ['de Visser & Piper (2020) BMJ Open — Short- and longer-term benefits of temporary alcohol abstinence (Dry January)', 'https://bmjopen.bmj.com/content/10/11/e041144'],
  nhsAlc: ['NHS — Alcohol support / Tips on cutting down', 'https://www.nhs.uk/live-well/alcohol-advice/tips-on-cutting-down-alcohol/'],
  caps: ['Ministério da Saúde — CAPS AD (Centros de Atenção Psicossocial Álcool e Drogas)', 'https://www.gov.br/saude/pt-br/composicao/saes/desme/raps/caps'],
  volkow: ['Volkow et al. (2001) J. Neuroscience — Loss of dopamine transporters in methamphetamine abusers recovers with protracted abstinence', 'https://www.jneurosci.org/content/21/23/9414'],
  icd: ['OMS — CID-11: transtorno do comportamento sexual compulsivo (6C72) e transtorno de jogo (6C50)', 'https://icd.who.int/'],
  fernandez: ['Fernandez, Kuss et al. (2021) Archives of Sexual Behavior — "Lessons learned from abstinence attempts" (pornografia)', 'https://doi.org/10.1007/s10508-021-02038-6'],
  gambleaware: ['GambleAware — Gambling harms and support', 'https://www.gambleaware.org/'],
  hunt: ['Hunt et al. (2018) J. Social and Clinical Psychology — No More FOMO: limiting social media decreases loneliness and depression', 'https://doi.org/10.1521/jscp.2018.37.10.751'],
  allcott: ['Allcott et al. (2020) American Economic Review — The Welfare Effects of Social Media', 'https://doi.org/10.1257/aer.20190658'],
  lambert: ['Lambert et al. (2022) Cyberpsychology, Behavior, and Social Networking — Taking a one-week break from social media improves well-being', 'https://doi.org/10.1089/cyber.2021.0324'],
  wise: ['Wise et al. (2016) Am. J. Clinical Nutrition — Reduced dietary intake of simple sugars alters perceived sweet taste intensity', 'https://doi.org/10.3945/ajcn.115.126268'],
  whoSugar: ['OMS (2015) — Guideline: sugars intake for adults and children', 'https://www.who.int/publications/i/item/9789241549028'],
  lally: ['Lally et al. (2010) European J. Social Psychology — How are habits formed (mediana de 66 dias)', 'https://doi.org/10.1002/ejsp.674'],
  duhigg: ['Charles Duhigg — O Poder do Hábito (deixa → rotina → recompensa; troca de rotina)', 'https://charlesduhigg.com/the-power-of-habit/'],
  clear: ['James Clear — Hábitos Atômicos (tornar o hábito invisível, difícil e insatisfatório)', 'https://jamesclear.com/atomic-habits'],
  brewer: ['Judson Brewer — The Craving Mind / Desconstruindo a Ansiedade (atenção curiosa à vontade)', 'https://drjud.com/'],
  marlatt: ['Marlatt & Gordon — Relapse Prevention; Bowen & Marlatt (2009) "surfar a vontade" (urge surfing)', 'https://doi.org/10.1037/a0017074'],
  cochrane: ['Whittaker et al. (2019) Cochrane — Mobile phone text messaging and app-based interventions for smoking cessation (mensagens automáticas: RR 1,54)', 'https://www.cochranelibrary.com/cdsr/doi/10.1002/14651858.CD006611.pub5/full'],
  txt2stop: ['Free et al. (2011) The Lancet — txt2stop: apoio por mensagens dobrou a abstinência verificada em 6 meses (10,7% vs 4,9%)', 'https://doi.org/10.1016/S0140-6736(11)60701-0'],
  quitsense: ['Naughton et al. (2023) — Quit Sense: apoio no momento da vontade (just-in-time), estudo de viabilidade', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10256891/'],
  lembke: ['Anna Lembke — Nação Dopamina (2021): prazer e dor em equilíbrio; ~4 semanas sem o estímulo para o cérebro se reequilibrar', 'https://www.annalembke.com/dopamine-nation'],
  mate: ['Gabor Maté — No Reino dos Fantasmas Famintos (2008): vício como tentativa de aliviar dor; acolhimento em vez de vergonha', 'https://drgabormate.com/book/in-the-realm-of-hungry-ghosts/'],
  szalavitz: ['Maia Szalavitz — Unbroken Brain (2016): vício como um aprendizado que pode ser reaprendido', 'https://maiasz.com/books/unbroken-brain/'],
  hari: ['Johann Hari — Na Fissura (Chasing the Scream, 2015): "o oposto do vício é a conexão"', 'https://chasingthescream.com/'],
  mi: ['Miller & Rollnick — Entrevista Motivacional (3ª ed., 2012): fortalecer os próprios motivos da pessoa para mudar', 'https://www.guilford.com/books/Motivational-Interviewing/Miller-Rollnick/9781609182274'],
  mbrp: ['Bowen et al. (2014) JAMA Psychiatry — Prevenção de recaída baseada em mindfulness reduziu uso de drogas e álcool pesado a longo prazo', 'https://doi.org/10.1001/jamapsychiatry.2013.4546'],
  gollwitzer: ['Gollwitzer & Sheeran (2006) — Intenções de implementação ("se X, então Y"): meta-análise de 94 estudos, efeito médio a grande', 'https://doi.org/10.1016/S0065-2601(06)38002-1'],
  cm: ['Prendergast et al. (2006) Addiction — Manejo de contingências (recompensar a abstinência) é eficaz no tratamento de drogas', 'https://doi.org/10.1111/j.1360-0443.2006.01581.x'],
  ipace: ['Brand et al. (2019) Neurosci. Biobehav. Rev. — Modelo I-PACE para comportamentos aditivos (pornografia, jogos, apostas): gatilhos, emoção e controle', 'https://doi.org/10.1016/j.neubiorev.2019.06.032'],
  cowlishaw: ['Cowlishaw et al. (2012) Cochrane — Terapias psicológicas (TCC) para jogo patológico e problemático', 'https://doi.org/10.1002/14651858.CD008937.pub2'],
  nida: ['NIDA — Principles of Drug Addiction Treatment: tratamento eficaz, recaída faz parte e não é fracasso', 'https://nida.nih.gov/publications/principles-drug-addiction-treatment-research-based-guide-third-edition'],
  cvv: ['CVV — Centro de Valorização da Vida, ligue 188 (24h, gratuito)', 'https://cvv.org.br/'],
};

// Fontes gerais sobre hábito, usadas em todos os módulos.
const GENERAL_SOURCES = ['duhigg', 'clear', 'brewer', 'marlatt', 'lally', 'gollwitzer', 'mi', 'mbrp', 'lembke', 'hari', 'mate', 'szalavitz', 'cochrane', 'txt2stop', 'quitsense', 'cvv'];

const MODULES = {
  cigarro: {
    q: { last: 'Quando você fumou pela última vez?', perDay: 'Quantos cigarros você fumava por dia?', price: 'Quanto custava o maço?', qty: 'Quanto você fumou?' },
    name: 'Cigarro', icon: '🚬', inf: 'fumar', past: 'fumou', yes: 'Fumei', no: 'Não fumei',
    unit: 'cigarros', unitsPerDay: 20, unitsPerPack: 20, packLabel: 'Preço do maço (R$)', perDayLabel: 'Cigarros por dia',
    sources: ['who', 'nhs', 'cdc', 'sg2020', 'inca', 'smokefree'],
    help: 'O SUS oferece tratamento gratuito para parar de fumar (Disque Saúde 136).',
    milestones: [
      [1 / 3, '20 minutos', 'A frequência cardíaca e a pressão arterial já começam a cair.'],
      [8, '8 horas', 'O monóxido de carbono no sangue cai pela metade e o oxigênio tende a voltar ao normal.'],
      [12, '12 horas', 'O nível de monóxido de carbono no sangue volta ao normal.'],
      [24, '24 horas', 'Primeiro dia completo! A nicotina está saindo do corpo — irritação e vontade são comuns e são sinal de ajuste, não de fracasso.'],
      [48, '48 horas', 'O monóxido de carbono foi eliminado. É comum o paladar e o olfato começarem a melhorar.'],
      [72, '72 horas', 'Respirar costuma ficar mais fácil, os brônquios relaxam e a disposição aumenta. A abstinência física costuma atingir o pico por volta daqui — depois tende a aliviar.'],
      [H.w, '1 semana', 'Muita gente relata mais disposição e respiração melhor. Paladar e olfato seguem melhorando.'],
      [2 * H.w, '2 semanas', 'Entre 2 e 12 semanas a circulação melhora e a função pulmonar aumenta — caminhar e subir escada tendem a ficar mais leves.'],
      [28 * H.d, '28 dias', 'Quem passa 28 dias sem fumar tem cerca de 5 vezes mais chance de parar de vez (NHS).'],
      [3 * H.m, '3 meses', 'Tosse e chiado tendem a diminuir conforme a função pulmonar melhora (até ~10% em alguns meses, segundo o NHS).'],
      [6 * H.m, '6 meses', 'Entre 1 e 9 meses, tosse e falta de ar diminuem; os cílios dos pulmões voltam a funcionar e limpam melhor as vias aéreas.'],
      [H.y, '1 ano', 'O risco de doença coronariana cai para cerca da metade do de quem continua fumando.'],
      [5 * H.y, '5 anos', 'Entre 5 e 15 anos o risco de AVC cai para próximo ao de quem nunca fumou.'],
      [10 * H.y, '10 anos', 'O risco de câncer de pulmão cai para cerca da metade do de quem continua fumando.'],
    ],
    triggers: [
      ['Estresse', 'Respire 4s puxando e 6s soltando, 5 vezes. Beba um copo de água gelada.'],
      ['Ansiedade', 'Abra o modo SOS e observe a vontade com curiosidade: onde ela aparece no corpo? Ela sobe, atinge o pico e passa.'],
      ['Café', 'Logo depois do café, escove os dentes ou masque chiclete. Troque o lugar onde você toma café.'],
      ['Álcool/cerveja', 'Nas primeiras semanas, evite ou reduza a bebida. Fique com algo nas mãos (copo de água, gelo).'],
      ['Depois de comer', 'Levante da mesa assim que terminar, escove os dentes ou dê uma volta de 5 minutos.'],
      ['Tédio', 'Exercício rápido (10 polichinelos), ligue para alguém ou faça uma tarefa de 5 minutos.'],
      ['Amigos fumando', 'Saia por 5 minutos e masque chiclete. Avise os amigos que você está parando — a maioria apoia.'],
      ['Trabalho', 'Troque a pausa do cigarro por uma pausa de água + alongamento ou uma volta no quarteirão.'],
      ['Trânsito/moto', 'Deixe chiclete ou bala sem açúcar no bolso/bag. Música ou podcast para ocupar a cabeça.'],
      ['Tristeza', 'Ligue para alguém de confiança. Se a tristeza for pesada, o CVV atende 24h no 188.'],
      ['Comemoração', 'Comemore com outra recompensa: uma comida especial, algo comprado com o dinheiro economizado.'],
      ['Outro', 'Anote o que aconteceu no registro — padrões aparecem com o tempo.'],
    ],
  },
  alcool: {
    q: { last: 'Quando você bebeu pela última vez?', perDay: 'Quantas doses você bebia por dia?', price: 'Quanto custava cada dose, em média?', qty: 'Quanto você bebeu?' },
    name: 'Álcool', icon: '🍺', inf: 'beber', past: 'bebeu', yes: 'Bebi', no: 'Não bebi',
    unit: 'doses', unitsPerDay: 4, unitsPerPack: 1, packLabel: 'Preço médio por dose (R$)', perDayLabel: 'Doses por dia',
    sources: ['mehta', 'devisser', 'nhsAlc', 'caps', 'nida'],
    help: 'Atenção: para quem bebe muito todo dia, parar de repente pode causar abstinência perigosa (tremores, suor, confusão, convulsão). Procure um médico ou um CAPS AD antes.',
    milestones: [
      [24, '24 horas', 'Primeiro dia! O sono pode ficar agitado no começo — é comum e tende a melhorar.'],
      [72, '72 horas', 'Sintomas de abstinência, quando existem, costumam ser mais fortes nos primeiros 3 dias. Tremores ou confusão = procure ajuda médica.'],
      [H.w, '1 semana', 'Muitas pessoas relatam sono mais reparador e mais hidratação.'],
      [2 * H.w, '2 semanas', 'Menos refluxo e azia são comuns, e você já deixou de consumir muitas calorias vazias.'],
      [H.m, '1 mês', 'Em um estudo com bebedores moderados a pesados, 1 mês sem álcool melhorou resistência à insulina, pressão arterial e peso (Mehta, 2018). Participantes do "Janeiro Seco" relatam mais energia, sono e economia.'],
      [3 * H.m, '3 meses', 'Humor e concentração costumam estar mais estáveis; o fígado teve tempo de se recuperar de parte da gordura acumulada.'],
      [H.y, '1 ano', 'Riscos a longo prazo (fígado, coração, vários tipos de câncer) diminuem quanto mais tempo você fica sem beber.'],
    ],
    triggers: [
      ['Fim do expediente', 'Crie um novo ritual: banho, chá, suco ou água com gás com limão no mesmo horário.'],
      ['Amigos/festa', 'Chegue com uma bebida sem álcool na mão e tenha uma frase pronta: "hoje estou de boa".'],
      ['Estresse', 'Respiração 4–6, caminhada curta ou ducha. Anote o que estressou.'],
      ['Solidão', 'Mande mensagem ou ligue para alguém. Grupos como AA também acolhem.'],
      ['Futebol/jogo', 'Assista com refrigerante zero ou água com gás; combine com alguém que não vai beber.'],
      ['Comemoração', 'Comemore com comida boa ou algo comprado com o dinheiro economizado.'],
      ['Outro', 'Registre o que aconteceu para enxergar padrões.'],
    ],
  },
  drogas: {
    q: { last: 'Quando você usou pela última vez?', perDay: 'Quantas vezes por dia você usava?', price: 'Quanto você gastava por uso, em média?', qty: 'Quantas vezes você usou?' },
    name: 'Outras drogas', icon: '💊', inf: 'usar', past: 'usou', yes: 'Usei', no: 'Não usei',
    unit: 'usos', unitsPerDay: 1, unitsPerPack: 1, packLabel: 'Gasto médio por uso (R$)', perDayLabel: 'Usos por dia',
    sources: ['caps', 'volkow', 'nida', 'cm'],
    help: 'Parar algumas substâncias (opioides, benzodiazepínicos, álcool) sem acompanhamento pode ser perigoso. O CAPS AD atende de graça pelo SUS.',
    milestones: [
      [24, '24 horas', 'Primeiro dia. A abstinência aguda costuma ser mais intensa nos primeiros dias — cuide-se e peça ajuda se precisar.'],
      [72, '72 horas', 'Para muitas substâncias o pico da abstinência física acontece nos primeiros dias e depois alivia.'],
      [H.w, '1 semana', 'Sono e apetite costumam começar a se regular.'],
      [H.m, '1 mês', 'É comum notar mais clareza mental e energia. A vontade ainda aparece, mas tende a ficar menos frequente.'],
      [3 * H.m, '3 meses', 'O cérebro continua se adaptando; estudos de imagem mostram recuperação parcial do sistema de dopamina com abstinência prolongada (Volkow, 2001).'],
      [H.y, '1 ano', 'Um ano de recuperação: relações, finanças e saúde costumam estar bem mais estáveis.'],
    ],
    triggers: [
      ['Pessoas/lugares ligados ao uso', 'Evite esses lugares e contatos no começo. Troque o caminho.'],
      ['Ansiedade', 'Modo SOS: respire, observe a vontade, espere ela passar.'],
      ['Dinheiro na mão', 'Deixe o cartão com alguém de confiança ou limite saques nos primeiros meses.'],
      ['Festa', 'Vá acompanhado de alguém que sabe do seu objetivo, ou não vá por enquanto.'],
      ['Tristeza', 'Fale com alguém. CVV 188, 24h.'],
      ['Outro', 'Registre o que aconteceu.'],
    ],
  },
  porn: {
    q: { last: 'Quando foi a última vez que você viu pornografia?', perDay: 'Quantas vezes por dia você via?', price: null, qty: 'Quantas vezes você viu?' },
    name: 'Pornografia', icon: '📵', inf: 'pornografia', past: 'viu pornografia', yes: 'Vi', no: 'Não vi',
    unit: 'sessões', unitsPerDay: 1, unitsPerPack: 1, packLabel: 'Gasto por dia (R$, opcional)', perDayLabel: 'Sessões por dia',
    sources: ['icd', 'fernandez', 'ipace'],
    help: 'A ciência sobre abstinência de pornografia ainda é limitada: os marcos abaixo vêm principalmente de relatos de participantes em estudos, não de medidas clínicas.',
    milestones: [
      [24, '24 horas', 'Primeiro dia. Perceber os gatilhos já é metade do caminho.'],
      [3 * H.d, '3 dias', 'É comum a vontade ficar forte nos primeiros dias, principalmente à noite ou no tédio.'],
      [H.w, '1 semana', 'Participantes de estudos relatam mais tempo livre e mais sensação de controle.'],
      [2 * H.w, '2 semanas', 'Alguns relatam mais foco e energia para outras atividades.'],
      [H.m, '1 mês', 'Relatos comuns: mais criatividade, foco e vontade de interagir com pessoas.'],
      [3 * H.m, '3 meses', 'Muitos descrevem relações e autoestima melhores. Com o tempo, novos hábitos ficam automáticos (mediana de 66 dias, Lally 2010).'],
    ],
    triggers: [
      ['Celular na cama', 'Deixe o celular carregando fora do quarto. Use despertador comum.'],
      ['Tédio', 'Saia do ambiente: banho, caminhada, ligar para alguém.'],
      ['Solidão', 'Mande mensagem para um amigo, entre em um grupo ou atividade presencial.'],
      ['Estresse', 'Exercício físico curto e intenso costuma aliviar a tensão.'],
      ['Madrugada/insônia', 'Rotina de sono: luz baixa, sem tela 30 min antes, leitura.'],
      ['Outro', 'Registre o que aconteceu.'],
    ],
  },
  apostas: {
    q: { last: 'Quando você apostou pela última vez?', perDay: 'Quantas apostas você fazia por dia?', price: 'Quanto você apostava por vez, em média?', qty: 'Quantas apostas você fez?' },
    name: 'Jogos/apostas', icon: '🎰', inf: 'apostar', past: 'apostou', yes: 'Apostei', no: 'Não apostei',
    unit: 'apostas', unitsPerDay: 3, unitsPerPack: 1, packLabel: 'Valor médio por aposta (R$)', perDayLabel: 'Apostas por dia',
    sources: ['icd', 'gambleaware', 'cowlishaw', 'ipace', 'caps'],
    help: 'Apostas podem virar dívida rápido. Bloqueie apps/sites de bet, peça ajuda ao banco para limitar e procure Jogadores Anônimos ou um CAPS.',
    milestones: [
      [24, '24 horas', 'Primeiro dia sem apostar. Cada real que fica com você conta.'],
      [3 * H.d, '3 dias', 'A vontade de "recuperar o que perdeu" é comum — é exatamente ela que mantém o ciclo.'],
      [H.w, '1 semana', 'Muitas pessoas relatam menos ansiedade ao olhar o celular e o extrato.'],
      [H.m, '1 mês', 'Um mês de dinheiro preservado. Dá para começar a organizar dívidas com calma.'],
      [3 * H.m, '3 meses', 'As vontades costumam ficar mais raras e as finanças mais previsíveis.'],
      [H.y, '1 ano', 'Um ano: confiança de família e amigos tende a voltar com o tempo.'],
    ],
    triggers: [
      ['Jogo de futebol', 'Assista sem o app aberto, ou com alguém que sabe do seu objetivo.'],
      ['Propaganda de bet', 'Bloqueie anúncios, deixe de seguir perfis que divulgam.'],
      ['Dinheiro na conta', 'Programe transferência automática para poupança logo que o salário cai.'],
      ['Tentar recuperar perda', 'Lembre: a perda já aconteceu. Apostar de novo aumenta a chance de perder mais.'],
      ['Tédio', 'Troque por um jogo sem dinheiro, exercício ou ligar para alguém.'],
      ['Outro', 'Registre o que aconteceu.'],
    ],
  },
  redes: {
    q: { last: 'Quando você exagerou nas redes pela última vez?', perDay: 'Quantas horas por dia você passava nas redes?', price: null, qty: 'Quantas horas a mais você ficou nas redes?' },
    name: 'Redes sociais', icon: '📱', inf: 'exagerar nas redes', past: 'passou do limite nas redes', yes: 'Passei do limite', no: 'Fiquei no limite',
    unit: 'horas', unitsPerDay: 3, unitsPerPack: 1, packLabel: 'Valor da sua hora (R$, opcional)', perDayLabel: 'Horas por dia nas redes',
    sources: ['hunt', 'allcott', 'lambert', 'ipace'],
    help: 'Você não precisa sumir das redes: estudos mostram benefício só de limitar o uso.',
    milestones: [
      [24, '24 horas', 'Primeiro dia. É comum sentir o "impulso de checar" várias vezes — repare nele sem obedecer.'],
      [H.w, '1 semana', 'Em um estudo, uma semana de pausa melhorou bem-estar e reduziu ansiedade e sintomas depressivos (Lambert, 2022).'],
      [3 * H.w, '3 semanas', 'Limitar redes a ~30 min/dia por 3 semanas reduziu solidão e depressão em universitários (Hunt, 2018).'],
      [4 * H.w, '4 semanas', 'Desativar o Facebook por 4 semanas aumentou um pouco o bem-estar e o tempo com amigos e família (Allcott, 2020).'],
      [3 * H.m, '3 meses', 'Novos hábitos de tempo livre tendem a ficar automáticos (Lally, 2010).'],
    ],
    triggers: [
      ['Acordar', 'Celular fora do quarto. Primeira hora do dia sem redes.'],
      ['Tédio/fila', 'Tenha um livro, podcast ou anotações à mão.'],
      ['Notificação', 'Desligue notificações das redes. Tire os apps da tela inicial.'],
      ['Antes de dormir', 'Modo foco/limite de app às 22h.'],
      ['Ansiedade', 'Respire e pergunte: "o que eu estou buscando agora?"'],
      ['Outro', 'Registre o que aconteceu.'],
    ],
  },
  acucar: {
    q: { last: 'Quando você comeu doce pela última vez?', perDay: 'Quantos doces você comia por dia?', price: 'Quanto custava cada doce, em média?', qty: 'Quantos doces você comeu?' },
    name: 'Açúcar', icon: '🍬', inf: 'açúcar', past: 'comeu doce', yes: 'Comi', no: 'Não comi',
    unit: 'doces', unitsPerDay: 2, unitsPerPack: 1, packLabel: 'Preço médio por doce (R$)', perDayLabel: 'Doces por dia',
    sources: ['wise', 'whoSugar'],
    help: 'A OMS recomenda que açúcares livres fiquem abaixo de 10% das calorias do dia (idealmente 5%).',
    milestones: [
      [24, '24 horas', 'Primeiro dia. A vontade de doce costuma aparecer em horários fixos — repare quando.'],
      [3 * H.d, '3 dias', 'Os primeiros dias costumam ser os mais difíceis; mantenha frutas por perto.'],
      [H.w, '1 semana', 'Muitas pessoas relatam menos picos e quedas de energia ao longo do dia.'],
      [H.m, '1 mês', 'O paladar começa a se adaptar; frutas parecem mais doces.'],
      [3 * H.m, '3 meses', 'Em um estudo, após 3 meses com menos açúcar, as pessoas passaram a perceber os doces como mais doces (Wise, 2016).'],
    ],
    triggers: [
      ['Depois do almoço', 'Troque a sobremesa por fruta ou café sem açúcar; escove os dentes.'],
      ['Estresse', 'Respiração + água gelada. Uma caminhada curta.'],
      ['Tédio', 'Ocupe as mãos: tarefa rápida, mensagem para alguém.'],
      ['Cansaço/fome', 'Coma refeições com proteína e fibra; não pule refeição.'],
      ['Doce à vista', 'Não deixe doces visíveis em casa ou na mesa de trabalho.'],
      ['Outro', 'Registre o que aconteceu.'],
    ],
  },
  custom: {
    q: { last: 'Quando foi a última vez?', perDay: 'Quantas vezes por dia acontecia?', price: 'Quanto você gastava por vez? (pode deixar 0)', qty: 'Quantas vezes aconteceu?' },
    name: 'Personalizado', icon: '✨', inf: 'o hábito', past: 'caiu no hábito', yes: 'Caí', no: 'Me mantive',
    unit: 'vezes', unitsPerDay: 1, unitsPerPack: 1, packLabel: 'Gasto por vez (R$, opcional)', perDayLabel: 'Vezes por dia',
    sources: [],
    help: 'Módulo genérico baseado na ciência dos hábitos. Edite gatilhos e planos em Ajustes.',
    milestones: [
      [24, '24 horas', 'Primeiro dia! Perceber a deixa (gatilho) é o primeiro passo do ciclo do hábito.'],
      [3 * H.d, '3 dias', 'Os primeiros dias costumam ser os mais difíceis.'],
      [H.w, '1 semana', 'Uma semana de rotina nova. Continue trocando a rotina antiga pela nova.'],
      [3 * H.w, '3 semanas', 'Algumas pessoas já sentem a nova rotina mais natural (no estudo de Lally, o mínimo foi 18 dias).'],
      [66 * H.d, '66 dias', 'Mediana para um hábito novo virar automático (Lally, 2010). Pode variar de 18 a 254 dias — cada pessoa tem seu tempo.'],
      [H.y, '1 ano', 'Um ano. Isso já faz parte de quem você é.'],
    ],
    triggers: [
      ['Estresse', 'Respiração 4–6 e água gelada.'],
      ['Tédio', 'Exercício rápido ou ligar para alguém.'],
      ['Ansiedade', 'Modo SOS: observe a vontade até ela passar.'],
      ['Outro', 'Registre o que aconteceu.'],
    ],
  },
};

// Faixas do foguinho: [dias mínimos, rótulo, cor externa, cor interna, escala]
// Como um fogo de verdade esquentando: amarelo fraquinho → laranja → vermelho → azul → roxo, e uma cor nova a cada ano.
// Entre uma fase e a próxima a cor muda aos poucos, dia a dia (L.flameLook).
// [dia mínimo, nome, [miolo, corpo, borda, pontas], tamanho, cor da base (opcional), quanto da chama a base ocupa]
const FLAME_STAGES = [
  [0, 'Apagada', ['#e0e0e0', '#a8a8ac', '#7a7d86', '#4a4c52'], 0.25],
  [1, 'Faisquinha', ['#fffbe0', '#ffd23a', '#ffa000', '#c76a00'], 0.4],
  [3, 'Amarelo vivo', ['#fff3c0', '#ffc21a', '#ff8a00', '#b85400'], 0.5],
  [7, 'Brilhando', ['#fff0b0', '#ffa31a', '#ff6200', '#a83600'], 0.62],
  [14, 'Faiscando', ['#ffe9a0', '#ff8414', '#e83d0a', '#8f2005'], 0.74],
  [21, 'Fogo vermelho', ['#ffd38a', '#ff5a14', '#c41f08', '#6e1004'], 0.84],
  [30, 'Fogo azulado', ['#fff2d0', '#ff6a1a', '#c4200a', '#6e1004'], 0.9, '#2f8cff', 0.16],
  [60, 'Fogo azul', ['#e8f6ff', '#56acff', '#1e55ff', '#0c2a9a'], 0.94, '#1f6bff', 0.3],
  [120, 'Azul elétrico', ['#eefaff', '#4fd0ff', '#0f7bff', '#06308f'], 0.97, '#1f6bff', 0.3],
  [200, 'Fogo roxo', ['#f6e8ff', '#b77bff', '#7a3cff', '#3a1290'], 1.0, '#4f5bff', 0.3],
  [365, 'Fogo cósmico', ['#ffe8fb', '#ff6ee6', '#c11ee0', '#5a0a7a'], 1.04, '#7a4bff', 0.28],
  [730, 'Fogo estelar', ['#ffffff', '#eae2ff', '#a99bff', '#5a4fd0'], 1.07, '#8fa8ff', 0.25],
  [1095, 'Fogo dourado', ['#fffbe8', '#ffe27a', '#f5b800', '#8a5a00'], 1.1, '#ffffff', 0.18],
  [1825, 'Fogo lendário', ['#ffffff', '#7dfff0', '#00c2b8', '#005a66'], 1.13, '#c8fff8', 0.22],
];

const GOALS = [1, 3, 7, 14, 30, 60, 90, 180, 365];

const MASCOT_LINES = {
  happy: ['Bora! Hoje é mais um dia nosso.', 'Tô aqui torcendo por você!', 'Cada minuto conta. E você tá contando vários!', 'Que orgulho de andar contigo.'],
  proud: ['Olha esse fogo! Você que acendeu.', 'Mais um dia! Tô explodindo de orgulho!', 'Você é mais forte que a vontade.', 'Isso aí! Vitória registrada.'],
  worried: ['Tá tudo bem. Recaída não apaga o que você já construiu.', 'Obrigado por ser honesto comigo. Isso é coragem.', 'Respira. A gente recomeça agora, juntos.', 'Um tropeço não é o caminho todo.'],
  sos: ['Respira comigo. A vontade sobe, mas sempre desce.', 'Só 5 minutinhos. Eu fico aqui com você.', 'Lembra do seu motivo? Eu lembro.', 'Você não precisa obedecer a vontade.'],
  super: ['FOGO BRANCO! Você está muito forte agora!', '90+ dias. Você virou outra pessoa — e que pessoa!', 'Nada apaga essa chama.'],
};

// Acessórios do mascote: [id, nome, dias de ofensiva (recorde) para desbloquear]
// [id, nome, dias de recorde para liberar]: um mimo novo a cada marco, até 5 anos.
const ACCESSORIES = [
  ['none', 'Nenhum', 0], ['laco', 'Lacinho', 0], ['flor', 'Florzinha', 1], ['cachecol', 'Cachecol', 3],
  ['fone', 'Fone de ouvido', 5], ['oculos', 'Óculos escuros', 7], ['gravata', 'Gravatinha', 10], ['bone', 'Boné', 14],
  ['faixa', 'Faixa de atleta', 21], ['chapeu', 'Cartola', 30], ['coracao', 'Óculos de coração', 45], ['capa', 'Capa de herói', 60],
  ['coroa', 'Coroa', 90], ['mago', 'Chapéu de mago', 120], ['asas', 'Asinhas', 200], ['astronauta', 'Capacete de astronauta', 365],
  ['estrelas', 'Tiara de estrelas', 730], ['aureola', 'Auréola dourada', 1095], ['louros', 'Coroa de louros', 1825],
];


// Nomes do mascote, escolhidos por critério: curtos, fofos, fáceis de falar,
// ligados a força/luz/recomeço e SEM ligação com o ato de fumar ou usar.
const MASCOT_NAMES = [
  ['Faísca', 'Pequena, rápida e cheia de energia: o começo de todo fogo.'],
  ['Fôlego', 'Dá nome ao que você está recuperando a cada dia.'],
  ['Fênix', 'Renasce depois de cair: combina com recomeçar após uma recaída.'],
  ['Lumi', 'Vem de "luz". Curtinho, fofo e serve para qualquer módulo.'],
  ['Foguinho', 'O mais direto: é a sua ofensiva em forma de amigo.'],
  ['Tochinha', 'Uma luz que você carrega para iluminar o caminho.'],
];
// Evitados de propósito (ver README): Fuminho, Fumaça, Brasinha, Bituca, Pito, Brisa, Isqueiro, Pavio.

// Notificações de incentivo. Frequência inspirada no txt2stop (muitas mensagens nas
// primeiras 5 semanas, depois poucas por semana). A Cochrane não achou diferença clara entre
// alta e baixa intensidade, então a pessoa escolhe. Horários: [hora, minuto]; sempre entre 8h e 21h.
const NOTIF_PLANS = {
  leve: { name: 'Leve', desc: '1 por dia nas primeiras 5 semanas, depois 3 por semana.', early: [[9, 0]], later: 'week3' },
  equilibrado: { name: 'Equilibrado', desc: '3 por dia nas primeiras 5 semanas, 1 por dia até 6 meses, depois 3 por semana.', early: [[9, 0], [14, 0], [19, 30]], later: 'daily' },
  intenso: { name: 'Intenso', desc: 'Até 5 por dia nas primeiras 5 semanas, como no estudo txt2stop. Depois 3 por semana.', early: [[8, 30], [11, 30], [14, 30], [17, 30], [20, 30]], later: 'week3' },
};

// Mensagens por tipo. Marcadores: {nome} {dias} {inf} {motivo} {economia} {evitados} {unidade}
// {proximo} {pct} {gatilho} {plano} {estagio} {total}. Tom: amigo que torce, nunca culpa.
const NOTIF_MSGS = {
  ofensiva: [
    '{dias} dias sem {inf}! Seu fogo está em "{estagio}". Bora manter aceso hoje?',
    'Mais um dia contando: {dias} dias sem {inf}. Eu tô orgulhoso de você.',
    'Cada hora sem {inf} é uma vitória. Você já tem {dias} dias. Segue comigo!',
  ],
  vontade: [
    'Se a vontade bater, lembra: ela costuma passar em poucos minutos. Toca aqui e respira comigo no SOS.',
    'Seu gatilho mais comum é "{gatilho}". Plano: {plano}',
    'Vontade não é ordem. Água gelada, sair do lugar e 5 respirações lentas já ajudam muito.',
    'Hoje, se aparecer "{gatilho}", tenta isso: {plano}',
  ],
  beneficio: [
    'Seu corpo está trabalhando a seu favor: próximo marco é {proximo} ({pct}% do caminho).',
    'Falta pouco para {proximo}. Cada dia sem {inf} conta pro seu corpo.',
  ],
  motivacao: [
    'Lembra por que você começou? "{motivo}". Hoje é mais um passo nessa direção.',
    'Seu motivo continua aqui: "{motivo}". Eu acredito em você.',
  ],
  economia: [
    'Você já economizou {economia} e deixou de lado {evitados} {unidade}. Que tal se dar um presente?',
    '{economia} que ficaram no seu bolso. Isso é resultado seu!',
  ],
  plano: [
    'Plano "se, então": SE aparecer "{gatilho}", ENTÃO {plano} Decidir antes ajuda a agir certo na hora.',
    'Combina comigo: se bater vontade hoje, primeiro 5 minutos de SOS. Só depois você decide.',
  ],
  conexao: [
    'Dizem que o oposto do vício é conexão. Que tal mandar uma mensagem pra alguém que você gosta hoje?',
    'Você não precisa fazer isso sozinho. Contar para alguém de confiança aumenta muito a força.',
  ],
  atencao: [
    'Quando a vontade vier, observe com curiosidade: onde ela aparece no corpo? Ela sobe e desce, como uma onda.',
    'Pausa de 1 minuto: respira fundo 3 vezes e repara no que você está sentindo agora. Só isso.',
  ],
  equilibrio: [
    'Nas primeiras semanas o cérebro está reequilibrando a dopamina. Se o dia parecer sem graça, é normal e costuma melhorar.',
    'Tédio e irritação no começo são sinais de ajuste, não de fracasso. Cada dia sem {inf} ajuda o cérebro a se recalibrar.',
  ],
  recompensa: [
    '{dias} dias merecem um prêmio! Escolha algo que você goste e que não envolva {inf}.',
    'Recompensar o progresso funciona. O que você vai fazer com os {economia} economizados?',
  ],
  pergunta: [
    'De 0 a 10, quão importante é parar pra você hoje? E por que não é um número menor? Essa resposta é sua força.',
    'O que vai ficar melhor na sua vida daqui a 1 ano sem {inf}? Guarda essa imagem com você hoje.',
  ],
  recaida: [
    'Uma recaída não apaga seus {total} dias limpos. A ofensiva recomeça agora, e eu tô junto.',
    'Ontem foi difícil, tudo bem. O que você aprendeu com o gatilho? Hoje é dia de recomeçar.',
    'Um deslize não vira recaída se você voltar agora. O pensamento "já estraguei, então tanto faz" é uma armadilha conhecida: não caia nela.',
  ],
};

const MASCOT_COLORS = ['#ff8a3d', '#ff5d8f', '#8a6bff', '#2ec4b6', '#ffc93c', '#5ab0ff'];

// Contato do projeto. Preencha antes de publicar: avaliações e relatos de problema abrem o app de e-mail
// da pessoa já endereçado para cá; a chave Pix aparece em "Contribuir". Vazio = a opção avisa que ainda não está pronta.
const CONTACT = { email: 'lucaswashingtonpaulino@gmail.com', pix: 'lucaswashingtonpaulino@gmail.com', version: '1.0.0' };

// Login com Google: configuração do app web no Firebase (estes valores são públicos por natureza;
// quem protege os dados são as regras em firestore.rules). Vazio = botão de login avisa que não está configurado.
const FIREBASE = { apiKey: 'AIzaSyCwGzt4YeQSmAt1pmy4kGtXyQ5bBID2-Cg', authDomain: 'chama-app-6ac7a.firebaseapp.com', projectId: 'chama-app-6ac7a', appId: '1:288615813794:web:b7222f9f18126318863dfb' };

const _D = { FIREBASE, CONTACT, H, SOURCES, GENERAL_SOURCES, MODULES, FLAME_STAGES, GOALS, MASCOT_LINES, ACCESSORIES, MASCOT_COLORS, MASCOT_NAMES, NOTIF_PLANS, NOTIF_MSGS };
if (typeof module !== "undefined") module.exports = _D; else Object.assign(window, _D);
