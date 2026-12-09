import { CSSProperties, Suspense, lazy, useEffect, useRef, useState } from 'react';
import {
  BOUQUETS,
  Bouquet,
  CONFIG,
  SITE_CONFIG,
  buildPhoneHref,
  formatRuPrice,
} from './data';
import {
  GALLERY_WORK_IMAGES,
  GalleryWorkItem,
  resolveImageAsset,
} from './imageMap';
import {
  LEGAL_DOCUMENTS,
  LEGAL_DOC_LIST,
  LegalDocSlug,
  resolveLegalSlugFromLocation,
} from './legalData';
import { BouquetModal } from './components/BouquetModal';
import { CartItem, CartModal } from './components/CartModal';
import {
  ArrowUpRightIcon,
  CartBagIcon,
  CloseIcon,
  PlusIcon,
} from './components/BenefitIcons';
import { YandexRatingPill } from './components/YandexRatingPill';

const LegalPage = lazy(() =>
  import('./components/LegalPage').then((mod) => ({ default: mod.LegalPage }))
);
const ImageZoomModal = lazy(() =>
  import('./components/ImageZoomModal').then((mod) => ({
    default: mod.ImageZoomModal,
  }))
);

const CART_STORAGE_KEY = 'vtsvetakh_cart_v1';
const ALL_CATEGORIES = ['Все', 'Букеты', 'Корзины'] as const;

const highPriorityImgProps = {
  fetchpriority: 'high',
} as unknown as React.ImgHTMLAttributes<HTMLImageElement>;

function loadStoredCart(): CartItem[] {
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const byId = new Map(BOUQUETS.map((b) => [b.id, b]));
    return parsed
      .map((entry: { id?: string; quantity?: number }) => {
        const bouquet = entry?.id ? byId.get(entry.id) : undefined;
        const quantity =
          typeof entry?.quantity === 'number' && entry.quantity > 0
            ? Math.floor(entry.quantity)
            : 0;
        if (!bouquet || quantity <= 0) return null;
        return { bouquet, quantity };
      })
      .filter((item): item is CartItem => item !== null);
  } catch {
    return [];
  }
}

function saveStoredCart(items: CartItem[]): void {
  try {
    const payload = items.map((item) => ({
      id: item.bouquet.id,
      quantity: item.quantity,
    }));
    window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage quota or private mode errors
  }
}

export default function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeCategory, setActiveCategory] = useState<string>('Все');
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  const [failedBouquetIds, setFailedBouquetIds] = useState<
    Record<string, boolean>
  >({});
  const [failedWorkIds, setFailedWorkIds] = useState<Record<string, boolean>>(
    {}
  );
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [logoImgFailed, setLogoImgFailed] = useState(false);

  const [cartItems, setCartItems] = useState<CartItem[]>(() =>
    typeof window !== 'undefined' ? loadStoredCart() : []
  );
  const [cartOpen, setCartOpen] = useState(false);

  const [bagPulse, setBagPulse] = useState(false);
  const [toastVisible, setToastVisible] = useState(false);
  const bagTimerRef = useRef<number | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const [detailBouquet, setDetailBouquet] = useState<Bouquet | null>(null);
  const [zoomedWork, setZoomedWork] = useState<GalleryWorkItem | null>(null);
  const [activeLegalSlug, setActiveLegalSlug] = useState<LegalDocSlug | null>(
    () =>
      typeof window !== 'undefined'
        ? resolveLegalSlugFromLocation(
            window.location.pathname,
            window.location.search
          )
        : null
  );

  const shopName = CONFIG.shopName.trim();
  const slogan = CONFIG.slogan.trim();
  const subtitle = CONFIG.subtitle.trim();
  const heroCtaLabel = CONFIG.heroCtaLabel.trim();
  const heroImage = CONFIG.heroImage.trim();
  const logoSrc = CONFIG.logo.trim();
  const phone = CONFIG.phone.trim();
  const phoneHref = buildPhoneHref(phone);
  const address = CONFIG.address.trim();
  const hours = CONFIG.hours.trim();
  const city = CONFIG.city.trim();
  const mapUrl = CONFIG.mapUrl.trim();
  const whatsappUrl = CONFIG.whatsapp.trim();
  const telegramUrl = CONFIG.telegram.trim();
  const vkUrl = CONFIG.vk.trim();
  const aboutLead = CONFIG.aboutLead.trim();
  const aboutFacts = CONFIG.aboutFacts.filter((item) => item.trim().length > 0);
  const benefits = CONFIG.benefits.filter(
    (item) => item.title.trim().length > 0 || item.text.trim().length > 0
  );
  const orderSteps = CONFIG.orderSteps.filter((item) => item.trim().length > 0);
  const faqItems = CONFIG.faq.filter(
    (item) => item.q.trim().length > 0 && item.a.trim().length > 0
  );
  const customOrderTitle = CONFIG.customOrderTitle.trim();

  const heroAsset = resolveImageAsset(heroImage);

  const bouquetsWithPhotos = BOUQUETS.filter(
    (item) => item.image.trim().length > 0 && !failedBouquetIds[item.id]
  );

  const visibleCategories = ALL_CATEGORIES.filter((category) => {
    if (category === 'Все') return true;
    return bouquetsWithPhotos.some((item) => item.category === category);
  });

  const effectiveCategory = visibleCategories.includes(
    activeCategory as (typeof ALL_CATEGORIES)[number]
  )
    ? activeCategory
    : 'Все';

  const filteredBouquets = bouquetsWithPhotos.filter((item) =>
    effectiveCategory === 'Все' ? true : item.category === effectiveCategory
  );

  const visibleWorks = GALLERY_WORK_IMAGES.filter(
    (item) => item.src.trim().length > 0 && !failedWorkIds[item.id]
  );

  const messengerLinks = [
    whatsappUrl ? { label: 'WhatsApp', url: whatsappUrl } : null,
    telegramUrl ? { label: 'Telegram', url: telegramUrl } : null,
    vkUrl ? { label: 'ВКонтакте', url: vkUrl } : null,
  ].filter((item): item is { label: string; url: string } => item !== null);

  const hasAboutSection = Boolean(aboutLead || aboutFacts.length > 0 || mapUrl);
  const hasCustomOrderSection = Boolean(
    customOrderTitle || messengerLinks.length > 0
  );
  const hasContactsSection = Boolean(
    phoneHref || address || hours || mapUrl || messengerLinks.length > 0
  );

  const menuLinks = [
    ...(bouquetsWithPhotos.length > 0
      ? [{ href: '#catalog', label: 'Каталог' }]
      : []),
    ...(benefits.length > 0
      ? [{ href: '#benefits', label: 'Почему мы' }]
      : []),
    ...(orderSteps.length > 0
      ? [{ href: '#how-to-order', label: 'Как заказать' }]
      : []),
    ...(hasAboutSection ? [{ href: '#about', label: 'О магазине' }] : []),
    ...(visibleWorks.length > 0 ? [{ href: '#works', label: 'Работы' }] : []),
    ...(faqItems.length > 0 ? [{ href: '#faq', label: 'Вопросы' }] : []),
    ...(hasContactsSection ? [{ href: '#contacts', label: 'Контакты' }] : []),
  ];

  const cartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);
  const cartSum = cartItems.reduce(
    (sum, item) => sum + item.bouquet.price * item.quantity,
    0
  );

  // Sync CONFIG.colors into CSS variables
  useEffect(() => {
    if (typeof document === 'undefined') return;
    const root = document.documentElement;
    if (CONFIG.colors.primary.trim()) {
      root.style.setProperty('--ink', CONFIG.colors.primary.trim());
    }
    if (CONFIG.colors.accent.trim()) {
      root.style.setProperty('--accent', CONFIG.colors.accent.trim());
    }
    if (CONFIG.colors.background?.trim()) {
      root.style.setProperty('--bg', CONFIG.colors.background.trim());
    }
  }, []);

  // Browser history sync for legal pages (/privacy, /consent, /operator, /terms)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const handlePopState = () => {
      setActiveLegalSlug(
        resolveLegalSlugFromLocation(
          window.location.pathname,
          window.location.search
        )
      );
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Per-page unique <title>, meta description, og:url, and canonical URL from CONFIG
  useEffect(() => {
    if (typeof document === 'undefined' || typeof window === 'undefined') return;

    const activeDoc = activeLegalSlug
      ? LEGAL_DOCUMENTS[activeLegalSlug]
      : null;

    const cityPart = city ? ` в г. ${city}` : '';
    const defaultTitle = shopName
      ? `${shopName} — авторские букеты и доставка цветов${city ? ` (${city})` : ''}`
      : 'Авторские букеты и доставка цветов';
    const defaultDescription = [
      shopName ? `Цветочная мастерская «${shopName}»` : 'Цветочная мастерская',
      address || cityPart,
      subtitle,
    ]
      .filter(Boolean)
      .join('. ');

    const title = activeDoc
      ? activeDoc.seoTitle
      : detailBouquet
      ? `Букет «${detailBouquet.name}»${shopName ? ` — ${shopName}` : ''}`
      : defaultTitle;

    const description = activeDoc
      ? activeDoc.seoDescription
      : detailBouquet
      ? `${detailBouquet.name}: ${detailBouquet.composition}. ${detailBouquet.priceFormatted} ₽${
          shopName ? ` — ${shopName}` : ''
        }${city ? `, ${city}` : ''}.`
      : defaultDescription;

    document.title = title;

    const baseOrigin = SITE_CONFIG.siteUrl || window.location.origin;
    const canonicalPath = activeDoc ? activeDoc.path : '/';
    const canonicalUrl = `${baseOrigin}${canonicalPath}`;

    const setMetaContent = (selector: string, content: string) => {
      const tag = document.querySelector(selector);
      if (tag) tag.setAttribute('content', content);
    };

    setMetaContent('meta[name="description"]', description);
    setMetaContent('meta[property="og:title"]', title);
    setMetaContent('meta[property="og:description"]', description);
    if (shopName) {
      setMetaContent('meta[property="og:site_name"]', shopName);
    }
    if (CONFIG.colors.background?.trim()) {
      setMetaContent('meta[name="theme-color"]', CONFIG.colors.background.trim());
    }
    if (heroImage) {
      const absHero = heroImage.startsWith('http')
        ? heroImage
        : `${baseOrigin}${heroImage}`;
      setMetaContent('meta[property="og:image"]', absHero);
      setMetaContent('meta[name="twitter:image"]', absHero);
    }
    setMetaContent('meta[name="twitter:title"]', title);
    setMetaContent('meta[name="twitter:description"]', description);

    const canonicalEl = document.querySelector('link[rel="canonical"]');
    if (canonicalEl) canonicalEl.setAttribute('href', canonicalUrl);

    let ogUrlEl = document.querySelector('meta[property="og:url"]');
    if (!ogUrlEl) {
      ogUrlEl = document.createElement('meta');
      ogUrlEl.setAttribute('property', 'og:url');
      document.head.appendChild(ogUrlEl);
    }
    ogUrlEl.setAttribute('content', canonicalUrl);
  }, [activeLegalSlug, detailBouquet, shopName, city, address, subtitle, heroImage]);

  // Open shared ?bouquet=<id> link automatically on initial mount
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const sharedId = params.get('bouquet');
    if (sharedId) {
      const found = BOUQUETS.find((b) => b.id === sharedId);
      if (found) {
        setDetailBouquet(found);
      }
    }
  }, []);

  useEffect(() => {
    saveStoredCart(cartItems);
  }, [cartItems]);

  useEffect(() => {
    return () => {
      if (bagTimerRef.current) window.clearTimeout(bagTimerRef.current);
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!menuOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
      }
    };

    const prevBodyOverflow = document.body.style.overflow;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = prevBodyOverflow;
      document.documentElement.style.overflow = prevHtmlOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [menuOpen]);

  // Single IntersectionObserver for all scroll-revealed headings, captions, photos, and cards
  useEffect(() => {
    if (activeLegalSlug) return;
    const elements = Array.from(document.querySelectorAll('.reveal'));
    if (elements.length === 0) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion || typeof IntersectionObserver === 'undefined') {
      elements.forEach((el) => el.classList.add('is-visible'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -20px 0px' }
    );

    elements.forEach((el) => observer.observe(el));

    return () => observer.disconnect();
  }, [activeLegalSlug, effectiveCategory, filteredBouquets.length]);

  const triggerCartFeedback = () => {
    setBagPulse(false);
    window.requestAnimationFrame(() => {
      setBagPulse(true);
    });
    if (bagTimerRef.current) window.clearTimeout(bagTimerRef.current);
    bagTimerRef.current = window.setTimeout(() => setBagPulse(false), 480);

    setToastVisible(true);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToastVisible(false), 2000);
  };

  const addToCart = (bouquet: Bouquet, qty = 1) => {
    setCartItems((prev) => {
      const existing = prev.find((item) => item.bouquet.id === bouquet.id);
      if (existing) {
        return prev.map((item) =>
          item.bouquet.id === bouquet.id
            ? { ...item, quantity: item.quantity + qty }
            : item
        );
      }
      return [...prev, { bouquet, quantity: qty }];
    });
    triggerCartFeedback();
  };

  const updateCartQuantity = (bouquetId: string, delta: number) => {
    setCartItems((prev) =>
      prev
        .map((item) =>
          item.bouquet.id === bouquetId
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
    if (delta > 0) {
      triggerCartFeedback();
    }
  };

  const removeFromCart = (bouquetId: string) => {
    setCartItems((prev) =>
      prev.filter((item) => item.bouquet.id !== bouquetId)
    );
  };

  const getCartQuantity = (bouquetId: string): number =>
    cartItems.find((item) => item.bouquet.id === bouquetId)?.quantity ?? 0;

  const navigateToLegal = (slug: LegalDocSlug) => {
    setMenuOpen(false);
    setCartOpen(false);
    setDetailBouquet(null);
    setActiveLegalSlug(slug);
    if (typeof window !== 'undefined') {
      window.history.pushState(null, '', LEGAL_DOCUMENTS[slug].path);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const navigateHome = (hashHref?: string) => {
    setMenuOpen(false);
    setActiveLegalSlug(null);
    if (typeof window !== 'undefined') {
      window.history.pushState(null, '', '/');
      window.setTimeout(() => {
        if (hashHref && hashHref.startsWith('#')) {
          const target = document.getElementById(hashHref.slice(1));
          if (target) {
            target.scrollIntoView({ behavior: 'smooth' });
            return;
          }
        }
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }, 40);
    }
  };

  const handleGoToCatalog = () => {
    setCartOpen(false);
    if (activeLegalSlug) {
      navigateHome('#catalog');
      return;
    }
    const el = document.getElementById('catalog');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const titleWords = slogan ? slogan.split(' ') : [];
  const activeLegalDoc = activeLegalSlug
    ? LEGAL_DOCUMENTS[activeLegalSlug]
    : null;

  const colorStyle = {
    ...(CONFIG.colors.primary.trim()
      ? { '--ink': CONFIG.colors.primary.trim() }
      : {}),
    ...(CONFIG.colors.accent.trim()
      ? { '--accent': CONFIG.colors.accent.trim() }
      : {}),
    ...(CONFIG.colors.background?.trim()
      ? { '--bg': CONFIG.colors.background.trim() }
      : {}),
  } as CSSProperties;

  return (
    <div
      className={cartCount > 0 ? 'page-shell has-sticky-cart' : 'page-shell'}
      style={colorStyle}
    >
      <header className="floating-header-wrap">
        <div className="floating-header">
          <a
            href="/"
            className="brand-wordmark"
            onClick={(event) => {
              if (activeLegalDoc) {
                event.preventDefault();
                navigateHome('#top');
              } else {
                event.preventDefault();
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }
            }}
          >
            {logoSrc && !logoImgFailed && (
              <img
                src={logoSrc}
                alt={shopName || 'Логотип'}
                width={28}
                height={28}
                decoding="async"
                className="brand-logo-img"
                onError={() => setLogoImgFailed(true)}
              />
            )}
            {shopName && <span>{shopName}</span>}
          </a>

          <div className="header-actions">
            {menuLinks.length > 0 && (
              <button
                type="button"
                className="header-menu-btn"
                aria-label="Открыть меню"
                aria-expanded={menuOpen}
                onClick={() => setMenuOpen(true)}
              >
                Меню
              </button>
            )}

            <button
              type="button"
              className={`header-bag-btn${bagPulse ? ' is-bouncing' : ''}`}
              aria-label={`Корзина (${cartCount})`}
              onClick={() => setCartOpen(true)}
            >
              <CartBagIcon />
              {cartCount > 0 && (
                <span key={cartCount} className="cart-badge">
                  {cartCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {CONFIG.demo && shopName && (
          <div className="header-demo-row">
            <span className="header-demo-badge" role="note">
              Демо-версия для {shopName}
            </span>
          </div>
        )}
      </header>

      {menuOpen && (
        <div
          className="menu-overlay"
          role="dialog"
          aria-modal="true"
          aria-label="Навигация по сайту"
        >
          <div className="menu-overlay-top">
            <span className="brand-wordmark">
              {logoSrc && !logoImgFailed && (
                <img
                  src={logoSrc}
                  alt={shopName || 'Логотип'}
                  width={28}
                  height={28}
                  decoding="async"
                  className="brand-logo-img"
                />
              )}
              {shopName && <span>{shopName}</span>}
            </span>
            <button
              type="button"
              className="pill-close-btn"
              aria-label="Закрыть меню"
              onClick={() => setMenuOpen(false)}
            >
              <CloseIcon />
            </button>
          </div>

          <nav className="menu-overlay-body" aria-label="Разделы сайта">
            {menuLinks.map((link, index) => (
              <a
                key={link.href}
                href={link.href}
                className="menu-overlay-link"
                style={{ '--item-index': index } as CSSProperties}
                onClick={(event) => {
                  if (activeLegalDoc) {
                    event.preventDefault();
                    navigateHome(link.href);
                  } else {
                    setMenuOpen(false);
                  }
                }}
              >
                {link.label}
              </a>
            ))}
          </nav>

          {(phoneHref || address || hours || messengerLinks.length > 0) && (
            <div className="menu-overlay-footer">
              {(phoneHref || address || hours) && (
                <div className="menu-footer-contacts">
                  {phoneHref && (
                    <a href={phoneHref} className="menu-footer-phone">
                      {phone}
                    </a>
                  )}
                  {address && (
                    <span className="body-text muted-text">{address}</span>
                  )}
                  {hours && (
                    <span className="body-text muted-text">{hours}</span>
                  )}
                </div>
              )}

              {messengerLinks.length > 0 && (
                <div className="menu-footer-messengers">
                  {messengerLinks.map((item) => (
                    <a
                      key={item.label}
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="messenger-text-link"
                    >
                      <span>{item.label}</span>
                      <ArrowUpRightIcon size={16} />
                    </a>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {activeLegalDoc ? (
        <Suspense
          fallback={
            <main className="main-container legal-main">
              <div className="white-card-block">
                <p className="body-text muted-text">Загрузка документа...</p>
              </div>
            </main>
          }
        >
          <LegalPage
            doc={activeLegalDoc}
            onBackHome={() => navigateHome()}
            onNavigateDoc={navigateToLegal}
          />
        </Suspense>
      ) : (
        <main id="top" className="main-container">
          {/* 1. Hero */}
          {(heroImage || mapUrl || titleWords.length > 0 || subtitle) && (
            <section className="hero-section">
              <div
                className="hero-card"
                style={{ backgroundColor: heroAsset.placeholderBg }}
              >
                {heroImage && !heroImgFailed && (
                  <img
                    src={heroAsset.src}
                    alt={shopName ? `${shopName} — авторский букет` : 'Авторский букет'}
                    width={heroAsset.width}
                    height={heroAsset.height}
                    decoding="async"
                    onError={() => setHeroImgFailed(true)}
                    className="hero-card-img"
                    style={{ objectPosition: CONFIG.heroFocus || 'center 46%' }}
                    {...highPriorityImgProps}
                  />
                )}
                <div className="hero-scrim" aria-hidden="true" />

                {mapUrl && (
                  <div className="hero-top-badge">
                    <YandexRatingPill variant="hero" />
                  </div>
                )}

                <div className="hero-card-content">
                  {titleWords.length > 0 && (
                    <h1 className="display-title hero-title">
                      {titleWords.map((word, idx) => (
                        <span key={`${word}-${idx}`} className="word-mask">
                          <span
                            className="word-rise"
                            style={{ '--word-index': idx } as CSSProperties}
                          >
                            {word}
                            {idx < titleWords.length - 1 ? '\u00A0' : ''}
                          </span>
                        </span>
                      ))}
                    </h1>
                  )}

                  {subtitle && (
                    <p className="body-text hero-subtitle hero-seq-1">
                      {subtitle}
                    </p>
                  )}

                  {heroCtaLabel && bouquetsWithPhotos.length > 0 && (
                    <a href="#catalog" className="btn-primary hero-cta hero-seq-2">
                      <span>{heroCtaLabel}</span>
                    </a>
                  )}
                </div>
              </div>
            </section>
          )}

          {/* 2. Catalog */}
          {bouquetsWithPhotos.length > 0 && (
            <section id="catalog" className="section-block">
              <div className="section-head">
                <h2 className="display-title reveal reveal-heading">
                  <span className="line-mask">
                    <span className="line-rise">Каталог</span>
                  </span>
                </h2>
              </div>

              {visibleCategories.length > 1 && (
                <div
                  className="pill-tabs catalog-tabs reveal reveal-text"
                  role="tablist"
                  aria-label="Категории каталога"
                >
                  {visibleCategories.map((category) => (
                    <button
                      key={category}
                      type="button"
                      role="tab"
                      aria-selected={effectiveCategory === category}
                      className={`pill-tab${
                        effectiveCategory === category ? ' is-active' : ''
                      }`}
                      onClick={() => setActiveCategory(category)}
                    >
                      {category}
                    </button>
                  ))}
                </div>
              )}

              <div className="catalog-grid">
                {filteredBouquets.map((bouquet, idx) => {
                  const asset = resolveImageAsset(bouquet.image);
                  const qty = getCartQuantity(bouquet.id);

                  return (
                    <article
                      key={bouquet.id}
                      className="bouquet-card reveal reveal-card"
                      style={
                        {
                          '--reveal-delay': `${idx * 60}ms`,
                        } as CSSProperties
                      }
                    >
                      <div className="bouquet-media-wrap">
                        <button
                          type="button"
                          className="bouquet-media-btn"
                          style={{ backgroundColor: asset.placeholderBg }}
                          onClick={() => setDetailBouquet(bouquet)}
                          aria-label={`Открыть букет «${bouquet.name}»`}
                        >
                          <img
                            src={asset.src}
                            alt={`Букет «${bouquet.name}»`}
                            width={asset.width}
                            height={asset.height}
                            loading="lazy"
                            decoding="async"
                            onError={() =>
                              setFailedBouquetIds((prev) => ({
                                ...prev,
                                [bouquet.id]: true,
                              }))
                            }
                            style={{
                              objectPosition: bouquet.focus || 'center 48%',
                            }}
                          />
                        </button>

                        <div className="bouquet-photo-control">
                          {qty === 0 ? (
                            <button
                              type="button"
                              className="card-add-circle"
                              onClick={() => addToCart(bouquet, 1)}
                              aria-label={`Добавить «${bouquet.name}» в корзину`}
                            >
                              <PlusIcon />
                            </button>
                          ) : (
                            <div className="card-stepper-pill">
                              <button
                                type="button"
                                className="card-stepper-btn"
                                onClick={() => updateCartQuantity(bouquet.id, -1)}
                                aria-label="Уменьшить количество"
                              >
                                −
                              </button>
                              <span className="card-stepper-val">{qty}</span>
                              <button
                                type="button"
                                className="card-stepper-btn"
                                onClick={() => updateCartQuantity(bouquet.id, 1)}
                                aria-label="Увеличить количество"
                              >
                                +
                              </button>
                            </div>
                          )}
                        </div>
                      </div>

                      <button
                        type="button"
                        className="bouquet-info-btn"
                        onClick={() => setDetailBouquet(bouquet)}
                      >
                        <h3 className="bouquet-name">{bouquet.name}</h3>
                        {bouquet.composition && (
                          <p className="bouquet-composition">
                            {bouquet.composition}
                          </p>
                        )}
                        <span className="bouquet-price tabular-price">
                          {bouquet.priceFormatted} ₽
                        </span>
                        {CONFIG.priceNote && (
                          <span className="bouquet-price-note">
                            {CONFIG.priceNote}
                          </span>
                        )}
                      </button>
                    </article>
                  );
                })}
              </div>
            </section>
          )}

          {/* 2b. Why Choose Us */}
          {benefits.length > 0 && (
            <section id="benefits" className="section-block">
              <div className="section-head">
                <h2 className="display-title reveal reveal-heading">
                  <span className="line-mask">
                    <span className="line-rise">Почему выбирают нас</span>
                  </span>
                </h2>
              </div>

              <div className="benefits-grid">
                {benefits.map((item, idx) => (
                  <article
                    key={item.title || idx}
                    className="benefit-card reveal reveal-card"
                    style={
                      {
                        '--reveal-delay': `${idx * 55}ms`,
                      } as CSSProperties
                    }
                  >
                    {item.title && (
                      <h3 className="benefit-title">{item.title}</h3>
                    )}
                    {item.text && (
                      <p className="body-text muted-text">{item.text}</p>
                    )}
                  </article>
                ))}
              </div>
            </section>
          )}

          {/* 2c. How to Order */}
          {orderSteps.length > 0 && (
            <section id="how-to-order" className="section-block">
              <div className="white-card-block reveal reveal-text">
                <h2 className="display-title reveal reveal-heading">
                  <span className="line-mask">
                    <span className="line-rise">Как заказать</span>
                  </span>
                </h2>

                <ol className="steps-list">
                  {orderSteps.map((stepText, idx) => (
                    <li
                      key={stepText}
                      className="step-item body-text reveal reveal-text"
                      style={
                        {
                          '--reveal-delay': `${idx * 55}ms`,
                        } as CSSProperties
                      }
                    >
                      {stepText}
                    </li>
                  ))}
                </ol>
              </div>
            </section>
          )}

          {/* 3. About */}
          {hasAboutSection && (
            <section id="about" className="section-block">
              <div className="white-card-block reveal reveal-text">
                <h2 className="display-title reveal reveal-heading">
                  <span className="line-mask">
                    <span className="line-rise">О магазине</span>
                  </span>
                </h2>
                {aboutLead && (
                  <p className="body-text muted-text about-lead reveal reveal-text">
                    {aboutLead}
                  </p>
                )}

                {mapUrl && (
                  <div className="about-rating-wrap reveal reveal-text">
                    <YandexRatingPill variant="card" />
                  </div>
                )}

                {aboutFacts.length > 0 && (
                  <ul className="about-facts-list">
                    {aboutFacts.map((fact, idx) => (
                      <li
                        key={fact}
                        className="about-fact-item body-text reveal reveal-text"
                        style={
                          {
                            '--reveal-delay': `${idx * 55}ms`,
                          } as CSSProperties
                        }
                      >
                        {fact}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </section>
          )}

          {/* 4. Works */}
          {visibleWorks.length > 0 && (
            <section id="works" className="section-block">
              <div className="section-head">
                <h2 className="display-title reveal reveal-heading">
                  <span className="line-mask">
                    <span className="line-rise">Работы</span>
                  </span>
                </h2>
              </div>

              <div className="works-mosaic">
                {visibleWorks.map((item, idx) => (
                  <button
                    key={item.id}
                    type="button"
                    className={`work-tile work-tile-${item.variant} reveal reveal-photo`}
                    style={
                      {
                        backgroundColor: item.placeholderBg,
                        '--reveal-delay': `${idx * 60}ms`,
                      } as CSSProperties
                    }
                    onClick={() => setZoomedWork(item)}
                    aria-label={`Открыть фото: ${item.alt}`}
                  >
                    <img
                      src={item.src}
                      alt={item.alt}
                      width={item.width}
                      height={item.height}
                      loading="lazy"
                      decoding="async"
                      onError={() =>
                        setFailedWorkIds((prev) => ({
                          ...prev,
                          [item.id]: true,
                        }))
                      }
                      style={{ objectPosition: item.focus }}
                    />
                  </button>
                ))}
              </div>
            </section>
          )}

          {/* 5. FAQ */}
          {faqItems.length > 0 && (
            <section id="faq" className="section-block">
              <div className="white-card-block reveal reveal-text">
                <h2 className="display-title reveal reveal-heading">
                  <span className="line-mask">
                    <span className="line-rise">Частые вопросы</span>
                  </span>
                </h2>

                <div className="faq-list">
                  {faqItems.map((item, idx) => {
                    const isOpen = openFaqIndex === idx;
                    return (
                      <div
                        key={item.q}
                        className={`faq-item${isOpen ? ' is-open' : ''}`}
                      >
                        <button
                          type="button"
                          className="faq-trigger body-text"
                          aria-expanded={isOpen}
                          onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                        >
                          <span>{item.q}</span>
                          <span
                            className={`faq-plus-icon${isOpen ? ' is-open' : ''}`}
                            aria-hidden="true"
                          />
                        </button>
                        <div
                          className={`faq-collapse${isOpen ? ' is-open' : ''}`}
                          aria-hidden={!isOpen}
                        >
                          <div className="faq-collapse-inner">
                            <p className="body-text muted-text faq-answer-text">
                              {item.a}
                            </p>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </section>
          )}

          {/* 5b. Custom Order CTA */}
          {hasCustomOrderSection && (
            <section id="custom-order" className="section-block">
              <div className="white-card-block reveal reveal-text">
                {customOrderTitle && (
                  <h2 className="display-title custom-cta-title reveal reveal-heading">
                    <span className="line-mask">
                      <span className="line-rise">{customOrderTitle}</span>
                    </span>
                  </h2>
                )}

                {messengerLinks.length > 0 && (
                  <div className="custom-cta-actions">
                    {whatsappUrl && (
                      <a
                        href={whatsappUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-primary custom-cta-btn"
                      >
                        <span>WhatsApp</span>
                        <ArrowUpRightIcon size={16} />
                      </a>
                    )}
                    {telegramUrl && (
                      <a
                        href={telegramUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={
                          whatsappUrl
                            ? 'btn-pill-soft custom-cta-btn'
                            : 'btn-primary custom-cta-btn'
                        }
                      >
                        <span>Telegram</span>
                        <ArrowUpRightIcon size={16} />
                      </a>
                    )}
                    {vkUrl && (
                      <a
                        href={vkUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={
                          whatsappUrl || telegramUrl
                            ? 'btn-pill-soft custom-cta-btn'
                            : 'btn-primary custom-cta-btn'
                        }
                      >
                        <span>ВК</span>
                        <ArrowUpRightIcon size={16} />
                      </a>
                    )}
                  </div>
                )}
              </div>
            </section>
          )}

          {/* 6. Contacts + Footer */}
          <section id="contacts" className="section-block">
            {hasContactsSection && (
              <div className="white-card-block reveal reveal-text">
                <h2 className="display-title reveal reveal-heading">
                  <span className="line-mask">
                    <span className="line-rise">Контакты</span>
                  </span>
                </h2>

                <div className="contacts-stack">
                  {phoneHref && (
                    <div className="contact-row">
                      <p className="cap-label muted-text reveal reveal-caption">
                        <span>Телефон</span>
                      </p>
                      <a href={phoneHref} className="contact-main-link">
                        {phone}
                      </a>
                    </div>
                  )}

                  {(address || mapUrl) && (
                    <div className="contact-row">
                      <p className="cap-label muted-text reveal reveal-caption">
                        <span>Адрес</span>
                      </p>
                      {address && <p className="contact-main-text">{address}</p>}
                      {mapUrl && (
                        <a
                          href={mapUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="messenger-text-link"
                        >
                          <span>Открыть на Яндекс Картах</span>
                          <ArrowUpRightIcon size={16} />
                        </a>
                      )}
                    </div>
                  )}

                  {hours && (
                    <div className="contact-row">
                      <p className="cap-label muted-text reveal reveal-caption">
                        <span>Режим работы</span>
                      </p>
                      <p className="contact-main-text">{hours}</p>
                    </div>
                  )}

                  {messengerLinks.length > 0 && (
                    <div className="contact-row">
                      <p className="cap-label muted-text reveal reveal-caption">
                        <span>Мессенджеры</span>
                      </p>
                      <div className="contacts-messengers">
                        {messengerLinks.map((item) => (
                          <a
                            key={item.label}
                            href={item.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="messenger-text-link"
                          >
                            <span>{item.label}</span>
                            <ArrowUpRightIcon size={16} />
                          </a>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            <footer className="site-footer">
              {(shopName || city || address) && (
                <div className="footer-brand-row">
                  {(shopName || city) && (
                    <span className="cap-label muted-text">
                      © {[shopName, city].filter(Boolean).join(', ')}
                    </span>
                  )}
                  {address && (
                    <span className="cap-label muted-text">{address}</span>
                  )}
                </div>
              )}

              <nav className="footer-legal-nav" aria-label="Юридические документы">
                {LEGAL_DOC_LIST.map((doc) => (
                  <a
                    key={doc.slug}
                    href={doc.path}
                    className="footer-legal-link"
                    onClick={(event) => {
                      event.preventDefault();
                      navigateToLegal(doc.slug);
                    }}
                  >
                    {doc.navLabel}
                  </a>
                ))}
              </nav>
            </footer>
          </section>
        </main>
      )}

      {toastVisible && (
        <div
          className={`cart-toast${cartCount > 0 ? ' with-sticky-bar' : ''}`}
          role="status"
          aria-live="polite"
        >
          Добавлено в корзину
        </div>
      )}

      {cartCount > 0 && !cartOpen && (
        <div className="sticky-cart-wrap">
          <button
            type="button"
            className="sticky-cart-pill"
            onClick={() => setCartOpen(true)}
          >
            <span>
              Корзина · {cartCount} · {formatRuPrice(cartSum)} ₽
            </span>
          </button>
        </div>
      )}

      <BouquetModal
        bouquet={detailBouquet}
        onClose={() => setDetailBouquet(null)}
        onAddToCart={(bouquet, qty) => addToCart(bouquet, qty)}
      />

      <CartModal
        isOpen={cartOpen}
        items={cartItems}
        onClose={() => setCartOpen(false)}
        onGoToCatalog={handleGoToCatalog}
        onOpenLegal={navigateToLegal}
        onUpdateQuantity={updateCartQuantity}
        onRemoveItem={removeFromCart}
      />

      {zoomedWork && (
        <Suspense fallback={null}>
          <ImageZoomModal
            src={zoomedWork.src}
            alt={zoomedWork.alt}
            width={zoomedWork.width}
            height={zoomedWork.height}
            placeholderBg={zoomedWork.placeholderBg}
            onClose={() => setZoomedWork(null)}
          />
        </Suspense>
      )}
    </div>
  );
}
