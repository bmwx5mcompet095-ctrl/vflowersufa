import { CONFIG, buildPhoneHref } from '../data';
import {
  LEGAL_DOC_LIST,
  LegalDocSlug,
  LegalDocumentData,
} from '../legalData';
import { ArrowUpRightIcon } from './BenefitIcons';

interface LegalPageProps {
  doc: LegalDocumentData;
  onBackHome: () => void;
  onNavigateDoc: (slug: LegalDocSlug) => void;
}

export function LegalPage({
  doc,
  onBackHome,
  onNavigateDoc,
}: LegalPageProps) {
  const whatsappUrl = CONFIG.whatsapp.trim();
  const phone = CONFIG.phone.trim();
  const phoneHref = buildPhoneHref(phone);

  return (
    <main id="top" className="main-container legal-main">
      <div className="legal-back-row">
        <button
          type="button"
          className="btn-pill-soft"
          onClick={onBackHome}
        >
          ← Вернуться в каталог
        </button>
      </div>

      <article className="white-card-block legal-article">
        <p className="cap-label notice-accent">Правовая информация</p>
        <h1 className="display-title legal-title">{doc.title}</h1>
        <p className="legal-review-note">{doc.reviewNotice}</p>

        <div className="legal-sections">
          {doc.sections.map((section) => (
            <section key={section.heading} className="legal-section">
              <h2 className="legal-section-heading">{section.heading}</h2>
              {section.paragraphs.map((paragraph) => (
                <p key={paragraph} className="body-text muted-text">
                  {paragraph}
                </p>
              ))}
              {section.list && (
                <ul className="legal-list">
                  {section.list.map((item) => (
                    <li key={item} className="body-text muted-text">
                      {item}
                    </li>
                  ))}
                </ul>
              )}
            </section>
          ))}
        </div>

        <nav className="legal-sibling-nav" aria-label="Другие документы">
          <p className="cap-label muted-text">Документы сайта</p>
          <div className="legal-sibling-links">
            {LEGAL_DOC_LIST.map((item) => (
              <a
                key={item.slug}
                href={item.path}
                className={`pill-tab${item.slug === doc.slug ? ' is-active' : ''}`}
                aria-current={item.slug === doc.slug ? 'page' : undefined}
                onClick={(event) => {
                  event.preventDefault();
                  onNavigateDoc(item.slug);
                }}
              >
                {item.navLabel}
              </a>
            ))}
          </div>
        </nav>
      </article>

      <footer className="site-footer">
        <span className="cap-label muted-text">
          © {CONFIG.shopName}
          {CONFIG.city ? `, ${CONFIG.city}` : ''}
        </span>
        {(whatsappUrl || phoneHref) && (
          <div className="footer-links-group">
            {whatsappUrl && (
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="footer-legal-link"
              >
                <span>WhatsApp</span>
                <ArrowUpRightIcon size={14} />
              </a>
            )}
            {phoneHref && (
              <a href={phoneHref} className="footer-legal-link">
                {phone}
              </a>
            )}
          </div>
        )}
      </footer>
    </main>
  );
}
