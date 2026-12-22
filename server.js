const express = require("express");
const fs = require("fs");
const path = require("path");
const app = express();
const PORT = Number(process.env.PORT) || 3000;
const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, "data");
const DATA_FILE = path.join(DATA_DIR, "cadence.json");

app.use(express.json({limit:"1mb"}));
app.use(express.static(path.join(__dirname,"public")));

function blank(){ return {checkins:[], habits:[
  {id:"water",title:"Drink a glass of water",category:"Hydration",createdAt:new Date().toISOString()},
  {id:"move",title:"Move or stretch for 5 minutes",category:"Movement",createdAt:new Date().toISOString()},
  {id:"pause",title:"Take a mindful pause",category:"Rest",createdAt:new Date().toISOString()},
  {id:"gratitude",title:"Notice one thing to be grateful for",category:"Gratitude",createdAt:new Date().toISOString()}
], completions:[], journal:[]}; }
function load(){
  try { if(!fs.existsSync(DATA_FILE)) return blank(); const d=JSON.parse(fs.readFileSync(DATA_FILE,"utf8")); return {...blank(),...d}; }
  catch(e){ console.error("Data read error:",e.message); return blank(); }
}
function save(d){ fs.mkdirSync(DATA_DIR,{recursive:true}); fs.writeFileSync(DATA_FILE,JSON.stringify(d,null,2)); }
function id(){ return Date.now().toString(36)+Math.random().toString(36).slice(2,7); }
function dateOk(v){ return /^\d{4}-\d{2}-\d{2}$/.test(String(v||"")); }

app.get("/api/health",(_req,res)=>res.status(200).json({ok:true,app:"cadence-wellbeing"}));
app.get("/api/checkins",(_req,res)=>res.json(load().checkins));
app.post("/api/checkins",(req,res)=>{
  const {date,mood,energy,focus,note}=req.body||{};
  if(!dateOk(date)||!mood) return res.status(400).json({error:"A valid date and mood are required."});
  const d=load(), item={id:id(),date,mood:String(mood).slice(0,40),energy:Math.max(1,Math.min(5,Number(energy)||3)),focus:String(focus||"").slice(0,80),note:String(note||"").slice(0,500),createdAt:new Date().toISOString()};
  d.checkins=d.checkins.filter(x=>x.date!==date); d.checkins.unshift(item); save(d); res.status(201).json(item);
});
app.get("/api/habits",(_req,res)=>res.json({habits:load().habits,completions:load().completions}));
app.post("/api/habits",(req,res)=>{
  const {title,category}=req.body||{}; if(!String(title||"").trim()) return res.status(400).json({error:"Habit title is required."});
  const d=load(), item={id:id(),title:String(title).trim().slice(0,100),category:String(category||"Personal").slice(0,40),createdAt:new Date().toISOString()};
  d.habits.push(item); save(d); res.status(201).json(item);
});
app.patch("/api/habits/:id/toggle",(req,res)=>{
  const {date,done}=req.body||{}; if(!dateOk(date)) return res.status(400).json({error:"A valid date is required."});
  const d=load(); if(!d.habits.some(h=>h.id===req.params.id)) return res.status(404).json({error:"Habit not found."});
  d.completions=d.completions.filter(c=>!(c.habitId===req.params.id&&c.date===date));
  if(done) d.completions.push({habitId:req.params.id,date,done:true});
  save(d); res.json({ok:true});
});
app.delete("/api/habits/:id",(req,res)=>{
  const d=load(); d.habits=d.habits.filter(h=>h.id!==req.params.id); d.completions=d.completions.filter(c=>c.habitId!==req.params.id); save(d); res.json({ok:true});
});
app.get("/api/journal",(_req,res)=>res.json(load().journal));
app.post("/api/journal",(req,res)=>{
  const {date,inward,outward}=req.body||{}; if(!dateOk(date)) return res.status(400).json({error:"A valid date is required."});
  const d=load(), item={id:id(),date,inward:String(inward||"").slice(0,1000),outward:String(outward||"").slice(0,1000),createdAt:new Date().toISOString()};
  d.journal=d.journal.filter(x=>x.date!==date); d.journal.unshift(item); save(d); res.status(201).json(item);
});
app.get("/api/insights",(_req,res)=>{
  const d=load(), days=[];
  for(let i=6;i>=0;i--){const dt=new Date();dt.setDate(dt.getDate()-i);const date=dt.toISOString().slice(0,10);const c=d.checkins.find(x=>x.date===date);const total=d.habits.length;const completed=d.completions.filter(x=>x.date===date&&x.done).length;days.push({date,mood:c?.mood||null,energy:c?.energy??null,habitRate:total?Math.round(completed/total*100):0});}
  res.json({days,averageEnergy:days.filter(x=>x.energy!==null).length?Number((days.reduce((s,x)=>s+(x.energy||0),0)/days.filter(x=>x.energy!==null).length).toFixed(1)):null,checkinCount:days.filter(x=>x.mood).length});
});
app.get("*",(_req,res)=>res.sendFile(path.join(__dirname,"public","index.html")));
fs.mkdirSync(DATA_DIR,{recursive:true});
app.listen(PORT,"0.0.0.0",()=>console.log(`Cadence Wellbeing listening on ${PORT}`));
