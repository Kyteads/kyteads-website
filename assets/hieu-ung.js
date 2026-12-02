/* KyteAds — bộ hiệu ứng thêm 02/12/2026. Đi cùng hieu-ung.css. Không đổi chữ nào trên trang. */
(function () {
  var doc = document, root = doc.documentElement;
  var giam = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var coIO = 'IntersectionObserver' in window;
  var vh = window.innerHeight || 800;

  // ---- 1. Hiện dần khi cuộn tới ----
  var CHON = [
    '.head', '.nen-tang .hang', '.card', '.steps li', '.moc li', '.dv-list li', '.faq details',
    '.tbl', '.demo', '.calc', '.cta-band', '.post', '.answer', '.expert', '.trich', '.nguoi-anh',
    '.checks li', '.prose > h2', '.prose > .note', '.prose > .proof', '.anh-bai', '.chips'
  ].join(',');
  var ds = [];
  doc.querySelectorAll(CHON).forEach(function (el) {
    if (el.closest('.hero, .dau-panel, .top, footer, .to-hd')) return;     // phần đã có hiệu ứng riêng
    if (el.parentElement && el.parentElement.closest('.hu')) return;          // cha đã hiện dần thì con thôi
    ds.push(el);
  });

  function hien(el) {
    if (el.classList.contains('da-hien')) return;
    el.classList.add('da-hien');
    if (el.classList.contains('hu')) {
      var tre = parseFloat(el.style.getPropertyValue('--tre-hu')) || 0;
      setTimeout(function () { el.classList.remove('hu', 'hu-zoom', 'hu-trai'); el.style.removeProperty('--tre-hu'); }, 900 + tre * 1000);
    }
    if (el.hasAttribute('data-dem')) dem(el);
  }

  if (!giam && coIO) {
    ds.forEach(function (el) {
      if (el.getBoundingClientRect().top < vh * 0.92) return;                  // đang thấy sẵn thì không ẩn
      // trễ theo thứ tự anh em trong cùng một hàng (tối đa 0,4 giây)
      var i = 0, s = el.previousElementSibling;
      while (s) { if (s.classList.contains('hu')) i++; s = s.previousElementSibling; }
      el.classList.add('hu');
      if (el.matches('.cta-band, .demo, .calc')) el.classList.add('hu-zoom');
      if (el.matches('.nguoi-anh')) el.classList.add('hu-trai');
      if (i) el.style.setProperty('--tre-hu', Math.min(i * 0.08, 0.4) + 's');
    });
  }

  // ---- 2. Các phần chỉ cần "bật" khi tới: vạch tiêu đề, quy trình, con dấu, số đếm ----
  var bat = [];
  doc.querySelectorAll('.eyebrow, .steps, .to-hd').forEach(function (el) { bat.push(el); });

  // ---- 3. Số đếm từ 0 lên (giữ đúng chữ gốc khi xong) ----
  var MAU = /^(\D*?)(\d{1,3}(?:\.\d{3})+|\d+(?:,\d+)?)(\D*)$/;
  doc.querySelectorAll('.stat b, .moc b, .nen-tang .phi b, .vi-dem .so').forEach(function (el) {
    var goc = el.textContent.trim(), m = goc.match(MAU);
    if (!m || /^\//.test(m[3]) || el.children.length) return;                   // bỏ qua kiểu 24/7
    if (/^(19|20)\d\d$/.test(m[2])) return;                                     // năm (2016, 2019) giữ nguyên
    el.setAttribute('data-dem', goc);
    bat.push(el);
  });
  function dem(el) {
    var goc = el.getAttribute('data-dem'), m = goc.match(MAU);
    if (!m || giam) { el.textContent = goc; return; }
    var nghin = m[2].indexOf('.') > -1, phay = m[2].indexOf(',') > -1;
    var so = parseFloat(m[2].replace(/\./g, '').replace(',', '.')), le = phay ? m[2].split(',')[1].length : 0;
    var t0 = null, dai = so > 1000 ? 1400 : 1000;
    function viet(v) {
      var s = le ? v.toFixed(le).replace('.', ',') : nghin ? Math.round(v).toLocaleString('vi-VN') : String(Math.round(v));
      el.textContent = m[1] + s + m[3];
    }
    (function buoc(t) {
      if (!t0) t0 = t;
      var p = Math.min((t - t0) / dai, 1);
      if (p >= 1) { el.textContent = goc; return; }
      viet(so * (1 - Math.pow(1 - p, 3)));
      requestAnimationFrame(buoc);
    })(performance.now());
  }

  var tatCa = ds.concat(bat);
  if (giam || !coIO) {
    tatCa.forEach(function (el) { el.classList.add('da-hien'); });
  } else {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { hien(e.target); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    tatCa.forEach(function (el) { io.observe(el); });
  }

  // ---- 4. Vệt sáng chạy theo chuột trên thẻ (chỉ máy có chuột) ----
  doc.querySelectorAll('.card, .post, .expert').forEach(function (el) { el.classList.add('sang'); });
  if (window.matchMedia && window.matchMedia('(hover: hover)').matches) {
    doc.addEventListener('pointermove', function (e) {
      var el = e.target.closest && e.target.closest('.sang');
      if (!el) return;
      var r = el.getBoundingClientRect();
      el.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      el.style.setProperty('--my', (e.clientY - r.top) + 'px');
    }, { passive: true });
  }

  // ---- 5. Nút lên đầu trang hình cánh diều ----
  var nut = doc.createElement('button');
  nut.className = 'len-dau'; nut.type = 'button'; nut.setAttribute('aria-label', 'Lên đầu trang');
  nut.innerHTML = '<svg viewBox="0 0 36 42" aria-hidden="true"><path d="M18 1L34 19L18 39L2 19Z" fill="#0B8FE0"/><path d="M18 1L34 19L18 21Z" fill="#5CC8FA"/><path d="M2 19L18 21L18 39Z" fill="#0A5E9C"/><path d="M18 1V39M2 19H34" stroke="#fff" stroke-width="1.2" opacity=".6"/></svg>';
  nut.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: giam ? 'auto' : 'smooth' }); });
  doc.body.appendChild(nut);
  var cho = false;
  window.addEventListener('scroll', function () {
    if (cho) return; cho = true;
    requestAnimationFrame(function () { nut.classList.toggle('hien', (window.scrollY || 0) > 700); cho = false; });
  }, { passive: true });
})();
