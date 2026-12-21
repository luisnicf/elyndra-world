import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  IconCitadel,
  IconMagic,
  IconSwords,
  IconScroll,
  IconLock,
  IconCoin,
  IconCrystal,
  IconStore,
} from '@/components/ui/ElyndraIcons';
import { QUESTS } from '@/data/quests/quests';
import { AudioService } from '@/services/AudioService';
import { useGameStore } from '@/store/useGameStore';
import { assetUrl } from '@/utils/assets';

interface WildsRegion {
  id: string;
  label: string;
  code: string;
  recommendedLevel: string;
  description: string;
  goldReward: string;
  relicReward: string;
  actionLabel: string;
  style: React.CSSProperties;
  icon: React.ReactNode;
  badge?: boolean;
  locked?: boolean;
  onAction: () => void;
}

export function WildsScreen() {
  const save = useGameStore((s) => s.save);
  const openPreBattle = useGameStore((s) => s.openPreBattle);
  const claimDailyBounty = useGameStore((s) => s.claimDailyBounty);
  const setQuestsModalOpen = useGameStore((s) => s.setQuestsModalOpen);
  const setShopModalOpen = useGameStore((s) => s.setShopModalOpen);

  const [selectedId, setSelectedId] = useState<string>('arena');

  const today = new Date().toISOString().slice(0, 10);
  const bountyReady = save.claimedBountiesDate !== today;
  const claimableQuests = QUESTS.filter(
    (q) => !save.claimedQuests.includes(q.id) && q.getProgress(save) >= q.target
  ).length;
  const completedCount = save.campaign.completedStages.length;
  const eclipseUnlocked = completedCount >= 4;

  const regions: WildsRegion[] = [
    {
      id: 'tower',
      label: 'Torre dos Ecos',
      code: 'Desafio 1-4',
      recommendedLevel: 'Nv. 6+',
      description:
        'Sentinela antiga nas colinas do norte. Enfrente guardiões ancestrais para conquistar essência e ouro.',
      goldReward: '+1.200',
      relicReward: '2× Essência',
      actionLabel: 'Desafiar Torre',
      style: { top: '20%', left: '4%' },
      icon: <IconCitadel size={14} color="#C9C2B2" />,
      onAction: () => openPreBattle('1-4'),
    },
    {
      id: 'arena',
      label: 'Arena dos Guardiões',
      code: 'Desafio 2-1',
      recommendedLevel: 'Nv. 10+',
      description:
        'Prove o valor da sua formação nas ruínas de pedra antiga para conquistar insígnias de honra e ouro.',
      goldReward: '+1.800',
      relicReward: '3× Relíquia',
      actionLabel: 'Explorar Região',
      style: { top: '24%', right: '6%' },
      icon: <IconSwords size={14} color="#D8BC82" />,
      onAction: () => openPreBattle('2-1'),
    },
    {
      id: 'rift',
      label: 'Fenda de Aethel',
      code: 'Desafio 2-4',
      recommendedLevel: 'Nv. 14+',
      description:
        'Vórtice arcano que pulsa no coração do vale. Derrote anomalias astrais para obter cristais raros.',
      goldReward: '+2.400',
      relicReward: '+120 Cristais',
      actionLabel: 'Entrar na Fenda',
      style: { top: '48%', left: '10%' },
      icon: <IconMagic size={14} color="#7AA8BE" />,
      onAction: () => openPreBattle('2-4'),
    },
    {
      id: 'bounties',
      label: 'Contratos · Diária',
      code: bountyReady ? 'Disponível Hoje' : 'Concluído Hoje',
      recommendedLevel: 'Diário',
      description:
        'Missões rápidas da vila mercantil de Elyndra. Colete sua recompensa diária de ouro e cristais.',
      goldReward: '+900',
      relicReward: '+80 Cristais',
      actionLabel: bountyReady ? 'Coletar Diária' : 'Já Coletado',
      style: { bottom: '28%', right: '4%' },
      icon: <IconScroll size={14} color="#D8BC82" />,
      badge: bountyReady,
      onAction: () => claimDailyBounty(),
    },
    {
      id: 'eclipse',
      label: 'Trono do Eclipse',
      code: 'Chefe 3-4',
      recommendedLevel: 'Nv. 20+',
      description:
        'Fortaleza costeira envolta em névoa sombria. Apenas formações lendárias sobrevivem ao seu guardião.',
      goldReward: '+4.200',
      relicReward: 'Relíquia Épica',
      actionLabel: 'Enfrentar Chefe',
      style: { bottom: '6%', right: '8%' },
      icon: eclipseUnlocked ? <IconSwords size={14} color="#D8BC82" /> : <IconLock size={14} color="#AEB8AC" />,
      locked: !eclipseUnlocked,
      onAction: () => openPreBattle('3-4'),
    },
  ];

  const discoveredCount = eclipseUnlocked ? 5 : 4;
  const selected = regions.find((r) => r.id === selectedId) ?? regions[1];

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
      {/* Stitch Illustrated Cartography Map Background */}
      <div style={{ position: 'absolute', inset: 0, zIndex: 0, pointerEvents: 'none' }}>
        <motion.img
          src={assetUrl('assets/ui/redesign/backgrounds/lands_bg.jpg')}
          alt="Mapa cartográfico das Terras Selvagens"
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
              'linear-gradient(180deg, rgba(24, 29, 25, 0.84) 0%, rgba(24, 29, 25, 0.14) 32%, rgba(24, 29, 25, 0.22) 64%, rgba(24, 29, 25, 0.94) 100%)',
          }}
        />
      </div>

      {/* Main Cartographic View */}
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
        {/* Header Row */}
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
              Cartografia de Elyndra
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
              Terras Selvagens
            </h1>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexShrink: 0 }}>
            <span
              className="font-mono-num"
              style={{
                padding: '6px 10px',
                borderRadius: 9999,
                background: 'rgba(32, 37, 33, 0.86)',
                backdropFilter: 'blur(10px)',
                border: '1px solid rgba(174, 184, 172, 0.22)',
                fontSize: 11.5,
                color: '#EDE8DC',
                whiteSpace: 'nowrap',
              }}
            >
              {discoveredCount}/5 Descobertas
            </span>

            <button
              type="button"
              aria-label="Loja das Terras"
              onClick={() => {
                AudioService.playClick();
                setShopModalOpen(true);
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
              <IconStore size={15} color="#D8BC82" />
            </button>

            <button
              type="button"
              aria-label="Missões das Terras"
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

        {/* Map Points of Interest */}
        <div style={{ position: 'relative', flex: 1, minHeight: 220, margin: '8px 0' }}>
          {regions.map((region) => {
            const isSelected = selected.id === region.id;
            return (
              <button
                key={region.id}
                type="button"
                onClick={() => {
                  AudioService.playClick();
                  setSelectedId(region.id);
                }}
                className={`stitch-pin ${isSelected ? 'stitch-pin-active' : ''}`}
                style={{
                  position: 'absolute',
                  ...region.style,
                  opacity: region.locked && !isSelected ? 0.82 : 1,
                }}
              >
                {region.icon}
                <span>{region.label}</span>
                {region.badge && (
                  <span
                    style={{
                      width: 7,
                      height: 7,
                      borderRadius: '50%',
                      background: '#D8BC82',
                    }}
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* Selected Region Detail Sheet */}
        <section
          className="stitch-sheet"
          style={{
            padding: '14px 16px',
            display: 'flex',
            flexDirection: 'column',
            gap: 10,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 10 }}>
            <div>
              <div
                style={{
                  fontSize: 11,
                  fontWeight: 600,
                  textTransform: 'uppercase',
                  letterSpacing: '0.07em',
                  color: '#D8BC82',
                }}
              >
                Região Selecionada · {selected.code}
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
            </div>
            <span className="font-mono-num" style={{ fontSize: 12, color: '#C9C2B2', flexShrink: 0 }}>
              {selected.recommendedLevel}
            </span>
          </div>

          <p style={{ margin: 0, fontSize: 12.5, lineHeight: 1.48, color: '#C9C2B2' }}>
            {selected.description}
          </p>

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
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <span
                className="font-mono-num"
                style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 12, color: '#EDE8DC' }}
              >
                <IconCoin size={14} color="#D8BC82" />
                {selected.goldReward}
              </span>
              <span
                className="font-mono-num"
                style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 12, color: '#EDE8DC' }}
              >
                <IconCrystal size={14} color="#A98758" />
                {selected.relicReward}
              </span>
            </div>

            <button
              type="button"
              onClick={() => {
                AudioService.playClick();
                selected.onAction();
              }}
              disabled={selected.id === 'bounties' && !bountyReady}
              className="stitch-btn-primary"
              style={{ flexShrink: 0, whiteSpace: 'nowrap' }}
            >
              {selected.actionLabel}
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
