# MicroAço 1045 🔥❄️

Aplicativo de **microlearning** para revisar, testar e consolidar o conhecimento do Trabalho de Graduação **"Influência de Tratamentos Térmicos na Microestrutura e no Endurecimento por Deformação do Aço 1045"** (Rafael Guerra Vila Serrat · Orientadora Prof.ª Dr.ª Erika Fernanda Prados · UFABC / CECS — Engenharia de Materiais, Santo André 2026).

Todo o conteúdo deriva **estritamente** do documento original. O app é um web app offline (PWA) que também pode ser empacotado como APK, seguindo o mesmo padrão do repositório (pasta servível + WebView).

## ▶️ Como rodar

```bash
# qualquer servidor estático a partir desta pasta:
cd aco1045
python3 -m http.server 8080
# abra http://localhost:8080
```

Ou simplesmente abra `index.html`. Funciona **100% offline** (service worker + `localStorage` para progresso).

---

## 1. Arquitetura de informação (mapa de telas)

Navegação principal por **5 abas inferiores** (padrão mobile de microlearning), com um **menu** (drawer) para telas de apoio.

```
MicroAço 1045
│
├─ [Aba] Início (dashboard)
│    • Progresso geral das trilhas (%)
│    • Destaque de resultado: 747 MPa (Normalizado) × 638 MPa (Recozido)
│    • Cartões dos 5 módulos com progresso individual → Módulo
│    • Flashcard do dia → Flashcards
│    • Atalhos: Quiz relâmpago, Laboratório
│
├─ [Aba] Trilhas — RESUMOS RÁPIDOS
│    └─ Módulo (lista de micro-lições + progresso)
│         └─ Leitor de lição (stepper, "anterior/próxima", CTA p/ Quiz)
│    ├─ M1 · Fundamentos do Endurecimento por Deformação   (8 lições)
│    ├─ M2 · Estruturas Cristalinas e Fases                (7 lições)
│    ├─ M3 · Aço SAE 1045 e Tratamentos Térmicos           (6 lições)
│    ├─ M4 · Metodologia de Ensaios                        (5 lições)
│    └─ M5 · Análise de Resultados                         (7 lições)
│
├─ [Aba] Flashcards — DECK DE MEMORIZAÇÃO
│    • Seletor de baralho: Todos / M1…M5
│    └─ Cartão com flip 3D (frente = pergunta, verso = resposta)
│
├─ [Aba] Quiz — QUIZ DE CONHECIMENTO
│    • Seleção: Simulado misto (banco completo) ou por módulo
│    └─ Questão múltipla escolha → feedback com JUSTIFICATIVA → Resultado (anel %)
│
├─ [Aba] Laboratório — LABORATÓRIO VIRTUAL DE GRÁFICOS
│    • Alternador: Tensão–Deformação Verdadeira ⇄ Kocks–Mecking
│    • Curva σ×ε verdadeira: modelos Voce / Hollomon / Ludwik (Norm × Rec),
│      + botão "estender eixo" (saturação de Voce × endurecimento contínuo das leis de potência)
│    • Gráfico Kocks–Mecking: θ × (σ−σy) com Estágios III e IV
│    • Painel de dados (LRT, σ verdadeira, dureza)
│
└─ [Menu] 
     ├─ Glossário (termos-chave)
     ├─ Sobre o estudo (autor, orientadora, legenda de fases/cores)
     └─ Reiniciar progresso
```

**Fluxos de progressão:** cada lição lida é marcada como concluída (barra de progresso por módulo e geral); o quiz guarda a melhor pontuação por módulo; tudo persiste em `localStorage`.

---

## 2. Paleta de cores — metalurgia & diagrama de fases

A paleta usa o **contraste térmico** do estudo como metáfora central: laranja de **aço incandescente** para a condição **Normalizada** (resfriamento ao ar, perlita fina, mais resistente) e azul de **têmpera/resfriamento** para a condição **Recozida** — sobre uma base de **grafite/aço**. As cores de fase espelham um diagrama de fases.

### Base (grafite / aço)
| Token | Hex | Uso |
|---|---|---|
| Grafite | `#0F1216` | fundo do app |
| Aço 900 | `#151A21` | superfície |
| Aço 800 | `#1B222C` | cartões |
| Aço 700 | `#232C38` | elementos elevados |
| Aço 600 / linha | `#2E3947` / `#313d4d` | bordas |

### Acentos (incandescência / têmpera)
| Token | Hex | Significado |
|---|---|---|
| **Forge** (laranja aço fundido) | `#FF7A2E` | acento primário · **Normalizado** · CTAs |
| Forge claro | `#FF9A4D` | gradientes |
| Forge profundo | `#E0561A` | gradientes / brilho |
| **Quench** (azul têmpera) | `#3FA7E0` | acento secundário · **Recozido** · info |
| Quench claro | `#63C0F0` | gradientes |

### Cores de fase (legenda de microestrutura)
| Fase | Hex | Característica |
|---|---|---|
| Ferrita (α) | `#8FB8DE` | CCC, dúctil |
| Austenita (γ) | `#2DD4A7` | CFC |
| Martensita | `#E5484D` | TCC, dura e frágil |
| Cementita / Perlita | `#E3B341` | dura |

### Texto & estados
`#EDF1F6` (texto) · `#AAB6C6` (suave) · `#6F7C8D` (fraco) · `#3FB27F` (acerto) · `#E5484D` (erro).

> Mnemônico embutido: **normalização = ar (mais “quente/rápido” → laranja)** vs **recozimento = forno lento (→ azul frio)**. As duas cores identificam consistentemente as condições em todo o app e nos gráficos.

---

## 3. Módulos de estudo (Resumos Rápidos)

1. **Fundamentos do Endurecimento por Deformação** — encruamento; curva σ×ε; Hollomon, Ludwik, Swift, Ludwigson, Voce; Kocks–Mecking (Taylor, k₁√ρ − k₂ρ, Estágio III linear → Voce, Considère); temperatura/DSA/recuperação; comparação por χ² (Palaparti).
2. **Estruturas Cristalinas e Fases** — CCC/CFC/TCC; Ferrita (α), Austenita (γ), Martensita, Cementita (Fe₃C), Perlita fina×grosseira, Bainita/Esferoidita.
3. **Aço SAE 1045 e Tratamentos Térmicos** — aços carbono; médio carbono; composição (C 0,45 · Mn 0,65 · Si 0,25 · P/S 0,025); diagrama TTT; **normalização** (ar calmo → perlita fina) × **recozimento pleno** (forno 1–2 °C/min → perlita grosseira).
4. **Metodologia de Ensaios** — ASTM E8/E8M-22 (espécime tipo 2, d 6,25 mm, A₀ 30,68 mm²); tração quase-estática (Instron 5582); ASTM E646-15 / offset 0,2%; metalografia (Nital 2%); microscopia óptica + Fiji/ImageJ; quantificação ASTM E562 (malha 6×6, 72 pontos); conversão verdadeira σ=S(1+e), ε=ln(1+e).
5. **Análise de Resultados** — microestruturas; frações (26/74 × 35/65 %); dureza (209,5 × 187,7 HV); resistência (747 × 638,5 MPa); modelos (Voce superior); Kocks–Mecking (Estágios III/IV, θ₀ e σs maiores no normalizado); conclusões.

---

## 4. Exemplos de Flashcards

O deck completo (31 cartões) está em [`js/data.js`](js/data.js) → `APP.flashcards`. Amostras:

| Frente (pergunta) | Verso (resposta) |
|---|---|
| Fórmula de Voce | `σ = σs − (σs − σᵢ)·exp(−nᵥ·ε)` — introduz a tensão de saturação σs; descreve a queda da taxa de encruamento em altas deformações. |
| Por que Voce é superior em altas deformações? | Prevê a **saturação** (recuperação/recristalização dinâmica) com um único formalismo em toda a faixa de T, enquanto Hollomon/Ludwik preveriam endurecimento infinito. |
| Ferrita (α): estrutura e caráter | CCC; dúctil, conformável, soldável e ferromagnética; predomina em baixo carbono. |
| Martensita: estrutura e formação | TCC; ferro supersaturado de C por transformação **sem difusão**; extremamente dura e frágil. |
| Perlita fina × grosseira | Fina = resfriamento rápido, muitas interfaces → mais resistente. Grosseira = resfriamento lento, grande espaçamento → mais mole. |
| Normalização: como e o que forma | Austenitizar >850 °C + resfriar ao **ar** → perlita **fina** + ferrita refinada → maior dureza. |
| LRT: normalizado × recozido | ≈ 747 MPa × ≈ 638,5 MPa (verdadeiras ~1124 × ~957 MPa). |
| Critério de Considère | A estricção começa quando θ = σ (taxa de encruamento = tensão verdadeira). |

Cobertura: **fórmulas** (Hollomon, Ludwik, Swift, Ludwigson, Voce, Taylor), **propriedades das microestruturas** (fases, perlita), **tratamentos**, **metodologia** e **resultados numéricos**.

---

## 5. Perguntas do Quiz

Banco completo (18 questões) em [`js/data.js`](js/data.js) → `APP.quiz`, cada uma com **justificativa** baseada no comportamento mecânico. Exemplos:

**Q. Qual modelo introduz a tensão de saturação, sendo o mais adequado em altas deformações?**
Hollomon · Ludwik · **Voce ✓** · Swift
> *Voce prevê a saturação associada à recuperação dinâmica; as leis de potência preveriam endurecimento infinito e só descrevem trechos limitados.*

**Q. Por que a perlita FINA confere maior resistência que a grosseira?**
Mais carbono total · **Suas muitas interfaces ferrita/cementita atuam como obstáculos às discordâncias ✓** · A cementita se dissolve · É formada por resfriamento lento
> *Menor espaçamento interlamelar → menor caminho livre médio das discordâncias → maior tensão para escoar.*

**Q. Quais LRT foram obtidos?**
**Normalizado ≈ 747 / Recozido ≈ 638 MPa ✓** *(entre outras alternativas)*
> *A normalização (perlita fina) elevou o LRT; o recozimento (perlita grosseira, maior espaçamento interlamelar) ficou abaixo.*

**Q. No gráfico de Kocks–Mecking, por que a curva do normalizado fica acima da recozida?**
> *O menor caminho livre médio eleva k₁, θ₀ e σs; o acúmulo de discordâncias geometricamente necessárias nas interfaces ferrita/cementita gera back stress.*

Distribuição: M1 (5) · M2 (4) · M3 (3) · M4 (3) · M5 (3).

---

## 6. Laboratório Virtual de Gráficos — nota metodológica

As curvas são **reconstruídas a partir dos parâmetros e pontos reportados no estudo** (σ e ε verdadeiras no LRT: ~1124 MPa @ ε≈0,41 para o normalizado e ~957 MPa @ ε≈0,40 para o recozido; dureza; frações de fase), para **comparação didática entre modelos** — não substituem os dados brutos do ensaio.

- **Tensão–Deformação verdadeira:** ajustes de **Voce** (σs, σᵢ, nᵥ), **Hollomon** (K, n) e **Ludwik** (σ₀, K, n) para as condições Normalizada e Recozida, com o ponto experimental de LRT anotado. O modo "estender eixo" ilustra o ponto central do estudo: Voce **satura**, enquanto as leis de potência seguem subindo.
- **Kocks–Mecking:** θ × (σ−σy) com o **Estágio III** linear decrescente e o **Estágio IV** (patamar); a curva do normalizado permanece acima (maior θ₀ e σs), coerente com a discussão do trabalho.

Parâmetros em [`js/data.js`](js/data.js) → `APP.lab`.

---

## 7. Estrutura de arquivos

```
aco1045/
├─ index.html               # shell (appbar, abas, drawer)
├─ css/style.css            # paleta metalúrgica + componentes
├─ js/
│   ├─ data.js              # TODO o conteúdo (módulos, flashcards, quiz, lab)
│   ├─ app.js               # navegação, views, flashcards, quiz, progresso
│   └─ lab.js               # gráficos (canvas): σ×ε verdadeira e Kocks–Mecking
├─ manifest.webmanifest     # PWA
├─ sw.js                    # service worker (offline)
└─ icons/icon.svg           # ícone (célula CCC + curva incandescente)
```

## ⚠️ Aviso

Ferramenta educacional de revisão. Todo o conteúdo é derivado do Trabalho de Graduação citado; os valores numéricos das curvas do Laboratório são reconstruções didáticas a partir dos resultados reportados.
