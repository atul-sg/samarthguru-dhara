import { SITE_URL } from "@/lib/seo";

/**
 * Google Analytics and Tag Manager, as on the old WordPress site, where their ids are set. The same build runs on
 * the test address (ab.) and on the main one, so the visitor's browser checks that this is the main one.
 */
const GA = process.env.NEXT_PUBLIC_GA_ID || "";
const GTM = process.env.NEXT_PUBLIC_GTM_ID || "";

const SCRIPT = `(function(){if(location.hostname===${JSON.stringify(new URL(SITE_URL).hostname)}){
window.dataLayer=window.dataLayer||[];window.gtag=function(){dataLayer.push(arguments);};
var load=function(u){var s=document.createElement("script");s.async=true;s.src="https://www.googletagmanager.com/"+u;document.head.appendChild(s);};
${GTM ? `dataLayer.push({"gtm.start":Date.now(),event:"gtm.js"});load("gtm.js?id="+${JSON.stringify(GTM)});` : ""}
${GA ? `gtag("js",new Date());gtag("config",${JSON.stringify(GA)});load("gtag/js?id="+${JSON.stringify(GA)});` : ""}
}})()`;

export default function Analytics() {
  return GA || GTM ? <script dangerouslySetInnerHTML={{ __html: SCRIPT }} /> : null;
}
