import { test } from 'node:test'
import assert from 'node:assert/strict'
import { resources, getResource } from '../src/data/resources/index.js'
import { getAlternatives } from '../src/utils/alternatives.ts'

const hostOf = (url) => {
  try {
    return new URL(url).hostname.replace(/^www\./, '')
  } catch {
    return ''
  }
}

test('unknown or missing resources have no alternatives', () => {
  assert.deepEqual(getAlternatives(null, resources), [])
  assert.deepEqual(getAlternatives(getResource('does-not-exist'), resources), [])
})

test('the resource itself is never listed as its own alternative', () => {
  for (const id of ['figma', 'github', 'notion']) {
    const resource = getResource(id)
    const alternatives = getAlternatives(resource, resources)
    assert.ok(alternatives.length > 0, `${id} should have alternatives`)
    assert.ok(!alternatives.some((candidate) => candidate.id === id))
  }
})

test('alternatives are unique and respect the limit', () => {
  const alternatives = getAlternatives(getResource('figma'), resources, 5)
  assert.equal(alternatives.length, 5)
  assert.equal(new Set(alternatives.map((r) => r.id)).size, 5)
})

test('same subcategory ranks before the rest of the category', () => {
  const resource = getResource('figma')
  const alternatives = getAlternatives(resource, resources, 18)
  const sameSub = alternatives.filter((r) => r.subcategory === resource.subcategory)
  const otherSub = alternatives.filter((r) => r.subcategory !== resource.subcategory)
  if (sameSub.length > 0 && otherSub.length > 0) {
    const lastSameIndex = alternatives.indexOf(sameSub[sameSub.length - 1])
    const firstOtherIndex = alternatives.indexOf(otherSub[0])
    assert.ok(lastSameIndex < firstOtherIndex)
  }
})

test('same-hostname duplicates are skipped', () => {
  const resource = getResource('figma')
  const alternatives = getAlternatives(resource, resources, 18)
  assert.ok(alternatives.every((candidate) => hostOf(candidate.url) !== hostOf(resource.url)))
})

test('every alternative is a real catalog entry', () => {
  const alternatives = getAlternatives(getResource('github'), resources, 10)
  for (const candidate of alternatives) {
    assert.ok(resources.includes(candidate))
  }
})
