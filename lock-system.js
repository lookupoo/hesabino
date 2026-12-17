/* ============================================================
   سیستم مدیریت قفل و وضعیت مطالعه جلسات (مشترک بین همه صفحات)
   ============================================================ */

(function() {
  'use strict';

  // نام جلسات (کلید ذخیره‌سازی در localStorage)
  const SESSION_KEYS = ['session1', 'session2', 'session3'];
  const SESSION_TITLES = [
    'جلسه اول: راه‌اندازی و عملیات اول دوره',
    'جلسه دوم: صدور اسناد، فاکتورها و چک‌ها',
    'جلسه سوم: ثبت هزینه‌ها و حقوق و دستمزد'
  ];

  // خواندن وضعیت از حافظه
  function getStudyState() {
    try {
      const saved = JSON.parse(localStorage.getItem('hesabino_study_state'));
      if (Array.isArray(saved) && saved.length === 3) return saved;
    } catch (e) {}
    return [false, false, false];
  }

  function getLockState() {
    try {
      const saved = JSON.parse(localStorage.getItem('hesabino_lock_state'));
      if (Array.isArray(saved) && saved.length === 3) return saved;
    } catch (e) {}
    // پیش‌فرض: جلسه سوم قفل است
    return [false, false, true];
  }

  function saveStudyState(state) {
    localStorage.setItem('hesabino_study_state', JSON.stringify(state));
  }

  function saveLockState(state) {
    localStorage.setItem('hesabino_lock_state', JSON.stringify(state));
  }

  // نمایش پیام هشدار
  function showToast(message) {
    let toast = document.getElementById('globalToast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'globalToast';
      toast.style.cssText = `
        position: fixed; bottom: 30px; left: 50%;
        transform: translateX(-50%) translateY(100px);
        background: #13161C; color: #fff;
        padding: 14px 24px; border-radius: 14px;
        box-shadow: 0 20px 50px rgba(0,0,0,0.3);
        font-family: 'Vazirmatn', Tahoma, sans-serif;
        font-weight: 600; font-size: 0.92rem;
        z-index: 9999; opacity: 0; visibility: hidden;
        transition: all 0.4s ease; display: flex;
        align-items: center; gap: 10px;
        border: 1px solid rgba(255,255,255,0.1);
      `;
      document.body.appendChild(toast);
    }
    toast.innerHTML = `
      <span style="display:flex;align-items:center;justify-content:center;width:24px;height:24px;background:#ee3239;border-radius:50%;flex-shrink:0;">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
      </span>
      <span>${message}</span>
    `;
    toast.style.opacity = '1';
    toast.style.visibility = 'visible';
    toast.style.transform = 'translateX(-50%) translateY(0)';
    clearTimeout(toast._timeout);
    toast._timeout = setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.visibility = 'hidden';
      toast.style.transform = 'translateX(-50%) translateY(100px)';
    }, 2500);
  }

  // اعمال قفل روی لینک‌های صفحه اصلی
  function applyLocksToCards() {
    const lockState = getLockState();
    const cards = document.querySelectorAll('a[href$=".html"]');
    cards.forEach(card => {
      const href = card.getAttribute('href');
      const match = href.match(/0?(\d)\.html$/);
      if (!match) return;
      const idx = parseInt(match[1], 10) - 1;
      if (idx < 0 || idx >= 3) return;

      if (lockState[idx]) {
        card.classList.add('locked');
        card.addEventListener('click', (e) => {
          e.preventDefault();
          showToast('این جلسه قفل است! ابتدا از بخش وضعیت مطالعه آن را باز کنید.');
        });
      }
    });
  }

  // به‌روزرسانی دکمه‌های تودولیست (اگر در صفحه وجود دارند)
  function applyTodoState() {
    const studyState = getStudyState();
    const lockState = getLockState();

    document.querySelectorAll('.todo-item').forEach((li, idx) => {
      if (idx >= 3) return;
      li.classList.toggle('done', studyState[idx]);
      const checkbox = li.querySelector('input[type="checkbox"]');
      if (checkbox) checkbox.checked = studyState[idx];
      const lockBtn = li.querySelector('.lock-toggle');
      if (lockBtn) {
        lockBtn.classList.toggle('locked', lockState[idx]);
        lockBtn.title = lockState[idx] ? 'باز کردن قفل' : 'قفل کردن';
      }
    });
  }

  // به‌روزرسانی نوار پیشرفت
  function updateProgress() {
    const studyState = getStudyState();
    const doneCount = studyState.filter(Boolean).length;
    const percent = (doneCount / 3) * 100;
    const bar = document.getElementById('progressBar');
    const text = document.getElementById('progressText');
    if (bar) bar.style.width = percent + '%';
    if (text) {
      const toPersian = n => n.toString().replace(/\d/g, d => '۰۱۲۳۴۵۶۷۸۹'[d]);
      text.textContent = `${toPersian(doneCount)} از ${toPersian(3)}`;
    }
  }

  // اعمال قفل روی دکمه‌های داخل صفحه جزوه (اگر نیاز باشد)
  // مثلاً دکمه "بازگشت به صفحه اصلی"
  function init() {
    applyLocksToCards();
    applyTodoState();
    updateProgress();
  }

  // اگر صفحه بعداً تغییر کرد (تودولیست رندر شد)، دوباره اعمال کن
  window.addEventListener('storage', () => {
    init();
  });

  document.addEventListener('DOMContentLoaded', init);

  // در دسترس قرار دادن توابع برای استفاده در صفحات دیگر
  window.HesabinoLock = {
    getStudyState,
    getLockState,
    saveStudyState,
    saveLockState,
    showToast,
    refresh: init
  };
})();
