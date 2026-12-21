import './styles/base.css';
import './styles/engine.css';

import scrollbar from './layout/scrollbar/scrollbar.js';
import header from './layout/header/header.js';
import footer from './layout/footer/footer.js';
import { sections } from './sections/index.js';
import { site } from './config/site.js';
import { commonSx } from './engine/common-sx.js';

/* {{key}} placeholders in any .html file are filled from src/config/site.js */
const fill = (html) => html.replace(/\{\{(\w+)\}\}/g, (m, k) => (k in site ? site[k] : m));

const app = document.getElementById('app');
app.innerHTML =
  fill(scrollbar.html) +
  fill(header.html) +
  '<main id="top">' + sections.map((s) => fill(s.html)).join('\n') + '</main>' +
  fill(footer.html);

/* per-section scripts first (e.g. the demo player), then the scroll engine */
(async () => {
  const all = [header, ...sections, footer];
  await Promise.all(all.map((s) => s.init && s.init()));
  const { startEngine } = await import('./engine/index.js');
  startEngine([...commonSx, ...all.flatMap((s) => s.sx || [])]);
})();
