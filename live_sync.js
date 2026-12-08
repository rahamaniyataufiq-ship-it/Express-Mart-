var FX_CONFIG = { ownerWa: "919278189704", ownerPhone: "9278189704", areaPin: "273413" };

function fxCleanWaPhone(phone) {
  var d = String(phone || "").replace(/\D/g, "");
  if (d.length === 10) return "91" + d;
  if (d.length === 12 && d.indexOf("91") === 0) return d;
  return FX_CONFIG.ownerWa;
}

async function fxPullLiveOrders() {
  var list = JSON.parse(localStorage.getItem("em_logistics_packets") || "[]");
  fxSyncToCustomerApp(list);
  return list;
}

async function fxPushLiveOrders(packets) {
  localStorage.setItem("em_logistics_packets", JSON.stringify(packets));
  fxSyncToCustomerApp(packets);
}

function fxSyncToCustomerApp(packets) {
  var arr = JSON.parse(localStorage.getItem("em_orders") || "[]");
  var changed = false;
  arr.forEach(function(ord) {
    var m = packets.find(function(p) { return p.id === ord.trackingId; });
    if (m && ord.status !== m.status) { ord.status = m.status; ord.agentName = m.agentName || ""; ord.agentPhone = m.agentPhone || ""; changed = true; }
  });
  if (changed) localStorage.setItem("em_orders", JSON.stringify(arr));
}

function fxSendCustomerWhatsApp(pkt, type) {
  var wa = fxCleanWaPhone(pkt.phone);
  var isPre = String(pkt.payMode || "").toUpperCase() === "PREPAID";
  var msg = "";
  if (type === "OFD") msg = "Express Mart Out for Delivery (" + pkt.id + ") | Agent: " + pkt.agentName + " (" + pkt.agentPhone + ")" + (isPre ? " | Prepaid OTP: " + pkt.otp : " | COD Rs." + pkt.amount + " (Bina OTP)");
  else if (type === "NORESPONSE") msg = "Express Mart: Call No Response (" + pkt.id + "). Delivery Rescheduled.";
  else if (type === "DELIVERED") msg = "Express Mart: Order (" + pkt.id + ") Delivered! Dhanyawad.";
  else if (type === "RETURN_PICKED") msg = "Express Mart: Return Packet (" + pkt.id + ") Picked Up.";
  if (msg) window.open("https://wa.me" + wa + "?text=" + encodeURIComponent(msg), "_blank");
}
