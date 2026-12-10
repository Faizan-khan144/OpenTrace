#!/usr/bin/env node
// Checks every resource URL and reports dead links.
// Usage: node scripts/check-links.mjs [--limit N] [--timeout ms]
//
// 404/410 and network errors fail the run. 403/405/429 are reported as
// warnings because many sites block automated requests.

import { resources } from '../src/data/resources/index.js'

const args = process.argv.slice(2)
const valueOf = (flag, fallback) => {
  const index = args.indexOf(flag)
  return index === -1 ? fallback : Number(args[index + 1])
}

const limit = valueOf('--limit', 0)
const timeout = valueOf('--timeout', 12000)
const concurrency = valueOf('--concurrency', 8)

const targets = limit > 0 ? resources.slice(0, limit) : resources

async function check(url) {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeout)
  try {
    let response = await fetch(url, {
      method: 'HEAD',
      redirect: 'follow',
      signal: controller.signal,
      headers: { 'user-agent': 'OpenTrace link checker' },
    })
    if ([403, 405, 429].includes(response.status)) {
      response = await fetch(url, {
        method: 'GET',
        redirect: 'follow',
        signal: controller.signal,
        headers: { 'user-agent': 'Mozilla/5.0 (compatible; OpenTrace link checker)' },
      })
    }
    return { status: response.status, finalUrl: response.url }
  } catch (error) {
    return { status: 0, error: error.name === 'AbortError' ? 'timeout' : error.message }
  } finally {
    clearTimeout(timer)
  }
}

const broken = []
const flaky = []
let cursor = 0

async function worker() {
  while (cursor < targets.length) {
    const resource = targets[cursor]
    cursor += 1
    const result = await check(resource.url)
    if (result.status === 0 || result.status === 404 || result.status === 410 || result.status >= 500) {
      broken.push({ resource, result })
      process.stderr.write(`✖ ${resource.id} — ${result.status || result.error}\n`)
    } else if (result.status >= 400) {
      flaky.push({ resource, result })
      process.stderr.write(`⚠ ${resource.id} — ${result.status}\n`)
    }
  }
}

await Promise.all(Array.from({ length: concurrency }, worker))

const lines = [
  `Checked ${targets.length} resources · ${broken.length} broken · ${flaky.length} blocked/rate-limited`,
  '',
]

if (broken.length > 0) {
  lines.push('## Broken', '', '| Resource | URL | Status |', '| --- | --- | --- |')
  for (const { resource, result } of broken) {
    lines.push(`| ${resource.name} (\`${resource.id}\`) | ${resource.url} | ${result.status || result.error} |`)
  }
  lines.push('')
}

if (flaky.length > 0) {
  lines.push(
    '## Needs a manual look',
    '',
    'These answered with 4xx but are usually bot protection or rate limiting.',
    '',
    '| Resource | URL | Status |',
    '| --- | --- | --- |',
  )
  for (const { resource, result } of flaky) {
    lines.push(`| ${resource.name} (\`${resource.id}\`) | ${resource.url} | ${result.status} |`)
  }
  lines.push('')
}

console.log(lines.join('\n'))

if (broken.length > 0) process.exit(1)
