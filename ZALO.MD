Chào cả lớp 52.01.CNTT.B,

Sáng mai thi Lập trình cơ bản (COMP1010) trên Upcoder rồi. Ai còn đang rối hoặc chưa rành code lắm thì đọc nhanh mấy gạch đầu dòng siêu dễ hiểu này để vào phòng thi vẫn gom được điểm nhé:

1. Khung code mẫu (bài nào cũng gõ y chang khung này trước)
#include <iostream>
using namespace std;

int main() {
    // Viết bài làm của mình ở đây
    return 0;
}

Lưu ý:
- Đề cho nhập gì thì dùng cin >> ten_bien;
- Đề kêu in ra gì thì dùng cout << ket_qua;
- Cuối MỖI dòng lệnh đều phải có dấu chấm phẩy ;

2. Mấy chỗ rất dễ mất điểm oan (nhớ né!)
- KHÔNG in thêm mấy chữ thừa như "Nhap n:" hay "Ket qua la:". Đề kêu in số nào thì in ĐÚNG số đó thôi.
- Thấy đề cho số to (hàng triệu, hàng tỷ) thì khai báo long long thay vì int để không bị sai số.
- Khi chia 2 số mà muốn ra số thập phân (VD: 5 chia 2 ra 2.5), phải viết 1.0 * a / b (chứ viết a / b máy sẽ chỉ ra 2).
- Nếu bài có nhập số rồi mới nhập chữ có dấu cách (họ tên), nhớ viết thêm dòng cin.ignore(); trước dòng getline(cin, s); để không bị mất chữ.

3. Đọc kết quả khi bấm Nộp bài (Submit) trên Upcoder
- AC (Màu xanh): Đúng hết, ăn trọn điểm câu đó!
- CE (Lỗi biên dịch): Máy không chạy được code -> Kiểm tra lại coi có thiếu dấu chấm phẩy ; hay gõ sai tên biến không.
- WA (Sai kết quả): Code chạy được nhưng ra đáp án chưa đúng -> Kiểm tra lại công thức, dấu cách thừa, hoặc thử với số 0, số âm.
- TLE (Chạy quá lâu): Coi chừng vòng lặp chạy hoài không dừng.

4. Chiến thuật lấy điểm an toàn
- Vào phòng thi đọc hết 4 câu, làm câu dễ nhất trước (thường là câu 1, 2: nhập số, tính tổng/tích, so sánh if-else).
- Chạy thử đúng với ví dụ đề cho rồi hãy bấm Nộp bài.

5. Link ôn cấp tốc từ số 0 (có sẵn code mẫu để đọc hiểu)
- Kho bài giải mẫu & 5 đề thi thử của khoa:
https://github.com/remyvnkhiemtruong/fit-documents/tree/main/courses/COMP1010

- Web ôn nhanh 8 dạng bài hay ra + Quiz trắc nghiệm + Cầu nguyện Cây Bao Báp:
https://36-50-134-84.nip.io

Cố lên anh em 52.01.CNTT.B! Ngủ một giấc cho tỉnh táo, sáng mai bình tĩnh làm bài, qua môn hết nhé!
