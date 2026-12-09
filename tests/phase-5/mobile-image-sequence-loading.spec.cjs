const {test,expect}=require('@playwright/test');
const qa=require('../qa/helpers.cjs');
const data=require('../../content/projects.json');

// Task 34 (2026-12-09). Until task 28 three phone cards were image sequences and this spec tested their loading ahead of the
// approach, the direct-link case and reduced motion. Since task 28 (docs/homepage-cards.md) every phone card is a video: no card
// has a sequence and the loader script (scripts/projects/mobile-image-sequences.js) has nothing to load. The contract is now
// that no sequence comes back by accident and every phone card keeps its own mp4 (the video lifecycle is checked by
// tests/qa/functional.spec.cjs). Video loading and reduced motion: responsive-interactions and prefers-reduced-motion specs.
test('mobile project cards are videos: no image sequence layers remain',async({page,context},info)=>{
 const {mode,language}=info.project.metadata;
 test.skip(mode!=='mobile');
 await qa.routes(context);
 await qa.ready(page,language);
 const cards=page.locator('#kc-mobile-projets .project');
 await expect(cards).toHaveCount(6);
 expect(await cards.evaluateAll(elements=>elements.map(card=>card.dataset.projectId))).toEqual(data.canonicalOrder);
 for(const project of data.projects.filter(project=>data.canonicalOrder.includes(project.id))){
   expect(project.presentations.mobile.sequenceByLocale?.[language]||[],`${project.id} has no phone image sequence`).toEqual([]);
 }
 expect(await cards.evaluateAll(elements=>elements.filter(card=>card.dataset.sequence?.trim()).length)).toBe(0);
 expect(await page.locator('#kc-mobile-projets .kc-mobile-slide').count()).toBe(0);
 expect(await cards.evaluateAll(elements=>elements.map(card=>[...card.querySelectorAll('video')].map(video=>(video.getAttribute('data-src')||video.getAttribute('src')||'').split('?')[0].endsWith('.mp4'))))).toEqual(Array(6).fill([true]));
});
