import { mkdir, writeFile } from 'node:fs/promises'
import { toFile, toString } from 'qrcode'

let website
try {
  website = new URL(process.argv[2])
  if (website.protocol !== 'https:' || website.username || website.password) throw new Error()
} catch {
  console.error('Usage: npm run qr -- https://your-public-deployment.example')
  process.exit(1)
}

const target = new URL('/menu', website.origin).href
const options = { errorCorrectionLevel: 'M', margin: 4, width: 768 }
const svg = await toString(target, { ...options, type: 'svg' })
const inlineSvg = svg.replace('<svg ', '<svg aria-label="Menu QR" role="img" ')
await mkdir('qr-output', { recursive: true })
await Promise.all([
  toFile('qr-output/shahrzad-menu-qr.png', target, options),
  writeFile('qr-output/shahrzad-menu-qr.svg', svg),
  writeFile('qr-output/shahrzad-table-card.html', `<!doctype html>
<html lang="fa" dir="rtl"><meta charset="utf-8"><title>QR شهرزاد</title>
<style>
body{font-family:Arial,sans-serif;color:#2f201b;margin:16mm}
article{border:1px solid #b89a81;width:76mm;padding:5mm;text-align:center}
h1{font-size:20pt;margin:0} p{margin:2mm 0} svg{width:44mm;height:44mm;display:block;margin:auto}
a{overflow-wrap:anywhere;color:#381916} small{display:block;margin-top:3mm}
@media print{article{break-inside:avoid}body{margin:5mm}}
</style><article><h1>رستوران شهرزاد</h1><p>برای دیدن منو اسکن کنید</p>
${inlineSvg}<a dir="ltr" href="${target}">${target}</a><small>نسخهٔ نمایشی · Demo</small></article></html>`),
])
console.log(target)
