import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  IconSwords,
  IconCompass,
  IconScroll,
  IconLock,
  IconCheck,
  IconClose,
  IconShield,
  IconCoin,
  IconCrystal,
  IconBackpack,
} from '@/components/ui/ElyndraIcons';
import { HERO_MAP } from '@/data/heroes/heroes';
import { QUESTS } from '@/data/quests/quests';
import { ALL_STAGES, CAMPAIGN_CHAPTERS, STAGE_MAP } from '@/data/stages/campaign';
import { calculateAfkRewards } from '@/services/AfkService';
import { AudioService } from '@/services/AudioService';
import { useGameStore } from '@/store/useGameStore';
import { assetUrl } from '@/utils/assets';
import { computeTeamPower, formatNumber } from '@/utils/stats';
import { CampaignPatrolStage } from '@/components/campaign/CampaignPatrolStage';
import type { PatrolPhase } from '@/game/scenes/CampaignPatrolScene';

// Organic progression nodes aligned along the Stitch Emerald Forest cobblestone trail
const NODE_POSITIONS: { left: string; top: string }[] = [
  { left: '66%', top: '62%' }, // Stage X-1
  { left: '42%', top: '46%' }, // Stage X-2
  { left: '26%', top: '26%' }, // Stage X-3
  { left: '50%', top: '8%' },  // Stage X-4 (Shrine Boss)
];

export function CampaignScreen() {
  const save = useGameStore((s) => s.save);
  const selectedStageId = useGameStore((s) => s.selectedStageId);
  const selectStage = useGameStore((s) => s.selectStage);
  const openPreBattle = useGameStore((s) => s.openPreBattle);
  const setAfkModalOpen = useGameStore((s) => s.setAfkModalOpen);
  const setQuestsModalOpen = useGameStore((s) => s.setQuestsModalOpen);
  const quickClaimAfk = useGameStore((s) => s.quickClaimAfk);

  const [nowMs, setNowMs] = useState(() => Date.now());
  const [worldMapOpen, setWorldMapOpen] = useState(false);
  const [patrolPhase, setPatrolPhase] = useState<PatrolPhase>('march_right');
  const [chestPulseTick, setChestPulseTick] = useState(0);

  const activeStage =
    STAGE_MAP[selectedStageId] ?? STAGE_MAP[save.campaign.highestStageId] ?? ALL_STAGES[0];
  const [chapterId, setChapterId] = useState(activeStage.chapterId);

  useEffect(() => {
    const id = setInterval(() => setNowMs(Date.now()), 15_000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    const timeline: { phase: PatrolPhase; ms: number }[] = [
      { phase: 'march_right', ms: 2600 },
      { phase: 'skirmish', ms: 1650 },
      { phase: 'loot_fly', ms: 1150 },
      { phase: 'march_left', ms: 2400 },
    ];
    let idx = 0;
    let timer: ReturnType<typeof setTimeout>;

    const advance = () => {
      const current = timeline[idx];
      setPatrolPhase(current.phase);
      if (current.phase === 'loot_fly') {
        setTimeout(() => setChestPulseTick((n) => n + 1), 520);
      }
      idx = (idx + 1) % timeline.length;
      timer = setTimeout(advance, current.ms);
    };

    advance();
    return () => clearTimeout(timer);
  }, []);

  const chapter =
    CAMPAIGN_CHAPTERS.find((c) => c.id === chapterId) ?? CAMPAIGN_CHAPTERS[0];

  const isStageUnlocked = (stageId: string) => {
    const idx = ALL_STAGES.findIndex((s) => s.id === stageId);
    if (idx <= 0) return true;
    return save.campaign.completedStages.includes(ALL_STAGES[idx - 1].id);
  };

  const isCleared = (stageId: string) =>
    save.campaign.completedStages.includes(stageId);

  const activeHeroes = save.formation
    .filter(Boolean)
    .map((id) => HERO_MAP[id!])
    .filter(Boolean);
  const activeHeroIds = activeHeroes.map((h) => h.id);

  const teamPower = computeTeamPower(
    save.formation,
    save.heroes,
    save.equipmentInventory
  );

  const afkPending = calculateAfkRewards(
    save.afk,
    save.campaign.completedStages.length,
    nowMs
  );

  const claimableQuests = QUESTS.filter(
    (q) => !save.claimedQuests.includes(q.id) && q.getProgress(save) >= q.target
  ).length;

  const isLootFlying = patrolPhase === 'loot_fly';
  const romanChapter = chapter.id === 1 ? 'I' : chapter.id === 2 ? 'II' : 'III';

  return (
    <div
      style={{
        position: 'relative',
        flex: 1,
        width: '100%',
        height: '100%',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        background: '#181D19',
      }}
    >
      {/* Stitch Emerald Forest Background */}
      <div style={{ position: 'absolute', inset: 0, zIndex: 0, pointerEvents: 'none' }}>
        <motion.img
          key={chapter.id}
          src={
            chapter.id === 1
              ? assetUrl('assets/ui/redesign/backgrounds/campaign_bg.jpg')
              : chapter.battlefieldBg
          }
          alt={chapter.name}
          initial={{ scale: 1.03, opacity: 0.8 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.55 }}
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
        />
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background:
              'linear-gradient(180deg, rgba(24, 29, 25, 0.84) 0%, rgba(24, 29, 25, 0.16) 30%, rgba(24, 29, 25, 0.22) 64%, rgba(24, 29, 25, 0.95) 100%)',
          }}
        />
      </div>

      {/* Main Campaign Progression Layout */}
      <div
        style={{
          position: 'relative',
          zIndex: 10,
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '14px 16px 14px',
          minHeight: 0,
        }}
      >
        {/* Chapter Header + AFK Chest Pill + Map/Quests */}
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 10 }}>
          <div style={{ minWidth: 0 }}>
            <div
              style={{
                fontSize: 11,
                fontWeight: 600,
                textTransform: 'uppercase',
                letterSpacing: '0.08em',
                color: '#D8BC82',
                marginBottom: 2,
              }}
            >
              Capítulo {romanChapter} · Fase {activeStage.id}
            </div>
            <h1
              className="font-headline"
              style={{
                margin: 0,
                fontSize: 25,
                lineHeight: 1.15,
                fontWeight: 700,
                color: '#EDE8DC',
                textShadow: '0 2px 14px rgba(0, 0, 0, 0.65)',
              }}
            >
              {chapter.name}
            </h1>
            <div style={{ fontSize: 12, color: '#C9C2B2', marginTop: 2 }}>
              {activeStage.name}
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexShrink: 0 }}>
            {/* AFK Loot Pill */}
            <motion.button
              key={chestPulseTick}
              type="button"
              onClick={() => {
                AudioService.playClick();
                if (afkPending.gold > 0) {
                  setAfkModalOpen(true);
                } else {
                  quickClaimAfk();
                }
              }}
              animate={isLootFlying ? { scale: [1, 1.08, 1] } : {}}
              transition={{ duration: 0.45 }}
              className="stitch-pin"
              style={{
                padding: '6px 10px',
                borderColor: afkPending.gold > 0 ? 'rgba(216, 188, 130, 0.6)' : undefined,
              }}
            >
              <IconBackpack size={14} color="#D8BC82" />
              <span className="font-mono-num" style={{ fontSize: 12 }}>
                +{formatNumber(afkPending.gold)}
              </span>
            </motion.button>

            <button
              type="button"
              aria-label="Capítulos da Campanha"
              onClick={() => {
                AudioService.playClick();
                setWorldMapOpen(true);
              }}
              style={{
                width: 34,
                height: 34,
                borderRadius: '50%',
                background: 'rgba(44, 50, 46, 0.84)',
                border: '1px solid rgba(174, 184, 172, 0.22)',
                color: '#EDE8DC',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
              }}
            >
              <IconCompass size={15} color="#D8BC82" />
            </button>

            <button
              type="button"
              aria-label="Missões da Campanha"
              onClick={() => {
                AudioService.playClick();
                setQuestsModalOpen(true);
              }}
              style={{
                position: 'relative',
                width: 34,
                height: 34,
                borderRadius: '50%',
                background: 'rgba(44, 50, 46, 0.84)',
                border: '1px solid rgba(174, 184, 172, 0.22)',
                color: '#EDE8DC',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
              }}
            >
              <IconScroll size={15} color="#D8BC82" />
              {claimableQuests > 0 && (
                <span
                  style={{
                    position: 'absolute',
                    top: 5,
                    right: 5,
                    width: 7,
                    height: 7,
                    borderRadius: '50%',
                    background: '#D8BC82',
                  }}
                />
              )}
            </button>
          </div>
        </div>

        {/* Organic Trail Progression Nodes + Live Phaser 3 Patrol Clearing */}
        <div
          style={{
            position: 'relative',
            flex: 1,
            minHeight: 220,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'flex-end',
          }}
        >
          {/* Progression Nodes */}
          {chapter.stages.map((st, idx) => {
            const pos = NODE_POSITIONS[idx] ?? { left: '50%', top: '30%' };
            const unlocked = isStageUnlocked(st.id);
            const cleared = isCleared(st.id);
            const selected = activeStage.id === st.id;

            return (
              <button
                key={st.id}
                type="button"
                onClick={() => {
                  if (!unlocked) return;
                  AudioService.playClick();
                  selectStage(st.id);
                }}
                style={{
                  position: 'absolute',
                  left: pos.left,
                  top: pos.top,
                  transform: 'translate(-50%, -50%)',
                  zIndex: selected ? 18 : 12,
                  background: 'transparent',
                  border: 'none',
                  padding: 0,
                  cursor: unlocked ? 'pointer' : 'default',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 4,
                }}
              >
                {selected ? (
                  <div
                    style={{
                      width: 48,
                      height: 48,
                      borderRadius: '50%',
                      padding: 2,
                      background: '#D8BC82',
                      boxShadow: '0 6px 20px rgba(0, 0, 0, 0.65)',
                    }}
                  >
                    <img
                      src={activeHeroes[0]?.assets.portrait ?? assetUrl('assets/characters/auren/portrait.png')}
                      alt={`Fase ${st.id}`}
                      style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }}
                    />
                  </div>
                ) : cleared ? (
                  <div
                    style={{
                      width: 34,
                      height: 34,
                      borderRadius: '50%',
                      background: '#536B50',
                      border: '1px solid rgba(237, 232, 220, 0.35)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      boxShadow: '0 4px 12px rgba(0, 0, 0, 0.45)',
                    }}
                  >
                    <IconCheck size={16} color="#EDE8DC" />
                  </div>
                ) : (
                  <div
                    style={{
                      width: 36,
                      height: 36,
                      borderRadius: '50%',
                      background: 'rgba(32, 37, 33, 0.92)',
                      border: '1px solid rgba(174, 184, 172, 0.3)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    {unlocked ? (
                      <IconSwords size={15} color="#D8BC82" />
                    ) : (
                      <IconLock size={14} color="#AEB8AC" />
                    )}
                  </div>
                )}

                <span
                  className="font-mono-num"
                  style={{
                    padding: selected ? '2px 8px' : '1px 6px',
                    borderRadius: 9999,
                    background: selected ? '#263B32' : 'rgba(32, 37, 33, 0.88)',
                    border: selected
                      ? '1px solid #D8BC82'
                      : '1px solid rgba(174, 184, 172, 0.2)',
                    color: selected ? '#D8BC82' : unlocked ? '#EDE8DC' : '#AEB8AC',
                    fontSize: 11,
                    fontWeight: 500,
                    whiteSpace: 'nowrap',
                  }}
                >
                  {selected ? `${st.id} Atual` : st.id}
                </span>
              </button>
            );
          })}

          {/* Live Single-Canvas Phaser 3 Animated Hero Patrol (Preserved!) */}
          <div
            style={{
              position: 'relative',
              width: '100%',
              height: 112,
              marginBottom: 4,
              pointerEvents: 'none',
              zIndex: 14,
            }}
          >
            <CampaignPatrolStage heroIds={activeHeroIds} phase={patrolPhase} />
          </div>
        </div>

        {/* Stitch Frosted Stone Next Battle & Formation Sheet */}
        <section
          className="stitch-sheet"
          style={{
            padding: '14px 16px',
            display: 'flex',
            flexDirection: 'column',
            gap: 12,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
            <div style={{ minWidth: 0 }}>
              <div
                style={{
                  fontSize: 11,
                  fontWeight: 600,
                  textTransform: 'uppercase',
                  letterSpacing: '0.07em',
                  color: '#D8BC82',
                }}
              >
                Próximo Confronto · Fase {activeStage.id}
              </div>
              <h2
                className="font-headline"
                style={{
                  margin: '2px 0 0',
                  fontSize: 18,
                  lineHeight: 1.2,
                  fontWeight: 600,
                  color: '#EDE8DC',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}
              >
                {activeStage.name}
              </h2>
            </div>

            <div style={{ textAlign: 'right', flexShrink: 0 }}>
              <div style={{ fontSize: 11, color: '#C9C2B2' }}>Seu Poder</div>
              <div className="font-mono-num" style={{ fontSize: 13, fontWeight: 600, color: '#D8BC82' }}>
                {formatNumber(teamPower)}{' '}
                <span style={{ color: '#AEB8AC', fontWeight: 400 }}>vs</span>{' '}
                <span style={{ color: '#EDE8DC' }}>{formatNumber(activeStage.recommendedPower)}</span>
              </div>
            </div>
          </div>

          {/* Active Party Avatars + Stage Rewards */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
            <div style={{ display: 'flex', alignItems: 'center' }}>
              {activeHeroes.slice(0, 3).map((hero, i) => (
                <img
                  key={hero.id}
                  src={hero.assets.portrait}
                  alt={hero.name}
                  style={{
                    width: 34,
                    height: 34,
                    borderRadius: '50%',
                    objectFit: 'cover',
                    border: '2px solid #202521',
                    marginLeft: i === 0 ? 0 : -8,
                  }}
                />
              ))}
              {activeHeroes.length > 3 && (
                <span
                  className="font-mono-num"
                  style={{
                    width: 34,
                    height: 34,
                    borderRadius: '50%',
                    background: '#2C322E',
                    border: '2px solid #202521',
                    marginLeft: -8,
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 11.5,
                    color: '#C9C2B2',
                  }}
                >
                  +{activeHeroes.length - 3}
                </span>
              )}
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <span
                className="font-mono-num"
                style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 12, color: '#EDE8DC' }}
              >
                <IconCoin size={14} color="#D8BC82" />+{formatNumber(activeStage.firstClearReward.gold)}
              </span>
              <span
                className="font-mono-num"
                style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 12, color: '#EDE8DC' }}
              >
                <IconCrystal size={14} color="#7AA8BE" />+{activeStage.firstClearReward.astralCrystals ?? 0}
              </span>
            </div>
          </div>

          {/* Formation + Battle CTA */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '2fr 3fr',
              gap: 8,
              paddingTop: 10,
              borderTop: '1px solid rgba(174, 184, 172, 0.15)',
            }}
          >
            <button
              type="button"
              onClick={() => {
                AudioService.playClick();
                openPreBattle(activeStage.id);
              }}
              className="stitch-btn-secondary"
            >
              <IconShield size={16} color="#EDE8DC" />
              <span>Formação</span>
            </button>

            <button
              type="button"
              onClick={() => {
                AudioService.playClick();
                openPreBattle(activeStage.id);
              }}
              className="stitch-btn-primary"
            >
              <IconSwords size={16} color="#202521" />
              <span>Iniciar Batalha</span>
            </button>
          </div>
        </section>
      </div>

      {/* World Chapter Selector Modal */}
      <AnimatePresence>
        {worldMapOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setWorldMapOpen(false)}
            style={{
              position: 'absolute',
              inset: 0,
              zIndex: 60,
              background: 'rgba(12, 16, 13, 0.82)',
              backdropFilter: 'blur(8px)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: 16,
            }}
          >
            <motion.div
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="stitch-sheet"
              style={{ width: '100%', maxWidth: 360, padding: 16 }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                <h3 className="font-headline" style={{ margin: 0, fontSize: 19, color: '#EDE8DC' }}>
                  Capítulos de Elyndra
                </h3>
                <button
                  type="button"
                  onClick={() => setWorldMapOpen(false)}
                  style={{
                    width: 30,
                    height: 30,
                    borderRadius: '50%',
                    border: '1px solid rgba(174, 184, 172, 0.25)',
                    background: '#2C322E',
                    color: '#EDE8DC',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                  }}
                >
                  <IconClose size={14} />
                </button>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {CAMPAIGN_CHAPTERS.map((ch) => {
                  const active = ch.id === chapterId;
                  const clearedInChapter = ch.stages.filter((s) => isCleared(s.id)).length;
                  return (
                    <button
                      key={ch.id}
                      type="button"
                      onClick={() => {
                        AudioService.playClick();
                        setChapterId(ch.id);
                        setWorldMapOpen(false);
                      }}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        padding: '11px 13px',
                        borderRadius: 14,
                        border: active
                          ? '1px solid #D8BC82'
                          : '1px solid rgba(174, 184, 172, 0.18)',
                        background: active ? '#263B32' : '#2C322E',
                        color: '#EDE8DC',
                        textAlign: 'left',
                        cursor: 'pointer',
                      }}
                    >
                      <div>
                        <div className="font-headline" style={{ fontSize: 15, fontWeight: 600 }}>
                          Cap. {ch.id} · {ch.name}
                        </div>
                        <div style={{ fontSize: 11.5, color: '#C9C2B2', marginTop: 2 }}>
                          {ch.regionSubtitle}
                        </div>
                      </div>
                      <span className="font-mono-num" style={{ fontSize: 12, color: '#D8BC82' }}>
                        {clearedInChapter}/{ch.stages.length}
                      </span>
                    </button>
                  );
                })}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
