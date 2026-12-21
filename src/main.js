import { initLang } from './i18n.js';
import { initUI } from './ui.js';
import { initStory } from './story.js';
import { initDashboard } from './dashboard.js';
import { initGlobe } from './globe.js';
import { initCarousel } from './carousel.js';
import { initMotion } from './motion.js';
import { initFx } from './fx.js';
import { initBgm } from './bgm.js';
import { initAbout3d } from './about3d.js';
import { initLab } from './lab.js';
import { initCompare } from './compare.js';
import { initTour } from './tour.js';
import { initEdge } from './edge.js';
import './fx.css';
import './wow.css';

// The 3D FX layer (hero, bloom stage, glass cards, tilt, cursor) is on by default; ?fx=0 shows the plain site.
const fx = new URLSearchParams(location.search).get('fx') !== '0';
if (fx) document.documentElement.classList.add('fx');

initLang();
initUI();
initBgm();
initMotion();
const A = initStory();     // loads the Project A model once; the dashboard turntable and the FX hero reuse it
initDashboard(A);
initGlobe();
initCarousel();
initAbout3d();
const lab = A ? initLab(A) : null;   // 4D build, clash before/after, P&ID to 3D on one canvas
initCompare();
initEdge();                           // edge data center model viewer in the data center section (loads on approach)
initTour(lab);
if (fx) initFx(A);
