import { test } from 'node:test'
import assert from 'node:assert/strict'
import { searchCategories, categoryMatchHref, categoryMatchLabel } from '../src/utils/categorySearch.ts'

test('empty queries return no directory matches', () => {
  assert.deepEqual(searchCategories(''), [])
  assert.deepEqual(searchCategories('   '), [])
})

test('"ai" surfaces the AI category', () => {
  const matches = searchCategories('ai')
  assert.ok(matches.length > 0)
  assert.ok(matches.some((m) => m.category.id === 'ai'))
})

test('"image" surfaces image subcategories', () => {
  const matches = searchCategories('image')
  const labels = matches.map((m) => categoryMatchLabel(m))
  assert.ok(labels.includes('Image Generation'), `got ${labels.join(', ')}`)
  assert.ok(matches.some((m) => m.subcategory))
})

test('plural queries still match singular subcategory names', () => {
  const labels = searchCategories('images').map((m) => categoryMatchLabel(m))
  assert.ok(labels.includes('Image Generation'))
})

test('"design" surfaces the Design category', () => {
  const matches = searchCategories('design')
  assert.ok(matches.some((m) => m.category.id === 'design'))
})

test('only one match per category is returned', () => {
  const matches = searchCategories('image')
  const ids = matches.map((m) => m.category.id)
  assert.equal(new Set(ids).size, ids.length)
})

test('hrefs point at the category or the filtered explore view', () => {
  const categoryMatch = { category: { id: 'ai' }, subcategory: null }
  const subMatch = { category: { id: 'ai' }, subcategory: { id: 'image-generation' } }
  assert.equal(categoryMatchHref(categoryMatch), '/category/ai')
  assert.equal(categoryMatchHref(subMatch), '/explore?category=ai&subcategory=image-generation')
})
