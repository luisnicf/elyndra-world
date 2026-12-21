# ELYNDRA WORLD — Catálogo de Assets

Todos os caminhos listados abaixo apontam para arquivos reais presentes em `public/assets/`. Nenhum caminho aponta para arquivo inexistente.

## 1. Ambientes e Fundos (Produzidos — 2.5D HD Originais)

| Asset | Localização | Formato | Resolução | Finalidade | Situação |
|---|---|---|---|---|---|
| Tela Inicial / Login Oficial | `public/assets/ui/backgrounds/login_bg.png` | PNG | 1024×1024 | Tela de login oficial com castelo medieval e runas azuis | Produzido (Referência Oficial) |
| Brasão Oficial ELYNDRA WORLD | `public/assets/ui/icons/elyndra_crest.png` | PNG | 520×310 | Logotipo dourado na transição de carregamento | Produzido (Referência Oficial) |
| Tela Inicial (Vista Panorâmica) | `public/assets/ui/backgrounds/title_screen.png` | PNG | 900×1600 | Vista panorâmica 2.5D HD | Produzido (Original) |
| Ilha Flutuante 3D — Cidadela | `public/assets/environments/main_hub/citadel_island.png` | PNG | 900×1600 | Mapa interativo 3D da Cidadela (6 edifícios integrados) | Produzido (Original) |
| Santuário Principal | `public/assets/environments/main_hub/sanctuary_hub.png` | PNG | 900×1600 | Cenário do Bosque Astral | Produzido (Original) |
| Campo de Batalha Cap. 1 | `public/assets/environments/battlefields/emerald_glade_bg.png` | PNG | 1280×720 | Arena Bosque Esmeralda | Produzido (Original) |
| Campo de Batalha Cap. 2 | `public/assets/environments/battlefields/sunken_ruins_bg.png` | PNG | 1280×720 | Arena Ruínas de Aethel | Produzido (Original) |
| Campo de Batalha Cap. 3 | `public/assets/environments/battlefields/astral_citadel_bg.png` | PNG | 1280×720 | Arena Cidadela Astral | Produzido (Original) |
| Fundo do Altar de Invocação | `public/assets/ui/backgrounds/summon_altar.png` | PNG | 900×1400 | Tela de Invocação | Produzido (Gradação Astral) |
| Mapa da Campanha (Overworld) | `public/assets/ui/backgrounds/campaign_map.png` | PNG | 900×1600 | Mapa 3D/2.5D da Campanha com clareira de patrulha | Produzido (Original) |
| Mapa 3D — Terras Selvagens | `public/assets/environments/wilds_map.png` | PNG | 900×1600 | Mapa interativo 3D com 5 marcos integrados | Produzido (Original) |
| Baú das Almas (AFK) | `public/assets/ui/icons/afk_chest.png` | PNG (RGBA) | 280×280 | Ícone ilustrado transparente do Baú AFK | Produzido (Original) |

---

## 2. Heróis Originais (8 Heróis — 32 Arquivos PNG)

Cada herói possui 4 arquivos ativos em `public/assets/characters/<id>/`:
- `full_body.png` — Ilustração HD de corpo inteiro com canal alfa transparente (altura até 820px).
- `combat.png` — Sprite otimizado transparente para o motor Phaser 3 (altura até 420px).
- `portrait.png` — Retrato 256×256 sobre fundo pictórico da facção.
- `card.png` — Carta de herói 360×500 composta sobre cenário pictórico da facção.

| Herói | Diretório | Situação | Observação |
|---|---|---|---|
| **Auren** | `public/assets/characters/auren/` | Produzido (Original 2.5D HD) | Recorte alfa limpo + despill |
| **Maelis** | `public/assets/characters/maelis/` | Produzido (Original 2.5D HD) | Recorte alfa limpo + despill |
| **Sylvara** | `public/assets/characters/sylvara/` | Produzido (Original 2.5D HD) | Recorte alfa limpo + despill |
| **Vaelor** | `public/assets/characters/vaelor/` | Produzido (Original 2.5D HD) | Recorte alfa limpo + despill |
| **Nyxen** | `public/assets/characters/nyxen/` | Produzido (Original 2.5D HD) | Recorte alfa limpo + despill |
| **Theryn** | `public/assets/characters/theryn/` | Produzido (Original 2.5D HD) | Recorte alfa limpo + despill |
| **Orlune** | `public/assets/characters/orlune/` | Produzido (Original 2.5D HD) | Recorte alfa limpo + despill |
| **Eirwen** | `public/assets/characters/eirwen/` | Derivação Temporária Pictórica | Geração bloqueada por quota do modelo de imagem (`HTTP 429 RESOURCE_EXHAUSTED`); prompt pronto abaixo |

---

## 3. Inimigos (4 Arquivos PNG Transparentes)

| Inimigo | Localização | Formato | Altura | Situação |
|---|---|---|---|---|
| **Espreitador de Espinhos** (`thorn_stalker`) | `public/assets/enemies/thorn_stalker.png` | PNG (RGBA) | 390px | Produzido (Original 2.5D HD) |
| **Sentinela de Musgo** (`moss_sentinel`) | `public/assets/enemies/moss_sentinel.png` | PNG (RGBA) | 440px | Derivação Temporária Pictórica (HTTP 429) |
| **Acólito do Vazio** (`void_acolyte`) | `public/assets/enemies/void_acolyte.png` | PNG (RGBA) | 420px | Derivação Temporária Pictórica (HTTP 429) |
| **Cavaleiro do Eclipse** (`eclipse_knight` — Chefe) | `public/assets/enemies/eclipse_knight.png` | PNG (RGBA) | 470px | Derivação Temporária Pictórica (HTTP 429) |

---

## 4. Limitações Registradas e Prompts Prontos para Produção Externa

Durante a produção em lote, o serviço de geração de imagens atingiu o limite temporário de capacidade (`RESOURCE_EXHAUSTED — HTTP 429`) após produzir 13 ilustrações HD consecutivas. Para manter 100% dos caminhos válidos e coesão visual sem figuras geométricas, foram criadas derivações pictóricas temporárias via `scripts/process-assets.mjs`.

Para substituir pelos originais assim que a quota reiniciar (ou em gerador externo), basta salvar os JPGs/PNGs e executar `node scripts/process-assets.mjs`:

### Prompt — EIRWEN (Oráculo — Véu Astral)
> Vertical 3:4 full-body 2.5D HD painterly anime-fantasy RPG character illustration of EIRWEN, ethereal young woman with pale ice-blue eyes, long flowing silver-white hair with silver-moonstone tiara, delicate layered translucent ice-blue and pearl-silver oracle gown, levitating glowing ice-blue crystal oracle sphere in front of her hands, serene three-quarter stance facing slightly right, full head-to-toe margins, isolated cleanly on flat solid chroma-key bright magenta background (#FF00B8), no floor shadow, no text.

### Prompt — MOSS SENTINEL (Sentinela de Musgo)
> Vertical 3:4 full-body 2.5D HD painterly anime-fantasy RPG monster illustration of an ancient overgrown granite temple guardian golem covered in thick emerald moss, glowing runic carvings, floating turquoise-gold crystal core in its chest, wielding a carved stone war-halberd, imposing stance facing LEFT, isolated cleanly on flat solid chroma-key bright magenta background (#FF00B8), no floor shadow, no text.

### Prompt — VOID ACOLYTE (Acólito do Vazio)
> Vertical 3:4 full-body 2.5D HD painterly anime-fantasy RPG enemy illustration of a hooded dark-arcanist cultist in tattered obsidian-indigo robes with cracked brass relics, hollow silver mask with glowing amethyst eye-slit, carrying a blackened-iron staff topped with a jagged dark-violet void crystal, casting stance facing LEFT, isolated cleanly on flat solid chroma-key bright green background (#00D146), no floor shadow, no text.

### Prompt — ECLIPSE KNIGHT (Cavaleiro do Eclipse — Chefe)
> Vertical 3:4 full-body 2.5D HD painterly anime-fantasy RPG boss illustration of a towering fallen dark paladin in horned obsidian Gothic fantasy plate armor etched with glowing crimson-violet eclipse sigils, tattered royal plum cloak, visor with blazing magenta-gold eyes, wielding an enormous serrated obsidian greatsword crackling with violet-crimson energy, commanding stance facing LEFT, isolated cleanly on flat solid chroma-key bright green background (#00D146), no floor shadow, no text.

### Assets Planejados para Fase 2 (Áudio e Animação)
- **Trilha Sonora Orquestral** (`public/assets/audio/music/`): `title_theme.ogg`, `sanctuary_hub.ogg`, `battle_forest.ogg`, `battle_boss.ogg`. *(Atualmente sintetizado dinamicamente via Web Audio API em `src/services/AudioService.ts` sem dependência de arquivos ausentes.)*

## 4. Rig Esquelético 2D — Personagem-Piloto: AUREN (Bastilha do Sol)

Peças modulares recortadas em PNG transparente (RGBA) preservando integralmente o design oficial de Auren (`full_body.png`), prontas para animação hierárquica em Phaser 3 (`src/game/animation/SkeletalRig.ts` + `src/game/animation/rigs/aurenRig.ts`, 18 estados):

| Peça (Bone) | Caminho | Resolução | Finalidade | Status |
| :--- | :--- | :--- | :--- | :--- |
| Cabeça + Gola | `public/assets/characters/auren/rig/head.png` | 121×171 PNG RGBA | Articulação facial/cabeça | Produzido |
| Torso + Couraça | `public/assets/characters/auren/rig/torso.png` | 186×305 PNG RGBA | Tronco central e tabardo | Produzido |
| Manto Noturno | `public/assets/characters/auren/rig/cape.png` | 285×321 PNG RGBA | Manto com física secundária (mola) | Produzido |
| Braço Frontal (Espada) | `public/assets/characters/auren/rig/arm_front.png` | 128×310 PNG RGBA | Braço direito com ombreira solar | Produzido |
| Braço Traseiro (Escudo) | `public/assets/characters/auren/rig/arm_back.png` | 135×306 PNG RGBA | Braço esquerdo de guarda | Produzido |
| Espada Solar | `public/assets/characters/auren/rig/sword.png` | 87×331 PNG RGBA | Arma com trilha luminosa dinâmica | Produzido |
| Perna Frontal | `public/assets/characters/auren/rig/leg_front.png` | 115×329 PNG RGBA | Articulação de passo/salto | Produzido |
| Perna Traseira | `public/assets/characters/auren/rig/leg_back.png` | 116×314 PNG RGBA | Articulação de apoio/corrida | Produzido |
| Escudo da Pedra Solar | `public/assets/characters/auren/rig/shield.png` | 177×322 PNG RGBA | Defesa, bloqueio e investida solar | Produzido |
