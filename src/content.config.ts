import { defineCollection } from 'astro:content';
import { file, glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { parse } from 'yaml';

// Nhóm mẫu: src/content/nhom.yaml (thứ tự trong file = thứ tự trên hàng lọc).
const nhom = defineCollection({
  loader: file('src/content/nhom.yaml', {
    parser: (text) =>
      (parse(text) as Record<string, unknown>[]).map((n, i) => ({ ...n, thu_tu: i })),
  }),
  schema: z.object({
    ten: z.string().trim().min(1, 'Nhóm cần có tên'),
    thu_tu: z.number(),
  }),
});

// Mẫu: mỗi mẫu là một thư mục src/content/mau/<MÃ>/ chứa thong-tin.yaml và ảnh.
// Mã mẫu = tên thư mục (N001, N002, …) → link /mau/N001/ cố định.
const mau = defineCollection({
  loader: glob({
    pattern: '*/thong-tin.yaml',
    base: './src/content/mau',
    generateId: ({ entry }) => entry.split('/')[0],
  }),
  schema: z.object({
    ten: z.string().trim().min(1, 'Thiếu tên mẫu').max(80, 'Tên mẫu tối đa 80 ký tự'),
    nhom: z.array(z.string()).min(1, 'Chọn ít nhất một nhóm'),
    nguon: z.enum(['mau-da-lam', 'anh-tham-khao'], {
      error: 'nguon phải là "mau-da-lam" hoặc "anh-tham-khao"',
    }),
    ghi_chu: z.string().trim().max(300, 'Ghi chú tối đa 300 ký tự').optional(),
    an: z.boolean().default(false),
    // Dùng cho scripts/watermark.mjs: false = không chèn watermark (ảnh có logo TikTok, tiệm khác…).
    watermark: z.boolean({ error: 'watermark phải là true hoặc false' }).default(true),
    // Thẻ nổi bật: hot, new (có thể có cả hai). Bỏ trống = mẫu thường.
    the: z
      .array(z.enum(['hot', 'new'], { error: 'the chỉ nhận "hot" hoặc "new"' }))
      .default([]),
  }),
});

export const collections = { nhom, mau };
