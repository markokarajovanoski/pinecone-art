import { useCatalog } from '../../context/catalogContext';
import HeroView from './Hero.view';

export default function Hero() {
  const { settings } = useCatalog();
  return <HeroView notice={settings.banner_text?.trim() || null} />;
}
