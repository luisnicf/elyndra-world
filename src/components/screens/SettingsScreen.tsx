import { useState } from 'react';
import {
  IconVolume,
  IconVolumeOff,
  IconBolt,
  IconMagic,
  IconTrash,
  IconBack,
  IconSwords,
} from '@/components/ui/ElyndraIcons';
import { useGameStore } from '@/store/useGameStore';
import { FantasyButton, OrnatePanel } from '@/components/ui/FantasyPrimitives';

export function SettingsScreen() {
  const save = useGameStore((s) => s.save);
  const updateSettings = useGameStore((s) => s.updateSettings);
  const resetAccount = useGameStore((s) => s.resetAccount);
  const navigate = useGameStore((s) => s.navigate);

  const [confirmReset, setConfirmReset] = useState(false);

  return (
    <div
      className="scroll-fantasy obsidian-surface"
      style={{
        flex: 1,
        padding: '14px',
        display: 'flex',
        flexDirection: 'column',
        gap: 12,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <button
          type="button"
          onClick={() => navigate('campaign')}
          style={{
            width: 32,
            height: 32,
            borderRadius: 8,
            border: '1px solid rgba(201,164,92,0.5)',
            background: 'rgba(9,11,16,0.88)',
            color: '#F1D28A',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
          }}
        >
          <IconBack size={16} />
        </button>
        <h2 className="font-display" style={{ margin: 0, fontSize: 17, color: '#F1D28A' }}>
          Configurações
        </h2>
      </div>

      <OrnatePanel ornate style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 12 }}>
        <SettingToggle
          icon={save.settings.sfxEnabled ? <IconVolume size={17} /> : <IconVolumeOff size={17} />}
          title="Efeitos Sonoros (SFX)"
          desc="Sons de combate, recompensas e interface."
          value={save.settings.sfxEnabled}
          onChange={(v) => updateSettings({ sfxEnabled: v })}
        />

        <SettingToggle
          icon={<IconBolt size={17} />}
          title="Velocidade de Combate 2x"
          desc="Acelera batalhas automáticas por padrão."
          value={save.settings.battleSpeed >= 2}
          onChange={(v) => updateSettings({ battleSpeed: v ? 2 : 1 })}
        />

        <SettingToggle
          icon={<IconMagic size={17} />}
          title="Habilidades Supremas Automáticas"
          desc="Dispara ultimates automaticamente ao atingir 100%."
          value={save.settings.autoUltimate}
          onChange={(v) => updateSettings({ autoUltimate: v })}
        />
      </OrnatePanel>

      <OrnatePanel style={{ padding: 14 }}>
        <div className="font-display" style={{ fontSize: 13.5, color: '#f5d88e', marginBottom: 6 }}>
          Animation Showcase (Piloto 2D Skeletal)
        </div>
        <p style={{ margin: '0 0 10px', fontSize: 11.5, color: '#9eb0cb' }}>
          Teste o personagem-piloto Auren em tamanho ampliado com 18 animações esqueléticas, efeitos de combate e controle interativo.
        </p>
        <FantasyButton
          variant="astral"
          onClick={() => navigate('showcase')}
          style={{ width: '100%' }}
        >
          <IconSwords size={15} />
          Abrir Animation Showcase
        </FantasyButton>
      </OrnatePanel>

      <OrnatePanel style={{ padding: 14 }}>
        <div className="font-display" style={{ fontSize: 13.5, color: '#f5d88e', marginBottom: 6 }}>
          Salvamento Local & Idioma
        </div>
        <div style={{ fontSize: 12, color: '#cbd5e1', lineHeight: 1.6 }}>
          <div>Idioma atual: <strong>Português (Brasil)</strong> — estrutura i18n pronta para tradução.</div>
          <div>Versão do Schema de Save: <strong>v{save.schemaVersion}</strong></div>
          <div>Último salvamento: <strong>{new Date(save.updatedAt).toLocaleString('pt-BR')}</strong></div>
        </div>
      </OrnatePanel>

      <OrnatePanel style={{ padding: 14 }}>
        <div className="font-display" style={{ fontSize: 13.5, color: '#fca5a5', marginBottom: 6 }}>
          Zona de Reinício
        </div>
        <p style={{ margin: '0 0 10px', fontSize: 11.5, color: '#9eb0cb' }}>
          Reiniciar a conta local apaga heróis evoluídos, progresso de campanha, inventário e histórico salvos neste navegador.
        </p>

        {!confirmReset ? (
          <FantasyButton
            variant="crimson"
            onClick={() => setConfirmReset(true)}
            style={{ width: '100%' }}
          >
            <IconTrash size={15} />
            Reiniciar Conta Local
          </FantasyButton>
        ) : (
          <div style={{ display: 'flex', gap: 8 }}>
            <FantasyButton
              variant="ghost"
              onClick={() => setConfirmReset(false)}
              style={{ flex: 1 }}
            >
              Cancelar
            </FantasyButton>
            <FantasyButton
              variant="crimson"
              onClick={() => {
                setConfirmReset(false);
                resetAccount();
              }}
              style={{ flex: 1 }}
            >
              Confirmar Reinício
            </FantasyButton>
          </div>
        )}
      </OrnatePanel>
    </div>
  );
}

function SettingToggle({
  icon,
  title,
  desc,
  value,
  onChange,
}: {
  icon: React.ReactNode;
  title: string;
  desc: string;
  value: boolean;
  onChange: (next: boolean) => void;
}) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <div style={{ color: '#f5d88e' }}>{icon}</div>
        <div>
          <div style={{ fontSize: 13, fontWeight: 700, color: '#f4ecdc' }}>{title}</div>
          <div style={{ fontSize: 11, color: '#9eb0cb' }}>{desc}</div>
        </div>
      </div>
      <button
        type="button"
        onClick={() => onChange(!value)}
        style={{
          width: 48,
          height: 26,
          borderRadius: 99,
          border: '1px solid rgba(216,178,102,0.45)',
          background: value ? '#2ec492' : 'rgba(15,23,42,0.9)',
          position: 'relative',
          cursor: 'pointer',
          transition: 'background 0.2s ease',
          flexShrink: 0,
        }}
      >
        <span
          style={{
            position: 'absolute',
            top: 2,
            left: value ? 24 : 2,
            width: 20,
            height: 20,
            borderRadius: '50%',
            background: '#fff8e7',
            transition: 'left 0.2s ease',
          }}
        />
      </button>
    </div>
  );
}
