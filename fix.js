function sendPhoneNotif(title, body) {
  if (!("Notification" in window)) return;
  if (Notification.permission === "granted") {
    try { new Notification(title, { body: body, icon: "https://flaticon.com" }); } catch (e) {}
  } else if (Notification.permission !== "denied") {
    Notification.requestPermission().then(function(p) {
      if (p === "granted") {
        try { new Notification(title, { body: body, icon: "https://flaticon.com" }); } catch (e) {}
      }
    });
  }
}

function goWa() {
  var txt = document.querySelector(".box p").innerText;
  var lines = txt.split("\n");
  var tid = (lines[0] || "").replace("Tracking ID:", "").trim();
  var item = (lines[1] || "").replace("Item:", "").trim();
  var det = (lines[2] || "").replace("Details:", "").trim();
  var custLine = (lines[3] || "").replace("Customer:", "").trim();
  var name = custLine.split("(")[0].trim();
  var phone = (custLine.split("(")[1] || "").replace(")", "").trim();
  var addr = (lines[4] || "").replace("Address:", "").trim();
  var mode = document.getElementById("paySel") ? document.getElementById("paySel").value : "COD";
  var list = JSON.parse(localStorage.getItem("em_orders") || "[]");
  if (tid && !list.some(function(o) { return o.trackingId === tid; })) {
    list.unshift({ trackingId: tid, item: item + (det ? " (" + det + ")" : ""), customerName: name, phone: phone, address: addr, total: (item.match(/Rs\.?\s*(\d+)/i) || [0, "299"])[1], paymentMode: mode });
    localStorage.setItem("em_orders", JSON.stringify(list));
    localStorage.setItem("orders", JSON.stringify(list));
  }
  sendPhoneNotif("Order Confirmed! (" + tid + ")", item + " - 24Hr Express Delivery");
  window.location.href = "whatsapp://send?phone=919278189704&text=" + encodeURIComponent(txt + "\nPayment: " + mode);
}

function applyEmCoupon() {
  var pastOrders = JSON.parse(localStorage.getItem("em_orders") || "[]");
  if (pastOrders.length > 0) return alert("Sorry! Yeh discount offer sirf aapke First Order ke liye hai.");
  var cfg = JSON.parse(localStorage.getItem("em_disc_cfg") || '{"active":true,"pct":40,"code":"EXPRESS50"}');
  var inCode = (document.getElementById("cpnIn").value || "").trim().toUpperCase();
  var validCode = (cfg.code || "EXPRESS50").trim().toUpperCase();
  if (!cfg.active) return alert("Abhi koi offer chalu nahi hai.");
  if (inCode !== validCode) return alert("Galat Coupon Code! Sahi code: " + validCode);
  var box = document.querySelector(".box");
  if (!box || box.dataset.cpnDone) return alert("Coupon pehle hi lag chuka hai!");
  var m = box.innerHTML.match(/Rs\.?\s*(\d+)/i);
  if (!m) return;
  var oldP = Number(m[1]);
  var newP = Math.max(1, Math.round(oldP - (oldP * (Number(cfg.pct) || 0) / 100)));
  box.innerHTML = box.innerHTML.replace(/Rs\.?\s*\d+/gi, "Rs." + newP);
  box.dataset.cpnDone = "1";
  var upiBtn = document.querySelector("#upiBox a");
  if (upiBtn) {
    upiBtn.href = upiBtn.href.replace(/am=\d+/, "am=" + newP);
    upiBtn.innerText = "Pay Rs." + newP + " via UPI App";
  }
  alert("Badhai ho! First Order par " + cfg.pct + "% Discount lag gaya. Naya Price: Rs." + newP);
}

function setReqStatus(tid, st) {
  var list = JSON.parse(localStorage.getItem("em_orders") || "[]");
  for (var i = 0; i < list.length; i++) {
    if (list[i].trackingId === tid) { list[i].status = st; break; }
  }
  localStorage.setItem("em_orders", JSON.stringify(list));
  var old = document.getElementById("secretAdminBox");
  if (old) old.remove();
}

function showOfferPopup() {
  var cfg = JSON.parse(localStorage.getItem("em_disc_cfg") || '{"active":true,"title":"MEGA SALE","pct":40,"code":"EXPRESS50"}');
  if (!cfg.active) return;
  sendPhoneNotif("Express Mart: " + cfg.title, "First Order par " + cfg.pct + "% OFF! Code: " + cfg.code);
  var key = cfg.title + "_" + cfg.pct + "_" + cfg.code;
  if (sessionStorage.getItem("em_pop_seen") === key) return;
  sessionStorage.setItem("em_pop_seen", key);

  var pop = document.createElement("div");
  pop.id = "emOfferPop";
  pop.style.cssText = "position:fixed;inset:0;background:rgba(0,0,0,0.65);z-index:9999;display:flex;align-items:center;justify-content:center;padding:16px";
  pop.innerHTML = '<div style="background:#fff;border-radius:12px;max-width:340px;width:100%;padding:20px;text-align:center;position:relative;box-shadow:0 10px 25px rgba(0,0,0,0.3);border:3px solid #ff512f">' +
    '<button onclick="document.getElementById(\'emOfferPop\').remove()" style="position:absolute;top:8px;right:10px;background:#eee;border:none;border-radius:50%;width:26px;height:26px;font-weight:bold;cursor:pointer">X</button>' +
    '<div style="background:#ffe500;color:#000;display:inline-block;padding:3px 10px;border-radius:20px;font-size:11px;font-weight:bold;margin-bottom:8px">NEW OFFER & STOCK ALERT</div>' +
    '<h2 style="color:#dd2476;font-size:20px;margin-bottom:4px">' + cfg.title + '</h2>' +
    '<p style="font-size:14px;color:#333;margin-bottom:10px">First Order par paayein <b>' + cfg.pct + '% Extra Discount!</b><br><small style="color:#2e7d32">⚡ 24Hr Fast Delivery • 100% Genuine</small></p>' +
    '<div style="background:#fffbeb;border:1px dashed #f59e0b;padding:8px;border-radius:6px;margin-bottom:12px;font-size:13px">Coupon Code: <b style="color:#b45309">' + cfg.code + '</b></div>' +
    '<button onclick="navigator.clipboard.writeText(\'' + cfg.code + '\');alert(\'Code ' + cfg.code + ' Copied!\');document.getElementById(\'emOfferPop\').remove()" class="btn-green" style="margin:0;padding:10px;font-size:14px">Copy Code & Shop Now</button></div>';
  document.body.appendChild(pop);
}
setTimeout(showOfferPopup, 1200);

window.mkLbl = function(id) {
  id = (id || "").trim().toUpperCase();
  if (!id) return alert("Tracking ID daalein!");
  var cleanId = id.replace(/[^A-Z0-9]/g, "");
  var orders = JSON.parse(localStorage.getItem("em_orders") || "[]");
  var o = orders.find(function(x) {
    return (x.trackingId || "").toUpperCase().replace(/[^A-Z0-9]/g, "") === cleanId;
  }) || { trackingId: id, customerName: "Customer", address: "Bansgaon, UP", item: "Express Mart Product", total: "299", paymentMode: "COD" };

  var realId = o.trackingId || id;
  var qrUrl = (typeof drawQR === "function") ? drawQR(realId) : "";
  window._lastLblData = { id: realId, name: o.customerName, addr: o.address, item: o.item, total: o.total, mode: o.paymentMode || "COD", qr: qrUrl };

  document.getElementById("lblOut").innerHTML =
    '<div style="border:2px solid #000;padding:12px;border-radius:6px;margin-top:10px;background:#fff">' +
    '<div style="display:flex;justify-content:space-between;border-bottom:2px solid #000;padding-bottom:6px">' +
    '<div><b style="font-size:16px">EXPRESS MART</b><br><small>E-Kart 24Hr Logistics</small></div>' +
    '<div style="text-align:right"><b>' + (o.paymentMode || "COD") + ' • Rs.' + o.total + '</b><br><small>AWB: ' + realId + '</small></div></div>' +
    '<div style="display:flex;justify-content:space-between;align-items:center;margin:10px 0">' +
    '<div style="font-size:13px;line-height:1.5;font-weight:bold">To: ' + o.customerName + '<br>Address: ' + o.address + '<br>Item: ' + o.item + '<br><span style="font-weight:normal;font-size:11px">Return: Bansgaon, UP</span></div>' +
    '<img src="' + qrUrl + '" style="width:85px;height:85px"></div>' +
    '<button type="button" class="btn-green no-print" onclick="downloadLabelImg()">📥 Download Label Photo (For Print)</button></div>';
};

window.downloadLabelImg = function() {
  var d = window._lastLblData;
  if (!d) return;
  var cv = document.createElement("canvas");
  cv.width = 600; cv.height = 360;
  var ctx = cv.getContext("2d");
  ctx.fillStyle = "#ffffff"; ctx.fillRect(0, 0, 600, 360);
  ctx.strokeStyle = "#000000"; ctx.lineWidth = 4; ctx.strokeRect(10, 10, 580, 340);

  ctx.fillStyle = "#000000";
  ctx.font = "bold 26px Arial"; ctx.fillText("EXPRESS MART", 25, 50);
  ctx.font = "15px Arial"; ctx.fillText("E-Kart 24Hr Express Logistics", 25, 74);

  ctx.textAlign = "right";
  ctx.font = "bold 22px Arial"; ctx.fillText(d.mode + " • Rs." + d.total, 575, 50);
  ctx.font = "bold 16px Arial"; ctx.fillText("AWB: " + d.id, 575, 74);
  ctx.textAlign = "left";

  ctx.beginPath(); ctx.moveTo(10, 90); ctx.lineTo(590, 90); ctx.lineWidth = 2; ctx.stroke();

  ctx.font = "bold 20px Arial"; ctx.fillText("Deliver To: " + d.name, 25, 130);
  ctx.font = "bold 17px Arial";
  ctx.fillText("Address: " + (d.addr || "").slice(0, 38), 25, 162);
  ctx.fillText("Item: " + (d.item || "").slice(0, 38), 25, 196);
  ctx.font = "15px Arial";
  ctx.fillText("Return Hub: Express Mart, Bansgaon, UP", 25, 236);

  ctx.beginPath(); ctx.moveTo(10, 265); ctx.lineTo(590, 265); ctx.stroke();
  ctx.font = "bold 15px Arial"; ctx.fillText("100% Genuine Product • 7-Day Easy Return & Replacement", 25, 305);

  var im = new Image();
  im.onload = function() {
    ctx.drawImage(im, 455, 115, 120, 120);
    var a = document.createElement("a");
    a.download = "Label_" + d.id + ".png";
    a.href = cv.toDataURL("image/png");
    a.click();
  };
  im.src = d.qr;
};

setInterval(function() {
  var navBtns = document.querySelectorAll(".nav button");
  for (var i = 0; i < navBtns.length; i++) {
    if (navBtns[i].innerText && navBtns[i].innerText.indexOf("Print Label") !== -1) navBtns[i].style.display = "none";
  }

  var payDiv = document.getElementById("emPay");
  if (payDiv && !document.getElementById("cpnBox")) {
    var d = document.createElement("div");
    d.id = "cpnBox";
    d.style.cssText = "background:#fffbeb;border:1px dashed #f59e0b;padding:8px;border-radius:6px;margin-bottom:8px";
