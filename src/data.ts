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
    background: string;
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

const ENV_WHATSAPP_DIGITS =
  typeof import.meta !== 'undefined' && import.meta.env?.VITE_WHATSAPP_PHONE
    ? String(import.meta.env.VITE_WHATSAPP_PHONE).replace(/\D/g, '')
    : '';

const DEFAULT_WHATSAPP = ENV_WHATSAPP_DIGITS
  ? `https://wa.me/${ENV_WHATSAPP_DIGITS}`
  : 'https://wa.me/79870188818';

export const CONFIG: ShopConfig = {
  shopName: 'Признание',
  slogan: '',
  subtitle: 'Свежие цветы, готовые букеты и цветочные композиции',
  heroCtaLabel: 'Выбрать букет',
  heroImage: '/images/priznanie-perfomance.webp',
  heroFocus: 'center 35%',
  logo: '/images/priznanie-logo.webp',
  city: 'Челябинск',
  phone: '+7 (939) 395-88-88',
  whatsapp: '',
  telegram: '',
  vk: '',
  address: 'Челябинск, посёлок Западный, микрорайон Конфетти, ул. Дружбы, 1Б',
  hours: '',
  mapUrl:
    'https://yandex.ru/maps/org/priznaniye/156970441324?si=g9hvgwt435uv8qa1mf93zdvjrm',
  ratingScore: 4.4,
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
    'Магазин цветов «Признание» — посёлок Западный, микрорайон Конфетти, ул. Дружбы, 1Б.',
  aboutFacts: [
    '4,4 на Яндекс Картах · 6 отзывов',
    'Свежие цветы, букеты и композиции в корзинках',
    'Доставка цветов и самовывоз',
    'Оплата: Картой, Наличными, Переводом (СБП)',
  ],
  customOrderTitle:
    'Не нашли нужный букет? Напишите, соберём под ваш повод и бюджет',
  faq: [
    {
      q: 'Где находится магазин «Признание»?',
      a: 'Самовывоз по адресу: Челябинск, посёлок Западный, микрорайон Конфетти, ул. Дружбы, 1Б.',
    },
    {
      q: 'Есть ли доставка цветов?',
      a: 'Да, доставка есть — стоимость и удобное время уточняются при оформлении заказа.',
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
      src: '/images/priznanie-korzinka.webp',
      alt: 'Композиция «Корзинка» с нежно-розовыми и белыми хризантемами в белой плетёной корзине',
      variant: 'tall',
      focus: 'center 55%',
    },
    {
      src: '/images/priznanie-sweet.webp',
      alt: 'Букет «Sweet» с розовыми розами и белыми хризантемами в мятной упаковке',
      variant: 'medium',
      focus: 'center 45%',
    },
    {
      src: '/images/priznanie-love.webp',
      alt: 'Букет «Love» с малиновыми розами, белыми хризантемами и эвкалиптом в лавандовой упаковке',
      variant: 'medium',
      focus: 'center 48%',
    },
    {
      src: '/images/priznanie-rozovy.webp',
      alt: 'Букет «Розовый» из белых и нежно-розовых хризантем с гипсофилой',
      variant: 'tall',
      focus: 'center 48%',
    },
    {
      src: '/images/priznanie-lyubimoy.webp',
      alt: 'Композиция «Любимой» с розовыми и белыми хризантемами в белой корзинке',
      variant: 'medium',
      focus: 'center 52%',
    },
    {
      src: '/images/priznanie-onelove.webp',
      alt: 'Букет «Onelove» с белыми лилиями, хризантемами и эвкалиптом',
      variant: 'medium',
      focus: 'center 45%',
    },
  ],
  bouquets: [
    {
      id: 'perfomance',
      name: 'Букет "Perfomance"',
      price: 4600,
      photo: '/images/priznanie-perfomance.webp',
      description:
        'Бордовые розы, белые хризантемы, розовые бутоны и эвкалипт в бордовой упаковке',
      focus: 'center 42%',
      category: 'Букеты',
    },
    {
      id: 'sweet',
      name: 'Букет "Sweet"',
      price: 3650,
      photo: '/images/priznanie-sweet.webp',
      description:
        'Розовые кустовые розы, белые ромашковые хризантемы и гипсофила в мятной упаковке',
      focus: 'center 45%',
      category: 'Букеты',
    },
    {
      id: 'wow',
      name: 'Букет "Wow"',
      price: 3500,
      photo: '/images/priznanie-wow.webp',
      description:
        'Роза белая эквадор, белый амарантус и зелень в сиреневой упаковке',
      focus: 'center 45%',
      category: 'Букеты',
    },
    {
      id: 'onelove',
      name: 'Букет "Onelove"',
      price: 3400,
      photo: '/images/priznanie-onelove.webp',
      description:
        'Лилия 2 шт., белые хризантемы и эвкалипт в фиолетово-розовой упаковке',
      focus: 'center 42%',
      category: 'Букеты',
    },
    {
      id: 'love',
      name: 'Букет "Love"',
      price: 3000,
      photo: '/images/priznanie-love.webp',
      description:
        'Белые хризантемы, малиновые розы и эвкалипт в лавандовой упаковке',
      focus: 'center 48%',
      category: 'Букеты',
    },
    {
      id: 'mini',
      name: 'Корзинка "Mini"',
      price: 1950,
      photo: '/images/priznanie-mini.webp',
      description:
        'Розовые розы и белые хризантемы в розовой мини-корзинке с лентой',
      focus: 'center 52%',
      category: 'Корзины',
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
      ? `Здравствуйте! Хочу заказать букет «${bouquet.name}» (${quantity} шт.) за ${formatRuPrice(total)} ₽`
      : `Здравствуйте! Хочу заказать букет «${bouquet.name}» за ${bouquet.priceFormatted} ₽`;

  return buildOrderUrlWithText(base, text);
}
