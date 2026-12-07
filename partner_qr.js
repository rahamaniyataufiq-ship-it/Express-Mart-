// Express Mart - Branded Customer QR Referral & Rs.10 Commission Tracker
(function(){
  var DB = "https://firebaseio.com";
  var DOWNLOAD_PAGE = "https://github.io";
  var COMM_RATE = 10;

  function injectQrButton() {
    if (document.getElementById("emPartnerQrBtn")) return;
    var cur = null;
    try { cur = JSON.parse(localStorage.getItem("em_p_cur")); } catch(e) {}
    if (!cur || !cur.phone) return;

    var btn = document.createElement("button");
    btn.id = "emPartnerQrBtn";
    btn.innerHTML = "📲 Express Mart QR (₹10)";
    btn.style.cssText = "position:fixed;bottom:16px;right:16px;background:linear-gradient(135deg,#2874F0,#1e3a8a);color:#fff;border:2px solid #facc15;padding:10px 16px;border-radius:30px;font-weight:900;font-size:13px;z-index:9998;box-shadow:0 4px 14px rgba(0,0,0,0.35);cursor:pointer";
    btn.onclick = function() { openPartnerQrModal(cur); };
    document.body.appendChild(btn);
  }

  function openPartnerQrModal(partner) {
    var old = document.getElementById("emQrModal");
    if (old) old.remove();

    var refLink = DOWNLOAD_PAGE + "?ref=" + encodeURIComponent(partner.phone) + "&pname=" + encodeURIComponent(partner.name || "Partner");
    var qrImgUrl = "https://qrserver.com" + encodeURIComponent(refLink);

    var m = document.createElement("div");
    m.id = "emQrModal";
    m.style.cssText = "position:fixed;inset:0;background:rgba(15,23,42,0.92);z-index:9999;display:flex;align-items:center;justify-content:center;padding:16px;font-family:system-ui,sans-serif";
    
    m.innerHTML = 
      '<div style="background:#fff;border-radius:18px;max-width:340px;width:100%;padding:18px;text-align:center;box-shadow:0 10px 25px rgba(0,0,0,0.4)">' +
        '<div style="background:#2874F0;color:#fff;padding:12px;border-radius:12px;margin-bottom:10px">' +
          '<h3 style="margin:0;font-size:20px;font-style:italic">Express <span style="color:#facc15">Mart</span></h3>' +
          '<small style="color:#dbeafe">Official Shopping App • ₹10 Per Customer</small>' +
        '</div>' +
        '<div id="commStatsBox" style="background:#dcfce7;border:1px solid #86efac;color:#166534;padding:8px;border-radius:10px;margin-bottom:10px;font-weight:800;font-size:13px">🎉 Total Joined: 0 Customers | Earned: ₹0</div>' +
        '<div style="padding:10px;background:#f8fafc;border:2px dashed #2874F0;border-radius:14px;display:inline-block">' +
          '<img src="' + qrImgUrl + '" style="width:190px;height:190px;display:block">' +
        '</div>' +
        '<p style="margin:8px 0 2px;font-weight:800;color:#0f172a;font-size:14px">Partner: ' + (partner.name || "") + '</p>' +
        '<p style="margin:0 0 12px;font-size:11px;color:#64748b">Customer ke phone se Express Mart QR scan karwayein</p>' +
        '<div style="display:flex;gap:8px">' +
          '<button onclick="shareRefLink(\'' + refLink + '\')" style="flex:1;background:#16a34a;color:#fff;border:none;padding:11px;border-radius:10px;font-weight:800;font-size:13px">💬 WhatsApp Link</button>' +
          '<button onclick="document.getElementById(\'emQrModal\').remove()" style="flex:1;background:#ef4444;color:#fff;border:none;padding:11px;border-radius:10px;font-weight:800;font-size:13px">Close</button>' +
        '</div>' +
      '</div>';
    document.body.appendChild(m);

    if (DB && DB !== "https://firebaseio.com") {
      fetch(DB + "/referrals/" + partner.phone + ".json")
        .then(function(r){ return r.json(); })
        .then(function(data){
          var count = data ? Object.keys(data).length : 0;
          var earned = count * COMM_RATE;
          var box = document.getElementById("commStatsBox");
          if (box) box.innerHTML = "🎉 Total Joined: " + count + " Customers | Earned: ₹" + earned;
        }).catch(function(){});
    }
  }

  window.shareRefLink = function(link) {
    var msg = encodeURIComponent("🛍️ *Express Mart Official App Download Karein!*\nGhar baithe sabse sasta ration aur saman mangayein (Fast Delivery):\n" + link);
    window.open("https://whatsapp.com" + msg, "_blank");
  };

  setInterval(injectQrButton, 1500);
})();
