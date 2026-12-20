import { useState } from 'react';
import {
  CheckCircle2,
  Lock,
  Swords,
  Crown,
  Shield,
  Coins,
  Gem,
  Sparkles,
} from 'lucide-react';
import { ENEMY_MAP } from '@/data/enemies/enemies';
import { ALL_STAGES, CAMPAIGN_CHAPTERS, STAGE_MAP } from '@/data/stages/campaign';
import { useGameStore } from '@/store/useGameStore';
import { assetUrl } from '@/utils/assets';
import { computeTeamPower, formatNumber } from '@/utils/stats';
import { FantasyButton, OrnatePanel } from '@/components/ui/FantasyPrimitives';

export function CampaignScreen() {
  const save = useGameStore((s) => s.save);
  const selectedStageId = useGameStore((s) => s.selectedStageId);
  const selectStage = useGameStore((s) => s.selectStage);
  const startBattle = useGameStore((s) => s.startBattle);
  const navigate = useGameStore((s) => s.navigate);

  const currentStage = STAGE_MAP[selectedStageId] ?? ALL_STAGES[0];
  const [chapterId, setChapterId] = useState<number>(currentStage.chapterId);

  const chapter =
    CAMPAIGN_CHAPTERS.find((c) => c.id === chapterId) ?? CAMPAIGN_CHAPTERS[0];

  const teamPower = computeTeamPower(
    save.formation,
    save.heroes,
    save.equipmentInventory
  );

  const isStageUnlocked = (stageId: string) => {
    const idx = ALL_STAGES.findIndex((s) => s.id === stageId);
    if (idx <= 0) return true;
    return save.campaign.completedStages.includes(ALL_STAGES[idx - 1].id);
  };

  const isCleared = (stageId: string) =>
    save.campaign.completedStages.includes(stageId);

  const selectedUnlocked = isStageUnlocked(currentStage.id);
  const selectedCleared = isCleared(currentStage.id);
  const activeReward = selectedCleared
    ? currentStage.repeatReward
    : currentStage.firstClearReward;

  return (
    <div
      style={{
        position: 'relative',
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
      }}
    >
      {/* Background Atlas */}
      <img
        src={assetUrl('assets/ui/backgrounds/campaign_map.png')}
        alt="Mapa de Elyndra"
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          opacity: 0.42,
          zIndex: 0,
        }}
      />
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'linear-gradient(180deg, rgba(7,11,20,0.75) 0%, rgba(7,11,20,0.92) 100%)',
          zIndex: 1,
        }}
      />

      <div
        className="scroll-fantasy"
        style={{
          position: 'relative',
          zIndex: 3,
          flex: 1,
          padding: '12px 14px 16px',
          display: 'flex',
          flexDirection: 'column',
          gap: 12,
        }}
      >
        {/* Chapter Tabs */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 6 }}>
          {CAMPAIGN_CHAPTERS.map((ch) => {
            const active = ch.id === chapter.id;
            return (
              <button
                key={ch.id}
                type="button"
                onClick={() => {
                  setChapterId(ch.id);
                  selectStage(ch.stages[0].id);
                }}
                className="font-display"
                style={{
                  padding: '8px 6px',
                  borderRadius: 11,
                  border: active
                    ? `1.5px solid ${ch.themeColor}`
                    : '1px solid rgba(216,178,102,0.28)',
                  background: active
                    ? 'rgba(21, 32, 56, 0.94)'
                    : 'rgba(11, 17, 32, 0.72)',
                  color: active ? '#f5d88e' : '#9eb0cb',
                  fontSize: 11,
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                Cap. {ch.id}
              </button>
            );
          })}
        </div>

        {/* Chapter Banner */}
        <div
          style={{
            position: 'relative',
            borderRadius: 15,
            overflow: 'hidden',
            border: `1px solid ${chapter.themeColor}77`,
            minHeight: 112,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'flex-end',
            padding: 12,
          }}
        >
          <img
            src={chapter.battlefieldBg}
            alt={chapter.name}
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              zIndex: 0,
            }}
          />
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background:
                'linear-gradient(180deg, rgba(7,11,20,0.22) 0%, rgba(7,11,20,0.92) 95%)',
              zIndex: 1,
            }}
          />
          <div style={{ position: 'relative', zIndex: 2 }}>
            <div className="font-display" style={{ fontSize: 15, fontWeight: 700, color: '#f5d88e' }}>
              {chapter.name}
            </div>
            <div style={{ fontSize: 11, color: '#cbd5e1', marginTop: 3 }}>
              {chapter.description}
            </div>
          </div>
        </div>

        {/* Stage Nodes */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {chapter.stages.map((st) => {
            const unlocked = isStageUnlocked(st.id);
            const cleared = isCleared(st.id);
            const selected = currentStage.id === st.id;
            return (
              <button
                key={st.id}
                type="button"
                onClick={() => selectStage(st.id)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '10px 12px',
                  borderRadius: 13,
                  border: selected
                    ? '1.5px solid #f5d88e'
                    : '1px solid rgba(216,178,102,0.26)',
                  background: selected
                    ? 'rgba(26, 38, 66, 0.94)'
                    : 'rgba(13, 20, 36, 0.82)',
                  color: '#f4ecdc',
                  cursor: 'pointer',
                  textAlign: 'left',
                  opacity: unlocked ? 1 : 0.62,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div
                    style={{
                      width: 34,
                      height: 34,
                      borderRadius: 10,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      background: cleared
                        ? 'rgba(46, 196, 146, 0.22)'
                        : st.isBossStage
                          ? 'rgba(224, 83, 83, 0.24)'
                          : 'rgba(216, 178, 102, 0.16)',
                      border: `1px solid ${
                        cleared ? '#34d399' : st.isBossStage ? '#f87171' : '#d8b266'
                      }`,
                      color: cleared ? '#4ade80' : st.isBossStage ? '#fca5a5' : '#f5d88e',
                    }}
                  >
                    {!unlocked ? (
                      <Lock size={15} />
                    ) : cleared ? (
                      <CheckCircle2 size={17} />
                    ) : st.isBossStage ? (
                      <Crown size={16} />
                    ) : (
                      <Swords size={15} />
                    )}
                  </div>
                  <div>
                    <div className="font-display" style={{ fontSize: 13, fontWeight: 700 }}>
                      {st.id} · {st.name}
                    </div>
                    <div style={{ fontSize: 10.5, color: '#9eb0cb' }}>{st.subtitle}</div>
                  </div>
                </div>

                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: 11, fontWeight: 700, color: '#f5d88e' }}>
                    {formatNumber(st.recommendedPower)}
                  </div>
                  <div style={{ fontSize: 9.5, color: '#8da0be' }}>Poder Rec.</div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Selected Stage Details & Launch */}
        <OrnatePanel style={{ padding: 14 }}>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: 10,
            }}
          >
            <div>
              <div className="font-display" style={{ fontSize: 14, fontWeight: 700, color: '#f5d88e' }}>
                Fase {currentStage.id}: {currentStage.name}
              </div>
              <div style={{ fontSize: 11, color: '#9eb0cb' }}>
                Seu Poder:{' '}
                <strong
                  style={{
                    color:
                      teamPower >= currentStage.recommendedPower ? '#4ade80' : '#fbbf24',
                  }}
                >
                  {formatNumber(teamPower)}
                </strong>{' '}
                / Rec.: {formatNumber(currentStage.recommendedPower)}
              </div>
            </div>
            {selectedCleared && (
              <span
                style={{
                  fontSize: 10,
                  fontWeight: 700,
                  padding: '3px 7px',
                  borderRadius: 6,
                  background: 'rgba(46,196,146,0.2)',
                  color: '#4ade80',
                }}
              >
                Concluída
              </span>
            )}
          </div>

          {/* Enemy Preview */}
          <div style={{ fontSize: 10.5, color: '#9eb0cb', marginBottom: 6 }}>
            Formação Inimiga ({currentStage.enemies.length}):
          </div>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 12 }}>
            {currentStage.enemies.map((en, i) => {
              const def = ENEMY_MAP[en.enemyId];
              if (!def) return null;
              return (
                <div
                  key={i}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 6,
                    padding: '4px 8px',
                    borderRadius: 9,
                    background: 'rgba(8, 12, 22, 0.8)',
                    border: def.isBoss
                      ? '1px solid rgba(248, 113, 113, 0.7)'
                      : '1px solid rgba(255,255,255,0.1)',
                  }}
                >
                  <img
                    src={def.sprite}
                    alt={def.name}
                    style={{ width: 24, height: 24, objectFit: 'contain' }}
                  />
                  <div>
                    <div style={{ fontSize: 10.5, fontWeight: 600 }}>{def.name}</div>
                    <div style={{ fontSize: 9.5, color: '#9eb0cb' }}>Nv.{en.level}</div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Rewards Preview */}
          <div
            style={{
              display: 'flex',
              gap: 10,
              flexWrap: 'wrap',
              fontSize: 11.5,
              color: '#f4ecdc',
              marginBottom: 12,
              padding: '8px 10px',
              borderRadius: 10,
              background: 'rgba(7, 11, 20, 0.68)',
            }}
          >
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
              <Coins size={13} color="#f5d88e" /> +{formatNumber(activeReward.gold)}
            </span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
              <Sparkles size={13} color="#7dd3fc" /> +{formatNumber(activeReward.heroExp)} EXP
            </span>
            {activeReward.astralCrystals && (
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, color: '#93c5fd' }}>
                <Gem size={13} /> +{activeReward.astralCrystals} Cristais
              </span>
            )}
          </div>

          <div style={{ display: 'flex', gap: 8 }}>
            <FantasyButton
              variant="ghost"
              onClick={() => navigate('formation')}
              style={{ flex: 0.45 }}
            >
              <Shield size={15} />
              Equipe
            </FantasyButton>
            <FantasyButton
              disabled={!selectedUnlocked}
              onClick={() => startBattle(currentStage.id)}
              style={{ flex: 1 }}
            >
              <Swords size={16} />
              {selectedUnlocked ? 'Iniciar Batalha' : 'Fase Bloqueada'}
            </FantasyButton>
          </div>
        </OrnatePanel>
      </div>
    </div>
  );
}
