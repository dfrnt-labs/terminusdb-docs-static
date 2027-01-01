/**
 * A/B test framework for the static docs site.
 *
 * Tests are configured in src/config/ab-tests.json and inlined into a tiny
 * inline <head> script (see layout.tsx) so a variant is assigned before first
 * paint. Assignment uses Math.random only — no cookie or storage, so no
 * consent is needed. All variants are rendered in the static HTML; the script
 * sets data-ab-<test>="<variant>" on <html> and injects one CSS rule that hides
 * the variant blocks the visitor was not assigned. The chosen variants are
 * also exposed on window.__abVariants so Plausible can attach them to the
 * pageview as the ab_variant custom property.
 */

export type AbTestConfig = {
  /** Site path the test runs on, e.g. "/docs/what-is-datalog/". */
  page: string
  /** Variant id -> traffic weight. Need not sum to 1. */
  weights: Record<string, number>
}

export type AbConfig = Record<string, AbTestConfig>

/** window global holding { testId: variantId } for the current page. */
export const AB_VARIANTS_GLOBAL = '__abVariants'

/** window global: re-runs assignment for the current path (see abScript). */
export const AB_ASSIGN_GLOBAL = '__abAssign'

/**
 * Returns the source of the inline assignment script with the config baked in.
 * Must stay dependency-free and synchronous: it runs during HTML parsing,
 * before first paint and before any bundled script.
 *
 * The script defines window.__abAssign and calls it once. __abAssign assigns
 * the tests whose page is the current path and sets window.__abVariants to
 * them. A client-side navigation does not run this script again, so the
 * Plausible pageview props and AbRouteSync call __abAssign on each route
 * change. A variant, once picked, is kept for the life of the document, so a
 * visitor who comes back to a page by an in-site link sees the same variant.
 */
export function abScript(config: AbConfig): string {
  // Escape "<" so a config value can never close the surrounding <script>.
  const json = JSON.stringify(config).replace(/</g, '\\u003c')
  return `(function(){var config=${json};var picked={};var norm=function(p){p=String(p||'');return p!=='/'&&p.slice(-1)==='/'?p.slice(0,-1):p};var assign=function(){var path=norm(window.location.pathname);var chosen={};var css=[];for(var test in config){var t=config[test];if(!t||!t.page||!t.weights)continue;if(norm(t.page)!==path)continue;var pick=picked[test];if(!pick){var total=0;var variants=[];for(var v in t.weights){var w=Number(t.weights[v]);if(w>0){variants.push(v);total+=w}}if(!variants.length||total<=0)continue;var r=Math.random()*total;var acc=0;pick=variants[variants.length-1];for(var i=0;i<variants.length;i++){acc+=Number(t.weights[variants[i]]);if(r<acc){pick=variants[i];break}}picked[test]=pick;document.documentElement.setAttribute('data-ab-'+test,pick);css.push('[data-ab-test="'+test+'"][data-ab-variant]:not([data-ab-variant="'+pick+'"])')}chosen[test]=pick}if(css.length){var style=document.createElement('style');style.textContent=css.join(',')+'{display:none}';(document.head||document.documentElement).appendChild(style)}window.${AB_VARIANTS_GLOBAL}=chosen;return chosen};window.${AB_ASSIGN_GLOBAL}=assign;assign()})()`
}

/**
 * Static CSS for the <head>, rendered with the page. It hides every variant
 * block except control "A" by default, and shows a block only when the inline
 * script has picked it (data-ab-<test> on <html>). If no variant was picked (the
 * script did not run), the visitor sees the control, never all variants.
 */
export function abStyle(config: AbConfig): string {
  const rules = ['[data-ab-variant]:not([data-ab-variant="A"]){display:none}']
  for (const test in config) {
    const t = config[test]
    if (!t || !t.weights) continue
    for (const v in t.weights) {
      if (v === 'A' || !(Number(t.weights[v]) > 0)) continue
      const q = (x: string) => JSON.stringify(x)
      rules.push(
        `html[data-ab-${test}=${q(v)}] [data-ab-test=${q(test)}][data-ab-variant=${q(v)}]{display:block}`,
      )
    }
  }
  return rules.join('').replace(/</g, '\\3c ')
}

/**
 * The variant this visitor sees for one test, as "test:variant" (the format of
 * the ab_variant property). Falls back to "A": after a client-side navigation
 * the inline script has not run for the new page, and the static CSS shows the
 * control.
 */
export function currentAbVariant(test: string): string {
  if (typeof window === 'undefined') return `${test}:A`
  const chosen = (window as unknown as Record<string, Record<string, string> | undefined>)[AB_VARIANTS_GLOBAL]
  return `${test}:${chosen?.[test] ?? 'A'}`
}
