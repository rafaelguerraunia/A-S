/*
 * EspectroApp — Base de dados de conteúdo (Química Analítica / Espectroanalítica)
 *
 * Conteúdo fundamentado nas aulas da disciplina "Espectroanalítica Molecular e
 * Atômica" (NHBQ004-22) e "Análise Química Instrumental" (NHT4001):
 *   - Aula 3: Introdução aos Métodos Ópticos
 *   - Aula 4: Espectrometria de Absorção Molecular UV-Vis
 *   - Aula 2: Calibração dos métodos instrumentais
 *   - Aula 2.1: Preparo de amostras
 *   - Lista de Exercícios nº 1
 *
 * Fórmulas são armazenadas como HTML (classes .frac/.num/.den + <sub>/<sup>),
 * garantindo renderização matemática correta e 100% offline no WebView.
 */

/* Helper para escrever frações em HTML de forma compacta. */
function frac(n, d) {
  return '<span class="frac"><span class="num">' + n + '</span><span class="den">' + d + '</span></span>';
}

const DATA = {
  modules: [
    /* ======================= MÓDULO 1 ======================= */
    {
      id: 'm1',
      n: 1,
      title: 'Métodos Ópticos',
      subtitle: 'Interação da luz com a matéria',
      icon: '🌈',
      accent: '#3B82F6',
      summary: 'A luz é uma onda eletromagnética. Ao interagir com a matéria, ela revela a estrutura de átomos e moléculas — é a base de toda a espectroscopia.',
      lessons: [
        {
          title: 'O que é espectroscopia?',
          blocks: [
            { type: 'p', text: 'A palavra <b>espectroscopia</b> vem do latim <i>spectrum</i> (imagem) e do grego <i>skopos</i> (observar). Em 1665, Isaac Newton mostrou que a luz branca do Sol, ao passar por um prisma, se decompõe em várias cores, formando um espectro semelhante a um arco-íris.' },
            { type: 'p', text: 'A espectroscopia estuda a <b>interação da radiação eletromagnética com a matéria</b>. Cada substância absorve, emite ou espalha luz de maneira característica, funcionando como uma "impressão digital" que permite identificá-la e quantificá-la.' },
            { type: 'highlight', title: 'Ideia central', text: 'Medir como a luz interage com a amostra nos diz "o quê" (análise qualitativa) e "quanto" (análise quantitativa) existe nela.' }
          ]
        },
        {
          title: 'Ondas eletromagnéticas',
          blocks: [
            { type: 'p', text: 'Maxwell (1865) demonstrou matematicamente que a variação de um campo elétrico gera um campo magnético e vice-versa. Hertz comprovou experimentalmente essas ondas. A luz é, portanto, uma <b>onda eletromagnética</b> que se propaga no vácuo à velocidade da luz.' },
            { type: 'formula', html: 'c = 2,9979 × 10<sup>8</sup> m·s<sup>−1</sup>', caption: 'Velocidade da luz no vácuo' },
            { type: 'p', text: 'As diferentes cores e tipos de radiação surgem das diferentes <b>frequências</b> (ν) ou <b>comprimentos de onda</b> (λ) da onda. Frequência e comprimento de onda relacionam-se pela velocidade da luz:' },
            { type: 'formula', html: 'c = λ · ν  &nbsp;&nbsp;⟶&nbsp;&nbsp; ν = ' + frac('c', 'λ'), caption: 'λ em metros, ν em hertz (s⁻¹)' }
          ]
        },
        {
          title: 'O espectro eletromagnético',
          blocks: [
            { type: 'p', text: 'O espectro se estende dos raios gama (altíssima energia) às ondas de rádio (baixa energia). Conforme o comprimento de onda <b>aumenta</b>, a energia <b>diminui</b>. Cada região provoca um tipo de efeito na matéria.' },
            { type: 'table', headers: ['Região', 'Efeito na matéria'], rows: [
              ['Raios γ', 'Efeitos nucleares'],
              ['Raios X', 'Elétrons de camadas internas'],
              ['UV / Visível', 'Elétrons de valência'],
              ['Infravermelho', 'Vibrações moleculares'],
              ['Micro-ondas', 'Rotações moleculares'],
              ['Ondas de rádio', 'Spins nucleares (RMN)']
            ]},
            { type: 'p', text: 'A região <b>UV-Vis</b> (≈ 190–780 nm) é o foco dos Módulos 2 e 3, pois envolve transições dos elétrons de valência — as mais úteis para análise quantitativa de moléculas coloridas.' }
          ]
        },
        {
          title: 'Energia do fóton',
          blocks: [
            { type: 'p', text: 'A luz também se comporta como partícula: pacotes de energia chamados <b>fótons</b>. A energia de um fóton é diretamente proporcional à frequência e inversamente proporcional ao comprimento de onda.' },
            { type: 'formula', html: 'E = h · ν = ' + frac('h · c', 'λ'), caption: 'h = 6,626 × 10⁻³⁴ J·s (constante de Planck)' },
            { type: 'p', text: 'Portanto, radiação de <b>menor comprimento de onda</b> (ex.: UV, raios X) carrega <b>mais energia</b> por fóton do que radiação de maior λ (ex.: micro-ondas, rádio). Você pode praticar esse cálculo na aba Ferramentas → "Energia do fóton".' },
            { type: 'highlight', title: 'Exemplo', text: 'O sódio emite luz amarela em 589 nm. Quanto menor o λ, maior a energia: a luz violeta (≈400 nm) tem fótons mais energéticos que a vermelha (≈700 nm).' }
          ]
        },
        {
          title: 'Absorção × Emissão',
          blocks: [
            { type: 'p', text: 'Na <b>absorção</b>, a matéria captura um fóton e um elétron é promovido do estado fundamental a um estado excitado. Na <b>emissão</b>, o elétron excitado retorna ao estado fundamental liberando energia na forma de luz.' },
            { type: 'p', text: 'Átomos isolados em fase gasosa (ex.: sódio) produzem <b>espectros de linhas</b> — bem separados e discretos. Moléculas produzem <b>espectros de bandas</b>: muitos níveis vibracionais e rotacionais se sobrepõem aos níveis eletrônicos, formando bandas largas.' },
            { type: 'highlight', title: 'Guarde bem', text: 'Espectro de linhas → átomos isolados. Espectro de bandas → moléculas (níveis vibracionais/rotacionais somados aos eletrônicos).' }
          ]
        },
        {
          title: 'Componentes de um instrumento óptico',
          blocks: [
            { type: 'p', text: 'Praticamente todos os espectrômetros compartilham cinco blocos funcionais. Entender cada um ajuda a interpretar erros e limitações do método.' },
            { type: 'table', headers: ['Componente', 'Função'], rows: [
              ['Fonte de radiação', 'Emite energia estável (lâmpada, laser)'],
              ['Seletor de λ', 'Isola uma faixa estreita (filtro, monocromador)'],
              ['Recipiente da amostra', 'Cubeta transparente na região de interesse'],
              ['Detector', 'Converte luz em sinal elétrico'],
              ['Processador/leitura', 'Amplifica e exibe o resultado']
            ]},
            { type: 'p', text: 'O <b>monocromador</b> (de prisma ou de rede de difração) separa o comprimento de onda de análise dos demais. Detectores comuns incluem <b>fototubos</b>, <b>fotomultiplicadoras</b> (altíssima sensibilidade) e <b>arranjos de fotodiodos</b> (DAD/PDA), que medem vários λ simultaneamente (190–1100 nm).' }
          ]
        }
      ],
      flashcards: [
        { front: 'O que a espectroscopia estuda?', back: 'A interação da radiação eletromagnética com a matéria (absorção, emissão, espalhamento).' },
        { front: 'Relação entre λ e energia do fóton', back: 'São inversamente proporcionais: E = hc/λ. Menor λ → maior energia.' },
        { front: 'Espectro de linhas vs. de bandas', back: 'Linhas = átomos isolados (fase gasosa). Bandas = moléculas (níveis vibracionais/rotacionais sobre os eletrônicos).' },
        { front: 'Absorção', back: 'Fóton é capturado; elétron vai do estado fundamental ao excitado.' },
        { front: 'Emissão', back: 'Elétron excitado retorna ao fundamental liberando um fóton.' },
        { front: 'Função do monocromador', back: 'Isolar/selecionar o comprimento de onda de análise, separando-o dos demais emitidos pela fonte.' },
        { front: 'Detector mais sensível do UV-Vis', back: 'Tubo fotomultiplicador (10⁵–10⁷ elétrons por fóton incidente).' },
        { front: 'c = ?', back: 'c = λ·ν = 2,9979 × 10⁸ m/s (velocidade da luz no vácuo).' }
      ],
      quiz: [
        { q: 'Coloque em ordem crescente de energia por fóton: micro-ondas, luz visível, raios X, ondas de rádio FM.', options: ['Rádio FM < micro-ondas < visível < raios X', 'Raios X < visível < micro-ondas < rádio FM', 'Visível < raios X < rádio FM < micro-ondas', 'Micro-ondas < rádio FM < visível < raios X'], answer: 0, explain: 'Energia cresce com a frequência (E=hν). Rádio FM (~10⁸ Hz) < micro-ondas < visível < raios X.' },
        { q: 'A energia de um fóton é dada por:', options: ['E = hc·λ', 'E = hc/λ', 'E = λ/hc', 'E = h/(cλ)'], answer: 1, explain: 'E = hν = hc/λ. Quanto menor λ, maior a energia.' },
        { q: 'Um espectro de LINHAS bem separadas é característico de:', options: ['Moléculas orgânicas grandes', 'Átomos isolados em fase gasosa', 'Sólidos amorfos', 'Soluções concentradas'], answer: 1, explain: 'Partículas atômicas individuais em fase gasosa produzem linhas discretas; moléculas produzem bandas.' },
        { q: 'Qual componente isola uma região estreita do espectro?', options: ['O detector', 'A fonte de radiação', 'O monocromador', 'O processador de sinal'], answer: 2, explain: 'O monocromador (prisma ou rede) seleciona o λ de análise.' },
        { q: 'Na região do UV-Vis, a absorção envolve principalmente:', options: ['Spins nucleares', 'Vibrações moleculares', 'Elétrons de valência', 'Efeitos nucleares'], answer: 2, explain: 'UV-Vis excita elétrons de valência; IR excita vibrações; micro-ondas, rotações.' },
        { q: 'Se o comprimento de onda aumenta, a energia do fóton:', options: ['Aumenta', 'Diminui', 'Permanece constante', 'Depende só da intensidade'], answer: 1, explain: 'E e λ são inversamente proporcionais (E=hc/λ).' }
      ]
    },

    /* ======================= MÓDULO 2 ======================= */
    {
      id: 'm2',
      n: 2,
      title: 'Espectrofotometria UV-Vis',
      subtitle: 'Lei de Beer-Lambert e absorção molecular',
      icon: '🧪',
      accent: '#8B5CF6',
      summary: 'A técnica quantitativa mais usada da química analítica: mede quanta luz uma solução absorve para determinar sua concentração pela Lei de Beer.',
      lessons: [
        {
          title: 'Princípio da técnica',
          blocks: [
            { type: 'p', text: 'A espectrofotometria UV-Vis mede a <b>transmitância</b> (T) ou a <b>absorbância</b> (A) de uma solução num dado comprimento de onda. A radiação incidente de potência P₀ atravessa a amostra e sai com potência P (atenuada).' },
            { type: 'p', text: 'A absorção depende <b>do número e do arranjo dos elétrons</b> nas moléculas ou íons. Ao absorver o fóton certo, ocorrem transições eletrônicas — geralmente acompanhadas de transições vibracionais e rotacionais, o que gera bandas largas.' },
            { type: 'highlight', title: 'Aplicações', text: 'Bioquímica, análise de fármacos e alimentos, controle de qualidade e detector em HPLC. Sensibilidade típica: 10⁻⁴ a 10⁻⁷ mol/L.' }
          ]
        },
        {
          title: 'Transmitância e Absorbância',
          blocks: [
            { type: 'p', text: 'A <b>transmitância</b> é a fração de luz que passa pela amostra. A <b>absorbância</b> é o logaritmo do inverso da transmitância — e é ela que se relaciona linearmente com a concentração.' },
            { type: 'formula', html: 'T = ' + frac('P', 'P₀') + ' &nbsp;&nbsp;(ou %T = ' + frac('P', 'P₀') + ' × 100)', caption: 'Transmitância' },
            { type: 'formula', html: 'A = −log T = log ' + frac('P₀', 'P'), caption: 'Absorbância' },
            { type: 'highlight', title: 'Cuidado', text: 'T varia de forma logarítmica; A é linear com a concentração. Por isso, cálculos quantitativos usam SEMPRE a absorbância.' }
          ]
        },
        {
          title: 'A Lei de Beer-Lambert',
          blocks: [
            { type: 'p', text: 'A absorbância é diretamente proporcional à concentração do analito e ao caminho óptico percorrido pela luz. Essa é a base de toda a análise quantitativa por UV-Vis.' },
            { type: 'formula', html: 'A = ε · b · c', caption: 'ε = absortividade molar (L·mol⁻¹·cm⁻¹); b = caminho óptico (cm); c = concentração (mol·L⁻¹)' },
            { type: 'p', text: 'Quando a concentração está em g/L, usa-se a <b>absortividade</b> (a) no lugar de ε: A = a·b·c. A absortividade molar (ε) é a mais usada e indica o quanto uma espécie absorve por mol.' },
            { type: 'highlight', title: 'Pratique', text: 'Use a aba Ferramentas → "Calculadora da Lei de Beer" para resolver A, %T, ε, b ou c a partir dos demais valores.' }
          ]
        },
        {
          title: 'Absortividade × Absorbância',
          blocks: [
            { type: 'p', text: 'A <b>absortividade molar (ε)</b> é uma propriedade <b>intensiva</b> da substância: para um dado par soluto-solvente e um dado λ, ela é constante e independe da concentração, do caminho óptico ou da intensidade da radiação.' },
            { type: 'p', text: 'Já a <b>absorbância (A)</b> é uma propriedade <b>extensiva</b> da amostra: varia com a concentração e com o caminho óptico. Valores grandes de ε (>10⁴ L·mol⁻¹·cm⁻¹) indicam forte absorção — típico de transições permitidas e de transferência de carga.' },
            { type: 'table', headers: ['Grandeza', 'Fórmula / definição'], rows: [
              ['Absorbância A', 'log(P₀/P)'],
              ['Transmitância T', 'P/P₀'],
              ['Absortividade a', 'A/(b·c)'],
              ['Absortiv. molar ε', 'A/(b·c), c em mol/L']
            ]}
          ]
        },
        {
          title: 'Grupos cromóforos e transições',
          blocks: [
            { type: 'p', text: 'Os <b>cromóforos</b> são grupos funcionais insaturados responsáveis pela absorção no UV-Vis (ex.: C=C, C=O, N=N, anéis aromáticos). Eles fornecem elétrons π e n de baixa energia de excitação.' },
            { type: 'p', text: 'A maioria da espectroscopia de compostos orgânicos baseia-se em transições <b>n→π*</b> e <b>π→π*</b>, cujos picos caem em uma faixa conveniente (200–700 nm). Transições σ→σ* exigem muita energia (ex.: metano absorve em 125 nm, fora do UV-Vis comum).' },
            { type: 'p', text: 'Muitas espécies inorgânicas exibem <b>absorção por transferência de carga</b> (ex.: Fe²⁺ + fenantrolina), com ε muito alto. Um componente doa elétrons e o outro os recebe.' }
          ]
        },
        {
          title: 'Cor e cor complementar',
          blocks: [
            { type: 'p', text: 'A cor que enxergamos numa solução é a <b>cor complementar</b> à que foi absorvida. Se uma substância absorve na região do verde-azulado, ela nos parece vermelha.' },
            { type: 'table', headers: ['λ absorvido (nm)', 'Cor absorvida', 'Cor observada'], rows: [
              ['400–435', 'Violeta', 'Verde-amarelado'],
              ['480–490', 'Azul-esverdeado', 'Vermelho'],
              ['500–560', 'Verde', 'Púrpura'],
              ['580–595', 'Amarelo', 'Azul'],
              ['650–780', 'Vermelho', 'Verde-azulado']
            ]},
            { type: 'highlight', title: 'Exemplo clássico', text: 'Um composto com absorção máxima em 480 nm (azul-esverdeado) aparece VERMELHO aos nossos olhos.' }
          ]
        },
        {
          title: 'Desvios da Lei de Beer',
          blocks: [
            { type: 'p', text: 'A linearidade A × c é válida apenas sob certas condições. Os desvios podem ser <b>reais</b> (altas concentrações), <b>químicos</b> ou <b>instrumentais</b>.' },
            { type: 'table', headers: ['Tipo de desvio', 'Causa'], rows: [
              ['Real', 'Altas concentrações (>0,01 mol/L): interações eletrostáticas entre as espécies alteram ε'],
              ['Químico', 'Analito participa de equilíbrio (protonação, dimerização); pH mal controlado'],
              ['Instrumental — policromática', 'Radiação não estritamente monocromática atingindo a amostra'],
              ['Instrumental — radiação espúria', 'Luz parasita (stray light) que chega ao detector sem passar pela amostra']
            ]},
            { type: 'highlight', title: 'Atenção nos desvios instrumentais', text: 'A radiação policromática e a radiação espúria (luz espúria) fazem a curva "entortar" (desvio negativo) em altas absorbâncias. Por isso trabalha-se na faixa linear, tipicamente A < 1.' }
          ]
        }
      ],
      flashcards: [
        { front: 'Lei de Beer-Lambert', back: 'A = ε·b·c. Absorbância proporcional à concentração e ao caminho óptico.' },
        { front: 'Absorbância a partir da transmitância', back: 'A = −log T = log(P₀/P).' },
        { front: 'Qual grandeza é proporcional à concentração?', back: 'A absorbância (A). A transmitância varia logaritmicamente.' },
        { front: 'Absortividade molar (ε)', back: 'Propriedade intensiva da substância; constante para um par soluto-solvente e um λ. Unidade: L·mol⁻¹·cm⁻¹.' },
        { front: 'Cromóforos', back: 'Grupos funcionais insaturados que absorvem no UV-Vis (C=C, C=O, aromáticos). Fornecem elétrons π e n.' },
        { front: 'Transições mais comuns no UV-Vis orgânico', back: 'n→π* e π→π* (picos em 200–700 nm).' },
        { front: 'Cor observada de uma solução', back: 'É a cor COMPLEMENTAR à cor absorvida.' },
        { front: 'Radiação espúria (stray light)', back: 'Luz parasita que chega ao detector sem atravessar a amostra — causa desvio instrumental negativo.' }
      ],
      quiz: [
        { q: 'Segundo a Lei de Beer, a absorbância é proporcional a:', options: ['1/concentração', 'concentração × caminho óptico', 'transmitância', 'log da absortividade'], answer: 1, explain: 'A = ε·b·c: proporcional à concentração (c) e ao caminho óptico (b).' },
        { q: 'Uma solução tem transmitância de 10% (T=0,10). Sua absorbância é:', options: ['0,10', '0,90', '1,00', '2,00'], answer: 2, explain: 'A = −log(0,10) = 1,00.' },
        { q: 'Qual destes é um desvio INSTRUMENTAL da Lei de Beer?', options: ['Protonação do analito', 'Radiação policromática', 'Dimerização em alta concentração', 'Mudança de pH'], answer: 1, explain: 'Radiação policromática e luz espúria são desvios instrumentais; protonação/dimerização são químicos.' },
        { q: 'A absortividade molar (ε) é uma propriedade:', options: ['Extensiva, varia com a concentração', 'Intensiva, característica da substância', 'Que depende do caminho óptico', 'Que depende da intensidade da fonte'], answer: 1, explain: 'ε é intensiva e constante para um par soluto-solvente num dado λ; A é extensiva.' },
        { q: 'Um composto absorve em 480 nm (azul-esverdeado). Ele aparece:', options: ['Azul', 'Verde', 'Vermelho', 'Violeta'], answer: 2, explain: 'A cor observada é a complementar da absorvida: absorve azul-esverdeado → parece vermelho.' },
        { q: 'A "radiação espúria" (stray light) causa erro porque:', options: ['Aumenta a temperatura da cubeta', 'Chega ao detector sem passar pela amostra', 'Diminui a concentração real', 'Muda o pH da solução'], answer: 1, explain: 'A luz espúria atinge o detector sem ser absorvida, subestimando A em altas absorbâncias.' },
        { q: 'A maioria das transições eletrônicas úteis no UV-Vis orgânico é:', options: ['σ→σ*', 'n→π* e π→π*', 'Transições nucleares', 'Rotacionais puras'], answer: 1, explain: 'n→π* e π→π* caem em 200–700 nm; σ→σ* exige energia alta demais (fora da faixa comum).' }
      ]
    },

    /* ======================= MÓDULO 3 ======================= */
    {
      id: 'm3',
      n: 3,
      title: 'Calibração Instrumental',
      subtitle: 'Curvas, mínimos quadrados e figuras de mérito',
      icon: '📈',
      accent: '#10B981',
      summary: 'Métodos instrumentais são relativos: precisam de padrões. A curva de calibração converte sinal em concentração, e as figuras de mérito medem a qualidade do método.',
      lessons: [
        {
          title: 'Por que calibrar?',
          blocks: [
            { type: 'p', text: 'Métodos instrumentais são <b>relativos</b>: o instrumento fornece um sinal (absorbância, intensidade) que só vira concentração após comparação com <b>padrões</b> de concentração conhecida.' },
            { type: 'p', text: 'A <b>curva de calibração</b> (ou curva analítica) mostra a resposta do método (eixo y) em função da quantidade conhecida de analito (eixo x). Recomenda-se no mínimo <b>5 concentrações</b> diferentes e o uso de um <b>branco</b>.' },
            { type: 'highlight', title: 'Branco do método', text: 'Contém todos os reagentes, exceto o analito. Sua resposta é subtraída da amostra real e revela contaminações e interferências.' }
          ]
        },
        {
          title: 'A equação da reta',
          blocks: [
            { type: 'p', text: 'Na prática, a relação sinal × concentração é quase sempre linear, de modo que podemos escrever a curva como uma reta:' },
            { type: 'formula', html: 'y = m·x + b', caption: 'y = sinal; x = concentração; m = coef. angular (sensibilidade); b = coef. linear' },
            { type: 'p', text: 'O <b>coeficiente angular (m)</b> corresponde à absortividade molar quando c está em mol/L e representa a <b>sensibilidade de calibração</b>. O <b>coeficiente linear (b)</b> é o intercepto (idealmente próximo de zero após o branco).' }
          ]
        },
        {
          title: 'Método dos mínimos quadrados',
          blocks: [
            { type: 'p', text: 'A regressão linear encontra objetivamente a "melhor reta" — aquela que minimiza a soma dos quadrados das distâncias (resíduos) entre os pontos e a linha.' },
            { type: 'formula', html: 'm = ' + frac('n·Σ(xᵢyᵢ) − Σxᵢ·Σyᵢ', 'n·Σxᵢ² − (Σxᵢ)²'), caption: 'Coeficiente angular (inclinação)' },
            { type: 'formula', html: 'b = ' + frac('Σyᵢ − m·Σxᵢ', 'n'), caption: 'Coeficiente linear (intercepto)' },
            { type: 'highlight', title: 'Faça você mesmo', text: 'O "Simulador de Curva de Calibração" (aba Ferramentas) aplica exatamente estas fórmulas aos seus dados e desenha o gráfico.' }
          ]
        },
        {
          title: 'Coeficiente de correlação (r)',
          blocks: [
            { type: 'p', text: 'O coeficiente de correlação <b>r</b> mede o quão bem os pontos se alinham. Varia de −1 a +1: próximo de +1, reta crescente perfeita; próximo de −1, reta decrescente; próximo de 0, sem tendência linear.' },
            { type: 'formula', html: 'r = ' + frac('n·Σ(xᵢyᵢ) − Σxᵢ·Σyᵢ', '√[ (n·Σxᵢ² − (Σxᵢ)²)(n·Σyᵢ² − (Σyᵢ)²) ]'), caption: 'Coeficiente de correlação de Pearson' },
            { type: 'p', text: 'Usa-se também o <b>coeficiente de determinação r²</b> (de 0 a 1). Valores como r² = 0,999 indicam excelente linearidade — requisito para confiar na quantificação.' }
          ]
        },
        {
          title: 'Métodos de calibração',
          blocks: [
            { type: 'p', text: 'Existem três estratégias principais, escolhidas conforme os efeitos de matriz da amostra:' },
            { type: 'table', headers: ['Método', 'Quando usar'], rows: [
              ['Padrão externo', 'Sem efeito de matriz: padrões independentes da amostra'],
              ['Adição de padrão', 'Matriz complexa: adiciona-se padrão à própria amostra'],
              ['Padrão interno', 'Corrige flutuações: substância em quantidade constante em tudo']
            ]},
            { type: 'p', text: 'No <b>padrão interno</b>, constrói-se a curva da razão (sinal do analito / sinal do padrão interno) vs. concentração. Exemplo clássico: <b>lítio</b> como padrão interno na determinação de sódio no soro sanguíneo.' }
          ]
        },
        {
          title: 'Figuras de mérito',
          blocks: [
            { type: 'p', text: 'As <b>figuras (ou parâmetros) de mérito</b> expressam numericamente o desempenho do método, auxiliando a escolha e a validação.' },
            { type: 'table', headers: ['Parâmetro', 'Significado'], rows: [
              ['Precisão', 'Desvio padrão, DPR/RSD, coef. de variação'],
              ['Sensibilidade', 'Inclinação da curva (m) — discrimina pequenas diferenças de c'],
              ['LOD', 'Limite de detecção: menor c detectável'],
              ['LOQ', 'Limite de quantificação: menor c medida com exatidão'],
              ['Faixa linear', 'Do LOQ até o limite de linearidade (LOL)']
            ]}
          ]
        },
        {
          title: 'LOD e LOQ',
          blocks: [
            { type: 'p', text: 'O <b>limite de detecção (LOD)</b> é a menor quantidade "significativamente diferente" do branco — detectável, mas não necessariamente quantificável. Regra prática: sinal 3× maior que o ruído.' },
            { type: 'formula', html: 'LOD = ' + frac('3 · σ', 'm') + ' &nbsp;&nbsp;&nbsp; LOQ = ' + frac('10 · σ', 'm'), caption: 'σ = desvio padrão do branco; m = inclinação da curva' },
            { type: 'p', text: 'O <b>limite de quantificação (LOQ)</b> usa fator 10 e representa a menor concentração medível com exatidão razoável. Ambos melhoram (ficam menores) quando o branco é mais estável (σ baixo) e a sensibilidade (m) é alta.' },
            { type: 'highlight', title: 'Interferência', text: 'Efeitos de matriz podem ser detectados pelo método das diluições ou por testes de adição e recuperação.' }
          ]
        }
      ],
      flashcards: [
        { front: 'Equação da curva de calibração', back: 'y = m·x + b. m = sensibilidade (coef. angular); b = intercepto.' },
        { front: 'O que faz o método dos mínimos quadrados?', back: 'Encontra a reta que minimiza a soma dos quadrados dos resíduos (distâncias verticais dos pontos à reta).' },
        { front: 'Faixa do coeficiente de correlação r', back: 'De −1 a +1. Próximo de ±1 = forte correlação linear; próximo de 0 = sem tendência.' },
        { front: 'Sensibilidade de calibração', back: 'A inclinação (m) da curva. Quanto maior, melhor discrimina pequenas diferenças de concentração.' },
        { front: 'LOD (limite de detecção)', back: 'LOD = 3σ/m. Menor concentração detectável (sinal 3× o ruído).' },
        { front: 'LOQ (limite de quantificação)', back: 'LOQ = 10σ/m. Menor concentração medível com exatidão razoável.' },
        { front: 'Adição de padrão — quando usar?', back: 'Em amostras complexas com forte efeito de matriz; adiciona-se padrão à própria amostra.' },
        { front: 'Padrão interno — exemplo', back: 'Lítio como padrão interno na determinação de sódio no soro sanguíneo.' }
      ],
      quiz: [
        { q: 'Na equação y = mx + b da curva de calibração, o "m" representa:', options: ['O intercepto', 'A sensibilidade (inclinação)', 'O branco', 'O limite de detecção'], answer: 1, explain: 'm é o coeficiente angular = sensibilidade de calibração.' },
        { q: 'Um r igual a 0,9999 indica:', options: ['Ausência de correlação', 'Correlação linear quase perfeita', 'Erro grosseiro', 'Baixa sensibilidade'], answer: 1, explain: 'r próximo de +1 indica pontos praticamente sobre uma reta crescente.' },
        { q: 'O limite de detecção (LOD) é geralmente estimado como:', options: ['10σ/m', '3σ/m', 'σ/m', 'm/3σ'], answer: 1, explain: 'LOD = 3σ/m (sinal 3× o ruído do branco).' },
        { q: 'Para uma amostra com forte efeito de matriz, o método mais indicado é:', options: ['Padrão externo', 'Adição de padrão', 'Diluição simples', 'Pesagem direta'], answer: 1, explain: 'A adição de padrão compensa o efeito de matriz medindo na própria amostra.' },
        { q: 'O branco do método serve para:', options: ['Aumentar a concentração', 'Estimar contaminações/interferências e ser subtraído da amostra', 'Calibrar a temperatura', 'Substituir o padrão'], answer: 1, explain: 'Contém tudo menos o analito; sua resposta é subtraída da amostra real.' },
        { q: 'A "melhor reta" no método dos mínimos quadrados minimiza:', options: ['A soma dos x', 'A soma dos quadrados dos resíduos', 'O número de padrões', 'A absorbância máxima'], answer: 1, explain: 'Minimiza Σ(resíduos)², onde resíduo é a distância vertical do ponto à reta.' }
      ]
    },

    /* ======================= MÓDULO 4 ======================= */
    {
      id: 'm4',
      n: 4,
      title: 'Preparo de Amostras',
      subtitle: 'Abertura, dissolução e contaminação',
      icon: '⚗️',
      accent: '#F59E0B',
      summary: 'Cerca de 60% do tempo de análise e boa parte dos erros vêm daqui. Converter a amostra em uma forma medível, sem perdas nem contaminação, é decisivo.',
      lessons: [
        {
          title: 'Por que preparar a amostra?',
          blocks: [
            { type: 'p', text: 'Técnicas como UV-Vis, F AAS, ICP OES e ICP-MS geralmente exigem a amostra no <b>estado líquido</b>. Sólidos precisam ser dissolvidos ou decompostos antes da medida.' },
            { type: 'p', text: 'Dois conceitos: <b>dissolução</b> (solubilização — a amostra se dissolve num líquido adequado) e <b>abertura/decomposição</b> (transformação química que converte a amostra em outra forma física).' },
            { type: 'highlight', title: 'Etapa crítica', text: 'O preparo consome ~60% do tempo de análise e é uma das maiores fontes de erro. Perdas e contaminação comprometem todo o resultado.' }
          ]
        },
        {
          title: 'Fontes de erro e contaminação',
          blocks: [
            { type: 'p', text: 'Os principais erros vêm de: amostragem e armazenamento inadequados; contaminação por frascos, reagentes e poeira; adsorção/dessorção nas paredes; perdas por volatilização; e reações incompletas.' },
            { type: 'p', text: 'Para minimizar: usar frascos inertes (<b>PTFE/Teflon®</b>, PFA, PE — evitar vidro, que troca íons), reagentes e água de <b>grau analítico</b>, salas limpas com filtros HEPA e, sempre, o <b>branco analítico</b> para monitorar contaminações.' },
            { type: 'highlight', title: 'Perdas por volatilização', text: 'Elementos voláteis como Hg, Cd, Pb, As, Se, Sb e Ge podem se perder no aquecimento — atenção redobrada na via seca.' }
          ]
        },
        {
          title: 'Via seca: calcinação e fusão',
          blocks: [
            { type: 'p', text: 'Na <b>via seca</b>, a amostra é decomposta a altas temperaturas. A <b>calcinação</b> (incineração, tipicamente > 500 °C) queima a matéria orgânica, restando as cinzas. É usada para alimentos e amostras biológicas/ambientais.' },
            { type: 'p', text: 'A <b>fusão</b> mistura a amostra a um fundente (sal de metal alcalino, ~10× a massa) a alta temperatura, convertendo materiais difíceis (silicatos, óxidos, minérios) numa forma solúvel em água ou ácido.' },
            { type: 'highlight', title: 'Limitação principal', text: 'A calcinação apresenta risco de PERDA de elementos voláteis (Hg, Cd, Pb, As, Se...) e adsorção no cadinho. A fusão adiciona muito sal, com risco de contaminação e interferência.' }
          ]
        },
        {
          title: 'Via úmida: frasco aberto',
          blocks: [
            { type: 'p', text: 'Na <b>via úmida</b>, ácidos minerais concentrados e agentes oxidantes decompõem a amostra. No <b>frasco aberto</b>, a mistura é aquecida (ebulição, refluxo ou evaporação) a pressão atmosférica.' },
            { type: 'p', text: 'As temperaturas são menores que na via seca, o que <b>reduz</b> perdas por volatilização — mas ainda há risco para As, Se, Sb, B e halogênios. Combinações de ácidos (HNO₃ + H₂O₂, água-régia 3 HCl : 1 HNO₃) são comuns.' },
            { type: 'highlight', title: 'Segurança', text: 'Manipule ácidos em capela de exaustão e use EPIs (luvas, óculos). Evite HF em frascos de vidro/borossilicato.' }
          ]
        },
        {
          title: 'Via úmida: frasco fechado e micro-ondas',
          blocks: [
            { type: 'p', text: 'No <b>frasco fechado</b> (ex.: bombas de PTFE, forno de micro-ondas), a decomposição ocorre sob pressão e temperatura elevadas em sistema selado. As micro-ondas aquecem a solução por rotação de dipolos e migração de íons.' },
            { type: 'p', text: 'Vantagens do sistema fechado assistido por micro-ondas: <b>sem perdas de voláteis</b>, menor consumo de reagentes, brancos mais baixos, menores limites de detecção, maior rapidez e mais segurança. Limitação: alto custo do equipamento.' },
            { type: 'highlight', title: 'Comparação-chave', text: 'Calcinação (via seca) → risco de perder Hg, Cd, Pb. Micro-ondas em frasco fechado → reduz perdas e contaminação, com menos reagente.' }
          ]
        },
        {
          title: 'Ultrassom e métodos alternativos',
          blocks: [
            { type: 'p', text: 'A <b>extração assistida por ultrassom</b> usa ondas mecânicas (>16 kHz) que geram <b>cavitação</b>: bolhas que implodem liberando muita energia (teoria do "ponto quente", T ≈ 5000 K, P ≈ 1000 atm localmente), aumentando a reatividade química.' },
            { type: 'p', text: 'Alternativas "mais verdes" incluem <b>TMAH</b> (hidróxido de tetrametilamônio, para amostras biológicas), dissolução em <b>solventes orgânicos</b> (amostras oleosas) e <b>solventes eutéticos profundos (DES)</b> — ex.: cloreto de colina + ureia, líquidos à temperatura ambiente.' }
          ]
        }
      ],
      flashcards: [
        { front: 'Dissolução × Abertura', back: 'Dissolução = solubilização (a amostra se dissolve). Abertura/decomposição = transformação química da amostra.' },
        { front: 'Principal risco da calcinação (via seca)', back: 'Perda de elementos voláteis (Hg, Cd, Pb, As, Se, Sb...) e adsorção no cadinho.' },
        { front: 'Vantagem do micro-ondas em frasco fechado', back: 'Reduz perdas de voláteis e contaminação, menor consumo de reagentes, brancos e LODs menores.' },
        { front: 'Melhores materiais de frasco', back: 'Inertes: PTFE (Teflon®), PFA, PE. Evitar vidro (trocador de íons) e evitar HF em borossilicato.' },
        { front: 'Água-régia', back: 'Mistura 3 HCl : 1 HNO₃, com efeito sinérgico para dissolver metais (inclusive ouro).' },
        { front: 'Cavitação (ultrassom)', back: 'Formação e implosão de bolhas que liberam grande energia local (hot spot ~5000 K), aumentando a reatividade.' },
        { front: 'TMAH', back: 'Hidróxido de tetrametilamônio: base forte para solubilizar amostras biológicas ricas em matéria orgânica.' },
        { front: 'DES (solventes eutéticos profundos)', back: 'Misturas (ex.: cloreto de colina + ureia) líquidas à T ambiente; alternativa verde a solventes orgânicos.' }
      ],
      quiz: [
        { q: 'Qual o principal risco da calcinação por via seca?', options: ['Excesso de água na amostra', 'Perda de elementos voláteis (Hg, Cd, Pb)', 'Diluição da amostra', 'Baixa temperatura'], answer: 1, explain: 'Altas temperaturas volatilizam Hg, Cd, Pb, As, Se, Sb, etc.' },
        { q: 'A decomposição por micro-ondas em frasco FECHADO se destaca por:', options: ['Ser a mais barata', 'Reduzir perdas de voláteis e contaminação', 'Não precisar de ácidos', 'Exigir vidro comum'], answer: 1, explain: 'Sistema selado sob pressão: sem perdas de voláteis, menos reagente, brancos e LODs menores.' },
        { q: 'Para preparar amostras que serão analisadas por técnicas líquidas, sólidos precisam ser:', options: ['Congelados', 'Abertos/dissolvidos', 'Apenas pesados', 'Aquecidos a seco somente'], answer: 1, explain: 'A amostra deve ser convertida ao estado líquido (dissolução ou abertura).' },
        { q: 'Qual material de frasco é mais indicado por ser inerte?', options: ['Vidro comum', 'PTFE (Teflon®)', 'Aço carbono', 'Cobre'], answer: 1, explain: 'PTFE/PFA/PE são inertes; o vidro atua como trocador de íons e contamina.' },
        { q: 'A cavitação, base da extração por ultrassom, consiste em:', options: ['Congelamento da amostra', 'Implosão de bolhas liberando energia (hot spot)', 'Evaporação lenta do ácido', 'Filtração sob vácuo'], answer: 1, explain: 'Bolhas de cavitação implodem gerando altíssimas T e P locais, aumentando a reatividade.' },
        { q: 'Por que o branco analítico é essencial no preparo de amostras?', options: ['Aumenta a concentração do analito', 'Monitora contaminações e interferências dos reagentes/frascos', 'Serve como padrão de calibração', 'Elimina a necessidade de EPIs'], answer: 1, explain: 'O branco revela contribuições de contaminação, que devem ser descontadas do resultado.' }
      ]
    },

    /* ======================= MÓDULO 5 ======================= */
    {
      id: 'm5',
      n: 5,
      title: 'Lista de Exercícios',
      subtitle: 'Problemas resolvidos e cálculos',
      icon: '🧮',
      accent: '#EF4444',
      summary: 'Aplique tudo: energia de fótons, absortividade molar e regressão linear com os dados reais de quinina e fósforo da Lista nº 1.',
      lessons: [
        {
          title: 'Exercício 4 — Emissão do sódio (589 nm)',
          blocks: [
            { type: 'p', text: '<b>Enunciado:</b> o sódio excitado emite luz amarela em 589 nm. (a) Qual a frequência dessa radiação? (b) Qual a energia do fóton?' },
            { type: 'formula', html: 'ν = ' + frac('c', 'λ') + ' = ' + frac('3,00 × 10⁸ m/s', '589 × 10⁻⁹ m') + ' ≈ 5,09 × 10¹⁴ Hz', caption: '(a) frequência' },
            { type: 'formula', html: 'E = h·ν = (6,626 × 10⁻³⁴)(5,09 × 10¹⁴) ≈ 3,37 × 10⁻¹⁹ J', caption: '(b) energia do fóton (≈ 2,11 eV)' },
            { type: 'highlight', title: 'Confira', text: 'Use a Ferramenta "Energia do fóton": digite 589 nm e compare seus resultados.' }
          ]
        },
        {
          title: 'Exercício 11 — Absortividade molar',
          blocks: [
            { type: 'p', text: '<b>Enunciado:</b> uma solução 2,31 × 10⁻⁵ mol/L absorve A = 0,822 em 266 nm, numa célula de 1,00 cm. Calcule a absortividade molar ε.' },
            { type: 'formula', html: 'ε = ' + frac('A', 'b·c') + ' = ' + frac('0,822', '(1,00)(2,31 × 10⁻⁵)') + ' ≈ 3,56 × 10⁴ L·mol⁻¹·cm⁻¹', caption: 'Isolando ε na Lei de Beer' },
            { type: 'p', text: 'O valor alto de ε (>10⁴) é típico de uma transição eletrônica intensa e permitida. Confira na "Calculadora da Lei de Beer".' }
          ]
        },
        {
          title: 'Exercício 14 — Quinina por fluorescência',
          blocks: [
            { type: 'p', text: '<b>Enunciado:</b> a quinina é determinada pela intensidade de fluorescência em H₂SO₄ 1 mol/L. Construa a curva e obtenha, por mínimos quadrados: (a) a equação da reta, (b) a sensibilidade, (c) o coeficiente de correlação.' },
            { type: 'table', headers: ['Quinina (µg/mL)', 'Fluorescência (u.a.)'], rows: [
              ['0,00', '0,00'], ['0,10', '5,20'], ['0,20', '9,90'], ['0,30', '15,30'], ['0,40', '19,10']
            ]},
            { type: 'p', text: 'Aplicando a regressão, obtém-se aproximadamente <b>y = 48,2·x + 0,30</b>, com sensibilidade m ≈ 48,2 u.a.·mL/µg e <b>r ≈ 0,999</b> — excelente linearidade.' },
            { type: 'highlight', title: 'Simule', text: 'Abra "Simulador de Curva de Calibração", insira estes 5 pontos e veja a reta, m, b, r e r² calculados automaticamente.' }
          ]
        },
        {
          title: 'Exercício 15 — Fósforo na urina',
          blocks: [
            { type: 'p', text: '<b>Enunciado:</b> curva colorimétrica do fósforo (complexo azul com molibdênio). Encontre a melhor reta e a concentração de P na amostra de urina, cuja absorbância foi A = 0,625.' },
            { type: 'table', headers: ['Fósforo (ppm)', 'Absorbância A'], rows: [
              ['1,00', '0,205'], ['2,00', '0,410'], ['3,00', '0,615'], ['4,00', '0,820']
            ]},
            { type: 'p', text: 'A regressão fornece <b>A = 0,205·c</b> (reta praticamente pela origem, r ≈ 1,000). Para a urina: c = 0,625 / 0,205 ≈ <b>3,05 ppm</b> de fósforo.' },
            { type: 'highlight', title: 'Dica', text: 'No simulador, insira os 4 padrões, leia a equação e depois calcule c = A/m para A = 0,625.' }
          ]
        },
        {
          title: 'Exercícios conceituais (5, 7, 16)',
          blocks: [
            { type: 'p', text: '<b>Transmitância × Absorbância × Absortividade (Q7):</b> T = P/P₀ (fração transmitida); A = log(P₀/P) (proporcional à concentração); ε = A/(b·c), propriedade da substância. <b>A absorbância</b> é a proporcional à concentração.' },
            { type: 'p', text: '<b>Fonte para 300 nm (Q5d):</b> 300 nm está no UV → usa-se lâmpada de <b>deutério (D₂)</b>. Na região visível usa-se lâmpada de <b>tungstênio</b>. Cubetas: quartzo no UV, vidro/plástico no visível.' },
            { type: 'p', text: '<b>Fluorescência de emissão × excitação (Q16):</b> no espectro de <b>excitação</b>, varia-se o λ de excitação e mede-se a emissão num λ fixo; no de <b>emissão</b>, excita-se num λ fixo e varre-se a emissão. O de excitação lembra o espectro de absorção.' }
          ]
        }
      ],
      flashcards: [
        { front: 'Frequência da luz de 589 nm (Na)', back: 'ν = c/λ ≈ 5,09 × 10¹⁴ Hz; energia do fóton ≈ 3,37 × 10⁻¹⁹ J (~2,11 eV).' },
        { front: 'ε da solução 2,31×10⁻⁵ M, A=0,822, b=1 cm', back: 'ε = A/(bc) ≈ 3,56 × 10⁴ L·mol⁻¹·cm⁻¹.' },
        { front: 'Curva da quinina (fluorescência)', back: '≈ y = 48,2x + 0,30; r ≈ 0,999 (ótima linearidade).' },
        { front: 'Fósforo na urina (A=0,625)', back: 'A = 0,205·c → c ≈ 3,05 ppm.' },
        { front: 'Fonte para 300 nm (UV)', back: 'Lâmpada de deutério (D₂). Visível: tungstênio. Cubeta de quartzo no UV.' },
        { front: 'Espectro de fluorescência: excitação vs. emissão', back: 'Excitação: varia λ de excitação, mede emissão fixa (parece o de absorção). Emissão: excita fixo, varre a emissão.' }
      ],
      quiz: [
        { q: 'Para 589 nm, a frequência é ~5,09×10¹⁴ Hz. A energia do fóton é aproximadamente:', options: ['3,37 × 10⁻¹⁹ J', '3,37 × 10⁻³⁴ J', '5,09 × 10⁻¹⁴ J', '6,63 × 10⁻³⁴ J'], answer: 0, explain: 'E = hν = 6,626×10⁻³⁴ × 5,09×10¹⁴ ≈ 3,37×10⁻¹⁹ J.' },
        { q: 'Solução 2,31×10⁻⁵ mol/L, A=0,822, b=1,00 cm. A absortividade molar é ~:', options: ['3,56 × 10⁴ L·mol⁻¹·cm⁻¹', '0,822 L·mol⁻¹·cm⁻¹', '2,31 × 10⁻⁵ L·mol⁻¹·cm⁻¹', '1,90 × 10⁻⁵ L·mol⁻¹·cm⁻¹'], answer: 0, explain: 'ε = A/(bc) = 0,822/(1×2,31×10⁻⁵) ≈ 3,56×10⁴.' },
        { q: 'Na curva do fósforo (A = 0,205·c), a urina com A=0,625 tem concentração:', options: ['0,128 ppm', '3,05 ppm', '0,205 ppm', '12,8 ppm'], answer: 1, explain: 'c = A/m = 0,625/0,205 ≈ 3,05 ppm.' },
        { q: 'Qual grandeza é proporcional à concentração?', options: ['Transmitância', 'Absorbância', 'Absortividade molar', 'Comprimento de onda'], answer: 1, explain: 'A = εbc: a absorbância é proporcional a c; T varia logaritmicamente.' },
        { q: 'A fonte adequada para emissão em 300 nm (UV) é a lâmpada de:', options: ['Tungstênio', 'Deutério (D₂)', 'Sódio', 'Neônio'], answer: 1, explain: 'D₂ cobre o UV (~190–380 nm); tungstênio cobre o visível.' },
        { q: 'No espectro de fluorescência de EXCITAÇÃO:', options: ['Excita-se num λ fixo e varre-se a emissão', 'Varia-se o λ de excitação medindo a emissão num λ fixo', 'Mede-se apenas a transmitância', 'Não se usa fonte de luz'], answer: 1, explain: 'No de excitação varia-se o λ que excita e mede-se a emissão fixa — assemelha-se ao espectro de absorção.' }
      ]
    }
  ]
};

/* Baralho global de flashcards rápidos (conceitos-chave do curso). */
const QUICK_FLASHCARDS = [
  { front: 'Emissão × Excitação (fluorescência)', back: 'Excitação: varia o λ de excitação, emissão fixa (≈ espectro de absorção). Emissão: excita fixo, varre a emissão.' },
  { front: 'E = hc/λ', back: 'Energia do fóton: proporcional à frequência, inversa ao comprimento de onda.' },
  { front: 'A = ε·b·c', back: 'Lei de Beer-Lambert. A absorbância é proporcional à concentração.' },
  { front: 'A = −log T', back: 'Absorbância em função da transmitância (T = P/P₀).' },
  { front: 'LOD = 3σ/m  •  LOQ = 10σ/m', back: 'Limites de detecção e quantificação a partir do ruído do branco (σ) e da sensibilidade (m).' },
  { front: 'Cor observada', back: 'É a cor complementar da cor absorvida pela solução.' },
  { front: 'Calcinação', back: 'Via seca (>500 °C): risco de perder voláteis (Hg, Cd, Pb).' },
  { front: 'Micro-ondas em frasco fechado', back: 'Reduz perdas de voláteis e contaminação; menor consumo de reagentes.' }
];
