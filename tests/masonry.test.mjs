import test from 'node:test'
import assert from 'node:assert/strict'
import { masonryLayout, moveItem, nearestSlot } from '../src/masonry.js'
test('masonry packs variable heights into the shortest column without overlapping',()=>{
 const layout=masonryLayout([{id:'a',ratio:1},{id:'b',ratio:2},{id:'c',ratio:.5},{id:'d',ratio:1}],416,2,16)
 assert.equal(layout.width,200)
 assert.deepEqual(layout.slots.map(s=>[s.id,s.x,s.y,s.height]),[['a',0,0,200],['b',216,0,100],['c',216,116,400],['d',0,216,200]])
 assert.equal(layout.height,516)
})
test('reordering is immutable, supports both directions and preserves every item',()=>{
 const original=['a','b','c','d']
 assert.deepEqual(moveItem(original,'a','c'),['b','c','a','d'])
 assert.deepEqual(moveItem(original,'d','a'),['d','a','b','c'])
 assert.deepEqual(original,['a','b','c','d'])
})
test('drag target includes current slot so a stationary pointer does not reorder again',()=>{
 const slots=masonryLayout([{id:'a',ratio:1},{id:'b',ratio:1}],416,2,16).slots
 assert.equal(nearestSlot({x:100,y:100},slots),'a')
 assert.equal(nearestSlot({x:316,y:100},slots),'b')
})
