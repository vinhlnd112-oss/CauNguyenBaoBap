# Cầu Nguyện Dưới Cây Bao Báp — Lớp 52.01.CNTT.B (HCMUE)

Không gian gửi gắm ước nguyện học tập, qua môn và bình an dưới tán cây Bao Báp dành cho tập thể lớp **52.01.CNTT.B — Trường Đại học Sư phạm TP.HCM (HCMUE)**.

## Cấu trúc thư mục

```text
BAOBAP/
├── index.html              # Cấu trúc HTML ngữ nghĩa & khung cảnh SVG cây Bao Báp
├── README.md               # Tài liệu dự án
├── assets/
│   └── favicon.svg         # Biểu tượng đèn lồng cây Bao Báp
├── css/
│   ├── theme.css           # Biến màu 3 chế độ (Sáng dịu, Hoàng hôn, Đêm sao), texture & input
│   └── animations.css      # Chuyển động tán lá, đèn lồng đung đưa, đom đóm, chuông & sương đêm
└── js/
    ├── config.js           # Cấu hình Google Apps Script URL, bảng màu & tọa độ nhánh cây
    ├── audio.js            # Tổng hợp âm thanh chuông đồng & chuông gió bằng Web Audio API
    ├── environment.js      # Bầu trời sao, đom đóm & chuyển đổi thời gian trong ngày
    ├── tree-renderer.js    # Vẽ đèn lồng, dải lụa ước nguyện lên cây & popover chi tiết
    ├── api.js              # Đồng bộ dữ liệu với Google Sheets & fallback localStorage
    └── app.js              # Điều phối trạng thái, form gửi lời ước, bộ lọc & thông báo
```

## Tính năng chính

- **Khung cảnh cây Bao Báp & sân trường HCMUE**: Thân cây cổ thụ, rễ bạnh, tán lá nhiều lớp, lá rơi nhẹ, dãy phòng học mái vòm và ghế gỗ sân trường.
- **3 chế độ thời gian**: Sáng dịu, Hoàng hôn, Đêm sao (tự động lưu lựa chọn vào `localStorage`).
- **Đèn lồng & dải lụa ước nguyện**: Mỗi lời chúc được treo trực tiếp lên cành cây với hiệu ứng ánh nến và gió lay.
- **Âm thanh chuông đồng (Web Audio API)**: Tự tổng hợp hòa âm chuông chùa/chuông gió không cần file MP3 ngoài.
- **Đồng bộ Google Sheets**: Kết nối trực tiếp Google Apps Script và tự động fallback sang `localStorage` khi ngoại tuyến.

## Cách chạy

Mở trực tiếp `index.html` trên trình duyệt hoặc chạy qua Live Server / bất kỳ static web server nào:

```bash
npx serve .
```
