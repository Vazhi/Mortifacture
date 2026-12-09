import assert from "node:assert/strict";
import {restoreG2bcProof,g2bcRouteIdentity,g2bcPressureDraftStep} from "./g2bc-ui-intent-78.mjs";
const t={id:4,firstMember:2,cohortCount:3,count:2},route={route:"installed",lane:1,assigned:1,general:0};
const p={mode:"bank",intensity:1,manual:[t],route:"installed",routeIntent:g2bcRouteIdentity(route)};
assert.deepEqual(restoreG2bcProof(JSON.parse(JSON.stringify(p))),p);assert.equal(restoreG2bcProof({...p,manual:[t,t]}),null);assert.equal(restoreG2bcProof({...p,manual:[{...t,count:4}]}),null);assert.notEqual(g2bcRouteIdentity({...route,lane:2}),p.routeIntent);
assert.equal(g2bcPressureDraftStep("2",2,7,"minus",false),"2");assert.equal(g2bcPressureDraftStep("7",2,7,"plus",false),"7");assert.equal(g2bcPressureDraftStep("3",2,7,"max",false),"7");assert.equal(g2bcPressureDraftStep("3",1,7,"auto",true),"");assert.equal(g2bcPressureDraftStep("3",1,7,"auto",false),null);
console.log("PASS G2BC UI intent normalization and draft bounds");
