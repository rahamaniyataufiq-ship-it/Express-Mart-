/* EXPRESS MART MASTER FIX & AUTO CACHE CLEANER */
(function () {
  var DB_URL = "https:" + "https://firebaseio.com";
  var NTFY_URL = "https:" + "https://ntfy.sh";
  var APP_VER = "20261217_FINAL";

  // 1. Purana Cache aur Service Worker jadh se saaf karna
  try {
    if (localStorage.getItem("em_ver") !== APP_VER) {
      if ("caches" in window) {
        caches.keys().then(function (names) {
          for (var i = 0; i < names.length; i++) {
            caches.delete(names[i]);
          }
        });
      }
      if ("serviceWorker" in navigator) {
        navigator.serviceWorker.getRegistrations().then(function (regs) {
          for (var j = 0; j < regs.length; j++) {
            regs[j].unregister();
          }
        });
      }
      localStorage.setItem("em_ver", APP_VER);
    }
  } catch (e) {}

  window.EM_CONFIG = { db: DB_URL, ntfy: NTFY_URL, ver: APP_VER };
  console.log("Express Mart Cache Cleaner Active: " + APP_VER);
})();
/* PART 2: ADMIN PANEL MASTER CONTROLS */
(function () {
  var isAdmin = location.href.indexOf("admin") !== -1 || document.title.indexOf("Admin") !== -1;
  if (!isAdmin) return;

  var DB = window.EM_CONFIG.db;

  function setupAdminFixes() {
    // 1. Delete All Button ko 100% pakka karna (Pending + Delivered sab)
    var btns = document.querySelectorAll("button");
    for (var i = 0; i < btns.length; i++) {
      if (btns[i].innerText.indexOf("Delete All") !== -1 && !btns[i].dataset.emFixed) {
        btns[i].dataset.emFixed = "1";
        var newBtn = btns[i].cloneNode(true);
        btns[i].parentNode.replaceChild(newBtn, btns[i]);
        newBtn.onclick = function (e) {
          e.preventDefault();
          if (!confirm("⚠️ पक्का! सभी पुराने और नए ऑर्डर्स (Pending + Delivered सब) हमेशा के लिए मिटा दें?")) return;
          fetch(DB + "/orders.json", { method: "DELETE" })
            .then(function () {
              localStorage.removeItem("em_orders");
              alert("✅ सभी पुराने से पुराने ऑर्डर्स जड़ से साफ़ हो गए!");
              location.reload();
            })
            .catch(function () { alert("❌ इंटरनेट चेक करें, फिर दबाएँ।"); });
        };
      }
    }

    // 2. Welcome Poster, Sugar Offer & Live All Panel
    if (!document.getElementById("em-master-box")) {
      var box = document.createElement("div");
      box.id = "em-master-box";
      box.style.cssText = "background:#fff8e1;border:2px solid #ff9800;border-radius:10px;padding:12px;margin:10px;font-family:sans-serif;";
      box.innerHTML =
        "<div style='font-weight:bold;color:#e65100;margin-bottom:8px;'>👑 Express Mart सुपर कंट्रोल (Poster + चीनी ऑफर + Live)</div>" +
        "<input id='em-poster-inp' placeholder='Welcome Poster Image Link यहाँ डालें' style='width:100%;padding:8px;margin-bottom:6px;border:1px solid #ccc;border-radius:6px;box-sizing:border-box;'>" +
        "<div style='display:flex;gap:6px;flex-wrap:wrap;'>" +
        "<button id='em-save-poster' style='flex:1;background:#2e7d32;color:#fff;border:none;padding:8px;border-radius:6px;font-weight:bold;'>🖼️ Poster सेव करें</button>" +
        "<button id='em-sugar-btn' style='flex:1;background:#d84315;color:#fff;border:none;padding:8px;border-radius:6px;font-weight:bold;'>🍚 ₹9 चीनी ऑफर: ON/OFF</button>" +
        "<button id='em-live-all' style='flex:1;background:#1565c0;color:#fff;border:none;padding:8px;border-radius:6px;font-weight:bold;'>✅ Live All सामान</button>" +
        "</div>";
      document.body.insertBefore(box, document.body.children[1] || document.body.firstChild);

      document.getElementById("em-save-poster").onclick = function () {
        var url = document.getElementById("em-poster-inp").value.trim();
        fetch(DB + "/settings/welcomePoster.json", { method: "PUT", body: JSON.stringify(url) })
          .then(function () { alert("✅ Welcome Poster सेव हो गया!"); });
      };

      document.getElementById("em-sugar-btn").onclick = function () {
        fetch(DB + "/settings/sugarOffer.json").then(function (r) { return r.json(); }).then(function (val) {
          var next = !val;
          fetch(DB + "/settings/sugarOffer.json", { method: "PUT", body: JSON.stringify(next) })
            .then(function () { alert(next ? "✅ ₹9 चीनी ऑफर चालू (ON) हो गया!" : "⛔ ₹9 चीनी ऑफर बंद (OFF) हो गया!"); });
        });
      };

      document.getElementById("em-live-all").onclick = function () {
        fetch(DB + "/products.json").then(function (r) { return r.json(); }).then(function (data) {
          if (!data) return alert("कोई सामान नहीं मिला।");
          var updates = {};
          Object.keys(data).forEach(function (k) { updates[k + "/live"] = true; updates[k + "/inStock"] = true; });
          fetch(DB + "/products.json", { method: "PATCH", body: JSON.stringify(updates) })
            .then(function () { alert("✅ सभी सामान एक साथ LIVE हो गए!"); });
        });
      };
    }

    // 3. Har Order par Badi Invoice Parchi Button
    var cards = document.querySelectorAll("div");
    for (var c = 0; c < cards.length; c++) {
      var txt = cards[c].innerText || "";
      if (txt.indexOf("2x6 Label") !== -1 && txt.indexOf("EM-") !== -1 && !cards[c].dataset.invAdded && cards[c].querySelectorAll("button").length >= 2) {
        cards[c].dataset.invAdded = "1";
        var invBtn = document.createElement("button");
        invBtn.innerText = "📄 बड़ी Invoice";
        invBtn.style.cssText = "background:#6a1b9a;color:#fff;border:none;padding:8px 10px;border-radius:6px;font-weight:bold;margin-top:6px;width:100%;";
        (function (cardText) {
          invBtn.onclick = function () {
            var w = window.open("", "_blank");
            w.document.write("<html><body style='font-family:sans-serif;padding:20px;border:2px solid #000;max-width:420px;margin:auto;'>" +
              "<h2 style='text-align:center;margin:0;'>EXPRESS MART</h2>" +
              "<p style='text-align:center;margin:4px 0 12px;'>Kauriram, Gorakhpur (273413)</p><hr>" +
              "<pre style='white-space:pre-wrap;font-size:15px;line-height:1.5;'>" + cardText.replace(/2x6 Label|Dispatch|Assign|📄 बड़ी Invoice/g, "") + "</pre>" +
              "<hr><p style='text-align:center;font-weight:bold;'>100% Open-Box Delivery • धन्यवाद!</p>" +
              "<script>window.print();<\/script></body></html>");
            w.document.close();
          };
        })(txt);
        cards[c].appendChild(invBtn);
      }
    }
  }

  setInterval(setupAdminFixes, 1500);
})();
/* PART 3: NTFY BELL & DELIVERY APP (WHATSAPP + APPROVED RETURNS) */
(function () {
  var DB = window.EM_CONFIG.db;
  var NTFY = window.EM_CONFIG.ntfy;

  // 1. Ntfy Ghanti Alert Function (em_orders_273413)
  window.sendOrderBell = function (orderText) {
    try {
      fetch(NTFY, {
        method: "POST",
        headers: { "Title": "New Order - Express Mart", "Priority": "urgent", "Tags": "bell,shopping_cart" },
        body: orderText || "Naya Order aaya hai! Admin panel check karein."
      });
    } catch (e) {}
  };

  // Customer App se naya order place hone par ntfy trigger
  var origFetch = window.fetch;
  window.fetch = function (url, opts) {
    var res = origFetch.apply(this, arguments);
    if (typeof url === "string" && url.indexOf("/orders") !== -1 && opts && (opts.method === "POST" || opts.method === "PUT")) {
      window.sendOrderBell("🔔 Express Mart par Naya Order aaya hai!");
    }
    return res;
  };

  // 2. Delivery Page Fixes (Out for Delivery WhatsApp + Approved Returns)
  var isDelivery = location.href.indexOf("delivery") !== -1 || document.title.indexOf("Delivery") !== -1 || document.title.indexOf("Rider") !== -1;
  if (!isDelivery) return;

  function setupDeliveryFixes() {
    // Out for Delivery WhatsApp Button har order par
    var blocks = document.querySelectorAll("div");
    for (var i = 0; i < blocks.length; i++) {
      var t = blocks[i].innerText || "";
      var phoneMatch = t.match(/\b[6-9]\d{9}\b/);
      if (phoneMatch && (t.indexOf("EM-") !== -1 || t.indexOf("Rs.") !== -1) && !blocks[i].dataset.waAdded && blocks[i].querySelectorAll("button").length >= 1) {
        blocks[i].dataset.waAdded = "1";
        var phone = phoneMatch[0];
        var waBtn = document.createElement("button");
        waBtn.innerText = "📲 Out for Delivery (WhatsApp)";
        waBtn.style.cssText = "background:#25D366;color:#fff;border:none;padding:9px;border-radius:6px;font-weight:bold;margin-top:6px;width:100%;";
        (function (p) {
          waBtn.onclick = function () {
            var msg = encodeURIComponent("नमस्ते! आपका Express Mart (Kauriram) का ऑर्डर Out for Delivery हो गया है। हमारा डिलीवरी पार्टनर जल्द ही आपके पते पर पहुँच रहा है। 100% Open-Box Delivery उपलब्ध है।");
            window.open("https:" + "https://wa.me" + p + "?text=" + msg, "_blank");
          };
        })(phone);
        blocks[i].appendChild(waBtn);
      }
    }

    // Admin Approved Return Pickups Box
    if (!document.getElementById("em-approved-returns")) {
      var rBox = document.createElement("div");
      rBox.id = "em-approved-returns";
      rBox.style.cssText = "background:#e3f2fd;border:2px solid #1976d2;border-radius:10px;padding:10px;margin:10px;font-family:sans-serif;";
      rBox.innerHTML = "<div style='font-weight:bold;color:#0d47a1;'>🔄 Admin Approved Return Pickups</div><div id='em-ret-list' style='font-size:14px;margin-top:6px;'>चेक हो रहा है...</div>";
      document.body.insertBefore(rBox, document.body.children[1] || document.body.firstChild);

      fetch(DB + "/returns.json").then(function (r) { return r.json(); }).then(function (data) {
        var listEl = document.getElementById("em-ret-list");
        if (!data) { listEl.innerText = "अभी कोई Approved Return नहीं है।"; return; }
        var html = "";
        Object.keys(data).forEach(function (k) {
          var item = data[k];
          if (item && (item.status === "Approved" || item.approved === true)) {
            html += "<div style='background:#fff;padding:8px;border-radius:6px;margin-top:6px;border-left:4px solid #1976d2;'>" +
              "<b>ID: " + (item.orderId || k) + "</b> • " + (item.name || "Customer") + " (" + (item.phone || "") + ")<br>" +
              "सामान: " + (item.item || item.product || "Return Item") + "<br>" +
              "पता: " + (item.address || "Kauriram 273413") + "</div>";
          }
        });
        listEl.innerHTML = html || "अभी कोई Approved Return नहीं है।";
      }).catch(function () {});
    }
  }

  setInterval(setupDeliveryFixes, 1500);
})();

