import { useCatalog } from '../../context/catalogContext';
import { useLanguage } from '../../i18n/languageContext';
import { deliveryLabel } from '../../lib/catalog';
import DeliveryView from './Delivery.view';

export default function Delivery() {
  const { settings } = useCatalog();
  const { lang, t } = useLanguage();
  return <DeliveryView fee={deliveryLabel(settings, t, lang)} />;
}
