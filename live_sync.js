const FX_CONFIG = {
  ownerWa: "919278189704",
  ownerPhone: "9278189704",
  areaPin: "273413",
  cloudUrl: "https://kvdb.io"
};

function fxCleanWaPhone(phone) {
  let d = String(phone || "").replace(/\D/g, "");
  if (d.length === 10) return "91" + d;
  if (d.length === 12 && d.startsWith("91")) return d;
  return FX_CONFIG.ownerWa;
}

async function fxPullLiveOrders() {
  let localList = [];
  try { localList = JSON.parse(localStorage.getItem("em_logistics_packets") || "[]"); } catch (e) {}
  try {
    const res = await fetch(FX_CONFIG.cloudUrl + "?t=" + Date.now());
    if (res.ok) {
      const cloudList = await res.json();
      if (Array.isArray(cloudList)) {
        const map = {};
        localList.forEach(p => { if (p && p.id) map[p.id] = p; });
        cloudList.forEach(p => { if (p && p.id) map[p.id] = Object.assign(map[p.id] || {}, p); });
        const merged = Object.values(map);
        localStorage.setItem("em_logistics_packets", JSON.stringify(merged));
        fxSyncToCustomerApp(merged);
        return merged;
      }
    }
  } catch (err) {}
  return localList;
}

async function fxPushLiveOrders(packets) {
  localStorage.setItem("em_logistics_packets", JSON.stringify(packets));
  fxSyncToCustomerApp(packets);
  try {
    await fetch(FX_CONFIG.cloudUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(packets)
    });
  } catch (err) {}
}

function fxSyncToCustomerApp(packets) {
  ["em_orders", "orders", "em_master_orders"].forEach(key => {
    try {
      let arr = JSON.parse(localStorage.getItem(key) || "[]");
      if (!Array.isArray(arr) || !arr.length) return;
      let changed = false;
      arr.forEach(ord => {
        let oid = ord.trackingId || ord.invoiceId || ord.id;
        let match = packets.find(p => p.id === oid);
        if (match && (ord.status !== match.status || ord.agentName !== match.agentName)) {
          ord.status = match.status;
          ord.agentName = match.agentName || "";
          ord.agentPhone = match.agentPhone || "";
          if (match.otp) ord.otp = match.otp;
          changed = true;
        }
      });
      if (changed) localStorage.setItem(key, JSON.stringify(arr));
    } catch (e) {}
  });
}

function fxSendCustomerWhatsApp(pkt, type) {
  const custWa = fxCleanWaPhone(pkt.phone);
  const isPrepaid = String(pkt.payMode || "").toUpperCase() === "PREPAID" || String(pkt.payMode || "").toUpperCase() === "UPI";
  const codText = isPrepaid ? "Prepaid (₹0 देना है)" : "₹" + pkt.amount + " (COD)";
  const otpLine = isPrepaid ? "\n🔐 *Prepaid Delivery OTP:* " + (pkt.otp || "4589") : "\n💵 *COD ऑर्डर:* बिना OTP कैश देकर लें।";
  let msg = "";

  if (type === "OFD") {
    msg = "🚚 *Express Mart - Out for Delivery*\nनमस्ते *" + pkt.customer + "* जी,\nआपका पैकेट (*" + pkt.id + "*) आज डिलीवरी के लिए निकल चुका है!\n💰 *पेमेंट:* " + codText + "\n👤 *एजेंट:* " + pkt.agentName + " (" + pkt.agentPhone + ")" + otpLine;
  } else if (type === "NORESPONSE") {
    msg = "⚠️ *Express Mart - Delivery Attempt Failed*\nनमस्ते *" + pkt.customer + "* जी,\nएजेंट (*" + pkt.agentName + "*) ने कॉल किया लेकिन *" + (pkt.failReason || "No Response") + "* रहा। डिलीवरी कल के लिए Reschedule कर दी गई है।";
  } else if (type === "DELIVERED") {
    msg = "✅ *Express Mart - Packet Delivered*\nनमस्ते *" + pkt.customer + "* जी,\nआपका ऑर्डर (*" + pkt.id + "*) सफलतापूर्वक *Delivered* हो गया है! धन्यवाद 🙏";
  } else if (type === "RETURN_PICKED") {
    msg = "🔄 *Express Mart - Return Picked Up*\nआपका रिटर्न पैकेट (*" + pkt.id + "*) पिकअप कर लिया गया है।";
  }

  if (msg) {
    window.open("https://wa.me" + custWa + "?text=" + encodeURIComponent(msg), "_blank");
  }
}
