# ELYNDRA WORLD — Guia de Publicação e CI/CD

Este documento detalha a configuração de publicação web (**GitHub Pages**) e compilação automática de **APK Android** via **GitHub Actions** para o repositório oficial do projeto.

- **Repositório GitHub:** `https://github.com/luisnicf/elyndra-world`
- **Branch padrão:** `main`
- **Endereço Público (GitHub Pages):** `https://luisnicf.github.io/elyndra-world/`

---

## 1. Publicação Web (GitHub Pages)

### Como funciona
- Arquivo do workflow: [`.github/workflows/deploy-pages.yml`](../.github/workflows/deploy-pages.yml)
- **Eventos de disparo:**
  - Automático em todo `push` na branch `main`.
  - Manual pelo botão **Run workflow** (`workflow_dispatch`) na aba **Actions**.
- **Pipeline executado:**
  1. Checkout do código (`actions/checkout@v4`).
  2. Node.js 22 com cache de dependências (`actions/setup-node@v4`).
  3. Instalação reproduzível (`npm ci`).
  4. Testes automatizados (`npm test`).
  5. Compilação de produção com `GITHUB_PAGES=true` (`npm run build`), que configura automaticamente o `base` do Vite para `/elyndra-world/` a partir da variável `GITHUB_REPOSITORY`.
  6. Criação de `dist/404.html` (fallback SPA) e `dist/.nojekyll`.
  7. Upload apenas da pasta `dist/` via `actions/upload-pages-artifact@v3` e publicação via `actions/deploy-pages@v4` no ambiente `github-pages`.

### Compatibilidade de Assets e Navegação
- Todos os caminhos de imagens/assets utilizam o utilitário [`src/utils/assets.ts`](../src/utils/assets.ts) (`assetUrl(...)`), resolvendo automaticamente:
  - `./assets/...` no ambiente local e no WebView Android (Capacitor).
  - `/elyndra-world/assets/...` no GitHub Pages.
- A navegação entre telas é gerenciada em estado interno (Zustand), evitando erros 404 ao recarregar a página.

### Ativação do GitHub Pages (caso ainda não esteja em GitHub Actions)
Se o repositório ainda não tiver a fonte de publicação apontada para **GitHub Actions**, acesse no GitHub:
1. **Repository → Settings → Pages**
2. Em **Build and deployment → Source**, selecione **GitHub Actions**.
3. Caso o workflow ainda não tenha rodado após ativar, vá em **Actions → Deploy to GitHub Pages → Run workflow**.

---

## 2. Geração Automática de APK Android (GitHub Actions)

### Plataforma Android Configurada
- **Tecnologia:** Capacitor 6 (`@capacitor/core`, `@capacitor/cli`, `@capacitor/android`).
- **Nome do aplicativo:** `ELYNDRA WORLD`
- **Application ID / Package:** `com.elyndraworld.rpg`
- **Orientação:** Retrato vertical (`android:screenOrientation="portrait"`).
- **Compatibilidade SDK:**
  - `minSdkVersion`: **22** (Android 5.1+)
  - `compileSdkVersion` / `targetSdkVersion`: **34** (Android 14)
- **Toolchain Gradle:** Gradle Wrapper **8.2.1** · Android Gradle Plugin **8.2.1** · **Java 17 (Temurin)**.

### Como baixar o APK gerado automaticamente
- Arquivo do workflow: [`.github/workflows/build-android.yml`](../.github/workflows/build-android.yml)
- A cada `push` na branch `main` (ou execução manual via **Run workflow**):
  1. Abra `https://github.com/luisnicf/elyndra-world/actions`.
  2. Selecione o workflow **Build Android APK**.
  3. Clique na execução concluída mais recente.
  4. Na seção **Artifacts**, baixe **`elyndra-world-debug-apk`** (contém o arquivo `elyndra-world-debug.apk`).
  5. Transfira o APK para um celular Android e autorize a instalação de fontes desconhecidas para testar.

### Compilação Android Local (opcional)
Para compilar o APK diretamente no seu computador (sem usar o GitHub Actions), você precisa ter instalados localmente:
- **JDK 17** (Eclipse Temurin 17 recomendado; Java 8 não é compatível com Gradle 8.2.1 / AGP 8.2.1).
- **Android SDK** (Android Studio ou Android Command-Line Tools com `ANDROID_HOME` configurado e API 34 instalada).

Com JDK 17 e Android SDK configurados:
```bash
npm ci
npm run build
npx cap sync android
cd android
./gradlew assembleDebug
```
O APK será gerado em: `android/app/build/outputs/apk/debug/app-debug.apk`.

---

## 3. Segurança e Diferença entre APK Debug vs. Release Assinado

- **APK de Depuração (`assembleDebug`) — Atual:**
  - Assinado automaticamente com a chave de depuração temporária gerada pelo Android SDK durante o build.
  - Ideal para testes experimentais e instalação direta em aparelhos Android.
  - **Não** pode ser publicado na Google Play Store.
- **APK/AAB de Release Assinado — Futuro (Distribuição Oficial):**
  - Requer criação de uma keystore privada (`.jks`) fora do repositório.
  - A keystore e senhas **nunca** devem ser versionadas no Git; devem ser cadastradas como **GitHub Actions Secrets** (`ANDROID_KEYSTORE_BASE64`, `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS`, `ANDROID_KEY_PASSWORD`) para assinar builds `assembleRelease` / `bundleRelease` com segurança.
