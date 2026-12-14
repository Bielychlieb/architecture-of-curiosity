const {registry}=require('./scenes/geometry')
const options=arr=>arr.map(s=>`<option>${s}</option>`).join('')
module.exports=`<dialog id="geometryLab" aria-labelledby="labTitle">
<div class="labTop"><h2 id="labTitle">The Geometry <em>of Curiosity</em></h2><button data-leave aria-label="Close geometry lab">Close ×</button></div>
<div class="labGrid">
<div class="labLeft">
<div class="labPick"><label>Geometry<select data-shape>${options(registry.map(g=>g.name))}</select></label><label>Rendering<select data-render>${options(registry[0].modes)}</select></label></div>
<div class="labMount"></div>
<div class="camBar"><button data-minus aria-label="Zoom out">−</button><button data-plus aria-label="Zoom in">+</button><button data-turn aria-label="Rotate vertically">Tilt ↕</button><button data-home>Reset view</button></div>
<div class="labSteps" role="group" aria-label="Construction timeline">${['Equation','Samples','Curve','Sections','Surface'].map((v,i)=>`<button aria-pressed="${i===4}"><small>0${i+1}</small><span>${v}</span></button>`).join('')}</div>
<p class="labHint" aria-live="polite"></p>
</div>
<div class="labRight">
<div class="mathKind"></div><h3 aria-live="polite"></h3><p class="mathDesc"></p>
<div class="mathRule"><div class="formula"></div><div class="mathDomain"></div><div class="mathVals"></div></div>
<div class="labRanges"></div><div class="labReset"><button data-defaults>Reset parameters</button><button data-assemble>Explode view</button></div>
<p class="labNote">Drag or use arrow keys to rotate. Use + and − to zoom. Particle transitions illustrate a change of model, not a continuous deformation.</p>
</div></div></dialog>`
