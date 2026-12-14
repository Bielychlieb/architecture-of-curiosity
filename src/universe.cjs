module.exports=(work,esc)=>{
 const robot=work.projects.find(p=>p.id==='jetarm')
 const interests=[
 ['Mathematics','taylor','Taylor series','A polynomial approximates a curve near a point. My Taylor series study lets you change the degree and see where the approximation breaks down. I also earned Gold in the 2026 UKMT Senior Mathematical Challenge.','A torus with a varying tube radius.','academics','Awards & honours'],
 ['Physics','ising','the Ising model','How does a pattern emerge from local interactions? In my Ising model study, each spin interacts with four neighbours. Change the temperature to see what happens across the lattice.','The curved grid illustrates gravity qualitatively.','projects','Technical projects'],
 ['Robotics','jetarm','JetArm','At SUTD, our team labelled images and trained a detector to guide a JetArm pickup. In the recording, you can compare the target the camera sees with where the gripper closes.','The animated arm is a conceptual model. The photograph shows the workshop hardware.','projects','Technical projects']]
 return `<section class="universe" aria-label="Interest constellation">
 <div class="uBar"><span>Interest constellation</span><button hidden class="uPause">Pause</button></div>
 <div class="uSpace" hidden><canvas aria-hidden="true"></canvas><strong>Maximilian</strong>
 ${interests.map(([name],i)=>`<button class="uLabel" aria-controls="subject${i}" aria-expanded="false">${name}</button>`).join('')}</div>
 <div class="uReadout"><div class="uOverview" hidden><span>01 — 02</span><p></p></div>
 ${interests.map(([name,id,title,copy,note,anchor,link],i)=>`<article id="subject${i}"><h3>${name}</h3>
 ${i===2?`<a href="jetarm.html"><img loading="lazy" src="media/${robot.image}" alt="${esc(robot.alt)}"></a>`:''}
 <p>${copy}</p><small>${note}</small><div><a href="${id}.html">Explore ${title} ↗</a><a href="#${anchor}">${link} ↓</a></div></article>`).join('')}
 <button hidden class="uReturn" aria-label="Return to constellation">×</button></div></section>`
}
