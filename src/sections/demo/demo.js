import html from './demo.html?raw';
import './demo.css';

/* Laptop + phone demo ("See Nizaam in action"). */
export default {
  id: 'demo', html, sx: [],
  /* the player needs the demo markup to exist first, so it loads after the page is rendered */
  init: () => import('./player.js'),
};
