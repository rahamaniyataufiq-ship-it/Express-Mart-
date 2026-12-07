// Express Mart - Pro Logistics Security (Prepaid OTP + Dynamic UPI QR + GPS Photo)
(function(){
  var BIZ_UPI = "8858819704-1@okbizaxis";
  var BIZ_NAME = "Express Mart";
  var DB = "https://firebaseio.com";

  // 1. Prepaid (Online) Orders ke liye 4-digit OTP generate aur dikhana
  function getOrderOtp(awb) {
    var s = 0, str = String(awb || "1234");
    for (var i = 0; i < str.length; i++) s += str.charCodeAt(i) * (i + 7);
    return String(1000 + (s % 9000));
  }

  // Customer ke 'My Orders' me Online Payment wale order par OTP dikhana
  function showCustomerPrepaidOtp() {
    var boxes = document.querySelectorAll("#main div, .box");
    boxes.forEach(function(b){
      var txt = b.innerText || "";
      if (txt.indexOf("EM-") !== -1 && (txt.indexOf("Paid") !== -1 || txt.indexOf("Online") !== -1 || txt.indexOf("UPI") !== -1)) {
        if (b.querySelector(".em-cust-otp")) return;
        var m = txt.match(/EM-\d+/);
        if (!m) return;
        var otp = getOrderOtp(m[0]);
        var tag = document.createElement("div");
        tag.className = "em-cust-otp";
        tag.innerHTML = "🔐 <b>Delivery OTP: " + otp + "</b> <small>(Samaan milne par hi partner ko batayein)</small>";
        tag.style.cssText = "background:#fef3c7;color:#92400e;border:1px dashed #f59e0b;padding:6px 10px;border-radius:6px;margin-top:6px;font-size:12px";
        b.appendChild(tag);
      }
    });
  }

  // 2. Delivery Modal me Dynamic UPI QR, Live Photo + GPS aur Prepaid OTP Box jorna
  function enhanceDeliveryModal() {
    var modal = document.getElementById("sigModal");
    if (!modal || modal.querySelector("#emProBox")) return;

    var container = modal.firstElementChild;
    var scanBox = document.getElementById("scannedListBox");
    if (!container || !scanBox) return;

    var proDiv = document.createElement("div");
    proDiv.id = "emProBox";
    proDiv.style.cssText = "margin-top:10px;padding:10px;background:#f8fafc;border:1.5px solid #cbd5e1;border-radius:10px";

    proDiv.innerHTML = 
      // Dynamic UPI QR Button
      '<button type="button" id="showQrBtn" style="width:100%;background:#4f46e5;color:#fff;border:none;padding:9px;border-radius:8px;font-weight:700;font-size:13px;cursor:pointer">📱 Show Company UPI QR (Direct Bank Pay)</button>' +
      '<div id="upiQrArea" style="display:none;text-align:center;margin-top:8px;background:#fff;padding:10px;border-radius:8px;border:1px solid #e2e8f0"></div>' +
      
      // Live Photo + GPS Capture
      '<div style="margin-top:10px">' +
      '<label style="display:block;font-size:12px;font-weight:700;color:#0f172a">📸 Parcel & Doorstep Live Photo (GPS):</label>' +
      '<input type="file" id="podPhotoIn" accept="image/*" capture="environment" style="margin-top:4px;font-size:12px">' +
      '<div id="gpsStatus" style="font-size:11px;color:#16a34a;margin-top:4px;font-weight:600">📍 GPS Location ready...</div>' +
      '</div>' +

      // Prepaid OTP Box (Sirf Online Payment wale parcel scan hone par khulega)
      '<div id="prepaidOtpArea" style="display:none;margin-top:10px;background:#fef2f2;border:1.5px solid #ef4444;padding:8px;border-radius:8px">' +
      '<label style="font-size:12px;font-weight:800;color:#b91c1c">🔐 Online Paid Order - Delivery OTP Zaroori Hai:</label>' +
      '<input type="number" id="delOtpInput" placeholder="Customer se 4-digit OTP pooch kar dalein" style="margin-top:4px;border-color:#ef4444">' +
      '</div>';

    scanBox.parentNode.insertBefore(proDiv, scanBox.nextSibling);

    // GPS Location lena
    window._lastGps = "Not Available";
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(function(pos){
        window._lastGps = pos.coords.latitude.toFixed(5) + "," + pos.coords.longitude.toFixed(5);
        var gs = document.getElementById("gpsStatus");
        if (gs) gs.innerText = "📍 GPS Verified: " + window._lastGps;
      }, function(){
        var gs = document.getElementById("gpsStatus");
        if (gs) gs.innerText = "⚠️ GPS Permission ON karein";
      });
    }

    // Live Photo compress karke save karna
    window._podLiveImg = "";
    document.getElementById("podPhotoIn").onchange = function(e) {
      var f = e.target.files[0]; if (!f) return;
      var r = new FileReader();
      r.onload = function(ev) {
        var im = new Image();
        im.onload = function() {
          var c = document.createElement("canvas"); c.width = 300; c.height = 300;
          c.getContext("2d").drawImage(im, 0, 0, 300, 300);
          window._podLiveImg = c.toDataURL("image/jpeg", 0.6);
        };
        im.src = ev.target.result;
      };
      r.readAsDataURL(f);
    };

    // Dynamic UPI QR Code dikhana (Total Payable ke hisaab se)
    document.getElementById("showQrBtn").onclick = function() {
      var totTxt = (document.getElementById("delLiveTotal").innerText || "0").match(/\d+/);
      var amt = totTxt ? totTxt[0] : "0";
      var upiUri = "upi://pay?pa=" + BIZ_UPI + "&pn=" + encodeURIComponent(BIZ_NAME) + "&am=" + amt + "&cu=INR";
      var qrImg = "https://qrserver.com" + encodeURIComponent(upiUri);
      var area = document.getElementById("upiQrArea");
      area.style.display = "block";
      area.innerHTML = "<b style='color:#1e3a8a;font-size:14px'>Scan & Pay: Rs." + amt + "</b><br><img src='" + qrImg + "' style='margin:6px auto;border:4px solid #fff;box-shadow:0 2px 8px rgba(0,0,0,0.1)'><br><small style='color:#64748b'>Direct to Express Mart Bank</small>";
    };

    // Check karna ki kya koi Online Paid parcel scan hua hai
    var checkPrepaidIv = setInterval(function(){
      if (!document.getElementById("sigModal")) return clearInterval(checkPrepaidIv);
      var listTxt = (document.getElementById("scannedListBox").innerText || "").toLowerCase();
      var isOnline = (listTxt.indexOf("paid") !== -1 || listTxt.indexOf("online") !== -1 || listTxt.indexOf("upi") !== -1 || listTxt.indexOf("(rs.0)") !== -1);
      var otpBox = document.getElementById("prepaidOtpArea");
      if (otpBox) otpBox.style.display = isOnline ? "block" : "none";
    }, 500);

    // Confirm Button par Security Check lagana
    var confirmBtn = Array.from(container.querySelectorAll("button")).find(function(b){ return b.innerText.indexOf("Confirm Deliver") !== -1; });
    if (confirmBtn) {
      var origClick = confirmBtn.onclick;
      confirmBtn.onclick = function(e) {
        var otpArea = document.getElementById("prepaidOtpArea");
        if (otpArea && otpArea.style.display === "block") {
          var entered = (document.getElementById("delOtpInput").value || "").trim();
          var scanTxt = document.getElementById("scannedListBox").innerText || "";
          var m = scanTxt.match(/#(EM-\d+|[A-Z0-9]+)/);
          var expectedOtp = m ? getOrderOtp(m[1]) : "";
          if (!entered || entered !== expectedOtp) {
            e.preventDefault();
            e.stopPropagation();
            return alert("🔐 Galat OTP! Yeh Online Paid order hai—customer se 4-digit Delivery OTP pooch kar dalein.");
          }
        }
        // GPS aur Photo ko Firebase me save karna
        var scanTxt2 = document.getElementById("scannedListBox").innerText || "";
        var awbs = scanTxt2.match(/#(EM-\d+|[A-Z0-9]+)/g) || [];
        awbs.forEach(function(tag){
          var id = tag.replace("#", "");
          fetch(DB + "/orders/" + id + ".json", {
            method: "PATCH",
            body: JSON.stringify({ gps: window._lastGps || "", proofPhoto: window._podLiveImg || "" })
          });
        });
        if (origClick) origClick.call(this, e);
      };
    }
  }

  setInterval(function(){
    showCustomerPrepaidOtp();
    enhanceDeliveryModal();
  }, 800);
})();
