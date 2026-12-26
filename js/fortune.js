/**
 * Lucky Fortune Draw (Rút quẻ mùa thi) for HCMUE 52.01.CNTT.B students.
 */
window.BaobabApp = window.BaobabApp || {};

window.BaobabApp.Fortune = (function () {
  const FORTUNES = [
    { title: 'Đại Cát · Không Sai Dấu Trừ Ma Trận', text: 'Cơ sở toán phòng B.111: Tính định thức 1 phát ra đúng, không rách giấy nháp, biến đổi Gauss mượt như lụa.' },
    { title: 'Thượng Cát · Casio fx-580 Độ', text: 'Bấm Casio kiểm tra nghiệm hệ phương trình phát nào khớp phát đó, không bị hiện Math ERROR lúc gấp.' },
    { title: 'Cảnh Báo Bựa · Cẩn Thận Dòng Cuối', text: 'Làm bài ma trận nhớ kiểm tra lại dấu trừ dòng cuối cùng, đừng để mất trọn câu chỉ vì một dấu âm nhé!' },
    { title: 'Thượng Cát · Hacker Vẽ Đồ Thị 31/12', text: 'Toán rời rạc phòng B.110: Qua gọn Euler & Hamilton chiều 31/12 rồi tối đi đón Giao thừa cực cháy!' },
    { title: 'Đại Cát · Bảng Chân Trị TRUE 100%', text: 'Không bao giờ nhầm phép kéo theo (p → q) với tương đương, 16 dòng bảng chân trị đúng sạch không lệch 1 bit.' },
    { title: 'Thượng Cát · Tổ Hợp Không Sót Ca Nào', text: 'Mấy bài đếm tổ hợp và chỉnh hợp bỗng nhiên nhìn ra quy luật ngay trong 30 giây, không đếm trùng hay thiếu.' },
    { title: 'Đại Cát · Wifi VLE Full Vạch', text: 'Phòng C.201 & C.202: Server vle.hcmue.edu.vn chạy êm ru, bấm Nộp bài phát ăn ngay không quay vòng tròn.' },
    { title: 'Thượng Cát · Thấu Hiểu Tâm Lý Loài Người', text: 'VLE Tâm lý học đại cương (C.201): Trực giác bật tối đa, phân vân giữa hai đáp án khoanh đúng ngay câu ăn điểm!' },
    { title: 'Đại Cát · Thoát Memory Leak Pháp Luật', text: 'VLE Pháp luật đại cương (C.202): Não coder vẫn nhớ trọn điều luật và phân tích tình huống sắc bén như luật sư.' },
    { title: 'Quẻ Cực Phẩm · Chốt Sổ Về Ăn Tết', text: 'Toàn bộ 4 môn thi cuối HK1 đều qua đẹp trên mong đợi, nhẹ gánh xách balo về nhà ăn Tết cực ngon.' },
    { title: 'Đại Cát · Cây Bao Báp 1993 Độ', text: 'Sức sống hơn 30 năm từ Angola truyền thẳng vào bộ não, bảo đảm không mọc rễ lại lớp.' },
    { title: 'Thượng Cát · Né Kẹt Xe 280 ADV', text: 'Sáng đi thi đường An Dương Vương thông thoáng bất ngờ, vào phòng B.111 sớm thong thả uống nước.' },
    { title: 'Cảnh Báo Bựa · Coi Chừng Mất Nỏ Thần', text: 'Học ở 280 An Dương Vương thì giữ kỹ nỏ thần nhé, đừng để trượt điểm chữ ở câu cuối!' },
    { title: 'Tiểu Cát · Thang Máy Không Đau Tim', text: 'Đi thi bấm thang máy lên phòng tới liền, không bị lạc giữa ma trận dãy nhà trường.' },
    { title: 'Thượng Cát · Trúng Tủ', text: 'Đề thi cuối kỳ rơi đúng phần bạn vừa ôn kỹ tối hôm trước.' },
    { title: 'Đại Cát · Né Kiếp Nạn 5.4', text: 'Ở HCMUE 5.5 mới qua môn — quẻ này bảo kê bạn vượt mốc 5.5 dễ như trở bàn tay, tuyệt đối không dính 5.4 đau tim!' },
    { title: 'Đại Cát · Qua Môn Đẹp', text: 'Môn bạn lo nhất kỳ này sẽ qua nhẹ nhàng trên 5.5, thậm chí chạm B+ ngoài mong đợi.' },
    { title: 'Tiểu Cát · Nghỉ Ngơi Đúng Lúc', text: 'Hôm nay đừng thức quá 1 giờ sáng. Ngủ đủ giấc mai đầu óc mới nảy số.' },
    { title: 'Đại Cát · Học Bổng Gọi Tên', text: 'Điểm tổng kết kỳ này có cơ hội chạm ngưỡng đẹp ngoài mong đợi.' },
    { title: 'Thượng Cát · Gặp Quý Nhân', text: 'Bí bài cứ mạnh dạn hỏi bạn trong lớp 52.01.CNTT.B, sẽ có người gỡ giúp ngay.' },
    { title: 'Trung Cát · Bình Tĩnh Là Thắng', text: 'Vào phòng thi đọc kỹ đề hai lượt, tránh mất điểm oan ở mấy câu dễ.' },
    { title: 'Tiểu Cát · Bò Bía Nước Mía 280 ADV', text: 'Một ly nước mát và 25 phút tập trung sẽ giúp bạn ôn xong chương khó nhanh gấp đôi.' },
    { title: 'Trung Cát · Chậm Mà Chắc', text: 'Ôn chắc từng dạng thay vì học tủ, điểm số sẽ trả công xứng đáng.' }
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
