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

;/* KyteAds — bộ hiệu ứng, bản 2 (03/12/2026). Đi cùng hieu-ung.css. Không đổi chữ nào trên trang.
   Chậm, mượt; mắt dồn vào con số: số đếm lên, số tiền ví tự chạy, hóa đơn chạy số, máy tính phí đổi số mượt. */
(function () {
  var doc = document;
  var giam = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var coIO = 'IntersectionObserver' in window;
  var vh = window.innerHeight || 800;
  var em4 = function (p) { return 1 - Math.pow(1 - p, 4); };          // dừng êm ở cuối
  var vnd = function (n) { return Math.round(n).toLocaleString('vi-VN'); };

  // ---------- Số chạy: dùng chung ----------
  var MAU = /^(\D*?)(\d{1,3}(?:\.\d{3})+|\d+(?:,\d+)?)(\D*)$/;
  function tach(chu) {
    var m = (chu || '').trim().match(MAU); if (!m) return null;
    return { truoc: m[1], sau: m[3], nghin: m[2].indexOf('.') > -1, le: m[2].indexOf(',') > -1 ? m[2].split(',')[1].length : 0,
             so: parseFloat(m[2].replace(/\./g, '').replace(',', '.')) };
  }
  function viet(t, v) {
    var s = t.le ? v.toFixed(t.le).replace('.', ',') : t.nghin ? vnd(v) : String(Math.round(v));
    return t.truoc + s + t.sau;
  }
  function chot(el) { el.classList.remove('so-chot'); void el.offsetWidth; el.classList.add('so-chot');
    setTimeout(function () { el.classList.remove('so-chot'); }, 2600); }
  // chạy số từ `tu` tới giá trị trong chữ `dich`; ai khác sửa chữ giữa chừng thì nhường
  function chaySo(el, dich, o) {
    o = o || {}; var t = tach(dich);
    if (!t || giam) { el.textContent = dich; if (o.xong) o.xong(); return; }
    var tu = o.tu || 0, dai = o.dai || 2200, t0 = null, cuoi = null;
    setTimeout(function () {
      (function buoc(now) {
        if (cuoi !== null && el.textContent !== cuoi) return;          // site.js hay người bấm đã đổi số
        if (!t0) t0 = now;
        var p = Math.min((now - t0) / dai, 1);
        cuoi = p >= 1 ? dich : viet(t, tu + (t.so - tu) * em4(p));
        el.textContent = cuoi;
        if (p < 1) requestAnimationFrame(buoc); else { if (o.sang !== false) chot(el); if (o.xong) o.xong(); }
      })(performance.now());
    }, o.tre || 0);
  }

  // ---------- 1. Hiện dần khi cuộn tới ----------
  var CHON = [
    '.head', '.nen-tang .hang', '.card', '.steps li', '.moc li', '.dv-list li', '.faq details',
    '.tbl', '.demo', '.calc', '.cta-band', '.post', '.answer', '.expert', '.trich', '.nguoi-anh',
    '.checks li', '.prose > h2', '.prose > .note', '.prose > .proof', '.anh-bai', '.chips',
    '.anh-that figure', '.anh-lop figure', '.anh-doi figure'
  ].join(',');
  var ds = [];
  doc.querySelectorAll(CHON).forEach(function (el) {
    if (el.closest('.hero, .dau-panel, .top, footer, .to-hd')) return;
    if (el.parentElement && el.parentElement.closest('.hu')) return;
    ds.push(el);
  });
  if (!giam && coIO) {
    ds.forEach(function (el) {
      if (el.getBoundingClientRect().top < vh * 0.9) return;
      var i = 0, s = el.previousElementSibling;
      while (s) { if (s.classList.contains('hu')) i++; s = s.previousElementSibling; }
      el.classList.add('hu');
      if (el.matches('.cta-band, .demo, .calc, .anh-that figure, .anh-lop figure, .anh-doi figure')) el.classList.add('hu-zoom');
      if (el.matches('.nguoi-anh')) el.classList.add('hu-trai');
      if (i) el.style.setProperty('--tre-hu', Math.min(i * 0.12, 0.6) + 's');
    });
  }

  // ---------- 2. Phần "bật" khi tới + số đếm ----------
  var bat = [];
  doc.querySelectorAll('.eyebrow, .steps, .to-hd').forEach(function (el) { bat.push(el); });
  doc.querySelectorAll('.stat b, .moc b, .nen-tang .phi b, .demo .so').forEach(function (el) {
    var t = tach(el.textContent);
    if (!t || /^\//.test(t.sau) || el.children.length || /^(19|20)\d\d$/.test(String(t.so))) return;
    el.setAttribute('data-dem', el.textContent.trim()); bat.push(el);
  });

  function hien(el) {
    if (el.classList.contains('da-hien')) return;
    el.classList.add('da-hien');
    if (el.classList.contains('hu')) {
      var tre = parseFloat(el.style.getPropertyValue('--tre-hu')) || 0;
      setTimeout(function () { el.classList.remove('hu', 'hu-zoom', 'hu-trai'); el.style.removeProperty('--tre-hu'); }, 1700 + tre * 1000);
    }
    if (el.hasAttribute('data-dem')) {
      var anhEm = el.closest('.nen-tang') ? Array.prototype.indexOf.call(el.closest('.hang').children, el.closest('a')) : 0;
      chaySo(el, el.getAttribute('data-dem'), { dai: 1800, tre: 200 + anhEm * 300 });
    }
    if (el.classList.contains('to-hd')) {                                // hóa đơn: từng dòng tiền chạy lần lượt
      el.querySelectorAll('.dong:not(.tong) span:last-child').forEach(function (sp, k) {
        var goc = sp.textContent.trim(); if (!tach(goc)) return;
        if (!giam) sp.textContent = viet(tach(goc), 0);
        chaySo(sp, goc, { dai: 1600, tre: 300 + k * 550 });
      });
    }
  }

  // ---------- 3. Ví đầu trang: đếm lên, rồi tiền tự chạy chậm theo quảng cáo ----------
  var vi = doc.querySelector('.vi-dem'), soVi = vi && vi.querySelector('.so');
  if (soVi) {
    var gocVi = soVi.textContent.trim(), tVi = tach(gocVi);
    if (tVi && !giam) {
      soVi.textContent = viet(tVi, tVi.so * 0.6);
      chaySo(soVi, gocVi, { tu: tVi.so * 0.6, dai: 2600, tre: 1400, xong: batDauChay });
    }
  }
  function batDauChay() {
    if (giam) return;
    var con = tVi.so, nhin = true, nen = [['Google', 'var(--google)', 0], ['Meta', 'var(--meta)', 1], ['TikTok', 'var(--tiktok)', 2]];
    var acc = vi.querySelectorAll('.acc b');
    if (coIO) new IntersectionObserver(function (es) { nhin = es[0].isIntersecting; }).observe(vi);
    (function lap() {
      setTimeout(function () {
        if (nhin && !doc.hidden) {
          var r = Math.random(), n = r < .5 ? nen[0] : r < .82 ? nen[1] : nen[2];
          var tru = (12 + Math.floor(Math.random() * 37)) * 1000, cu = con; con -= tru;
          chaySo(soVi, viet(tVi, con), { tu: cu, dai: 1400, sang: false });
          var chip = doc.createElement('span'); chip.className = 'bay-so';
          chip.innerHTML = '<i style="background:' + n[1] + '"></i>−' + vnd(tru) + 'đ · ' + n[0];
          vi.appendChild(chip); setTimeout(function () { chip.remove(); }, 2900);
          var b = acc[n[2]]; if (b) { b.classList.add('nhay'); setTimeout(function () { b.classList.remove('nhay'); }, 1300); }
        }
        lap();
      }, 3200 + Math.random() * 1600);
    })();
  }

  // ---------- Quan sát cuộn ----------
  var tatCa = ds.concat(bat);
  if (giam || !coIO) {
    tatCa.forEach(function (el) { el.classList.add('da-hien'); });
  } else {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { hien(e.target); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -10% 0px', threshold: 0.15 });
    tatCa.forEach(function (el) { io.observe(el); });
  }

  // ---------- 4. Máy tính phí: số đổi mượt khi khách nhập ----------
  if (!giam && 'MutationObserver' in window) {
    ['o-fee', 'o-vat', 'o-tot'].forEach(function (id) {
      var el = doc.getElementById(id); if (!el) return;
      var dang = el.textContent, ghi = false, raf = 0;
      new MutationObserver(function () {
        if (ghi) return;
        var moi = el.textContent, a = tach(dang), b = tach(moi);
        if (!a || !b || a.so === b.so) { dang = moi; return; }
        ghi = true; el.textContent = dang; ghi = false;
        cancelAnimationFrame(raf);
        var t0 = null, tu = a.so;
        (function buoc(now) {
          if (!t0) t0 = now; var p = Math.min((now - t0) / 700, 1);
          ghi = true; el.textContent = p >= 1 ? moi : viet(b, tu + (b.so - tu) * em4(p)); ghi = false;
          dang = el.textContent; if (p < 1) raf = requestAnimationFrame(buoc);
        })(performance.now());
      }).observe(el, { childList: true, characterData: true, subtree: true });
    });
  }

  // ---------- 5. Vệt sáng theo chuột trên thẻ ----------
  doc.querySelectorAll('.card, .post, .expert').forEach(function (el) { el.classList.add('sang'); });
  if (window.matchMedia && window.matchMedia('(hover: hover)').matches) {
    doc.addEventListener('pointermove', function (e) {
      var el = e.target.closest && e.target.closest('.sang'); if (!el) return;
      var r = el.getBoundingClientRect();
      el.style.setProperty('--mx', (e.clientX - r.left) + 'px'); el.style.setProperty('--my', (e.clientY - r.top) + 'px');
    }, { passive: true });
  }

  // ---------- 6. Bấm ảnh để xem lớn ----------
  doc.querySelectorAll('.anh-that figure, .anh-lop figure, .anh-doi figure, .nguoi-anh.co-anh').forEach(function (f) {
    var img = f.querySelector('img'); if (!img) return;
    f.classList.add('co-xem-lon');
    img.addEventListener('click', function () {
      var cap = f.querySelector('figcaption'), lop = doc.createElement('div');
      lop.className = 'xem-lon'; lop.setAttribute('role', 'dialog'); lop.setAttribute('aria-label', img.alt);
      var to = doc.createElement('img'); to.src = img.getAttribute('src'); to.alt = img.alt; lop.appendChild(to);
      if (cap) { var p = doc.createElement('p'); p.textContent = cap.textContent; lop.appendChild(p); }
      function dong() { lop.classList.remove('mo'); doc.removeEventListener('keydown', phim); setTimeout(function () { lop.remove(); }, giam ? 0 : 450); }
      function phim(e) { if (e.key === 'Escape') dong(); }
      lop.addEventListener('click', dong); doc.addEventListener('keydown', phim);
      doc.body.appendChild(lop); requestAnimationFrame(function () { lop.classList.add('mo'); });
    });
  });

  // ---------- 7. Nút lên đầu trang hình cánh diều ----------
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

;/* KyteAds — bản 3 (03/12/2026): thao tác trên điện thoại + chống nhúng trang. Nạp sau hieu-ung.js. */
(function () {
  var doc = document, w = window;

  // Bảo vệ: không cho web khác nhúng kyteads.com vào khung để lừa khách bấm (clickjacking)
  var may = location.hostname;
  if ((may === 'kyteads.com' || may === 'www.kyteads.com') && w.top !== w.self) {
    try { w.top.location = w.self.location.href; } catch (e) { doc.documentElement.style.display = 'none'; }
    return;
  }
  var giam = w.matchMedia && w.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function laO(el) { return el && el.matches && el.matches('input, select, textarea'); }

  // Menu: chạm ra ngoài hoặc bấm Esc thì đóng
  var btn = doc.querySelector('.menu-btn'), nav = doc.getElementById('nav');
  function dongMenu() {
    if (nav && btn && nav.classList.contains('open')) { nav.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); }
  }
  doc.addEventListener('click', function (e) { if (!e.target.closest || !e.target.closest('.top')) dongMenu(); });
  doc.addEventListener('keydown', function (e) { if (e.key === 'Escape') dongMenu(); });

  // Thanh nút dưới: ẩn khi khách đang gõ form để không che ô nhập
  var mbar = doc.querySelector('.mbar');
  if (mbar) {
    doc.addEventListener('focusin', function (e) { if (laO(e.target)) mbar.classList.add('an'); });
    doc.addEventListener('focusout', function () {
      setTimeout(function () { if (!laO(doc.activeElement)) mbar.classList.remove('an'); }, 150);
    });
  }

  // Nhóm nỗi đau: vuốt ngang trên nội dung để đổi nhóm; nhóm đang chọn tự trượt ra giữa dải
  doc.querySelectorAll('[data-tabs]').forEach(function (box) {
    var dai = box.querySelector('[role=tablist]'), tabs = box.querySelectorAll('[role=tab]');
    if (!dai || !tabs.length) return;
    function giua(t) {
      if (dai.scrollWidth <= dai.clientWidth + 4) return;
      var trai = t.getBoundingClientRect().left - dai.getBoundingClientRect().left + dai.scrollLeft;
      dai.scrollTo({ left: trai - (dai.clientWidth - t.offsetWidth) / 2, behavior: giam ? 'auto' : 'smooth' });
    }
    tabs.forEach(function (t) { t.addEventListener('click', function () { giua(t); }); });
    var x0 = null, y0 = 0;
    box.querySelectorAll('[role=tabpanel]').forEach(function (p) {
      p.addEventListener('touchstart', function (e) { var c = e.touches[0]; x0 = c.clientX; y0 = c.clientY; }, { passive: true });
      p.addEventListener('touchend', function (e) {
        if (x0 === null) return;
        var c = e.changedTouches[0], dx = c.clientX - x0, dy = c.clientY - y0; x0 = null;
        if (Math.abs(dx) < 56 || Math.abs(dx) < Math.abs(dy) * 1.8) return;
        var i = 0; tabs.forEach(function (t, k) { if (t.getAttribute('aria-selected') === 'true') i = k; });
        var k = i + (dx < 0 ? 1 : -1);
        if (k >= 0 && k < tabs.length) tabs[k].click();
      }, { passive: true });
    });
  });
})();
