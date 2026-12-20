# ELYNDRA WORLD — Arquitetura de Software

## 1. Stack Tecnológica

| Camada | Tecnologia | Motivo da Escolha |
|---|---|---|
| Renderização 2.5D & Gameplay | **Phaser 3 (WebGL/Canvas)** | Motor 2D/2.5D maduro, estável em WebView Android, suporte a partículas, tweens, shaders, camadas de profundidade e gerenciamento de texturas |
| Interface Mobile (UI/HUD) | **React 19 + TypeScript** | Telas ricas, responsivas e modulares em orientação vertical com tipagem estrita |
| Animações de UI | **Framer Motion** | Transições suaves entre telas, modais, cartões e revelação de invocações |
| Gerenciamento de Estado | **Zustand** | Leve, previsível, reativo e desacoplado do loop de renderização do Phaser |
| Build & Dev Server | **Vite 6** | HMR instantâneo, code-splitting (`phaser`, `react`, `motion`) e build otimizado para mobile |
| Empacotamento Android | **Capacitor 6** | Ponte nativa limpa para geração de APK/AAB Android a partir do bundle `dist/` |
| Testes Automatizados | **Vitest** | Testes unitários rápidos para combate, AFK, invocações e persistência |

---

## 2. Separação de Responsabilidades

```text
src/
├── app/            # Raiz da aplicação (App.tsx, ScreenRouter.tsx)
├── components/
│   ├── layout/     # MobileShell, TopHud, BottomNav
│   ├── ui/         # FantasyPanel, OrnateButton, HeroCard, ResourceBadge, Modal
│   ├── screens/    # TitleScreen, HubScreen, CampaignScreen, HeroesScreen,
│   │               # HeroDetailScreen, FormationScreen, InventoryScreen,
│   │               # SummonScreen, SettingsScreen, AfkModal
│   └── combat/     # BattleScreen, BattleHud, BattleResultModal, PhaserBattleCanvas
├── game/
│   ├── scenes/     # BattleScene (Phaser 3 — combate 2.5D HD em camadas)
│   ├── entities/   # CombatUnitSprite (respiração 2.5D, sombra, barra HP/Energia, animações)
│   ├── systems/    # CombatVfxSystem (projéteis, círculos mágicos, partículas, números flutuantes)
│   ├── combat/     # CombatEngine (simulação determinística/reativa de combate, skills, AI, sinergias)
│   └── animations/ # Presets de movimento (lunge, dash, cast, hit-shake, victory-jump)
├── data/
│   ├── heroes/     # Definições completas dos 8 heróis originais + lore + curvas de atributos
│   ├── skills/     # Habilidades (Suprema, Ativa, Passiva) com parâmetros e VFX
│   ├── enemies/    # Definições dos inimigos e chefes
│   ├── equipment/  # Catálogo de armas, armaduras, acessórios e materiais
│   └── stages/     # 3 Capítulos e 12 Fases da campanha
├── i18n/           # Strings centralizadas em pt-BR preparadas para multi-idioma
├── services/       # SaveService (versionado), AfkService, SummonService, AudioService
├── store/          # useGameStore (Zustand conectado ao SaveService)
├── types/          # Interfaces TypeScript estritas do domínio
├── utils/          # Cálculos de atributos, poder de combate, formatação
└── styles/         # Design tokens, tema 2.5D de fantasia, animações CSS auxiliares
```

---

## 3. Ponte React ↔ Phaser 3

- O motor **Phaser 3** roda isolado dentro de `PhaserBattleCanvas`, comunicando-se com o React via um barramento tipado (`BattleEventBridge`):
  - **Phaser → React**: snapshots de HP/Energia/Escudo dos heróis para a barra de ultimates, temporizador de batalha, banner de habilidade suprema e resultado final (Vitória/Derrota + estatísticas de dano/cura).
  - **React → Phaser**: velocidade (`1x` / `2x`), modo automático (`autoUlt`), disparo manual de habilidade suprema (`triggerUltimate(unitId)`), pausa/retomada e encerramento limpo (`destroy(true)`).
- Isso evita re-renders desnecessários do React a 60 FPS e protege a memória em dispositivos móveis (texturas e cenas são liberadas ao sair do combate).

---

## 4. Persistência Versionada (`SaveService`)

- Chave: `elyndra_world_save_v1` em `localStorage`.
- Inclui `schemaVersion: 1`, `createdAt`, `updatedAt`, `player`, `resources`, `heroes`, `formation`, `inventory`, `campaign`, `afk`, `summon`, `settings`.
- Suporta migração automática entre versões de schema e validação contra dados corrompidos, além de reinício seguro de conta com confirmação explícita.
