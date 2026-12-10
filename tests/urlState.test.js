import { test } from 'node:test'
import assert from 'node:assert/strict'
import { buildExploreParams, parseExploreParams, hasExploreState } from '../src/utils/urlState.ts'

test('defaults are parsed from an empty query string', () => {
  const state = parseExploreParams(new URLSearchParams(''))
  assert.equal(state.query, '')
  assert.equal(state.sort, 'relevance')
  assert.deepEqual(state.filters.pricing, [])
  assert.equal(state.filters.verified, false)
})

test('valid filters round-trip through build and parse', () => {
  const original = {
    query: 'image compression',
    sort: 'verified',
    filters: {
      category: 'utilities',
      subcategory: 'file-conversion',
      pricing: ['Free tier', 'Freemium'],
      platform: ['Web'],
      type: ['tool'],
      verified: true,
      featured: false,
    },
  }
  const params = buildExploreParams(original)
  const parsed = parseExploreParams(params)
  assert.deepEqual(parsed, original)
})

test('defaults are omitted from the built URL', () => {
  const params = buildExploreParams({
    query: '',
    sort: 'relevance',
    filters: { category: '', subcategory: '', pricing: [], platform: [], type: [], verified: false, featured: false },
  })
  assert.equal(params.toString(), '')
})

test('unknown values are dropped instead of applied', () => {
  const parsed = parseExploreParams(
    new URLSearchParams('category=nope&subcategory=whatever&sort=chaos&pricing=Free,Bogus&verified=maybe'),
  )
  assert.equal(parsed.filters.category, '')
  assert.equal(parsed.filters.subcategory, '')
  assert.equal(parsed.sort, 'relevance')
  assert.deepEqual(parsed.filters.pricing, ['Free'])
  assert.equal(parsed.filters.verified, false)
})

test('subcategory requires a matching category', () => {
  const parsed = parseExploreParams(
    new URLSearchParams('category=utilities&subcategory=icons'),
  )
  assert.equal(parsed.filters.subcategory, '')
})

test('hasExploreState detects any non-default state', () => {
  assert.equal(hasExploreState({ query: ' ', sort: 'relevance', filters: {} }), false)
  assert.equal(
    hasExploreState({ query: '', sort: 'name', filters: {} }),
    true,
  )
})
