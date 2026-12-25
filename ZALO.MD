Chào cả lớp 52.01.CNTT.B,

Sáng mai thi Lập trình cơ bản (COMP1010) trên Upcoder rồi. Mọi người nhớ chuẩn bị kỹ phần mềm trước khi tới phòng thi và đọc nhanh hướng dẫn dưới đây để làm bài thật mượt nhé:

1. Chuẩn bị trước khi vào phòng thi (Rất quan trọng!)
- Nhớ tải và cài sẵn goUPCoder (trình duyệt/ứng dụng thi chuyên dụng của Upcoder) đúng phiên bản theo thông báo của khoa/giảng viên, mở thử trước ở nhà xem chạy ổn chưa.
- Nếu Windows Defender hoặc phần mềm diệt virus báo chặn goUPCoder, nhớ cho phép chạy (Allow / thêm vào danh sách ngoại lệ) để sáng mai khỏi luống cuống.
- Chuẩn bị sẵn tài khoản Upcoder, sạc đầy pin laptop (nếu thi máy cá nhân) và đi sớm trước giờ thi 15 phút để ổn định chỗ ngồi.
- Lưu ý quy chế: trong lúc thi trên goUPCoder không tự ý mở tab lạ, không dùng công cụ bên ngoài hay AI để tránh bị hệ thống khóa bài.

2. Cách làm bài & nộp bài trên Upcoder (gõ trực tiếp trên web, không dùng IDE ngoài)
- Bước 1: Mở goUPCoder, đăng nhập tài khoản thi và vào danh sách bài thi (thường có 4 bài).
- Bước 2: Mở từng bài, đọc kỹ yêu cầu Input (dữ liệu vào) và Output (kết quả cần in ra).
- Bước 3: Kéo xuống khung soạn thảo code ngay trên trang web Upcoder, chọn đúng ngôn ngữ C++ và gõ code trực tiếp vào đó (phòng thi không dùng Dev-C++ hay VS Code bên ngoài).
- Bước 4: Tự rà kỹ dấu chấm phẩy ;, cặp ngoặc nhọn { } và phép tính rồi bấm nút Nộp bài (Submit).
- Bước 5: Chờ vài giây xem kết quả. Nếu hiện màu xanh (AC) là ăn trọn điểm bài đó, chuyển sang bài tiếp theo. Nếu chưa xanh thì đọc lỗi, sửa trực tiếp trên khung code web rồi nộp lại (được nộp nhiều lần trong giờ thi).

3. Khung code mẫu (bài nào cũng gõ y chang khung này trước)
#include <iostream>
using namespace std;

int main() {
    // Viết bài làm ở đây
    return 0;
}

4. Mấy lưu ý quan trọng để không mất điểm oan
- KHÔNG in thừa chữ nhắc nhập như "Nhap n:" hay "Ket qua la:" -> Đề kêu in số nào thì in ĐÚNG số đó thôi, không dư khoảng trắng cuối dòng.
- Thấy đề cho số to (hàng triệu, hàng tỷ) thì khai báo long long thay vì int.
- Chia 2 số nguyên muốn ra số thập phân (VD: 5 chia 2 ra 2.5): viết 1.0 * a / b.
- Bài có nhập số rồi mới nhập chữ có dấu cách (họ tên): thêm dòng cin.ignore(); ngay trước getline(cin, s); để không bị mất chữ.
- Bài đề KHÔNG cho trước số lượng N (nhập liên tiếp nhiều dòng): dùng while (cin >> x) để đọc tới hết.
- Dùng hàm toán (sqrt, pow, abs) nhớ thêm #include <cmath>; làm tròn số thập phân nhớ thêm #include <iomanip>.

5. Cách xem thông báo lỗi & đọc trạng thái chấm bài trên Upcoder
- Cách xem chi tiết lỗi: Sau khi bấm Nộp bài, nhìn bảng kết quả / lịch sử nộp bài, bấm trực tiếp vào dòng trạng thái lỗi (CE, WA, RE, TLE) để mở chi tiết:
  + Nếu là CE (Lỗi biên dịch): Đọc dòng báo lỗi tiếng Anh, chú ý con số dòng (VD: line 12: expected ; before...) -> Nhìn đúng dòng đó hoặc dòng ngay phía trên để bổ sung dấu ;, ngoặc } hoặc sửa tên biến gõ sai.
  + Nếu là WA / RE / TLE: Xem số lượng test đã qua (VD: qua 8/10 test) -> Nghĩa là ý tưởng đã gần đúng, chỉ bị dính 1-2 test biên (như n = 0, số âm, tràn số int hoặc dư dấu cách).

- Ý nghĩa từng trạng thái:
  + AC (Xanh): Đúng hoàn toàn, ăn trọn điểm câu đó!
  + CE (Lỗi biên dịch): Code chưa chạy được -> Kiểm tra dấu ;, cặp ngoặc { }, tên biến hoặc thiếu #include.
  + WA (Sai kết quả): Code chạy được nhưng sai đáp án -> Kiểm tra lại công thức, dấu cách/xuống dòng thừa, đổi int sang long long, hoặc thử với n = 0, n = 1, số âm.
  + RE (Lỗi khi chạy): Coi chừng chia cho 0 hoặc mảng khai báo quá nhỏ (nên khai báo dư ra một chút, VD: a[1005]).
  + TLE (Chạy quá lâu): Coi chừng vòng lặp chạy vô hạn không dừng.

6. Link ôn cấp tốc từ số 0 & giải stress
- Kho bài giảng, 5 đề thi thử & 120 bài giải mẫu Upcoder:
https://github.com/remyvnkhiemtruong/fit-documents/tree/main/courses/COMP1010

- Web ôn nhanh từ số 0 + 8 đề Upcoder có code mẫu + Quiz C++ + Cầu nguyện Cây Bao Báp:
https://36-50-134-84.nip.io

Cố lên anh em 52.01.CNTT.B! Cài sẵn goUPCoder, ngủ một giấc cho tỉnh táo, sáng mai bình tĩnh làm bài, nộp phát nào xanh AC phát đó nhé!
