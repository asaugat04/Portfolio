import { Analytics as VercelAnalytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import Script from "next/script";
import { analyticsConfig } from "@/config/site";

/** Counts visits to the public pages. The dashboard has its own layout, so it is never counted. */
export function Analytics() {
  const { googleId, isOnVercel } = analyticsConfig;
  return (
    <>
      {isOnVercel && (
        <>
          <VercelAnalytics />
          <SpeedInsights />
        </>
      )}
      {googleId && (
        <>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${googleId}`} strategy="lazyOnload" />
          <Script id="analytics" strategy="lazyOnload">
            {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag("js",new Date());gtag("config",${JSON.stringify(googleId)});`}
          </Script>
        </>
      )}
    </>
  );
}
