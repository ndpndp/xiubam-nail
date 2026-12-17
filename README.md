# Album mẫu nail

Trang web tĩnh để thợ gửi album mẫu nail cho khách bằng một link. Khách xem và lọc mẫu trên điện thoại, mở chi tiết, bấm **Sao chép mẫu** rồi dán vào Zalo cho thợ.

Site không có tài khoản, không có database và không cần đăng nhập. Mỗi mẫu là một thư mục ảnh kèm một file thông tin nằm ngay trong repo. Mỗi khi repo thay đổi, GitHub Pages hoặc Netlify tự build lại và đăng site.

---

## 1. Thêm mẫu mới

Mỗi mẫu là một thư mục trong `src/content/mau/`, đặt tên theo **mã mẫu**:

```
src/content/mau/
  N024/
    thong-tin.yaml   ← tên, nhóm, nhãn, ghi chú
    1.jpg            ← ảnh bìa (file đứng đầu theo tên)
    2.jpg            ← ảnh phụ (không bắt buộc)
```

**Các bước:**
1. Lấy mã kế tiếp. Ví dụ đang có tới `N381` thì mẫu mới là `N382`. Thứ tự trong thư viện: mẫu **HOT** trước, rồi mẫu **NEW**, rồi mẫu thường. Trong mỗi bậc, "Mẫu đã làm" hiện trước "Ảnh tham khảo", rồi mã lớn hơn hiện trước.
2. Tạo thư mục `N024` rồi bỏ ảnh vào:
   - Từ 1 đến 5 ảnh, định dạng JPG, PNG hoặc WebP.
   - Ảnh được sắp theo tên file, file đầu tiên là ảnh bìa. Nên đặt tên `1.jpg`, `2.jpg`…
   - Không cần tự thu nhỏ ảnh, lúc build site tự làm việc đó.
3. Tạo file `thong-tin.yaml` trong thư mục đó:

```yaml
ten: Mắt mèo hồng
nhom: [mat-meo]            # một hoặc nhiều nhóm, ví dụ [mat-meo, dinh-da]
nguon: mau-da-lam          # mau-da-lam = "Mẫu đã làm", anh-tham-khao = "Ảnh tham khảo"
ghi_chu: Đổi được màu nền  # không bắt buộc, xoá dòng nếu không cần
watermark: false           # chỉ thêm khi ảnh có logo TikTok / tiệm khác / đã có watermark Trâm Xíu
the: [new]                 # không bắt buộc: [hot], [new] hoặc [hot, new]
```

4. Chèn watermark "♥ Trâm Xíu" vào ảnh trước khi commit (xem mục dưới).
5. Commit lên nhánh `main`. Khoảng 1–2 phút sau site sẽ cập nhật.

> **Watermark "♥ Trâm Xíu":** trên máy, mở PowerShell trong thư mục project và chạy `npm run watermark`. Lệnh này chèn trái tim trắng và chữ "Trâm Xíu" viết tay, đặt chéo ở góc dưới bên phải, vào **mọi ảnh chưa có watermark**. Nó ghi đè thẳng lên file ảnh, và bỏ qua mẫu có dòng `watermark: false`.
> - Ảnh có logo TikTok, Xiaohongshu (小红书), logo tiệm khác, hoặc đã có sẵn chữ Trâm Xíu: thêm dòng `watermark: false` vào `thong-tin.yaml` **trước khi** chạy lệnh.
> - Ảnh đã chèn rồi sẽ được bỏ qua, nên chạy lại bao nhiêu lần cũng được.
> - Muốn xem trước mà không sửa ảnh: `npm run watermark -- --thu D:\xem-thu N241`.
> - Nhớ giữ lại ảnh gốc chưa có watermark ở chỗ khác, ví dụ `anh-moi/`.
> - Font chữ là Great Vibes (giấy phép OFL), nằm ở `scripts/fonts/`.
>
> Ảnh tải lên trực tiếp trên github.com sẽ **không** tự có watermark. Khi nào dùng máy tính, hãy pull về, chạy `npm run watermark` rồi commit lại.

> **Thêm mẫu ngay trên điện thoại:** mở repo trên github.com bằng trình duyệt, vào `src/content/mau/`, chọn **Add file → Upload files** để tải ảnh lên. Đổi đường dẫn thành `N024/1.jpg` để tạo thư mục mới. Sau đó chọn **Add file → Create new file**, đặt tên `N024/thong-tin.yaml` và dán nội dung như trên.

> **Ảnh iPhone (.HEIC):** site chưa nhận HEIC. Trên iPhone vào **Cài đặt → Camera → Định dạng → Tương thích nhất** để chụp ra JPG. Cũng có thể chia sẻ ảnh qua Zalo hoặc Messenger rồi lưu lại, ảnh lưu về sẽ là JPG.

## 2. Sửa, ẩn và hiện lại mẫu

| Muốn | Làm |
|---|---|
| Đổi tên, nhóm, nhãn, ghi chú | Sửa `thong-tin.yaml`. Mã và link giữ nguyên. |
| Thay ảnh | Thay hoặc xóa file ảnh trong thư mục của mẫu. |
| **Ẩn mẫu** | Thêm dòng `an: true` vào `thong-tin.yaml`. Mẫu biến mất khỏi thư viện, link cũ báo "Mẫu này hiện không có trong thư viện". |
| Hiện lại | Xóa dòng `an: true` (hoặc đổi thành `an: false`). Mẫu dùng lại đúng mã và link cũ. |
| **Gắn thẻ HOT / NEW** | Thêm dòng `the: [hot]`, `the: [new]` hoặc `the: [hot, new]`. Thẻ hiện ở góc trái trên ảnh và cạnh mã mẫu; mẫu có thẻ được đưa lên đầu. |
| Bỏ thẻ | Xóa dòng `the: …`. Mẫu về lại chỗ của mẫu thường. |

⚠️ **Không đổi tên thư mục của mẫu.** Tên thư mục chính là mã mẫu và là link khách đã nhận, ví dụ `…/mau/N024/`.

## 3. Nhóm mẫu và tên hiển thị

- **Nhóm:** sửa `src/content/nhom.yaml`. Thứ tự trong file cũng là thứ tự trên hàng lọc. `id` là phần nằm trong link, viết chữ thường, không dấu, nối bằng dấu gạch ngang.
- **Tên thương hiệu và mô tả:** sửa `src/cai-dat.json`.

## 4. Khi khai báo sai

Nếu khai báo sai, build sẽ dừng và báo lỗi bằng tiếng Việt, chỉ rõ mẫu và trường bị sai. Site đang chạy vẫn giữ bản cũ. Ví dụ:

```
[Dữ liệu mẫu] Mẫu N024: nhóm "mat-meoo" không có trong src/content/nhom.yaml. Các nhóm hợp lệ: don-gian, mat-meo, …
[Dữ liệu mẫu] Mẫu N024, ảnh "IMG_0001.HEIC": định dạng .heic chưa hỗ trợ. Hãy đổi sang JPG, PNG hoặc WebP.
```

Xem lỗi ở tab **Actions** của repo (với GitHub Pages) hoặc mục **Deploys** (với Netlify).

## 5. Đăng site lần đầu

### GitHub Pages
1. Tạo repo trên GitHub rồi đẩy code lên nhánh `main`.
2. Trong repo vào **Settings → Pages → Build and deployment → Source**, chọn **GitHub Actions**.
3. Workflow `.github/workflows/deploy.yml` sẽ tự chạy. Link site có dạng `https://<tài-khoản>.github.io/<tên-repo>/`.

### Netlify
1. Vào [app.netlify.com](https://app.netlify.com), chọn **Add new site → Import an existing project**, rồi chọn repo GitHub.
2. Netlify tự đọc `netlify.toml`, không cần chỉnh gì thêm. Link có dạng `https://<tên>.netlify.app/`, có thể gắn tên miền riêng sau.

Chỉ cần chọn **một** trong hai nơi.

## 6. Chạy thử trên máy

```powershell
npm install
npm run dev       # http://localhost:4321, sửa mẫu là thấy ngay
npm run build     # build ra thư mục dist/
npm run preview   # xem bản build
```

## Dữ liệu hiện có

- Có 379 mẫu (`N001`–`N381`, đã xoá `N095`, `N096`; mẫu mới đánh tiếp từ `N382`, không dùng lại mã đã xoá), chia vào 9 nhóm. `N001`–`N240` nhập từ `anh-moi/nail`, `N241`–`N243` thêm tay, `N244`–`N381` nhập từ `anh-moi/moi` (đều là ảnh tham khảo, `watermark: false`, gắn thẻ NEW). Thẻ HOT: N356, N355, N352, N327, N324, N315, N255. Mẫu có watermark Trâm Xíu được để nhãn "Mẫu đã làm"; ảnh mang watermark tiệm khác là "Ảnh tham khảo".
- `anh-moi/bang-doi-chieu.json` ghi mã mẫu ứng với file ảnh gốc nào, để tra khi cần sửa.
- Thư mục `anh-moi/` không được đưa lên git (đã thêm vào `.gitignore`).
