'use client'

import Script from 'next/script'

import { AB_ASSIGN_GLOBAL, AB_VARIANTS_GLOBAL } from '@/lib/ab'

// Custom properties for the automatic pageview: attaches the assigned A/B
// variant (e.g. ab_variant=datalog-next-step:B) without a second pageview.
// On a client-side navigation the pageview fires when the URL changes, before
// React effects run, so assign the new page's tests here first. Otherwise the
// pageview would carry the previous page's variants.
const AB_PAGEVIEW_PROPS = `function(eventName){if(eventName!=="pageview")return{};if(typeof window.${AB_ASSIGN_GLOBAL}==="function")window.${AB_ASSIGN_GLOBAL}();var variants=window.${AB_VARIANTS_GLOBAL};if(!variants)return{};var parts=[];for(var test in variants)parts.push(test+":"+variants[test]);return parts.length?{ab_variant:parts.join(",")}:{}}`

export function PlausibleAnalytics() {
  return (
    <>
      <Script
        id="plausible"
        strategy="lazyOnload"
        async
        src="/tdbx/s.js"
      ></Script>
      <Script
        id="plausible-init"
        dangerouslySetInnerHTML={{
          __html: `
            window.plausible=window.plausible||function()
            {((plausible).q = plausible.q || []).push(arguments)}
            ,plausible.init=plausible.init||function(i){(plausible.o = i || {})};
            plausible.init({ endpoint: "/tdbx/e", customProperties: ${AB_PAGEVIEW_PROPS} })
          `
        }}
      />
    </>
  )
}
