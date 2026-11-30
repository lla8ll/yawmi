// يولّد أيقونات PWA من public/favicon.svg
import sharp from 'sharp'
import { mkdirSync, readFileSync } from 'node:fs'
const svg = readFileSync('public/favicon.svg')
mkdirSync('public/icons', { recursive: true })
await sharp(svg).resize(192, 192).png().toFile('public/icons/icon-192.png')
await sharp(svg).resize(512, 512).png().toFile('public/icons/icon-512.png')
// maskable: full-bleed background with the artwork inset in the safe zone
const inner = await sharp(svg).resize(400, 400).png().toBuffer()
await sharp({ create: { width: 512, height: 512, channels: 4, background: '#7a1f2b' } })
  .composite([{ input: inner, top: 56, left: 56 }]).png().toFile('public/icons/icon-maskable-512.png')
// apple-touch-icon: iOS adds its own rounded corners, so use a square opaque background
await sharp({ create: { width: 180, height: 180, channels: 4, background: '#7a1f2b' } })
  .composite([{ input: await sharp(svg).resize(180, 180).png().toBuffer() }]).png().toFile('public/apple-touch-icon.png')
console.log('icons ok')
