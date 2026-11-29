/**
 * Starts the first screen's reveals before React has loaded.
 *
 * `.js [data-reveal]` hides content from the first paint, and `useReveal` only
 * shows it after hydration — which on a mid-range phone is seconds, not
 * milliseconds. Measured at 390px with a 4x CPU throttle: the title of
 * /development painted at 0.52s and its lede, the page's largest element,
 * waited until 2.7s, so LCP was the hydration time plus a fade. Contact and
 * every project page did the same.
 *
 * This runs inline at the end of the page, as soon as the HTML is parsed, and
 * reveals what is already on screen with useReveal's own rules: the viewport
 * minus its bottom 12%, 8% of the element showing, `data-reveal-delay`, else
 * the `data-reveal-stagger` order. Same classes, same CSS, same sequence.
 * Everything below the fold is left to useReveal, which re-reveals these too
 * (a no-op) once it arms.
 *
 * THE DELAYS ARE CSS DELAYS, NOT TIMERS. useReveal waits with setTimeout; done
 * here, those timers fired late, behind the page's own scripts — a 120ms delay
 * landed at 1.9s. So `is-visible` goes on at once and each element's delay
 * goes into its transition-delay instead, where the compositor keeps time:
 * on the element for the plain fade and the rule, on `.mask-clip` and
 * `.art-line` for the types whose transition is on a child, and into
 * `--split-delay` for split words, whose stagger already adds that variable.
 * The inline values are removed again after 3s, when every reveal has begun.
 *
 * Production only: in development React compares the server's attributes with
 * the ones it renders and reports these as a hydration mismatch. Production
 * hydration does not compare attributes.
 */
export const REVEAL_BOOT = `(function(){try{
if(matchMedia("(prefers-reduced-motion: reduce)").matches)return;
var cut=innerHeight*0.88,batch=new Map(),set=[];
function put(el,prop,val){set.push([el,prop,el.style.getPropertyValue(prop)]);el.style.setProperty(prop,val);}
document.querySelectorAll("[data-reveal]").forEach(function(el){
var r=el.getBoundingClientRect();
if(r.width===0&&r.height===0)return;
var seen=Math.min(r.bottom,cut)-Math.max(r.top,0);
if(r.height>0?seen/r.height<0.08:(r.top<0||r.top>cut))return;
var a=el.dataset.revealDelay,d=Number(a||0);
if(a===undefined){var root=el.closest("[data-reveal-stagger]");if(root){var n=batch.get(root)||0;batch.set(root,n+1);d=n*(Number(root.dataset.revealStagger)||60);}}
if(d>0){var t=el.dataset.reveal,ms=d+"ms";
if(t==="words"){put(el,"--split-delay",ms);el.querySelectorAll("[style*='--split-delay']").forEach(function(s){put(s,"--split-delay","calc("+ms+" + "+s.style.getPropertyValue("--split-delay")+")");});}
else if(t==="mask"){el.querySelectorAll(".mask-clip").forEach(function(c){put(c,"transition-delay",ms);});}
else if(t==="draw"){el.querySelectorAll(".art-line").forEach(function(c){put(c,"transition-delay",ms);});}
else put(el,"transition-delay",ms);}
el.classList.add("is-visible");
});
if(set.length)setTimeout(function(){set.forEach(function(s){if(s[2])s[0].style.setProperty(s[1],s[2]);else s[0].style.removeProperty(s[1]);});},3000);
}catch(e){}})()`;
