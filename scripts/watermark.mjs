// Chèn watermark "♥ Trâm Xíu" (trái tim trắng + chữ viết tay, đặt chéo) vào ảnh mẫu.
//
//   npm run watermark                         → chèn vào mọi mẫu, trừ mẫu có `watermark: false`
//   npm run watermark -- N241 N242            → chỉ xử lý các mẫu này
//   npm run watermark -- N085/1.jpg           → chỉ xử lý một ảnh
//   npm run watermark -- --thu <thư-mục> ...  → chạy thử: lưu ảnh kết quả vào <thư-mục>, không sửa ảnh gốc
//
// Bỏ qua mẫu có dòng `watermark: false` trong thong-tin.yaml (ảnh có logo TikTok, logo tiệm khác,
// hoặc đã có sẵn watermark Trâm Xíu). Ảnh đã chèn được đánh dấu trong EXIF nên chạy lại nhiều lần
// cũng không bị chèn chồng. Lệnh này ghi đè thẳng lên file ảnh: hãy giữ ảnh gốc ở chỗ khác (vd. anh-moi/).

import { existsSync, mkdirSync, readdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { extname, join } from 'node:path';
import sharp from 'sharp';
import { parse } from 'yaml';

const CHU = 'Trâm  Xíu';
const DAU_HIEU = 'TramXiu-watermark-v1'; // ghi vào EXIF để biết ảnh đã chèn rồi
const FONT_FILE = join(import.meta.dirname, 'fonts', 'GreatVibes-Regular.ttf');
const THU_MUC_MAU = join(process.cwd(), 'src', 'content', 'mau');
const DUOI_ANH = ['.jpg', '.jpeg', '.png', '.webp'];

const GOC_XOAY = -28; // độ, chữ đi chéo lên về bên phải
const RONG_SO_VOI_ANH = 0.42; // bề ngang watermark so với cạnh ngắn của ảnh
const LE_SO_VOI_ANH = 0.04;

// ---- Đọc tham số ----
const args = process.argv.slice(2);
let thuMucThu;
const chon = [];
for (let i = 0; i < args.length; i++) {
  if (args[i] === '--thu') thuMucThu = args[++i];
  else chon.push(args[i]);
}
if (thuMucThu) mkdirSync(thuMucThu, { recursive: true });

const TRANG = { r: 0, g: 0, b: 0, alpha: 0 };

/** Ảnh watermark gốc, độ phân giải cao: trái tim + "Trâm Xíu", bóng mờ, đã xoay chéo. */
async function taoWatermarkGoc() {
  const chu = await sharp({
    text: {
      text: `<span foreground="#ffffff">${CHU}</span>`,
      font: 'Great Vibes',
      fontfile: FONT_FILE,
      dpi: 900,
      rgba: true,
    },
  })
    .png()
    .toBuffer({ resolveWithObject: true });
  const { width: cw, height: ch } = chu.info;

  // Trái tim trắng hơi trong, đặt trước chữ, thấp hơn một chút (giống ảnh gốc N121, N123).
  const tim = Math.round(ch * 0.5);
  const timSvg = Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${tim}" height="${tim}" viewBox="0 0 24 24">` +
      `<path fill="#ffffff" fill-opacity="0.8" d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>`,
  );
  const cach = Math.round(tim * 0.2);
  const pad = Math.round(ch * 0.3);
  const W = pad + tim + cach + cw + pad;
  const H = pad + ch + pad;

  const hinh = await sharp({ create: { width: W, height: H, channels: 4, background: TRANG } })
    .composite([
      { input: timSvg, left: pad, top: pad + Math.round(ch * 0.42) },
      { input: chu.data, left: pad + tim + cach, top: pad },
    ])
    .png()
    .toBuffer();

  // Bóng: cùng hình, màu đen, mờ nhòe, để chữ trắng vẫn đọc được trên nền sáng.
  const alpha = await sharp(hinh).extractChannel(3).toBuffer();
  const bong = await sharp({ create: { width: W, height: H, channels: 3, background: '#000' } })
    .joinChannel(await sharp(alpha).linear(0.45, 0).blur(ch * 0.04).toBuffer())
    .png()
    .toBuffer();

  return sharp({ create: { width: W, height: H, channels: 4, background: TRANG } })
    .composite([
      { input: bong, left: 0, top: 0 },
      { input: hinh, left: 0, top: 0 },
    ])
    .png()
    .toBuffer()
    .then((b) => sharp(b).rotate(GOC_XOAY, { background: TRANG }).trim({ threshold: 1 }).png().toBuffer());
}

const WM_GOC = await taoWatermarkGoc();

async function daCoWatermark(file) {
  const { exif } = await sharp(file).metadata();
  return !!exif && exif.includes(DAU_HIEU);
}

async function chenWatermark(file, ra) {
  const meta = await sharp(file).metadata();
  const xoay = (meta.orientation ?? 1) >= 5;
  const W = xoay ? meta.height : meta.width;
  const H = xoay ? meta.width : meta.height;
  const ngan = Math.min(W, H);

  const wm = await sharp(WM_GOC)
    .resize({ width: Math.round(ngan * RONG_SO_VOI_ANH) })
    .png()
    .toBuffer({ resolveWithObject: true });
  const le = Math.round(ngan * LE_SO_VOI_ANH);
  const left = Math.max(0, W - wm.info.width - le);
  const top = Math.max(0, H - wm.info.height - le);

  const exif = { IFD0: { Copyright: 'Trâm Xíu', Software: DAU_HIEU } };
  const duoi = extname(file).toLowerCase();
  let out = sharp(file).rotate().composite([{ input: wm.data, left, top }]).withExif(exif);
  if (duoi === '.png') out = out.png();
  else if (duoi === '.webp') out = out.webp({ quality: 90 });
  else out = out.jpeg({ quality: 90, mozjpeg: true });

  const buf = await out.toBuffer();
  if (ra === file) {
    writeFileSync(file + '.tmp', buf);
    renameSync(file + '.tmp', file);
  } else {
    writeFileSync(ra, buf);
  }
}

/** Có xử lý ảnh này không? Không chọn gì = mọi mẫu trừ `watermark: false`. */
function duocChon(ma, f, info) {
  if (chon.length === 0) return info?.watermark !== false;
  return chon.some((c) => c.toUpperCase() === ma || c.toUpperCase() === `${ma}/${f}`.toUpperCase());
}

// ---- Chạy ----
let chen = 0;
let daCo = 0;
for (const ma of readdirSync(THU_MUC_MAU).sort()) {
  const thuMuc = join(THU_MUC_MAU, ma);
  const yamlFile = join(thuMuc, 'thong-tin.yaml');
  if (!existsSync(yamlFile)) continue;
  const info = parse(readFileSync(yamlFile, 'utf8'));

  for (const f of readdirSync(thuMuc).sort()) {
    if (!DUOI_ANH.includes(extname(f).toLowerCase())) continue;
    if (!duocChon(ma, f, info)) continue;
    const file = join(thuMuc, f);
    if (await daCoWatermark(file)) {
      daCo++;
      continue;
    }
    const ra = thuMucThu ? join(thuMucThu, `${ma}-${f}`) : file;
    await chenWatermark(file, ra);
    chen++;
    console.log(`  ✓ ${ma}/${f}`);
  }
}
console.log(
  `\nĐã chèn watermark vào ${chen} ảnh${thuMucThu ? ` (chạy thử, lưu ở ${thuMucThu})` : ''}. ` +
    `Bỏ qua ${daCo} ảnh đã có watermark.`,
);
