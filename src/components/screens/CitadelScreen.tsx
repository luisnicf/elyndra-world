import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  IconStore,
  IconScroll,
  IconCrystal,
  IconBackpack,
  IconMagic,
  IconShield,
  IconCoin,
} from '@/components/ui/ElyndraIcons';
import { QUESTS } from '@/data/quests/quests';
import { ALL_STAGES } from '@/data/stages/campaign';
import { calculateAfkRewards } from '@/services/AfkService';
import { AudioService } from '@/services/AudioService';
import { useGameStore } from '@/store/useGameStore';
import { assetUrl } from '@/utils/assets';
import { formatNumber } from '@/utils/stats';

interface CitadelLandmark {
  id: string;
  label: string;
  subtitle: string;
  actionLabel: string;
  style: React.CSSProperties;
  accent: string;
  icon: React.ReactNode;
  badge?: boolean;
  onAction: () => void;
}

export function CitadelScreen() {
  const save = useGameStore((s) => s.save);
  const navigate = useGameStore((s) => s.navigate);
  const openHeroDetail = useGameStore((s) => s.openHeroDetail);
  const setAfkModalOpen = useGameStore((s) => s.setAfkModalOpen);
  const setQuestsModalOpen = useGameStore((s) => s.setQuestsModalOpen);
  const setShopModalOpen = useGameStore((s) => s.setShopModalOpen);

  const [selectedId, setSelectedId] = useState<string>('fountain');

  const claimableQuests = QUESTS.filter(
    (q) => !save.claimedQuests.includes(q.id) && q.getProgress(save) >= q.target
  ).length;
  const canSummon = save.resources.astralCrystals >= 250;
  const afkPending = calculateAfkRewards(
    save.afk,
    save.campaign.completedStages.length
  );
  const completedCount = save.campaign.completedStages.length;
  const totalStages = Math.max(1, ALL_STAGES.length);
  const citadelProgress = Math.min(100, Math.max(8, Math.round((completedCount / totalStages) * 100)));

  const landmarks: CitadelLandmark[] = [
    {
      id: 'temple',
      label: 'Templo da Ascensão',
      subtitle: `Heróis & Evolução · Nv. ${save.playerLevel}`,
      actionLabel: 'Abrir Heróis',
      style: { top: '12%', right: '4%' },
      accent: '#D8BC82',
      icon: <IconShield size={14} color="#D8BC82" />,
      onAction: () => navigate('heroes'),
    },
    {
      id: 'chronicles',
      label: 'Crônicas',
      subtitle: 'Histórias & Poder de Auren',
      actionLabel: 'Ler Crônicas',
      style: { top: '24%', left: '4%' },
      accent: '#C9C2B2',
      icon: <IconScroll size={14} color="#C9C2B2" />,
      onAction: () => openHeroDetail('auren'),
    },
    {
      id: 'fountain',
      label: 'Fonte das Almas',
      subtitle: `Espólios AFK · +${formatNumber(afkPending.gold)} Ouro`,
      actionLabel: 'Coletar',
      style: { top: '48%', left: '26%' },
      accent: '#7AA8BE',
      icon: <IconCrystal size={14} color="#7AA8BE" />,
      badge: afkPending.gold > 0,
      onAction: () => setAfkModalOpen(true),
    },
    {
      id: 'altar',
      label: 'Altar das Almas',
      subtitle: canSummon ? 'Invocação pronta!' : 'Despertar novos heróis',
      actionLabel: 'Ir ao Altar',
      style: { bottom: '28%', right: '4%' },
      accent: '#7AA8BE',
      icon: <IconMagic size={14} color="#7AA8BE" />,
      badge: canSummon,
      onAction: () => navigate('summon'),
    },
    {
      id: 'market',
      label: 'Mercado Solar',
      subtitle: 'Relíquias, ouro & ofertas diárias',
      actionLabel: 'Abrir Loja',
      style: { bottom: '12%', left: '4%' },
      accent: '#A98758',
      icon: <IconStore size={14} color="#A98758" />,
      onAction: () => setShopModalOpen(true),
    },
    {
      id: 'forge',
      label: 'Forja & Mochila',
      subtitle: `${save.equipmentInventory.length} equipamentos guardados`,
      actionLabel: 'Abrir Mochila',
      style: { bottom: '6%', right: '4%' },
      accent: '#D8BC82',
      icon: <IconBackpack size={14} color="#D8BC82" />,
      onAction: () => navigate('inventory'),
    },
  ];

  const selected = landmarks.find((l) => l.id === selectedId) ?? landmarks[2];

  const handlePinClick = (lm: CitadelLandmark) => {
    AudioService.playClick();
    if (selectedId === lm.id) {
      lm.onAction();
    } else {
      setSelectedId(lm.id);
    }
  };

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
      {/* Stitch Painted Floating Citadel Background */}
      <div style={{ position: 'absolute', inset: 0, zIndex: 0, pointerEvents: 'none' }}>
        <motion.img
          src={assetUrl('assets/ui/redesign/backgrounds/citadel_bg.jpg')}
          alt="Cidadela flutuante de Elyndra"
          initial={{ scale: 1.03 }}
          animate={{ scale: 1 }}
          transition={{ duration: 0.9, ease: 'easeOut' }}
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
        />
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background:
              'linear-gradient(180deg, rgba(24, 29, 25, 0.78) 0%, rgba(24, 29, 25, 0.16) 34%, rgba(24, 29, 25, 0.25) 66%, rgba(24, 29, 25, 0.94) 100%)',
          }}
        />
      </div>

      {/* Main Content */}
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
        {/* Title & Quick Access */}
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 10 }}>
          <div>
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
              Centro de Comando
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
              Cidadela de Elyndra
            </h1>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexShrink: 0 }}>
            <button
              type="button"
              onClick={() => {
                AudioService.playClick();
                setShopModalOpen(true);
              }}
              className="stitch-btn-secondary"
              style={{ minHeight: 36, padding: '6px 11px', fontSize: 12, borderRadius: 12 }}
            >
              <IconStore size={14} color="#D8BC82" />
              <span>Vendedores</span>
            </button>

            <button
              type="button"
              aria-label="Missões da Cidadela"
              onClick={() => {
                AudioService.playClick();
                setQuestsModalOpen(true);
              }}
              style={{
                position: 'relative',
                width: 36,
                height: 36,
                borderRadius: '50%',
                background: 'rgba(44, 50, 46, 0.84)',
                border: '1px solid rgba(174, 184, 172, 0.24)',
                color: '#EDE8DC',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
              }}
            >
              <IconScroll size={16} color="#D8BC82" />
              {claimableQuests > 0 && (
                <span
                  aria-label="Recompensa disponível"
                  style={{
                    position: 'absolute',
                    top: 5,
                    right: 5,
                    width: 8,
                    height: 8,
                    borderRadius: '50%',
                    background: '#D8BC82',
                  }}
                />
              )}
            </button>
          </div>
        </div>

        {/* Spatial Landmark Pins over Floating Citadel Architecture */}
        <div style={{ position: 'relative', flex: 1, minHeight: 220, margin: '8px 0' }}>
          {landmarks.map((lm) => {
            const isSelected = selected.id === lm.id;
            return (
              <button
                key={lm.id}
                type="button"
                onClick={() => handlePinClick(lm)}
                className={`stitch-pin ${isSelected ? 'stitch-pin-active' : ''}`}
                style={{
                  position: 'absolute',
                  ...lm.style,
                  borderColor: isSelected ? '#D8BC82' : undefined,
                }}
              >
                {lm.icon}
                <span>{lm.label}</span>
                {lm.badge && (
                  <span
                    style={{
                      width: 7,
                      height: 7,
                      borderRadius: '50%',
                      background: '#D8BC82',
                      flexShrink: 0,
                    }}
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* Frosted Stone Command Summary Sheet */}
        <section
          className="stitch-sheet"
          style={{
            padding: '14px 16px',
            display: 'flex',
            flexDirection: 'column',
            gap: 12,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
            <div style={{ minWidth: 0 }}>
              <div
                style={{
                  fontSize: 11,
                  fontWeight: 600,
                  textTransform: 'uppercase',
                  letterSpacing: '0.07em',
                  color: '#C9C2B2',
                }}
              >
                Construção em Destaque
              </div>
              <h2
                className="font-headline"
                style={{
                  margin: '2px 0 0',
                  fontSize: 19,
                  lineHeight: 1.2,
                  fontWeight: 600,
                  color: '#EDE8DC',
                }}
              >
                {selected.label}
              </h2>
              <div style={{ fontSize: 12, color: '#C9C2B2', marginTop: 2 }}>
                {selected.subtitle}
              </div>
            </div>

            <span
              style={{
                padding: '4px 10px',
                borderRadius: 9999,
                background: '#536B50',
                color: '#EDE8DC',
                fontSize: 11.5,
                fontWeight: 600,
                flexShrink: 0,
              }}
            >
              Ativo
            </span>
          </div>

          {/* Citadel Progress Bar */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                fontSize: 12,
                color: '#C9C2B2',
              }}
            >
              <span>Progresso do Reino</span>
              <span className="font-mono-num" style={{ color: '#EDE8DC', fontWeight: 500 }}>
                {citadelProgress}%
              </span>
            </div>
            <div
              style={{
                width: '100%',
                height: 6,
                borderRadius: 9999,
                background: '#2C322E',
                overflow: 'hidden',
              }}
            >
              <div
                style={{
                  width: `${citadelProgress}%`,
                  height: '100%',
                  borderRadius: 9999,
                  background: '#D8BC82',
                }}
              />
            </div>
          </div>

          {/* AFK Summary + Primary Action */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 10,
              paddingTop: 10,
              borderTop: '1px solid rgba(174, 184, 172, 0.15)',
            }}
          >
            <button
              type="button"
              onClick={() => {
                AudioService.playClick();
                setAfkModalOpen(true);
              }}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                background: 'transparent',
                border: 'none',
                padding: 0,
                color: '#C9C2B2',
                fontSize: 12,
                cursor: 'pointer',
              }}
            >
              <IconCoin size={15} color="#D8BC82" />
              <span>
                Fonte acumulada:{' '}
                <strong className="font-mono-num" style={{ color: '#EDE8DC' }}>
                  +{formatNumber(afkPending.gold)}
                </strong>
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                AudioService.playClick();
                selected.onAction();
              }}
              className="stitch-btn-primary"
              style={{ flexShrink: 0 }}
            >
              {selected.actionLabel}
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
