import { cp, mkdir, rm } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const [event = 'ayu-raka', template = 'betawi-motion'] = process.argv.slice(2)
for (const slug of [event, template]) {
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) throw new Error('Use lowercase event and template slugs.')
}

const output = new URL('./dist/', import.meta.url)
const from = (path) => new URL(path, import.meta.url)
const to = (path) => new URL(path, output)
const templatePath = './templates/' + template + '/'

await rm(output, { recursive: true, force: true })
await mkdir(to('templates/' + template + '/'), { recursive: true })
await cp(from(templatePath + 'index.html'), to('index.html'))
for (const file of ['style.css', 'invitation.js']) {
  await cp(from(templatePath + file), to('templates/' + template + '/' + file))
}
// Optional projector wish screen, served at /layar (see README).
if (existsSync(fileURLToPath(from(templatePath + 'layar.html')))) {
  await mkdir(to('layar/'), { recursive: true })
  await cp(from(templatePath + 'layar.html'), to('layar/index.html'))
  for (const file of ['layar.css', 'layar.js']) await cp(from(templatePath + file), to('templates/' + template + '/' + file))
}
await cp(from(templatePath + 'assets/'), to('templates/' + template + '/assets/'), { recursive: true })
await mkdir(to('vendor/'), { recursive: true })
for (const file of ['guestbook-client.js', 'guestbook-layar.js', 'qrcode.mjs']) await cp(from('./vendor/' + file), to('vendor/' + file))
await cp(from('./events/' + event + '/wedding.js'), to('wedding.js'))
await cp(from('./events/' + event + '/assets/'), to('assets/'), { recursive: true })
