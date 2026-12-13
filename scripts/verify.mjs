import puppeteer from 'puppeteer-core'

const browser = await puppeteer.launch({
  executablePath: 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  headless: true,
  args: ['--autoplay-policy=no-user-gesture-required'],
})

const page = await browser.newPage()
const sfx = []
page.on('response', (response) => {
  if (response.url().includes('/sfx/')) sfx.push(`${response.status()} ${response.url()}`)
})
await page.evaluateOnNewDocument(() => {
  const spoken = []
  window.__spoken = spoken
  const synth = window.speechSynthesis
  if (!synth) return
  const original = synth.speak.bind(synth)
  synth.speak = (utterance) => {
    spoken.push(`${utterance.lang}:${utterance.text}`)
    try {
      original(utterance)
    } catch {
      /* headless may reject speech */
    }
  }
})

const games = [
  { sel: '.tile.iro', label: 'いろ' },
  { sel: '.tile.kazu', label: 'かず' },
  { sel: '.tile.kana', label: 'もじ' },
  { sel: '.tile.eigo', label: 'えいご' },
  { sel: '.tile.week', label: 'ようび' },
  { sel: '.tile.clock', label: 'とけい' },
  { sel: '.tile.kurashi', label: 'どうする' },
]

function pointOf(box, point) {
  return { x: box.x + (point[0] / 109) * box.width, y: box.y + (point[1] / 109) * box.height }
}

async function traceCharacter(page, round, selector) {
  const plan = await page.evaluate(() => {
    const pad = document.querySelector('.trace-pad')
    const box = pad.getBoundingClientRect()
    const samples = JSON.parse(pad.dataset.samples)
    const start = samples[0][0]
    const end = samples[0][samples[0].length - 1]
    return {
      far: Math.hypot(end[0] - start[0], end[1] - start[1]) > 30,
      samples,
      box: { x: box.x, y: box.y, width: box.width, height: box.height },
    }
  })
  if (!plan.box.width || plan.box.width < 80) throw new Error(`${selector} trace pad ${plan.box.width}`)
  if (plan.far) {
    const stroke = plan.samples[0]
    const end = pointOf(plan.box, stroke[stroke.length - 1])
    const start = pointOf(plan.box, stroke[0])
    await page.mouse.move(end.x, end.y)
    await page.mouse.down()
    await page.mouse.move(start.x, start.y, { steps: 6 })
    await page.mouse.up()
    await new Promise((resolve) => setTimeout(resolve, 180))
    const stayed = await page.$eval('.play', (el) => el.dataset.round)
    if (stayed !== String(round)) throw new Error(`${selector} advanced on a backward stroke`)
  }
  for (const stroke of plan.samples) {
    const box = await page.evaluate(() => {
      const pad = document.querySelector('.trace-pad').getBoundingClientRect()
      return { x: pad.x, y: pad.y, width: pad.width, height: pad.height }
    })
    const first = pointOf(box, stroke[0])
    await page.mouse.move(first.x, first.y)
    await page.mouse.down()
    for (const point of stroke) {
      const at = pointOf(box, point)
      await page.mouse.move(at.x, at.y)
    }
    await page.mouse.up()
    await new Promise((resolve) => setTimeout(resolve, 40))
  }
}

async function play(selector) {
  const heardBefore = await page.evaluate(() => window.__spoken.length)
  await page.click(selector)
  await page.waitForSelector('.play')
  if (await page.$('.listen')) throw new Error(`${selector} still has a listen button`)
  await page.waitForFunction((n) => window.__spoken.length > n, {}, heardBefore)
    const total = Number(await page.$eval('.play', (el) => el.dataset.total))
    if (total < 10) throw new Error(`${selector} only ${total} rounds`)
    for (let i = 0; i < total; i++) {
    await page.waitForSelector('.play')
    await new Promise((resolve) => setTimeout(resolve, 520))
    const current = await page.$eval('.play', (el) => el.dataset.round)
    if (current !== String(i)) throw new Error(`${selector} round ${current} expected ${i}`)
    if (await page.$('.play.teach')) {
      const word = await page.$eval('.picture-card .en-word', (el) => el.textContent.trim())
      if (!/^[a-z]+$/.test(word)) throw new Error(`english word ${word}`)
      const gloss = await page.$eval('.ja-gloss', (el) => el.textContent.trim())
      if (!gloss) throw new Error('missing japanese gloss')
      await page.click('.picture-card')
      await page.waitForFunction(
        (n) => {
          const play = document.querySelector('.play')
          return play && play.dataset.round === String(n) && !play.classList.contains('teach')
        },
        {},
        i,
      )
      await new Promise((resolve) => setTimeout(resolve, 520))
    }
    const hint = (await page.$('.hint')) ? await page.$eval('.hint', (el) => el.textContent) : ''
    if (hint.includes('つぎは')) throw new Error(`${selector} ${hint}`)
    if (selector === '.tile.clock') {
      const text = await page.$eval('.play', (el) => el.textContent)
      if (!text.includes('ふん') && !text.includes('ちょうど')) throw new Error(`clock minutes ${hint}`)
      const stuck = await page.$$eval('.clock[data-minute]', (els) =>
        els.some((el) => {
          const minute = Number(el.dataset.minute)
          const hand = el.querySelector('.hand.minute')
          if (!hand) return true
          const transform = getComputedStyle(hand.parentElement).transform
          const identity = !transform || transform === 'none' || transform === 'matrix(1, 0, 0, 1, 0, 0)'
          return (minute === 0) !== identity
        }),
      )
      if (stuck) throw new Error('minute hand did not match')
    }
    const mode = await page.evaluate(() => {
      if (document.querySelector('.apple-tap')) return 'count'
      if (document.querySelector('.key-hit')) return 'keys'
      if (document.querySelector('.day-hit')) return 'days'
      if (document.querySelector('.trace-pad')) return 'trace'
      return 'quiz'
    })
    if (mode === 'keys') {
      const count = await page.$$eval('.key-hit', (els) => els.length)
      if (count !== 7) throw new Error(`piano keys ${count}`)
    }
    if (mode === 'count') {
      const need = Number(await page.$eval('.play', (el) => el.dataset.need))
      const target = await page.$('.apple-tap')
      const box = await target.boundingBox()
      if (!box || box.height < 120) throw new Error(`${selector} apple height ${box && box.height}`)
      for (let tap = 0; tap < need; tap++) await page.click('.apple-tap')
    } else if (mode === 'keys' || mode === 'days') {
      const hit = mode === 'keys' ? '.key-hit' : '.day-hit'
      await page.click(`${hit}[data-correct="false"]`)
      await new Promise((resolve) => setTimeout(resolve, 200))
      const stayed = await page.$eval('.play', (el) => el.dataset.round)
      if (stayed !== String(i)) throw new Error(`${selector} advanced on a wrong tap`)
      await page.click(`${hit}[data-correct="true"]`)
    } else if (mode === 'trace') {
      await traceCharacter(page, i, selector)
    } else {
      const heights = await page.$$eval('.choice', (els) => els.map((el) => el.getBoundingClientRect().height))
      if (heights.length !== 3 || heights.some((height) => height < 120)) {
        throw new Error(`${selector} choice heights ${heights.join(',')}`)
      }
      await page.click('.choice[data-correct="false"]')
      await new Promise((resolve) => setTimeout(resolve, 200))
      const stayed = await page.$eval('.play', (el) => el.dataset.round)
      if (stayed !== String(i)) throw new Error(`${selector} advanced on a wrong tap`)
      await page.click('.choice[data-correct="true"]')
      if (i === 0 && selector === '.tile.iro') await page.waitForSelector('.choice.pop .stars')
    }
    if (i < total - 1) {
      await page.waitForFunction((n) => document.querySelector('.play')?.dataset.round === String(n), { timeout: 8000 }, i + 1)
    } else {
      await page.waitForSelector('.yay', { timeout: 4000 })
    }
  }
  const yay = await page.$eval('.yay', (el) => el.textContent)
  if (yay !== 'よくできたね' && yay !== 'はなまる！') throw new Error(yay)
  const burst = await page.$$('.sky i')
  if (burst.length < 10) throw new Error(`${selector} celebration stars ${burst.length}`)
  await page.evaluate(() => {
    const home = [...document.querySelectorAll('button')].find((button) => button.textContent.trim() === 'えらぶ')
    home.click()
  })
  await page.waitForSelector('.home')
}

try {
  await page.setViewport({ width: 915, height: 412, isLandscape: true })
  await page.goto('http://127.0.0.1:5173/', { waitUntil: 'domcontentloaded' })
  await page.evaluate(() => localStorage.clear())
  await page.evaluate(() => {
    localStorage.setItem(
      'pocket-study-clears',
      JSON.stringify({ color: 4, number: 1, hiragana: 2, english: 0, situation: 3, week: 0, clock: 0 }),
    )
    localStorage.setItem('pocket-study-hanamaru', JSON.stringify({ color: '2026-12-01' }))
  })
  await page.reload({ waitUntil: 'networkidle0' })
  const migrated = await page.evaluate(() => ({
    name: document.querySelector('.user-pin-name')?.textContent?.trim() ?? '',
    star: document.querySelector('.tile.iro .hoshi')?.textContent?.trim() ?? '',
    hana: document.querySelectorAll('.hanamaru').length,
  }))
  if (migrated.name !== 'わたし' || migrated.star !== '4' || migrated.hana < 1) throw new Error(`migrate ${JSON.stringify(migrated)}`)
  await page.click('.user-pin')
  await page.waitForSelector('[data-add]')
  await page.click('[data-add]')
  await page.waitForSelector('[data-key="は"]')
  await page.click('[data-key="は"]')
  await page.click('[data-key="な"]')
  await page.click('[data-save]')
  await page.waitForSelector('.user-pin-name')
  const switched = await page.evaluate(() => ({
    name: document.querySelector('.user-pin-name').textContent.trim(),
    star: document.querySelector('.tile.iro .hoshi').textContent.trim(),
    open: !!document.querySelector('.user-screen'),
  }))
  if (switched.name !== 'はな' || switched.star !== '0' || switched.open) throw new Error(`switch ${JSON.stringify(switched)}`)
  await page.click('.user-pin')
  await page.waitForSelector('[data-user-id="u1"]')
  await page.$eval('[data-user-id="u1"] .user-main', (el) => el.click())
  await page.waitForSelector('.tile.iro')
  const restored = await page.$eval('.tile.iro .hoshi', (el) => el.textContent.trim())
  if (restored !== '4') throw new Error(`restored ${restored}`)
  await page.evaluate(() => localStorage.clear())
  await page.reload({ waitUntil: 'networkidle0' })
  await new Promise((resolve) => setTimeout(resolve, 700))
  const who = await page.$eval('.user-pin-name', (el) => el.textContent.trim())
  if (who !== 'わたし') throw new Error(who)
  const title = await page.$eval('h1', (el) => el.textContent.trim())
  if (title !== 'ポケスタ') throw new Error(title)
  const tiles = await page.$$eval('.tile', (els) =>
    els.map((el) => {
      const box = el.getBoundingClientRect()
      return { y: Math.round(box.y), h: Math.round(box.height), text: el.querySelector('.tile-label').textContent }
    }),
  )
  if (tiles.map((tile) => tile.text).join(',') !== 'いろ・おと,かず,もじ,えいご,カレンダー・\nようび,とけい,どうする') throw new Error(JSON.stringify(tiles))
  const ys = tiles.map((tile) => tile.y)
  if (Math.max(...ys) - Math.min(...ys) > 8) throw new Error(`tiles not in one row ${JSON.stringify(tiles)}`)
  if (tiles.some((tile) => tile.h < 120)) throw new Error(`tile height ${JSON.stringify(tiles)}`)

  for (const game of games) await play(game.sel)

  const stars = await page.$$eval('.hoshi', (els) => els.map((el) => el.textContent.trim()))
  if (stars.join(',') !== '1,1,1,1,1,1,1') throw new Error(stars.join(','))
  const piles = await page.$$eval('.hoshi-pile', (els) => els.map((el) => el.querySelectorAll('.star').length))
  if (piles.join(',') !== '1,1,1,1,1,1,1') throw new Error(`piles ${piles.join(',')}`)
  const spoken = await page.evaluate(() => window.__spoken ?? [])
  await page.reload({ waitUntil: 'networkidle0' })
  const kept = await page.$$eval('.hoshi', (els) => els.map((el) => el.textContent.trim()))
  if (kept.join(',') !== stars.join(',')) throw new Error(`lost stars ${kept.join(',')}`)

  const japanese = spoken.filter((line) => line.startsWith('ja-JP:'))
  const english = spoken.filter((line) => line.startsWith('en-US:'))
  if (japanese.length < 4) throw new Error(`japanese speech ${japanese.slice(0, 8).join(',')}`)
  if (english.length < 2) throw new Error(`english speech ${english.slice(0, 8).join(',')}`)
  if (sfx.filter((line) => line.startsWith('200')).length < 3) throw new Error(`sfx ${sfx.join(' | ')}`)

  await page.setViewport({ width: 412, height: 900, isLandscape: false })
  await page.reload({ waitUntil: 'networkidle0' })
  const gate = await page.$eval('.rotate p', (el) => el.textContent)
  const hidden = await page.$eval('.shell', (el) => getComputedStyle(el).display)
  if (gate !== 'よこむきにしてね' || hidden !== 'none') throw new Error(`${gate} ${hidden}`)

  console.log('verify ok')
  console.log('spoken sample', spoken.slice(0, 6).join(' / '))
} finally {
  await browser.close()
}
