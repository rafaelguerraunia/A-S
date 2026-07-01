# Aperta & Solta 🌸

Aplicativo Android de exercícios do assoalho pélvico (Kegel) para mulheres — guiado por voz, sons e vibração, com plano de 4 semanas, níveis de progressão, mini-jogos e acompanhamento de progresso. Totalmente offline, em português.

## 📲 Instalar o APK

1. Baixe o arquivo `ApertaESolta-v2.0.0.apk` da pasta [`releases/`](releases/) (ou o artefato da aba *Actions*).
2. No celular Android, abra o arquivo baixado.
3. Se o Android pedir, autorize "Instalar apps desconhecidos" para o navegador/gerenciador de arquivos.
4. Pronto! O app funciona 100% offline.

Requisito: Android 8.0 (Oreo) ou superior.

## ✨ Funcionalidades

- **Treinos guiados**: 6 programas (Iniciante → Avançado, Relaxamento e Liberação), voz em português, bipes e vibração indicando *aperta / segura / solta*
- **Plano de 4 semanas** com progressão automática e dias de descanso
- **12 níveis de progressão** desbloqueáveis
- **Treino personalizado** (tempos e repetições configuráveis)
- **5 mini-jogos** (Balão, Jardim, Foguete, Aquário, Fogos) com pontuação, combo e medição de sincronia
- **Progresso**: sequência de dias, gráfico de 14 dias, diário de sintomas, 14 conquistas, calendário e recordes
- **Novidades da v2.0**:
  - 🌙 Modo escuro (auto/claro/escuro)
  - 🔔 Lembrete diário com notificação (horário configurável)
  - 💾 Backup e restauração dos dados
  - 🗣️ Voz nativa do Android (TTS pt-BR) — funciona em qualquer aparelho
  - 📱 Tela permanece ligada durante o treino
  - 🎨 Ícone, splash screen e acabamento visual refinados

## 🛠️ Estrutura do projeto

```
www/          → web app (HTML/CSS/JS, roda offline dentro do WebView)
app/          → projeto Android (WebView + ponte nativa: TTS, vibração,
                notificações de lembrete, compartilhamento de backup)
keystore/     → chave de assinatura do APK
```

O web app também funciona sozinho em qualquer navegador (é um PWA) — basta servir a pasta `www/`.

## 🔨 Compilar

Requisitos: JDK 17+, Android SDK (platform 35, build-tools 35).

```bash
./gradlew assembleRelease
# APK em app/build/outputs/apk/release/app-release.apk
```

Ou use o GitHub Actions (workflow "Build APK") — o APK sai como artefato.

> **Nota sobre a assinatura**: a keystore está incluída no repositório por conveniência
> (projeto pessoal). Se for publicar o app em uma loja, gere uma keystore nova e privada.

## ⚠️ Aviso

Conteúdo educativo de bem-estar — não substitui avaliação médica ou fisioterapêutica. Em caso de dor, gravidez, pós-parto recente ou condições de saúde, consulte um(a) profissional.
