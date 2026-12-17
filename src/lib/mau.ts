import { getCollection } from 'astro:content';
import type { ImageMetadata } from 'astro';
import { readdirSync, statSync } from 'node:fs';
import { extname, join } from 'node:path';

// Đọc toàn bộ mẫu lúc build và kiểm tra dữ liệu.
// Có lỗi → build dừng với thông báo tiếng Việt chỉ rõ mẫu và trường bị sai,
// site đang chạy giữ nguyên bản cũ.

export const ANH_TOI_DA = 5;
const DUOI_ANH_HOP_LE = ['.jpg', '.jpeg', '.png', '.webp'];
const DUOI_ANH_KHAC = ['.heic', '.heif', '.gif', '.bmp', '.tif', '.tiff', '.avif'];
const THU_MUC_MAU = join(process.cwd(), 'src', 'content', 'mau');
const MA_HOP_LE = /^N\d{3,}$/;

export type Nhom = { id: string; ten: string };
export type NguonAnh = 'mau-da-lam' | 'anh-tham-khao';
export type The = 'hot' | 'new';
export type Mau = {
  ma: string;
  ten: string;
  nhom: Nhom[];
  nguon: NguonAnh;
  ghiChu?: string;
  an: boolean;
  the: The[];
  anh: ImageMetadata[]; // anh[0] là ảnh bìa
};

export const NHAN_NGUON: Record<NguonAnh, string> = {
  'mau-da-lam': 'Mẫu đã làm',
  'anh-tham-khao': 'Ảnh tham khảo',
};

// Ảnh của mọi mẫu, gom theo thư mục. Đuôi viết hoa (IMG_0001.JPG) cũng nhận.
const anhModules = import.meta.glob<{ default: ImageMetadata }>(
  '/src/content/mau/*/*.{jpg,jpeg,png,webp,JPG,JPEG,PNG,WEBP}',
  { eager: true },
);

function anhCuaMau(ma: string): ImageMetadata[] {
  return Object.entries(anhModules)
    .filter(([path]) => path.split('/').at(-2) === ma)
    .sort(([a], [b]) => a.localeCompare(b, 'vi', { numeric: true }))
    .map(([, mod]) => mod.default);
}

function soCuaMa(ma: string) {
  return Number(ma.slice(1));
}

class LoiDuLieu extends Error {
  constructor(message: string) {
    super(`\n\n[Dữ liệu mẫu] ${message}\n`);
  }
}

/** Kiểm tra thư mục: đúng tên mã, có thong-tin.yaml, ảnh đúng định dạng. */
function kiemTraThuMuc() {
  for (const ten of readdirSync(THU_MUC_MAU)) {
    const duongDan = join(THU_MUC_MAU, ten);
    if (!statSync(duongDan).isDirectory()) continue;
    if (!MA_HOP_LE.test(ten)) {
      throw new LoiDuLieu(
        `Thư mục "src/content/mau/${ten}" phải đặt tên theo mã mẫu: chữ N viết hoa và ít nhất 3 chữ số, ví dụ N024.`,
      );
    }
    const files = readdirSync(duongDan);
    if (!files.includes('thong-tin.yaml')) {
      throw new LoiDuLieu(`Mẫu ${ten}: thiếu file thong-tin.yaml trong thư mục.`);
    }
    for (const f of files) {
      const duoi = extname(f).toLowerCase();
      if (DUOI_ANH_KHAC.includes(duoi)) {
        throw new LoiDuLieu(
          `Mẫu ${ten}, ảnh "${f}": định dạng ${duoi} chưa hỗ trợ. Hãy đổi sang JPG, PNG hoặc WebP.`,
        );
      }
    }
  }
}

let cache: Promise<{ nhom: Nhom[]; mau: Mau[] }> | undefined;

async function taiDuLieu() {
  kiemTraThuMuc();

  const nhom: Nhom[] = (await getCollection('nhom'))
    .sort((a, b) => a.data.thu_tu - b.data.thu_tu)
    .map((e) => ({ id: e.id, ten: e.data.ten }));
  const nhomTheoId = new Map(nhom.map((n) => [n.id, n]));

  const mau: Mau[] = (await getCollection('mau')).map((e) => {
    const ma = e.id;
    const anh = anhCuaMau(ma);
    if (anh.length === 0) {
      throw new LoiDuLieu(`Mẫu ${ma}: cần ít nhất một ảnh (JPG, PNG hoặc WebP) trong thư mục.`);
    }
    if (anh.length > ANH_TOI_DA) {
      throw new LoiDuLieu(`Mẫu ${ma}: có ${anh.length} ảnh, tối đa ${ANH_TOI_DA} ảnh mỗi mẫu.`);
    }
    const nhomCuaMau = e.data.nhom.map((id) => {
      const n = nhomTheoId.get(id);
      if (!n) {
        throw new LoiDuLieu(
          `Mẫu ${ma}: nhóm "${id}" không có trong src/content/nhom.yaml. Các nhóm hợp lệ: ${nhom.map((x) => x.id).join(', ')}.`,
        );
      }
      return n;
    });
    return {
      ma,
      ten: e.data.ten,
      nhom: nhomCuaMau,
      nguon: e.data.nguon,
      ghiChu: e.data.ghi_chu || undefined,
      an: e.data.an,
      the: e.data.the,
      anh,
    };
  });

  // Thứ tự: Hot → New → mẫu thường. Trong mỗi bậc, "Mẫu đã làm" trước "Ảnh tham khảo",
  // rồi mẫu đăng mới (mã lớn hơn) trước.
  const bac = (m: Mau) => (m.the.includes('hot') ? 0 : m.the.includes('new') ? 1 : 2);
  const uuTien = (m: Mau) => (m.nguon === 'mau-da-lam' ? 0 : 1);
  mau.sort((a, b) => bac(a) - bac(b) || uuTien(a) - uuTien(b) || soCuaMa(b.ma) - soCuaMa(a.ma));
  return { nhom, mau };
}

export function duLieu() {
  // Khi chạy dev, đọc lại mỗi lần để thấy ngay thay đổi.
  if (import.meta.env.DEV) return taiDuLieu();
  cache ??= taiDuLieu();
  return cache;
}

/** Ghép đường dẫn với base (cần cho GitHub Pages dạng user.github.io/ten-repo/). */
export function link(path = '') {
  const base = import.meta.env.BASE_URL.replace(/\/$/, '');
  const p = path.replace(/^\//, '');
  return `${base}/${p}`;
}
