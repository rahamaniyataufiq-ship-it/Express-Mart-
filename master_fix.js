/* EXPRESS MART CLEAN SYSTEM - PART 1 */
(function () {
  var h = "https:" + "//";
  var DB = h + "https://firebaseio.com";
  var NTFY = h + "ntfy.sh/em_orders_273413";
  var VER = "EM_FINAL_V3";

  try {
    if (localStorage.getItem("em_ver") !== VER) {
      if ("caches" in window) caches.keys().then(function (k) { k.forEach(function (n) { caches.delete(n); }); });
      localStorage.setItem("em_ver", VER);
    }
  } catch (e) {}

  window.EM_SYS = { db: DB, ntfy: NTFY, h: h };

  window.emRingBell = function (id, info) {
    fetch(NTFY, {
      method: "POST",
      headers: { "Title": "New Order " + (id || "Express Mart"), "Priority": "urgent", "Tags": "bell,shopping_cart" },
      body: info || "Express Mart par naya order aaya hai!"
    }).catch(function () {});
  };

  setInterval(function () {
    var txt = document.body.innerText || "";
    var m = txt.match(/Order ID:\s*(EM-\d+)/);
    if (m && sessionStorage.getItem("bell_" + m[1]) !== "1") {
      sessionStorage.setItem("bell_" + m[1], "1");
      window.emRingBell(m[1], "Naya Order Confirm: " + m[1]);
    }
  }, 1500);
})();
/* EXPRESS MART CLEAN SYSTEM - PART 2 (ADMIN + FULL PAGE INVOICE) */
(function () {
  var isAdmin = location.href.indexOf("admin") !== -1 || document.title.indexOf("Admin") !== -1;
  if (!isAdmin) return;
  var DB = window.EM_SYS.db;

  setInterval(function () {
    // 1. Delete All 100% Pakka
    document.querySelectorAll("button").forEach(function (b) {
      if (b.innerText.indexOf("Delete All") !== -1 && !b.dataset.ok) {
        b.dataset.ok = "1";
        var nb = b.cloneNode(true);
        b.parentNode.replaceChild(nb, b);
        nb.onclick = function (e) {
          e.preventDefault();
          if (!confirm("⚠️ पक्का! सभी पुराने व नए ऑर्डर्स (Pending + Delivered) हमेशा के लिए मिटा दें?")) return;
          fetch(DB + "/orders.json", { method: "DELETE" }).then(function () {
            alert("✅ सभी ऑर्डर्स साफ़ हो गए!");
            location.reload();
          });
        };
      }
    });

    // 2. Super Control Box (Poster + Sugar + Live All)
    if (!document.getElementById("em-master-box")) {
      var box = document.createElement("div");
      box.id = "em-master-box";
      box.style.cssText = "background:#fff8e1;border:2px solid #ff9800;border-radius:10px;padding:12px;margin:10px;font-family:sans-serif;";
      box.innerHTML =
        "<div style='font-weight:bold;color:#e65100;margin-bottom:8px;'>👑 Express Mart सुपर कंट्रोल</div>" +
        "<input id='em-poster-inp' placeholder='Welcome Poster Image Link डालें' style='width:100%;padding:8px;margin-bottom:6px;border:1px solid #ccc;border-radius:6px;box-sizing:border-box;'>" +
        "<div style='display:flex;gap:6px;flex-wrap:wrap;'>" +
        "<button id='em-save-poster' style='flex:1;background:#2e7d32;color:#fff;border:none;padding:8px;border-radius:6px;font-weight:bold;'>🖼️ Poster सेव</button>" +
        "<button id='em-sugar-btn' style='flex:1;background:#d84315;color:#fff;border:none;padding:8px;border-radius:6px;font-weight:bold;'>🍚 ₹9 चीनी ON/OFF</button>" +
        "<button id='em-live-all' style='flex:1;background:#1565c0;color:#fff;border:none;padding:8px;border-radius:6px;font-weight:bold;'>✅ Live All</button>" +
        "</div>";
      document.body.insertBefore(box, document.body.children[1] || document.body.firstChild);

      document.getElementById("em-save-poster").onclick = function () {
        var u = document.getElementById("em-poster-inp").value.trim();
        fetch(DB + "/settings/welcomePoster.json", { method: "PUT", body: JSON.stringify(u) }).then(function () { alert("✅ Poster सेव हो गया!"); });
      };
      document.getElementById("em-sugar-btn").onclick = function () {
        fetch(DB + "/settings/sugarOffer.json").then(function (r) { return r.json(); }).then(function (v) {
          fetch(DB + "/settings/sugarOffer.json", { method: "PUT", body: JSON.stringify(!v) }).then(function () { alert(!v ? "✅ ₹9 चीनी ऑफर ON!" : "⛔ ₹9 चीनी ऑफर OFF!"); });
        });
      };
      document.getElementById("em-live-all").onclick = function () {
        fetch(DB + "/products.json").then(function (r) { return r.json(); }).then(function (d) {
          if (!d) return;
          var up = {};
          Object.keys(d).forEach(function (k) { up[k + "/live"] = true; up[k + "/inStock"] = true; });
          fetch(DB + "/products.json", { method: "PATCH", body: JSON.stringify(up) }).then(function () { alert("✅ सभी सामान LIVE हो गए!"); });
        });
      };
    }

    // 3. Har Order Card par FULL PAGE INVOICE Button
    document.querySelectorAll("button").forEach(function (btn) {
      if (btn.innerText.indexOf("2x6 Label") !== -1 && !btn.dataset.invSet) {
        btn.dataset.invSet = "1";
        var card = btn.parentElement.parentElement;
        var fullBtn = document.createElement("button");
        fullBtn.innerText = "📄 Full Page Invoice";
        fullBtn.style.cssText = "background:#6a1b9a;color:#fff;border:none;padding:9px;border-radius:6px;font-weight:bold;margin-top:6px;width:100%;";
        fullBtn.onclick = function () {
          var lines = (card.innerText || "").split("\n").filter(function (l) {
            return l.trim() && l.indexOf("2x6") === -1 && l.indexOf("Dispatch") === -1 && l.indexOf("Assign") === -1 && l.indexOf("Invoice") === -1;
          });
          var w = window.open("", "_blank");
          w.document.write("<html><head><style>@page{size:A4;margin:10mm;}body{font-family:Arial,sans-serif;margin:0;padding:25px;border:3px solid #000;min-height:93vh;box-sizing:border-box;display:flex;flex-direction:column;justify-content:space-between;}.hdr{text-align:center;border-bottom:2px solid #000;padding-bottom:12px;}.box{font-size:19px;line-height:1.9;margin-top:20px;}.ftr{border-top:2px solid #000;padding-top:12px;text-align:center;font-size:16px;font-weight:bold;}</style></head><body>" +
            "<div><div class='hdr'><h1 style='margin:0;font-size:34px;'>EXPRESS MART</h1><p style='margin:6px 0 0;font-size:16px;'>Kauriram, Gorakhpur (PIN: 273413) • Retail Invoice</p></div>" +
            "<div class='box'>" + lines.map(function (x) { return "<div style='padding:8px 0;border-bottom:1px dashed #bbb;'>" + x + "</div>"; }).join("") + "</div></div>" +
            "<div class='ftr'>100% Open-Box Delivery • Express Mart से खरीदारी के लिए धन्यवाद!</div>" +
            "<script>window.print();<\/script></body></html>");
          w.document.close();
        };
        card.appendChild(fullBtn);
      }
    });
  }, 1500);
})();
/* EXPRESS MART CLEAN SYSTEM - PART 3 (DELIVERY WHATSAPP + APPROVED RETURNS) */
(function () {
  var isDel = location.href.indexOf("delivery") !== -1 || document.title.indexOf("Delivery") !== -1 || document.title.indexOf("Rider") !== -1;
  if (!isDel) return;
  var DB = window.EM_SYS.db;
  var h = window.EM_SYS.h;

  setInterval(function () {
    // 1. Out for Delivery WhatsApp Button har Packet par
    document.querySelectorAll("div").forEach(function (el) {
      var t = el.innerText || "";
      var ph = t.match(/\b[6-9]\d{9}\b/);
      if (ph && t.indexOf("EM-") !== -1 && t.length < 450 && !el.dataset.waOk) {
        el.dataset.waOk = "1";
        var wb = document.createElement("button");
        wb.innerText = "📲 Out for Delivery (WhatsApp)";
        wb.style.cssText = "background:#25D366;color:#fff;border:none;padding:10px;border-radius:6px;font-weight:bold;margin-top:8px;width:100%;font-size:14px;";
        wb.onclick = function () {
          var m = encodeURIComponent("नमस्ते! आपका Express Mart (Kauriram) का ऑर्डर Out for Delivery हो गया है। हमारा डिलीवरी पार्टनर जल्द ही आपके पते पर पहुँच रहा है। 100% Open-Box Delivery उपलब्ध है।");
          window.open(h + "wa.me/91" + ph[0] + "?text=" + m, "_blank");
        };
        el.appendChild(wb);
      }
    });

    // 2. Approved Return Pickups (Seedha Result, Bina Atke)
    if (!document.getElementById("em-approved-returns")) {
      var rb = document.createElement("div");
      rb.id = "em-approved-returns";
      rb.style.cssText = "background:#e3f2fd;border:2px solid #1976d2;border-radius:10px;padding:10px;margin:10px;font-family:sans-serif;";
      rb.innerHTML = "<div style='font-weight:bold;color:#0d47a1;'>🔄 Admin Approved Return Pickups</div><div id='em-ret-list' style='font-size:14px;margin-top:6px;color:#333;'>अभी कोई Approved Return नहीं है।</div>";
      document.body.insertBefore(rb, document.body.children[1] || document.body.firstChild);

      fetch(DB + "/returns.json").then(function (r) { return r.json(); }).then(function (data) {
        if (!data) return;
        var out = "";
        Object.keys(data).forEach(function (k) {
          var it = data[k];
          if (it && (it.status === "Approved" || it.approved === true)) {
            out += "<div style='background:#fff;padding:8px;border-radius:6px;margin-top:6px;border-left:4px solid #1976d2;'>" +
              "<b>ID: " + (it.orderId || k) + "</b> • " + (it.name || "Customer") + " (" + (it.phone || "") + ")<br>" +
              "सामान: " + (it.item || it.product || "Return") + "<br>" +
              "पता: " + (it.address || "Kauriram 273413") + "</div>";
          }
        });
        if (out) document.getElementById("em-ret-list").innerHTML = out;
      }).catch(function () {});
    }
  }, 1500);
})();

