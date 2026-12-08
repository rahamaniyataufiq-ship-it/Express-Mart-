// Express Mart & Logistics | Part 1: Live Cloud Sync & WhatsApp Engine (live_sync.js)
const FX_CONFIG = {
  ownerWa: "919278189704",
  ownerPhone: "9278189704",
  areaPin: "273413",
  // फ्री लाइव क्लाउड सिंक (ताकि ग्राहक, मालिक और एजेंट के अलग-अलग फोन लाइव जुड़े रहें)
  cloudUrl: "https://kvdb.io"
};

// 1. फोन नंबर को 91 के साथ सही WhatsApp फॉर्मेट में बदलना
function fxCleanWaPhone(phone) {
  let d = String(phone || "").replace(/\D/g, "");
  if (d.length === 10) return "91" + d;
  if (d.length === 12 && d.startsWith("91")) return d;
  return FX_CONFIG.ownerWa;
}

// 2. क्लाउड + लोकल स्टोरेज से सारे ऑर्डर/पैकेट लाना
async function fxPullLiveOrders() {
  let localList = [];
  try {
    localList = JSON.parse(localStorage.getItem("em_logistics_packets") || "[]");
  } catch (e) {}

  try {
    const res = await fetch(FX_CONFIG.cloudUrl);
    if (res.ok) {
      const cloudList = await res.json();
      if (Array.isArray(cloudList) && cloudList.length > 0) {
        // क्लाउड और लोकल डेटा को मिलाना ताकि कोई पैकेट गायब न हो
        const map = {};
        localList.forEach(p => { if (p && p.id) map[p.id] = p; });
        cloudList.forEach(p => { if (p && p.id) map[p.id] = Object.assign(map[p.id] || {}, p); });
        const merged = Object.values(map);
        localStorage.setItem("em_logistics_packets", JSON.stringify(merged));
        fxSyncToCustomerApp(merged);
        return merged;
      }
    }
  } catch (err) {
    // इंटरनेट धीमा होने पर लोकल डेटा काम करता रहेगा
  }
  return localList;
}

// 3. कोई भी अपडेट (Out for Delivery, Delivered, Return) तुरंत क्लाउड पर भेजना
async function fxPushLiveOrders(packets) {
  localStorage.setItem("em_logistics_packets", JSON.stringify(packets));
  fxSyncToCustomerApp(packets);
  try {
    await fetch(FX_CONFIG.cloudUrl, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(packets)
    });
  } catch (err) {}
}

// 4. Customer App (My Orders) में लाइव स्टेटस अपडेट करना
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

// 5. ग्राहक को WhatsApp मैसेज भेजना (Out for Delivery / No Response / Delivered)
function fxSendCustomerWhatsApp(pkt, type) {
  const custWa = fxCleanWaPhone(pkt.phone);
  const codText = pkt.payMode === "COD" ? `₹${pkt.amount} (Cash on Delivery)` : `Prepaid (₹0 देना है)`;
  let msg = "";

  if (type === "OFD") {
    msg =
      `🚚 *Express Mart - Out for Delivery*\n\n` +
      `नमस्ते *${pkt.customer}* जी,\n` +
      `आपका पैकेट (*${pkt.id}*) आज डिलीवरी के लिए निकल चुका है!\n\n` +
      `💰 *देय राशि (COD):* ${codText}\n` +
      `👤 *डिलीवरी एजेंट:* ${pkt.agentName}\n` +
      `📞 *एजेंट मोबाइल:* ${pkt.agentPhone}\n` +
      `(आप सीधे एजेंट को इस नंबर पर कॉल कर सकते हैं)\n\n` +
      `🔐 *Delivery OTP:* ${pkt.otp || "1234"}`;
  } else if (type === "NORESPONSE") {
    msg =
      `⚠️ *Express Mart - Delivery Attempt Failed*\n\n` +
      `नमस्ते *${pkt.customer}* जी,\n` +
      `हमारे डिलीवरी एजेंट (*${pkt.agentName} - ${pkt.agentPhone}*) ने आपको कॉल किया लेकिन *${pkt.failReason || "No Response"}* रहा।\n` +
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

// 6. मालिक (Owner - आपको) तुरंत लाइव WhatsApp रिपोर्ट भेजना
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

// 7. एजेंट के फोन में Return Pickup की लाइव घंटी (Beep + Popup Alert)
let fxKnownReturns = JSON.parse(sessionStorage.getItem("fx_seen_returns") || "[]");

function fxPlayAlertBeep() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    osc.type = "sine";
    osc.frequency.setValueAtTime(880, ctx.currentTime);
    osc.connect(ctx.destination);
    osc.start();
    setTimeout(() => osc.stop(), 450);
  } catch (e) {}
}

async function fxWatchReturnAlerts(onNewReturnCallback) {
  const pkts = await fxPullLiveOrders();
  const newReturns = pkts.filter(p => p.status === "Return Requested" && !fxKnownReturns.includes(p.id));
  if (newReturns.length > 0) {
    fxPlayAlertBeep();
    newReturns.forEach(r => fxKnownReturns.push(r.id));
    sessionStorage.setItem("fx_seen_returns", JSON.stringify(fxKnownReturns));
    if (typeof onNewReturnCallback === "function") onNewReturnCallback(newReturns);
  }
}
