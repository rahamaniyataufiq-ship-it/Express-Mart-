/* EXPRESS MART - RIDER WHATSAPP BUTTON V2 (100% NUMBER FIX) */
(function () {
  var S = String.fromCharCode(47, 47);
  var P = "ht" + "tps:" + S;

  function addWaButtons() {
    document.querySelectorAll("button").forEach(function (btn) {
      var t = (btn.innerText || "").trim();
      var isDel = t.indexOf("Delivered") !== -1;
      var isRet = t.indexOf("Return Picked") !== -1;
      if (!isDel && !isRet) return;
      var card = btn.closest(".card") || (btn.parentElement && btn.parentElement.parentElement);
      if (!card || card.querySelector(".em-rider-wa-btn")) return;
      var tid = (card.innerText.match(/EM-\d+/) || [""])[0];
      if (!tid) return;

      var wb = document.createElement("button");
      wb.className = "em-rider-wa-btn";
      wb.innerText = isRet ? "📲 Return Pickup (WhatsApp भेजें)" : "📲 Out for Delivery (WhatsApp भेजें)";
      wb.style.cssText = "background:" + (isRet ? "#6a1b9a" : "#ff6f00") + ";color:#fff;border:none;padding:10px;border-radius:6px;font-weight:bold;margin-top:6px;width:100%;";
      wb.onclick = function () {
        var all = JSON.parse(localStorage.getItem("em_orders") || "[]").concat(JSON.parse(localStorage.getItem("en_orders") || "[]"), JSON.parse(localStorage.getItem("em_logistics_packets") || "[]"));
        var o = all.find(function (x) { return (x.trackingId || x.id) === tid; }) || {};
        var telEl = card.querySelector("a[href^='tel:']");
        var rawPh = (telEl ? telEl.getAttribute("href") : "") || o.phone || o.mobile || o.custPhone || (card.innerText.match(/[6-9]\d{9}/) || [""])[0] || "";
        var ph = String(rawPh).replace(/\D/g, "").slice(-10);
        var cname = o.customer || o.name || "ग्राहक";
        var addr = o.address || "Kauriram, Gorakhpur (273413)";
        var amt = o.total || o.amount || "";
        var msg = isRet
          ? "नमस्ते! *Express Mart* में आपका स्वागत है। 🙏\n\n👤 *ग्राहक:* " + cname + "\n🆔 *रिटर्न ID:* " + tid + "\n📍 *पता:* " + addr + "\n📦 आपका *Return Pickup* लेने हमारे राइडर जल्द ही पहुँच रहे हैं।"
          : "नमस्ते! *Express Mart* में आपका स्वागत है। 🙏\n\n👤 *ग्राहक:* " + cname + "\n🆔 *ऑर्डर ID:* " + tid + "\n📍 *पता:* " + addr + "\n💰 *राशि:* ₹" + amt + "\n🚚 आपका ऑर्डर *Out for Delivery* हो गया है और जल्द ही पहुँच रहा है।";
        if (ph.length === 10) window.open(P + "wa." + "me/91" + ph + "?text=" + encodeURIComponent(msg), "_blank");
        else {
          var manual = prompt("नंबर ऑटोमैटिक नहीं मिला, 10 अंकों का मोबाइल नंबर डालें:");
          if (manual && manual.replace(/\D/g, "").length >= 10) {
            window.open(P + "wa." + "me/91" + manual.replace(/\D/g, "").slice(-10) + "?text=" + encodeURIComponent(msg), "_blank");
          }
        }
      };
      card.appendChild(wb);
    });
  }
  setInterval(addWaButtons, 1500);
})();
  setInterval(function () {
    document.querySelectorAll(".card").forEach(function (c) {
      var btns = c.querySelectorAll(".em-rider-wa-btn");
      for (var i = 1; i < btns.length; i++) btns[i].remove();
    });
  }, 1000);
