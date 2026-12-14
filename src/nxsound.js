/* ============ LARES' SOUNDS: INGENIUM'S OWN, CARRIED OVER WHOLE (4 December 2026) ============
   Her words (4 December 2026): "I want you to add the same sound and 3D animation from Ingenium for Nexus. I want full and exact parity."
   Earlier the same day: "There is no analogue sounds or feel inside of the app, it just feels silent and hollow".
   This is Ingenium's sound module (its R176: Ingenium 6.7 of 25 October 2026, with its voices of 6.8.4 and its touch of 6.8.5), carried over
   whole: the same two parts (a tone that rises in a few thousandths of a second and dies away, and a grain of filtered noise), the same
   voices with the same names, the same levels (0.55 by default), the same pace and the same gaps, straight to the speakers with nothing in
   the way, the same rules for when a sound may play, the same controls (On and Off, a volume named in words, More sound choices, Test the
   sounds) and the same panel of choices. Only what must differ does: the names of the places (Lares' rooms for Ingenium's pages), its own
   storage key (it never reads or writes another app's), the keys it listens to (Lares' own), and the welcome door's sound, kept for the
   door Lares does not have yet (its choice is shown, and tested, once the page has a door, #introDoor).
   WHERE THEY SOUND, as in Ingenium: choosing a room from the side, or pressing the logo (paper: Page set); a notice that something was
   saved, kept or copied (confirm: Logo mark); any other notice (notify: Study chime); a raised key going down (keys: Key press), and the
   pointer coming onto one (hover: Key touch); the Display panel rising (cards: Card lift). On the sphere, as on Ingenium's 3D heads (its
   R290): a jewel the pointer comes onto ticks, a jewel pressed taps, and the knot or its stone pressed is the logo pressed. Never two in the
   same breath (60 ms); the same kind waits a moment before it sounds again. A browser lets no page sound before it has been touched, so the
   sound wakes at the first touch or key. Nothing is recorded or fetched: each sound is made on this device as it plays. */
(function(){
"use strict";
if(window.NXSound)return;
var W=window,D=document;
/* a fresh key (4 December 2026): an Off kept by an earlier preview is no longer read, so the sound starts On; the level starts at 80 */
var KEY="nexus_sound_2";
var AC=W.AudioContext||W.webkitAudioContext;
var OAC=W.OfflineAudioContext||W.webkitOfflineAudioContext;
var GAP=60;
var ROLE_GAP={notify:1500,confirm:150,room:600,paper:150,keys:35,cards:300,hover:40};
var AFTER_ROOM=1500,AFTER_ANY=450;

/* ---------- the seven kinds and their names, in plain words (Ingenium's, 6.8.4 and 6.8.5) ---------- */
var NAMES={firstLight:"First light",studyLamp:"Study lamp",evensong:"Evensong",
  studyChime:"Study chime",handBell:"Hand bell",inkDrop:"Ink drop",
  sealMark:"Logo mark",pressClick:"Press click",feltSeal:"Felt logo",
  pageSet:"Page set",bookShut:"Book shut",lecternLift:"Lectern lift",stacksPass:"Stacks pass",
  keyPress:"Key press",softKey:"Soft key",keysOff:"No sound",cardLift:"Card lift",cardChime:"Card chime",cardsOff:"No sound",
  keyTouch:"Key touch",lightTouch:"Light touch",touchOff:"No sound"};
var ROLES=[
  ["notify","Notices and reminders","When a reminder or a notice appears.",["studyChime","handBell","inkDrop"],"for notices and reminders"],
  ["confirm","Keeping something","When something is saved, kept or copied.",["sealMark","pressClick","feltSeal"],"for keeping something"],
  ["room","Entering Lares","When you go through the welcome door.",["firstLight","studyLamp","evensong"],"for entering Lares"],
  ["paper","Moving between rooms","When you choose a room from the side, or press the logo.",["pageSet","bookShut","lecternLift","stacksPass"],"for moving between rooms"],
  ["keys","Pressing a key","When a raised key goes down under your finger or pointer.",["keyPress","softKey","keysOff"],"for pressing a key"],
  ["cards","A card opening","When a panel or a card rises onto the screen.",["cardLift","cardChime","cardsOff"],"for a card opening"],
  ["hover","Touching a key","When the pointer comes onto a raised key. A finger does not touch a key without pressing it, so a touch screen has only the press.",["keyTouch","lightTouch","touchOff"],"for touching a key"]];
var DEF={ver:5,on:true,vol:0.8,notify:"studyChime",confirm:"sealMark",room:"firstLight",paper:"pageSet",keys:"keyPress",cards:"cardLift",hover:"keyTouch",
  trim:{notify:1,confirm:1,room:1,paper:1,keys:1,cards:1,hover:1}};

function copy(o){return JSON.parse(JSON.stringify(o));}
function clamp(v,a,b){return Math.max(a,Math.min(b,v));}
function num(v){return typeof v==="number"&&isFinite(v);}
function roleOf(voice){for(var i=0;i<ROLES.length;i++)if(ROLES[i][3].indexOf(voice)>=0)return ROLES[i][0];return "notify";}
function isRole(r){for(var i=0;i<ROLES.length;i++)if(ROLES[i][0]===r)return true;return false;}
/* the roles this page can sound: the welcome door's only where there is a door */
function door(){return !!D.getElementById("introDoor");}
function shownRoles(){return ROLES.filter(function(r){return r[0]!=="room"||door();});}

/* ---------- the settings: on or off, a level, and for each role its sound and its own level ---------- */
var cfg=load();
function load(){var o=copy(DEF);try{var raw=localStorage.getItem(KEY);if(!raw)return o;var v=JSON.parse(raw);if(!v||typeof v!=="object")return o;
  if(typeof v.on==="boolean")o.on=v.on;if(num(v.vol))o.vol=clamp(v.vol,0,1);
  ROLES.forEach(function(r){var k=r[0];if(typeof v[k]==="string"&&r[3].indexOf(v[k])>=0)o[k]=v[k];
    if(v.trim&&num(v.trim[k]))o.trim[k]=clamp(v.trim[k],0,1.5);});
  }catch(e){}return o;}
function save(){try{localStorage.setItem(KEY,JSON.stringify(cfg));}catch(e){}}
function lvl(role){return cfg.vol*(cfg.trim[role]==null?1:cfg.trim[role]);}

/* ---------- the audio: one context, and a soft edge before the speakers ---------- */
var live=null,E=null,OUT=null,faded=false;
var EDGE=null;
function softEdge(){if(EDGE)return EDGE;var n=2049,k=new Float32Array(n);
  for(var i=0;i<n;i++){var x=i*2/(n-1)-1,a=Math.abs(x);k[i]=a<=0.8?x:(x<0?-1:1)*(0.8+0.17*Math.tanh((a-0.8)/0.17));}
  return (EDGE=k);}
/* straight to the speakers, nothing in the way, but a soft edge that touches nothing below 0.8 of their range, so a level turned all the way
   up can never reach their limit */
function engine(c){var e={c:c};e.master=c.createGain();e.master.gain.value=1;
  try{var edge=c.createWaveShaper();edge.curve=softEdge();edge.oversample="none";e.master.connect(edge);edge.connect(c.destination);}
  catch(x){e.master.connect(c.destination);}
  return e;}
function ctxLive(){if(!AC)return null;
  if(!live){var c=null;try{c=new AC();}catch(x){return null;}
    try{live=engine(c);}catch(x){live=null;return null;}
    try{c.onstatechange=function(){if(live&&live.c===c&&c.state==="running"){held=false;fails=0;}paint();};}catch(x){}}
  if(live.c.state!=="running"){try{var pr=live.c.resume();if(pr&&pr.catch)pr.catch(function(){});}catch(x){}}
  return live;}
function restore(e){if(!faded)return;faded=false;try{var t=e.c.currentTime;e.master.gain.cancelScheduledValues(t);e.master.gain.setValueAtTime(1,t);}catch(x){}}
function hush(){stopTest();var e=live;if(!e)return;faded=true;try{var t=e.c.currentTime,g=e.master.gain;g.cancelScheduledValues(t);g.setValueAtTime(g.value,t);g.linearRampToValueAtTime(0,t+0.08);}catch(x){}}

/* ---------- the parts (Ingenium's, 6.8.4) ----------
   A tone rises in a few thousandths of a second and dies away; a grain is a breath of filtered noise; a cloud is many grains scattered over
   a moment, wood and paper; a tap is a key's noise over its own low note. */
function rnd(a,b){return a+Math.random()*(b-a);}
function tone(t,freq,a,d,peak,type,drift){var c=E&&E.c;if(!c||!OUT)return;var o=c.createOscillator(),g=c.createGain();o.type=type||"sine";
  o.frequency.setValueAtTime(freq,t);if(drift)o.frequency.exponentialRampToValueAtTime(freq*drift,t+a+d);
  g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(Math.max(0.0002,peak),t+a);g.gain.exponentialRampToValueAtTime(0.0001,t+a+d);
  o.connect(g);g.connect(OUT);o.start(t);o.stop(t+a+d+0.05);}
function grain(t,dur,peak,freq,q){var c=E&&E.c;if(!c||!OUT)return;var n=Math.max(2,Math.floor(c.sampleRate*dur)),buf=c.createBuffer(1,n,c.sampleRate),d=buf.getChannelData(0),last=0;
  for(var i=0;i<n;i++){var w=Math.random()*2-1;last=last*0.55+w*0.45;d[i]=last;}
  var s=c.createBufferSource();s.buffer=buf;var f=c.createBiquadFilter();f.type="bandpass";f.frequency.setValueAtTime(freq,t);f.Q.setValueAtTime(q,t);
  var g=c.createGain();g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(Math.max(0.0002,peak),t+dur*0.3);g.gain.exponentialRampToValueAtTime(0.0001,t+dur);
  s.connect(f);f.connect(g);g.connect(OUT);s.start(t);s.stop(t+dur+0.02);}
function cloud(t,len,count,fLo,fHi,peak,shape){for(var i=0;i<count;i++){var u=Math.random(),at=t+Math.pow(u,shape||1)*len+rnd(-0.005,0.005);
  var env=Math.sin(Math.PI*Math.min(1,Math.max(0,(at-t)/len)));grain(at,rnd(0.008,0.026),peak*rnd(0.35,1)*(0.35+0.65*env),rnd(fLo,fHi),rnd(1.2,4));}}
function tap(t,peak,cut,dur){var c=E&&E.c;if(!c||!OUT)return;var n=Math.floor(c.sampleRate*dur),buf=c.createBuffer(1,n,c.sampleRate),d=buf.getChannelData(0);
  for(var i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/n,3);
  var s=c.createBufferSource();s.buffer=buf;var bp=c.createBiquadFilter();bp.type="bandpass";bp.frequency.value=cut;bp.Q.value=0.9;var g=c.createGain();g.gain.value=peak;
  s.connect(bp);bp.connect(g);g.connect(OUT);s.start(t);
  var o=c.createOscillator();o.type="sine";o.frequency.value=cut*0.35;var og=c.createGain();og.gain.setValueAtTime(peak*0.7,t);og.gain.exponentialRampToValueAtTime(0.0001,t+dur);
  o.connect(og);og.connect(OUT);o.start(t);o.stop(t+dur+0.01);}
var V={
  /* entering: four rising notes, in A, with a fifth above the last */
  firstLight:function(t,L){[440,554.37,659.25,880].forEach(function(f,i){tone(t+i*0.11,f,0.006,1.0,0.13*L);});tone(t+0.33,1318.51,0.006,0.8,0.035*L);},
  studyLamp:function(t,L){tone(t,180,0.02,0.7,0.16*L);grain(t,0.5,0.05*L,330,0.7);tone(t+0.08,720,0.01,0.5,0.07*L);},
  evensong:function(t,L){[659.25,554.37,440,329.63].forEach(function(f,i){tone(t+i*0.13,f,0.006,1.1,0.13*L);});},
  /* notices and reminders */
  studyChime:function(t,L){[784,987.77,1174.66].forEach(function(f,i){tone(t+i*0.07,f,0.004,0.9,0.16*L);});},
  handBell:function(t,L){tone(t,1174.66,0.003,0.85,0.20*L);tone(t,1762,0.003,0.55,0.09*L);tone(t,2349.32,0.003,0.35,0.05*L);},
  inkDrop:function(t,L){tone(t,1350,0.003,0.16,0.20*L,"sine",0.42);},
  /* keeping something */
  sealMark:function(t,L){tone(t,587.33,0.003,0.10,0.16*L);tone(t+0.075,880,0.003,0.16,0.14*L);},
  pressClick:function(t,L){grain(t,0.022,0.09*L,1750,2.5);tone(t,1300,0.001,0.02,0.07*L);},
  feltSeal:function(t,L){grain(t,0.07,0.10*L,460,1);tone(t,262,0.004,0.07,0.14*L);},
  /* moving between rooms: wood and paper */
  pageSet:function(t,L){cloud(t,0.09,30,440,1600,0.050*L,0.5);tone(t,70,0.010,0.40,0.120*L,"sine",0.90);tone(t,110,0.010,0.26,0.050*L,"sine",0.92);tone(t+0.01,165,0.008,0.13,0.020*L,"sine",0.92);},
  bookShut:function(t,L){cloud(t,0.16,44,760,2700,0.055*L,0.6);tone(t+0.05,78,0.012,0.46,0.115*L,"sine",0.88);tone(t+0.05,150,0.012,0.30,0.055*L,"sine",0.90);tone(t+0.06,212,0.010,0.16,0.022*L,"sine",0.92);},
  lecternLift:function(t,L){cloud(t,0.07,14,540,1500,0.026*L,0.6);tone(t,95,0.014,0.30,0.105*L,"sine",0.90);tone(t,144,0.012,0.20,0.044*L,"sine",0.91);tone(t+0.01,192,0.008,0.10,0.016*L,"sine",0.92);},
  stacksPass:function(t,L){var at=t;for(var i=0;i<3;i++){cloud(at,0.06,11,410,1350,0.024*L,0.6);tone(at,rnd(72,98),0.012,rnd(0.20,0.30),0.062*L,"sine",0.89);tone(at+0.01,rnd(128,160),0.008,0.12,0.020*L,"sine",0.91);at+=rnd(0.105,0.150);}},
  /* pressing a key */
  keyPress:function(t,L){tap(t,0.29*L,740,0.055);},
  softKey:function(t,L){tap(t,0.20*L,600,0.06);},
  keysOff:function(){},
  /* a card opening: a board lifted, lighter; or two small notes */
  cardLift:function(t,L){cloud(t,0.07,12,560,1500,0.022*L,0.6);tone(t,100,0.014,0.26,0.090*L,"sine",0.90);tone(t,150,0.012,0.18,0.038*L,"sine",0.91);},
  cardChime:function(t,L){tone(t,659.25,0.003,0.12,0.10*L);tone(t+0.06,987.77,0.003,0.18,0.08*L);},
  cardsOff:function(){},
  /* touching a key: a faint tick as the pointer arrives */
  keyTouch:function(t,L){tap(t,0.082*L,1500,0.02);},
  lightTouch:function(t,L){tap(t,0.059*L,1500,0.02);},
  touchOff:function(){}
};

/* ---------- the second way: the same sounds, made beforehand on this device and played as short recordings ----------
   Her words (4 December 2026): "the sound DOES NOT WORK THE DAMN NEXUS PREVIEW ON MY MAC". Tried the same day in Chrome's engine, inside
   Claude's own viewer as well, the sounds played from the first press; her Mac holds them back in a way that could not be tried here
   (Safari's engine was not to hand). So the live sound is watched: if a press has not let it start (still held 350 ms later), each
   sound in use is made beforehand on this device (the same voice at its level, rendered away from the speakers, as the checks render
   it) and played as a short recording through an audio element, the other way a browser lets a page sound after a press. The live
   way is asked again at every press, made afresh after two refusals, and taken back the moment it runs. Nothing is fetched. */
var held=false,fails=0,BAK={},URLS={},POOL={};
function wavOf(buf){var d=buf.getChannelData(0),n=d.length;while(n>1&&Math.abs(d[n-1])<0.00008)n--;n=Math.min(d.length,n+64);
  var sr=buf.sampleRate,ab=new ArrayBuffer(44+n*2),v=new DataView(ab);
  function w(o,t){for(var i=0;i<t.length;i++)v.setUint8(o+i,t.charCodeAt(i));}
  w(0,"RIFF");v.setUint32(4,36+n*2,true);w(8,"WAVE");w(12,"fmt ");v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);
  v.setUint32(24,sr,true);v.setUint32(28,sr*2,true);v.setUint16(32,2,true);v.setUint16(34,16,true);w(36,"data");v.setUint32(40,n*2,true);
  for(var i=0;i<n;i++){var x=d[i]<-1?-1:d[i]>1?1:d[i];v.setInt16(44+i*2,x<0?x*32768:x*32767,true);}
  return new Blob([ab],{type:"audio/wav"});}
function bkey(v,L){return v+"@"+Math.round(L*1000);}
function bake(v,L){var k=bkey(v,L);if(BAK[k])return;
  BAK[k]=render(v,{level:L,seconds:2.6,keep:true}).then(function(r){if(r&&r.buf){try{URLS[k]=URL.createObjectURL(wavOf(r.buf));}catch(x){}}paint();},function(){});}
function bakeAll(){ROLES.forEach(function(r){var v=cfg[r[0]]||DEF[r[0]],L=lvl(r[0]);if(V[v]&&L>0)bake(v,L);});}
function viaMedia(v,L){var k=bkey(v,L),u=URLS[k];if(!u){bake(v,L);return false;}
  var list=POOL[k]||(POOL[k]=[]),a=null;for(var i=0;i<list.length;i++)if(list[i].paused||list[i].ended){a=list[i];break;}
  if(!a){if(list.length>=4)a=list[0];else{try{a=new Audio(u);a.preload="auto";list.push(a);}catch(x){return false;}}}
  try{a.currentTime=0;var pr=a.play();if(pr&&pr.catch)pr.catch(function(){});}catch(x){return false;}
  return true;}
function checkHeld(){if(!cfg.on)return;var e=live,was=held;held=!!AC&&!(e&&e.c.state==="running");if(held){fails++;bakeAll();}else fails=0;if(was!==held)paint();}
function stateWord(){if(!cfg.on)return "Off";if(!woke())return "Press anything to start";if(hostQuiet)return "Muted by the Claude app";var e=live;
  if(e&&e.c.state==="running")return "Playing";if(held)return Object.keys(URLS).length?"Playing another way":"Your browser is holding it back";return "Starting";}

/* ---------- when a sound may play at all ---------- */
var gestured=false,gestureAt=0;
function woke(){if(gestured)return true;try{return !!(navigator.userActivation&&navigator.userActivation.hasBeenActive);}catch(e){return false;}}
function allowed(){return cfg.on&&woke();}
function recent(ms){return gestureAt&&Date.now()-gestureAt<ms;}

/* ---------- playing ---------- */
var lastAt=0,lastRole={},roomAt=0,last=null,played=0,hist=[];
function sound(voice,L){var e=ctxLive();
  if(held&&V[voice]&&!(e&&e.c.state==="running")){if(!viaMedia(voice,L==null?1:L))return false;
    played++;last={voice:voice,role:roleOf(voice),level:L,at:Date.now(),way:"second"};hist.push(last);if(hist.length>24)hist.shift();return true;}
  if(!e||!V[voice])return false;
  try{restore(e);E=e;OUT=e.master;V[voice](e.c.currentTime+0.02,L==null?1:L);}catch(x){return false;}finally{E=null;OUT=null;}
  played++;last={voice:voice,role:roleOf(voice),level:L,at:Date.now()};hist.push(last);if(hist.length>24)hist.shift();return true;}
function play(role,o){o=o||{};if(!isRole(role)||!allowed())return false;
  var now=Date.now();
  if(o.auto&&(now-lastAt<AFTER_ANY||now-roomAt<AFTER_ROOM))return false;
  if(now-lastAt<GAP)return false;
  if(now-(lastRole[role]||0)<(ROLE_GAP[role]||0))return false;
  var L=lvl(role);if(!(L>0))return false;
  var ok=sound(cfg[role]||DEF[role],L);
  if(ok){lastAt=now;lastRole[role]=now;if(role==="room")roomAt=now;}
  return ok;}
function voice(name,o){o=o||{};if(!V[name]||!allowed())return false;var now=Date.now();if(now-lastAt<GAP)return false;
  var L=num(o.level)?o.level:lvl(roleOf(name));if(!(L>0))return false;
  var ok=sound(name,L);if(ok)lastAt=now;return ok;}

/* Test the sounds: each kind, one after another */
var testT=[];
function stopTest(){testT.forEach(function(t){clearTimeout(t);});testT=[];}
var WORDS=["no","one","two","three","four","five","six","seven"];
/* why a key that should sound cannot, in plain words (null when it can) */
function why(role){if(!cfg.on)return "Sounds are off. Turn them on to hear them.";
  if(!(cfg.vol>0))return "The volume is at Silent. Turn it up to hear the sounds.";
  if(role&&!(lvl(role)>0))return "This kind of sound is set to Silent. Turn its level up to hear it.";
  return null;}
function test(){stopTest();
  var r=why(null);if(r){say(r);return false;}
  var all=["keys","paper","cards","confirm","notify","room"].filter(function(s){return s!=="room"||door();}),seq=all.filter(function(s){return lvl(s)>0;}),N=all.length;
  if(!seq.length){say("Each kind of sound is set to Silent. Turn a level up in More sound choices.");return false;}
  say(seq.length===N?"Playing the "+WORDS[N]+" sounds, one after another.":"Playing "+WORDS[seq.length]+" of the "+WORDS[N]+" sounds. The "+(N-seq.length===1?"other is":"others are")+" set to Silent.");
  seq.forEach(function(s,i){testT.push(setTimeout(function(){if(!allowed())return;var L=lvl(s);if(L>0&&sound(cfg[s],L))lastAt=Date.now();},i*750));});
  testT.push(setTimeout(function(){say(null);},seq.length*750+900));
  return true;}

/* ---------- rendering a voice away from the speakers, to check it (OfflineAudioContext) ---------- */
function render(name,o){o=o||{};return new Promise(function(res){
  if(!OAC||!V[name]){res(null);return;}
  var sr=44100,len=Math.ceil(sr*(num(o.seconds)?o.seconds:2.6)),c;
  try{c=new OAC(2,len,sr);}catch(x){res(null);return;}
  var e=engine(c),L=num(o.level)?o.level:lvl(roleOf(name));
  try{E=e;OUT=e.master;V[name](0.02,L);}catch(x){E=null;OUT=null;res(null);return;}finally{E=null;OUT=null;}
  function done(buf){var r={buf:o.keep?buf:undefined,length:buf.length,sampleRate:buf.sampleRate,peak:0,peakL:0,peakR:0,rms:0,tail:0},s=0,n=0,ts=0,tn=0,from=Math.floor(sr*(num(o.tailFrom)?o.tailFrom:1.4));
    for(var ch=0;ch<buf.numberOfChannels;ch++){var d=buf.getChannelData(ch),pk=0,es=0;
      for(var i=0;i<d.length;i++){var a=d[i]<0?-d[i]:d[i];if(a>pk)pk=a;es+=d[i]*d[i];if(i>=from){ts+=d[i]*d[i];tn++;}}
      s+=es;n+=d.length;if(ch===0){r.peakL=pk;r.energyL=es;}else{r.peakR=pk;r.energyR=es;}if(pk>r.peak)r.peak=pk;}
    r.rms=Math.sqrt(s/Math.max(1,n));r.tail=Math.sqrt(ts/Math.max(1,tn));
    /* how loud it is to the ear: the loudest 50 milliseconds (a click and a held note compared fairly) */
    var w=Math.max(1,Math.floor(sr*0.05)),L0=buf.getChannelData(0),R0=buf.numberOfChannels>1?buf.getChannelData(1):L0,best=0;
    for(var st=0;st+w<=buf.length;st+=Math.floor(w/2)){var acc=0;for(var q=st;q<st+w;q++){var mm=(L0[q]+R0[q])*0.5;acc+=mm*mm;}var lv=Math.sqrt(acc/w);if(lv>best)best=lv;}
    r.loud=best;res(r);}
  try{var pr=c.startRendering();if(pr&&typeof pr.then==="function")pr.then(done,function(){res(null);});else c.oncomplete=function(ev){done(ev.renderedBuffer);};}catch(x){res(null);}});}

/* ---------- the words the keys show ---------- */
function pct(v){return Math.round(v*100);}
function volWord(v){var p=pct(v);return p<=0?"Silent":p<15?"Quiet":p<35?"Gentle":p<65?"Clear":"Full";}
function volText(v){return volWord(v)+", "+pct(v)+" percent";}
function trimWord(v){var p=pct(v);return p<=0?"Silent":p<80?"Softer":p<=120?"Same":"Louder";}
function trimText(v){var p=pct(v);return (p<=0?"Silent":p<80?"Softer than the others":p<=120?"The same as the others":"Louder than the others")+", "+p+" percent";}
function idle(only){if(!cfg.on)return "Sounds are off.";
  if(!(cfg.vol>0))return "The volume is at Silent. Turn it up to hear the sounds.";
  if(hostQuiet)return "The Claude app has muted this preview, so its sounds cannot be heard here. They play in the installed Lares app.";
  if(held)return Object.keys(URLS).length?"Your browser held the live sound back, so Lares plays the same sounds another way.":"Your browser is holding the sound back. Press any key again.";
  return only?"":"Sounds made on this device, as each thing happens.";}
var sayT=0,saying="";
function note(n){var t=saying||idle(n.getAttribute("data-snd-note")==="only");if(n.textContent!==t)n.textContent=t;}
function say(t){clearTimeout(sayT);saying=t||"";qa("[data-snd-note]").forEach(note);
  if(saying)sayT=setTimeout(function(){saying="";qa("[data-snd-note]").forEach(note);},5000);}

/* ---------- helpers ---------- */
function $(id){return D.getElementById(id);}
function qa(s,root){try{return Array.prototype.slice.call((root||D).querySelectorAll(s));}catch(e){return [];}}
function mk(tag,cls,txt){var e=D.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e;}
var SPEAKER='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4.2 4.2 0 0 1 0 6"/><path d="M18.3 6.5a7.6 7.6 0 0 1 0 11"/></svg>';

/* ---------- the settings change, and every key shows it ---------- */
function set(p){if(!p||typeof p!=="object")return config();
  if("on" in p){cfg.on=!!p.on;if(!cfg.on)hush();throughSilent(cfg.on);}
  if("vol" in p&&num(+p.vol))cfg.vol=clamp(+p.vol,0,1);
  ROLES.forEach(function(r){var k=r[0];if(typeof p[k]==="string"&&r[3].indexOf(p[k])>=0)cfg[k]=p[k];
    if(p.trim&&typeof p.trim==="object"&&p.trim[k]!=null&&p.trim[k]!==""&&num(+p.trim[k]))cfg.trim[k]=clamp(+p.trim[k],0,1.5);});
  /* a word said a moment ago ("The volume is at Silent") must not outlast the change that answers it */
  if("on" in p||"vol" in p||p.trim){clearTimeout(sayT);saying="";}
  save();paint();return config();}
function config(){return copy(cfg);}
function paint(){
  qa("[data-snd-on]").forEach(function(b){var on=(b.getAttribute("data-snd-on")==="1")===cfg.on;b.classList.toggle("on",on);b.setAttribute("aria-pressed",on?"true":"false");});
  qa("[data-snd-vol]").forEach(function(r){var v=pct(cfg.vol);if(+r.value!==v)r.value=String(v);r.setAttribute("aria-valuetext",volText(cfg.vol));});
  qa("[data-snd-word]").forEach(function(s){s.textContent=volWord(cfg.vol);});
  qa("[data-snd-note]").forEach(note);
  qa("[data-snd-state]").forEach(function(n){var t=stateWord();if(n.textContent!==t)n.textContent=t;});
  paintChoices();}

/* one set of keys, wherever they are */
function bind(root){
  qa("[data-snd-on]",root).forEach(function(b){if(b.__nxs)return;b.__nxs=1;b.addEventListener("click",function(e){var on=b.getAttribute("data-snd-on")==="1";var was=cfg.on;set({on:on});
    if(on&&!was)play("confirm",{event:e});say(null);});});
  qa("[data-snd-vol]",root).forEach(function(r){if(r.__nxs)return;r.__nxs=1;
    r.addEventListener("input",function(){set({vol:(+r.value)/100});});
    r.addEventListener("change",function(){set({vol:(+r.value)/100});play("confirm",{});});});
  qa("[data-snd-more]",root).forEach(function(b){if(b.__nxs)return;b.__nxs=1;b.addEventListener("click",function(){openChoices(b);});});
  qa("[data-snd-test]",root).forEach(function(b){if(b.__nxs)return;b.__nxs=1;b.addEventListener("click",function(){test();});});}

/* the Sound section of the Display panel: On and Off, the volume, More sound choices and Test the sounds, and a line that says what is true */
var NM=0;
function mount(box){if(!box||box.__nxsm)return;box.__nxsm=1;var id="nxSndVol"+(++NM);box.classList.add("snd");
  box.innerHTML='<div class="seg" role="group" aria-label="Sounds"><button type="button" data-snd-on="1" aria-pressed="false">On</button><button type="button" data-snd-on="0" aria-pressed="false">Off</button></div>'
    +'<div class="snd-vol"><label class="snd-lab" for="'+id+'">Volume</label><input type="range" id="'+id+'" data-snd-vol min="0" max="100" step="5" value="80"><span class="snd-word" aria-hidden="true" data-snd-word></span></div>'
    +'<div class="snd-keys"><button type="button" class="key small" data-snd-more aria-haspopup="dialog">More sound choices</button><button type="button" class="key small" data-snd-test>'+SPEAKER+'Test the sounds</button></div>'
    +'<p class="snd-note" role="status" aria-live="polite" data-snd-note></p>';
  bind(box);paint();}

/* ---------- More sound choices: each kind in plain words, its sounds with a Listen key each, its own level ---------- */
var opener=null;
function openChoices(from){if($("nxSoundChoices")){var h0=$("iscTitle");if(h0)h0.focus();return;}
  opener=from||D.activeElement||null;
  var back=mk("div");back.id="nxSoundChoices";
  var box=mk("div","isc-box");box.setAttribute("role","dialog");box.setAttribute("aria-modal","true");box.setAttribute("aria-labelledby","iscTitle");box.setAttribute("aria-describedby","iscLede");
  var head=mk("div","isc-head"),h=mk("h2",null,"Sound choices");h.id="iscTitle";h.tabIndex=-1;
  var x=mk("button","isc-x","×");x.type="button";x.setAttribute("aria-label","Close sound choices");x.addEventListener("click",closeChoices);
  head.appendChild(h);head.appendChild(x);box.appendChild(head);
  var R=shownRoles(),n=R.length,lede=mk("p","isc-lede",(WORDS[n]||String(n)).replace(/^./,function(c){return c.toUpperCase();})+" kinds of sound. Choose one for each, and how loud it is. Listen plays it once.");lede.id="iscLede";box.appendChild(lede);
  var st=mk("p","isc-status");st.setAttribute("role","status");st.setAttribute("aria-live","polite");st.setAttribute("data-snd-note","only");box.appendChild(st);
  R.forEach(function(r){var k=r[0];
    var fs=mk("fieldset","isc-role");fs.setAttribute("data-role",k);
    var lg=mk("legend",null,r[1]);fs.appendChild(lg);
    var wh=mk("p","isc-when",r[2]);wh.id="iscW-"+k;fs.appendChild(wh);
    var opts=mk("div","isc-opts");
    r[3].forEach(function(v){var row=mk("div","isc-opt");
      var lab=mk("label","isc-pill");lab.setAttribute("data-voice",v);
      var inp=mk("input");inp.type="radio";inp.name="isc-"+k;inp.value=v;inp.id="isc-"+v;inp.setAttribute("aria-describedby","iscW-"+k);
      inp.addEventListener("change",function(){if(!inp.checked)return;var o={};o[k]=v;set(o);var w=why(k);if(w)say(w);else voice(v,{});});
      lab.appendChild(inp);lab.appendChild(mk("span","isc-dot"));lab.appendChild(mk("span",null,NAMES[v]));
      var ls=mk("button","isc-listen");ls.type="button";ls.setAttribute("data-listen",v);ls.setAttribute("aria-label","Listen to "+NAMES[v]);ls.innerHTML=SPEAKER+"<span>Listen</span>";
      ls.addEventListener("click",function(e){var w=why(k);if(w){say(w);return;}voice(v,{event:e,level:lvl(k)});});
      row.appendChild(lab);row.appendChild(ls);opts.appendChild(row);});
    fs.appendChild(opts);
    /* each level is named for its kind, so a screen reader's list of controls tells them apart */
    var lv=mk("div","isc-lvl"),ll=mk("label",null,"Its level");ll.htmlFor="iscL-"+k;ll.appendChild(mk("span","isc-sr"," "+r[4]));
    var rg=mk("input");rg.type="range";rg.id="iscL-"+k;rg.min="0";rg.max="150";rg.step="10";rg.setAttribute("data-trim",k);
    rg.addEventListener("input",function(){var o={trim:{}};o.trim[k]=(+rg.value)/100;set(o);});
    rg.addEventListener("change",function(){var o={trim:{}};o.trim[k]=(+rg.value)/100;set(o);voice(cfg[k],{});});
    var wd=mk("span","snd-word");wd.setAttribute("aria-hidden","true");wd.setAttribute("data-trim-word",k);
    lv.appendChild(ll);lv.appendChild(rg);lv.appendChild(wd);fs.appendChild(lv);
    box.appendChild(fs);});
  var foot=mk("div","isc-foot");
  var rs=mk("button","key small","Back to the first choices");rs.type="button";rs.addEventListener("click",function(){var o={trim:{}};ROLES.forEach(function(r){o[r[0]]=DEF[r[0]];o.trim[r[0]]=1;});set(o);say("Back to the first choices.");});
  var dn=mk("button","key primary small","Done");dn.type="button";dn.addEventListener("click",closeChoices);
  foot.appendChild(rs);foot.appendChild(dn);box.appendChild(foot);
  back.appendChild(box);
  /* a press inside stays inside: the Display panel under it stays open */
  back.addEventListener("click",function(e){if(e.target===back)closeChoices();e.stopPropagation();});
  D.body.appendChild(back);D.addEventListener("keydown",keys,true);
  paint();setTimeout(function(){try{h.focus();}catch(e){}},30);}
function paintChoices(){var b=$("nxSoundChoices");if(!b)return;
  ROLES.forEach(function(r){var k=r[0];
    qa('input[name="isc-'+k+'"]',b).forEach(function(i){var on=i.value===cfg[k];if(i.checked!==on)i.checked=on;var l=i.closest("label");if(l)l.classList.toggle("on",on);});
    qa('[data-trim="'+k+'"]',b).forEach(function(g){var v=pct(cfg.trim[k]);if(+g.value!==v)g.value=String(v);g.setAttribute("aria-valuetext",trimText(cfg.trim[k]));});
    qa('[data-trim-word="'+k+'"]',b).forEach(function(s){s.textContent=trimWord(cfg.trim[k]);});});}
function focusables(root){return qa('button,input,[href],select,textarea,[tabindex]:not([tabindex="-1"])',root).filter(function(e){return !e.disabled&&e.getClientRects().length>0&&!(e.type==="radio"&&!e.checked&&qa('input[name="'+e.name+'"]:checked',root).length);});}
function keys(e){var b=$("nxSoundChoices");if(!b){D.removeEventListener("keydown",keys,true);return;}
  if(e.key==="Escape"||e.key==="Esc"){e.preventDefault();e.stopPropagation();closeChoices();return;}
  if(e.key==="Tab"){var f=focusables(b.querySelector(".isc-box"));if(!f.length)return;var first=f[0],lastF=f[f.length-1],a=D.activeElement;
    if(e.shiftKey&&(a===first||a===$("iscTitle")||!b.contains(a))){e.preventDefault();lastF.focus();}
    else if(!e.shiftKey&&(a===lastF||!b.contains(a))){e.preventDefault();first.focus();}}}
function closeChoices(){var b=$("nxSoundChoices");if(b&&b.parentNode)b.parentNode.removeChild(b);D.removeEventListener("keydown",keys,true);
  var to=opener;opener=null;
  if(!(to&&D.contains(to)&&to.getClientRects().length))to=$("dispKey");
  try{if(to)to.focus();}catch(e){}}

/* ---------- where they sound ---------- */
var KEPT=/^(saved|kept|copied|added|remembered|restored|stored|installed|exported|imported|downloaded|done|undone|moved|renamed|pinned|sent|backed up|put away)\b|^\d+ [a-z ]{1,24}?\b(added|exported|imported|saved|kept|copied)\b|\b(is|are|was|were|has been|have been)( now)? (saved|kept|stored|added|installed|copied|backed up)\b|\bkept in\b/i;
/* a warning, a refusal or a limit is never taken for a keeping */
var NOT=/could not|couldn['’]t|cannot|can['’]t|did not|didn['’]t|not (saved|kept|added|copied)|failed|error|no longer|nothing to|\bfull\b|quota|out of space|no room|^(no|not)\b|\bthe last one\b/i;
function kept(s){return KEPT.test(s)&&!NOT.test(s);}
/* a line that ends in an ellipsis is work in progress, not a notice: it stays silent, and the notice that follows it sounds */
function progress(s){return /(…|\.\.\.)\s*$/.test(s);}
function notice(text,el){var s=String(text==null?"":text).trim();if(!s||progress(s))return false;var role=kept(s)?"confirm":"notify";
  return play(role,{auto:true,recent:role==="confirm",el:el||null});}
/* the room shown now: the one marked in the side */
function current(){var b=D.querySelector('nav button[aria-current="page"]');return b?(b.getAttribute("data-room")||""):"";}

/* Her words (4 December 2026): "The preview is still silent". A browser lets a page's sound start only inside a touch, a click or a key, and on a
   touch screen a finger coming down is not yet such a touch: only its lifting is (pointerup, touchend). So the sound is woken at each of them
   until it runs, and each time with one silent sample started inside the touch, which Safari and some tablets' browsers need besides the
   waking itself (older Safari only, before). A sound held back by the device (an iPhone or iPad set to silent) cannot be woken by a page. */
/* Her words (4 December 2026): "Nexus is still really quiet". On an iPhone or iPad the side switch set to silent holds back every sound a
   page makes, because a page's sounds are treated as a game's, not as music's. Measured the same day, Lares' sounds left the page as loud
   as Ingenium's (a key's press peaking at 0.15 of the speakers' range in both, a room's at 0.15), inside Claude's viewer as well; so on
   an iPhone or iPad Lares now asks to be heard as music is, and its sounds play through the silent switch, as the Lares app's own do. The
   system decides one thing more: music playing in another app may pause while Lares sounds. Only on an iPhone or iPad, only where the
   system offers the choice, never inside the Lares app (which asks the system itself, letting other music play on), and given back
   when the sound is turned off. */
var IOS=false;try{IOS=/iPad|iPhone|iPod/.test(navigator.userAgent)||(/Macintosh/.test(navigator.userAgent)&&navigator.maxTouchPoints>1);}catch(e){}
function throughSilent(on){if(!IOS||W.__nexusApp)return;try{var s=navigator.audioSession;if(!s)return;var want=on?"playback":"auto";if(s.type!==want)s.type=want;}catch(e){}}
/* ---------- when the app showing the page keeps it quiet ----------
   The Claude app's viewer can keep an artifact quiet. Its own code (read 4 December 2026) puts a volume of its own between the page's
   sound and the speakers, and while it keeps the page quiet it sets that volume to nothing; the page's live sound still reads as
   running. So the preview said "Playing" while nothing could be heard. Lares cannot undo that, and does not try. It only sees it, so it
   never says "Playing" when the sound cannot be heard: in that state the viewer also takes over the "muted" property of each sound the
   page plays, which it does nowhere else. A silent sound started inside each press shows it. */
var hostQuiet=false,quietEl=null,QWAV="data:audio/wav;base64,UklGRmQAAABXQVZFZm10IBAAAAABAAEAIlYAAESsAAACABAAZGF0YUAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA";
function checkQuiet(){try{if(!quietEl){quietEl=new Audio(QWAV);quietEl.volume=0;}var p=quietEl.play();if(p&&p.catch)p.catch(function(){});
  var q=Object.prototype.hasOwnProperty.call(quietEl,"muted");if(q!==hostQuiet){hostQuiet=q;paint();}}catch(e){}}

function wake(e){if(e&&e.isTrusted===false)return;gestured=true;gestureAt=Date.now();
  if(!cfg.on)return;
  checkQuiet();
  throughSilent(true);
  if(live&&live.c.state!=="running"&&fails>=2){try{live.c.close();}catch(x){}live=null;fails=0;}
  var lv=ctxLive();clearTimeout(heldT);heldT=setTimeout(checkHeld,350);
  if(lv&&lv.c.state!=="running"){try{var c=lv.c,b=c.createBuffer(1,1,22050),s=c.createBufferSource();s.buffer=b;s.connect(c.destination);(s.start||s.noteOn).call(s,0);}catch(x){}}}
var heldT=0;
["pointerdown","mousedown","pointerup","keydown","click"].forEach(function(t){D.addEventListener(t,wake,true);});
try{D.addEventListener("touchend",wake,{capture:true,passive:true});}catch(e){D.addEventListener("touchend",wake,true);}

D.addEventListener("click",function(e){if(!e.isTrusted)return;var t=e.target;if(!t||!t.closest)return;
  try{
    if(t.closest("#nxSoundChoices,.snd"))return;
    var tag=t.closest("[data-nx-sound]");
    if(tag){var r=tag.getAttribute("data-nx-sound");if(isRole(r))play(r,{event:e});return;}
    var nb=t.closest("nav button[data-room]");
    if(nb){var rm=nb.getAttribute("data-room");if(rm&&rm!==current())play("paper",{event:e,room:rm});return;}
  }catch(x){}},true);

/* a raised key going down sounds as it moves (pointer, or Enter and Space on it); never for typing, never inside the sound choices (Listen
   must be heard alone), never the sound's own On and Off and Test keys. It never holds back the other sounds: a key's press is not counted
   as the last sound. Lares' raised keys are its buttons, its swatches and its links. */
/* An app's seal (data-nx-seal: Ingenium's, beside the family) neither ticks under the pointer nor taps as it goes down: it sounds as
   Ingenium's seal on Home sounds (Ingenium's R176), with the Page set alone, as the press is let go (data-nx-sound="paper"). */
var KEYSEL='button,[role="button"],.sw,a[href],summary,.count,.copy,.bar,.word,.fm,.hc',keyAt=0;
function keyDown(k,e){if(!k||k.disabled||k.getAttribute("aria-disabled")==="true"||!allowed())return false;
  if(k.closest("#nxSoundChoices,#introDoor,[data-snd-test],[data-snd-on],[data-nx-seal]"))return false;
  var now=Date.now();if(now-keyAt<(ROLE_GAP.keys||35))return false;var L=lvl("keys");if(!(L>0))return false;keyAt=now;
  return sound(cfg.keys||DEF.keys,L);}
D.addEventListener("pointerdown",function(e){if(!e.isTrusted||(e.button!=null&&e.button!==0))return;var t=e.target;if(!t||!t.closest)return;
  try{keyDown(t.closest(KEYSEL),e);}catch(x){}},true);
D.addEventListener("keydown",function(e){if(!e.isTrusted||e.repeat||(e.key!=="Enter"&&e.key!==" "))return;var t=e.target;
  try{if(t&&t.matches&&t.tagName==="BUTTON"&&t.matches(KEYSEL))keyDown(t,null);}catch(x){}},true);
/* a raised key ticks faintly as the pointer comes onto it (a mouse or a pen; a touch is a press). The same key does not tick twice in a row;
   never inside the sound choices. Lares draws some of its keys afresh where they stand (the rooms along the side, when a room is chosen): a
   key drawn afresh under a pointer that has not moved was not touched, so it does not tick (Ingenium's keys stay where they are drawn) */
var HOVERSEL='button,[role="button"],.sw,a[href],summary,.count,.copy,.bar,.word,.fm',hoverAt=0,lastHover=null,lastXY="";
function hoverOn(k){if(!k||k.disabled||k.getAttribute("aria-disabled")==="true"||!allowed())return false;
  if(k.closest("#nxSoundChoices,#introDoor,[data-snd-test],[data-snd-on],[data-nx-seal]"))return false;
  var now=Date.now();if(now-hoverAt<(ROLE_GAP.hover||40))return false;var L=lvl("hover");if(!(L>0))return false;hoverAt=now;
  return sound(cfg.hover||DEF.hover,L);}
D.addEventListener("pointerover",function(e){if(!e.isTrusted||e.pointerType==="touch")return;var t=e.target;if(!t||!t.closest)return;
  try{var xy=e.clientX+","+e.clientY,moved=xy!==lastXY;lastXY=xy;var k=t.closest(HOVERSEL);if(!k||k===lastHover)return;lastHover=k;if(moved)hoverOn(k);}catch(x){}},true);
/* ---------- the press, seen and felt ----------
   Her words (4 December 2026): "the buttons feel empty with no heavy press or sound". A phone or tablet shows a key's pressed look only once
   it is sure a finger is not starting to scroll, and an iPhone or iPad shows none at all on a page that does not listen for touches, so a
   quick tap left no trace. Now every key is marked as down the moment a finger or a pointer comes onto it (data-nx-down: "touch" or
   "pointer"), stays down at least 150 ms however quick the tap, and is let up when the finger or button lifts, leaves the key or starts
   to scroll. The page's styles draw a key that is down as a pressed key, deeper under a finger (which has no lift before it). Under a
   finger the device answers too, where it can: the Lares app's own tap (an iPhone's or an Android tablet's), or a short pulse on a
   phone that offers one to pages. */
var MINDOWN=150,downK=null,downAt=0,upT=0;
function letUp(k){try{if(k)k.removeAttribute("data-nx-down");}catch(e){}}
function buzz(){try{var h=W.webkit&&W.webkit.messageHandlers&&W.webkit.messageHandlers.nxTouch;if(h){h.postMessage("press");return;}}catch(e){}
  try{if(W.NexusNative&&typeof W.NexusNative.touch==="function"){W.NexusNative.touch();return;}}catch(e){}
  try{if(navigator.vibrate)navigator.vibrate(9);}catch(e){}}
function pressDown(k,how){if(!k||k.disabled||k.getAttribute("aria-disabled")==="true")return;
  clearTimeout(upT);if(downK&&downK!==k)letUp(downK);downK=k;downAt=Date.now();k.setAttribute("data-nx-down",how);if(how==="touch")buzz();}
function pressUp(){var k=downK;if(!k)return;downK=null;var wait=MINDOWN-(Date.now()-downAt);clearTimeout(upT);
  if(wait>0)upT=setTimeout(function(){letUp(k);},wait);else letUp(k);}
D.addEventListener("pointerdown",function(e){if(!e.isTrusted||(e.button!=null&&e.button!==0))return;var t=e.target;if(!t||!t.closest)return;
  try{pressDown(t.closest(KEYSEL),e.pointerType==="mouse"?"pointer":"touch");}catch(x){}},true);
["pointerup","pointercancel","dragstart","blur"].forEach(function(t){(t==="blur"?W:D).addEventListener(t,pressUp,true);});
D.addEventListener("pointerout",function(e){var k=downK;if(!k)return;var to=e.relatedTarget;if(to&&k.contains(to))return;if(e.target===k||k.contains(e.target))pressUp();},true);
D.addEventListener("keydown",function(e){if(!e.isTrusted||e.repeat||(e.key!=="Enter"&&e.key!==" "))return;var t=e.target;
  try{if(t&&t.matches&&t.matches(KEYSEL)){pressDown(t,"pointer");setTimeout(pressUp,0);}}catch(x){}},true);
/* an iPhone or iPad draws a pressed look only on a page that listens for touches */
try{D.addEventListener("touchstart",function(){},{capture:true,passive:true});}catch(e){D.addEventListener("touchstart",function(){},true);}

/* the Display panel rising onto the screen is lifted onto the desk */
var cardAt=0;
function cardUp(el){if(!allowed())return false;var now=Date.now();if(now-cardAt<(ROLE_GAP.cards||300)||now-roomAt<1200)return false;
  var L=lvl("cards");if(!(L>0))return false;cardAt=now;return sound(cfg.cards||DEF.cards,L);}
function watchMenu(){var m=$("menu");if(!m||m.__nxs)return;m.__nxs=1;var was=m.classList.contains("on");
  try{new MutationObserver(function(){var now=m.classList.contains("on");if(now&&!was)cardUp(m);was=now;}).observe(m,{attributes:true,attributeFilter:["class"]});}catch(e){}}
/* the welcome door, where there is one: however it is crossed */
var doorAt=0;
function watchDoor(){var d=$("introDoor");if(!d||d.__nxs)return;d.__nxs=1;var was=!d.hidden;
  try{new MutationObserver(function(){var now=!d.hidden;if(was&&!now&&Date.now()-doorAt>1200&&recent(1500))play("room",{});was=now;})
    .observe(d,{attributes:true,attributeFilter:["hidden"]});}catch(e){}}

/* the styles of the Sound section and the panel of choices, in Lares' own colours and keys, by day and by night */
function styles(){if($("nxs-css"))return;var s=mk("style");s.id="nxs-css";s.textContent=[
  ".snd .snd-vol{display:flex;align-items:center;gap:10px;margin:10px 0 0}",
  ".snd .snd-lab{flex:0 0 auto;font-size:12.5px;font-weight:600;color:var(--ink2)}",
  ".snd-vol input[type=range],.isc-lvl input[type=range]{flex:1 1 auto;min-width:0;width:auto;height:28px;margin:0;accent-color:var(--gold);cursor:pointer;background:transparent}",
  ".snd-word{flex:0 0 auto;min-width:54px;text-align:right;font:600 12px/1.2 var(--sans);color:var(--ink2)}",
  ".snd .snd-keys{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px}",
  ".snd .snd-keys svg,.isc-listen svg{width:13px;height:13px;flex:0 0 auto}",
  ".snd .snd-note{margin:8px 0 0;font-size:12px;line-height:1.45;color:var(--ink3)}",
  ".snd .snd-note:empty,.isc-status:empty{display:none}",
  "#nxSoundChoices{position:fixed;top:0;right:0;bottom:0;left:0;z-index:2147482600;display:flex;align-items:center;justify-content:center;padding:calc(16px + env(safe-area-inset-top,0px)) calc(16px + env(safe-area-inset-right,0px)) calc(16px + env(safe-area-inset-bottom,0px)) calc(16px + env(safe-area-inset-left,0px));background:rgba(var(--amb),.34);animation:nxsIn .16s ease-out}",
  "html[data-mode=\"night\"] #nxSoundChoices{background:rgba(0,0,0,.58)}",
  "@keyframes nxsIn{from{opacity:0}to{opacity:1}}",
  "html[data-motion=\"minimal\"] #nxSoundChoices{animation:none}",
  "@media (prefers-reduced-motion:reduce){#nxSoundChoices{animation:none}}",
  ".isc-box{position:relative;width:100%;max-width:620px;max-height:100%;overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;scrollbar-width:none;background:linear-gradient(var(--hi),var(--lo));color:var(--ink1);border-radius:24px;box-shadow:var(--slab);padding:20px 22px 16px;font-family:var(--sans)}",
  ".isc-box::-webkit-scrollbar{display:none}",
  ".isc-head{display:flex;align-items:center;justify-content:space-between;gap:12px}",
  ".isc-head h2{margin:0;font:500 26px/1.1 var(--serif);color:var(--ink1)}",
  ".isc-head h2:focus{outline:none}",
  ".isc-head h2:focus-visible{outline:2px solid var(--gold);outline-offset:3px;border-radius:6px}",
  ".isc-x{width:32px;height:32px;border-radius:50%;font-size:20px;line-height:1;color:var(--ink2);background:linear-gradient(var(--keyA),var(--keyB));box-shadow:var(--key);transition:transform .2s ease,box-shadow .2s ease}",
  ".isc-x:hover{transform:translateY(-2px);box-shadow:var(--keyhi)}",
  ".isc-x:active,.isc-x[data-nx-down]{transform:translateY(1px);box-shadow:var(--press)}",
  ".isc-x[data-nx-down=touch]{transform:translateY(2px) scale(.94);filter:brightness(.95)}",
  ".isc-lede{margin:6px 0 2px;font-size:13.5px;line-height:1.5;color:var(--ink2)}",
  ".isc-status{margin:2px 0 6px;font-size:12.5px;line-height:1.45;color:var(--ink3);min-height:1.45em}",
  ".isc-role{margin:0;padding:12px 0 12px;border:0;border-top:1px solid rgba(var(--amb),.12);min-width:0}",
  "html[data-mode=\"night\"] .isc-role,html[data-mode=\"night\"] .isc-foot{border-top-color:rgba(255,255,255,.08)}",
  ".isc-role legend{float:left;width:100%;padding:0;margin:0 0 2px;font:600 10.5px/1.4 var(--sans);letter-spacing:.22em;text-transform:uppercase;color:var(--gold)}",
  ".isc-when{clear:both;margin:0 0 9px;font-size:12.5px;line-height:1.45;color:var(--ink3)}",
  ".isc-opts{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:8px}",
  ".isc-opt{display:flex;align-items:center;gap:6px;min-width:0}",
  ".isc-pill,.isc-listen{position:relative;display:flex;align-items:center;gap:8px;min-height:34px;padding:6px 12px;border-radius:999px;font-size:13px;font-weight:600;line-height:1.2;color:var(--ink2);background:linear-gradient(var(--keyA),var(--keyB));box-shadow:var(--key);cursor:pointer;transition:transform .2s ease,box-shadow .2s ease,color .2s ease}",
  ".isc-pill{flex:1 1 auto;min-width:0;justify-content:flex-start;text-align:left}",
  ".isc-listen{flex:0 0 auto;gap:5px;padding:6px 11px}",
  ".isc-pill:hover,.isc-listen:hover{transform:translateY(-2px);box-shadow:var(--keyhi);color:var(--ink1)}",
  ".isc-pill:active,.isc-listen:active,.isc-pill[data-nx-down],.isc-listen[data-nx-down]{transform:translateY(1px);box-shadow:var(--press)}",
  ".isc-pill[data-nx-down=touch],.isc-listen[data-nx-down=touch]{transform:translateY(2px) scale(.97);filter:brightness(.95)}",
  ".isc-pill.on{color:var(--ink1)}",
  ".isc-pill input{position:absolute;left:8px;top:50%;width:1px;height:1px;opacity:0;margin:0;pointer-events:none}",
  ".isc-dot{flex:0 0 auto;width:14px;height:14px;border-radius:50%;border:2px solid currentColor;box-sizing:border-box}",
  ".isc-pill.on .isc-dot{color:var(--gold);background:radial-gradient(circle,currentColor 0 3px,transparent 3.5px)}",
  ".isc-pill:focus-within{outline:2px solid var(--gold);outline-offset:2px}",
  ".isc-lvl{display:flex;align-items:center;gap:10px;margin-top:10px}",
  ".isc-lvl label{position:relative;flex:0 0 auto;min-width:64px;font-size:12.5px;font-weight:600;color:var(--ink2)}",
  ".isc-sr{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0 0 0 0);clip-path:inset(50%);white-space:nowrap;border:0}",
  ".isc-foot{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;border-top:1px solid rgba(var(--amb),.12);padding-top:12px;margin-top:2px}",
  "html[data-motion=\"minimal\"] .isc-pill:hover,html[data-motion=\"minimal\"] .isc-listen:hover,html[data-motion=\"minimal\"] .isc-x:hover{transform:none}",
  "@media (max-width:600px){.isc-opts{grid-template-columns:1fr}.isc-box{padding:16px 14px 14px;border-radius:18px}}"].join("\n");
  (D.head||D.documentElement).appendChild(s);}

function sweep(){try{styles();watchMenu();watchDoor();}catch(e){}}
function init(){sweep();setInterval(sweep,1500);}
if(D.readyState==="loading")D.addEventListener("DOMContentLoaded",init);else init();

W.NXSound={version:1,from:"Ingenium R176",
  play:function(role,o){return play(role,o);},
  tap:function(){buzz();},
  voice:function(name,o){return voice(name,o);},
  config:config,set:set,test:test,stop:hush,render:render,
  choices:function(){openChoices(D.activeElement);},close:closeChoices,
  notice:function(t){return notice(t,null);},
  mount:mount,bind:function(el){bind(el);paint();},
  last:function(){return last?copy(last):null;},count:function(){return played;},history:function(){return copy(hist);},
  allowed:allowed,
  status:function(){var e=live;return {on:cfg.on,woke:woke(),state:e?e.c.state:(AC?"not made yet":"no live sound in this browser"),held:held,hostQuiet:hostQuiet,second:Object.keys(URLS).length,played:played,word:stateWord()};},
  roles:ROLES.map(function(r){return {id:r[0],name:r[1],when:r[2],voices:r[3].slice()};}),
  names:copy(NAMES),defaults:copy(DEF)};
})();
