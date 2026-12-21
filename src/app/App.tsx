import { AnimatePresence, motion } from 'framer-motion';
import { MobileShell } from '@/components/layout/MobileShell';
import { BattleScreen } from '@/components/combat/BattleScreen';
import { AfkModal } from '@/components/screens/AfkModal';
import { CampaignScreen } from '@/components/screens/CampaignScreen';
import { CitadelScreen } from '@/components/screens/CitadelScreen';
import { FormationScreen } from '@/components/screens/FormationScreen';
import { HeroDetailScreen } from '@/components/screens/HeroDetailScreen';
import { HeroesScreen } from '@/components/screens/HeroesScreen';
import { InventoryScreen } from '@/components/screens/InventoryScreen';
import { QuestsModal, ShopModal } from '@/components/screens/QuestsShopModals';
import { SettingsScreen } from '@/components/screens/SettingsScreen';
import { AnimationShowcaseScreen } from '@/components/screens/AnimationShowcaseScreen';
import { SummonScreen } from '@/components/screens/SummonScreen';
import { TitleScreen } from '@/components/screens/TitleScreen';
import { WildsScreen } from '@/components/screens/WildsScreen';
import { useGameStore } from '@/store/useGameStore';

export function App() {
  const screen = useGameStore((s) => s.screen);
  const hideChrome =
    screen === 'title' ||
    screen === 'battle' ||
    screen === 'formation' ||
    screen === 'showcase';

  const renderScreen = () => {
    switch (screen) {
      case 'title':
        return <TitleScreen />;
      case 'citadel':
        return <CitadelScreen />;
      case 'wilds':
        return <WildsScreen />;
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
      case 'showcase':
        return <AnimationShowcaseScreen />;
      default:
        return <CampaignScreen />;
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
          transition={{ duration: 0.16 }}
          style={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0 }}
        >
          {renderScreen()}
        </motion.div>
      </AnimatePresence>
      <AfkModal />
      <QuestsModal />
      <ShopModal />
    </MobileShell>
  );
}

export default App;
