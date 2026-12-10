import { test } from 'node:test'
import assert from 'node:assert/strict'
import { resources } from '../src/data/resources/index.js'
import { searchResources, editDistance } from '../src/utils/search.ts'

test('edit distance is exact for small strings', () => {
  assert.equal(editDistance('figma', 'figma'), 0)
  assert.equal(editDistance('figmaa', 'figma'), 1)
  assert.equal(editDistance('githb', 'github'), 1)
  assert.equal(editDistance('kitten', 'sitting'), 3)
})

test('single typos in names still find the resource', () => {
  const ids = searchResources(resources, 'figmaa').map((r) => r.id)
  assert.ok(ids.includes('figma'), `expected figma, got ${ids.slice(0, 5).join(', ')}`)
})

test('transposed and dropped letters are tolerated', () => {
  assert.ok(searchResources(resources, 'githb').some((r) => r.id === 'github'))
  assert.ok(searchResources(resources, 'notiion').some((r) => r.id === 'notion'))
})

test('two typos are tolerated on longer terms', () => {
  assert.ok(searchResources(resources, 'virustotl').some((r) => r.id === 'virustotal'))
})

test('exact matches still outrank fuzzy matches', () => {
  const results = searchResources(resources, 'github')
  assert.equal(results[0].id, 'github')
})

test('short terms never fuzzy match unrelated resources', () => {
  // 3 characters are below the typo budget, so this must not return noise.
  assert.equal(searchResources(resources, 'zzz').length, 0)
})
