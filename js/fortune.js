/**
 * Lucky Fortune Draw (Rút quẻ mùa thi) for HCMUE 52.01.CNTT.B students.
 */
window.BaobabApp = window.BaobabApp || {};

window.BaobabApp.Fortune = (function () {
  const FORTUNES = [
    { title: 'Đại Cát · AC 100% Test Case', text: 'Bài thi Lập trình cơ bản ngày mai nộp phát ăn trọn test case, không dính WA hay TLE.' },
    { title: 'Thượng Cát · Không Quên Chấm Phẩy', text: 'Gõ code mạch lạc, không thiếu dấu chấm phẩy, không sai kiểu dữ liệu int/long long.' },
    { title: 'Đại Cát · Vòng Lặp Dừng Đúng Lúc', text: 'Mọi vòng for, while đều chạy đúng biên, không bị tràn mảng hay lặp vô hạn.' },
    { title: 'Thượng Cát · Đệ Quy Êm Ái', text: 'Hàm gọi gọn gàng, điều kiện dừng rõ ràng, test biên nào cũng qua nhẹ nhàng.' },
    { title: 'Đại Cát · Code Xanh', text: 'Bài thực hành sắp tới chạy mượt ngay lần biên dịch đầu tiên, không dính bug ẩn.' },
    { title: 'Thượng Cát · Trúng Tủ', text: 'Đề thi cuối kỳ rơi đúng phần bạn vừa ôn kỹ tối hôm trước.' },
    { title: 'Trung Cát · Nhớ Backup', text: 'Vận may đang lên, nhưng nhớ Ctrl+S và push code lên GitHub trước giờ nộp bài.' },
    { title: 'Đại Cát · Qua Môn Đẹp', text: 'Môn bạn lo nhất kỳ này sẽ qua nhẹ nhàng hơn bạn nghĩ rất nhiều.' },
    { title: 'Thượng Cát · Nhóm Ăn Ý', text: 'Đồ án nhóm gặp toàn đồng đội gánh team, họp nhanh, nộp bài sớm.' },
    { title: 'Tiểu Cát · Nghỉ Ngơi Đúng Lúc', text: 'Hôm nay đừng thức quá 1 giờ sáng. Ngủ đủ giấc mai đầu óc mới nảy số.' },
    { title: 'Đại Cát · Học Bổng Gọi Tên', text: 'Điểm tổng kết kỳ này có cơ hội chạm ngưỡng đẹp ngoài mong đợi.' },
    { title: 'Thượng Cát · Gặp Quý Nhân', text: 'Bí bài cứ mạnh dạn hỏi bạn trong lớp 52.01.CNTT.B, sẽ có người gỡ giúp ngay.' },
    { title: 'Trung Cát · Bình Tĩnh Là Thắng', text: 'Vào phòng thi đọc kỹ đề hai lượt, tránh mất điểm oan ở mấy câu dễ.' },
    { title: 'Đại Cát · Bảo Vệ Mượt', text: 'Hôm thuyết trình máy chiếu không lỗi, demo không đứng hình, thầy cô gật gù.' },
    { title: 'Thượng Cát · Vía Toán Rời Rạc', text: 'Mấy bài chứng minh khó bỗng nhiên nhìn ra hướng giải gọn gàng.' },
    { title: 'Tiểu Cát · Cà Phê Tỉnh Táo', text: 'Một ly nước mát và 25 phút tập trung sẽ giúp bạn xong việc nhanh gấp đôi.' },
    { title: 'Đại Cát · Vượt Deadline', text: 'Tuần này mọi deadline đều được xử lý gọn gàng trước giờ chốt ít nhất 1 tiếng.' },
    { title: 'Thượng Cát · Mạng Khỏe', text: 'Đăng ký học phần mượt mà, không quay vòng vòng, chọn đúng lịch đẹp.' },
    { title: 'Trung Cát · Chậm Mà Chắc', text: 'Ôn chắc từng chương thay vì học tủ, điểm số sẽ trả công xứng đáng.' }
  ];

  let lastIdx = -1;

  function pickRandom() {
    let idx = Math.floor(Math.random() * FORTUNES.length);
    if (idx === lastIdx) {
      idx = (idx + 1) % FORTUNES.length;
    }
    lastIdx = idx;
    return FORTUNES[idx];
  }

  function open() {
    const modal = document.getElementById('fortune-modal');
    if (!modal) return;
    draw();
    modal.classList.remove('hidden');
    modal.classList.add('flex');
  }

  function draw() {
    const item = pickRandom();
    const titleEl = document.getElementById('fortune-title');
    const textEl = document.getElementById('fortune-text');
    if (titleEl) titleEl.textContent = item.title;
    if (textEl) textEl.textContent = item.text;
    if (window.BaobabApp.Audio) {
      window.BaobabApp.Audio.playChime(698.46);
    }
  }

  function close() {
    const modal = document.getElementById('fortune-modal');
    if (!modal) return;
    modal.classList.add('hidden');
    modal.classList.remove('flex');
  }

  return { open, draw, close };
})();
