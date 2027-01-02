// Everything search engines and link previews read. Runs with every build.
//   npm run domain https://your-domain.com     sets the address once: adds canonical links, structured data and sitemap.xml
// Everything lands in ../public, the folder that goes online.
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url)), root = join(here, '../public'), conf = join(here, 'site.json');
const read = f => readFileSync(join(root, f), 'utf8'), put = (f, s) => { mkdirSync(dirname(join(root, f)), { recursive: true }); writeFileSync(join(root, f), s); };
const site = existsSync(conf) ? JSON.parse(readFileSync(conf, 'utf8')) : { url: '', published: '' };
if (process.argv[2]) {
  site.url = new URL(process.argv[2]).origin;
  site.published ||= new Date().toISOString().slice(0, 10);
}
writeFileSync(conf, JSON.stringify(site, null, 2) + '\n');
const { url } = site, name = 'coffee.and.cuts', insta = 'https://www.instagram.com/coffee.and.cuts/', dm = 'https://ig.me/m/coffee.and.cuts';
const esc = s => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const ver = f => `${f}?v=${createHash('sha1').update(readFileSync(join(root, f))).digest('hex').slice(0, 8)}`;

const home = {
  title: 'Video Editing Agency: Reels, YouTube & Websites | coffee.and.cuts',
  text: 'Video editing for Reels, Shorts, TikTok, YouTube and podcasts, 3D animation, and websites built to your requirements. One team for all of it.',
};
const reels = [{
  path: 'work/penalty/', film: 'do-nothing', secs: 44, h1: 'The penalty',
  title: 'The Penalty: 3D Football Animation Reel | coffee.and.cuts',
  text: 'A 44-second 3D football reel: why a goalkeeper sometimes saves more penalties by standing still. Every shot animated by us.',
  intro: 'Why a goalkeeper should sometimes do nothing at all. One surprising fact, told in 44 seconds.',
  made: ['A 3D stadium, players and crowd, animated for this one story', 'Camera moves, titles and captions timed to the spoken words', 'Sound design and music kept under the voice. The voice-over is an AI voice'],
  said: ['This goalkeeper is about to save a penalty by doing nothing.', "You're the keeper. The ball is eleven metres away, and it reaches you in about half a second.", 'So you guess. Dive one way, and he shoots the other. Dive the other way, and he rolls it down the middle.', 'So what do you do? You stand still.', 'Researchers studied 286 penalties. Almost three in ten went down the middle. Keepers who dived saved thirteen percent. Keepers who stayed, saved thirty three.', 'But only one keeper in sixteen stayed. Why? Dive and miss, and at least you tried. Stand still and miss, and you look like a fool.', "So he runs up. Your whole body says jump. Don't.", 'Straight into your hands. And all you did, was nothing.'],
  note: 'Source of the numbers: Bar-Eli et al., Journal of Economic Psychology, 2007.',
}, {
  path: 'work/gym-mistakes/', film: 'gym-mistakes', secs: 29, h1: 'Three gym mistakes',
  title: 'Three Gym Mistakes: 3D Fitness Reel | coffee.and.cuts',
  text: 'A 29-second fitness reel with 3D athletes: ego lifting, half reps and swinging, each shown wrong and then right. Animated by us.',
  intro: 'Three mistakes, each shown wrong and then right, by 3D athletes who never get tired.',
  made: ['3D athletes, animated through every wrong and right rep', 'The spine drawn in light, red when it rounds and green when it is flat', 'Word-by-word captions, sound design and music. The voice-over is an AI voice'],
  said: ['Three gym mistakes are killing your progress.', 'Mistake one. Ego lifting. Too heavy, and your back rounds. Go lighter. Keep your back flat, and push the floor away.', 'Mistake two. Half reps. You skip the hardest part. Sit deep. Chest up, heels down. Own the whole rep.', "Mistake three. Swinging. That's momentum, not muscle. Pin your elbows. Lift, then lower it slowly.", 'Light weight, clean form. Send this to your gym partner.'],
}, {
  path: 'work/flip-ship/', film: 'flipship', secs: 23, date: '2027-01-03', h1: 'The ship that stands up',
  title: 'The Ship That Stands Up: 3D Explainer | coffee.and.cuts',
  text: 'A 23-second 3D explainer reel: how the research ship FLIP fills its tail with water and stands upright in the sea. Modelled and animated by us.',
  intro: 'A real research ship that turned itself upright in the middle of the sea. We rebuilt it in 3D and explained it in 23 seconds.',
  made: ['The whole ship in 3D, modelled from public photos', 'An ocean you can see above and below at the same time', 'Labels and captions that arrive on the spoken word', 'Sound design and music. The voice-over is an AI voice'],
  said: ["This ship isn't sinking. It's standing up.", 'With sixteen people inside.', 'It has no engine. A tug drags it out to sea.', 'Then the tail fills with water. The back sinks. The front climbs. And the walls become floors.', 'So the washroom has two sinks.', 'Now, ninety one metres hang under the sea. Ten metre waves? It moves less than one.', 'And to lie down again, it blows the water out.', 'They called it Flip.'],
  note: 'Facts: Scripps Institution of Oceanography. The one real photo in it: U.S. Navy, 2012, public domain.',
}, {
  path: 'work/live-match/', film: 'livematch', secs: 24, date: '2027-01-03', h1: "Your live match isn't live",
  title: "Your Live Match Isn't Live: 3D Reel | coffee.and.cuts",
  text: 'A 24-second 3D reel that follows a cricket match from the camera to your phone and shows what makes the stream late. Animated by us.',
  intro: 'Why your neighbour cheers before you do. We followed one six from the stadium to your phone, in 24 seconds.',
  made: ['3D scenes all along the way: stadium, camera, broadcast truck, globe and phone', 'A hard subject turned into one simple question: who is late?', 'Sound design and music. The voice-over is an AI voice'],
  said: ["Your live match isn't live.", 'This six can be almost a minute old.', 'The camera turns light into numbers. A truck outside adds the replays, and the score.', 'Then the video is squeezed, and cut into six second pieces. They cross the sea as flashes of light. In a tenth of a second.', 'So who is holding up your match?', 'Your own phone! It waits for three pieces, before it plays one.', "That's why your neighbour shouts first."],
  note: 'Sources: delays measured by Stats Perform at the 2026 Super Bowl, reported by TV Technology; streaming rules by Apple and RFC 8216.',
}, {
  path: 'work/538-parts/', film: 'su-57', secs: 19, date: '2027-01-03', h1: '538 parts',
  title: '538 Parts: 3D Assembly Animation | coffee.and.cuts',
  text: 'A 19-second 3D assembly animation: a jet builds itself from 538 flying parts, and one question keeps you watching. Modelled and animated by us.',
  intro: 'A jet builds itself out of thin air, and you have to guess which part comes last. The same idea works for any machine or product.',
  made: ['A 3D model in 538 separate parts, from frame to skin', 'Every part flies in on its own path and clicks into place', 'No voice at all: a counter, one question, music and metal'],
  note: '538 is the number of parts in our model, not in the real aircraft.',
}];

// one page per service, so each can be found by its own name
const offers = [{
  path: 'short-form-video-editing/', nick: 'Short videos', h1: 'Short videos people finish', service: 'Short-form video editing',
  title: 'Reels, Shorts & TikTok Video Editing | coffee.and.cuts',
  text: 'Short-form video editing for Instagram Reels, YouTube Shorts and TikTok: strong hooks, captions, motion graphics, 3D animation and sound design.',
  intro: 'We edit vertical videos for Instagram Reels, YouTube Shorts and TikTok. You send plain footage, and we find the one idea worth watching and build the video around it.',
  figure: '<figure><a href="../work/gym-mistakes/"><img src="../assets/img/gym-mistakes.webp" alt="Cover of our reel Three gym mistakes: two 3D athletes in a gym" width="720" height="1280"></a><figcaption>From our own reel, <a href="../work/gym-mistakes/">Three gym mistakes</a></figcaption></figure>',
  get: [['A hook that earns the next second', 'The first two seconds say why to stay. No logo intro, no slow start.'],
    ['Captions that land on the word', 'Easy to read with the sound off, and placed where the app does not cover them.'],
    ['Motion graphics and 3D', 'Titles, numbers and drawings that explain the point. When a camera cannot show it, we <a href="../3d-animation/">animate it in 3D</a>.'],
    ['Sound design', 'Music and effects that sit under a clean voice.'],
    ['A cover', 'A still picture that makes sense in your grid.']],
  ask: [['What do I need to send?', 'The raw clip and one line about who should watch it. Phone footage is fine.'],
    ['I only have an idea. Can you still make it?', 'Yes. We can write, animate and voice a whole video without any footage. <a href="../work/penalty/">The penalty</a> was made that way.'],
    ['Can you cut shorts out of a long video?', 'Yes. Send the full recording and we pick the moments that stand on their own. See <a href="../long-form-video-editing/">long-form editing</a>.']],
  end: 'Send one clip.<br>See what it can be.', button: 'Send us your footage',
}, {
  path: 'long-form-video-editing/', nick: 'Long videos', h1: 'Long videos without the long parts', service: 'Long-form video editing',
  title: 'Long-Form Video Editing: YouTube & Podcasts | coffee.and.cuts',
  text: 'Long-form video editing for YouTube videos, podcasts, interviews and talks: a clear story, clean sound, graphics, and shorts cut from the best moments.',
  intro: 'We edit YouTube videos, podcasts, interviews, courses and talks. The story stays, the waiting goes, and the best moments can become shorts.',
  figure: `<svg class="draw" viewBox="0 0 560 500" role="img" aria-label="Drawing: a wide video, its timeline with the slow parts cut out, and three tall videos made from it">
      <rect x="20" y="10" width="520" height="250" rx="26" fill="#2A130A"/><path d="M246 88l88 47-88 47z" fill="#D96C33"/>
      <g fill="#D96C33"><rect x="20" y="284" width="96" height="30" rx="7"/><rect x="146" y="284" width="150" height="30" rx="7"/><rect x="330" y="284" width="70" height="30" rx="7"/><rect x="436" y="284" width="104" height="30" rx="7"/></g>
      <g fill="none" stroke="#A8481A" stroke-width="2" stroke-dasharray="4 6"><rect x="121" y="285" width="20" height="28" rx="5"/><rect x="301" y="285" width="24" height="28" rx="5"/><rect x="405" y="285" width="26" height="28" rx="5"/></g>
      <g stroke="#A8481A" stroke-width="2"><path d="M68 314v24M221 314v24M488 314v24"/></g>
      <g fill="#2A130A"><rect x="28" y="338" width="86" height="152" rx="14"/><rect x="178" y="338" width="86" height="152" rx="14"/><rect x="445" y="338" width="86" height="152" rx="14"/></g>
      <g fill="#FFF4E3"><path d="M60 398l26 16-26 16zM210 398l26 16-26 16zM477 398l26 16-26 16z"/></g></svg>`,
  flat: true,
  get: [['One clear story', 'We find the thread and put things in the order that keeps people watching. Repeats, long pauses and side roads go.'],
    ['Clean picture and sound', 'Steady loudness, less background noise, matching colours, and a cut to the person who is speaking.'],
    ['Graphics where they help', 'Titles, chapters, names, charts and pictures, in your colours.'],
    ['Captions and chapters', 'A subtitle file and a chapter list, ready to paste into YouTube.'],
    ['Shorts from the same recording', 'The best moments as vertical videos, each edited to stand on its own.']],
  ask: [['How long can the video be?', 'There is no fixed limit. Tell us how long your recording is and you get a price before any work starts.'],
    ['Do you edit podcasts with several cameras?', 'Yes. Send every camera and every microphone file, even if they are not lined up. We line them up.'],
    ['How do I send big files?', 'Send us a link from the cloud storage you already use, such as Google Drive or Dropbox.']],
  end: 'One recording.<br>Many good moments.', button: 'Tell us about your video',
}, {
  path: '3d-animation/', nick: '3D animation', h1: 'Show what no camera can', service: '3D animation',
  title: '3D Animation & Explainer Videos | coffee.and.cuts',
  text: '3D animation for reels, product videos and explainers: see inside a machine, build a product from its parts, or stage a whole stadium. No filming needed.',
  intro: 'Some things are too big, too small, too dangerous or not built yet. We make them in 3D, take them apart and explain them in under a minute.',
  figure: '<figure><a href="../work/flip-ship/"><img src="../assets/img/flipship.webp" alt="Cover of our 3D reel The ship that stands up: a ship standing upright in the sea" width="720" height="1280"></a><figcaption>From our own reel, <a href="../work/flip-ship/">The ship that stands up</a></figcaption></figure>',
  get: [['Products and machines', 'Shown from every side, cut open, or built up part by part. See <a href="../work/538-parts/">538 parts</a>.'],
    ['Explainers', 'A process nobody can film, told as one short story. See <a href="../work/live-match/">Your live match is not live</a>.'],
    ['People in motion', 'Athletes and players who repeat the move from any angle. See <a href="../work/gym-mistakes/">Three gym mistakes</a>.'],
    ['Places', 'A stadium, an ocean, a workshop. Day or night, with the camera wherever the story needs it.'],
    ['The finished video', 'Script, voice, captions, music and sound come with it. You get a video ready to post, not only a 3D file.']],
  ask: [['What do you need to start?', 'What you want to show and who should understand it. Photos, drawings or a 3D file help, but a few sentences are enough.'],
    ['Will it look exactly like my product?', 'As close as the photos, drawings or 3D file you send allow. The more angles, the better.'],
    ['Do you use real footage too?', 'Yes. 3D shots can sit between your own clips, as part of a <a href="../short-form-video-editing/">short</a> or <a href="../long-form-video-editing/">long video</a>.']],
  end: 'Show us the thing.<br>We make it move.', button: 'Tell us what to build',
}, {
  path: 'website-design/', nick: 'Websites', h1: 'Websites built around what you need', service: 'Website design and development',
  title: 'Website Design & Development for Your Needs | coffee.and.cuts',
  text: 'We design and build websites to your requirements: your pages, your brand, fast on phones and easy to find. See this site, 3D cup included, as a sample.',
  intro: 'You tell us what the website has to do, and we design and build it: one page or many, quiet or full of motion.',
  figure: '<figure><img src="../assets/img/work-website.webp" alt="The first page of coffee.and.cuts with a 3D coffee cup" width="960" height="600"><figcaption>Our own site: designed, written and built by us</figcaption></figure>',
  flat: true,
  get: [['Your requirements first', 'We start with a list: which pages, which features, and what a visitor should do. That list decides everything else.'],
    ['A design made for your brand', 'Your colours, your fonts, your pictures. If you have no brand yet, we suggest a direction.'],
    ['Right on every screen', 'Made for phones first, then for tablets and computers.'],
    ['Fast and easy to find', 'Light pages, clear titles and descriptions, a sitemap, and the details search engines read.'],
    ['Motion and video, when it helps', 'Scroll animation, 3D and edited video from the same team, or none of it if your visitors just need answers.']],
  ask: [['What do you need from me?', 'What the site is for, the pages you want, your logo if you have one, and two or three websites you like.'],
    ['Can you improve a website I already have?', 'Yes. Send us the link and tell us what bothers you about it.'],
    ['Do I need a domain and hosting?', 'Yes, every website does. We help you choose, and you buy them in your own name.']],
  end: 'Tell us what<br>it has to do.', button: 'Ask us for a website',
}];

const org = { '@type': 'Organization', '@id': `${url}/#org`, name, alternateName: ['coffee and cuts', 'Coffee & Cuts'], url: `${url}/`, logo: `${url}/assets/img/apple-touch-icon.png`, sameAs: [insta], description: home.text };
const data = g => url ? `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': g }).replace(/</g, '\\u003c')}</script>\n` : '';
const head = ({ title, text, path = '', image = 'assets/img/share.png', size = [1200, 630], alt = 'The coffee.and.cuts cup: a coffee cup with a play button made of three copper blades', type = 'website' }, up, graph) => `<title>${esc(title)}</title>
<meta name="description" content="${esc(text)}">
<meta name="robots" content="index,follow,max-image-preview:large,max-video-preview:-1">
${url ? `<link rel="canonical" href="${url}/${path}">\n<meta property="og:url" content="${url}/${path}">\n` : ''}<meta name="theme-color" content="#2A130A">
<meta property="og:site_name" content="${name}">
<meta property="og:type" content="${type}">
<meta property="og:locale" content="en_US">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(text)}">
<meta property="og:image" content="${url ? url + '/' : up}${image}">
<meta property="og:image:width" content="${size[0]}">
<meta property="og:image:height" content="${size[1]}">
<meta property="og:image:alt" content="${esc(alt)}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="${up}favicon.ico" sizes="48x48">
<link rel="icon" href="${up}assets/img/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="${up}assets/img/apple-touch-icon.png">
<link rel="preload" href="${up}assets/fonts/Jost.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="${up}assets/fonts/InterTight.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${up}${ver('css/style.css')}">
${data(graph)}`;

// first page
let s = read('index.html');
s = s.replace(/(<!-- head:.*?-->\n)[\s\S]*?(<!-- \/head -->)/, (_, a, b) => a + head(home, '', [
  { ...org, knowsAbout: [...offers.map(o => o.service), 'Motion graphics', 'Explainer videos', 'Sound design'], makesOffer: offers.map(o => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name: o.service, url: `${url}/${o.path}` } })) },
  { '@type': 'WebSite', '@id': `${url}/#site`, name, alternateName: ['coffee and cuts', 'Coffee & Cuts'], url: `${url}/`, publisher: { '@id': `${url}/#org` }, inLanguage: 'en' },
]) + b);
s = s.replace(/<script src="js\/site\.js[^>]*>/, `<script src="${ver('js/site.js')}" data-cup="${ver('js/cup.js')}" defer>`);
put('index.html', s);

const list = up => `<nav aria-label="Main">${offers.map(o => `<a href="${up}${o.path}">${o.nick}</a>`).join('')}<a href="${up}#work">Work</a></nav>`;
const foot = up => `<div class="foot"><footer><a href="${insta}">@coffee.and.cuts</a>${offers.map(o => `<a href="${up}${o.path}">${o.nick}</a>`).join('')}<a href="${up}">First page</a><span>© 2027 coffee.and.cuts</span></footer></div>`;
// one page per full reel: Google only lists a video that has a page of its own
const bar = up => `<header class="nav"><a class="logo" href="${up}"><img src="${up}assets/img/logo-on-light.svg" alt="coffee.and.cuts, first page" width="190" height="27"></a>${list(up)}<a class="btn small" href="${dm}">Send footage</a></header>`;
const trail = (n, path) => ({ '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name, item: `${url}/` }, { '@type': 'ListItem', position: 2, name: n, item: `${url}/${path}` }] });
const local = `<script>if(location.protocol==='file:')document.querySelectorAll('a').forEach(a=>{if(a.protocol==='file:'&&/\\/(#.*)?$/.test(a.getAttribute('href')))a.href=a.href.replace(/\\/(#.*)?$/,'/index.html$1')})</script>`;
for (const [i, r] of reels.entries()) {
  const up = '../../', image = `assets/img/${r.film}.webp`, next = reels[(i + 1) % reels.length];
  const film = { '@type': 'VideoObject', name: r.h1, description: r.text, thumbnailUrl: [`${url}/${image}`], contentUrl: `${url}/assets/video/${r.film}.mp4`, uploadDate: `${r.date || site.published}T09:00:00+00:00`, duration: `PT${r.secs}S`, width: 720, height: 1280, transcript: r.said?.join(' '), creator: { '@id': `${url}/#org` } };
  const crumbs = trail(r.h1, r.path);
  put(r.path + 'index.html', `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
${head({ ...r, image, size: [720, 1280], alt: `Cover of the reel ${r.h1}`, type: 'video.other' }, up, [org, film, crumbs])}</head>
<body class="page">
${bar(up)}
<main class="one">
  <video controls playsinline preload="none" width="720" height="1280" poster="${up}${image}" src="${up}assets/video/${r.film}.mp4" aria-label="${esc(r.h1)}, ${r.secs} seconds"></video>
  <article>
    <h1>${r.h1}</h1>
    <p>${r.intro}</p>
    <a class="btn" href="${dm}">Get a reel like this</a>
    <h2>What we made</h2>
    <ul>${r.made.map(q => `<li>${q}</li>`).join('')}</ul>
    ${r.said ? `<h2>Every word in it</h2>
    <blockquote>${r.said.map(q => `<p>${q}</p>`).join('')}</blockquote>` : ''}
    ${r.note ? `<p>${r.note}</p>` : ''}
    <p>Next: <a href="${up}${next.path}">${next.h1}</a>, or <a href="${up}">back to the first page</a>.</p>
  </article>
</main>
${foot(up)}
${local}
</body>
</html>
`);
}

for (const [i, o] of offers.entries()) {
  const up = '../', others = offers.filter(q => q !== o);
  put(o.path + 'index.html', `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
${head({ ...o }, up, [org, { '@type': 'Service', '@id': `${url}/${o.path}#service`, name: o.service, serviceType: o.service, description: o.text, url: `${url}/${o.path}`, provider: { '@id': `${url}/#org` } }, trail(o.nick, o.path)])}</head>
<body class="page">
${bar(up)}
<main>
  <section class="offer${o.flat ? ' flat' : ''}">
    <div class="text"><h1>${o.h1}</h1><p>${o.intro}</p><a class="btn" href="${dm}">${o.button}</a></div>
    ${o.figure}
  </section>
  <section class="get slant">
    <h2>What you get</h2>
    <dl>${o.get.map(([t, d]) => `<div><dt>${t}</dt><dd>${d}</dd></div>`).join('')}</dl>
  </section>
  <section class="ask cream slant">
    <h2>Before you ask</h2>
    <div>${o.ask.map(([t, d]) => `<details name="q"><summary>${t}</summary><p>${d}</p></details>`).join('')}
      <details name="q"><summary>What does it cost?</summary><p>It depends on the size of the job. <a href="${up}#brief">Tap three answers</a> and we write the message for you. You get a price before any work starts.</p></details></div>
  </section>
  <section class="more"><p>${o.end}</p><a class="btn" href="${dm}">${o.button}</a></section>
</main>
${foot(up)}
${local}
</body>
</html>
`);
}

put('404.html', `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Page not found | ${name}</title>
<meta name="robots" content="noindex">
<link rel="icon" href="/favicon.ico" sizes="48x48">
<link rel="stylesheet" href="/${ver('css/style.css')}">
</head>
<body>
<main class="lost"><h1>This one got cut.</h1><p>The page is gone or never existed.</p><a class="btn" href="/">Back to the first page</a></main>
</body>
</html>
`);

// read by Cloudflare Pages and Netlify: long memory for versioned files, a month for media
put('_headers', `/*
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  X-Frame-Options: SAMEORIGIN
  Permissions-Policy: camera=(), microphone=(), geolocation=()
/js/*
  Cache-Control: public, max-age=31536000, immutable
/css/*
  Cache-Control: public, max-age=31536000, immutable
/assets/*
  Cache-Control: public, max-age=2592000
`);

if (url) {
  const day = new Date().toISOString().slice(0, 10), x = q => q.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  put('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:video="http://www.google.com/schemas/sitemap-video/1.1">
<url><loc>${url}/</loc><lastmod>${day}</lastmod></url>
${offers.map(o => `<url><loc>${url}/${o.path}</loc><lastmod>${day}</lastmod></url>`).join('\n')}
${reels.map(r => `<url><loc>${url}/${r.path}</loc><lastmod>${day}</lastmod><video:video><video:thumbnail_loc>${url}/assets/img/${r.film}.webp</video:thumbnail_loc><video:title>${x(r.h1)}</video:title><video:description>${x(r.text)}</video:description><video:content_loc>${url}/assets/video/${r.film}.mp4</video:content_loc><video:duration>${r.secs}</video:duration></video:video></url>`).join('\n')}
</urlset>
`);
} else rmSync(join(root, 'sitemap.xml'), { force: true });
put('robots.txt', `User-agent: *\nAllow: /\n${url ? `\nSitemap: ${url}/sitemap.xml\n` : ''}`);
console.log(url ? `pages written for ${url}` : 'pages written. No address yet: npm run domain https://your-domain.com');
for (const p of [home, ...offers, ...reels]) if (p.title.length > 66 || p.text.length > 160) console.log(`too long: ${p.title.length} / ${p.text.length}  ${p.title}`);
