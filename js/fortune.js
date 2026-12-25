/**
 * Lucky Fortune Draw (Rút quẻ mùa thi) for HCMUE 52.01.CNTT.B students.
 */
window.BaobabApp = window.BaobabApp || {};

window.BaobabApp.Fortune = (function () {
  const FORTUNES = [
    { title: 'Đại Cát · Xanh Nguyên Cây Upcoder', text: 'Nộp bài phát ăn 10/10 test case, đứng dậy sớm nhất phòng thi trong ánh mắt ngưỡng mộ của cả lớp.' },
    { title: 'Thượng Cát · Thần Chấm Phẩy Độ', text: 'Gõ 200 dòng C++ không thiếu một dấu ";", bấm F11 compile phát ăn ngay không một dòng lỗi đỏ.' },
    { title: 'Cảnh Báo Bựa · Nhớ cin.ignore()', text: 'Mai có bài chuỗi mà quên cin.ignore() trước getline() là WA khóc không ra tiếng đâu nhé!' },
    { title: 'Đại Cát · long long Cứu Mạng', text: 'Nhờ đổi int sang long long phút chót, bạn thoát nạn tràn số ở test ẩn 10/10 ngoạn mục.' },
    { title: 'Thượng Cát · Vòng Lặp Biết Điểm Dừng', text: 'Mọi vòng for, while đều chạy đúng biên, Upcoder không bao giờ dám báo TLE.' },
    { title: 'Quẻ Cực Phẩm · Trúng Tủ Mảng 2 Chiều', text: 'Đề thi rơi đúng bài ma trận bạn vừa code nháp tối qua, gõ như cái máy.' },
    { title: 'Tiểu Cát · Né Xa Runtime Error', text: 'Khai báo mảng dư thêm 5 phần tử cho chắc ăn, tuyệt đối không chia cho 0.' },
    { title: 'Đại Cát · Không Sai Dấu Trừ Ma Trận', text: 'Cơ sở toán phòng B.111 (cô Lê Thị Huyền): Tính định thức 1 phát ra đúng, không rách giấy nháp.' },
    { title: 'Thượng Cát · Hacker Vẽ Đồ Thị 31/12', text: 'Toán rời rạc phòng B.110 (thầy Trần Quang Huy): Qua gọn Euler & Hamilton rồi tối đi đón Giao thừa!' },
    { title: 'Đại Cát · Thoát Memory Leak Pháp Luật', text: 'VLE Pháp luật đại cương (C.202): Não coder vẫn nhớ trọn điều luật, không cần vẽ flowchart.' },
    { title: 'Thượng Cát · Thấu Hiểu Tâm Lý Loài Người', text: 'VLE Tâm lý học đại cương (C.201): Compiler không báo lỗi, khoanh trắc nghiệm câu nào trúng câu đó!' },
    { title: 'Đại Cát · Cây Bao Báp 1993 Độ', text: 'Sức sống 30 năm từ Angola truyền thẳng vào bộ não, bảo đảm không mọc rễ lại lớp.' },
    { title: 'Thượng Cát · Né Kẹt Xe 280 ADV', text: 'Sáng mai đi thi đường An Dương Vương thông thoáng bất ngờ, không phải bơi qua cổng trường.' },
    { title: 'Cảnh Báo Bựa · Coi Chừng Mất Nỏ Thần', text: 'Học ở 280 An Dương Vương thì giữ kỹ nỏ thần nhé, đừng để trượt điểm chữ ở câu cuối!' },
    { title: 'Tiểu Cát · Thang Máy Không Đau Tim', text: 'Mai bấm thang máy lên phòng thi tới liền, không bị lạc giữa ma trận dãy nhà trường.' },
    { title: 'Đại Cát · Hoàng Tử CNTT Gánh Team', text: 'Mang danh trai CNTT giữa trường Sư phạm, mai thi Upcoder xanh nguyên cây cho uy tín!' },
    { title: 'Đại Cát · Server Upcoder Êm Ru', text: 'Ngày mai Upcoder chạy mượt như lụa, không quay vòng vòng lúc còn 2 phút cuối giờ.' },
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
