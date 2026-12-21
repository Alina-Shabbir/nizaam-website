import html from './pricing.html?raw';
import './pricing.css';

/* Plans and pricing. */
export default { id: 'pricing', html, sx: [
    ['.tg,.lnote', {rx:'45deg'}],
    ['.pc', {rx:'38deg',dz:'-560px'}],
    ['.plans .pc:nth-child(1)', {ry:'84deg',dx:'-320px',oy:'10deg'}],
    ['.plans .pc:nth-child(3)', {ry:'-84deg',dx:'320px',oy:'-10deg'}],
    ['.plans .pc.pop', {dz:'-1000px',rx:'40deg'}],
    ['.trust span', {rx:'85deg'}],
  ] };
