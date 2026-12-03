/* KyteAds — bộ hiệu ứng, bản 2 (03/12/2026). Đi cùng hieu-ung.css. Không đổi chữ nào trên trang.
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
