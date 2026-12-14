const fs=require('node:fs'),path=require('node:path');
const base=__dirname,src=path.join(base,'src'),out=path.join(base,'dist');
const profile=require('./src/content/profile.json'),work=require('./src/content/portfolio.json');
const {model,project}=require('./src/scenes/core'),models=require('./src/scenes/models');
const write=(name,data)=>fs.writeFileSync(path.join(out,name),data);
fs.mkdirSync(out,{recursive:true});
fs.mkdirSync(path.join(out,'media'),{recursive:true});
const groups=require('./src/content/certificates.json');
const assets=new Set(Object.values(groups).flat().map(row=>row[4]).filter(Boolean));
for(const f of [...assets])assets.add('preview-'+f+'.webp');
for(const p of [...profile.studies,...work.projects]){
  if(p.image&&!['taylor.svg','riemann.svg','ising.svg'].includes(p.image))assets.add(p.image);
  for(const [,file,,poster] of p.media||[]){assets.add(file);if(poster)assets.add(poster)}
}
if(profile.portrait){assets.add(profile.portrait.photo);assets.add('portrait-points.js')}
if(profile.cv)assets.add(profile.cv.replace(/^media\//,''));
for(const file of assets){
  if(path.basename(file)!==file||file.startsWith('.'))throw new Error('Expected a public media filename');
  fs.copyFileSync(path.join(src,'media',file),path.join(out,'media',file));
}
for(const name of ['desk.js','gallery.css','galaxy.js','universe.css','universe.js','hall.css','hall.js','style.css','app.js','exhibition.js','scenes/core.js','scenes/models.js'])fs.copyFileSync(path.join(src,name),path.join(out,path.basename(name)));
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const deck=[...profile.studies,...work.projects];
const chapters=[['home','Home'],['profile','Personal profile'],['academics','Academic achievements'],['certificates','Certificates'],['projects','Technical projects'],['pursuits','Nonacademic pursuits'],['aspirations','Aspirations']];
const logo='<svg aria-hidden="true" viewBox="0 0 34 34" width="33" height="33" fill="none" stroke="currentColor" stroke-width="1.6"><path d="m17 2 14 8-14 8L3 10z M3 16l14 8 14-8 M3 22l14 8 14-8"/></svg>';
const arrow='<span aria-hidden="true">↗</span>';
const brand=`<a class="brand" href="index.html#home">${logo}<span>Maximilian<span class="brand-surname"> Moyzes</span></span></a>`;
const header=`<a class="skip" href="#main">Skip to content</a><header><div class="head frame">${brand}<nav aria-label="Portfolio"><a href="index.html#profile">Profile</a><a href="index.html#academics">Academics</a><a href="index.html#certificates">Certificates</a><a href="index.html#projects">Projects</a><a href="index.html#pursuits">Pursuits</a><a href="index.html#aspirations">Aspirations</a></nav><div class="head-tools"><a class="review-link" href="review.html">Quick Review ${arrow}</a><details class="menu"><summary aria-label="Chapter menu">☰</summary><div>${chapters.map(([k,v])=>`<a href="index.html#${k}">${v}</a>`).join('')}</div></details></div></div></header>`;
const foot=`<footer><div class="frame foot">${brand}<small>Site design, code and interactive illustrations developed with Codex.</small><a href="review.html">Quick Review ↗</a></div></footer>`;
const html=(title,body,extra='')=>`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#111a1e"><title>${esc(title)} · Maximilian Moyzes</title><link rel="icon" href="icon.svg"><link rel="stylesheet" href="style.css">${extra}<script defer src="app.js"></script><script defer src="exhibition.js"></script></head><body>${header}${body}${foot}</body></html>`;
write('icon.svg',logo.replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" ').replace('currentColor','#64b8a4'));
const scene=project(model(138,12)).map(f=>`<polygon points="${f.points.map(v=>v.slice(0,2).map(x=>x.toFixed(1)).join(',')).join(' ')}" fill="${f.fill}" stroke="${f.stroke}" stroke-width=".75"/>`).join('');
write('media/core.svg',`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 540 448">${scene}</svg>`);
write('media/taylor.svg',models.taylor());write('media/riemann.svg',models.riemann());const spins=models.lattice();for(let i=0;i<5;i++)spins.sweep(2);write('media/ising.svg',spins.svg());
const tag=(s)=>`<div class="eyebrow"><i></i>${esc(s)}</div>`;
const card=(p,i)=>`<a class="card" href="${p.id}.html" style="--tint:${['#a9ddcc','#d9c6e7','#e5c39a'][i%3]}"><div class="thumb" style="view-transition-name:exhibit-${p.id}"><img loading="lazy" width="460" height="230" src="media/${p.image}" alt="${esc(p.alt)}"><span class="fig">FIG. ${String(i+1).padStart(2,'0')}</span></div><div class="card-line"><small>${esc(p.category)}</small><span>↗</span></div><h3>${esc(p.title)}</h3><p>${esc(p.summary)}</p></a>`;
const scans=Object.values(groups).flat();


const portrait=profile.portrait||null;
const hero=`<section class="hero" id="home"><div class="frame hero-grid"><div class="hero-copy"><div class="eyebrow"><i></i>Student portfolio / <span data-flap aria-hidden="true">Mathematics</span><span class="sr-only">Mathematics, computing and physics</span></div><h1>The architecture<br>of <em>curiosity.</em></h1><p>I’m <strong>Maximilian</strong>, a student at St Andrew’s Junior College. ${esc(profile.intro)}</p><div class="actions"><a class="btn mint" href="#projects">Explore portfolio <span>↓</span></a><a class="btn outline" href="review.html">Quick Review ${arrow}</a></div><a class="hero-proof" href="#academics">SMO Open Bronze <i>·</i> AIMO Distinction ↗</a></div><figure class="specimen" aria-label="Interactive mathematical sculpture"><div class="plate-head"><span>FIG. 01</span><span>${portrait?'PARTICLE PORTRAIT':'SPATIAL STUDY'}</span></div><div class="space" data-portrait="${!!portrait}"><div class="orbit"></div><div class="orbit two"></div><img src="media/${portrait?esc(portrait.photo):'core.svg'}" alt="${portrait?esc(portrait.alt):'Three interwoven lobes of a mint wireframe trefoil knot'}"><canvas aria-hidden="true"></canvas><span class="axis x">X</span><span class="axis y">Y</span></div><figcaption><span><b></b> ${portrait?esc(profile.name):'Parametric trefoil'}</span><button class="motion js-only" type="button" data-motion>Pause motion</button></figcaption></figure></div><div class="frame hero-strip"><span><b>01</b> / 06 &nbsp; HOME</span><div class="segments">${chapters.map(([id,v])=>`<a href="#${id}" aria-label="${v}"></a>`).join('')}</div><a href="#projects">Scroll to explore ↓</a></div></section>`;
const projects=`<section class="paper chapter" id="projects"><div class="frame">${tag('04 / Technical projects')}<div class="section-top"><h2>Selected studies<span>.</span></h2><div class="filters js-only" role="group" aria-label="Project collection"><button data-group="studies" aria-pressed="true">Independent</button><button data-group="workshops" aria-pressed="false">Workshops</button></div></div><div class="cards" data-cards="studies">${profile.studies.map(card).join('')}</div><div data-cards="workshops"><h3 class="fallback-head">Guided SUTD workshops</h3><div class="cards">${work.projects.map(card).join('')}</div><p class="source-note">${esc(work.programme.title)} · ${esc(work.programme.dates)} · Team showcase</p></div></div></section>`;
const timeline=`<details class="milestone-list"><summary>Personal development timeline</summary><ol>${[['2022','Football','My school team achieved third place in the NSG South Zone.'],['2024','Mathematics','My first of three successive SMO entries earned a Senior Section Honourable Mention.'],['2025','Piano','I earned a Merit in ABRSM Grade 5 Piano Performance.'],['2026','Computing','I explained the route planner and JetArm in our SUTD workshop showcase.']].map(([y,t,b])=>`<li><time>${y}</time><div><strong>${t}</strong><p>${b}</p></div></li>`).join('')}</ol></details>`;
const profileSection=`<section class="dark chapter" id="profile"><div class="frame columns"><div>${tag('02 / Personal profile')}<h2>How I think<span>.</span></h2><p class="lead">${esc(profile.profile)}</p><p>In the SUTD team showcase, my presentation connected the campus delivery simulation to the JetArm pickup. Both raised a question I could check against the evidence: which decision should I inspect first?</p><a class="text-link" href="${profile.showcase}">View the team showcase ↗</a>${timeline}</div>${require("./src/universe.cjs")(work,esc)}</div></section>`;


const gallery=scans.map(([year,title,detail,result,file])=>['image',file,[title,result,year,detail].join(' · ')]);











const academics=require('./src/hall.cjs')(groups,esc,tag);

const pursuits=require('./src/desk.cjs')(groups,profile,esc,tag);
const tunnel=`<div class="tunnel" aria-hidden="true"><div class="tunnel-track">${Array.from({length:8},(_,i)=>`<i style="--depth:${i}"></i>`).join('')}<b></b></div></div>`;
const finale=`<section id="aspirations" class="dark chapter horizon">${tunnel}<div class="frame">${tag('06 / Aspirations')}<h2>What can a simple<br><em>model tell us?</em></h2><p class="lead">${esc(profile.aspiration)}</p><div class="road"><a href="ising.html"><small>COMPLETED</small> Ising simulation ↗</a><span aria-hidden="true">→</span><div class="branch"><a href="#future"><small>LEARNING GOAL</small> Algorithms and C++</a><a href="#directions"><small>EXPLORATION</small> Research and work shadowing</a></div></div><div class="road-notes"><details id="future"><summary>Future learning</summary><p>Keep working on Olympiad problems, deepen Python skills and learn algorithms and C++.</p></details><details id="directions"><summary>Possible directions</summary><p>Explore how researchers and practitioners evaluate models in engineering, artificial intelligence and quantitative finance.</p></details></div><a class="btn mint" href="review.html">Open Quick Review ↗</a> <a class="closing-link" href="${profile.repo}">GitHub ↗</a> <a class="closing-link" href="#projects">Featured projects ↑</a></div></section>`;
write('index.html',html('The architecture of curiosity',`<main id="main">${hero}${projects}${profileSection}${academics}${pursuits}${finale}</main>`,('<link rel="stylesheet" href="universe.css"><script defer src="universe.js"></script><link rel="stylesheet" href="hall.css"><link rel="stylesheet" href="gallery.css?v=2"><script defer src="desk.js?v=2"></script><script defer src="galaxy.js?v=2"></script><script defer src="hall.js?v=2"></script><script defer src="core.js"></script>'+(portrait?'<script defer src="media/portrait-points.js"></script>':''))));
const evidence=(m)=>m.map(([kind,file,cap,poster],i)=>`<figure class="evidence">${kind==='document'?`<a href="media/${file}" class="document-link" data-media="${i}">Read document ↗</a>`:kind==='video'?`<video controls playsinline preload="none" poster="media/${poster}" aria-label="${esc(cap)}"><source src="media/${file}" type="video/mp4"></video>`:kind==='animation'?`<a href="media/${file}" data-media="${i}"><img loading="lazy" src="media/delivery-still.png" alt="Play campus replay"></a>`:`<a href="media/${file}" data-media="${i}"><img loading="lazy" src="media/${file}" alt="${esc(cap)}"></a>`}<figcaption>${esc(cap)} <button class="js-only" data-media="${i}">Inspect ↗</button></figcaption></figure>`).join('');
for(const p of deck){
 const own=!!p.url,credits=own?p.credit:p.credit+' '+(p.role||({jetarm:'My section of the showcase explained perception and the pickup.',delivery:'My section explained the route planner and the safety check.',thymio:'Veera presented the lettering sequence. This exhibit documents the team’s work.'}[p.id])||'');
 const modelKnown=['taylor','riemann','ising'].includes(p.id);
 const exhibit=own&&!modelKnown?`<img class="project-photo" src="media/${esc(p.image)}" alt="${esc(p.alt)}">`:own?`<div class="model" data-model="${p.id}"><div class="diagram" style="view-transition-name:exhibit-${p.id}"><img src="media/${p.image}" alt="${esc(p.alt)}"></div><div class="controls js-only"><label>${{taylor:'Taylor terms',riemann:'Rectangles',ising:'Temperature'}[p.id]} <input type="range" min="1" max="${{taylor:7,riemann:40,ising:5}[p.id]}" step="${p.id==='ising'?.1:1}" value="${{taylor:2,riemann:8,ising:2}[p.id]}"></label>${p.id==='riemann'?'<label>Sample <select><option>midpoint</option><option>left</option><option>right</option></select></label>':''}${p.id==='ising'?'<button data-sweep>Advance one sweep</button><button data-reset>Reset</button>':''}<output aria-live="polite"></output></div></div>`:`<div class="lab" style="view-transition-name:exhibit-${p.id}"><div class="stack" aria-hidden="true">${p.layers.map(([t],i)=>`<div style="--i:${i}"><span>${i+1}</span></div>`).join('')}</div><div><h3>System layers</h3><ol>${p.layers.map(([t,b])=>`<li><strong>${t}</strong> · ${b}</li>`).join('')}</ol><label class="js-only">Explode view <input type="range" min="0" max="100" value="45" data-explode></label><button class="js-only" data-surface aria-pressed="false">Solid surfaces</button></div></div>`;
 const url=p.url||profile.showcase,media=p.media||[];
 write(p.id+'.html',html(p.title,`<main id="main" class="case paper"><div class="frame"><a class="back" href="index.html#projects" data-return="${own?'studies':'workshops'}">← Technical projects</a>${tag(own?'Independent project / Python':'Guided workshop / SUTD')}<h1>${esc(p.title)}<span>.</span></h1><p class="lead">${esc(p.problem)}</p><div class="case-grid"><div>${exhibit}<small>${modelKnown?'Interactive browser illustration based on the project.':own?esc(p.alt):'Conceptual architecture of the workshop system.'}</small></div><aside><h2>${own?'My contribution':'Team and individual roles'}</h2><p>${esc(credits)}</p><a class="text-link" href="${url}">${own?'Inspect the repository':'Inspect the team showcase'} ↗</a></aside></div><div class="narrative">${[['Technical approach',p.approach],['Outcome',p.outcome],['Limitations',p.limitation],['Reflection',p.reflection]].map(([h,b])=>`<article><h2>${h}</h2><p>${esc(b)}</p></article>`).join('')}</div><details class="interview"><summary>Technical interviewer notes</summary><p>${esc(p.deep)}</p></details>${media.length?`<h2>Workshop evidence</h2><div class="media-grid">${evidence(media)}</div><dialog aria-label="Evidence inspection"><div class="viewer-head"><span data-count></span><div><button data-full>Full screen</button> <button data-close>Close ×</button></div></div><div data-display></div><div class="viewer-controls"><button data-prev>← Previous</button><button data-next>Next →</button></div></dialog><script type="application/json" id="media-data">${JSON.stringify(media)}</script>`:''}<a class="btn darkbtn" href="index.html#projects" data-return="${own?'studies':'workshops'}">← All projects</a></div></main>`,own?'<script defer src="models.js"></script>':''));
}

const reviewAwards = Object.entries(groups).map(([subject, entries]) => {
  const rows = entries.map(([year,title,detail,result,image]) => `
    <li><time>${year}</time>
      <div><a href="media/${esc(image)}"><strong>${esc(title)}</strong></a>
        <small>${esc(detail)}</small></div>
      <b>${esc(result)}</b>
    </li>`).join('');
  return `<section><h3>${esc(subject)}</h3><ul class="archive">${rows}</ul></section>`;
}).join('');
const pdfName='Maximilian-Quick-Review.pdf';
if(fs.existsSync(path.join(src,pdfName))) fs.copyFileSync(path.join(src,pdfName),path.join(out,pdfName));
write('review.html',html('Admissions Quick Review',`<main id="main" class="paper review"><div class="frame narrow"><div class="review-top">${tag('Admissions / Quick Review')}<div class="print-tools"><a href="${pdfName}" download>Download PDF ↓</a><button data-print class="btn js-only">Print review</button></div></div><h1>${profile.fullName}</h1><p class="school">${profile.school}</p><p class="lead">${profile.intro}</p><div class="review-body"><div class="review-awards"><h2>Awards &amp; distinctions</h2><a href="index.html#certificates">View certificate gallery ↗</a>${reviewAwards}</div><div class="review-story"><section><h2>Independent projects</h2>${profile.studies.map(p=>`<article><h3><a href="${p.id}.html">${p.title} ↗</a></h3><p>${p.credit} <a href="${p.url}">Source code ↗</a></p></article>`).join('')}</section><section><h2>Guided workshop experience</h2><p>${work.programme.title}, SUTD · ${work.programme.dates}. Maximilian’s section of the team showcase explained the delivery planner and JetArm perception. Veera presented the Thymio lettering work. <a href="${profile.showcase}">Team evidence ↗</a></p></section><section><h2>Beyond academics</h2><p>I’ve played football since I was seven. Coaching younger players taught me to adapt my explanations to the person in front of me. I also play chess and practise piano, working through difficult passages one at a time.</p></section><section><h2>Aspirations</h2><p>${profile.aspiration}</p></section><section><h2>Professional profile</h2><a href="${profile.repo}">GitHub · Bielychlieb ↗</a>${profile.cv?`<a href="${esc(profile.cv)}">Download résumé</a>`:''}${profile.contact?`<p>${esc(profile.contact)}</p>`:''}</section></div></div><p><a class="btn darkbtn" href="index.html">← Immersive portfolio</a></p></div></main>`));
console.log('Built home, six case studies and printable Quick Review.');



