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