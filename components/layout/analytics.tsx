import Script from "next/script";
import { isTestDeployment } from "@/lib/seo";

type AnalyticsSettings = {
  gtmId?: string;
  googleTagIds?: string;
  metaPixelId?: string;
  clarityId?: string;
  linkedinPartnerId?: string;
};

/** Split "A, B" into IDs, keeping only safe characters (the values go into inline scripts). */
function ids(value: string | undefined): string[] {
  return (value ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter((s) => /^[A-Za-z0-9_-]+$/.test(s));
}

/**
 * The tracking the live Shopify site ran (Site settings → Analytics in the CMS):
 * Google Tag Manager, Google Analytics / Ads (gtag), Meta pixel, Microsoft Clarity
 * and LinkedIn Insight. Each one is skipped when its ID is empty.
 * Nothing is loaded on the Vercel test site, so test visits and test form
 * submissions never show up in the real reports.
 */
export function Analytics({ settings }: { settings: AnalyticsSettings | null | undefined }) {
  if (isTestDeployment) return null;
  const [gtm] = ids(settings?.gtmId);
  const google = ids(settings?.googleTagIds);
  const [pixel] = ids(settings?.metaPixelId);
  const clarity = ids(settings?.clarityId);
  const [linkedin] = ids(settings?.linkedinPartnerId);

  return (
    <>
      {gtm ? (
        <Script id="gtm" strategy="afterInteractive">
          {`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${gtm}');`}
        </Script>
      ) : null}

      {google.length > 0 ? (
        <>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${google[0]}`} strategy="afterInteractive" />
          <Script id="gtag" strategy="afterInteractive">
            {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());${google
              .map((id) => `gtag('config','${id}');`)
              .join("")}`}
          </Script>
        </>
      ) : null}

      {pixel ? (
        <Script id="meta-pixel" strategy="afterInteractive">
          {`!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${pixel}');fbq('track','PageView');`}
        </Script>
      ) : null}

      {clarity.map((id) => (
        <Script key={id} id={`clarity-${id}`} strategy="lazyOnload">
          {`(function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);})(window,document,"clarity","script","${id}");`}
        </Script>
      ))}

      {linkedin ? (
        <Script id="linkedin-insight" strategy="lazyOnload">
          {`window._linkedin_partner_id="${linkedin}";window._linkedin_data_partner_ids=window._linkedin_data_partner_ids||[];window._linkedin_data_partner_ids.push(window._linkedin_partner_id);(function(l){if(!l){window.lintrk=function(a,b){window.lintrk.q.push([a,b])};window.lintrk.q=[]}var s=document.getElementsByTagName("script")[0];var b=document.createElement("script");b.type="text/javascript";b.async=true;b.src="https://snap.licdn.com/li.lms-analytics/insight.min.js";s.parentNode.insertBefore(b,s);})(window.lintrk);`}
        </Script>
      ) : null}
    </>
  );
}
