import { mkdir, writeFile } from 'node:fs/promises';
import { resolve, join } from 'node:path';
import QRCode from 'qrcode';
import jsQR from 'jsqr';
import sharp from 'sharp';

async function verify(buffer, expectedUrl) {
  const { data, info } = await sharp(buffer, { density: 300 })
    .resize(768, 768, { kernel: 'nearest' }).ensureAlpha().raw()
    .toBuffer({ resolveWithObject: true });
  const decoded = jsQR(new Uint8ClampedArray(data), info.width, info.height);
  if (decoded?.data !== expectedUrl) throw new Error('QR read-back does not match the requested menu URL.');
}

async function generate() {
  const [argument, output = 'qr-output'] = process.argv.slice(2);
  if (!argument) throw new Error('Usage: npm run qr -- https://your-deployment.example/menu [output-directory]');

  const input = new URL(argument);
  if (input.protocol !== 'https:' || !['/', '/menu'].includes(input.pathname) || input.search || input.hash ||
    input.username || input.password) {
    throw new Error('Use an HTTPS origin or its /menu URL, with no credentials, query or fragment.');
  }
  const url = new URL('/menu', input.origin);

  const options = {
    errorCorrectionLevel: 'M', margin: 4, scale: 16,
    color: { dark: '#000000', light: '#ffffff' },
  };
  const [svg, png] = await Promise.all([
    QRCode.toString(url.href, { ...options, type: 'svg' }),
    QRCode.toBuffer(url.href, options),
  ]);
  await Promise.all([verify(Buffer.from(svg), url.href), verify(png, url.href)]);
  const printableUrl = url.href.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
  const card = `<!doctype html>
<html lang="fa" dir="rtl">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>کارت رومیزی دمو | شهرزاد</title>
<style>
  @page { size: A6 portrait; margin: 0; }
  * { box-sizing: border-box; }
  body { display: grid; place-items: center; min-height: 100vh; margin: 0; background: white; color: #4d1421; font: 16px/1.6 system-ui, Tahoma, sans-serif; }
  article { display: grid; justify-items: center; gap: 3mm; width: min(95mm, 94vw); text-align: center; border: 1px solid #731f2d; border-radius: 3mm; padding: 8mm 4mm; }
  h1, p { margin: 0; }
  img { width: 52mm; height: 52mm; max-width: 100%; }
  a { color: #231f20; overflow-wrap: anywhere; font-size: 10pt; }
</style>
<article>
  <h1>رستوران شهرزاد</h1>
  <p lang="en" dir="ltr">Shahrzad Restaurant</p>
  <p>نسخهٔ نمایشی</p>
  <p>برای دیدن منو اسکن کنید</p>
  <img src="data:image/png;base64,${png.toString('base64')}" alt="QR منوی رستوران شهرزاد">
  <a href="${printableUrl}" dir="ltr">${printableUrl}</a>
</article>
</html>`;
  const directory = resolve(output);
  await mkdir(directory, { recursive: true });
  await Promise.all([
    writeFile(join(directory, 'shahrzad-menu-qr.svg'), svg),
    writeFile(join(directory, 'shahrzad-menu-qr.png'), png),
    writeFile(join(directory, 'shahrzad-table-card.html'), card),
  ]);
  console.log(`Verified SVG and PNG encode exactly ${url.href}\nSaved files to ${directory}`);
}

generate().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
