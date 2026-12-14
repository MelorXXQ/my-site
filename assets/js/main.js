/* my-site · 全站交互
   1. 页脚年份
   2. 滚动出现动画
   3. 作品分类筛选
   4. 一键复制
   5. 联系表单校验（纯前端演示，不会真的发送）
*/
(function () {
  "use strict";

  /* ---------- 1. 页脚年份 ---------- */
  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* ---------- 2. 滚动出现 ---------- */
  var reveals = document.querySelectorAll(".reveal");
  if (reveals.length) {
    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              entry.target.classList.add("in");
              io.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.12, rootMargin: "0px 0px -8% 0px" }
      );
      reveals.forEach(function (el) { io.observe(el); });
    } else {
      reveals.forEach(function (el) { el.classList.add("in"); });
    }
  }

  /* ---------- 3. 作品分类筛选 ---------- */
  var filterBtns = document.querySelectorAll("[data-filter]");
  var items = document.querySelectorAll("[data-cat]");
  if (filterBtns.length && items.length) {
    filterBtns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        filterBtns.forEach(function (b) {
          b.classList.toggle("on", b === btn);
          b.setAttribute("aria-pressed", b === btn ? "true" : "false");
        });
        var key = btn.getAttribute("data-filter");
        items.forEach(function (item) {
          var cats = (item.getAttribute("data-cat") || "").split(/\s+/);
          var show = key === "all" || cats.indexOf(key) > -1;
          item.hidden = !show;
        });
      });
    });
  }

  /* ---------- 4. Toast ---------- */
  var toastEl = null;

  function toast(message) {
    if (!toastEl) {
      toastEl = document.createElement("div");
      toastEl.className = "toast";
      toastEl.setAttribute("role", "status");
      document.body.appendChild(toastEl);
    }
    toastEl.textContent = message;
    toastEl.classList.add("show");
    window.clearTimeout(toastEl._timer);
    toastEl._timer = window.setTimeout(function () {
      toastEl.classList.remove("show");
    }, 2400);
  }

  /* ---------- 5. 一键复制 ---------- */
  function legacyCopy(text) {
    var ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    var ok = false;
    try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
    document.body.removeChild(ta);
    return ok;
  }

  document.querySelectorAll("[data-copy]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var text = btn.getAttribute("data-copy") || "";
      if (!text) return;

      function done() { toast("已复制：" + text); }
      function fail() { toast("复制失败，请手动选中复制"); }

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done).catch(function () {
          legacyCopy(text) ? done() : fail();
        });
      } else {
        legacyCopy(text) ? done() : fail();
      }
    });
  });

  /* ---------- 6. 联系表单 ---------- */
  var form = document.getElementById("contact-form");
  if (form) {
    var fields = form.querySelectorAll("[data-valid]");

    function validate(input) {
      var wrap = input.closest(".field");
      var value = input.value.trim();
      var rule = input.getAttribute("data-valid");
      var ok = value.length > 0;

      if (ok && rule === "email") ok = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value);
      if (ok && rule === "min10") ok = value.length >= 10;

      if (wrap) wrap.classList.toggle("invalid", !ok);
      return ok;
    }

    fields.forEach(function (input) {
      input.addEventListener("input", function () {
        if (input.closest(".field").classList.contains("invalid")) validate(input);
      });
    });

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var allOk = true;
      fields.forEach(function (input) {
        if (!validate(input)) allOk = false;
      });

      if (!allOk) {
        var first = form.querySelector(".field.invalid input, .field.invalid textarea");
        if (first) first.focus();
        toast("还有几项没填好，检查一下标红的位置");
        return;
      }

      toast("这是静态演示页，消息不会真的发出去");
      form.reset();
    });
  }
})();

/* ---------- 7. 彩蛋：邪王真眼开眼
   电脑：↑↑↓↓←→←→ B A
   手机：连点品牌标记或首屏金色徽章 7 下
*/
(function () {
  "use strict";

  var KONAMI = ["arrowup", "arrowup", "arrowdown", "arrowdown", "arrowleft", "arrowright", "arrowleft", "arrowright", "b", "a"];
  var buffer = [];
  var taps = 0, tapTimer = null;
  var egg = null, hideTimer = null;

  function build() {
    var box = document.createElement("div");
    box.className = "egg";
    box.setAttribute("role", "dialog");
    box.setAttribute("aria-label", "邪王真眼");

    var halo = document.createElement("div");
    halo.className = "egg-halo";

    var inner = document.createElement("div");
    inner.className = "egg-inner";

    var img = document.createElement("img");
    img.src = "assets/img/rikka-egg.jpg";
    img.alt = "小鸟游六花张开双臂";

    var line = document.createElement("p");
    line.className = "egg-line";
    line.innerHTML = "邪王真眼，开眼。<span>不可视境界线，又往前推了一格。</span>";

    var close = document.createElement("button");
    close.className = "egg-close";
    close.type = "button";
    close.textContent = "收起来";
    close.addEventListener("click", hide);

    inner.appendChild(img);
    inner.appendChild(line);
    box.appendChild(halo);
    box.appendChild(inner);
    box.appendChild(close);
    box.addEventListener("click", function (ev) {
      if (ev.target === box) hide();
    });
    document.body.appendChild(box);
    return box;
  }

  function show() {
    if (!egg) egg = build();
    egg.classList.add("show");
    window.clearTimeout(hideTimer);
    hideTimer = window.setTimeout(hide, 6500);
  }

  function hide() {
    if (egg) egg.classList.remove("show");
    window.clearTimeout(hideTimer);
  }

  document.addEventListener("keydown", function (ev) {
    if (ev.key === "Escape") { hide(); return; }
    var k = String(ev.key || "").toLowerCase();
    buffer.push(k);
    if (buffer.length > KONAMI.length) buffer.shift();
    if (buffer.length === KONAMI.length && buffer.join(",") === KONAMI.join(",")) {
      buffer = [];
      show();
    }
  });

  function tap() {
    taps += 1;
    window.clearTimeout(tapTimer);
    tapTimer = window.setTimeout(function () { taps = 0; }, 1800);
    if (taps >= 7) { taps = 0; show(); }
  }

  document.querySelectorAll(".brand .mark, .hero-badge").forEach(function (el) {
    el.addEventListener("click", function (ev) {
      if (el.classList.contains("mark")) ev.preventDefault();
      tap();
    });
  });

  if (window.console && console.log) {
    console.log("%c彩蛋：试试 ↑↑↓↓←→←→BA", "color:#a674cf;font-size:13px");
  }
})();
/* ---------- 6. 指针柔光 ---------- */
(function () {
  "use strict";

  var fine = window.matchMedia && window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  if (!fine) return;

  var el = document.createElement("div");
  el.className = "cursor-glow";
  el.setAttribute("aria-hidden", "true");
  document.body.appendChild(el);

  var slow = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var EASE = slow ? 1 : 0.14;      // 系统要求减少动效时直接跟手，不做拖尾

  var x = 0, y = 0;          // 当前光晕位置
  var tx = 0, ty = 0;        // 目标位置
  var scale = 1, tScale = 1;
  var raf = 0;
  var visible = false;

  function frame() {
    x += (tx - x) * EASE;
    y += (ty - y) * EASE;
    scale += (tScale - scale) * 0.18;
    el.style.transform = "translate3d(" + x.toFixed(2) + "px," + y.toFixed(2) + "px,0) scale(" + scale.toFixed(3) + ")";

    if (Math.abs(tx - x) > 0.4 || Math.abs(ty - y) > 0.4 || Math.abs(tScale - scale) > 0.002) {
      raf = window.requestAnimationFrame(frame);
    } else {
      raf = 0;
    }
  }

  function kick() { if (!raf) raf = window.requestAnimationFrame(frame); }

  function onMove(e) {
    if (e.pointerType && e.pointerType !== "mouse" && e.pointerType !== "pen") return;
    tx = e.clientX;
    ty = e.clientY;
    if (!visible) {
      // 第一次出现时直接落位，避免光晕从角落飞过来
      x = tx; y = ty; visible = true;
      el.style.transform = "translate3d(" + x.toFixed(2) + "px," + y.toFixed(2) + "px,0) scale(1)";
      el.classList.add("on");
    }
    kick();
  }

  window.addEventListener("pointermove", onMove, { passive: true });

  window.addEventListener("pointerdown", function () {
    tScale = 0.94;
    kick();
  }, { passive: true });

  window.addEventListener("pointerup", function () {
    tScale = 1;
    kick();
  }, { passive: true });

  document.addEventListener("mouseleave", function () {
    visible = false;
    el.classList.remove("on");
  });
})();
/* ---------- 8. 「不要点！」 ---------- */
(function () {
  "use strict";

  var open = document.getElementById("trap-open");
  var modal = document.getElementById("trap-modal");
  var close = document.getElementById("trap-close");
  var audio = document.getElementById("trap-audio");
  if (!open || !modal) return;

  function show() {
    modal.hidden = false;
    document.body.style.overflow = "hidden";
    if (audio) {
      try {
        audio.currentTime = 0;
        var p = audio.play();
        if (p && p.catch) p.catch(function () {});
      } catch (e) {}
    }
  }

  function hide() {
    modal.hidden = true;
    document.body.style.overflow = "";
    if (audio) {
      try {
        audio.pause();
        audio.currentTime = 0;
      } catch (e) {}
    }
  }

  open.addEventListener("click", show);

  if (close) close.addEventListener("click", hide);

  /* 点遮罩不关，Esc 也不关——只有右上角那个看不见的点能关 */
  modal.addEventListener("keydown", function (e) {
    if (e.key === "Escape") e.preventDefault();
  });
})();
/* ---------- 右上角导航：液态玻璃镜片 ---------- */
(function () {
  var menu = document.querySelector(".menu");
  if (!menu) return;

  var lens = document.createElement("span");
  lens.className = "lens";
  lens.setAttribute("aria-hidden", "true");
  menu.insertBefore(lens, menu.firstChild);

  var links = Array.prototype.slice.call(menu.querySelectorAll("a"));
  if (!links.length) return;
  var active = menu.querySelector("a.active") || links[0];

  var stretchTimer = null;

  function sizes() {
    var narrow = window.innerWidth <= 720;
    return { x: narrow ? 14 : 26, y: narrow ? -4 : -6 };
  }

  /* 镜片尺寸固定成“最宽的那一项 + 一点余量”，之后只滑动不缩放尺寸，
     这样浏览器只会合成一层，不会留残影 */
  function measure() {
    var g = sizes();
    var maxW = 0, maxH = 0;
    links.forEach(function (a) {
      var r = a.getBoundingClientRect();
      if (r.width > maxW) maxW = r.width;
      if (r.height > maxH) maxH = r.height;
    });
    if (!maxW) return;
    lens.style.width = Math.round(maxW + g.x) + "px";
    lens.style.height = Math.round(maxH + g.y) + "px";
    place(active, true);
  }

  function place(el, instant) {
    if (!el) return;
    var m = menu.getBoundingClientRect();
    var cs = getComputedStyle(menu);
    var bl = parseFloat(cs.borderLeftWidth) || 0;
    var bt = parseFloat(cs.borderTopWidth) || 0;
    var r = el.getBoundingClientRect();
    var lw = lens.offsetWidth, lh = lens.offsetHeight;
    if (!lw || !r.width) return;
    var innerW = m.width - bl - (parseFloat(cs.borderRightWidth) || 0);
    /* 中心对齐标签中心，再收在胶囊内侧 */
    var x = r.left - m.left - bl + r.width / 2 - lw / 2;
    x = Math.max(3, Math.min(x, innerW - lw - 3));
    var y = r.top - m.top - bt + r.height / 2 - lh / 2;

    if (instant) {
      lens.style.transition = "none";
      lens.style.setProperty("--x", x + "px");
      lens.style.setProperty("--y", y + "px");
      lens.style.setProperty("--sx", "1");
      lens.style.setProperty("--sy", "1");
      void lens.offsetWidth;
      lens.style.transition = "";
      return;
    }

    lens.style.setProperty("--x", x + "px");
    lens.style.setProperty("--y", y + "px");
    /* 出发时拉长一点、压扁一点，到位再弹回，做出液态拖尾 */
    lens.style.setProperty("--sx", "1.16");
    lens.style.setProperty("--sy", "0.86");
    clearTimeout(stretchTimer);
    stretchTimer = setTimeout(function () {
      lens.style.setProperty("--sx", "1");
      lens.style.setProperty("--sy", "1");
    }, 70);
  }

  measure();
  window.addEventListener("load", measure);
  window.addEventListener("resize", measure);

  links.forEach(function (a) {
    a.addEventListener("mouseenter", function () { place(a); });
    a.addEventListener("focus", function () { place(a); });
  });
  menu.addEventListener("mouseleave", function () { place(active); });
})();
/* ---------- 9. 首屏六花头像：点一下说话 ---------- */
(function () {
  "use strict";

  var art = document.getElementById("hero-art");
  var voice = document.getElementById("rikka-voice");
  if (!art || !voice) return;

  function ripple(x, y) {
    var dot = document.createElement("span");
    dot.className = "hero-ripple";
    dot.style.setProperty("--rx", x + "px");
    dot.style.setProperty("--ry", y + "px");
    art.appendChild(dot);
    window.setTimeout(function () {
      if (dot.parentNode) dot.parentNode.removeChild(dot);
    }, 820);
  }

  function hushOthers() {
    var all = document.getElementsByTagName("audio");
    for (var i = 0; i < all.length; i++) {
      if (all[i] === voice) continue;
      if (!all[i].paused) {
        try {
          all[i].pause();
          all[i].currentTime = 0;
        } catch (e) {}
      }
    }
  }

  function start() {
    hushOthers();
    art.classList.add("is-playing");
    try {
      voice.currentTime = 0;
      var p = voice.play();
      if (p && p.catch) {
        p.catch(function () { art.classList.remove("is-playing"); });
      }
    } catch (e) {
      art.classList.remove("is-playing");
    }
  }

  function stop() {
    art.classList.remove("is-playing");
    try {
      voice.pause();
      voice.currentTime = 0;
    } catch (e) {}
  }

  function tap(ev) {
    var rect = art.getBoundingClientRect();
    var x = ev && ev.clientX ? ev.clientX - rect.left : rect.width / 2;
    var y = ev && ev.clientY ? ev.clientY - rect.top : rect.height / 2;
    ripple(x, y);
    if (voice.paused) start();
    else stop();
  }

  art.addEventListener("click", tap);

  art.addEventListener("keydown", function (ev) {
    if (ev.key === "Enter" || ev.key === " " || ev.key === "Spacebar") {
      ev.preventDefault();
      tap(null);
    }
  });

  voice.addEventListener("ended", function () {
    art.classList.remove("is-playing");
  });
})();