/**
 * COMP1010 (Lập trình cơ bản - FIT HCMUE) Complete Upcoder Exam Prep Suite:
 * 1. Từ số 0 (Zero-to-Hero C++ + Hướng dẫn dùng web Upcoder & đọc lỗi CE/WA)
 * 2. 5 Đề thi thử chính thức (20 bài UEC_101 -> UEC_120: link nộp trực tiếp + xem code giải live từ fit-documents)
 * 3. 8 Dạng bài kinh điển (Đề, Input/Output, Bẫy test ẩn, Code C++ gọn sạch, đánh dấu tiến độ)
 * 4. Bắt lỗi Code C++ (Game luyện soi lỗi bằng mắt khi không có IDE)
 * 5. Quiz 15 câu trắc nghiệm COMP1010 & Upcoder
 * 6. Lý thuyết 8 chương + Bảng lỗi chấm bài
 */
window.BaobabApp = window.BaobabApp || {};

window.BaobabApp.Study = (function () {
  const DONE_KEY = 'baobab_study_done_v1';
  const MOCK_DONE_KEY = 'baobab_mock_done_v1';
  const RAW_CODE_BASE =
    'https://raw.githubusercontent.com/remyvnkhiemtruong/fit-documents/main/courses/COMP1010/bai-tap/upcoder-solutions/code';

  const ZERO_TO_HERO = [
    {
      title: 'Bước 1: Khung code bắt buộc (Bài nào cũng gõ y chang)',
      code: `#include <iostream>
using namespace std;

int main() {
    // 1. Khai báo biến
    // 2. Nhập bằng cin >>
    // 3. Tính toán
    // 4. In bằng cout <<
    return 0;
}`,
      note: 'Cuối MỖI dòng lệnh phải có dấu chấm phẩy ; — TUYỆT ĐỐI không in chữ thừa như "Nhap n:" hay "Ket qua:".'
    },
    {
      title: 'Bước 2: Nhập số, tính toán & ép kiểu thập phân',
      code: `long long a, b;
cin >> a >> b;
cout << a + b << "\\n";
cout << 1.0 * a / b << "\\n";`,
      note: 'Đề cho số lớn (hàng triệu, hàng tỷ) → luôn dùng long long. Chia ra số thập phân → nhân 1.0 trước.'
    },
    {
      title: 'Bước 3: Rẽ nhánh if - else & Vòng lặp for / while',
      code: `int n;
cin >> n;
long long tong = 0;
for (int i = 1; i <= n; i++) {
    if (i % 2 == 0) tong += i;
}
cout << tong;`,
      note: 'So sánh bằng dùng 2 dấu == (đừng viết nhầm 1 dấu =). Chia lấy dư dùng dấu %.'
    },
    {
      title: 'Bước 4: Đọc thông báo lỗi CE trên web Upcoder (không có IDE)',
      code: `// Ví dụ Upcoder báo:
// error: expected ';' before 'return'  -> Thiếu dấu ; ở dòng ngay phía trên!
// error: 'sum' was not declared        -> Chưa khai báo biến sum hoặc gõ sai chính tả!
// error: 'setprecision' was not declared -> Thiếu #include <iomanip> (hoặc dùng #include <bits/stdc++.h>)`,
      note: 'Bấm trực tiếp vào trạng thái lỗi màu đỏ (CE) trong lịch sử nộp bài để xem chính xác số dòng bị lỗi.'
    }
  ];

  const MOCK_EXAMS = [
    {
      name: 'Đề thi thử 1',
      items: [
        { code: 'UEC_101', title: 'Cặp số lớn nhất', level: 'TB', url: 'https://test.upcoder.xyz/index.php/problems/submit/4544/2e349634493c9a460ccd69e8f410a207/C%E1%BA%B7p_s%E1%BB%91_l%E1%BB%9Bn_nh%E1%BA%A5t' },
        { code: 'UEC_102', title: 'Ký tự lớn nhất', level: 'Dễ', url: 'https://test.upcoder.xyz/index.php/problems/submit/4545/83961f05ab946741cacd45a47637a4c6/K%C3%BD_t%E1%BB%B1_l%E1%BB%9Bn_nh%E1%BA%A5t' },
        { code: 'UEC_103', title: 'Đếm cặp điểm (struct)', level: 'TB', url: 'https://test.upcoder.xyz/index.php/problems/submit/4546/1225e4c2c1d9f0b9980cc3473953fdf3/%C4%90%E1%BA%BFm_c%E1%BA%B7p_%C4%91i%E1%BB%83m' },
        { code: 'UEC_104', title: 'Chỉ số BMI', level: 'TB', url: 'https://test.upcoder.xyz/index.php/problems/submit/4547/591658cd2242207d5f5509d843748fba/Ch%E1%BB%89_s%E1%BB%91_BMI' }
      ]
    },
    {
      name: 'Đề thi thử 2',
      items: [
        { code: 'UEC_105', title: 'Tích các số', level: 'TB', url: 'https://test.upcoder.xyz/index.php/problems/submit/4549/a06d669bbfff4296d2b6eb30fc8aeea7/T%C3%ADch_c%C3%A1c_s%E1%BB%91' },
        { code: 'UEC_106', title: 'Xuất dãy số', level: 'Khó', url: 'https://test.upcoder.xyz/index.php/problems/submit/4550/4621613e88ed0913fd9b40c4e0fb38c6/Xu%E1%BA%A5t_d%C3%A3y_s%E1%BB%91' },
        { code: 'UEC_107', title: 'Đếm phần tử', level: 'Rất khó', url: 'https://test.upcoder.xyz/index.php/problems/submit/4551/23df4e94d4f8e045fd924ad7040273a9/%C4%90%E1%BA%BFm_ph%E1%BA%A7n_t%E1%BB%AD' },
        { code: 'UEC_108', title: 'Danh sách phân số (struct)', level: 'TB', url: 'https://test.upcoder.xyz/index.php/problems/submit/4552/29a672c107cf29080fc6ae2dabf42e40/Danh_s%C3%A1ch_ph%C3%A2n_s%E1%BB%91' }
      ]
    },
    {
      name: 'Đề thi thử 3',
      items: [
        { code: 'UEC_109', title: 'Tổng chữ số', level: 'TB', url: 'https://test.upcoder.xyz/index.php/problems/submit/4555/1af848bd141eb6f653659ced583b28f5/T%E1%BB%95ng_ch%E1%BB%AF_s%E1%BB%91' },
        { code: 'UEC_110', title: 'Tổng ký tự chữ số', level: 'TB', url: 'https://test.upcoder.xyz/index.php/problems/submit/4556/14dab966a0bcd637bc24c0ccf41a0d39/T%E1%BB%95ng_k%C3%BD_t%E1%BB%B1_ch%E1%BB%AF_s%E1%BB%91' },
        { code: 'UEC_111', title: 'Tổng chia hết', level: 'TB', url: 'https://test.upcoder.xyz/index.php/problems/submit/4557/12f5efd25e71a4b6f0270752194dcb29/T%E1%BB%95ng_chia_h%E1%BA%BFt' },
        { code: 'UEC_112', title: 'Tạo số nguyên tố', level: 'TB', url: 'https://test.upcoder.xyz/index.php/problems/submit/4558/58f151702b78505d021fde8ace13075c/T%E1%BA%A1o_s%E1%BB%91_nguy%C3%AAn_t%E1%BB%91' }
      ]
    },
    {
      name: 'Đề thi thử 4',
      items: [
        { code: 'UEC_113', title: 'Lũy thừa của 2', level: 'TB', url: 'https://test.upcoder.xyz/index.php/problems/submit/4559/f815f5fff25b5bbff215ce537d04c58d/L%C5%A9y_th%E1%BB%ABa_c%E1%BB%A7a_2' },
        { code: 'UEC_114', title: 'Số thuần nguyên tố', level: 'Khó', url: 'https://test.upcoder.xyz/index.php/problems/submit/4560/fc3899effad273417be75a5eb762fe27/S%E1%BB%91_thu%E1%BA%A7n_nguy%C3%AAn_t%E1%BB%91' },
        { code: 'UEC_115', title: 'Lãi suất ngân hàng', level: 'Khó', url: 'https://test.upcoder.xyz/index.php/problems/submit/4561/66df67e58bf20db26e81922d51706570/L%C3%A3i_xu%E1%BA%A5t_ng%C3%A2n_h%C3%A0ng' },
        { code: 'UEC_116', title: 'Số cặp bằng nhau', level: 'Khó', url: 'https://test.upcoder.xyz/index.php/problems/submit/4562/c0d3fce581a1c0c63be89199a2c512ce/S%E1%BB%91_c%E1%BA%B7p_b%E1%BA%B1ng_nhau' }
      ]
    },
    {
      name: 'Đề thi thử 5',
      items: [
        { code: 'UEC_117', title: 'Số lượng chữ số', level: 'Khó', url: 'https://test.upcoder.xyz/index.php/problems/submit/4563/5f639d438e46821a627a625fcae4ecb8/S%E1%BB%91_l%C6%B0%E1%BB%A3ng_ch%E1%BB%AF_s%E1%BB%91' },
        { code: 'UEC_118', title: 'Dự báo thời tiết', level: 'TB', url: 'https://test.upcoder.xyz/index.php/problems/submit/4564/db2629fa66e3fe30e29df860c194e851/D%E1%BB%B1_b%C3%A1o_th%E1%BB%9Di_ti%E1%BA%BFt' },
        { code: 'UEC_119', title: 'Số may mắn', level: 'Khó', url: 'https://test.upcoder.xyz/index.php/problems/submit/4565/8b531d93e3c26dd335d1bd6b05cbc42a/S%E1%BB%91_may_m%E1%BA%AFn' },
        { code: 'UEC_120', title: 'Đi tìm số Catalan', level: 'Rất khó', url: 'https://test.upcoder.xyz/index.php/problems/submit/4567/59e1e79e6287ab0b184d7866f9a08602/%C4%90i_t%C3%ACm_s%E1%BB%91_Catalan' }
      ]
    }
  ];

  const READING_TOPICS = [
    {
      title: 'Chương 1–3: Nhập xuất, Kiểu dữ liệu & Tránh tràn số',
      points: [
        'int chứa từ -2.14×10⁹ đến 2.14×10⁹. Hễ đề có N ≥ 10⁹ hoặc tổng/tích lớn → dùng long long.',
        'Chia 2 số nguyên (5 / 2) ra 2. Muốn chia ra thập phân: 1.0 * a / b.',
        'In số thực cố định 2 chữ số thập phân: cout << fixed << setprecision(2) << ans;',
        'Đọc liên tiếp tới hết file (khi không cho trước N): while (cin >> x) { ... }'
      ]
    },
    {
      title: 'Chương 4–5: Rẽ nhánh & Vòng lặp',
      points: [
        'Không nhầm phép gán (=) với so sánh bằng (==) trong điều kiện if.',
        'Trong switch-case luôn có break; cuối mỗi nhánh.',
        'Tách chữ số bằng while (n > 0) nhớ xử lý riêng khi n == 0.'
      ]
    },
    {
      title: 'Chương 6: Hàm (Tham trị vs Tham chiếu &)',
      points: [
        'void f(int x): tham trị — sửa x trong hàm KHÔNG đổi biến ngoài.',
        'void f(int &x): tham chiếu — sửa x trong hàm ĐỔI trực tiếp biến ngoài (swap, cập nhật kết quả).',
        'Mảng truyền vào hàm mặc định đã thay đổi trực tiếp phần tử gốc.'
      ]
    },
    {
      title: 'Chương 7: Mảng 1D, Ma trận 2D & Chuỗi (string)',
      points: [
        'Khai báo mảng dư thêm vài ô (a[1005]), chỉ số hợp lệ chạy từ 0 đến n - 1.',
        'Ma trận vuông n×n: đường chéo chính i == j; đường chéo phụ i + j == n - 1.',
        'Chuỗi có dấu cách: gọi cin.ignore(); trước getline(cin, s); nếu ngay trước đó có cin >>.'
      ]
    },
    {
      title: 'Chương 8: Kiểu cấu trúc (struct) — Rất hay ra câu 3–4',
      points: [
        'Khai báo struct Diem { double x, y; }; hoặc struct PhanSo { long long tu, mau; }; (nhớ dấu ; sau ngoặc nhọn đóng!).',
        'Khai báo mảng cấu trúc: PhanSo a[105]; — truy cập trường bằng dấu chấm: a[i].tu, a[i].mau.',
        'Rút gọn phân số: chia cả tử và mẫu cho gcd(tu, mau).'
      ]
    },
    {
      title: 'Bảng lỗi chấm bài Upcoder (AC · WA · CE · RE · TLE · MLE)',
      points: [
        'AC: Đúng toàn bộ test — ăn trọn điểm.',
        'CE (Lỗi biên dịch): Thiếu ;, thiếu ngoặc }, thiếu #include, hoặc dùng cú pháp C++ quá mới trên trình chấm cũ.',
        'WA (Sai kết quả): In thừa chữ "Nhap n:", dư dấu cách cuối dòng, tràn int, hoặc sai test biên (n = 0, số âm).',
        'RE (Lỗi lúc chạy): Chia cho 0, truy cập ngoài mảng a[n], tràn stack đệ quy.',
        'TLE / MLE: Vòng lặp vô hạn, thuật toán O(n²) quá chậm (số nguyên tố nhớ i * i <= n), hoặc khai báo mảng quá to.'
      ]
    }
  ];

  const UPCODER_PROBLEMS = [
    {
      id: 'p1',
      level: 'Dễ · Số học',
      title: 'Bài 1: Đếm & tính tổng số nguyên tố trong đoạn [L, R]',
      desc: 'Cho 2 số nguyên dương L, R (1 ≤ L ≤ R ≤ 10⁶). In ra số lượng và tổng các số nguyên tố thuộc đoạn [L, R].',
      sampleIn: '1 10',
      sampleOut: '4 17',
      trap: 'L có thể bằng 1 (1 KHÔNG phải số nguyên tố) và tổng các số nguyên tố tới 10⁶ vượt kiểu int → phải dùng long long cho biến sum.',
      code: `#include <bits/stdc++.h>
using namespace std;

bool isPrime(long long n) {
    if (n < 2) return false;
    for (long long i = 2; i * i <= n; ++i)
        if (n % i == 0) return false;
    return true;
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    long long L, R, cnt = 0, sum = 0;
    cin >> L >> R;
    for (long long x = L; x <= R; ++x) {
        if (isPrime(x)) {
            cnt++;
            sum += x;
        }
    }
    cout << cnt << " " << sum << "\\n";
    return 0;
}`
    },
    {
      id: 'p2',
      level: 'TB · Mảng 1D',
      title: 'Bài 2: Tìm giá trị lớn thứ nhì (Second Max) trong mảng',
      desc: 'Cho mảng N số nguyên (1 ≤ N ≤ 10⁵, |a[i]| ≤ 10⁹). Tìm số lớn thứ nhì khác giá trị lớn nhất. Nếu không tồn tại in -1.',
      sampleIn: '5\n4 9 2 9 7',
      sampleOut: '7',
      trap: 'Mảng có thể toàn số âm (không khởi tạo max = 0, dùng LLONG_MIN) hoặc tất cả phần tử bằng nhau (in -1).',
      code: `#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    cin >> n;
    long long mx1 = LLONG_MIN, mx2 = LLONG_MIN;
    for (int i = 0; i < n; ++i) {
        long long x; cin >> x;
        if (x > mx1) {
            mx2 = mx1;
            mx1 = x;
        } else if (x < mx1 && x > mx2) {
            mx2 = x;
        }
    }
    if (mx2 == LLONG_MIN) cout << -1 << "\\n";
    else cout << mx2 << "\\n";
    return 0;
}`
    },
    {
      id: 'p3',
      level: 'TB · Ma trận 2D',
      title: 'Bài 3: Tổng đường chéo chính & đường chéo phụ ma trận vuông',
      desc: 'Cho ma trận vuông N×N (1 ≤ N ≤ 100). Tính tổng các phần tử trên đường chéo chính và đường chéo phụ.',
      sampleIn: '3\n1 2 3\n4 5 6\n7 8 9',
      sampleOut: '15 15',
      trap: 'Nếu đề yêu cầu tổng hợp nhất hai đường chéo (không tính trùng tâm khi N lẻ), nhớ trừ lại a[n/2][n/2] một lần.',
      code: `#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    cin >> n;
    long long mainDiag = 0, subDiag = 0;
    for (int i = 0; i < n; ++i) {
        for (int j = 0; j < n; ++j) {
            long long x; cin >> x;
            if (i == j) mainDiag += x;
            if (i + j == n - 1) subDiag += x;
        }
    }
    cout << mainDiag << " " << subDiag << "\\n";
    return 0;
}`
    },
    {
      id: 'p4',
      level: 'TB · Chuỗi',
      title: 'Bài 4: Chuẩn hóa họ tên & Đếm số từ trong chuỗi',
      desc: 'Nhập một dòng họ tên có thể chứa nhiều khoảng trắng thừa và chữ hoa/thường lộn xộn. In ra số từ và chuỗi đã chuẩn hóa.',
      sampleIn: '   nGuyEn   khAnh   dUy  ',
      sampleOut: '3\nNguyen Khanh Duy',
      trap: 'Không in dư khoảng trắng ở cuối dòng Output (Upcoder chấm WA nếu thừa dấu cách cuối!).',
      code: `#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    string s;
    getline(cin, s);
    stringstream ss(s);
    vector<string> words;
    string w;
    while (ss >> w) {
        for (char &c : w) c = tolower(c);
        w[0] = toupper(w[0]);
        words.push_back(w);
    }
    cout << words.size() << "\\n";
    for (size_t i = 0; i < words.size(); ++i) {
        if (i > 0) cout << " ";
        cout << words[i];
    }
    cout << "\\n";
    return 0;
}`
    },
    {
      id: 'p5',
      level: 'Dễ · Chuỗi / Số',
      title: 'Bài 5: Kiểm tra số đối xứng (Palindrome)',
      desc: 'Cho số nguyên dương N có thể tới 1000 chữ số. Kiểm tra N có phải số đối xứng không (in YES / NO).',
      sampleIn: '1234321',
      sampleOut: 'YES',
      trap: 'Số tới 1000 chữ số không lưu được bằng long long → Đọc trực tiếp bằng string rồi đảo ngược so sánh!',
      code: `#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    string s;
    cin >> s;
    string rev = s;
    reverse(rev.begin(), rev.end());
    cout << (s == rev ? "YES" : "NO") << "\\n";
    return 0;
}`
    },
    {
      id: 'p6',
      level: 'Dễ · Hàm & Số học',
      title: 'Bài 6: Tìm UCLN & BCNN của nhiều cặp số (đọc tới EOF)',
      desc: 'Mỗi dòng gồm 2 số nguyên dương a, b (1 ≤ a, b ≤ 10⁹). In ra UCLN và BCNN của từng cặp.',
      sampleIn: '12 18\n7 5',
      sampleOut: '6 36\n1 35',
      trap: 'Tính a * b trước rồi chia gcd sẽ bị tràn long long nếu a, b ~ 10⁹ → Luôn viết (a / g) * b.',
      code: `#include <bits/stdc++.h>
using namespace std;

long long getGcd(long long a, long long b) {
    while (b != 0) {
        long long r = a % b;
        a = b;
        b = r;
    }
    return a;
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    long long a, b;
    while (cin >> a >> b) {
        long long g = getGcd(a, b);
        long long lcm = (a / g) * b;
        cout << g << " " << lcm << "\\n";
    }
    return 0;
}`
    },
    {
      id: 'p7',
      level: 'Dễ · Vòng lặp while',
      title: 'Bài 7: Đếm chữ số, tổng chữ số & chữ số lớn nhất của N',
      desc: 'Cho số nguyên không âm N (0 ≤ N ≤ 10¹⁸). In ra số lượng chữ số, tổng các chữ số và chữ số lớn nhất của N.',
      sampleIn: '5092',
      sampleOut: '4 16 9',
      trap: 'Khi N = 0, vòng lặp while (n > 0) sẽ KHÔNG chạy → Phải xử lý riêng trường hợp n == 0 (in 1 0 0)!',
      code: `#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    long long n;
    cin >> n;
    if (n == 0) {
        cout << "1 0 0\\n";
        return 0;
    }
    int cnt = 0, sum = 0, mx = 0;
    while (n > 0) {
        int d = n % 10;
        cnt++;
        sum += d;
        if (d > mx) mx = d;
        n /= 10;
    }
    cout << cnt << " " << sum << " " << mx << "\\n";
    return 0;
}`
    },
    {
      id: 'p8',
      level: 'Khá · Struct & Sắp xếp',
      title: 'Bài 8: Struct Sinh viên — Sắp xếp giảm dần theo điểm TB',
      desc: 'Nhập N sinh viên gồm: họ tên (có dấu cách) và điểm TB. Sắp xếp danh sách giảm dần theo điểm TB và in ra.',
      sampleIn: '2\nNguyen Van A\n7.5\nTran Thi B\n8.8',
      sampleOut: 'Tran Thi B 8.80\nNguyen Van A 7.50',
      trap: 'Nhớ dấu ; sau ngoặc đóng struct và gọi cin.ignore() TRƯỚC mỗi lần getline(cin, ds[i].ten)!',
      code: `#include <bits/stdc++.h>
using namespace std;

struct SinhVien {
    string ten;
    double dtb;
};

bool cmp(SinhVien a, SinhVien b) {
    return a.dtb > b.dtb;
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    cin >> n;
    SinhVien ds[105];
    for (int i = 0; i < n; ++i) {
        cin.ignore();
        getline(cin, ds[i].ten);
        cin >> ds[i].dtb;
    }
    sort(ds, ds + n, cmp);
    cout << fixed << setprecision(2);
    for (int i = 0; i < n; ++i) {
        cout << ds[i].ten << " " << ds[i].dtb << "\\n";
    }
    return 0;
}`
    }
  ];

  // Interactive "Spot the Bug by Eye" game (crucial when coding directly on Upcoder web editor!)
  const BUG_CHALLENGES = [
    {
      title: 'Soi lỗi #1: Nhập số rồi nhập họ tên',
      lines: [
        'int n;',
        'cin >> n;',
        'string ten;',
        'getline(cin, ten);',
        'cout << ten;'
      ],
      bugLine: 3,
      reason: 'Thiếu cin.ignore(); trước getline(cin, ten); nên ký tự Enter sau cin >> n làm trôi lệnh, ten bị rỗng!'
    },
    {
      title: 'Soi lỗi #2: Kiểm tra số chẵn',
      lines: [
        'int n;',
        'cin >> n;',
        'if (n % 2 = 0)',
        '    cout << "CHAN";',
        'else cout << "LE";'
      ],
      bugLine: 2,
      reason: 'Viết nhầm 1 dấu bằng (=) phép gán thay vì 2 dấu bằng (==) phép so sánh → Báo lỗi CE ngay!'
    },
    {
      title: 'Soi lỗi #3: Khai báo Struct PhanSo',
      lines: [
        'struct PhanSo {',
        '    int tu, mau;',
        '}',
        'int main() {',
        '    PhanSo p;'
      ],
      bugLine: 2,
      reason: 'Thiếu dấu chấm phẩy ; sau dấu ngoặc nhọn đóng của struct → Phải là }; mới không bị CE!'
    },
    {
      title: 'Soi lỗi #4: Tính trung bình cộng 2 số nguyên',
      lines: [
        'int a, b;',
        'cin >> a >> b;',
        'double tb = (a + b) / 2;',
        'cout << fixed << setprecision(1) << tb;',
        'return 0;'
      ],
      bugLine: 2,
      reason: '(a + b) / 2 là chia số nguyên (VD: 5 / 2 = 2 thay vì 2.5) → Phải viết (a + b) / 2.0!'
    },
    {
      title: 'Soi lỗi #5: Duyệt mảng N phần tử',
      lines: [
        'int n, a[100];',
        'cin >> n;',
        'for (int i = 0; i <= n; i++)',
        '    cin >> a[i];',
        'cout << a[0];'
      ],
      bugLine: 2,
      reason: 'Mảng n phần tử chỉ có chỉ số từ 0 đến n - 1 → Viết i <= n bị dư 1 phần tử (đúng là i < n)!'
    },
    {
      title: 'Soi lỗi #6: In kết quả lên Upcoder',
      lines: [
        'long long a, b;',
        'cin >> a >> b;',
        'cout << "Tong la: " << a + b;',
        'return 0;'
      ],
      bugLine: 2,
      reason: 'Upcoder chấm tự động từng ký tự — in thừa chữ "Tong la: " sẽ bị chấm WA (Wrong Answer) ngay!'
    }
  ];

  const QUIZ_QUESTIONS = [
    {
      q: 'Kết quả in ra của đoạn lệnh: int a = 5, b = 2; cout << a / b;',
      opts: ['2.5', '2', '3', 'Lỗi biên dịch'],
      ans: 1,
      exp: 'Chia hai số nguyên (int / int) trong C++ lấy phần nguyên, nên 5 / 2 = 2.'
    },
    {
      q: 'Khi đề Upcoder cho N ≤ 10⁹ và yêu cầu tính tổng từ 1 đến N, nên dùng kiểu dữ liệu nào cho biến tổng?',
      opts: ['int', 'short', 'long long', 'char'],
      ans: 2,
      exp: 'Tổng 1..10⁹ ≈ 5×10¹⁷, vượt xa giới hạn 2×10⁹ của int nên bắt buộc dùng long long.'
    },
    {
      q: 'Trước khi gọi getline(cin, s) ngay sau lệnh cin >> n;, ta cần gọi lệnh nào để không bị trôi lệnh?',
      opts: ['cin.clear();', 'cin.ignore();', 'cin.flush();', 'cin.end();'],
      ans: 1,
      exp: 'cin.ignore() xóa ký tự xuống dòng (\\n) còn sót lại trong bộ đệm sau cin >> n.'
    },
    {
      q: 'Hàm void tang(int &x) { x += 5; } — Nếu a = 10 và gọi tang(a); thì sau đó a bằng mấy?',
      opts: ['10', '15', '5', 'Lỗi biên dịch'],
      ans: 1,
      exp: 'Dấu & là truyền tham chiếu, nên mọi thay đổi trên x tác động trực tiếp lên a (10 + 5 = 15).'
    },
    {
      q: 'Trong ma trận vuông a[n][n] (chỉ số từ 0), điều kiện của các phần tử nằm trên đường chéo phụ là gì?',
      opts: ['i == j', 'i + j == n', 'i + j == n - 1', 'i - j == 1'],
      ans: 2,
      exp: 'Với chỉ số 0..n-1, đường chéo phụ đi qua (0, n-1), (1, n-2)... nên i + j == n - 1.'
    },
    {
      q: 'Để kiểm tra n có phải số nguyên tố nhanh nhất trong COMP1010, vòng for duyệt i từ 2 đến đâu?',
      opts: ['i <= n', 'i <= n / 2', 'i * i <= n', 'i < 10'],
      ans: 2,
      exp: 'Chỉ cần duyệt đến √n (viết i * i <= n để tránh sai số số thực) là đủ kết luận số nguyên tố.'
    },
    {
      q: 'Câu lệnh nào sắp xếp mảng int a[100] gồm n phần tử theo thứ tự GIẢM DẦN?',
      opts: ['sort(a, a + n);', 'sort(a, a + n, greater<int>());', 'sort(a + n, a);', 'reverse(a, a + n);'],
      ans: 1,
      exp: 'Truyền comparator greater<int>() vào std::sort để sắp xếp giảm dần.'
    },
    {
      q: 'Độ dài của mảng int a[5] là 5. Chỉ số hợp lệ của các phần tử trong mảng là:',
      opts: ['1 đến 5', '0 đến 5', '0 đến 4', '1 đến 4'],
      ans: 2,
      exp: 'Mảng C++ đánh chỉ số từ 0 đến n - 1 (tức 0, 1, 2, 3, 4).'
    },
    {
      q: 'Cách tính Bội chung nhỏ nhất (BCNN) của a và b an toàn nhất để tránh tràn số là:',
      opts: ['(a * b) / gcd(a, b)', '(a / gcd(a, b)) * b', 'a + b - gcd(a, b)', '(a % b) * gcd(a, b)'],
      ans: 1,
      exp: 'Chia cho gcd(a, b) trước rồi mới nhân với b giúp giảm nguy cơ tràn số trung gian.'
    },
    {
      q: 'Nếu hàm đệ quy KHÔNG có điều kiện dừng (base case), điều gì sẽ xảy ra khi chạy?',
      opts: ['Trả về 0', 'Trả về 1', 'Tràn bộ nhớ ngăn xếp (Stack Overflow / RE)', 'Chạy nhanh hơn'],
      ans: 2,
      exp: 'Hàm gọi chính nó vô hạn sẽ làm tràn stack và gây lỗi Runtime Error (RE).'
    },
    {
      q: 'Trạng thái chấm bài CE trên Upcoder có nghĩa là gì?',
      opts: ['Đúng một phần test', 'Lỗi biên dịch (sai cú pháp / thiếu ; / thiếu #include)', 'Chạy quá thời gian', 'Tràn bộ nhớ RAM'],
      ans: 1,
      exp: 'CE = Compiler Error: code không dịch được, cần bấm vào dòng CE xem số dòng báo lỗi.'
    },
    {
      q: 'Khi đề bài Upcoder KHÔNG cho trước số lượng N mà yêu cầu đọc nhiều dòng tới hết dữ liệu, ta viết:',
      opts: ['for (int i = 0; i < 100; i++) cin >> x;', 'while (cin >> x) { ... }', 'if (cin >> x)', 'cin >> x >> EOF;'],
      ans: 1,
      exp: 'Vòng lặp while (cin >> x) tự động dừng sạch sẽ khi đọc tới hết dữ liệu (EOF).'
    },
    {
      q: 'Để khai báo kiểu cấu trúc PhanSo không bị lỗi CE trong C++, kết thúc dấu ngoặc nhọn đóng cần có gì?',
      opts: ['Dấu hai chấm :', 'Dấu chấm phẩy ;', 'Dấu phẩy ,', 'Không cần gì'],
      ans: 1,
      exp: 'Mọi định nghĩa struct trong C++ bắt buộc kết thúc bằng };'
    },
    {
      q: 'Trong bảng mã ASCII, nếu ký tự c là chữ số từ \'0\' đến \'9\', làm sao đổi c sang giá trị số nguyên 0..9?',
      opts: ['int(c)', 'c - \'0\'', 'c + \'0\'', 'c / 10'],
      ans: 1,
      exp: 'Trừ ký tự \'0\' (mã ASCII 48) sẽ cho ra đúng giá trị số từ 0 đến 9 (rất hay gặp ở bài UEC_110!).'
    },
    {
      q: 'Code chạy ra kết quả đúng trên giấy nhưng nộp Upcoder bị WA. Nguyên nhân phổ biến nhất là:',
      opts: ['Trình duyệt bị lag', 'In thừa chữ "Nhap n:" / dư khoảng trắng cuối dòng hoặc tràn kiểu int', 'Thiếu dấu chấm phẩy ;', 'Không dùng Dev-C++'],
      ans: 1,
      exp: 'Thiếu ; gây CE, còn WA do sai định dạng Output (in thừa chữ/dấu cách) hoặc tràn số / thiếu test biên.'
    }
  ];

  const fetchedCodeCache = new Map();
  let activeTab = 'mock';
  let qIdx = 0;
  let score = 0;
  let answered = false;

  let bugIdx = 0;
  let bugScore = 0;
  let bugAnswered = false;

  function getSet(key) {
    try {
      const raw = localStorage.getItem(key);
      return new Set(raw ? JSON.parse(raw) : []);
    } catch {
      return new Set();
    }
  }

  function saveSet(key, set) {
    try {
      localStorage.setItem(key, JSON.stringify([...set]));
    } catch {}
  }

  function toggleDone(id) {
    const set = getSet(DONE_KEY);
    set.has(id) ? set.delete(id) : set.add(id);
    saveSet(DONE_KEY, set);
    const pane = document.getElementById('study-problems-pane');
    if (pane) {
      pane.dataset.rendered = '0';
      renderProblems();
    }
  }

  function toggleMockDone(code) {
    const set = getSet(MOCK_DONE_KEY);
    set.has(code) ? set.delete(code) : set.add(code);
    saveSet(MOCK_DONE_KEY, set);
    const pane = document.getElementById('study-mock-pane');
    if (pane) {
      pane.dataset.rendered = '0';
      renderMockExams();
    }
  }

  function escapeCode(str) {
    return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function showMiniToast(msg) {
    const toast = document.getElementById('toast');
    if (!toast) return;
    document.getElementById('toast-msg').textContent = msg;
    toast.classList.remove('opacity-0', 'pointer-events-none', '-translate-y-2');
    setTimeout(() => toast.classList.add('opacity-0', 'pointer-events-none', '-translate-y-2'), 2500);
  }

  function open(tab = 'mock') {
    const modal = document.getElementById('study-modal');
    if (!modal) return;
    modal.classList.remove('hidden');
    modal.classList.add('flex');
    setTab(tab);
  }

  function close() {
    const modal = document.getElementById('study-modal');
    if (!modal) return;
    modal.classList.add('hidden');
    modal.classList.remove('flex');
  }

  function setTab(tab) {
    activeTab = ['zero', 'mock', 'problems', 'bugs', 'quiz', 'read'].includes(tab) ? tab : 'mock';
    document.querySelectorAll('[data-study-tab]').forEach((btn) => {
      const match = btn.getAttribute('data-study-tab') === activeTab;
      btn.className = match
        ? 'px-3 py-1.5 rounded-lg text-xs font-bold bg-amber-500 text-navy-950 transition cursor-pointer shrink-0'
        : 'px-3 py-1.5 rounded-lg text-xs font-medium text-theme-sub hover:text-theme-main transition cursor-pointer shrink-0';
    });

    ['zero', 'mock', 'problems', 'bugs', 'quiz', 'read'].forEach((t) => {
      document.getElementById(`study-${t}-pane`)?.classList.toggle('hidden', activeTab !== t);
    });

    if (activeTab === 'zero') renderZero();
    else if (activeTab === 'mock') renderMockExams();
    else if (activeTab === 'problems') renderProblems();
    else if (activeTab === 'bugs') renderBugChallenge();
    else if (activeTab === 'read') renderReading();
    else renderQuizQuestion();
  }

  function renderZero() {
    const pane = document.getElementById('study-zero-pane');
    if (!pane || pane.dataset.rendered === '1') return;
    pane.dataset.rendered = '1';
    pane.innerHTML = ZERO_TO_HERO.map(
      (step) => `
      <div class="surface-sub rounded-xl p-3.5 space-y-2">
        <div class="text-xs sm:text-sm font-bold text-amber-400">${step.title}</div>
        <pre class="text-[11px] bg-slate-950/90 text-slate-100 p-3 rounded-lg border border-slate-800 overflow-x-auto leading-relaxed"><code>${escapeCode(step.code)}</code></pre>
        <p class="text-[11px] text-theme-sub leading-relaxed">${step.note}</p>
      </div>`
    ).join('');
  }

  function renderMockExams() {
    const pane = document.getElementById('study-mock-pane');
    if (!pane || pane.dataset.rendered === '1') return;
    pane.dataset.rendered = '1';
    const doneSet = getSet(MOCK_DONE_KEY);
    const totalMock = MOCK_EXAMS.reduce((s, e) => s + e.items.length, 0);

    pane.innerHTML =
      `<div class="rounded-xl bg-amber-500/10 border border-amber-500/35 p-3 text-xs flex flex-wrap items-center justify-between gap-2">
        <span class="text-theme-main">5 Đề thi thử chính thức COMP1010 — bấm <strong>Nộp Upcoder</strong> để làm trực tiếp hoặc <strong>Xem code</strong> tải thẳng từ <code class="text-amber-400">fit-documents</code>.</span>
        <span class="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 font-bold text-[11px] tabular-nums shrink-0">Đã giải: ${doneSet.size}/${totalMock}</span>
      </div>` +
      MOCK_EXAMS.map(
        (ex, i) => `
        <details class="surface-sub rounded-xl p-3.5" ${i === 0 ? 'open' : ''}>
          <summary class="text-xs sm:text-sm font-bold text-amber-400 cursor-pointer select-none">${ex.name} (4 bài)</summary>
          <div class="mt-2.5 grid grid-cols-1 md:grid-cols-2 gap-2">
            ${ex.items
              .map((it) => {
                const isDone = doneSet.has(it.code);
                return `
                <div class="rounded-lg bg-slate-950/75 border ${isDone ? 'border-emerald-500/45' : 'border-white/10'} p-2.5 flex flex-col justify-between gap-2">
                  <div class="flex items-start justify-between gap-2">
                    <div class="min-w-0">
                      <div class="text-xs font-bold text-slate-100">${isDone ? '✓ ' : ''}${it.code} · ${it.title}</div>
                      <span class="text-[10px] text-slate-400">Độ khó: ${it.level}</span>
                    </div>
                    <button type="button" onclick="window.BaobabApp.Study.toggleMockDone('${it.code}')" class="px-2 py-0.5 rounded text-[10px] font-bold cursor-pointer shrink-0 ${isDone ? 'bg-emerald-500 text-navy-950' : 'bg-white/10 text-slate-300 hover:bg-white/20'}">${isDone ? 'Xong' : 'Đánh dấu'}</button>
                  </div>
                  <div class="flex items-center gap-1.5">
                    <a href="${it.url}" target="_blank" rel="noopener" class="flex-1 text-center py-1.5 rounded-md bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/35 text-amber-400 text-[11px] font-semibold transition">Mở đề Upcoder ↗</a>
                    <button type="button" onclick="window.BaobabApp.Study.viewMockCode('${it.code}')" class="flex-1 py-1.5 rounded-md bg-sky-500/15 hover:bg-sky-500/25 border border-sky-500/35 text-sky-400 text-[11px] font-semibold transition cursor-pointer">Xem code giải</button>
                  </div>
                  <div id="mock-code-box-${it.code}" class="hidden mt-1"></div>
                </div>`;
              })
              .join('')}
          </div>
        </details>`
      ).join('');
  }

  async function viewMockCode(code) {
    const box = document.getElementById(`mock-code-box-${code}`);
    if (!box) return;
    if (!box.classList.contains('hidden')) {
      box.classList.add('hidden');
      return;
    }
    box.classList.remove('hidden');

    if (fetchedCodeCache.has(code)) {
      renderMockCodeBox(box, code, fetchedCodeCache.get(code));
      return;
    }

    box.innerHTML = '<div class="text-[11px] text-slate-400 py-1">Đang tải code C++ từ fit-documents...</div>';
    try {
      const res = await fetch(`${RAW_CODE_BASE}/${code}.cpp`);
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const raw = await res.text();
      fetchedCodeCache.set(code, raw);
      renderMockCodeBox(box, code, raw);
    } catch {
      box.innerHTML = `<div class="text-[11px] text-rose-400">Không tải được trực tiếp. <a href="https://github.com/remyvnkhiemtruong/fit-documents/blob/main/courses/COMP1010/bai-tap/upcoder-solutions/code/${code}.cpp" target="_blank" rel="noopener" class="underline">Mở trên GitHub ↗</a></div>`;
    }
  }

  function renderMockCodeBox(box, code, rawCode) {
    box.innerHTML = `
      <div class="rounded-lg bg-slate-950 border border-slate-800 p-2">
        <div class="flex items-center justify-between mb-1.5">
          <span class="text-[10px] font-bold text-emerald-400">${code}.cpp (AC)</span>
          <button type="button" onclick="window.BaobabApp.Study.copyMockCode('${code}')" class="px-2 py-0.5 rounded bg-amber-500/20 hover:bg-amber-500/35 text-amber-300 text-[10px] font-bold cursor-pointer">Copy</button>
        </div>
        <pre class="text-[10.5px] text-slate-100 overflow-x-auto max-h-56 custom-scroll leading-relaxed"><code>${escapeCode(rawCode)}</code></pre>
      </div>`;
  }

  function copyMockCode(code) {
    const raw = fetchedCodeCache.get(code);
    if (!raw) return;
    navigator.clipboard?.writeText(raw).then(() => showMiniToast(`Đã copy code ${code}.cpp!`));
  }

  function renderProblems() {
    const pane = document.getElementById('study-problems-pane');
    if (!pane || pane.dataset.rendered === '1') return;
    pane.dataset.rendered = '1';
    const doneSet = getSet(DONE_KEY);
    const checklist = `
      <div class="rounded-xl bg-amber-500/10 border border-amber-500/35 p-3 text-xs space-y-1.5">
        <div class="flex items-center justify-between gap-2">
          <span class="font-bold text-amber-400">Checklist cấp tốc trước khi bấm Submit Upcoder:</span>
          <span class="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 font-bold text-[11px] tabular-nums">Đã nắm: ${doneSet.size}/${UPCODER_PROBLEMS.length}</span>
        </div>
        <div class="text-theme-main leading-relaxed">1) Đổi <code class="text-amber-300">int → long long</code> nếu N ≥ 10⁹ · 2) Nhớ <code class="text-amber-300">cin.ignore()</code> trước <code class="text-amber-300">getline</code> · 3) Không in thừa chữ "Nhap n:" hay dấu cách cuối dòng · 4) Test thử trường hợp biên <code class="text-amber-300">n = 0, n = 1</code>, số âm.</div>
      </div>`;
    pane.innerHTML =
      checklist +
      UPCODER_PROBLEMS.map((p, i) => {
        const isDone = doneSet.has(p.id);
        return `
      <details class="surface-sub rounded-xl p-3.5 space-y-2.5 ${isDone ? 'border-emerald-500/40' : ''}" ${i === 0 ? 'open' : ''}>
        <summary class="cursor-pointer select-none flex flex-wrap items-center justify-between gap-2">
          <span class="text-xs sm:text-sm font-bold text-theme-main">${isDone ? '✓ ' : ''}${p.title}</span>
          <div class="flex items-center gap-1.5">
            <button type="button" onclick="event.preventDefault(); event.stopPropagation(); window.BaobabApp.Study.toggleDone('${p.id}')" class="px-2 py-0.5 rounded text-[10px] font-bold cursor-pointer ${isDone ? 'bg-emerald-500 text-navy-950' : 'bg-white/10 text-theme-sub hover:text-theme-main'}">${isDone ? 'Đã hiểu' : 'Đánh dấu xong'}</button>
            <span class="text-[10px] font-semibold px-2 py-0.5 rounded bg-amber-500/15 text-amber-400">${p.level}</span>
          </div>
        </summary>
        <div class="pt-2 space-y-2.5 text-xs">
          <p class="text-theme-main leading-relaxed">${p.desc}</p>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <div class="rounded-lg bg-slate-950/90 border border-slate-800 p-2.5">
              <div class="text-[10px] font-bold uppercase text-slate-400 mb-1">Input mẫu</div>
              <pre class="text-[11px] text-slate-100 whitespace-pre-wrap">${escapeCode(p.sampleIn)}</pre>
            </div>
            <div class="rounded-lg bg-slate-950/90 border border-slate-800 p-2.5">
              <div class="text-[10px] font-bold uppercase text-emerald-400 mb-1">Output mẫu</div>
              <pre class="text-[11px] text-emerald-300 whitespace-pre-wrap">${escapeCode(p.sampleOut)}</pre>
            </div>
          </div>
          <div class="rounded-lg bg-rose-500/10 border border-rose-500/30 px-3 py-2 text-[11px] text-rose-300">
            <strong>Lưu ý Upcoder:</strong> ${p.trap}
          </div>
          <details class="rounded-lg bg-slate-950/90 border border-slate-800 p-2.5">
            <summary class="text-[11px] font-bold text-amber-400 cursor-pointer flex items-center justify-between">
              <span>Xem code C++ mẫu chuẩn AC</span>
              <button type="button" onclick="event.preventDefault(); event.stopPropagation(); window.BaobabApp.Study.copySolution('${p.id}')" class="px-2 py-0.5 rounded bg-amber-500/20 hover:bg-amber-500/35 text-amber-300 text-[10px] font-bold cursor-pointer">Copy code</button>
            </summary>
            <pre class="mt-2 text-[11px] text-slate-100 overflow-x-auto leading-relaxed"><code>${escapeCode(p.code)}</code></pre>
          </details>
        </div>
      </details>`;
      }).join('');
  }

  function copySolution(id) {
    const p = UPCODER_PROBLEMS.find((x) => x.id === id);
    if (!p) return;
    navigator.clipboard?.writeText(p.code).then(() => showMiniToast(`Đã copy code C++ ${p.title.split(':')[0]}!`));
  }

  function renderReading() {
    const pane = document.getElementById('study-read-pane');
    if (!pane || pane.dataset.rendered === '1') return;
    pane.dataset.rendered = '1';
    pane.innerHTML = READING_TOPICS.map(
      (t, i) => `
      <details class="surface-sub rounded-xl p-3.5" ${i === 0 ? 'open' : ''}>
        <summary class="text-xs sm:text-sm font-bold text-amber-400 cursor-pointer select-none">${t.title}</summary>
        <ul class="mt-2.5 space-y-1.5 text-xs text-theme-main leading-relaxed list-disc pl-4">
          ${t.points.map((p) => `<li>${p}</li>`).join('')}
        </ul>
      </details>`
    ).join('');
  }

  // Interactive "Spot the Bug" Game
  function restartBugs() {
    bugIdx = 0;
    bugScore = 0;
    bugAnswered = false;
    renderBugChallenge();
  }

  function renderBugChallenge() {
    const pane = document.getElementById('study-bugs-pane');
    if (!pane) return;

    if (bugIdx >= BUG_CHALLENGES.length) {
      pane.innerHTML = `
        <div class="text-center py-6 space-y-3">
          <div class="text-3xl font-black text-amber-400 tabular-nums">${bugScore} / ${BUG_CHALLENGES.length}</div>
          <p class="text-sm font-semibold text-theme-main">${bugScore >= 5 ? 'Mắt thần soi bug! Không có IDE vẫn gõ C++ chuẩn không cần chỉnh!' : 'Luyện thêm 1 lượt nữa để mai vào web Upcoder không dính CE/WA nhé!'}</p>
          <div class="flex justify-center gap-2">
            <button type="button" onclick="window.BaobabApp.Study.restartBugs()" class="px-4 py-2 rounded-xl theme-pill text-xs font-semibold cursor-pointer">Chơi lại</button>
            <button type="button" onclick="window.BaobabApp.Study.bragBugs()" class="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-navy-950 text-xs font-bold cursor-pointer">Khoe lên cây</button>
          </div>
        </div>`;
      if (bugScore >= 5 && window.BaobabApp.FX) window.BaobabApp.FX.burst(45);
      return;
    }

    const ch = BUG_CHALLENGES[bugIdx];
    bugAnswered = false;
    pane.innerHTML = `
      <div class="space-y-3">
        <div class="flex items-center justify-between text-[11px] font-semibold text-theme-sub tabular-nums">
          <span>${ch.title} (${bugIdx + 1}/${BUG_CHALLENGES.length})</span>
          <span class="text-amber-400">Đúng: ${bugScore}</span>
        </div>
        <p class="text-xs text-theme-sub">Bấm vào <strong>đúng dòng code bị lỗi</strong> sẽ gây CE hoặc WA trên Upcoder:</p>
        <div class="rounded-xl bg-slate-950 border border-slate-800 p-2 space-y-1 font-mono text-xs">
          ${ch.lines
            .map(
              (line, i) => `
            <button type="button" onclick="window.BaobabApp.Study.pickBugLine(${i})" data-bugline="${i}" class="w-full text-left px-3 py-2 rounded-lg hover:bg-white/10 text-slate-100 flex items-center gap-3 transition cursor-pointer">
              <span class="text-slate-500 select-none w-4 text-right">${i + 1}</span>
              <span class="break-all">${escapeCode(line)}</span>
            </button>`
            )
            .join('')}
        </div>
        <div id="bug-feedback" class="hidden rounded-xl p-3 text-xs leading-relaxed border"></div>
        <div class="flex justify-end">
          <button id="bug-next-btn" type="button" onclick="window.BaobabApp.Study.nextBug()" class="hidden px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-navy-950 text-xs font-bold cursor-pointer">
            ${bugIdx + 1 === BUG_CHALLENGES.length ? 'Xem kết quả' : 'Bài tiếp theo →'}
          </button>
        </div>
      </div>`;
  }

  function pickBugLine(idx) {
    if (bugAnswered) return;
    bugAnswered = true;
    const ch = BUG_CHALLENGES[bugIdx];
    const ok = idx === ch.bugLine;
    if (ok) bugScore += 1;

    document.querySelectorAll('[data-bugline]').forEach((btn) => {
      const i = Number(btn.getAttribute('data-bugline'));
      btn.disabled = true;
      if (i === ch.bugLine) btn.classList.add('bg-emerald-500/20', 'text-emerald-300', 'border', 'border-emerald-500/50');
      else if (i === idx && !ok) btn.classList.add('bg-rose-500/20', 'text-rose-300', 'border', 'border-rose-500/50');
    });

    const fb = document.getElementById('bug-feedback');
    if (fb) {
      fb.classList.remove('hidden');
      fb.className = ok
        ? 'rounded-xl p-3 text-xs leading-relaxed border border-emerald-500/40 bg-emerald-500/10 text-emerald-300'
        : 'rounded-xl p-3 text-xs leading-relaxed border border-rose-500/40 bg-rose-500/10 text-rose-300';
      fb.textContent = (ok ? 'Chuẩn xác! ' : `Chưa đúng (lỗi ở dòng ${ch.bugLine + 1})! `) + ch.reason;
    }

    if (window.BaobabApp.Audio) window.BaobabApp.Audio.playChime(ok ? 783.99 : 260);
    document.getElementById('bug-next-btn')?.classList.remove('hidden');
  }

  function nextBug() {
    bugIdx += 1;
    renderBugChallenge();
  }

  function bragBugs() {
    if (window.BaobabApp.App && window.BaobabApp.App.sendDanmaku) {
      window.BaobabApp.App.sendDanmaku(`Soi lỗi C++ trúng ${bugScore}/${BUG_CHALLENGES.length} dòng!`);
    }
    close();
  }

  // Quiz 15 Questions
  function restartQuiz() {
    qIdx = 0;
    score = 0;
    answered = false;
    renderQuizQuestion();
  }

  function renderQuizQuestion() {
    const pane = document.getElementById('study-quiz-pane');
    if (!pane) return;

    if (qIdx >= QUIZ_QUESTIONS.length) {
      const pct = Math.round((score / QUIZ_QUESTIONS.length) * 100);
      const verdict =
        pct >= 80
          ? 'Quá đỉnh! Mai lên Upcoder auto AC 10/10!'
          : pct >= 55
            ? 'Khá ổn rồi, xem lại mấy câu sai là chắc kèo qua môn!'
            : 'Hơi căng nha, đọc lại tab Từ số 0 & Lý thuyết rồi làm lại liền!';
      pane.innerHTML = `
        <div class="text-center py-6 space-y-3">
          <div class="text-3xl font-black text-amber-400 tabular-nums">${score} / ${QUIZ_QUESTIONS.length}</div>
          <p class="text-sm font-semibold text-theme-main">${verdict}</p>
          <div class="flex flex-wrap items-center justify-center gap-2 pt-2">
            <button type="button" onclick="window.BaobabApp.Study.restartQuiz()" class="px-4 py-2 rounded-xl theme-pill text-xs font-semibold cursor-pointer">Làm lại Quiz</button>
            <button type="button" onclick="window.BaobabApp.Study.bragQuiz()" class="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-navy-950 text-xs font-bold cursor-pointer">Khoe điểm lên cây</button>
          </div>
        </div>`;
      if (pct >= 70 && window.BaobabApp.FX) window.BaobabApp.FX.burst(50);
      return;
    }

    const q = QUIZ_QUESTIONS[qIdx];
    answered = false;
    pane.innerHTML = `
      <div class="space-y-3">
        <div class="flex items-center justify-between text-[11px] text-theme-sub font-semibold tabular-nums">
          <span>Câu ${qIdx + 1} / ${QUIZ_QUESTIONS.length}</span>
          <span class="text-amber-400">Điểm: ${score}</span>
        </div>
        <div class="surface-sub rounded-xl p-3.5 text-xs sm:text-sm font-semibold text-theme-main leading-relaxed">${q.q}</div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2" id="quiz-opts">
          ${q.opts
            .map(
              (opt, idx) => `
            <button type="button" onclick="window.BaobabApp.Study.pickAnswer(${idx})" data-qopt="${idx}" class="surface-sub hover:border-amber-500/60 rounded-xl px-3 py-2.5 text-left text-xs font-medium text-theme-main transition cursor-pointer">
              <span class="font-bold text-amber-400 mr-1.5">${String.fromCharCode(65 + idx)}.</span>${opt}
            </button>`
            )
            .join('')}
        </div>
        <div id="quiz-feedback" class="hidden rounded-xl p-3 text-xs leading-relaxed border"></div>
        <div class="flex justify-end">
          <button id="quiz-next-btn" type="button" onclick="window.BaobabApp.Study.nextQuestion()" class="hidden px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-navy-950 text-xs font-bold cursor-pointer">
            ${qIdx + 1 === QUIZ_QUESTIONS.length ? 'Xem kết quả' : 'Câu tiếp theo →'}
          </button>
        </div>
      </div>`;
  }

  function pickAnswer(idx) {
    if (answered) return;
    answered = true;
    const q = QUIZ_QUESTIONS[qIdx];
    const isCorrect = idx === q.ans;
    if (isCorrect) score += 1;

    document.querySelectorAll('[data-qopt]').forEach((btn) => {
      const i = Number(btn.getAttribute('data-qopt'));
      btn.disabled = true;
      if (i === q.ans) btn.classList.add('border-emerald-500', 'bg-emerald-500/15', 'text-emerald-400');
      else if (i === idx && !isCorrect) btn.classList.add('border-rose-500', 'bg-rose-500/15', 'text-rose-400');
    });

    const fb = document.getElementById('quiz-feedback');
    if (fb) {
      fb.classList.remove('hidden');
      fb.className = isCorrect
        ? 'rounded-xl p-3 text-xs leading-relaxed border border-emerald-500/40 bg-emerald-500/10 text-emerald-300'
        : 'rounded-xl p-3 text-xs leading-relaxed border border-rose-500/40 bg-rose-500/10 text-rose-300';
      fb.textContent = (isCorrect ? 'Chính xác! ' : 'Chưa đúng rồi! ') + q.exp;
    }

    if (window.BaobabApp.Audio) window.BaobabApp.Audio.playChime(isCorrect ? 783.99 : 260);
    document.getElementById('quiz-next-btn')?.classList.remove('hidden');
  }

  function nextQuestion() {
    qIdx += 1;
    renderQuizQuestion();
  }

  function bragQuiz() {
    if (window.BaobabApp.App && window.BaobabApp.App.sendDanmaku) {
      window.BaobabApp.App.sendDanmaku(`Vừa ôn Quiz COMP1010 được ${score}/${QUIZ_QUESTIONS.length} điểm!`);
    }
    close();
  }

  return {
    open,
    close,
    setTab,
    toggleDone,
    toggleMockDone,
    viewMockCode,
    copyMockCode,
    copySolution,
    restartBugs,
    pickBugLine,
    nextBug,
    bragBugs,
    restartQuiz,
    pickAnswer,
    nextQuestion,
    bragQuiz
  };
})();
