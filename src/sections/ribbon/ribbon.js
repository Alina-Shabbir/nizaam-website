import html from './ribbon.html?raw';
import './ribbon.css';

/* Highlights strip under the hero. */
export default { id: 'ribbon', html, sx: [
    ['.ribbon .rb>div', {rx:'55deg',dz:'-220px'}],
  ] };
