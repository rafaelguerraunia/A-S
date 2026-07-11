# EspectroApp: Química Analítica 🌈🧪

Aplicativo Android educacional para estudantes de graduação em Química. Ensina **Espectroanalítica Molecular e Atômica** — métodos ópticos, espectrofotometria UV-Vis, calibração instrumental e preparo de amostras — com aulas resumidas, flashcards, calculadoras interativas e quizzes. Totalmente **offline**, em português.

O conteúdo é fundamentado no material da disciplina *Espectroanalítica Molecular e Atômica* (NHBQ004-22) / *Análise Química Instrumental*: Aula 3 (Métodos Ópticos), Aula 4 (UV-Vis), Aula 2 (Calibração), Aula 2.1 (Preparo de Amostras) e a Lista de Exercícios nº 1.

## 📲 Instalar o APK

1. Baixe o APK mais recente da pasta [`releases/`](releases/) (ou o artefato da aba *Actions*).
2. No celular Android, abra o arquivo baixado.
3. Se o Android pedir, autorize "Instalar apps desconhecidos" para o navegador/gerenciador de arquivos.
4. Pronto! O app funciona 100% offline.

Requisito: Android 8.0 (Oreo) ou superior.

## 📚 Os 5 módulos

| Módulo | Tema | Conteúdo-chave |
|---|---|---|
| **1. Métodos Ópticos** | Interação luz-matéria | Espectro eletromagnético, `E = hc/λ`, absorção × emissão, componentes de instrumentos ópticos |
| **2. Espectrofotometria UV-Vis** | Lei de Beer-Lambert | `A = ε·b·c`, `A = −log T`, absortividade molar, cromóforos, cor complementar e desvios (radiação espúria/policromática) |
| **3. Calibração Instrumental** | Curvas e figuras de mérito | `y = mx + b`, mínimos quadrados, coeficiente de correlação `r`, padrão externo/adição/interno, LOD e LOQ |
| **4. Preparo de Amostras** | Abertura e dissolução | Via seca (calcinação/fusão), via úmida (frasco aberto/fechado), micro-ondas, ultrassom e contaminação |
| **5. Lista de Exercícios** | Problemas resolvidos | Energia de fótons, absortividade molar, regressão linear (quinina e fósforo) |

## ✨ Funcionalidades

- **Aulas & resumos** escaneáveis (até 3 parágrafos por tela) com fórmulas renderizadas e tabelas.
- **Flashcards interativos** (com efeito de virar) por módulo e um baralho global de conceitos-chave.
- **Calculadora da Lei de Beer**: resolve `A`, `%T`, `ε`, `b` ou `c`.
- **Simulador de Curva de Calibração**: você insere pares `(x, y)`, o app aplica os mínimos quadrados, calcula `m`, `b`, `r`, `r²` e desenha o gráfico.
- **Conversor de energia do fóton** (`E = hc/λ`): frequência, joules e elétron-volts.
- **Quizzes de múltipla escolha** ao final de cada módulo — é preciso **70% de acerto** para desbloquear o módulo seguinte.
- **Acompanhamento de progresso** (por módulo), **modo escuro** e nome do aluno — tudo salvo localmente.

## 🎨 Design

Paleta acadêmica: azul-marinho, branco e verde-esmeralda. Navegação por menu inferior: **Início, Módulos, Ferramentas, Perfil**.

## 🛠️ Estrutura do projeto

```
www/          → web app (HTML/CSS/JS, roda offline dentro do WebView / também é PWA)
  js/data.js  → todo o conteúdo das aulas, flashcards e quizzes (baseado nos PDFs)
  js/app.js   → navegação, quizzes, calculadoras e simulador
app/          → projeto Android (WebView mínimo via WebViewAssetLoader)
keystore/     → chave de assinatura do APK
```

O web app também funciona sozinho em qualquer navegador — basta servir a pasta `www/`.

## 🔨 Compilar

Requisitos: JDK 17+, Android SDK (platform 35, build-tools 35).

```bash
./gradlew assembleRelease
# APK em app/build/outputs/apk/release/app-release.apk
```

Ou use o GitHub Actions (workflow "Build APK") — o APK sai como artefato.

> **Nota sobre a assinatura**: a keystore está incluída no repositório por conveniência
> (projeto educacional). Para publicar em loja, gere uma keystore nova e privada.

## ⚠️ Aviso

Material de estudo de apoio — não substitui as aulas, o material oficial da disciplina nem a orientação do(a) professor(a). Sempre confirme fórmulas e valores com fontes oficiais antes de provas ou relatórios.
