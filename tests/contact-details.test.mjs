import test from 'node:test'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync, readdirSync } from 'node:fs'

const PHONE = '9440363701'
const EMAIL = 'wiprofiresafety@gmail.com'
const sources = readdirSync('src', { recursive: true }).filter(f => /\.jsx?$/.test(f)).map(f => `src/${f}`)
const files = [...sources, 'index.html', 'backend/server.py', 'backend/index.js']

test('every phone, WhatsApp and email link uses the official company contact', () => {
  let links = 0
  for (const file of files) {
    const text = readFileSync(file, 'utf8')
    for (const [, number] of text.matchAll(/(?:tel:\+?|wa\.me\/)(\d+)/g)) { links++; assert.equal(number, `91${PHONE}`, file) }
    for (const [, number] of text.matchAll(/\+91[ -]?(\d{5}[ -]?\d{5})/g)) assert.equal(number.replace(/\D/g, ''), PHONE, file)
    for (const [address] of text.matchAll(/[\w.+-]+@gmail\.com/g)) assert.equal(address, EMAIL, file)
  }
  assert.ok(links >= 8, `expected contact links, found ${links}`)
})

test('the content security policy allows the inline structured data in index.html', () => {
  const [, script] = readFileSync('index.html', 'utf8').match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)
  assert.equal(JSON.parse(script).email, EMAIL)
  const hash = createHash('sha256').update(script).digest('base64')
  assert.ok(readFileSync('vercel.json', 'utf8').includes(`'sha256-${hash}'`), 'update the script-src hash in vercel.json')
})

test('every place that states the office address uses the official one', () => {
  const address = 'Plot No. 30 & 31, Phase 2, Priya Homes, Vishnu Township, Auto Nagar'
  for (const file of ['src/pages/Contact.jsx', 'index.html', 'backend/server.py', 'backend/index.js']) {
    const text = readFileSync(file, 'utf8')
    assert.ok(text.includes(address), file)
    assert.equal(text.split('Priya Homes').length, text.split(address).length, `${file} has another version of the address`)
  }
})

test('the contact page and search data show the same confirmed office hours', () => {
  assert.ok(readFileSync('src/pages/Contact.jsx', 'utf8').includes('Mon–Sat: 10 AM–6:30 PM'))
  assert.ok(readFileSync('index.html', 'utf8').includes('"openingHours": "Mo-Sa 10:00-18:30"'))
})
