import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
const projects=JSON.parse(readFileSync(new URL('../src/projects.json',import.meta.url)))
test('all four curated projects have usable local covers, details and media',()=>{
 assert.equal(projects.length,4)
 for(const p of projects){
  assert.ok(p.images.length>0)
  for(const path of [p.cover,...p.images.map(i=>i.src),...p.videos.map(v=>v.src)]){
   assert.ok(existsSync(new URL('../public'+path,import.meta.url)),path)
   assert.ok(!path.includes('待确认'))
  }
  assert.ok(p.images.every(i=>i.width>0&&i.height>0))
 }
 assert.equal(projects.find(p=>p.id==='boomer').images.length,1)
})
test('the selected replacement video and all stop-frame posters exist',()=>{
 for(const name of ['intro.mp4','experience.mp4','opening.jpg','experience.jpg']){
  assert.ok(existsSync(new URL('../public/portfolio/'+name,import.meta.url)))
 }
})
