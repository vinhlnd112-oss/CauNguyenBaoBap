/**
 * COMP1010 (Lập trình cơ bản - FIT HCMUE) Detailed Upcoder Exam Prep:
 * Tab 1: Detailed C++ Theory & Pitfalls
 * Tab 2: 6 Classic Upcoder Practice Problems (Input/Output, Edge Cases & AC C++ Solutions)
 * Tab 3: 10-Question Interactive C++ Quiz
 */
window.BaobabApp = window.BaobabApp || {};

window.BaobabApp.Study = (function () {
  const DONE_KEY = 'baobab_study_done_v1';

  const ZERO_TO_HERO = [
    {
      title: 'Bước 1: Khung code bắt buộc (Bài nào cũng gõ y chang)',
      code: `#include <iostream>
using namespace std;

int main() {
    // 1. Khai báo biến
    // 2. Nhập dữ liệu bằng cin >>
    // 3. Tính toán
    // 4. In kết quả bằng cout <<
    return 0;
}`,
      note: 'Nhớ: Cuối MỖI dòng lệnh đều phải có dấu chấm phẩy ; — Không in thêm chữ thừa như "Nhap n:".'
    },
    {
      title: 'Bước 2: Nhập 2 số và tính tổng, hiệu, tích, thương',
      code: `long long a, b;
cin >> a >> b;
cout << a + b << "\\n";
cout << 1.0 * a / b << "\\n"; // Nhân 1.0 để chia ra số thập phân`,
      note: 'Hễ thấy đề cho số lớn (từ hàng triệu trở lên) thì dùng long long thay cho int.'
    },
    {
      title: 'Bước 3: So sánh rẽ nhánh (if - else)',
      code: `int n;
cin >> n;
if (n % 2 == 0) {
    cout << "CHAN";
} else {
    cout << "LE";
}`,
      note: 'So sánh bằng phải dùng 2 dấu bằng (==). Chia lấy dư dùng dấu phần trăm (%).'
    },
    {
      title: 'Bước 4: Vòng lặp for (lặp biết trước số lần)',
      code: `int n;
cin >> n;
long long tong = 0;
for (int i = 1; i <= n; i++) {
    tong = tong + i;
}
cout << tong;`,
      note: 'Dùng khi cần duyệt từ 1 đến n, hoặc duyệt mảng từ 0 đến n - 1.'
    }
  ];

  const MOCK_EXAMS = [
    { name: 'Đề thi thử 1', items: ['UEC_101 · Cặp số lớn nhất', 'UEC_102 · Ký tự lớn nhất', 'UEC_103 · Đếm cặp điểm (struct)', 'UEC_104 · Chỉ số BMI'] },
    { name: 'Đề thi thử 2', items: ['UEC_105 · Tích các số', 'UEC_106 · Xuất dãy số', 'UEC_107 · Đếm phần tử', 'UEC_108 · Danh sách phân số (struct)'] },
    { name: 'Đề thi thử 3', items: ['UEC_109 · Tổng chữ số', 'UEC_110 · Tổng ký tự chữ số', 'UEC_111 · Tổng chia hết', 'UEC_112 · Tạo số nguyên tố'] },
    { name: 'Đề thi thử 4', items: ['UEC_113 · Lũy thừa của 2', 'UEC_114 · Số thuần nguyên tố', 'UEC_115 · Lãi suất ngân hàng', 'UEC_116 · Số cặp bằng nhau'] },
    { name: 'Đề thi thử 5', items: ['UEC_117 · Số lượng chữ số', 'UEC_118 · Dự báo thời tiết', 'UEC_119 · Số may mắn', 'UEC_120 · Đi tìm số Catalan'] }
  ];

  function getDoneSet() {
    try {
      const raw = localStorage.getItem(DONE_KEY);
      return new Set(raw ? JSON.parse(raw) : []);
    } catch {
      return new Set();
    }
  }

  function toggleDone(id) {
    const set = getDoneSet();
    if (set.has(id)) set.delete(id);
    else set.add(id);
    try {
      localStorage.setItem(DONE_KEY, JSON.stringify([...set]));
    } catch {}
    const pane = document.getElementById('study-problems-pane');
    if (pane) {
      pane.dataset.rendered = '0';
      renderProblems();
    }
  }

  const READING_TOPICS = [
    {
      title: '1. Nhập xuất, Kiểu dữ liệu & Tránh tràn số (Overflow)',
      points: [
        'int chứa từ -2.14×10⁹ đến 2.14×10⁹. Hễ đề cho N ≤ 10⁹ mà có phép nhân hoặc cộng dồn → BẮT BUỘC dùng long long.',
        'Chia 2 số nguyên (5 / 2) ra 2. Muốn chia thực: (double)a / b hoặc 1.0 * a / b.',
        'In số thực cố định 2 chữ số thập phân: cout << fixed << setprecision(2) << ans;',
        'Đọc đến hết file (EOF) khi đề không cho trước N: while (cin >> x) { ... }'
      ]
    },
    {
      title: '2. Rẽ nhánh & Vòng lặp (if/else, for, while)',
      points: [
        'Luôn kiểm tra dấu so sánh bằng (==), tránh gõ nhầm dấu gán (=) trong if.',
        'Với bài in hình bằng dấu *, vẽ nháp bảng tọa độ hàng i (1..n), cột j (1..m) để tìm quy luật biên (i==1, i==n, j==1, j==m, i==j).',
        'Trong vòng while nhớ cập nhật biến điều kiện mỗi bước để không bị TLE (Time Limit Exceeded).'
      ]
    },
    {
      title: '3. Hàm: Tham trị vs. Tham chiếu (&)',
      points: [
        'Tham trị void f(int x): chỉ sửa bản sao, biến gốc ngoài main() không đổi.',
        'Tham chiếu void f(int &x): sửa trực tiếp biến gốc (dùng cho swap, tách chữ số, nhập mảng).',
        'Mảng 1 chiều truyền vào hàm void nhap(int a[], int n) mặc định đã sửa trực tiếp phần tử gốc.'
      ]
    },
    {
      title: '4. Mảng 1 chiều & Ma trận 2 chiều',
      points: [
        'Khai báo mảng dư thêm vài phần tử (VD: N ≤ 1000 thì khai báo a[1005]) để tránh tràn bộ nhớ.',
        'Sắp xếp: sort(a, a + n); (tăng dần) hoặc sort(a, a + n, greater<int>()); (giảm dần).',
        'Ma trận vuông n×n: đường chéo chính i == j; đường chéo phụ i + j == n - 1; tam giác trên j >= i.'
      ]
    },
    {
      title: '5. Chuỗi ký tự (std::string) & stringstream',
      points: [
        'BẮT BUỘC gọi cin.ignore(); ngay sau cin >> n nếu dòng tiếp theo dùng getline(cin, s).',
        'Tách từ bỏ mọi khoảng trắng thừa cực nhanh: stringstream ss(s); string w; while (ss >> w) { ... }',
        'Chuyển chữ hoa/thường: toupper(c), tolower(c); kiểm tra chữ số: isdigit(c); chữ cái: isalpha(c).'
      ]
    },
    {
      title: '6. Số học & Đệ quy thường gặp trên Upcoder',
      points: [
        'Số nguyên tố: kiểm tra n < 2 → false, duyệt i từ 2 đến i * i <= n.',
        'UCLN (Euclid): long long gcd(long long a, long long b) { return b == 0 ? a : gcd(b, a % b); }',
        'BCNN tránh tràn số: (a / gcd(a, b)) * b.'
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
      trap: 'Bẫy test ẩn: L có thể bằng 1 (1 KHÔNG phải số nguyên tố) và tổng các số nguyên tố tới 10⁶ vượt kiểu int → phải dùng long long cho biến sum.',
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
      level: 'Trung bình · Mảng 1D',
      title: 'Bài 2: Tìm giá trị lớn thứ nhì (Second Max) trong mảng',
      desc: 'Cho mảng N số nguyên (1 ≤ N ≤ 10⁵, |a[i]| ≤ 10⁹). Tìm số lớn thứ nhì khác giá trị lớn nhất. Nếu không tồn tại in -1.',
      sampleIn: '5\n4 9 2 9 7',
      sampleOut: '7',
      trap: 'Bẫy test ẩn: Mảng có thể toàn số âm (không được khởi tạo max = 0, phải dùng LLONG_MIN) hoặc tất cả phần tử bằng nhau (in -1).',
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
      level: 'Trung bình · Ma trận 2D',
      title: 'Bài 3: Tổng đường chéo chính & đường chéo phụ ma trận vuông',
      desc: 'Cho ma trận vuông N×N (1 ≤ N ≤ 100). Tính tổng các phần tử trên đường chéo chính và đường chéo phụ.',
      sampleIn: '3\n1 2 3\n4 5 6\n7 8 9',
      sampleOut: '15 15',
      trap: 'Bẫy test ẩn: Nếu đề yêu cầu tổng cả hai đường chéo (không tính trùng tâm khi N lẻ), nhớ trừ lại a[n/2][n/2] một lần.',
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
      level: 'Trung bình · Chuỗi',
      title: 'Bài 4: Chuẩn hóa họ tên & Đếm số từ trong chuỗi',
      desc: 'Nhập một dòng họ tên có thể chứa nhiều khoảng trắng thừa và chữ hoa/thường lộn xộn. In ra số từ và chuỗi đã chuẩn hóa (viết hoa chữ cái đầu mỗi từ).',
      sampleIn: '   nGuyEn   khAnh   dUy  ',
      sampleOut: '3\nNguyen Khanh Duy',
      trap: 'Bẫy test ẩn: Không in dư khoảng trắng ở cuối dòng Output (Upcoder chấm WA nếu thừa dấu cách cuối!).',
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
      desc: 'Cho số nguyên dương N có thể rất lớn (tới 1000 chữ số). Kiểm tra N có phải số đối xứng không (in YES / NO).',
      sampleIn: '1234321',
      sampleOut: 'YES',
      trap: 'Bẫy test ẩn: Số tới 1000 chữ số không lưu được bằng long long → Đọc trực tiếp bằng string rồi so sánh 2 đầu!',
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
      trap: 'Bẫy test ẩn: Tính a * b trước rồi chia gcd sẽ bị tràn long long nếu a, b ~ 10⁹ → Luôn viết (a / g) * b.',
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
      trap: 'Bẫy test ẩn: Khi N = 0, vòng lặp while (n > 0) sẽ KHÔNG chạy → Phải xử lý riêng trường hợp n == 0 (in 1 0 0)!',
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
      trap: 'Bẫy test ẩn: Nhớ cin.ignore() TRƯỚC mỗi lần getline(cin, sv.ten) sau khi nhập số (n hoặc điểm)!',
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
    }
  ];

  let activeTab = 'problems';
  let qIdx = 0;
  let score = 0;
  let answered = false;

  function open(tab = 'problems') {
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
    activeTab = ['zero', 'read', 'problems', 'mock', 'quiz'].includes(tab) ? tab : 'problems';
    document.querySelectorAll('[data-study-tab]').forEach((btn) => {
      const match = btn.getAttribute('data-study-tab') === activeTab;
      btn.className = match
        ? 'px-3 py-1.5 rounded-lg text-xs font-bold bg-amber-500 text-navy-950 transition cursor-pointer shrink-0'
        : 'px-3 py-1.5 rounded-lg text-xs font-medium text-theme-sub hover:text-theme-main transition cursor-pointer shrink-0';
    });

    ['zero', 'read', 'problems', 'mock', 'quiz'].forEach((t) => {
      document.getElementById(`study-${t}-pane`)?.classList.toggle('hidden', activeTab !== t);
    });

    if (activeTab === 'zero') renderZero();
    else if (activeTab === 'read') renderReading();
    else if (activeTab === 'problems') renderProblems();
    else if (activeTab === 'mock') renderMockExams();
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
    pane.innerHTML =
      `<div class="rounded-xl bg-sky-500/10 border border-sky-500/30 p-3 text-xs text-sky-300 mb-2">
        5 đề thi thử chính thức của môn COMP1010 (mỗi đề 4 bài). Bấm xem kho bài giải &amp; test tại <a href="https://github.com/remyvnkhiemtruong/fit-documents/tree/main/courses/COMP1010/bai-tap/upcoder-solutions" target="_blank" rel="noopener" class="underline font-bold text-amber-300">upcoder-solutions (UEC_001 → UEC_120)</a>.
      </div>` +
      MOCK_EXAMS.map(
        (ex) => `
        <div class="surface-sub rounded-xl p-3.5">
          <div class="text-xs sm:text-sm font-bold text-amber-400 mb-2">${ex.name}</div>
          <ul class="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs text-theme-main">
            ${ex.items.map((it) => `<li class="px-2.5 py-1.5 rounded-lg bg-slate-950/60 border border-white/5">${it}</li>`).join('')}
          </ul>
        </div>`
      ).join('');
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

  function escapeCode(str) {
    return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function renderProblems() {
    const pane = document.getElementById('study-problems-pane');
    if (!pane || pane.dataset.rendered === '1') return;
    pane.dataset.rendered = '1';
    const doneSet = getDoneSet();
    const checklist = `
      <div class="rounded-xl bg-amber-500/10 border border-amber-500/35 p-3 text-xs space-y-1.5">
        <div class="flex items-center justify-between gap-2">
          <span class="font-bold text-amber-400">Checklist cấp tốc trước khi bấm Submit Upcoder:</span>
          <span class="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 font-bold text-[11px] tabular-nums">Đã nắm: ${doneSet.size}/${UPCODER_PROBLEMS.length}</span>
        </div>
        <div class="text-theme-main leading-relaxed">1) Đổi <code class="text-amber-300">int → long long</code> nếu N ≥ 10⁹ · 2) Nhớ <code class="text-amber-300">cin.ignore()</code> trước <code class="text-amber-300">getline</code> · 3) Không in thừa chữ "Nhap n:" hay dấu cách cuối dòng · 4) Test thử trường hợp biên <code class="text-amber-300">n = 0, n = 1</code>, số âm.</div>
      </div>`;
    pane.innerHTML = checklist + UPCODER_PROBLEMS.map(
      (p, i) => {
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
      }
    ).join('');
  }

  function copySolution(id) {
    const p = UPCODER_PROBLEMS.find((x) => x.id === id);
    if (!p) return;
    navigator.clipboard?.writeText(p.code).then(() => {
      if (window.BaobabApp.App && window.BaobabApp.App.sendDanmaku) {
        // Silent toast via existing DOM
        const toast = document.getElementById('toast');
        if (toast) {
          document.getElementById('toast-msg').textContent = `Đã copy code C++ ${p.title.split(':')[0]}!`;
          toast.classList.remove('opacity-0', 'pointer-events-none', '-translate-y-2');
          setTimeout(() => toast.classList.add('opacity-0', 'pointer-events-none', '-translate-y-2'), 2500);
        }
      }
    });
  }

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
          : pct >= 50
            ? 'Khá ổn rồi, xem lại mấy câu sai là chắc kèo qua môn!'
            : 'Hơi căng nha, đọc lại tab Lý thuyết & Bài tập rồi làm lại liền!';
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
      if (i === q.ans) {
        btn.classList.add('border-emerald-500', 'bg-emerald-500/15', 'text-emerald-400');
      } else if (i === idx && !isCorrect) {
        btn.classList.add('border-rose-500', 'bg-rose-500/15', 'text-rose-400');
      }
    });

    const fb = document.getElementById('quiz-feedback');
    if (fb) {
      fb.classList.remove('hidden');
      fb.className = isCorrect
        ? 'rounded-xl p-3 text-xs leading-relaxed border border-emerald-500/40 bg-emerald-500/10 text-emerald-300'
        : 'rounded-xl p-3 text-xs leading-relaxed border border-rose-500/40 bg-rose-500/10 text-rose-300';
      fb.textContent = (isCorrect ? 'Chính xác! ' : 'Chưa đúng rồi! ') + q.exp;
    }

    if (window.BaobabApp.Audio) {
      window.BaobabApp.Audio.playChime(isCorrect ? 783.99 : 260);
    }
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

  return { open, close, setTab, toggleDone, copySolution, restartQuiz, pickAnswer, nextQuestion, bragQuiz };
})();
