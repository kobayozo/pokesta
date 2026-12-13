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
  { sel: '.tile.kurashi', label: 'どうする' },
]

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
    const mode = await page.evaluate(() => {
      if (document.querySelector('.teach')) return 'teach'
      if (document.querySelector('.apple-tap')) return 'count'
      return 'quiz'
    })
    if (mode === 'teach') {
      const word = await page.$eval('.picture-card .en-word', (el) => el.textContent.trim())
      if (!/^[a-z]+$/.test(word)) throw new Error(`english word ${word}`)
      const gloss = await page.$eval('.ja-gloss', (el) => el.textContent.trim())
      if (!gloss) throw new Error('missing japanese gloss')
      await page.click('.picture-card')
    } else if (mode === 'count') {
      const need = Number(await page.$eval('.play', (el) => el.dataset.need))
      const target = await page.$('.apple-tap')
      const box = await target.boundingBox()
      if (!box || box.height < 120) throw new Error(`${selector} apple height ${box && box.height}`)
      for (let tap = 0; tap < need; tap++) await page.click('.apple-tap')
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
      await page.waitForFunction((n) => document.querySelector('.play')?.dataset.round === String(n), { timeout: 4000 }, i + 1)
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
  await page.goto('http://127.0.0.1:5173/', { waitUntil: 'networkidle0' })
  await new Promise((resolve) => setTimeout(resolve, 700))
  const title = await page.$eval('h1', (el) => el.textContent.trim())
  if (title !== 'ポケスタ') throw new Error(title)
  const tiles = await page.$$eval('.tile', (els) =>
    els.map((el) => {
      const box = el.getBoundingClientRect()
      return { y: Math.round(box.y), h: Math.round(box.height), text: el.querySelector('.tile-label').textContent }
    }),
  )
  if (tiles.map((tile) => tile.text).join(',') !== 'いろ・おと,かず,もじ,えいご,どうする') throw new Error(JSON.stringify(tiles))
  const ys = tiles.map((tile) => tile.y)
  if (Math.max(...ys) - Math.min(...ys) > 8) throw new Error(`tiles not in one row ${JSON.stringify(tiles)}`)
  if (tiles.some((tile) => tile.h < 120)) throw new Error(`tile height ${JSON.stringify(tiles)}`)

  for (const game of games) await play(game.sel)

  const stars = await page.$$eval('.hoshi', (els) => els.map((el) => el.textContent.trim()))
  if (stars.join(',') !== '1,1,1,1,1') throw new Error(stars.join(','))
  const piles = await page.$$eval('.hoshi-pile', (els) => els.map((el) => el.querySelectorAll('.star').length))
  if (piles.join(',') !== '1,1,1,1,1') throw new Error(`piles ${piles.join(',')}`)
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
