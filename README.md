# Pranayama — Respiração Guiada ☀️

Aplicativo Android de treinamento de **pranayama** (respiração do yoga), do nível **iniciante** ao **avançado** — guiado por voz em português, sons, vibração e um **sol animado** que marca o ritmo da respiração. Totalmente offline.

## 📲 Instalar o APK

1. Baixe o APK mais recente na aba **Actions** do GitHub (workflow *Build APK* → artefato `Pranayama-apk`).
2. No celular Android, abra o arquivo baixado.
3. Se o Android pedir, autorize "Instalar apps desconhecidos" para o navegador/gerenciador de arquivos.
4. Pronto! O app funciona 100% offline.

Requisito: Android 8.0 (Oreo) ou superior.

## ✨ Funcionalidades

- **11 técnicas de pranayama** com objetivo, benefícios, **ilustração instrutiva de posição e gesto**, passo a passo e cuidados:
  - 🌱 **Iniciante**: Respiração Diafragmática, Respiração Completa (Dirga), Respiração Quadrada (Sama Vritti), Abelha (Bhramari), Alternada (Nadi Shodhana) e 4-7-8
  - 🔥 **Avançado**: Vitoriosa (Ujjayi), Alternada com Retenção, Solar (Surya Bhedana), Brilho do Crânio (Kapalabhati) e Fole (Bhastrika)
- **Sessão guiada com sol animado** ☀️ — o sol cresce na inspiração, brilha na retenção e recolhe na expiração; céu estrelado no modo escuro
- **Guia por voz** (TTS pt-BR nativo do Android), **sons meditativos** (sinos de fase, metrônomo, gongo final e **som ambiente de ondas** opcional) e **vibração**
- Técnicas rítmicas (Kapalabhati/Bhastrika) com **metrônomo sonoro** e contagem de respirações
- Narinas indicadas em tempo real na respiração alternada e solar
- **2 planos de 14 dias**: Jornada Iniciante e Jornada Avançada, com progressão diária e dias desbloqueáveis
- **Progresso**: sequência de dias, minutos totais, gráfico dos últimos 14 dias e histórico
- Duração ajustável (ciclos/rodadas) em cada técnica
- ⏰ Lembrete diário com notificação (horário configurável)
- 🌙 Modo claro/escuro/automático
- 📱 Tela permanece ligada durante a prática
- Dicas educativas diárias sobre pranayama

## 🛠️ Estrutura do projeto

```
www/          → web app (HTML/CSS/JS, roda offline dentro do WebView)
app/          → projeto Android (WebView + ponte nativa: TTS, vibração,
                lembrete diário, manter tela ligada)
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

Conteúdo educativo de bem-estar — não substitui orientação médica. Técnicas com retenção de ar e respirações vigorosas (Kapalabhati, Bhastrika) têm contraindicações (gravidez, hipertensão, problemas cardíacos). Em caso de dúvida, consulte um(a) profissional de saúde.
