/* =========================================================
   MAXSUS TAKLIFNOMA - INPUT BILAN (TO'LIQ ISHLAYDI)
   ========================================================= */
(function () {
  "use strict";
  
  /* ===== 1. SOZLAMALAR ===== */
  var TO = "Ufora";
  var FROM = "Xojiakbar";
  var MSG =
    "Har bir kun Siz bilan yanada mazmunli bo'lishiga ishonaman. " +
    "Birga vaqt o'tkazsak, men uchun katta baxt bo'lardi.";
  var PLACES = [
    { emoji: "☕", label: "Kafe" },
    { emoji: "🎬", label: "Kino" },
    { emoji: "🌳", label: "Park" }
  ];
  var LABELS = [
    "Yo'q",
    "Iyeee 🥺",
    "Rostdana ? 🥺",
    "Aniq Yo'qmi ?",
    "Baribir Bo'lmaydi 🙃",
    "Baribir «Ha» 💗",
    "Hech qachon 😌",
    "Charchamadizmi bosorib ? 😴",
    "Taslim bo'ling endi 😴",
    "Boshqa iloji yoq «Ha»💗 bosasiz 😌"
  ];
  var HINTS = [
    "Hmm… «Yo'q» qochib ketdi",
    "Ushlab bo'lmedi",
    "«Ha» esa shu yerda kutmoqda 💗",
    "Yana urinib ko'ring… yoki «Ha» 😌",
    "«Yo'q» charchadi, taslim bo'ldi 😅",
    "Taqdirga tan bering — «Ha» 💞"
  ];
  var PAD = 12;
  var RADIUS = 120;
  
  // Telegram Bot sozlamalari
  var BOT_TOKEN = "YOUR_BOT_TOKEN"; // @BotFather dan oling
  var CHAT_ID = "@the_YXA";
  
  // Token mavjudligini tekshirish
  var HAS_TOKEN = BOT_TOKEN && BOT_TOKEN !== "YOUR_BOT_TOKEN" && BOT_TOKEN.length > 10;
  
  try {
    var q = new URLSearchParams(location.search);
    if (q.get("to")) TO = q.get("to").slice(0, 24);
    if (q.get("from")) FROM = q.get("from").slice(0, 24);
    if (q.get("msg")) MSG = q.get("msg").slice(0, 260);
  } catch (e) {}

  /* ===== 2. ELEMENTLAR ===== */
  function $(id) {
    return document.getElementById(id);
  }
  var wrap = $("wrap");
  var doneEl = $("done");
  var stepAsk = $("stepAsk");
  var stepPlan = $("stepPlan");
  var yesBtn = $("yesBtn");
  var noBtn = $("noBtn");
  var noSlot = $("noSlot");
  var hint = $("hint");
  var placeBox = $("placeChips");
  var sendBtn = $("sendBtn");
  var sendHint = $("sendHint");
  var doneSub = $("doneSub");
  var doneBye = $("doneBye");
  var againBtn = $("againBtn");
  
  // Yangi input elementlar
  var dateInput = $("dateInput");
  var timeInput = $("timeInput");
  var dateHint = $("dateHint");

  /* ===== 3. HOLAT ===== */
  var escapes = 0;
  var flying = false;
  var wiggle = 0;
  var lastFlee = 0;
  var place = null;
  var selectedDate = null;
  var selectedTime = null;
  var isSending = false;

  /* ===== 4. BOSHLANG'ICH TO'LDIRISH ===== */
  document.title = TO + " uchun maxsus taklifnoma 💌";
  $("toName").textContent = TO;
  $("fromName").textContent = "— " + FROM;
  $("msgText").textContent = MSG;
  noBtn.textContent = LABELS[0];
  
  // Inputlarga default qiymatlar
  var today = new Date();
  var tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);
  var dateStr = tomorrow.toISOString().split('T')[0];
  dateInput.value = dateStr;
  dateInput.min = dateStr;
  timeInput.value = "18:00";
  
  // Inputlarni sozlash
  dateInput.addEventListener("change", function() {
    selectedDate = dateInput.value;
    checkInputs();
  });
  timeInput.addEventListener("change", function() {
    selectedTime = timeInput.value;
    checkInputs();
  });
  
  // Boshlang'ich holat
  selectedDate = dateInput.value;
  selectedTime = timeInput.value;

  /* ===== 5. SUZUVCHI YURAKLAR ===== */
  (function () {
    var box = $("hearts");
    var g = ["💗", "💝", "💖", "❤️", "🌸", "✨", "💕"];
    var frag = document.createDocumentFragment();
    for (var i = 0; i < 14; i++) {
      var s = document.createElement("span");
      s.textContent = g[Math.floor(Math.random() * g.length)];
      s.style.left = Math.random() * 100 + "%";
      s.style.fontSize = 12 + Math.random() * 22 + "px";
      s.style.animationDelay = Math.random() * 9 + "s";
      s.style.animationDuration = 8 + Math.random() * 8 + "s";
      s.style.setProperty("--drift", (Math.random() - 0.5) * 160 + "px");
      frag.appendChild(s);
    }
    box.appendChild(frag);
  })();

  /* ===== 6. KONFETTI ===== */
  var fireConfetti = (function () {
    var cv = $("confetti");
    var ctx = cv.getContext("2d");
    var parts = [];
    var COLORS = ["#e6467f", "#c2185b", "#f9c2d8", "#ffd166", "#8ecae6", "#b892ff", "#ffffff"];
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    
    function resize() {
      cv.width = window.innerWidth * dpr;
      cv.height = window.innerHeight * dpr;
      cv.style.width = window.innerWidth + "px";
      cv.style.height = window.innerHeight + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();
    window.addEventListener("resize", resize);

    function loop() {
      var w = window.innerWidth;
      var h = window.innerHeight;
      ctx.clearRect(0, 0, w, h);
      for (var i = parts.length - 1; i >= 0; i--) {
        var p = parts[i];
        p.vy += 0.16;
        p.vx *= 0.995;
        p.x += p.vx;
        p.y += p.vy;
        p.rot += p.vr;
        p.life--;
        if (p.y > h + 40 || p.life <= 0) {
          parts.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.globalAlpha = Math.max(0, Math.min(1, p.life / 60));
        ctx.fillStyle = p.color;
        if (p.shape === 0) {
          ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
        } else if (p.shape === 1) {
          ctx.beginPath();
          ctx.arc(0, 0, p.size / 2.4, 0, Math.PI * 2);
          ctx.fill();
        } else {
          var s = p.size / 2.2;
          ctx.beginPath();
          ctx.moveTo(0, s * 0.6);
          ctx.bezierCurveTo(s * 1.4, -s * 0.5, s * 0.5, -s * 1.4, 0, -s * 0.5);
          ctx.bezierCurveTo(-s * 0.5, -s * 1.4, -s * 1.4, -s * 0.5, 0, s * 0.6);
          ctx.fill();
        }
        ctx.restore();
      }
      requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);

    return function () {
      var w = window.innerWidth;
      var h = window.innerHeight;
      var bursts = [
        { x: w * 0.15, y: h * 0.72, dir: 1, n: 55 },
        { x: w * 0.85, y: h * 0.72, dir: -1, n: 55 },
        { x: w * 0.5, y: h * 0.35, dir: 0, n: 70 }
      ];
      for (var b = 0; b < bursts.length; b++) {
        var B = bursts[b];
        for (var i = 0; i < B.n; i++) {
          var spread = B.dir === 0 ? Math.PI * 1.6 : Math.PI * 0.9;
          var ang = -Math.PI / 2 + (Math.random() - 0.5) * spread;
          var sp = 6 + Math.random() * 12;
          var m = B.dir === 0 ? 0.8 : B.dir * 1.1;
          parts.push({
            x: B.x,
            y: B.y,
            vx: Math.cos(ang) * sp * m,
            vy: Math.sin(ang) * sp,
            size: 6 + Math.random() * 10,
            rot: Math.random() * Math.PI,
            vr: (Math.random() - 0.5) * 0.3,
            color: COLORS[Math.floor(Math.random() * COLORS.length)],
            shape: Math.floor(Math.random() * 3),
            life: 120 + Math.random() * 120
          });
        }
      }
    };
  })();

  /* ===== 7. QOCHADIGAN "YO'Q" TUGMASI ===== */
  function clamp(v, lo, hi) {
    return v < lo ? lo : v > hi ? hi : v;
  }

  function flee(cx, cy) {
    if (stepAsk.classList.contains("hidden")) return;
    var now = Date.now();
    if (now - lastFlee < 80) return;
    lastFlee = now;
    
    var r = noBtn.getBoundingClientRect();
    var w = r.width || 150;
    var h = r.height || 54;
    var vw = window.innerWidth;
    var vh = window.innerHeight;

    if (!flying) {
      noSlot.style.width = w + "px";
      noSlot.style.height = h + "px";
      noBtn.classList.add("flying");
      noBtn.style.left = r.left + "px";
      noBtn.style.top = r.top + "px";
      document.body.appendChild(noBtn);
      flying = true;
    }

    var maxX = Math.max(PAD, vw - w - PAD);
    var maxY = Math.max(PAD, vh - h - PAD);
    
    if (typeof cx !== "number") {
      cx = r.left + w / 2;
      cy = r.top + h / 2;
    }

    var want = Math.min(340, Math.max(vw, vh) * 0.35);
    var bx = PAD;
    var by = PAD;
    var bd = -1;

    for (var i = 0; i < 30; i++) {
      var nx = PAD + Math.random() * (maxX - PAD);
      var ny = PAD + Math.random() * (maxY - PAD);
      var dx = nx + w / 2 - cx;
      var dy = ny + h / 2 - cy;
      var d = Math.sqrt(dx * dx + dy * dy);
      if (d > bd) {
        bd = d;
        bx = nx;
        by = ny;
      }
      if (d > want) break;
    }

    escapes++;
    wiggle++;
    noBtn.style.left = clamp(bx, PAD, maxX) + "px";
    noBtn.style.top = clamp(by, PAD, maxY) + "px";
    noBtn.style.transform =
      "rotate(" + (wiggle % 2 ? 5 : -5) + "deg) scale(" + (1 - Math.min(escapes, 8) * 0.025) + ")";
    noBtn.textContent = LABELS[Math.min(escapes, LABELS.length - 1)];
    hint.textContent = HINTS[Math.min(escapes - 1, HINTS.length - 1)];
    yesBtn.style.transform = "scale(" + (1 + Math.min(escapes, 9) * 0.07) + ")";
  }

  noBtn.addEventListener("mouseenter", function () {
    flee();
  });

  noBtn.addEventListener("pointerdown", function (e) {
    e.preventDefault();
    e.stopPropagation();
    flee(e.clientX, e.clientY);
  });

  noBtn.addEventListener(
    "touchstart",
    function (e) {
      e.preventDefault();
      var t = e.touches[0];
      if (t) flee(t.clientX, t.clientY);
      else flee();
    },
    { passive: false }
  );

  noBtn.addEventListener("click", function (e) {
    e.preventDefault();
  });

  noBtn.addEventListener("focus", function () {
    flee();
  });

  document.addEventListener(
    "mousemove",
    function (e) {
      if (stepAsk.classList.contains("hidden")) return;
      var r = noBtn.getBoundingClientRect();
      if (!r.width) return;
      var dx = e.clientX - (r.left + r.width / 2);
      var dy = e.clientY - (r.top + r.height / 2);
      if (Math.sqrt(dx * dx + dy * dy) < RADIUS) flee(e.clientX, e.clientY);
    },
    { passive: true }
  );

  window.addEventListener("resize", function () {
    if (!flying) return;
    var r = noBtn.getBoundingClientRect();
    noBtn.style.left = clamp(r.left, PAD, Math.max(PAD, window.innerWidth - r.width - PAD)) + "px";
    noBtn.style.top = clamp(r.top, PAD, Math.max(PAD, window.innerHeight - r.height - PAD)) + "px";
  });

  function resetNo() {
    if (flying) {
      noBtn.classList.remove("flying");
      noBtn.removeAttribute("style");
      noSlot.appendChild(noBtn);
      noSlot.style.width = "";
      noSlot.style.height = "";
      flying = false;
    }
    escapes = 0;
    wiggle = 0;
    noBtn.textContent = LABELS[0];
    hint.textContent = "";
    yesBtn.style.transform = "";
  }

  /* ===== 8. CHIPLAR (joy) ===== */
  function buildChips(box, items, pick) {
    for (var i = 0; i < items.length; i++) {
      (function (item) {
        var b = document.createElement("button");
        b.type = "button";
        b.className = "chip";
        var em = document.createElement("span");
        em.className = "em";
        em.textContent = item.emoji;
        b.appendChild(em);
        b.appendChild(document.createTextNode(item.label));
        b.addEventListener("click", function () {
          for (var k = 0; k < box.children.length; k++) {
            box.children[k].classList.remove("active");
          }
          b.classList.add("active");
          pick(item);
          checkInputs();
        });
        box.appendChild(b);
      })(items[i]);
    }
  }

  buildChips(placeBox, PLACES, function (i) {
    place = i;
  });

  /* ===== 9. INPUTLARNI TEKSHIRISH ===== */
  function checkInputs() {
    var dateOk = dateInput.value && dateInput.value.length > 0;
    var timeOk = timeInput.value && timeInput.value.length > 0;
    var placeOk = place !== null;
    
    var allOk = dateOk && timeOk && placeOk;
    
    sendBtn.disabled = !allOk;
    
    if (allOk) {
      sendHint.classList.add("hidden");
      dateHint.classList.add("hidden");
    } else {
      sendHint.classList.remove("hidden");
      if (!dateOk || !timeOk) {
        dateHint.classList.remove("hidden");
      } else {
        dateHint.classList.add("hidden");
      }
    }
    
    selectedDate = dateInput.value;
    selectedTime = timeInput.value;
  }

  /* ===== 10. FORMATLASH FUNKSIYASI ===== */
  function formatDateTime(dateStr, timeStr) {
    try {
      var dateObj = new Date(dateStr + "T" + timeStr);
      var options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
      var formattedDate = dateObj.toLocaleDateString('uz-UZ', options);
      var formattedTime = dateObj.toLocaleTimeString('uz-UZ', { hour: '2-digit', minute: '2-digit' });
      return { date: formattedDate, time: formattedTime };
    } catch(e) {
      return { date: dateStr, time: timeStr };
    }
  }

  /* ===== 11. TELEGRAMGA YUBORISH (TO'LIQ QAYTA YOZILDI) ===== */
  function sendToTelegram() {
    // 1. TEKSHIRISH
    if (!place || !selectedDate || !selectedTime) {
      alert("Iltimos, joy, kun va vaqtni tanlang!");
      return;
    }
    
    if (isSending) return;
    isSending = true;
    
    // 2. FORMATLASH
    var formatted = formatDateTime(selectedDate, selectedTime);
    var message = "📩 *Yangi Taklifnoma!*\n\n" +
                  "👤 *Kimdan:* " + FROM + "\n" +
                  "👤 *Kimga:* " + TO + "\n" +
                  "💬 *Xabar:* " + MSG + "\n\n" +
                  "📍 *Joy:* " + place.emoji + " " + place.label + "\n" +
                  "📅 *Kun:* " + formatted.date + "\n" +
                  "🕐 *Vaqt:* " + formatted.time + "\n\n" +
                  "✅ *Holat:* Qabul qilingan! 🎉";
    
    // 3. TOKEN YO'Q BO'LSA - LOCALDA SAQLASH
    if (!HAS_TOKEN) {
      console.log("%c📩 TELEGRAM XABARI", "font-size:20px;font-weight:bold;color:#e6467f;");
      console.log("%c━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━", "font-size:14px;color:#888;");
      console.log(message);
      console.log("%c━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━", "font-size:14px;color:#888;");
      console.log("%c💡 Bot tokeni o'rnatilmagan!", "font-size:14px;color:#ff6b6b;");
      console.log("%c💡 Token olish uchun @BotFather ga yozing", "font-size:14px;color:#ff6b6b;");
      
      // Localda saqlash
      var saveData = {
        from: FROM,
        to: TO,
        msg: MSG,
        place: place,
        date: selectedDate,
        time: selectedTime,
        dateTime: formatted.date + " " + formatted.time,
        message: message,
        timestamp: new Date().toISOString()
      };
      localStorage.setItem("invitation_data", JSON.stringify(saveData));
      
      // Natija ekrani
      doneSub.textContent =
        "✅ Xabar tayyor va saqlandi! 💌\n" +
        "📍 " + place.emoji + " " + place.label + "\n" +
        "📅 " + formatted.date + "\n" +
        "🕐 " + formatted.time;
      doneBye.textContent = "Bot tokeni o'rnatilganda avtomatik yuboriladi…";
      showDoneScreen();
      
      isSending = false;
      return;
    }
    
    // 4. TOKEN BOR - TELEGRAMGA YUBORISH
    sendBtn.disabled = true;
    sendBtn.textContent = "⏳ Yuborilmoqda...";
    
    var url = "https://api.telegram.org/bot" + BOT_TOKEN + "/sendMessage";
    var data = {
      chat_id: CHAT_ID,
      text: message,
      parse_mode: "Markdown",
      disable_web_page_preview: true
    };
    
    fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data)
    })
    .then(function(response) { return response.json(); })
    .then(function(data) {
      if (data.ok) {
        // Muvaffaqiyatli
        doneSub.textContent =
          "✅ Javobingiz yuborildi 💌\n" +
          "📍 " + place.emoji + " " + place.label + "\n" +
          "📅 " + formatted.date + "\n" +
          "🕐 " + formatted.time;
        doneBye.textContent = "Ko'rishguncha, " + TO + "! 💕";
        showDoneScreen();
        fireConfetti();
        setTimeout(fireConfetti, 700);
      } else {
        // Xatolik - saqlash
        saveToLocal(formatted);
        doneSub.textContent =
          "⚠️ Xabar yuborilmadi, lekin saqlandi!\n" +
          "📍 " + place.emoji + " " + place.label + "\n" +
          "📅 " + formatted.date + "\n" +
          "🕐 " + formatted.time;
        doneBye.textContent = "Qaytadan urinib ko'ring yoki " + FROM + " ga xabar bering…";
        showDoneScreen();
        fireConfetti();
      }
    })
    .catch(function(error) {
      // Internet yo'q - saqlash
      saveToLocal(formatted);
      doneSub.textContent =
        "📱 Internet yo'q, xabar saqlandi!\n" +
        "📍 " + place.emoji + " " + place.label + "\n" +
        "📅 " + formatted.date + "\n" +
        "🕐 " + formatted.time;
      doneBye.textContent = "Internet ulanganda avtomatik yuboriladi…";
      showDoneScreen();
      fireConfetti();
    })
    .finally(function() {
      sendBtn.disabled = false;
      sendBtn.textContent = "Yuborish 💌";
      isSending = false;
    });
  }
  
  // Yordamchi funksiyalar
  function saveToLocal(formatted) {
    var saveData = {
      from: FROM,
      to: TO,
      msg: MSG,
      place: place,
      date: selectedDate,
      time: selectedTime,
      dateTime: formatted.date + " " + formatted.time,
      timestamp: new Date().toISOString()
    };
    localStorage.setItem("invitation_data", JSON.stringify(saveData));
  }
  
  function showDoneScreen() {
    wrap.classList.add("hidden");
    doneEl.classList.remove("hidden");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  /* ===== 12. BOSQICHLAR ===== */
  yesBtn.addEventListener("click", function () {
    resetNo();
    stepAsk.classList.add("hidden");
    stepPlan.classList.remove("hidden");
    fireConfetti();
    setTimeout(function () {
      stepPlan.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 120);
    checkInputs();
  });

  sendBtn.addEventListener("click", function () {
    sendToTelegram();
  });

  againBtn.addEventListener("click", function () {
    doneEl.classList.add("hidden");
    wrap.classList.remove("hidden");
    stepPlan.classList.add("hidden");
    stepAsk.classList.remove("hidden");
    place = null;
    for (var i = 0; i < placeBox.children.length; i++) {
      placeBox.children[i].classList.remove("active");
    }
    checkInputs();
    resetNo();
  });

  // ===== 13. AVTOMATIK QAYTA YUBORISH =====
  function checkAndSendSaved() {
    var saved = localStorage.getItem("invitation_data");
    if (saved && HAS_TOKEN) {
      try {
        var data = JSON.parse(saved);
        if (data && data.from) {
          localStorage.removeItem("invitation_data");
          // Qayta yuborish
          sendToTelegram();
        }
      } catch(e) {}
    }
  }
  
  window.addEventListener("online", function() {
    checkAndSendSaved();
  });

  // Boshlang'ich tekshirish
  checkInputs();
  
  if (navigator.onLine && HAS_TOKEN) {
    setTimeout(checkAndSendSaved, 1500);
  }
  
  // Token holati haqida konsolga xabar
  if (!HAS_TOKEN) {
    console.log("%c⚠️ BOT TOKEN O'RNATILMAGAN!", "font-size:16px;font-weight:bold;color:#ff6b6b;");
    console.log("%c💡 Token olish uchun Telegram'da @BotFather ga yozing", "font-size:14px;color:#666;");
    console.log("%c💡 Token olgach, script.js dagi BOT_TOKEN ga qo'ying", "font-size:14px;color:#666;");
  } else {
    console.log("%c✅ BOT TOKEN O'RNATILGAN!", "font-size:16px;font-weight:bold;color:#4CAF50;");
    console.log("%c📩 Xabarlar @" + CHAT_ID + " ga yuboriladi", "font-size:14px;color:#666;");
  }
})();