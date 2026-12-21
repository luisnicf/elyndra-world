# ELYNDRA WORLD — Progresso da Grande Reformulação Visual e Funcional

- **Última atualização:** 2026-12-20
- **Branch:** `main`
- **Último commit estável inicial:** `9fedd67`
- **Etapa atual:** CHECKPOINT 4 concluído -> executando CHECKPOINT 3 (Novo Menu de Heróis com Nyxen animado integrado)

## Checkpoints
- [x] **CHECKPOINT 0: Estado inicial** — Branch `main` verificada (`9fedd67`), causa raiz do fundo preto no login identificada (`login_bg.png` quadrado com retângulo preto embutido + revisão de `100dvh`/safe areas), 4 subagentes de geração de arte disparados em paralelo.
- [x] **CHECKPOINT 1: Correção do Login** — Fundo substituído por arte vertical 9:16 contínua sem caixa preta (`login_bg.png` 900x1600), `100dvh` e `env(safe-area-inset-*)` aplicados no shell e login, logotipo oficial transparente centralizado no topo.
- [x] **CHECKPOINT 2: Identidade Visual** — Logotipo oficial (`elyndra_logo.png`), ícone oficial (`elyndra_icon.png`), favicon, Apple Touch Icon, PWA `manifest.webmanifest` e todos os ícones Android (`mipmap-mdpi..xxxhdpi` + foreground adaptativo + `#090B10`) gerados e integrados.
- [ ] **CHECKPOINT 3: Novo Menu de Heróis** — Reformular `HeroDetailScreen.tsx` com herói grande animado ao centro, slots reais de equipamento ao redor (`weapon`, `armor`, `accessory`), cabeçalho/navegação preservados e abas inferiores (`Evolução`, `Habilidades`, `Equipamentos`, `História`).
- [x] **CHECKPOINT 4: Animações do Nyxen** — 9 ossos PNG transparentes extraídos (`public/assets/characters/nyxen/rig/`), `nyxenRig.ts` com 18 estados inspirados no vídeo, VFX roxos dinâmicos (`#9B6BFF`), registro em `CharacterRegistry.ts`, seletor Auren/Nyxen no Showcase e `HeroStageCanvas.tsx` reutilizável criado.
- [ ] **CHECKPOINT 5: Integração e Testes** — Integrar Nyxen animado no `HeroDetailScreen` (idle contínuo + toque para demonstração), adicionar testes unitários do Nyxen, validar visualmente em `412x915`, `npm test` e `npm run build`.
- [ ] **CHECKPOINT 6: Publicação** — `npx cap sync android`, push na `main`, validar GitHub Pages e artefato APK Android (`elyndra-world-debug-apk`) no GitHub Actions.
