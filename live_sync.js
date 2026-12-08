// Express Mart & Logistics | Part 1: Live Cloud Sync & WhatsApp Engine (live_sync.js)
const FX_CONFIG = {
  ownerWa: "919278189704",
  ownerPhone: "9278189704",
  areaPin: "273413",
  // लाइव क्लाउड सिंक (कस्टमर, मालिक और एजेंट के अलग-अलग फोन लाइव जुड़े रहेंगे)
  cloudUrl: "https://kvdb.io"
};

function fxCleanWaPhone(phone) {
  let d = String(phone || "").replace(/\D/g, "");
  if (d.length === 10) return "91" + d;
  if (d.length === 12 && d.startsWith("91")) return d;
  return FX_CONFIG.ownerWa;
}

// 1. क्लाउड + लोकल स्टोरेज से सारे ऑर्डर/पैकेट लाना
async function fxPullLiveOrders() {
  let localList = [];
  try {
    localList = JSON.parse(localStorage.getItem("em_logistics_packets") || "[]");
  } catch (e) {}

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

// 2. कोई भी अपडेट तुरंत क्लाउड पर भेजना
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

// 3. Customer App (My Orders) में लाइव स्टेटस अपडेट करना
function fxSyncToCustomerApp(packets) {
  ["em_orders", "orders", "em_master_orders"].forEach(key => {
    try {
      let arr = JSON.parse(localStorage.getItem(key) || "[]");
      if (!Array.isArray(arr) || arr.length === 0) return;
      let changed = false;
      arr.forEach(ord => {
        let oid = ord.trackingId || ord.invoiceId || ord.id;
        let match = packets.find(p => p.id === oid);
        if (match && ord.status !== match.status) {
          ord.status = match.status;
          ord.agentName = match.agentName || "";
          ord.agentPhone = match.agentPhone || "";
          ord.failReason = match.failReason || "";
          changed = true;
        }
      });
      if (changed) localStorage.setItem(key, JSON.stringify(arr));
    } catch (e) {}
  });
}

// 4. ग्राहक को WhatsApp मैसेज भेजना
function fxSendCustomerWhatsApp(pkt, type) {
  const custWa = fxCleanWaPhone(pkt.phone);
  const codText = pkt.payMode === "COD" ? `₹${pkt.amount} (Cash on Delivery)` : `Prepaid (₹0 देना है)`;
  let msg = "";

  if (type === "DISPATCHED") {
    msg =
      `📦 *Express Mart - Order Dispatched*\n\n` +
      `नमस्ते *${pkt.customer}* जी,\n` +
      `आपका ऑर्डर (*${pkt.id}*) पैक होकर डिस्पैच कर दिया गया है!\n` +
      `जल्द ही डिलीवरी एजेंट आपके पते पर पहुँचेगा।`;
  } else if (type === "OFD") {
    msg =
      `🚚 *Express Mart - Out for Delivery*\n\n` +
      `नमस्ते *${pkt.customer}* जी,\n` +
      `आपका पैकेट (*${pkt.id}*) आज डिलीवरी के लिए निकल चुका है!\n\n` +
      `💰 *देय राशि (COD):* ${codText}\n` +
      `👤 *डिलीवरी एजेंट:* ${pkt.agentName}\n` +
      `📞 *एजेंट मोबाइल:* ${pkt.agentPhone}\n\n` +
      `🔐 *Delivery OTP:* ${pkt.otp || "1234"}`;
  } else if (type === "NORESPONSE") {
    msg =
      `⚠️ *Express Mart - Delivery Attempt Failed*\n\n` +
      `नमस्ते *${pkt.customer}* जी,\n` +
      `हमारे डिलीवरी एजेंट (*${pkt.agentName} - ${pkt.agentPhone}*) ने कॉल किया लेकिन *${pkt.failReason || "No Response"}* रहा।\n` +
      `आपकी डिलीवरी अगले दिन के लिए Reschedule कर दी गई है।`;
  } else if (type === "DELIVERED") {
    msg =
      `✅ *Express Mart - Packet Delivered*\n\n` +
      `नमस्ते *${pkt.customer}* जी,\n` +
      `आपका ऑर्डर (*${pkt.id}*) सफलतापूर्वक *Delivered* हो गया है!\n` +
      `Express Mart (कौड़ीराम 273413) से खरीदारी के लिए धन्यवाद। 🙏`;
  } else if (type === "RETURN_PICKED") {
    msg =
      `🔄 *Express Mart - Return Picked Up*\n\n` +
      `आपका रिटर्न पैकेट (*${pkt.id}*) Smart Check और फोटो वेरिफिकेशन के बाद एजेंट *${pkt.agentName}* द्वारा पिकअप कर लिया गया है।`;
  }

  if (msg) {
    window.open(`https://wa.me{custWa}?text=${encodeURIComponent(msg)}`, "_blank");
  }
}

// 5. मालिक (Owner) को लाइव WhatsApp रिपोर्ट
function fxNotifyOwner(title, pkt) {
  const txt =
    `📢 *${title}*\n` +
    `Packet: *${pkt.id}*\n` +
    `Customer: ${pkt.customer} (${pkt.phone || "NA"})\n` +
    `Status: *${pkt.status}*\n` +
    `Agent: ${pkt.agentName || "NA"} (${pkt.agentPhone || "NA"})\n` +
    `Amount: ₹${pkt.amount} (${pkt.payMode})`;
  window.open(`https://wa.me{FX_CONFIG.ownerWa}?text=${encodeURIComponent(txt)}`, "_blank");
}
