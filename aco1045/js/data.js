/* ============================================================================
 *  MicroAço 1045 — Base de conteúdo
 *  Todo o conteúdo é derivado ESTRITAMENTE do Trabalho de Graduação:
 *  "Influência de Tratamentos Térmicos na Microestrutura e no Endurecimento
 *   por Deformação do Aço 1045" — Rafael Guerra Vila Serrat (UFABC, 2026).
 * ==========================================================================*/

const APP = {
  meta: {
    titulo: "Influência de Tratamentos Térmicos na Microestrutura e no Endurecimento por Deformação do Aço 1045",
    autor: "Rafael Guerra Vila Serrat",
    ra: "11041715",
    orientadora: "Prof.ª Dr.ª Erika Fernanda Prados",
    instituicao: "UFABC — CECS · Engenharia de Materiais",
    local: "Santo André, 2026"
  },

  /* --------------------------------------------------------------------------
   *  MÓDULOS  →  micro-lições (Resumos Rápidos / trilhas de leitura curtas)
   *  Cada lição: { t: título, b: [blocos] }  onde bloco = {h?, p?, list?, formula?, note?, kv?}
   * ------------------------------------------------------------------------*/
  modulos: [
    {
      id: "m1",
      icon: "wave",
      titulo: "Fundamentos do Endurecimento por Deformação",
      resumo: "Encruamento, a curva tensão–deformação e os modelos de Hollomon, Ludwik, Swift, Ludwigson, Voce e Kocks–Mecking.",
      licoes: [
        {
          t: "O que é encruamento?",
          b: [
            { p: "O <b>endurecimento por deformação a frio</b> (encruamento — <i>work/strain hardening</i>) é o fenômeno em que um metal dúctil se torna <b>mais duro e mais resistente</b> conforme sofre deformação plástica, a temperaturas baixas frente à sua temperatura de fusão." },
            { p: "A base física está nas <b>interações entre discordâncias</b>: em média elas se repelem, de modo que o movimento de uma dificulta o das demais. Quanto mais discordâncias se acumulam, maior a tensão necessária para continuar deformando." },
            { note: "Se um corpo é deformado até um ponto D e depois descarregado, ao recarregar surge um novo limite de escoamento σₗ₁ &gt; σₗ₀ — a marca do encruamento." }
          ]
        },
        {
          t: "A curva tensão–deformação",
          b: [
            { p: "É o diagrama que relaciona a tensão aplicada (σ) à deformação resultante (ε), base da caracterização mecânica." },
            { list: [
              "<b>Região elástica</b>: linear, regida pela Lei de Hooke; a inclinação é o Módulo de Young (E), que mede a rigidez.",
              "<b>Limite de proporcionalidade</b> → fim da linearidade.",
              "<b>Limite de escoamento</b> → transição elástico → plástico (deformação irreversível).",
              "<b>Encruamento</b> → a curva volta a subir, exigindo tensões crescentes.",
              "<b>Limite de Resistência à Tração (LRT/UTS)</b> → tensão máxima; início da estricção (pescoço).",
              "<b>Ruptura</b> → tensão de ruptura, após a estricção."
            ]},
            { note: "A área sob a região plástica da curva fornece a <b>tenacidade</b> — energia por volume absorvida antes da fratura." }
          ]
        },
        {
          t: "Hollomon e Ludwik",
          b: [
            { formula: "σ = K·εⁿ", legenda: "Hollomon (Eq. 1)" },
            { formula: "σ = σ₀ + K·εⁿ", legenda: "Ludwik (Eq. 2)" },
            { kv: [
              ["σ", "tensão verdadeira"],
              ["σ₀", "tensão de escoamento inicial"],
              ["K", "coeficiente de resistência (do material)"],
              ["ε", "deformação verdadeira"],
              ["n", "expoente de encruamento"]
            ]},
            { p: "<b>Hollomon</b> é uma simples lei de potência — sua simplicidade é vantagem e limitação: trata escoamento e encruamento como um único processo contínuo." },
            { p: "<b>Ludwik</b> acrescenta o termo σ₀ para corrigir o desvio positivo de tensão em baixas deformações. É útil para materiais com ponto de escoamento bem definido (ex.: aços de baixo carbono)." }
          ]
        },
        {
          t: "Swift e Ludwigson",
          b: [
            { formula: "σ = K·(ε₀ + εᵥ)ⁿ", legenda: "Swift (Eq. 3)" },
            { p: "<b>Swift</b> incorpora o <b>histórico mecânico</b> somando uma deformação inicial ε₀: modela materiais pré-deformados ou com deformação residual (processamento termomecânico prévio)." },
            { formula: "σ = K₁·εⁿ¹ + exp(K₂ + n₂·ε)", legenda: "Ludwigson (Eq. 4)" },
            { p: "<b>Ludwigson</b> é <b>híbrido</b>: o termo de potência (K₁εⁿ¹) domina em altas deformações (≈ Hollomon), e o termo exponencial captura o desvio da lei de potência em baixas/intermediárias deformações." },
            { note: "Desenvolvido para metais CFC e ligas de <b>baixa energia de falha de empilhamento</b>, que não se ajustam bem a Hollomon/Ludwik." }
          ]
        },
        {
          t: "Voce e a saturação da tensão",
          b: [
            { formula: "σ = σs − (σs − σᵢ)·exp(−nᵥ·ε)", legenda: "Voce (Eq. 5)" },
            { kv: [
              ["σᵢ", "tensão inicial de escoamento"],
              ["σs", "tensão de saturação (valor máximo atingível)"],
              ["nᵥ", "constante de encruamento (taxa de aproximação à saturação)"],
              ["ε", "deformação plástica acumulada"]
            ]},
            { p: "<b>Voce</b> foi criado para materiais que exibem <b>saturação</b> em altos níveis de deformação: a taxa de endurecimento diminui até a estrutura se equilibrar. Modela o balanço entre encruamento e processos de <b>recuperação/recristalização dinâmica</b>." },
            { note: "Especialmente útil em altas temperaturas e em <b>altas deformações</b>, onde as leis de potência falham ao prever endurecimento infinito." }
          ]
        },
        {
          t: "Kocks–Mecking (θ vs σ−σy)",
          b: [
            { formula: "θ = dσ/dεₚ   ×   (σ − σy)", legenda: "Gráfico de Kocks–Mecking" },
            { p: "Diferente das fórmulas empíricas (que ligam σ a ε), Kocks–Mecking dá uma <b>representação gráfica da taxa de encruamento θ</b> em função da tensão de escoamento efetiva (σ − σy)." },
            { p: "θ é calculado numericamente dos dados por <b>diferenças centrais</b>. A forma da curva permite separar os <b>estágios</b> da deformação." },
            { formula: "σ − σy = α·M·G·b·√ρ", legenda: "Equação de Taylor" },
            { p: "A evolução da densidade de discordâncias ρ resulta da competição entre <b>armazenamento</b> (k₁√ρ) e <b>recuperação dinâmica</b> (−k₂ρ). Isso leva à previsão central: no <b>Estágio III</b>, θ decresce linearmente com a tensão." },
            { formula: "θ = θ₀·[1 − (σ−σy)/(σs−σy)]", legenda: "Estágio III (linear)" },
            { note: "Integrar essa relação linear resulta <b>exatamente na equação de Voce</b>. A estricção começa quando θ cai ao nível de σ (critério de Considère, θ = σ)." }
          ]
        },
        {
          t: "Temperatura e taxa de deformação",
          b: [
            { p: "<b>Baixas/intermediárias temperaturas</b>: domínio do <b>envelhecimento dinâmico por deformação (DSA)</b> — átomos intersticiais (C, N) ancoram e liberam discordâncias, gerando platôs/picos e <b>fluxo serrilhado</b>." },
            { p: "<b>Altas temperaturas</b>: domínio da <b>recuperação dinâmica</b> — deslizamento cruzado, escalada e aniquilação de discordâncias amaciam o material." },
            { list: [
              "<b>T &lt; 0,3·Tm</b>: encruamento clássico; ↑ dureza e escoamento, ↓ ductilidade, tensões residuais.",
              "<b>0,3 &lt; T &lt; 0,5·Tm</b>: recuperação dinâmica; formação de subgrãos; ganho de resistência com alguma perda.",
              "<b>T &gt; 0,5·Tm</b>: recristalização dinâmica; queda rápida da tensão de escoamento e dos parâmetros de encruamento."
            ]}
          ]
        },
        {
          t: "Comparação dos modelos",
          b: [
            { p: "Palaparti et al. avaliaram os modelos para um aço 9Cr–1Mo usando o algoritmo de <b>Levenberg–Marquardt</b> e o critério do <b>qui-quadrado (χ²)</b> — menor χ² = melhor ajuste." },
            { list: [
              "<b>Ludwik e Swift</b> superam Hollomon (χ² menor), mas ainda falham na transição escoamento→encruamento em altas deformações.",
              "<b>Ludwigson</b> é o mais preciso entre 300–793 K, graças à formulação híbrida — porém fica <b>instável em altas temperaturas (823–873 K)</b>, com constantes anômalas.",
              "<b>Voce</b> é robusto: descreve toda a faixa 300–873 K com um único formalismo e prevê a saturação da tensão."
            ]},
            { note: "A superioridade de Voce não é acidental — reflete a física da recuperação dinâmica, formalizada por Kocks–Mecking." }
          ]
        }
      ]
    },

    {
      id: "m2",
      icon: "lattice",
      titulo: "Estruturas Cristalinas e Fases",
      resumo: "Ferrita (CCC), Austenita (CFC), Martensita (TCC), Cementita, e as morfologias fina/grosseira da Perlita.",
      licoes: [
        {
          t: "Estruturas cristalinas do ferro",
          b: [
            { p: "O ferro muda de estrutura cristalina com a temperatura — a base para entender como os tratamentos térmicos alteram as propriedades." },
            { kv: [
              ["CCC", "cúbica de corpo centrado — ferrita (α)"],
              ["CFC", "cúbica de face centrada — austenita (γ)"],
              ["TCC", "tetragonal de corpo centrado — martensita"]
            ]}
          ]
        },
        {
          t: "Ferrita (α)",
          b: [
            { p: "Estrutura <b>CCC</b>. Fase <b>dúctil</b>, que confere excelente conformabilidade e soldabilidade. Mais presente em aços de baixo carbono." },
            { note: "É <b>ferromagnética</b> — indicativo útil para outros processamentos." }
          ]
        },
        {
          t: "Austenita (γ)",
          b: [
            { p: "Estrutura <b>CFC</b>, com <b>alta solubilidade de carbono</b>. Não é ferromagnética." },
            { p: "Tem <b>baixa resistência e dureza</b>, sendo dúctil e fácil de deformar. É a <b>fase inicial</b> de diversos tratamentos térmicos (têmpera, etc.)." }
          ]
        },
        {
          t: "Martensita",
          b: [
            { p: "Fase <b>metaestável</b>: ferro <b>supersaturado</b> de carbono, com estrutura <b>TCC</b>." },
            { p: "Forma-se por transformação <b>sem difusão</b> (adifusional) — o carbono não tem tempo de sair da estrutura. É <b>extremamente dura e frágil</b>, exigindo tratamento (revenido) para ser aplicada." }
          ]
        },
        {
          t: "Cementita (Fe₃C)",
          b: [
            { p: "Carbeto de ferro — composto intermetálico que se forma quando o limite de solubilidade do carbono na ferrita é excedido." },
            { p: "É uma fase <b>dura e frágil</b> que <b>aumenta a resistência mecânica</b>. É metaestável (tende a se decompor em ferro-α + grafita, mas de forma extremamente lenta à temperatura ambiente)." }
          ]
        },
        {
          t: "Perlita — fina × grosseira",
          b: [
            { p: "Microconstituinte <b>eutetóide</b> formado por <b>lamelas alternadas de ferrita e cementita</b> — combina a dureza da cementita com a ductilidade da ferrita." },
            { p: "O <b>espaçamento interlamelar</b> depende da taxa de resfriamento:" },
            { kv: [
              ["Perlita fina", "resfriamento rápido → lamelas próximas"],
              ["Perlita grosseira", "resfriamento lento → lamelas espaçadas"]
            ]},
            { note: "A perlita <b>fina</b> tem mais interfaces ferrita/cementita, que atuam como <b>obstáculos ao movimento das discordâncias</b> → maior resistência e dureza." }
          ]
        },
        {
          t: "Bainita e Esferoidita",
          b: [
            { p: "<b>Bainita</b>: forma-se em temperaturas intermediárias (entre perlita e martensita). Partículas de cementita em forma de agulhas dispersas em matriz ferrítica; resistência e tenacidade superiores à perlita. Origem <b>difusional-deslocativa</b> (mistura de difusão e cisalhamento)." },
            { p: "<b>Esferoidita</b>: microestrutura de cementita globulizada — citada entre os microconstituintes do sistema Fe–C." }
          ]
        }
      ]
    },

    {
      id: "m3",
      icon: "furnace",
      titulo: "Aço SAE 1045 e Tratamentos Térmicos",
      resumo: "Composição de médio carbono, diagrama TTT e a comparação normalização (ar) × recozimento pleno (forno).",
      licoes: [
        {
          t: "Aços carbono e classificação",
          b: [
            { p: "Aços carbono são ligas de ferro e carbono e correspondem a ~90% da produção global de aço. O <b>teor de carbono</b> dita boa parte do comportamento no processamento e em serviço." },
            { kv: [
              ["Baixo C", "0,008–0,30% — dúctil, soldável (aços doces)"],
              ["Médio C", "0,30–0,60% — equilíbrio resistência/ductilidade"],
              ["Alto C", "0,60–2,14% — duro, resistente ao desgaste"]
            ]},
            { note: "À medida que o carbono aumenta: ↑ dureza e resistência, ↓ ductilidade." }
          ]
        },
        {
          t: "O aço AISI/SAE 1045",
          b: [
            { p: "Aço de <b>médio carbono</b>, em posição estratégica entre os de baixo carbono (dúcteis) e os de alto carbono (duros) — combinação equilibrada de propriedades." },
            { p: "Microestrutura de <b>ferrita + perlita</b>. Ótimo custo-benefício, boa soldabilidade e usinabilidade. Tem <b>baixa temperabilidade</b> (aço carbono simples, sem elementos de liga que retardem a transformação)." },
            { note: "Aplicações: automotivo (componentes de motor, transmissão), construção civil, petróleo e gás, além de itens do cotidiano." }
          ]
        },
        {
          t: "Composição química",
          b: [
            { p: "Teor de carbono entre <b>0,42% e 0,50%</b> em peso." },
            { kv: [
              ["C — Carbono", "0,45%"],
              ["Mn — Manganês", "0,65%"],
              ["Si — Silício", "0,25%"],
              ["P — Fósforo", "0,025%"],
              ["S — Enxofre", "0,025%"],
              ["Fe — Ferro", "Balanço"]
            ]},
            { note: "Mn: desoxidante, melhora temperabilidade e refina a microestrutura. P e S: melhoram usinabilidade em pequenas quantidades, mas em excesso fragilizam e prejudicam a soldabilidade." }
          ]
        },
        {
          t: "Diagrama TTT",
          b: [
            { p: "O diagrama <b>Tempo–Temperatura–Transformação</b> funciona como um guia: indica por quanto tempo aquecer/resfriar para obter uma dada microestrutura, estimando início e fim das transformações." },
            { note: "Permite prever a microestrutura, selecionar as condições de resfriamento e prevenir defeitos (trincas, distorções, não-uniformidade de dureza)." }
          ]
        },
        {
          t: "Normalização",
          b: [
            { p: "Aquecimento acima de <b>850 °C por 30–60 min</b> (homogeneização da austenita) seguido de <b>resfriamento ao ar calmo</b> (100–1000 s)." },
            { p: "O maior <b>sub-resfriamento</b> da austenita reduz o espaçamento interlamelar → <b>perlita fina</b> + ferrita proeutetóide refinada. Resultado: aumento substancial de dureza e resistência." }
          ]
        },
        {
          t: "Recozimento pleno",
          b: [
            { p: "Aquecimento acima de <b>850 °C por 60–90 min</b>, com <b>resfriamento lento no forno</b> (taxa controlada de <b>1–2 °C/min</b> até 600 °C), depois ao ar." },
            { p: "A taxa lenta permite ampla <b>difusão do carbono</b> → lamelas espessas de cementita e grande espaçamento interlamelar (<b>perlita grosseira</b>) + grão ferrítico grande. Menor dureza, alta capacidade de deformação plástica." },
            { note: "Têmpera e revenido (água + revenido a 400 °C → martensita revenida) é citado, mas o estudo foca a comparação normalizado × recozido." }
          ]
        }
      ]
    },

    {
      id: "m4",
      icon: "beaker",
      titulo: "Metodologia de Ensaios",
      resumo: "Corpos de prova (ASTM E8/E8M-22), tração quase-estática, metalografia, dureza Vickers e quantificação de fases.",
      licoes: [
        {
          t: "Corpos de prova (ASTM E8/E8M-22)",
          b: [
            { p: "Material: tarugo cilíndrico de aço SAE 1045 (2 pol). Corpos de prova usinados conforme <b>ASTM E8/E8M-22</b>, <b>espécime tipo 2</b>." },
            { kv: [
              ["Diâmetro útil (d)", "6,25 mm"],
              ["Comprimento útil", "25 mm"],
              ["Área A₀", "≈ 30,68 mm²"]
            ]},
            { note: "Força máxima esperada Fmáx = σu·A₀. Caso crítico (temperado, σu=1000 MPa) → 30,68 kN, bem abaixo dos 100 kN da máquina Instron 5582 — valida a escolha do espécime." }
          ]
        },
        {
          t: "Ensaio de tração",
          b: [
            { p: "Máquina universal <b>Instron 5582</b>, garras hidráulicas <b>MTS 647</b>, extensômetro axial <b>634.31F-24</b>." },
            { p: "Regime <b>quase-estático</b> (ASTM E8/E8M-22):" },
            { kv: [
              ["Região elástica", "1,15 ± 0,25 MPa/s"],
              ["Região plástica", "taxa de deformação 0,008 ± 0,002 s⁻¹"]
            ]},
            { note: "O extensômetro é removido antes da estricção (proteção) — a partir daí a deformação passa a ser medida pelo travessão, gerando uma pequena descontinuidade na curva." }
          ]
        },
        {
          t: "Determinação do encruamento (ASTM E646-15)",
          b: [
            { p: "A região de encruamento é analisada na parte plástica, entre o <b>limite de escoamento</b> (método do <b>offset de 0,2%</b>, ASTM E8/E8M-22) e a <b>carga máxima</b> (início da estricção)." },
            { p: "Os dados verdadeiros são confrontados com <b>Hollomon, Ludwik e Voce</b> por <b>regressão não linear (mínimos quadrados)</b>. A taxa θ = dσ/dε é obtida por <b>diferenças centrais</b> para o gráfico de Kocks–Mecking." }
          ]
        },
        {
          t: "Preparação metalográfica",
          b: [
            { p: "Amostras cortadas transversalmente na região útil e preparadas:" },
            { list: [
              "Lixamento: granulações 220 → 400 → 600 → 800 → 1200.",
              "Polimento com pasta abrasiva.",
              "Ataque químico com <b>Nital 2%</b> por 10–15 s para revelar a microestrutura."
            ]}
          ]
        },
        {
          t: "Microscopia e quantificação de fases",
          b: [
            { p: "Microscopia óptica em diferentes aumentos; análise de imagens com <b>Fiji/ImageJ</b>." },
            { p: "Fração volumétrica por <b>contagem sistemática de pontos</b> (ASTM E562): malha de <b>6×6 (36 pontos)</b>, 2 campos por condição = <b>72 pontos</b>. Cada ponto é classificado como ferrita proeutetóide (regiões claras) ou perlita (regiões escuras/lamelares)." },
            { formula: "σ = S·(1 + e)   ·   ε = ln(1 + e)", legenda: "Conversão para valores verdadeiros" },
            { note: "S e e são tensão e deformação de engenharia; a conversão é válida até o ponto de estricção (carga máxima)." }
          ]
        }
      ]
    },

    {
      id: "m5",
      icon: "chart",
      titulo: "Análise de Resultados",
      resumo: "Normalização → 747 MPa (perlita fina) × Recozimento → 638 MPa (perlita grosseira). Dureza, frações e Kocks–Mecking.",
      licoes: [
        {
          t: "Microestruturas obtidas",
          b: [
            { p: "<b>Normalizado</b>: microestrutura refinada — colônias de <b>perlita fina</b> (lamelas não resolvidas em baixo aumento) delineadas por rede de ferrita proeutetóide." },
            { p: "<b>Recozido</b>: microestrutura visivelmente <b>mais grosseira</b> — grãos de ferrita maiores e perlita com lamelas já resolvidas na microscopia óptica (grande espaçamento interlamelar)." }
          ]
        },
        {
          t: "Frações de fases",
          b: [
            { tabela: {
              head: ["Condição", "Ferrita (%)", "Perlita (%)"],
              rows: [
                ["Normalizada", "26 ± 5", "74 ± 5"],
                ["Recozida", "35 ± 6", "65 ± 6"],
                ["Equilíbrio (alavanca)", "≈ 42", "≈ 58"]
              ]
            }},
            { note: "O maior sub-resfriamento da normalização desloca a composição eutetóide efetiva, reduzindo a ferrita proeutetóide e aumentando a fração de perlita. A perlita normalizada é, portanto, mais fina <i>e</i> mais abundante." }
          ]
        },
        {
          t: "Dureza",
          b: [
            { tabela: {
              head: ["Parâmetro", "Recozido", "Normalizado"],
              rows: [
                ["Microdureza (HV)", "187,71", "209,52"],
                ["Rockwell B (HRB)", "86,3", "91,1"],
                ["Brinell típica (HB)", "178", "199"],
                ["Perlita", "Grosseira", "Fina"],
                ["Grão", "Grosseiro", "Refinado"]
              ]
            }},
            { note: "Aumento de dureza de ~12% (187,7 → 209,5 HV), coerente com a redução do espaçamento interlamelar e do tamanho de grão (Hall-Petch)." }
          ]
        },
        {
          t: "Resistência mecânica",
          b: [
            { tabela: {
              head: ["Amostra", "LRT (MPa)", "σ verd. (MPa)"],
              rows: [
                ["Normalizado", "747,12", "≈ 1124"],
                ["Recozido", "638,53", "≈ 957"]
              ]
            }},
            { p: "A normalização elevou o LRT de ~638 para ~747 MPa. Ambas as condições mantiveram alongamentos aparentes em torno de 60% — a ductilidade global não foi severamente penalizada pelo refinamento." },
            { note: "Os alongamentos são <b>aparentes</b>: após remover o extensômetro, a deformação passou a ser medida pelo travessão (inclui a flexibilidade da máquina). A comparação entre condições permanece válida, pois ambas foram medidas de forma idêntica." }
          ]
        },
        {
          t: "Modelos de encruamento",
          b: [
            { p: "Ao ajustar a região plástica, o coeficiente de resistência <b>K é maior no normalizado</b> — as lamelas finas de cementita reduzem o caminho livre médio das discordâncias." },
            { p: "O <b>modelo de Voce</b> foi o mais adequado para o regime de altas deformações, por introduzir a <b>tensão de saturação</b> e capturar a estabilização do encruamento onde Hollomon/Ludwik preveriam endurecimento infinito." },
            { note: "Consistente com Palaparti et al. (9Cr–1Mo), onde Voce apresentou os menores χ² por representar a saturação da tensão." }
          ]
        },
        {
          t: "Kocks–Mecking: Estágios III e IV",
          b: [
            { p: "Entre ~150 e 800 MPa de tensão efetiva, θ cai monotonicamente (<b>Estágio III</b>), com a curva do normalizado <b>acima</b> da recozida em toda a faixa." },
            { p: "Entre 800–900 MPa a inclinação do normalizado diminui, formando um patamar (<b>Estágio IV</b>) antes da estricção; o recozido atinge esse regime em tensões efetivas menores." },
            { note: "No normalizado, o menor caminho livre médio eleva o coeficiente de armazenamento k₁ (e portanto θ₀ e σs). O acúmulo de discordâncias geometricamente necessárias nas interfaces ferrita/cementita gera <b>back stress</b>, intensificando o encruamento inicial." }
          ]
        },
        {
          t: "Conclusões",
          b: [
            { list: [
              "Normalização e recozimento produziram ferrita proeutetóide + perlita com morfologias distintas (fina/abundante × grosseira).",
              "O refinamento elevou dureza (209,5 × 187,7 HV) e resistência (747 × 638,5 MPa) sem penalizar o alongamento aparente.",
              "Voce descreveu melhor as altas deformações; Hollomon e Ludwik só trechos limitados.",
              "Kocks–Mecking evidenciou os Estágios III e IV; o normalizado teve θ e σs superiores.",
              "Controlar a cinética de resfriamento é a chave para ajustar o compromisso resistência × encruamento."
            ]}
          ]
        }
      ]
    }
  ],

  /* --------------------------------------------------------------------------
   *  FLASHCARDS  →  { cat, id, front, back }
   * ------------------------------------------------------------------------*/
  flashcards: [
    { cat:"m1", front:"O que é encruamento (work hardening)?", back:"Endurecimento de um metal dúctil por deformação plástica a frio: o acúmulo de discordâncias, que se repelem, dificulta o movimento umas das outras, exigindo tensões crescentes." },
    { cat:"m1", front:"Fórmula de Hollomon", back:"σ = K·εⁿ — lei de potência simples. K = coef. de resistência; n = expoente de encruamento. Trata escoamento e encruamento como processo único." },
    { cat:"m1", front:"Fórmula de Ludwik e o que ela corrige", back:"σ = σ₀ + K·εⁿ. O termo σ₀ (escoamento inicial) corrige o desvio positivo de tensão em baixas deformações; útil para aços com ponto de escoamento definido." },
    { cat:"m1", front:"Fórmula de Swift", back:"σ = K·(ε₀ + εᵥ)ⁿ. Incorpora o histórico mecânico (pré-deformação ε₀); relevante para materiais processados termomecanicamente." },
    { cat:"m1", front:"Fórmula de Ludwigson e sua aplicação", back:"σ = K₁εⁿ¹ + exp(K₂ + n₂ε). Híbrida (potência + exponencial); ótima para metais CFC de baixa energia de falha de empilhamento e a mais precisa entre 300–793 K." },
    { cat:"m1", front:"Fórmula de Voce", back:"σ = σs − (σs − σᵢ)·exp(−nᵥ·ε). Introduz a tensão de saturação σs; descreve a diminuição da taxa de encruamento em altas deformações." },
    { cat:"m1", front:"Por que Voce é superior em altas deformações?", back:"Prevê a SATURAÇÃO da tensão (recuperação/recristalização dinâmica) com um único formalismo em toda a faixa de temperatura, enquanto Hollomon/Ludwik preveriam endurecimento infinito." },
    { cat:"m1", front:"O que o gráfico de Kocks–Mecking representa?", back:"A taxa de encruamento θ = dσ/dεₚ em função da tensão efetiva (σ − σy). Permite identificar os estágios de deformação (III e IV)." },
    { cat:"m1", front:"Equação de Taylor", back:"σ − σy = α·M·G·b·√ρ. Liga a tensão de escoamento efetiva à densidade de discordâncias ρ (α≈0,2–0,5; M=fator de Taylor; G=módulo de cisalhamento; b=vetor de Burgers)." },
    { cat:"m1", front:"Critério de Considère", back:"A estricção (pescoço) começa quando a taxa de encruamento cai ao nível da tensão verdadeira: θ = σ." },
    { cat:"m2", front:"Ferrita (α): estrutura e caráter", back:"CCC (cúbica de corpo centrado); fase dúctil, conformável, soldável e ferromagnética. Predomina em baixo carbono." },
    { cat:"m2", front:"Austenita (γ): estrutura e caráter", back:"CFC (cúbica de face centrada); alta solubilidade de C, não-ferromagnética, mole e dúctil. Fase inicial de tratamentos térmicos." },
    { cat:"m2", front:"Martensita: estrutura e formação", back:"TCC (tetragonal de corpo centrado); ferro supersaturado de C por transformação SEM difusão. Extremamente dura e frágil." },
    { cat:"m2", front:"Cementita (Fe₃C)", back:"Carbeto de ferro intermetálico, dura e frágil; forma-se ao exceder a solubilidade do C na ferrita. Aumenta a resistência; metaestável." },
    { cat:"m2", front:"Perlita: o que é?", back:"Microconstituinte eutetóide de lamelas alternadas de ferrita e cementita — une a dureza da cementita à ductilidade da ferrita." },
    { cat:"m2", front:"Perlita fina × grosseira", back:"Fina = resfriamento rápido, lamelas próximas, muitas interfaces → mais resistente. Grosseira = resfriamento lento, grande espaçamento interlamelar → mais mole." },
    { cat:"m2", front:"Bainita", back:"Forma-se em T intermediária (entre perlita e martensita); agulhas de cementita em matriz ferrítica; resistência/tenacidade superiores à perlita. Mecanismo difusional-deslocativo." },
    { cat:"m3", front:"Faixa de carbono do aço 1045", back:"0,42% a 0,50% de C em peso (aço de MÉDIO carbono; composição nominal ~0,45% C)." },
    { cat:"m3", front:"Composição do SAE 1045", back:"C 0,45% · Mn 0,65% · Si 0,25% · P 0,025% · S 0,025% · Fe balanço. Mn refina e melhora temperabilidade; P/S melhoram usinabilidade mas fragilizam em excesso." },
    { cat:"m3", front:"Normalização: como e o que forma", back:"Austenitizar >850 °C (30–60 min) + resfriar ao AR calmo (100–1000 s). Maior sub-resfriamento → perlita FINA + ferrita refinada → maior dureza/resistência." },
    { cat:"m3", front:"Recozimento pleno: como e o que forma", back:"Austenitizar >850 °C (60–90 min) + resfriar LENTO no forno (1–2 °C/min até 600 °C). Difusão extensa → perlita GROSSEIRA + grão grande → menor dureza." },
    { cat:"m3", front:"Para que serve o diagrama TTT?", back:"Tempo–Temperatura–Transformação: guia de aquecimento/resfriamento para prever e obter a microestrutura desejada, estimando início e fim das transformações." },
    { cat:"m4", front:"Espécime tipo 2 (ASTM E8/E8M-22)", back:"d = 6,25 mm; comprimento útil = 25 mm; A₀ ≈ 30,68 mm². Ensaiado na Instron 5582 (100 kN)." },
    { cat:"m4", front:"Parâmetros do ensaio de tração", back:"Regime quase-estático: elástico a 1,15 ± 0,25 MPa/s; plástico a taxa de deformação 0,008 ± 0,002 s⁻¹. Extensômetro removido antes da estricção." },
    { cat:"m4", front:"Ataque metalográfico usado", back:"Nital 2% por 10–15 s, após lixamento 220→1200 e polimento. Revela a microestrutura para microscopia óptica." },
    { cat:"m4", front:"Quantificação de fases (ASTM E562)", back:"Contagem sistemática de pontos: malha 6×6 (36 pts) × 2 campos = 72 pontos por condição, classificados como ferrita (claro) ou perlita (escuro). Software Fiji/ImageJ." },
    { cat:"m4", front:"Conversão para valores verdadeiros", back:"σ = S·(1+e) e ε = ln(1+e), onde S e e são engenharia. Válida até a estricção (carga máxima)." },
    { cat:"m5", front:"LRT: normalizado × recozido", back:"Normalizado ≈ 747 MPa (perlita fina) × Recozido ≈ 638,5 MPa (perlita grosseira). Verdadeiras: ~1124 × ~957 MPa." },
    { cat:"m5", front:"Dureza: normalizado × recozido", back:"Normalizado 209,52 HV × Recozido 187,71 HV (~+12%). Também 91,1 × 86,3 HRB." },
    { cat:"m5", front:"Frações de fases medidas", back:"Normalizado: 26±5% ferrita / 74±5% perlita. Recozido: 35±6% ferrita / 65±6% perlita. Equilíbrio (alavanca): ~42/58." },
    { cat:"m5", front:"Leitura microestrutural do gráfico K–M", back:"O normalizado fica acima do recozido: menor caminho livre médio → maior k₁, θ₀ e σs. Back stress das discordâncias geometricamente necessárias nas interfaces ferrita/cementita." }
  ],

  /* --------------------------------------------------------------------------
   *  QUIZ  →  { cat, q, options[], correct(index), justify }
   * ------------------------------------------------------------------------*/
  quiz: [
    {
      cat:"m1",
      q:"Qual modelo introduz o conceito de tensão de saturação, sendo o mais adequado para descrever o encruamento em altas deformações?",
      options:["Hollomon","Ludwik","Voce","Swift"],
      correct:2,
      justify:"Voce (σ = σs − (σs−σᵢ)·exp(−nᵥε)) prevê a saturação da tensão associada à recuperação dinâmica. As leis de potência (Hollomon/Ludwik) preveriam endurecimento infinito e só descrevem trechos limitados da curva."
    },
    {
      cat:"m1",
      q:"A equação de Hollomon σ = K·εⁿ tem como principal vantagem — e limitação:",
      options:[
        "Sua simplicidade matemática, pois trata escoamento e encruamento como um único processo contínuo",
        "Incluir um termo exponencial para baixas deformações",
        "Considerar a pré-deformação do material",
        "Prever a saturação da tensão"
      ],
      correct:0,
      justify:"A simplicidade da lei de potência é vantagem e limitação: o escoamento e o encruamento são governados pela mesma lei, ignorando transições e a saturação real em altas deformações."
    },
    {
      cat:"m1",
      q:"No gráfico de Kocks–Mecking, o que é representado nos eixos?",
      options:[
        "Tensão de engenharia × deformação de engenharia",
        "Taxa de encruamento θ = dσ/dεₚ × tensão efetiva (σ − σy)",
        "Dureza × fração de perlita",
        "Temperatura × tempo"
      ],
      correct:1,
      justify:"Kocks–Mecking é uma representação gráfica da taxa de encruamento θ (obtida por diferenças centrais) em função da tensão de escoamento efetiva (σ − σy), o que permite separar os estágios III e IV."
    },
    {
      cat:"m1",
      q:"Segundo o critério de Considère, a estricção (pescoço) tem início quando:",
      options:["θ = 0","σ = σy","θ = σ","ε = n"],
      correct:2,
      justify:"A instabilidade plástica (estricção) começa quando a taxa de encruamento cai ao nível da tensão verdadeira: θ = σ. No normalizado, o Estágio IV prolongado adia esse cruzamento."
    },
    {
      cat:"m1",
      q:"Qual modelo é HÍBRIDO (lei de potência + termo exponencial), indicado para metais CFC de baixa energia de falha de empilhamento?",
      options:["Voce","Ludwigson","Hollomon","Ludwik"],
      correct:1,
      justify:"Ludwigson (σ = K₁εⁿ¹ + exp(K₂+n₂ε)) combina o termo de potência, que domina em altas deformações, com o exponencial, que captura o desvio em baixas deformações — sendo o mais preciso entre 300–793 K."
    },
    {
      cat:"m2",
      q:"Qual fase possui estrutura CCC, é dúctil e ferromagnética?",
      options:["Austenita","Cementita","Ferrita","Martensita"],
      correct:2,
      justify:"A ferrita (α) tem estrutura cúbica de corpo centrado (CCC), é dúctil, conformável, soldável e ferromagnética — predominante em aços de baixo carbono."
    },
    {
      cat:"m2",
      q:"A martensita se caracteriza por:",
      options:[
        "Estrutura CFC formada por difusão lenta do carbono",
        "Estrutura TCC formada SEM difusão, extremamente dura e frágil",
        "Lamelas alternadas de ferrita e cementita",
        "Ser a fase mais dúctil do aço"
      ],
      correct:1,
      justify:"A martensita é ferro supersaturado de carbono com estrutura tetragonal de corpo centrado (TCC), formada por transformação adifusional (sem tempo para o C se difundir). É extremamente dura e frágil."
    },
    {
      cat:"m2",
      q:"Por que a perlita FINA confere maior resistência que a grosseira?",
      options:[
        "Porque tem mais carbono total",
        "Porque suas muitas interfaces ferrita/cementita atuam como obstáculos às discordâncias",
        "Porque a cementita se dissolve",
        "Porque é formada por resfriamento lento"
      ],
      correct:1,
      justify:"O resfriamento rápido gera menor espaçamento interlamelar (perlita fina). O maior número de interfaces ferrita/cementita reduz o caminho livre médio das discordâncias, exigindo maior tensão para escoar."
    },
    {
      cat:"m2",
      q:"A cementita (Fe₃C) é melhor descrita como uma fase:",
      options:[
        "Mole e dúctil que absorve deformação",
        "Dura e frágil que aumenta a resistência mecânica",
        "Não-ferromagnética e mole",
        "Estável que nunca se decompõe"
      ],
      correct:1,
      justify:"A cementita é um carbeto de ferro (composto intermetálico) dura e frágil, que se forma ao exceder a solubilidade do C na ferrita e contribui para o aumento da resistência mecânica; é metaestável."
    },
    {
      cat:"m3",
      q:"O aço SAE 1045 é classificado como aço de:",
      options:[
        "Baixo carbono (0,008–0,30% C)",
        "Médio carbono (0,30–0,60% C)",
        "Alto carbono (0,60–2,14% C)",
        "Aço-liga inoxidável"
      ],
      correct:1,
      justify:"Com ~0,45% C (faixa 0,42–0,50%), o 1045 é um aço de MÉDIO carbono, equilibrando resistência e ductilidade, com microestrutura de ferrita + perlita."
    },
    {
      cat:"m3",
      q:"Qual a diferença central na cinética de resfriamento entre normalização e recozimento pleno?",
      options:[
        "Normalização resfria ao ar calmo; recozimento resfria lentamente no forno (1–2 °C/min)",
        "Ambos resfriam em água",
        "Normalização resfria no forno; recozimento resfria em água",
        "Não há diferença de resfriamento, só de temperatura"
      ],
      correct:0,
      justify:"A normalização usa resfriamento ao ar calmo (maior sub-resfriamento → perlita fina); o recozimento pleno usa resfriamento lento no forno (1–2 °C/min), permitindo ampla difusão do C → perlita grosseira."
    },
    {
      cat:"m3",
      q:"O manganês (0,65%) no aço 1045 atua principalmente como:",
      options:[
        "Elemento que reduz a resistência",
        "Desoxidante, melhorando a temperabilidade e refinando a microestrutura",
        "Fragilizante em qualquer teor",
        "Estabilizador da ferrita apenas"
      ],
      correct:1,
      justify:"O Mn atua como desoxidante na fabricação, melhora a temperabilidade e contribui para o refinamento da microestrutura. Já P e S melhoram usinabilidade em pequenas quantidades, mas fragilizam em excesso."
    },
    {
      cat:"m4",
      q:"Qual norma e espécime foram usados para os corpos de prova de tração?",
      options:[
        "ASTM E562, malha 6×6",
        "ASTM E646-15, offset 0,2%",
        "ASTM E8/E8M-22, espécime tipo 2 (d=6,25 mm; L=25 mm)",
        "ASTM E23, corpo Charpy"
      ],
      correct:2,
      justify:"Os corpos de prova seguem a ASTM E8/E8M-22, espécime tipo 2 (d = 6,25 mm; comprimento útil 25 mm; A₀ ≈ 30,68 mm²), ensaiados na Instron 5582 (100 kN)."
    },
    {
      cat:"m4",
      q:"A quantificação das fases por contagem de pontos (ASTM E562) usou:",
      options:[
        "Uma malha 6×6 (36 pontos), 2 campos por condição = 72 pontos",
        "Difração de raios X",
        "Apenas medições de dureza",
        "Uma única imagem de MEV"
      ],
      correct:0,
      justify:"Foi sobreposta uma malha regular de 6×6 (36 pontos) sobre cada micrografia, com 2 campos por condição, totalizando 72 pontos, classificados como ferrita proeutetóide (claro) ou perlita (escuro)."
    },
    {
      cat:"m4",
      q:"Como a deformação verdadeira ε é obtida a partir da deformação de engenharia e?",
      options:["ε = e²","ε = S·(1+e)","ε = ln(1 + e)","ε = e / (1 − e)"],
      correct:2,
      justify:"A deformação verdadeira é ε = ln(1 + e) e a tensão verdadeira é σ = S·(1 + e). A conversão é válida até o ponto de estricção (carga máxima)."
    },
    {
      cat:"m5",
      q:"Quais Limites de Resistência à Tração foram obtidos?",
      options:[
        "Normalizado ≈ 638 MPa; Recozido ≈ 747 MPa",
        "Normalizado ≈ 747 MPa; Recozido ≈ 638 MPa",
        "Ambos ≈ 1000 MPa",
        "Normalizado ≈ 565 MPa; Recozido ≈ 500 MPa"
      ],
      correct:1,
      justify:"A normalização elevou o LRT a ≈ 747 MPa (perlita fina), enquanto o recozimento resultou em ≈ 638,5 MPa (perlita grosseira, maior espaçamento interlamelar). Em valores verdadeiros: ~1124 × ~957 MPa."
    },
    {
      cat:"m5",
      q:"No gráfico de Kocks–Mecking, por que a curva do normalizado fica ACIMA da recozida?",
      options:[
        "Porque tem menos carbono",
        "Porque o menor caminho livre médio eleva k₁, θ₀ e σs, com forte acúmulo de discordâncias nas interfaces ferrita/cementita",
        "Porque foi resfriado no forno",
        "Por causa de erro experimental"
      ],
      correct:1,
      justify:"A microestrutura refinada (perlita fina) impõe menor caminho livre médio: as discordâncias se acumulam rapidamente nas interfaces ferrita/cementita, gerando back stress (discordâncias geometricamente necessárias) e elevando a taxa de encruamento inicial θ₀ e a saturação σs."
    },
    {
      cat:"m5",
      q:"Apesar do aumento de resistência com a normalização, o que ocorreu com o alongamento?",
      options:[
        "Caiu drasticamente para menos de 10%",
        "Manteve-se em torno de 60% (aparente) — a ductilidade global não foi severamente penalizada",
        "Subiu para mais de 90%",
        "Não pôde ser medido"
      ],
      correct:1,
      justify:"Ambas as condições retiveram alongamentos aparentes em torno de 60%, mostrando que o refinamento microestrutural aumentou a resistência sem penalizar severamente a ductilidade. (Os valores são aparentes, medidos pelo travessão após remoção do extensômetro.)"
    }
  ],

  /* --------------------------------------------------------------------------
   *  LABORATÓRIO DE GRÁFICOS — parâmetros reconstruídos dos valores reportados
   *  no estudo, para fins DIDÁTICOS de comparação entre modelos.
   *  Ancoragem: σ verdadeira no LRT (Normalizado ≈1124 MPa, Recozido ≈957 MPa),
   *  ε verdadeira no LRT ≈ ln(1+0,505)=0,409 e ln(1+0,500)=0,405.
   * ------------------------------------------------------------------------*/
  lab: {
    nota: "Curvas reconstruídas a partir dos parâmetros e pontos reportados no estudo (σ e ε verdadeiras no LRT, dureza e frações de fase), para comparação didática entre os modelos. Não substituem os dados brutos do ensaio.",
    normalizado: {
      cor: "#FF7A2E",
      // Voce: σ = σs − (σs − σi)·exp(−nv·ε)
      voce:     { si: 380, ss: 1234, nv: 5.0 },
      hollomon: { K: 1290, n: 0.185 },   // σ = K·εⁿ
      ludwik:   { s0: 300, K: 1050, n: 0.30 }, // σ = σ0 + K·εⁿ
      epsUTS: 0.409, sigmaUTS: 1124, sigmaY: 380,
      // Kocks–Mecking: θ = nv·(σs − σ) ; linear em (σ−σy)
      km: { theta0: 4270, sxEff: 854, stageIV_x: 900 }
    },
    recozido: {
      cor: "#3FA7E0",
      voce:     { si: 320, ss: 1054, nv: 5.0 },
      hollomon: { K: 1080, n: 0.185 },
      ludwik:   { s0: 250, K: 900, n: 0.30 },
      epsUTS: 0.405, sigmaUTS: 957, sigmaY: 320,
      km: { theta0: 3670, sxEff: 734, stageIV_x: 760 }
    }
  }
};

if (typeof module !== "undefined") module.exports = APP;
