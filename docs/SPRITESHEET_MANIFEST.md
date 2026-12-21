# Elyndra World — Manifesto de Spritesheets Quadro a Quadro (Fase 2)

Última atualização: 2026-12-21  
Motor: **Híbrido Multi-Spritesheet (`spriteSheets[]`) + 14 Ossos Orgânicos IK** (`src/game/animation/SkeletalRig.ts`)

## Status Real da Produção

| Personagem | Arquétipo | Spritesheets Integrados | 14-Ossos IK (Cotovelos/Joelhos + Molas) | Pendentes (Bloqueio HTTP 429) |
| :--- | :--- | :--- | :--- | :--- |
| **Nyxen** | Assassino | `nyxen_idle_attack_sheet.png` (`idle` 4q + `attack1` 4q) | Ativo nos 26 estados | `walk`, `run`, `attack2`, `attack3`, `dodge`, `heavy_attack`, `skill`, `ultimate`, `hit`, `victory` |
| **Auren** | Guardião | — | Ativo nos 26 estados | `idle`, `walk`, `run`, `attack1`, `block`, `skill`, `ultimate` |
| **Theryn** | Guerreiro | — | Ativo nos 26 estados | `idle`, `walk`, `run`, `attack1`, `heavy_attack`, `skill`, `ultimate` |
| **Sylvara** | Patrulheira | — | Ativo nos 26 estados | `idle`, `walk`, `run`, `attack1`, `dodge`, `skill`, `ultimate` |
| **Vaelor** | Arcanista | — | Ativo nos 26 estados | `idle`, `walk`, `run`, `cast`, `skill`, `ultimate` |
| **Maelis** | Sacerdotisa | — | Ativo nos 26 estados | `idle`, `walk`, `run`, `cast`, `skill`, `ultimate` |
| **Orlune** | Invocador | — | Ativo nos 26 estados | `idle`, `walk`, `run`, `cast`, `skill`, `ultimate` |
| **Eirwen** | Oráculo | — | Ativo nos 26 estados | `idle`, `walk`, `run`, `cast`, `skill`, `ultimate` |
| **Thorn Stalker** | Inimigo (Patrulha) | — | Animação de avanço, golpe e recuo na `CampaignPatrolScene` | `idle`, `attack` |

## Como Plug-in Automático Funciona
Assim que a cota do gerador de imagens (`HTTP 429 RESOURCE_EXHAUSTED`, renovação prevista ~2h22m) for liberada, basta adicionar cada novo spritesheet normalizado em `rigConfig.spriteSheets` no respectivo arquivo em `src/game/animation/rigs/`. O motor `SkeletalRig` passa a usá-lo automaticamente no **Showcase**, **Menu de Heróis**, **Patrulha da Campanha** e **Combate 5v5** sem alterar nenhuma cena.
