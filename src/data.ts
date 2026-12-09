// ============================================================================
// ЕДИНАЯ КОНФИГУРАЦИЯ МАГАЗИНА (CONFIG)
// Меняйте только значения ниже — дизайн, цвета, контакты, тексты и каталог
// обновятся автоматически. Если оставить текстовое поле пустым (''),
// соответствующий блок или кнопка будут скрыты.
// ============================================================================

export interface ConfigBouquet {
  name: string;
  price: number;
  photo: string;
  description: string;
  id?: string;
  images?: string[];
  focus?: string;
  category?: 'Букеты' | 'Корзины' | string;
}

export interface ConfigWorkItem {
  src: string;
  alt: string;
  variant?: 'tall' | 'medium';
  focus?: string;
}

export interface ConfigBenefitItem {
  title: string;
  text: string;
}

export interface ConfigFaqItem {
  q: string;
  a: string;
}

export interface ShopConfig {
  shopName: string;
  slogan: string;
  subtitle: string;
  heroCtaLabel: string;
  heroImage: string;
  heroFocus: string;
  logo: string;
  city: string;
  phone: string;
  whatsapp: string;
  telegram: string;
  vk: string;
  address: string;
  hours: string;
  mapUrl: string;
  ratingScore: number;
  orderLink: string;
  demo: boolean;
  colors: {
    primary: string;
    accent: string;
    background?: string;
  };
  priceNote: string;
  deliverySummaryNote: string;
  paymentMethods: string[];
  benefits: ConfigBenefitItem[];
  orderSteps: string[];
  aboutLead: string;
  aboutFacts: string[];
  customOrderTitle: string;
  faq: ConfigFaqItem[];
  works: ConfigWorkItem[];
  bouquets: ConfigBouquet[];
}

const ENV_SITE_URL =
  typeof import.meta !== 'undefined' && import.meta.env?.VITE_SITE_URL
    ? String(import.meta.env.VITE_SITE_URL).trim().replace(/\/+$/, '')
    : '';

export const CONFIG: ShopConfig = {
  shopName: 'Клевер',
  slogan: 'Цветы с доставкой во Владивостоке',
  subtitle:
    'В цветочном салоне «Клевер» вас ждут свежие цветы и букеты на любой вкус и случай',
  heroCtaLabel: 'Выбрать букет',
  heroImage: '/images/klever-roses.webp',
  heroFocus: 'center 52%',
  logo: '/images/klever-logo.webp',
  city: 'Владивосток',
  phone: '',
  whatsapp: '',
  telegram: '',
  vk: '',
  address: 'Владивосток, Светланская ул., 21',
  hours: 'до 20:00',
  mapUrl:
    'https://yandex.ru/maps/org/klever/171256549816?si=g9hvgwt435uv8qa1mf93zdvjrm',
  ratingScore: 4.9,
  orderLink: 'https://t.me/rzv159',
  demo: true,
  colors: {
    primary: '#1A1A1A',
    accent: '#5E2A35',
    background: '#F6F3EF',
  },
  priceNote: '',
  deliverySummaryNote: 'Стоимость и время доставки уточняйте при заказе',
  paymentMethods: ['Картой', 'Наличными', 'Переводом (СБП)'],
  benefits: [
    {
      title: 'Подбор под повод',
      text: 'Расскажите, кому и по какому поводу. Предложим варианты под ваш бюджет',
    },
    {
      title: 'Фото перед выдачей',
      text: 'Покажем готовый букет до выдачи, чтобы вы были уверены в выборе',
    },
    {
      title: 'Аккуратная упаковка',
      text: 'Упакуем так, чтобы букет красиво дошёл до получателя',
    },
    {
      title: 'Заказ без звонков',
      text: 'Выберите букет, укажите дату и время. Заказ придёт нам в Telegram',
    },
  ],
  orderSteps: [
    '1. Выберите букет',
    '2. Укажите адрес, дату и время',
    '3. Отправьте заказ, флорист подтвердит детали',
  ],
  aboutLead:
    'Магазин цветов «Клевер» во Владивостоке — Светланская ул., 21.',
  aboutFacts: [
    '4,9 на Яндекс Картах · 23 отзыва',
    'Свежие цветы и букеты на любой вкус и случай',
    'Доставка во Владивостоке и самовывоз (до 20:00)',
    'Оплата: Картой, Наличными, Переводом (СБП)',
  ],
  customOrderTitle:
    'Не нашли нужный букет? Напишите, соберём под ваш повод и бюджет',
  faq: [
    {
      q: 'Где находится магазин «Клевер» и как вы работаете?',
      a: 'Самовывоз по адресу: Владивосток, Светланская ул., 21. Магазин открыт до 20:00.',
    },
    {
      q: 'Есть ли доставка по Владивостоку?',
      a: 'Да, доставка во Владивостоке есть — стоимость и удобное время уточняются при оформлении заказа.',
    },
    {
      q: 'Можно ли добавить открытку или собрать букет по бюджету?',
      a: 'Да, укажите пожелания по составу, бюджету и тексту открытки при оформлении заказа.',
    },
    {
      q: 'Какие способы оплаты доступны?',
      a: 'Оплата картой, наличными или переводом (СБП).',
    },
  ],
  works: [
    {
      src: '/images/klever-blue-white.webp',
      alt: 'Букет с белыми хризантемами, синими орхидеями и статицей в мятной упаковке',
      variant: 'tall',
      focus: 'center 48%',
    },
    {
      src: '/images/klever-lilac.webp',
      alt: 'Букет из сиреневых хризантем с белой гипсофилой в лавандовой упаковке',
      variant: 'medium',
      focus: 'center 52%',
    },
    {
      src: '/images/klever-green.webp',
      alt: 'Букет с белыми и зелёными гвоздиками и альстромерией в салатовой упаковке',
      variant: 'medium',
      focus: 'center 46%',
    },
    {
      src: '/images/klever-roses.webp',
      alt: 'Букет из красных роз с гипсофилой в кремовой упаковке',
      variant: 'tall',
      focus: 'center 55%',
    },
    {
      src: '/images/klever-mix.webp',
      alt: 'Пышный букет из белых, розовых и голубых хризантем в малиновой упаковке',
      variant: 'medium',
      focus: 'center 48%',
    },
    {
      src: '/images/klever-basket.webp',
      alt: 'Цветочная композиция в сиреневой сумочке с розами и альстромерией',
      variant: 'medium',
      focus: 'center 52%',
    },
  ],
  bouquets: [
    {
      id: 'klever-1',
      name: 'Букет',
      price: 3500,
      photo: '/images/klever-blue-white.webp',
      description:
        'Белые хризантемы, синие орхидеи и фиолетовая статица в мятной упаковке',
      focus: 'center 48%',
      category: 'Букеты',
    },
    {
      id: 'klever-2',
      name: 'Букет',
      price: 2500,
      photo: '/images/klever-lilac.webp',
      description:
        'Сиреневые хризантемы с белой гипсофилой в лавандовой упаковке',
      focus: 'center 52%',
      category: 'Букеты',
    },
    {
      id: 'klever-3',
      name: 'Букет',
      price: 3000,
      photo: '/images/klever-green.webp',
      description:
        'Белые и зелёные гвоздики, альстромерия и сиреневая статица в салатовой упаковке',
      focus: 'center 46%',
      category: 'Букеты',
    },
    {
      id: 'klever-4',
      name: 'Букет',
      price: 3500,
      photo: '/images/klever-roses.webp',
      description:
        'Красные розы с белой гипсофилой и зеленью в кремовой упаковке',
      focus: 'center 55%',
      category: 'Букеты',
    },
    {
      id: 'klever-5',
      name: 'Букет',
      price: 3500,
      photo: '/images/klever-mix.webp',
      description:
        'Белые, розовые и голубые хризантемы с гипсофилой в малиновой упаковке',
      focus: 'center 48%',
      category: 'Букеты',
    },
    {
      id: 'klever-6',
      name: 'Букет',
      price: 1500,
      photo: '/images/klever-basket.webp',
      description:
        'Розовые и бордовые розы, белая хризантема и альстромерия в сиреневой сумочке',
      focus: 'center 52%',
      category: 'Букеты',
    },
  ],
};

// ============================================================================
// ПРОИЗВОДНЫЕ ТИПЫ И ХЕЛПЕРЫ НА ОСНОВЕ CONFIG
// ============================================================================

export interface Bouquet {
  id: string;
  name: string;
  composition: string;
  price: number;
  priceFormatted: string;
  image: string;
  images: string[];
  focus?: string;
  category: string;
}

export function formatRuPrice(value: number): string {
  return new Intl.NumberFormat('ru-RU').format(value);
}

export const SITE_CONFIG = {
  siteUrl: ENV_SITE_URL,
  whatsappPhone: CONFIG.whatsapp.replace(/\D/g, ''),
};

export const BOUQUETS: Bouquet[] = CONFIG.bouquets.map((item, idx) => {
  const photos =
    item.images && item.images.length > 0
      ? item.images.filter(Boolean)
      : item.photo
      ? [item.photo]
      : [];

  return {
    id: item.id?.trim() || `bouquet-${idx + 1}`,
    name: item.name,
    composition: item.description,
    price: item.price,
    priceFormatted: formatRuPrice(item.price),
    image: item.photo || photos[0] || '',
    images: photos,
    focus: item.focus,
    category: item.category?.trim() || 'Букеты',
  };
});

export function buildPhoneHref(phone: string): string {
  const trimmed = phone.trim();
  if (!trimmed) return '';
  const digits = trimmed.replace(/\D/g, '');
  if (!digits) return '';
  if (digits.length === 11 && digits.startsWith('8')) {
    return `tel:+7${digits.slice(1)}`;
  }
  return trimmed.startsWith('+') ? `tel:+${digits}` : `tel:+${digits}`;
}

export function buildOrderUrlWithText(baseLink: string, text: string): string {
  const trimmed = baseLink.trim();
  if (!trimmed) return '';

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return '';
    }
    parsed.searchParams.set('text', text);
    return parsed.toString();
  } catch {
    return '';
  }
}

export function buildBouquetOrderUrl(
  bouquet?: Bouquet | null,
  quantity = 1
): string {
  const base = CONFIG.orderLink.trim();
  if (!base) return '';
  if (!bouquet) return base;

  const total = bouquet.price * Math.max(1, quantity);
  const text =
    quantity > 1
      ? `Здравствуйте! Хочу заказать «${bouquet.name}» (${quantity} шт.) за ${formatRuPrice(total)} ₽`
      : `Здравствуйте! Хочу заказать «${bouquet.name}» за ${bouquet.priceFormatted} ₽`;

  return buildOrderUrlWithText(base, text);
}
