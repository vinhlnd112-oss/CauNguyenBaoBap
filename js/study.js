/**
 * COMP1010 (Lập trình cơ bản - FIT HCMUE) Knowledge Review:
 * Tab 1: Structured Reading Notes
 * Tab 2: Interactive C++ Multiple-Choice Quiz with explanations & Danmaku brag
 */
window.BaobabApp = window.BaobabApp || {};

window.BaobabApp.Study = (function () {
  const READING_TOPICS = [
    {
      title: '1. Kiểu dữ liệu & Tránh tràn số (Overflow)',
      points: [
        'int chứa khoảng -2×10⁹ đến 2×10⁹. Khi bài toán có N hoặc tổng vượt 2×10⁹, bắt buộc dùng long long (tới ~9×10¹⁸).',
        'Chia 2 số nguyên (5 / 2) cho ra 2. Muốn ra 2.5 phải ép kiểu: (double)5 / 2 hoặc 1.0 * a / b.',
        'In số thực làm tròn k chữ số: cout << fixed << setprecision(k) << ans;'
      ]
    },
    {
      title: '2. Rẽ nhánh & Vòng lặp (if/else, for, while)',
      points: [
        'Cẩn thận nhầm dấu gán (=) với dấu so sánh bằng (==) trong điều kiện if (x == 0).',
        'Trong switch-case nhớ thêm break; cuối mỗi case nếu không muốn bị chạy xuyên xuống case dưới.',
        'Vòng lặp while phải đảm bảo biến điều kiện thay đổi mỗi lượt để tránh TLE (Time Limit Exceeded).'
      ]
    },
    {
      title: '3. Hàm: Tham trị vs. Tham chiếu (&)',
      points: [
        'Truyền tham trị void f(int x): thay đổi x bên trong hàm KHÔNG làm đổi biến gốc bên ngoài.',
        'Truyền tham chiếu void f(int &x): thay đổi x bên trong hàm SẼ làm đổi trực tiếp biến gốc (dùng cho hàm swap, nhập mảng...).',
        'Mảng truyền vào hàm mặc định đã thay đổi trực tiếp phần tử gốc.'
      ]
    },
    {
      title: '4. Mảng 1 chiều & Ma trận 2 chiều',
      points: [
        'Chỉ số mảng C++ chạy từ 0 đến n - 1. Truy cập a[n] dễ gây WA hoặc Runtime Error (RE).',
        'Sắp xếp tăng dần nhanh: sort(a, a + n); — Giảm dần: sort(a, a + n, greater<int>());',
        'Ma trận vuông n×n: đường chéo chính có i == j; đường chéo phụ có i + j == n - 1.'
      ]
    },
    {
      title: '5. Chuỗi ký tự (std::string)',
      points: [
        'Sau khi dùng cin >> n mà muốn dùng getline(cin, s), BẮT BUỘC gọi cin.ignore(); để xóa ký tự xuống dòng còn dư.',
        'Độ dài chuỗi: s.size() hoặc s.length(). Cắt chuỗi con từ vị trí pos dài len: s.substr(pos, len).',
        'Kiểm tra đối xứng (Palindrome): so sánh s[i] với s[n - 1 - i] với i từ 0 đến n / 2.'
      ]
    },
    {
      title: '6. Số học & Đệ quy cơ bản',
      points: [
        'Kiểm tra số nguyên tố: chỉ cần duyệt i từ 2 đến i * i <= n (chú ý n < 2 trả về false).',
        'Ước chung lớn nhất: __gcd(a, b) (hoặc thuật toán Euclid: while (b) { a %= b; swap(a, b); }).',
        'BCNN(a, b) = (a / gcd(a, b)) * b — chia trước nhân sau để tránh tràn số!'
      ]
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

  let activeTab = 'read';
  let qIdx = 0;
  let score = 0;
  let answered = false;

  function open(tab = 'read') {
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
    activeTab = tab === 'quiz' ? 'quiz' : 'read';
    document.querySelectorAll('[data-study-tab]').forEach((btn) => {
      const match = btn.getAttribute('data-study-tab') === activeTab;
      btn.className = match
        ? 'px-3 py-1.5 rounded-lg text-xs font-bold bg-amber-500 text-navy-950 transition cursor-pointer'
        : 'px-3 py-1.5 rounded-lg text-xs font-medium text-theme-sub hover:text-theme-main transition cursor-pointer';
    });

    const readPane = document.getElementById('study-read-pane');
    const quizPane = document.getElementById('study-quiz-pane');
    if (activeTab === 'read') {
      readPane.classList.remove('hidden');
      quizPane.classList.add('hidden');
      renderReading();
    } else {
      readPane.classList.add('hidden');
      quizPane.classList.remove('hidden');
      renderQuizQuestion();
    }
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
            : 'Hơi căng nha, đọc lại tab Đọc nhanh rồi làm lại liền!';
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

  return { open, close, setTab, restartQuiz, pickAnswer, nextQuestion, bragQuiz };
})();
