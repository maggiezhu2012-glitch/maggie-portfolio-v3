import test from 'node:test'
import assert from 'node:assert/strict'
import { featuredPose } from '../src/featured.js'
test('selected cover is full size and opaque',()=>{
 const pose=featuredPose(0,0,12,500)
 assert.equal(pose.x,0);assert.equal(pose.scale,1);assert.equal(pose.opacity,1)
})
test('covers mirror around the center and repeat after a full cycle',()=>{
 const right=featuredPose(1,0,12,500),left=featuredPose(11,0,12,500)
 assert.equal(right.x,-left.x);assert.equal(right.rotationY,-left.rotationY)
 assert.deepEqual(featuredPose(0,12,12,500),featuredPose(0,0,12,500))
 assert.equal(featuredPose(6,0,12,500).opacity,0)
})
