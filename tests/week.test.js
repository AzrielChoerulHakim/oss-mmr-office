import test from 'node:test';
import assert from 'node:assert/strict';
import {weekWindow,addDays} from '../src/lib/week.js';
test('Sunday 23:59 WIB still belongs to current week',()=>{const w=weekWindow(new Date('2026-11-29T16:59:59Z'));assert.equal(w.start,'2026-11-23');assert.equal(w.waiting,false)});
test('Monday midnight resets dashboard',()=>{const w=weekWindow(new Date('2026-11-29T17:00:00Z'));assert.equal(w.start,'2026-11-30');assert.equal(w.waiting,true)});
test('Monday 04:59 hidden, Monday 05:00 active',()=>{assert.equal(weekWindow(new Date('2026-11-29T21:59:59Z')).waiting,true);assert.equal(weekWindow(new Date('2026-11-29T22:00:00Z')).waiting,false)});
test('Week may span two calendar years',()=>{assert.equal(addDays('2026-12-28',6),'2027-01-03')});
