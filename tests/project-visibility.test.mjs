import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
test('unfinished game project has no visible featured or exploration entry', () => {
  for (const file of ['featured-items.json', 'explorations.json']) {
    const entries = JSON.parse(readFileSync(new URL('../src/' + file, import.meta.url)))
    assert.ok(entries.every(entry => (entry.projectId || entry.project?.id) !== 'echoing'), file)
  }
})
