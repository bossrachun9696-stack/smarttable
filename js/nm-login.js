/* ===== nm-login: ตัวช่วยหน้าล็อกอินสไตล์นูนนุ่ม ใช้ร่วมทุกแอป =====
   NMLogin({
     root:  กล่องเต็มจอ (ใส่คลาส nm-auth),  card: การ์ด (ใส่คลาส nm-card)
     mode:  () => 'login' | 'signup' | อื่น ๆ   (อ่านจากหน้าจอจริงของแอป)
     toSignup(), toLogin():  เรียกฟังก์ชันสลับเดิมของแอป
     titles: { login:[หัวข้อ, คำอธิบาย], signup:[...], forgot:[...] }
   })
   ไม่แตะการล็อกอินจริงของแอป แค่ตกแต่ง + เพิ่มปุ่มสลับ + เล่นแอนิเมชันพลิกการ์ดเมื่อโหมดเปลี่ยน */
(function () {
  var ICON = {
    login: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17 9V7a5 5 0 0 0-10 0v2a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-8a2 2 0 0 0-2-2Zm-8-2a3 3 0 0 1 6 0v2H9Zm4 9.7V18h-2v-1.3a2 2 0 1 1 2 0Z"/></svg>',
    signup: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 12a5 5 0 1 0 0-10 5 5 0 0 0 0 10Zm0 2c-4.4 0-8 2.2-8 5v1a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-1c0-2.8-3.6-5-8-5Z"/></svg>',
    other: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="8" cy="15" r="4"/><path d="M10.8 12.2 20 3M17 6l3 3M14 9l2 2"/></svg>'
  };
  var PLUS = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>';
  var BACK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>';

  window.NMLogin = function (o) {
    var root = o.root, card = o.card;
    if (!root || !card || root.dataset.nmReady) return;
    root.dataset.nmReady = '1';
    root.classList.add('nm-auth');
    card.classList.add('nm-card');
    var titles = o.titles || {};
    var T = {
      login: titles.login || ['ยินดีต้อนรับ', 'เข้าสู่ระบบเพื่อใช้งานต่อ'],
      signup: titles.signup || ['สร้างบัญชี', 'ใช้บัญชีเดียวกันได้ทุกแอป'],
      forgot: titles.forgot || ['ลืมรหัสผ่าน', 'ตั้งรหัสผ่านใหม่ด้วยรหัสกู้คืน']
    };

    ['nm-b1', 'nm-b2', 'nm-b3', 'nm-b4'].forEach(function (c) {
      var b = document.createElement('div'); b.className = 'nm-bubble ' + c; b.setAttribute('aria-hidden', 'true');
      root.insertBefore(b, root.firstChild);
    });

    var head = document.createElement('div');
    head.className = 'nm-head';
    head.innerHTML = '<div class="nm-icon"></div><h2 class="nm-title"></h2><p class="nm-sub"></p>';
    card.insertBefore(head, card.firstChild);

    var swap = document.createElement('div');
    swap.className = 'nm-swap';
    swap.innerHTML = '<span class="nm-swap-t"></span><button type="button" class="nm-round"></button>';
    card.appendChild(swap);
    var swapBtn = swap.querySelector('button');
    swapBtn.addEventListener('click', function () {
      if (cur === 'signup') { o.toLogin && o.toLogin(); } else { o.toSignup && o.toSignup(); }
      setTimeout(sync, 0);
    });

    var cur = null;
    function sync() {
      var m = 'login';
      try { m = o.mode() || 'login'; } catch (e) {}
      if (m === cur) return;
      var prev = cur; cur = m;
      var t = T[m];
      head.hidden = !t;
      if (t) {
        head.querySelector('.nm-icon').innerHTML = ICON[m] || ICON.other;
        head.querySelector('.nm-title').textContent = t[0];
        head.querySelector('.nm-sub').textContent = t[1];
      }
      if (m === 'signup') {
        swap.hidden = false;
        swap.querySelector('.nm-swap-t').textContent = 'มีบัญชีอยู่แล้ว?';
        swapBtn.innerHTML = BACK; swapBtn.setAttribute('aria-label', 'กลับไปหน้าเข้าสู่ระบบ');
      } else if (m === 'login') {
        swap.hidden = !o.toSignup;
        swap.querySelector('.nm-swap-t').textContent = 'ยังไม่มีบัญชี?';
        swapBtn.innerHTML = PLUS; swapBtn.setAttribute('aria-label', 'สมัครสมาชิก');
      } else {
        swap.hidden = true;
      }
      if (prev !== null) {
        card.classList.remove('nm-flip-in', 'nm-flip-back');
        void card.offsetWidth;
        card.classList.add(m === 'login' ? 'nm-flip-back' : 'nm-flip-in');
      }
    }
    card.addEventListener('animationend', function () { card.classList.remove('nm-flip-in', 'nm-flip-back'); });
    var mo = new MutationObserver(function () { sync(); });
    mo.observe(root, { subtree: true, attributes: true, attributeFilter: ['class', 'hidden', 'style'], childList: true, characterData: true });
    sync();
    return { sync: sync };
  };
})();
