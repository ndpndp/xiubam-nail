// @ts-check
import { defineConfig } from 'astro/config';
import { readdirSync, readFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

// Địa chỉ site và đường dẫn gốc được truyền lúc build:
//  - GitHub Pages: workflow .github/workflows/deploy.yml tự điền SITE_URL và BASE_PATH.
//  - Netlify: tự có biến URL.
//  - Máy cá nhân: để trống là được.
const site = process.env.SITE_URL || process.env.URL || undefined;
const base = process.env.BASE_PATH || '/';

/**
 * Sau khi build, xoá ảnh trong _astro/ mà không trang nào dùng tới
 * (ví dụ ảnh gốc của mẫu đã ẩn) để ảnh đó không bị đăng công khai.
 * @returns {import('astro').AstroIntegration}
 */
function xoaAnhKhongDung() {
  return {
    name: 'xoa-anh-khong-dung',
    hooks: {
      'astro:build:done': ({ dir, logger }) => {
        const out = fileURLToPath(dir);
        const assets = join(out, '_astro');
        /** @type {string[]} */
        const pages = [];
        (function walk(d) {
          for (const e of readdirSync(d, { withFileTypes: true })) {
            const p = join(d, e.name);
            if (e.isDirectory()) walk(p);
            else if (/\.(html|css)$/.test(e.name)) pages.push(readFileSync(p, 'utf8'));
          }
        })(out);
        const all = pages.join('\n');
        let removed = 0;
        for (const f of readdirSync(assets)) {
          if (/\.(jpe?g|png|webp)$/i.test(f) && !all.includes(f)) {
            rmSync(join(assets, f));
            removed++;
          }
        }
        if (removed) logger.info(`Đã xoá ${removed} ảnh không dùng tới (vd. ảnh của mẫu đang ẩn).`);
      },
    },
  };
}

export default defineConfig({
  site,
  base,
  trailingSlash: 'always',
  build: { format: 'directory' },
  integrations: [xoaAnhKhongDung()],
});
