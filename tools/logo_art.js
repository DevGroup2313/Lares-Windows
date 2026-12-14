/* LARES · THE LOGO'S PICTURES. Paints Lares' logo, the knot with its lapis heart, as the app itself paints it (src/nx3d.js: the same
   renderer, the same polished gold, lit as Phaistos's gold is lit), laid flat and on nothing, by day and by night:
     art/logo/1024/knot-day.png, art/logo/1024/knot-night.png      the logo, for the app icons, the posters and the home screen
     art/logo/128/knot-day.png,  art/logo/128/knot-night.png       the logo, small, for the browser tab and the top bar
     art/logo/1024/knot-plain-day.png, knot-plain-night.png        the knot alone, the choice under Display (Logo: the knot alone)
     art/logo/frames/knot-glisten-day.webp, -night.webp            the glisten: 32 frames of 480 pixels in one strip, as Phaistos's Phi
   Her words (3 December 2026), of the knot: "This is the logo, this is perfect. Please commit and push it everywhere."

       node tools/logo_art.js            (from the repository's root; uses Playwright's Chromium, and Pillow for the strip) */
const path = require('path'), fs = require('fs'), os = require('os'), { execFileSync } = require('child_process');
const { chromium } = require('playwright');
const HERE = path.resolve(__dirname, '..');
function save(out, url) { fs.mkdirSync(path.dirname(out), { recursive: true }); fs.writeFileSync(out, Buffer.from(url.split(',')[1], 'base64')); console.log(path.relative(HERE, out)); }
(async () => {
  /* the drawing is WebGL: with no graphics card, Chromium draws it in software (SwiftShader) */
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 400, height: 400 }, deviceScaleFactor: 1 });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  const js = fs.readFileSync(path.join(HERE, 'src', 'nx3d.js'), 'utf8');
  await p.setContent('<!doctype html><html data-pal="lapis" data-mode="day" data-logo="heart" data-motion="minimal"><head><meta charset="utf-8"></head><body style="margin:0"><canvas id="c" style="width:64px;height:64px"></canvas></body></html>');
  await p.addScriptTag({ content: js });
  const ok = await p.evaluate(() => { window.__L = NX3.Logo(document.getElementById('c'), { foc: 3.9 }); return !!window.__L; });
  if (!ok) { console.error('the drawing could not start:', await p.evaluate(() => window.__nxWhy || ''), errs.join(' | ')); process.exit(1); }
  const shot = o => p.evaluate(o => window.__L.still(o), o);
  for (const dress of ['day', 'night']) {
    const night = dress === 'night';
    for (const px of [1024, 128]) save(path.join(HERE, 'art', 'logo', String(px), 'knot-' + dress + '.png'), await shot({ px, night, heart: true }));
    save(path.join(HERE, 'art', 'logo', '1024', 'knot-plain-' + dress + '.png'), await shot({ px: 1024, night, heart: false }));
    /* the glisten: the strip light passes across the gold from left to right, as it does when the pointer comes to the logo */
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'nx-frames-')), N = 32;
    for (let i = 0; i < N; i++) fs.writeFileSync(path.join(tmp, String(i).padStart(2, '0') + '.png'), Buffer.from((await shot({ px: 480, night, heart: true, sweep: -1.25 + 2.5 * i / (N - 1) })).split(',')[1], 'base64'));
    const out = path.join(HERE, 'art', 'logo', 'frames', 'knot-glisten-' + dress + '.webp'); fs.mkdirSync(path.dirname(out), { recursive: true });
    execFileSync('python3', ['-I', '-c', [
      'import sys,os', 'from PIL import Image', 'd,o,n=sys.argv[1],sys.argv[2],int(sys.argv[3])',
      'fr=[Image.open(os.path.join(d,"%02d.png"%i)).convert("RGBA") for i in range(n)]', 'w,h=fr[0].size', 's=Image.new("RGBA",(w*n,h),(0,0,0,0))',
      '[s.paste(f,(i*w,0)) for i,f in enumerate(fr)]', 's.save(o,"WEBP",quality=90,method=6)'].join('\n'), tmp, out, String(N)]);
    fs.rmSync(tmp, { recursive: true, force: true }); console.log(path.relative(HERE, out));
  }
  if (errs.length) console.error('page errors:', errs.join(' | '));
  await b.close();
})();
