module.exports=(groups,profile,esc,tag)=>{
 const names=profile.pursuits.map(([n])=>n)
 const list=groups.Football.slice().sort((a,b)=>a[0]-b[0]||a[4].localeCompare(b[4])*-1)
 const key=row=>row[4].split('.')[0]
 const evidence=row=>{
 const [year,title,detail,result,file]=row,id=key(row)
 return `<a class="proof" data-proof="${id}" href="media/${file}"><img loading="lazy" src="media/preview-${file}.webp" alt="${esc([title,detail,year,result].join(' · '))}"><span>Inspect ↗</span></a>`
 }
 const galaxy=row=>`<a data-galaxy="${key(row)}" href="#award-${key(row)}">View in Galaxy ↑</a>`
 const mark=row=>`<li id="season-${key(row)}">${evidence(row)}<div><time>${row[0]}</time> · ${row[4]==='espzen.jpg'?'Outside school':'School team'}<h4>${esc(row[1])}</h4>${esc(row[2])}<br><b>${esc(row[3])}</b><br>${galaxy(row)}</div></li>`
 const music=groups.Music[0]
 const chooser=end=>`<nav class="tokens" aria-label="${end?'Revisit chapters':'Choose a chapter'}">${names.map((n,i)=>`<a href="#${n.toLowerCase()}"><canvas aria-hidden="true"></canvas><span>0${i+1} / ${n}</span></a>`).join('')}</nav>`
 const controls=(type,options,initial)=>`<div class="demo" data-lesson="${type}"><div class="choices" role="group" aria-label="${type}">${options.map((n,i)=>`<button aria-pressed="${!i}">${n}</button>`).join('')}</div><p aria-live="polite">${initial}</p></div>`
 const chapter=(i,title,body)=>`<article id="${names[i].toLowerCase()}" class="scene"><span class="folio">0${i+1} / ${names[i]}</span><h3>${title}</h3>${body}</article>`
 return `<section class="chapter" id="pursuits"><div class="frame">
 ${tag('05 / Nonacademic pursuits')}<h2>Beyond <em>the desk.</em></h2>
 <p class="subtitle">Four pursuits. Different challenges. Different ways of learning.</p>
 ${chooser(false)}
 <div class="documentary">
 <figure class="installation" hidden><div><span></span><button>Pause</button></div><canvas aria-hidden="true"></canvas><figcaption>Illustration</figcaption></figure>
 <div class="scripts">
 ${chapter(0,'From one season to the next',`
 <p>I’ve played football since I was seven. My school team competed in the National School Games. Outside school, I also played in the ESPZEN Junior Super League.</p>
 <p>On the pitch, a run away from the ball can give a teammate another option. The medals below record team results across several competitions. They tell only part of the story of playing together.</p>
 <ol class="seasons"><li><div><time>Age seven</time><h4>I started playing football.</h4></div></li>${list.map(mark).join('')}</ol>
 <p class="aside">The two 2024 results belong to separate competitions. Their order here does not indicate which came first.</p>
 <div class="film" aria-label="Football medals">${list.map(row=>'<div>'+evidence(row)+'<small>'+row[0]+' · '+esc(row[2])+'<br>'+esc(row[3])+'</small></div>').join('')}</div>`)}
 ${chapter(1,'One idea, three explanations',`
 <p>${esc(profile.pursuits[1][1])}</p>
 <p>Take a simple instruction like “find space”. Where is the space, and when should the player move? A diagram can show a gap. A sequence can separate the timing of the run from the timing of the pass.</p>
 <p class="aside">Illustrative coaching exercise. The markers and pass are an example, independent of any recorded session.</p>
 ${controls('Coaching',['Say it','Show it','Step by step'],'Move into the open area before your teammate passes.')}
 <ol class="steps" hidden><li>Look for the gap between defenders.</li><li>Run into the open area.</li><li>Receive the pass.</li></ol>`)}
 ${chapter(2,'Listen to a smaller passage',`
 <p>In ${music[0]}, I earned a ${music[3]} in ${music[1]} ${music[2]}. Practising a difficult passage in isolation lets me hear precisely what is becoming more assured.</p>
 <p>Consider the join between two notes. In a whole phrase, that moment passes quickly. In a short loop, the same transition comes back almost immediately.</p>
 <p class="aside">A silent, original exercise for this page. The notes do not represent my exam repertoire.</p>
 <div class="phrase">${['C','E','G','F','D','E','G','C'].map(n=>`<span>${n}</span>`).join('')}</div>
 ${controls('Piano',['Whole phrase','Loop notes 3–5','Loop notes 5–7'],'Follow the eight notes from start to finish.')}
 <div class="musicProof">${evidence(music)}<div><h4>${music[1]}<br>${music[2]}</h4>${music[3]} · ${music[0]}<br>${galaxy(music)}</div></div>`)}
 ${chapter(3,'After the first move',`
 <p>${esc(profile.pursuits[3][1])}</p>
 <p>Consider the position after 1. e4 e5. Developing a knight looks straightforward. But which pawn will it attack or defend, and what might Black do in reply?</p>
 <p class="aside">Illustrative opening position. Both lines are possible continuations, independent of my own games.</p>
 ${controls('Chess',['Start position','2. Nf3','2. Nc3'],'White to move. Both centre pawns have advanced two squares. Choose a knight move.')}
 <div class="branches"><span>1. e4 e5</span><span>2. Nf3 → Nc6</span><span>2. Nc3 → Nf6</span></div>`)}
 </div></div>
 <div class="coda"><span class="folio">Four ways of learning</span><h3>What changes <em>the next decision?</em></h3>
 <p>A teammate’s run opens a pass. A younger player’s response changes the explanation. A short loop brings one transition into focus. Across the chessboard, a reply can change the plan.</p>${chooser(true)}</div>
 </div></section>`
}
