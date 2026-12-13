/* my-site · 游戏柜
   加新游戏就在 GAMES 里复制一段改掉标题、说明和 file 路径。
   file 是相对站点根目录的路径，比如 "games/rikka-eye.html"。
   摆放顺序就是数组顺序；每张卡的颜色按位置自动在紫 / 金 / 酒红之间轮换。
*/
window.GAMES = [
  {
    title: "UNO · 三套玩法",
    desc: "经典 108 张、绝不留情、FLIP 双面牌，你 + 3 个 AI 随时开一局。",
    file: "games/uno.html",
    icon: '<span class="gi gi-uno"><i>UNO</i></span>',
    tag: "牌桌"
  },
  {
    title: "德州扑克 · 四张牌桌",
    desc: "现金桌、锦标赛、PLO、波陶，AI 会算胜率，手机竖屏能打。",
    file: "games/poker.html",
    icon: '<span class="gi gi-chip"><i></i></span>',
    tag: "牌桌"
  },
  {
    title: "跳棋 & 翻转棋",
    desc: "六角星的中国跳棋，外加一局 8×8 黑白棋，对手都是电脑。",
    file: "games/board.html",
    icon: '<span class="gi gi-discs"><i></i><i></i><i></i></span>',
    tag: "棋类"
  },
  {
    title: "国际象棋 · 对弈",
    desc: "完整规则，带实时胜率、ELO 段位和残局挑战。",
    file: "games/chess.html",
    icon: '<span class="gi gi-chess"><img src="assets/img/chess-knight.png" alt=""></span>',
    tag: "棋类"
  },
  {
    title: "西蒙记忆",
    desc: "看灯闪的次序，照着点回去，每一轮多一步。",
    file: "games/simon.html",
    icon: '<span class="gi gi-simon"><i></i><i></i><i></i><i></i></span>',
    tag: "记忆"
  },
  {
    title: "邪王真眼 · 光点挑战",
    desc: "20 秒内点掉不断冒出来的金色光点，看你能抓几个。鼠标和手指都行。",
    file: "games/rikka-eye.html",
    icon: '<span class="gi gi-eye"><img src="assets/img/rikka-eye.webp" alt=""></span>',
    tag: "反应力"
  }
];

(function () {
  "use strict";

  function makeCard(game, index) {
    var a = document.createElement("a");
    a.className = "game-card reveal";
    a.href = game.file;

    var thumb = document.createElement("div");
    thumb.className = "game-thumb gt-" + ((index % 4) + 1);
    var icon = document.createElement("span");
    icon.className = "game-icon";
    icon.innerHTML = game.icon || "";
    thumb.appendChild(icon);
    if (game.tag) {
      var float = document.createElement("span");
      float.className = "game-float";
      float.textContent = game.tag;
      thumb.appendChild(float);
    }

    var body = document.createElement("div");
    body.className = "game-body";
    var h3 = document.createElement("h3");
    h3.textContent = game.title;
    var p = document.createElement("p");
    p.textContent = game.desc;
    var play = document.createElement("span");
    play.className = "game-play";
    play.textContent = "开始玩 →";

    body.appendChild(h3);
    body.appendChild(p);
    body.appendChild(play);

    a.appendChild(thumb);
    a.appendChild(body);
    return a;
  }

  function makeEmpty() {
    var div = document.createElement("div");
    div.className = "game-card game-empty";
    var inner = document.createElement("div");
    inner.innerHTML = "<b>还有空位</b><span>把写好的 HTML 放进来，这里就会长出一张卡。</span>";
    div.appendChild(inner);
    return div;
  }

  document.querySelectorAll("[data-games]").forEach(function (box) {
    var limit = parseInt(box.getAttribute("data-limit"), 10);
    var slots = parseInt(box.getAttribute("data-slots"), 10);
    var list = (window.GAMES || []).slice(0, isNaN(limit) ? undefined : limit);

    if (!list.length) {
      box.appendChild(makeEmpty());
      return;
    }

    list.forEach(function (game, i) {
      box.appendChild(makeCard(game, i));
    });

    if (!isNaN(slots)) {
      for (var i = list.length; i < slots; i++) box.appendChild(makeEmpty());
    }
  });

  /* 卡片是脚本插进来的，滚动出现动画要重新挂一次 */
  var fresh = document.querySelectorAll(".reveal:not(.in)");
  if (fresh.length) {
    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("in");
            io.unobserve(entry.target);
          }
        });
      }, { threshold: 0.12, rootMargin: "0px 0px -8% 0px" });
      fresh.forEach(function (el) { io.observe(el); });
    } else {
      fresh.forEach(function (el) { el.classList.add("in"); });
    }
  }
})();