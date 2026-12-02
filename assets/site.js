(function () {
  document.documentElement.classList.add('js');
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Menu điện thoại
  var btn = document.querySelector('.menu-btn'), nav = document.getElementById('nav');
  if (btn && nav) btn.addEventListener('click', function () {
    var open = nav.classList.toggle('open');
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
  });

  // Đầu trang: viền khi cuộn + thanh tiến độ đọc
  var top = document.querySelector('.top'), bar = document.querySelector('.tien-do');
  function cuon() {
    var y = window.scrollY || 0, h = document.documentElement.scrollHeight - window.innerHeight;
    if (top) top.classList.toggle('cuon', y > 8);
    if (bar) bar.style.setProperty('--p', h > 0 ? Math.min(y / h, 1) : 0);
  }
  window.addEventListener('scroll', cuon, { passive: true }); cuon();

  // Mục lục: tô mục đang đọc
  var toc = document.querySelectorAll('.toc a[href^="#"]');
  if (toc.length && 'IntersectionObserver' in window) {
    var map = {};
    toc.forEach(function (a) { var el = document.getElementById(a.getAttribute('href').slice(1)); if (el) map[el.id] = a; });
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { toc.forEach(function (a) { a.classList.remove('dang'); }); map[e.target.id] && map[e.target.id].classList.add('dang'); } });
    }, { rootMargin: '-20% 0px -70% 0px' });
    Object.keys(map).forEach(function (id) { io.observe(document.getElementById(id)); });
  }

  // Nhóm nỗi đau: chọn nhóm, hiện đúng nhóm đó (không có JS thì cả 4 nhóm hiện lần lượt)
  document.querySelectorAll('[data-tabs]').forEach(function (box) {
    var tabs = box.querySelectorAll('[role=tab]'), panels = box.querySelectorAll('[role=tabpanel]');
    function chon(i, focus) {
      tabs.forEach(function (t, k) { t.setAttribute('aria-selected', k === i ? 'true' : 'false'); t.tabIndex = k === i ? 0 : -1; });
      panels.forEach(function (p, k) { p.hidden = k !== i; });
      if (focus) tabs[i].focus();
    }
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { chon(i); });
      t.addEventListener('keydown', function (e) {
        var d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
        if (d) { e.preventDefault(); chon((i + d + tabs.length) % tabs.length, true); }
      });
    });
    chon(0);
  });

  var fmt = function (n) { return Math.round(n).toLocaleString('vi-VN') + 'đ'; };

  // Ví ngân sách (minh họa): bấm nạp, xem tiền vào ví và chia cho từng tài khoản
  var demo = document.getElementById('demo-vi');
  if (demo) {
    var so = demo.querySelector('.so'), nk = demo.querySelector('.nhat-ky'), tu = demo.querySelector('[data-tu-nap]');
    var tk = { gg: 42.1e6, fb: 31e6, tt: 8.4e6 }, vi = 47e6;
    function ve() {
      var tong = tk.gg + tk.fb + tk.tt + 1;
      ['gg', 'fb', 'tt'].forEach(function (k) {
        var r = demo.querySelector('[data-tk="' + k + '"]');
        r.querySelector('.vach i').style.setProperty('--w', Math.max(6, tk[k] / tong * 100) + '%');
        r.querySelector('b').textContent = (tk[k] / 1e6).toFixed(1).replace('.', ',') + 'tr';
      });
    }
    function chay(tu, den) {
      if (reduce) { so.textContent = fmt(den); return; }
      var t0 = null;
      (function step(t) { if (!t0) t0 = t; var p = Math.min((t - t0) / 800, 1);
        so.textContent = fmt(tu + (den - tu) * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(step); })(performance.now());
    }
    function ghi(chu, tien) {
      var d = new Date(), g = ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2);
      var li = document.createElement('li'); li.className = 'moi';
      li.innerHTML = '<span>' + g + ' · ' + chu + '</span><b>' + tien + '</b>';
      nk.insertBefore(li, nk.firstChild);
      while (nk.children.length > 4) nk.removeChild(nk.lastChild);
    }
    demo.querySelector('[data-nap]').addEventListener('click', function () {
      var cu = vi; vi += 20e6; chay(cu, vi); ghi('Ngân hàng báo có, ví cộng tiền', '+20.000.000đ');
    });
    demo.querySelector('[data-chia]').addEventListener('click', function () {
      if (vi < 10e6) { ghi('Ví còn ít, bấm nạp thêm', '—'); return; }
      var cu = vi; vi -= 10e6; tk.gg += 10e6; chay(cu, vi); ve(); ghi('Chia cho Google · KTA_0012_GG', '10.000.000đ');
    });
    tu.addEventListener('click', function () {
      var bat = tu.getAttribute('aria-pressed') !== 'true';
      tu.setAttribute('aria-pressed', bat ? 'true' : 'false');
      ghi(bat ? 'Bật tự nạp lại cho TikTok khi dưới 2 triệu' : 'Tắt tự nạp lại', '');
    });
    ve(); so.textContent = fmt(vi);
  }

  // Form: chưa nối máy chủ — ghi nhận tại chỗ
  document.querySelectorAll('form.form').forEach(function (f) {
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var tel = f.querySelector('input[type=tel]');
      if (tel && !/^0\d{9}$/.test(tel.value.replace(/\D/g, ''))) { tel.setCustomValidity('Số điện thoại gồm 10 chữ số, bắt đầu bằng 0.'); tel.reportValidity(); tel.setCustomValidity(''); return; }
      f.classList.add('sent');
    });
  });

  // Máy tính phí
  var calc = document.getElementById('calc');
  if (calc) {
    var tiers = {
      google: [[50e6, .06], [200e6, .05], [500e6, .04], [1e9, .035], [Infinity, .03]],
      meta: [[50e6, .06], [200e6, .05], [500e6, .045], [1e9, .04], [Infinity, .035]],
      tiktok: [[50e6, .07], [200e6, .06], [500e6, .05], [1e9, .045], [Infinity, .04]]
    };
    var inp = document.getElementById('spend'), plat = document.getElementById('plat'), vat = document.getElementById('vat');
    function run() {
      var s = parseFloat((inp.value || '0').replace(/\D/g, '')) || 0;
      var t = tiers[plat.value], rate = t[0][1];
      for (var i = 0; i < t.length; i++) { if (s < t[i][0]) { rate = t[i][1]; break; } }
      var fee = Math.max(s * rate, s > 0 && s < 50e6 ? 1.5e6 : 0);
      var v = parseFloat(vat.value), tax = (s + fee) * v;
      document.getElementById('o-rate').textContent = (rate * 100).toString().replace('.', ',') + '%';
      document.getElementById('o-fee').textContent = fmt(fee);
      document.getElementById('o-vat').textContent = fmt(tax);
      document.getElementById('o-tot').textContent = fmt(s + fee + tax);
    }
    inp.addEventListener('input', function () {
      var d = inp.value.replace(/\D/g, ''); inp.value = d ? parseInt(d, 10).toLocaleString('vi-VN') : ''; run();
    });
    plat.addEventListener('change', run); vat.addEventListener('change', run); run();
  }
})();
