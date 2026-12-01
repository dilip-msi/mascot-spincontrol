import Link from "next/link";
import { getFooter } from "@/lib/content";
import { socialIcons, WhatsappIcon } from "@/components/ui/icons";

export async function SiteFooter() {
  const footer = await getFooter();
  if (!footer) return null;

  const social = (
    <ul className="site-footer__social">
      {footer.social.map((s, i) => {
        const Icon = socialIcons[s.platform];
        return s.url ? (
          <li key={i}>
            <a href={s.url} target="_blank" rel="noopener noreferrer" aria-label={s.platform}>
              <Icon />
            </a>
          </li>
        ) : null;
      })}
    </ul>
  );

  return (
    <>
      <footer className="site-footer">
        <div className="site-footer__columns">
          {footer.columns.map((column, i) => (
            <div key={i}>
              {column.heading ? <h2>{column.heading}</h2> : null}
              {column.boldText ? <p className="site-footer__bold" style={{ margin: 0 }}>{column.boldText}</p> : null}
              {column.text ? <p style={{ margin: 0 }}>{column.text}</p> : null}
              {column.links.length > 0 ? (
                <ul className="site-footer__links">
                  {column.links.map((l, j) => (
                    <li key={j}>
                      <Link href={l.href}>{l.label}</Link>
                    </li>
                  ))}
                </ul>
              ) : null}
              {column.showSocial ? social : null}
            </div>
          ))}
        </div>
        <div className="site-footer__bottom">{footer.bottomText}</div>
      </footer>

      {footer.whatsappNumber ? (
        <a
          className="whatsapp-button"
          href={`https://wa.me/${footer.whatsappNumber}`}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Chat with us on WhatsApp"
        >
          <WhatsappIcon />
        </a>
      ) : null}
    </>
  );
}
