# ELYNDRA WORLD

> **"Every soul has a story."**

**ELYNDRA WORLD** é um RPG AFK / Hero Collector / Auto Battler de fantasia **2.5D HD** para web e Android, construído com arquitetura modular, ilustrações pictóricas 2.5D, combate automático 5v5 em tempo real no Phaser 3, campanha em capítulos, recompensas AFK baseadas em tempo real e salvamento local persistente.

- **Jogar online (GitHub Pages):** `https://luisnicf.github.io/elyndra-world/`
- **Repositório:** `https://github.com/luisnicf/elyndra-world`
- **APK Android (Debug):** disponível na aba **Actions → Build Android APK → Artifacts (`elyndra-world-debug-apk`)**

---

## Tecnologias Utilizadas

- **React 19 + TypeScript + Vite 6**: Interface mobile vertical responsiva, tipagem estrita e bundle otimizado.
- **Phaser 3**: Motor 2.5D HD de batalha 5v5 com animações por classe, rastros fantasma, partículas, círculos mágicos, foco interativo e Pulso de Elyndra.
- **Zustand + Framer Motion**: Estado reativo, persistência versionada (`localStorage`) e transições fluidas.
- **Capacitor 6 (`@capacitor/android`)**: Empacotamento nativo Android (`com.elyndraworld.rpg`, minSdk 22 / targetSdk 34).
- **Vitest**: Testes unitários para combate, AFK, invocações e salvamento.
- **GitHub Actions**: CI/CD automático para publicação no GitHub Pages e geração de APK Android.

---

## Como Instalar e Executar Localmente

Pré-requisito: **Node.js 20+** (recomendado Node 22).

```bash
npm install
npm run dev
```

Acesse localmente em `http://localhost:5173/`.

---

## Build Web e Testes

```bash
# Executar testes unitários
npm test

# Gerar build web de produção (saída em dist/)
npm run build

# Pré-visualizar build de produção localmente
npm run preview
```

---

## Como Executar e Compilar para Android

O projeto nativo Android já está configurado em `android/` via Capacitor 6.

### Via GitHub Actions (Recomendado — sem instalar Android Studio)
1. Acesse **Actions → Build Android APK** no repositório GitHub.
2. Abra a execução mais recente na branch `main` (ou clique em **Run workflow** para disparar manualmente).
3. Baixe o artefato **`elyndra-world-debug-apk`** contendo `elyndra-world-debug.apk`.
4. Instale o arquivo em um dispositivo Android 5.1+ (API 22+) para testes.

### Compilação Local (requer JDK 17 e Android SDK)
```bash
npm run build
npx cap sync android
cd android
./gradlew assembleDebug
```
O APK será gerado em `android/app/build/outputs/apk/debug/app-debug.apk`.

---

## GitHub Pages e Automação (CI/CD)

Todo `push` na branch `main` dispara automaticamente dois workflows em `.github/workflows/`:

1. **Deploy to GitHub Pages** ([`deploy-pages.yml`](.github/workflows/deploy-pages.yml)) — testa, gera o build web com prefixo do repositório e publica em `https://luisnicf.github.io/elyndra-world/`.
2. **Build Android APK** ([`build-android.yml`](.github/workflows/build-android.yml)) — testa, compila a web, sincroniza o Capacitor, compila o APK com JDK 17 + Gradle 8.2.1 e publica o artefato `elyndra-world-debug-apk`.

Ambos os workflows suportam execução manual em **Actions → selecione o workflow → Run workflow**.

---

## Documentação

- [Guia de Publicação e CI/CD](docs/DEPLOYMENT.md)
- [Direção Artística](docs/ART_DIRECTION.md)
- [Game Design Document](docs/GAME_DESIGN.md)
- [Arquitetura](docs/ARCHITECTURE.md)
- [Catálogo de Assets](docs/ASSET_CATALOG.md)
- [Roadmap](docs/ROADMAP.md)
