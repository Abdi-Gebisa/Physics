const $ = (id) => document.getElementById(id);
let activeExperiment = "projectile";
let lastResult = null;
let selectedAnswer = null;
let currentQuestion = null;
let savedReflections = [];

const experimentInfo = {
  projectile: {
    title:"Projectile motion", category:"MECHANICS",
    situation:"A ball is launched at an angle. Explore how launch speed and angle affect its motion.",
    prompt:"If the launch speed stays the same, what do you think happens to the horizontal range as the angle approaches 45°?",
    controls:[["speed","Launch speed","m/s",20,5,40,1],["angle","Launch angle","°",45,5,85,1]]
  },
  newton:{
    title:"Newton's second law",category:"MECHANICS",
    situation:"A net force acts on a trolley. Change the mass and force to investigate its acceleration.",
    prompt:"If the same net force acts on a heavier object, what do you expect to happen to its acceleration?",
    controls:[["mass","Mass","kg",2,0.5,10,0.5],["force","Net force","N",10,1,50,1]]
  },
  refraction:{
    title:"Refraction of light",category:"OPTICS",
    situation:"A light ray passes from one medium into another. Change the refractive indices and the incident angle.",
    prompt:"When light enters a medium with a higher refractive index, which way do you think it bends?",
    controls:[["n1","First medium (n₁)","",1,1,2,0.1],["n2","Second medium (n₂)","",1.5,1,2.5,0.1],["angle","Incident angle","°",40,0,85,1]]
  },
  waves:{
    title:"Wave behaviour",category:"WAVES",
    situation:"A wave travels through a medium. Change its speed and frequency to see how wavelength responds.",
    prompt:"If wave speed stays constant but frequency increases, what do you predict will happen to wavelength?",
    controls:[["speed","Wave speed","m/s",20,5,60,1],["frequency","Frequency","Hz",5,1,20,1]]
  },
  circuit:{
    title:"Simple circuit",category:"ELECTRICITY & MAGNETISM",
    situation:"A resistor is connected to a voltage source. Change voltage and resistance to investigate current.",
    prompt:"If voltage stays fixed and resistance increases, what do you predict will happen to current?",
    controls:[["voltage","Voltage","V",12,1,24,1],["resistance","Resistance","Ω",4,1,20,1]]
  }
};

function readValues(){
  const values={};
  document.querySelectorAll("#controls input").forEach(el=>values[el.dataset.key]=Number(el.value));
  return values;
}
function renderControls(){
  const info=experimentInfo[activeExperiment];
  $("expTitle").textContent=info.title;$("expCategory").textContent=info.category;
  $("expSituation").textContent=info.situation;$("predictionPrompt").textContent=info.prompt;
  $("controls").innerHTML=info.controls.map(([key,label,unit,val,min,max,step])=>`
    <div class="control"><label for="v_${key}">${label} <output id="o_${key}">${val} ${unit}</output></label>
    <input id="v_${key}" data-key="${key}" type="range" min="${min}" max="${max}" step="${step}" value="${val}"></div>`).join("");
  document.querySelectorAll("#controls input").forEach(el=>el.addEventListener("input",()=>{
    $(`o_${el.dataset.key}`).textContent=`${el.value} ${info.controls.find(c=>c[0]===el.dataset.key)[2]}`;
    hideResults();
  }));
  $("prediction").value="";resetExperimentView();
}
function hideResults(){
  lastResult=null;$("showResults").disabled=true;$("resultPanel").classList.add("hidden");$("reflectionPanel").classList.add("hidden");
}
function resetExperimentView(){
  hideResults();$("simulation").innerHTML='<div class="empty-state"><span>↗</span><b>Your experiment is ready</b><small>Set the values, make a prediction, then run it.</small></div>';
  $("simLabel").textContent="Waiting for your experiment";
}
function svgProjectile(r){
  const w=620,h=220,p=28,base=185,scale=Math.min(480/Math.max(r.range,1),11);
  const pts=[];for(let i=0;i<=40;i++){const t=r.time*i/40;const x=r.vx*t;const y=r.vy*t-4.9*t*t;pts.push(`${p+x*scale},${base-y*scale}`);}
  return `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="Projectile trajectory"><path d="M${p} ${base} H${w-15}" stroke="#8195aa" stroke-width="1.5"/><path d="M${p} 15 V${base}" stroke="#8195aa"/><polyline points="${pts.join(" ")}" fill="none" stroke="#72e0bd" stroke-width="3" stroke-linecap="round"/><circle cx="${pts[pts.length-1].split(",")[0]}" cy="${pts[pts.length-1].split(",")[1]}" r="5" fill="#9cc8ff"/><text x="${p}" y="205" fill="#9aadc2" font-size="10">Launch</text><text x="${w-90}" y="205" fill="#9aadc2" font-size="10">Horizontal distance</text></svg>`;
}
function svgRefraction(tir,angle){
  const refracted=tir?0:angle;
  return `<svg viewBox="0 0 600 220" aria-label="Light ray at a boundary"><rect x="0" y="112" width="600" height="108" fill="#1b3650"/><path d="M0 112H600" stroke="#91a8c0" stroke-width="2"/><path d="M300 15V205" stroke="#607b98" stroke-dasharray="5 5"/><path d="M210 20L300 112" stroke="#72e0bd" stroke-width="3"/><path d="M300 112L${tir?390:300+Math.sin(refracted*Math.PI/180)*115} ${tir?20:112+Math.cos(refracted*Math.PI/180)*90}" stroke="#9cc8ff" stroke-width="3"/><text x="15" y="35" fill="#c5d4e4" font-size="12">First medium</text><text x="15" y="140" fill="#c5d4e4" font-size="12">Second medium</text><text x="312" y="25" fill="#9aadc2" font-size="10">Normal</text></svg>`;
}
function svgGeneric(kind,values){
  if(kind==="newton")return `<svg viewBox="0 0 600 210"><path d="M35 170H565" stroke="#8195aa" stroke-width="2"/><rect x="245" y="105" width="110" height="65" rx="8" fill="#28445f" stroke="#72e0bd" stroke-width="2"/><circle cx="270" cy="175" r="12" fill="#9cc8ff"/><circle cx="330" cy="175" r="12" fill="#9cc8ff"/><path d="M355 135H500l-15 -10m15 10l-15 10" stroke="#72e0bd" stroke-width="4" fill="none"/><text x="400" y="118" fill="#c5d4e4" font-size="12">Net force</text><text x="275" y="143" fill="white" font-size="13">Trolley</text></svg>`;
  if(kind==="waves")return `<svg viewBox="0 0 600 210"><path d="M20 105 ${Array.from({length:120},(_,i)=>`L${20+i*4.7} ${105-45*Math.sin(i*0.19)}`).join(" ")}" fill="none" stroke="#72e0bd" stroke-width="3"/><path d="M20 105H580" stroke="#627b96" stroke-dasharray="4 5"/><text x="24" y="25" fill="#c5d4e4" font-size="12">Wave travels through the medium</text></svg>`;
  return `<svg viewBox="0 0 600 210"><path d="M100 60H500V160H100Z" fill="#203b56" stroke="#91a8c0"/><path d="M130 110H220M220 110H300M300 110H390M390 110H470" stroke="#72e0bd" stroke-width="3"/><circle cx="300" cy="110" r="22" fill="#142438" stroke="#9cc8ff" stroke-width="3"/><text x="288" y="115" fill="white" font-size="12">R</text><text x="245" y="35" fill="#c5d4e4" font-size="12">Battery and resistor</text></svg>`;
}
function runPython(kind,values){
  if(!window.pyscript || !window.pyscript.interpreter){throw new Error("Python is still loading. Please wait a moment and try again.");}
  const py=window.pyscript.interpreter;
  py.globals.set("js_kind",kind);py.globals.set("js_values",values);
  return py.runPython("run_experiment(js_kind, js_values)");
}
function renderSimulation(kind,values,result){
  if(kind==="projectile")$("simulation").innerHTML=svgProjectile(result);
  else if(kind==="refraction")$("simulation").innerHTML=svgRefraction(result.tir,result.angle||0);
  else $("simulation").innerHTML=svgGeneric(kind,values);
  $("simLabel").textContent="Experiment completed — results are still hidden";
}
function runExperiment(){
  try{
    const values=readValues();
    if(!$("prediction").value.trim()){alert("Write a short prediction before running the experiment.");$("prediction").focus();return;}
    const result=runPython(activeExperiment,values);
    lastResult={kind:activeExperiment,values,result};
    renderSimulation(activeExperiment,values,result);
    $("showResults").disabled=false;
    $("simLabel").textContent="Simulation complete. Choose See results when ready.";
  }catch(e){alert(e.message||"The Python engine is not ready yet.");}
}
function showResults(){
  if(!lastResult)return;
  const {kind,result}=lastResult;
  let items=[];
  if(kind==="projectile")items=[["Time of flight",`${result.time.toFixed(2)} s`],["Horizontal range",`${result.range.toFixed(2)} m`],["Maximum height",`${result.height.toFixed(2)} m`]];
  if(kind==="newton")items=[["Acceleration",`${result.acceleration.toFixed(2)} m/s²`],["Net force",`${result.force.toFixed(2)} N`],["Mass",`${result.mass.toFixed(2)} kg`]];
  if(kind==="refraction")items=result.tir?[["Outcome","Total internal reflection"],["Snell's law ratio",result.ratio.toFixed(3)]]:[["Refracted angle",`${result.angle.toFixed(2)}°`],["Snell's law ratio",result.ratio.toFixed(3)]];
  if(kind==="waves")items=[["Wavelength",`${result.wavelength.toFixed(2)} m`],["Wave speed",`${result.speed.toFixed(2)} m/s`],["Frequency",`${result.frequency.toFixed(2)} Hz`]];
  if(kind==="circuit")items=[["Current",`${result.current.toFixed(2)} A`],["Voltage",`${result.voltage.toFixed(2)} V`],["Resistance",`${result.resistance.toFixed(2)} Ω`]];
  $("resultPanel").innerHTML=`<h4>Experimental results</h4><div class="result-values">${items.map(([a,b])=>`<div class="result-value"><small>${a}</small><b>${b}</b></div>`).join("")}</div><p>${result.explanation}</p><p><b>Your prediction:</b> ${escapeHtml($("prediction").value)}</p>`;
  $("resultPanel").classList.remove("hidden");
  $("reflectionQuestion").textContent=result.reflection;
  $("reflectionPanel").classList.remove("hidden");
  $("resultPanel").scrollIntoView({behavior:"smooth",block:"nearest"});
}
function escapeHtml(s){return s.replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function saveReflection(){
  const answer=$("reflectionAnswer").value.trim();
  if(!answer){$("saveMessage").textContent="Write your explanation first.";return;}
  savedReflections.push({title:experimentInfo[activeExperiment].title,answer});
  $("savedEntries").innerHTML=savedReflections.map(x=>`<p><b>${escapeHtml(x.title)}</b><br>${escapeHtml(x.answer)}</p>`).join("");
  $("saveMessage").textContent="Saved in this page for this session. Add it to your report before leaving.";
}
function tutor(topic){
  const notes={
    kinematics:"Kinematics describes motion without asking what causes it. Start with displacement, velocity and acceleration. For constant acceleration, useful equations include v = u + at and s = ut + ½at². Always choose a positive direction before substituting values.",
    forces:"A force is an interaction that can change motion. Newton's second law connects resultant force, mass and acceleration: F = ma. Remember that acceleration is in the direction of the resultant force.",
    optics:"Reflection is the return of light from a surface. Refraction is the change in direction when light crosses into another medium because its speed changes. Snell's law is n₁ sin θ₁ = n₂ sin θ₂.",
    electricity:"Electric current is the rate of flow of charge. Potential difference is energy transferred per unit charge. Ohm's law for an ohmic conductor at constant physical conditions is V = IR."
  };
  $("tutorAnswer").innerHTML=`<p class="eyebrow">TOPIC NOTES</p><p>${notes[topic]}</p>`;
}
function renderQuestion(q){
  currentQuestion=q;selectedAnswer=null;$("answerFeedback").classList.add("hidden");
  $("questionText").textContent=q.q;
  $("answerOptions").innerHTML=q.opts.map((v,i)=>`<button class="answer-option" data-index="${i}">${String.fromCharCode(65+i)}. ${v}</button>`).join("");
  document.querySelectorAll(".answer-option").forEach(b=>b.addEventListener("click",()=>{document.querySelectorAll(".answer-option").forEach(x=>x.classList.remove("selected"));b.classList.add("selected");selectedAnswer=Number(b.dataset.index);}));
}
async function loadQuestion(){
  try{
    if(!window.pyscript?.interpreter)throw new Error("Python is loading");
    const q=window.pyscript.interpreter.runPython("new_question()");
    renderQuestion({q:q.get("q"),opts:Array.from(q.get("opts")),answer:q.get("answer"),why:q.get("why")});
    $("questionCount").textContent="NEW PRACTICE QUESTION";
  }catch(e){renderQuestion({q:"A 2 kg object accelerates at 3 m/s². What is the resultant force?",opts:["5 N","6 N","1.5 N","9 N"],answer:1,why:"F = ma = 2 × 3 = 6 N."});}
}
function checkAnswer(){
  if(selectedAnswer===null){$("answerFeedback").textContent="Choose an answer first."; $("answerFeedback").classList.remove("hidden");return;}
  const ok=selectedAnswer===currentQuestion.answer;
  $("answerFeedback").innerHTML=`<b>${ok?"Correct. Well done.":"Not quite. Review the idea."}</b><br>${currentQuestion.why}`;
  $("answerFeedback").classList.remove("hidden");
  document.querySelectorAll(".answer-option").forEach((b,i)=>{if(i===currentQuestion.answer)b.classList.add("correct");else if(i===selectedAnswer)b.classList.add("wrong");});
}
function calculate(){
  const a=Number($("calcA").value),b=Number($("calcB").value),f=$("calcFormula").value;
  if(!Number.isFinite(a)||!Number.isFinite(b)||b===0){$("calcResult").textContent="Enter two valid values. The second value must not be zero.";return;}
  let value,label;
  if(f==="ohm"){value=a/b;label="Current";}
  else if(f==="force"){value=a*b;label="Force";}
  else{value=.5*a*b*b;label="Kinetic energy";}
  $("calcResult").textContent=`${label} = ${value.toFixed(3)} ${f==="ohm"?"A":f==="force"?"N":"J"}`;
}
function downloadReport(){
  const data=`OSTEM LAB REPORT\n\nExperiment: ${$("noteTitle").value}\n\nObjective:\n${$("noteObjective").value}\n\nObservations:\n${$("noteObservations").value}\n\nConclusion:\n${$("noteConclusion").value}\n\nPrepared with OSTEM Physics Learning Lab.`;
  const url=URL.createObjectURL(new Blob([data],{type:"text/plain"}));
  const a=document.createElement("a");a.href=url;a.download="ostem-lab-report.txt";a.click();URL.revokeObjectURL(url);
}
document.addEventListener("DOMContentLoaded",()=>{
  $("menuToggle").addEventListener("click",()=>$("mainNav").classList.toggle("open"));
  document.querySelectorAll("#mainNav a").forEach(a=>a.addEventListener("click",()=>$("mainNav").classList.remove("open")));
  document.querySelectorAll(".experiment-tab").forEach(b=>b.addEventListener("click",()=>{
    document.querySelectorAll(".experiment-tab").forEach(x=>x.classList.remove("active"));b.classList.add("active");activeExperiment=b.dataset.exp;renderControls();
  }));
  $("runExperiment").addEventListener("click",runExperiment);$("showResults").addEventListener("click",showResults);
  $("resetExperiment").addEventListener("click",()=>{renderControls();$("reflectionAnswer").value="";});
  $("saveReflection").addEventListener("click",saveReflection);
  document.querySelectorAll(".topic-card").forEach(b=>b.addEventListener("click",()=>tutor(b.dataset.topic)));
  $("checkAnswer").addEventListener("click",checkAnswer);$("nextQuestion").addEventListener("click",loadQuestion);
  $("calculate").addEventListener("click",calculate);$("downloadNote").addEventListener("click",downloadReport);
  renderControls();
  if("serviceWorker" in navigator)navigator.serviceWorker.register("./sw.js").then(()=>{$("offlineStatus").textContent="App files are ready for offline use after the first visit.";}).catch(()=>$("offlineStatus").textContent="Offline caching is not available in this browser.");
  else $("offlineStatus").textContent="Open in a browser that supports offline apps.";
});
