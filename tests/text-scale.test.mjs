import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'

const read = pattern => readdirSync('src', { recursive: true }).filter(f => pattern.test(f)).map(f => [f, readFileSync(`src/${f}`, 'utf8')])

test('no text on the site is set smaller than 12px', () => {
  const small = []
  for (const [file, source] of read(/\.(jsx|css)$/)) {
    for (const [match, size, unit] of source.matchAll(/font-?size:\s*['"]?([\d.]+)(px|rem)/gi)) {
      if (Number(size) * (unit === 'rem' ? 16 : 1) < 12) small.push(`${file}: ${match}`)
    }
  }
  assert.deepEqual(small, [])
})

test('page and section headings use the shared scale', () => {
  for (const [file, source] of read(/pages[\\/](Home|About|Services)\.jsx$/)) {
    assert.doesNotMatch(source, /<h[1-3][^>]*fontSize: '(?!var\(--fs-)/, file)
  }
})
