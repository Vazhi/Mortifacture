import assert from "node:assert/strict";
import {createEngagementRecorder} from "./engagement-dev.mjs";
function fixture(store=new Map()){
 let now=0;const listeners={},pending=[],winListeners={};
 const env={Date,performance:{now:()=>now},document:{visibilityState:"visible",hidden:false,hasFocus:()=>true,addEventListener:(k,f)=>(listeners[k]??=[]).push(f)},window:{addEventListener:(k,f)=>(winListeners[k]??=[]).push(f),setInterval:()=>{}},queueMicrotask:f=>pending.push(f),localStorage:{get length(){return store.size},key:i=>[...store.keys()][i],setItem:(k,v)=>store.set(k,v),getItem:k=>store.get(k)}};
 return {env,store,emit:(type,d={})=>{now+=10;for(const f of listeners[type]??[])f({type,isTrusted:true,...d})},end:()=>pending.splice(0).forEach(f=>f()),hide:()=>{for(const f of winListeners.pagehide??[])f()}};
}
const a=fixture(),x=createEngagementRecorder(()=>({simMs:10,page:"work"}),"test",a.env);
const target={nodeType:1,tagName:"BUTTON",id:"draw",dataset:{op:"draw"},disabled:false,closest(){return this},getAttribute:()=>null};
a.emit("pointerdown",{target,pointerType:"mouse",button:0});a.emit("pointerup",{target,pointerType:"mouse",button:0});a.emit("click",{target,detail:1,pointerType:"mouse"});x.command({type:"select",op:"draw"},true,10,10);a.end();
a.emit("click",{target,detail:1,isTrusted:false});a.emit("click",{target,detail:0});a.end();a.emit("pointerdown",{target:{...target,disabled:true},button:0});a.emit("pointercancel",{target});x.command({type:"invoke",op:"embody"},false,10,10);
for(let i=0;i<300;i++){a.emit("click",{target,detail:1,pointerType:"touch"});a.end()}
const p=x.snapshot(),s=p.segments.find(s=>s.id===p.currentSegment);assert.equal(p.currentSegmentCounts.pointerClicks,301);assert.equal(p.currentSegmentCounts.nonPointerActivations,1);assert.equal(p.currentSegmentCounts.pointerDowns,2);assert.equal(p.currentSegmentCounts.pointerCancels,1);assert.equal(p.currentSegmentCounts.acceptedCommands,1);assert.equal(p.currentSegmentCounts.rejectedCommands,1);assert.equal(s.events.find(e=>e.kind==="command"&&e.accepted).origin,s.events.find(e=>e.kind==="click").seq);assert.equal(s.events.find(e=>e.kind==="command"&&!e.accepted).origin,null);assert.equal(s.events.filter(e=>e.kind==="click").length,302);assert.ok(s.events.every((e,i)=>e.seq===i+1));assert.equal(p.unpersistedChunks,0);assert.equal(p.recordingErrors,0);
a.hide();const b=fixture(a.store),y=createEngagementRecorder(()=>({simMs:0}),"test2",b.env);assert.equal(y.snapshot().segments.length,2);
const c=fixture();c.env.localStorage.setItem=()=>{throw Error("quota")};const z=createEngagementRecorder(()=>null,"test3",c.env);c.emit("click",{detail:1});const q=z.snapshot();assert.equal(q.currentSegmentCounts.pointerClicks,1);assert.equal(q.storageStatus,"memory-only-or-partial");assert.equal(q.unpersistedChunks,1);assert.ok(q.warnings.length);
console.log("Recorder tests passed: click counts, trusted input, command correlation, chunk persistence, reload history, quota fallback (mock DOM).");
