import { Stars } from '@/components/ui';

/** Two comets rise from below, brake into the quotation mark of the logo, and the name lights up behind them.
    The logo then flies to its place in the header. Styles are in globals.css under "Intro".
    It lies over a page that is already loaded, so it never holds the page back. */
const PATH = 'M-560 900C-270 720 8 380 30 13.5';
const Comet = ({ n }: { n: number }) => (
  <g className={`comet c${n}`} transform={`translate(${4.4 + n * 44} 4.5)`}>
    <g className="trail">{[1, 2, 3, 4].map((i) => <path key={i} className={`t${i}`} d={PATH} pathLength={100} />)}</g>
    <circle className="ring-out" cx="30" cy="13.5" r="13.5" />
    <path className="tail" d="M47.1 13.5A17.1 17.1 0 0 1 30 30.6C28.4 45.6 19.5 58.6 0 69C27 67 47.7 44 47.1 13.5Z" />
    <path className="head" d={PATH} pathLength={100} />
  </g>
);

// 'play' while the logo forms, 'out' while it flies to the header, then removed.
// A click, a key or scrolling skips ahead, and a timer ends it if anything goes wrong.
const RUN = `(function(){var h=document.documentElement,d=h.dataset;if(d.intro!=='play')return;
var box=document.querySelector('.intro'),mark=box.querySelector('.intro-logo'),ev=['pointerdown','keydown','wheel','touchmove'];
function end(){delete d.intro;clearTimeout(t);ev.forEach(function(e){removeEventListener(e,out)})}
function out(){if(d.intro!=='play')return;var a=mark.getBoundingClientRect(),l=document.querySelector('.top .logo img'),b=l&&l.getBoundingClientRect();
if(b&&b.width&&b.bottom>0){var s=mark.style;s.setProperty('--x',(b.left+b.width/2-a.left-a.width/2)+'px');s.setProperty('--y',(b.top+b.height/2-a.top-a.height/2)+'px');s.setProperty('--s',b.width/a.width)}
d.intro='out'}
box.addEventListener('animationend',function(e){if(e.animationName==='intro-word')out();else if(e.animationName==='intro-fly')end()});
ev.forEach(function(e){addEventListener(e,out,{passive:true})});var t=setTimeout(end,4500)})()`;

export const Intro = () => (
  <>
    <div className="intro" aria-hidden="true">
      <div className="intro-sky"><Stars /></div>
      <div className="intro-logo"><div className="intro-word" /><svg viewBox="0 0 612 78"><Comet n={0} /><Comet n={1} /></svg></div>
    </div>
    <script dangerouslySetInnerHTML={{ __html: RUN }} />
  </>
);
