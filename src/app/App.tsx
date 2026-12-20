import { AnimatePresence, motion } from 'framer-motion';
import { MobileShell } from '@/components/layout/MobileShell';
import { BattleScreen } from '@/components/combat/BattleScreen';
import { AfkModal } from '@/components/screens/AfkModal';
import { CampaignScreen } from '@/components/screens/CampaignScreen';
import { FormationScreen } from '@/components/screens/FormationScreen';
import { HeroDetailScreen } from '@/components/screens/HeroDetailScreen';
import { HeroesScreen } from '@/components/screens/HeroesScreen';
import { HubScreen } from '@/components/screens/HubScreen';
import { InventoryScreen } from '@/components/screens/InventoryScreen';
import { SettingsScreen } from '@/components/screens/SettingsScreen';
import { SummonScreen } from '@/components/screens/SummonScreen';
import { TitleScreen } from '@/components/screens/TitleScreen';
import { useGameStore } from '@/store/useGameStore';

export function App() {
  const screen = useGameStore((s) => s.screen);
  const hideChrome = screen === 'title' || screen === 'battle';

  const renderScreen = () => {
    switch (screen) {
      case 'title':
        return <TitleScreen />;
      case 'hub':
        return <HubScreen />;
      case 'campaign':
        return <CampaignScreen />;
      case 'battle':
        return <BattleScreen />;
      case 'heroes':
        return <HeroesScreen />;
      case 'hero_detail':
        return <HeroDetailScreen />;
      case 'formation':
        return <FormationScreen />;
      case 'inventory':
        return <InventoryScreen />;
      case 'summon':
        return <SummonScreen />;
      case 'settings':
        return <SettingsScreen />;
      default:
        return <HubScreen />;
    }
  };

  return (
    <MobileShell hideChrome={hideChrome}>
      <AnimatePresence mode="wait">
        <motion.div
          key={screen}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          style={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0 }}
        >
          {renderScreen()}
        </motion.div>
      </AnimatePresence>
      <AfkModal />
    </MobileShell>
  );
}

export default App;
