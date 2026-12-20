# ELYNDRA WORLD — Game Design Document (GDD)

## 1. Conceito Central

**ELYNDRA WORLD** é um RPG AFK / Hero Collector / Auto Battler 2.5D HD voltado para dispositivos móveis em orientação vertical. O jogador reúne almas lendárias de quatro facções, forma equipes táticas de até 5 heróis (2 na linha de frente e 3 na retaguarda), avança por uma campanha dividida em capítulos, coleta recompensas passivas acumuladas em tempo real (sistema AFK), equipa relíquias e evolui seus heróis.

---

## 2. Loop Principal (Core Loop)

1. **Coletar Recompensas AFK** no Santuário (Ouro, EXP de Herói, Essência de Alma, possíveis equipamentos).
2. **Invocar e Evoluir Heróis** no Altar das Almas e na Coleção de Heróis (subir nível, equipar itens, aprimorar habilidades/ascensão).
3. **Montar Formação Tática** (até 5 heróis: Posições 1–2 Linha Frontal, Posições 3–5 Linha Traseira) considerando sinergia de facção e papéis.
4. **Combater na Campanha** (batalhas automáticas em tempo real 2.5D no Phaser 3 com habilidades supremas automáticas ou manuais, velocidade 1x/2x).
5. **Desbloquear Novas Fases e Capítulos**, aumentando a taxa de geração AFK por minuto e liberando recompensas maiores.

---

## 3. Sistema de Combate Automático

### Formação 5v5
- **Linha Frontal (2 slots)**: Recebe foco prioritário de atacantes corpo-a-corpo. Ideal para Guardião (Auren) e Guerreiro (Theryn).
- **Linha Traseira (3 slots)**: Protegida inicialmente, ideal para Curandeiros (Maelis, Eirwen), Atiradores (Sylvara), Arcanistas (Vaelor) e Invocadores (Orlune). Assassinos (Nyxen) podem saltar diretamente sobre o alvo prioritário da retaguarda inimiga.

### Bônus de Sinergia de Facção
- **3 heróis da mesma facção**: +10% ATQ e +10% Vida.
- **4 heróis da mesma facção**: +15% ATQ e +15% Vida.
- **5 heróis da mesma facção**: +22% ATQ e +22% Vida.
- **4 facções distintas (Harmonia de Elyndra)**: +8% ATQ, +8% Vida, +8% Velocidade.

### Fluxo de Combate
- Cada unidade possui **HP**, **ATQ**, **DEF**, **VEL**, **Taxa Crítica**, **Energia (0–1000)** e **Escudo**.
- Ataques básicos geram **+140 Energia**; sofrer dano gera energia proporcional ao dano recebido.
- Ao atingir **1000 de Energia**, o herói pode disparar sua **Habilidade Suprema (Ultimate)** — automaticamente (modo Auto) ou ao tocar no retrato do herói na barra inferior de combate.
- Tipos de efeitos: Dano Físico, Dano Mágico, Dano em Área (AoE), Cura Individual/Grupo, Escudo Protetor, Atordoamento/Controle (Stun), Aumento de Ataque/Velocidade e Invocação de Espíritos Astrais.
- Tempo limite da batalha: **90 segundos**. Vitória ao derrotar todos os inimigos; derrota se todos os aliados caírem ou o tempo expirar.

---

## 4. Elenco Inicial (8 Heróis Originais)

| Herói | Título | Classe | Facção | Raridade | Papel |
|---|---|---|---|---|---|
| **Auren** | Bastilha do Sol | Guardião | Alvorada Solar | Lendário | Tanque / Escudo em grupo |
| **Maelis** | Voz do Bosque | Sacerdotisa | Coração Silvestre | Épico | Cura em área / Purificação |
| **Sylvara** | Flecha Esmeralda | Patrulheira | Coração Silvestre | Épico | Dano físico à distância / Crítico |
| **Vaelor** | Teurgo do Abismo | Arcanista | Círculo Arcano | Lendário | Dano mágico em área / Controle |
| **Nyxen** | Lâmina do Crepúsculo | Assassino | Círculo Arcano | Épico | Salto na retaguarda / Execução |
| **Theryn** | Chama de Bronze | Guerreiro | Alvorada Solar | Épico | Dano frontal / Fúria ígnea |
| **Orlune** | Guardião das Estrelas | Invocador | Véu Astral | Lendário | Espíritos cósmicos / Controle |
| **Eirwen** | Clarividente Prateada | Oráculo | Véu Astral | Épico | Energia para equipe / Escudo arcano |

---

## 5. Progressão e Economia

### Moedas e Recursos
- **Ouro (`gold`)**: Evolução de heróis e aprimoramento de equipamentos.
- **EXP de Herói (`heroExp`)**: Experiência consumida para subir níveis de heróis.
- **Essência de Alma (`soulEssence`)**: Necessária em marcos de ascensão (níveis 10, 20, 40, etc.).
- **Cristais Astrais (`astralCrystals`)**: Usados no Altar das Almas para invocação (250 por invocação simples, 2250 por 10x).

### Recompensas AFK (Tempo Real)
- Calculadas sempre a partir de `Date.now() - afk.lastClaimAt` (sem depender de timers rodando com o app fechado).
- Limite configurável de acumulação: **12 horas** (`720 minutos`).
- Taxas escalam conforme o progresso na campanha (número total de fases concluídas).
- Inclui também chance determinística/acumulada de drop de equipamentos e baú rápido de 2 horas (coleta rápida).

### Sistema de Invocação (Altar das Almas)
- **Probabilidades documentadas**:
  - **Lendário**: 6% (com **garantia / Pity** no 30º giro sem Lendário).
  - **Épico**: 29%.
  - **Raro (Fragmentos/Almas de Ascensão + Recursos)**: 65% (heróis repetidos convertem-se em Fragmentos de Alma para ascensão!).
- Sem pagamentos reais; todos os recursos são obtidos jogando.

---

## 6. Campanha Inicial (Vertical Slice)

- **Capítulo 1: Bosque Esmeralda** (4 fases — 1-1 a 1-4, culminando no Guardião de Musgo Ancião).
- **Capítulo 2: Ruínas de Aethel** (4 fases — 2-1 a 2-4, culminando no Acólito Supremo do Vazio).
- **Capítulo 3: Cidadela Astral** (4 fases — 3-1 a 3-4, culminando no **Cavaleiro do Eclipse**).
Total: **12 fases jogáveis** com progressão persistente, formação inimiga distinta, dificuldade crescente e recompensas de primeira vitória.
