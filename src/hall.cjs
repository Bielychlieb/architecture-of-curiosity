module.exports=(groups,esc,tag)=>{
 const items=Object.entries(groups).flatMap(([category,rows])=>rows.map(row=>[...row,category]))
 const filters=()=>`<div class="hfilters" role="group" aria-label="Award category">${['All awards',...Object.keys(groups)].map((name,i)=>`<button data-filter="${i?esc(name):''}" aria-pressed="${!i}">${i===2?'Computing':esc(name)} <sup>${i?groups[name].length:items.length}</sup></button>`).join('')}</div>`
 const render=stage=>items.map(([year,title,detail,result,file,category],i)=>{
 const label=esc([title,detail,result,year].join(' · '))
 const image=`<img draggable="false" loading="lazy" src="media/preview-${file}.webp" alt="${label}">`
 return stage?`<button class="relic ${/^(ycep|espzen|nsg)/.test(file)?'medal':''}" aria-label="${label}">${image}</button>`:
 `<a class="record" id="award-${file.split('.')[0]}" href="media/${file}" data-discipline="${esc(category)}"><div>${image}</div><small>${esc(category)} · ${year}</small><h4>${esc(title)}</h4><span>${esc(detail)}</span><b>${esc(result)}</b><u>Inspect ↗</u></a>`
 }).join('')
 return `<section class="dark chapter" id="academics"><div class="frame">
 ${tag('03 / Achievements')}<h2>Floating Hall <em>of Honours.</em></h2>
 <div class="immersive" hidden>${filters()}
 <div class="vault" role="group" aria-label="Awards. Swipe or use left and right arrows." tabindex="0"><div class="dust"></div><div class="hOrbit">${render(true)}</div></div>
 <section class="starChart" hidden aria-label="Achievement Galaxy">
<div class="gTools"><button data-spin="-1" aria-label="Rotate left">↶</button><button data-freeze>Pause</button><button data-spin="1" aria-label="Rotate right">↷</button></div>
<div class="cosmos"><canvas aria-hidden="true"></canvas><button class="centre"><b>${items.length}</b> Awards</button></div>
<p class="gInfo" aria-live="polite"></p></section><div class="hdesk"><button class="hBack" aria-label="Previous award">←</button><div aria-live="polite" class="caption"></div><button class="forward" aria-label="Next award">→</button></div>
 <div class="hactions"><button class="inspect">Inspect ↗</button><button class="overview" aria-expanded="false">Achievement Galaxy</button><a href="#certificates">Inspect all ${items.length} certificates and medals ↓</a></div></div>
 <div id="certificates"><h3>Achievement <em>Archive</em></h3><a class="js-only" href="#academics">↑ Immersive exhibition</a>${filters()}<div class="records">${render(false)}</div></div>
 <dialog id="lens" aria-label="Award inspection"><div class="lensbar"><button data-act="minus" aria-label="Zoom out">−</button><button data-act="reset">Reset</button><button data-act="plus" aria-label="Zoom in">+</button><button data-act="full">Full screen</button><button data-act="close">Close ×</button></div>
 <div class="pan"><img draggable="false"></div><div class="hdesk"><button class="hBack" aria-label="Previous document">←</button><div aria-live="polite" class="caption"></div><button class="forward" aria-label="Next document">→</button></div><a class="story"></a></dialog>
 </div></section>`
}


