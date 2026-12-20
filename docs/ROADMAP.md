# ELYNDRA WORLD — Roadmap de Evolução

## Fase 1 — Vertical Slice Jogável (Entregue nesta versão)
- Fundação técnica modular (React + TypeScript + Vite + Phaser 3 + Zustand + Capacitor).
- Identidade artística 2.5D HD original e biblioteca real de assets gerados.
- Elenco completo de 8 heróis originais com lore, atributos, raridades e 3 habilidades cada.
- 4 inimigos originais + 3 biomas de batalha + Santuário principal + Mapa de campanha + Altar de invocação.
- Motor de combate automático 2.5D em Phaser 3 (5v5, linha frontal/traseira, sinergias, ultimates, VFX, 1x/2x, Auto/Manual).
- Campanha com 3 capítulos e 12 fases desbloqueáveis.
- Sistema AFK baseado em tempo real transcorrido com limite de 12h e coleta rápida.
- Coleção de heróis, detalhes, subida de nível, ascensão por fragmentos e equipamentos.
- Inventário com categorias, equipar/remover, comparação e aprimoramento.
- Altar das Almas com probabilidades documentadas, pity de 30 invocações e histórico.
- Salvamento local versionado + reinício seguro + configurações de áudio/idioma.

## Fase 2 — Expansão Visual e Animação Avançada
- Spritesheets multi-frame (ou rigging 2D esquelético Spine/DragonBones) para animações quadro a quadro de ataque, dano e vitória de cada herói.
- Trilha sonora orquestral original (`.ogg`/`.mp3`) para Tela Inicial, Santuário, Combate e Chefes.
- Ícones individuais ilustrados para todas as 24 habilidades e todos os equipamentos.
- Camadas separadas de parallax (primeiro plano/plano médio/fundo) com iluminação dinâmica em shaders WebGL.

## Fase 3 — Profundidade de Sistemas RPG
- Torre dos Ecos (modo infinito de andares com recompensas semanais).
- Labirinto Astral (exploração roguelite com relíquias temporárias).
- Sistema de Guildas e Chefes Cooperativos.
- Árvore de talentos de facção e ressonância de nível (Cristal de Elyndra).
- Empacotamento e testes em dispositivo Android físico via Capacitor (`npx cap add android`).
