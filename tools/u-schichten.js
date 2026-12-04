/* Misst, welches Modul die Einheitentabelle U anlegt und welches sie nachträglich ändert (Umbau Stufe 3,
   claude/umbau-stand.md): nach jedem Modul der Ladeliste ein Schnappschuss von U, Unterschiede je Modul.
   Aufruf: node tools/u-schichten.js */
const fs=require('fs'),path=require('path'),vm=require('vm');
const {liste,SRC}=require('./lade');
const L=liste();
const stub=`const mkEl=()=>({get parentElement(){return mkEl()},addEventListener(){},getBoundingClientRect(){return{left:0,top:0,width:80,height:100}},innerHTML:'',textContent:'',hidden:false,style:{setProperty(){}},dataset:{},classList:{add(){},remove(){},toggle(){},contains(){return false}},appendChild(){},append(){},remove(){},setAttribute(){},querySelector(){return mkEl()},querySelectorAll(){return[]},animate(){},offsetWidth:0});
const els={};globalThis.document={currentScript:{src:'x'},getElementById:id=>els[id]||(els[id]=mkEl()),createElement:mkEl,createElementNS:mkEl,addEventListener(){}};globalThis.setInterval=()=>0;globalThis.clearInterval=()=>0;globalThis.setTimeout=()=>0;globalThis.clearTimeout=()=>0;globalThis.performance={now:()=>0};`;
// nach jedem Modul einen Schnappschuss von U nehmen
let src=stub;
L.forEach((f,i)=>{src+='\n'+fs.readFileSync(path.join(SRC,f),'utf8')+`\n;__snap(${i},(()=>{try{return JSON.stringify(U,(k,v)=>typeof v==="function"?"ƒ":v)}catch(e){return null}})());`});
let prev=null;const out=[];
const ctx=vm.createContext({console:{log(){},warn(){},error(){}},process:{env:{}},URL,__snap:(i,s)=>{if(s===null)return;const cur=JSON.parse(s);if(prev){let add=0,chg=0,del=0;const ks=new Set();for(const t in cur){if(!prev[t])add++;else if(JSON.stringify(prev[t])!==JSON.stringify(cur[t])){chg++;for(const k of new Set([...Object.keys(prev[t]),...Object.keys(cur[t])]))if(JSON.stringify(prev[t][k])!==JSON.stringify(cur[t][k]))ks.add(k)}}for(const t in prev)if(!cur[t])del++;if(add||chg||del)out.push(`${L[i]}: +${add} neu, ${chg} geändert, ${del} weg; Felder: ${[...ks].slice(0,14).join(',')}`)}else out.push(`${L[i]}: ${Object.keys(cur).length} Einheiten angelegt`);prev=cur}});
vm.runInContext(src,ctx);
console.log(out.join('\n'));
const U=prev;const byF={};for(const t in U){const f=U[t].fac||(U[t].cre?'Wesen':U[t].king?'Lager':'?');byF[f]=(byF[f]||0)+1}
console.log(JSON.stringify(byF));const keys={};for(const t in U)for(const k in U[t])keys[k]=(keys[k]||0)+1;console.log(Object.keys(keys).length,'Felder:',Object.entries(keys).sort((a,b)=>b[1]-a[1]).map(([k,n])=>k+':'+n).join(' '));
