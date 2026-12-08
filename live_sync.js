// Express Mart (273413) - Live Cloud Sync & WhatsApp Engine
const FX_CONFIG = {
  ownerWa: "919278189704",
  ownerPhone: "9278189704",
  areaPin: "273413",
  // Express Mart के लिए समर्पित लाइव क्लाउड बकेट
  cloudUrl: "https://kvdb.io"
};

function fxCleanWaPhone(phone) {
  let d = String(phone || "").replace(/\D/g, "");
  if (d.length === 10) return "91" + d;
  if (d.length === 12 && d.startsWith("91")) return d;
  return FX_CONFIG.ownerWa;
}

// 1. क्लाउड और लोकल स्टोरेज से लाइव ऑर्डर लाना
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

// 2. कोई भी नया ऑर्डर या अपडेट तुरंत क्लाउड पर भेजना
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

// 3. Customer App (My Orders) में लाइव स्टेटस और Prepaid OTP अपडेट करना
function fxSyncToCustomerApp(packets) {
  ["em_orders", "orders", "em_master_orders"].forEach(key => {
    try {
      let arr = JSON.parse(localStorage.getItem(key) || "[]");
      if (!Array.isArray(arr) || arr.length === 0) return;
      let changed = false;
      arr.forEach(ord => {
        let oid = ord.trackingId || ord.invoiceId || ord.id;
        let match = packets.find(p => p.id === oid);
        if (match) {
          if (ord.status !== match.status || ord.agentName !== match.agentName) {
            ord.status = match.status;
            ord.agentName = match.agentName || "";
            ord.agentPhone = match.agentPhone || "";
            ord.failReason = match.failReason || "";
            if (match.otp) ord.otp = match.otp;
            changed = true;
          }
        }
      });
      if (changed) localStorage.setItem(key, JSON.stringify(arr));
    } catch (e) {}
  });
}

// 4. ग्राहक को WhatsApp मैसेज (OTP केवल Prepaid ऑर्डर पर ही दिखेगा)
function fxSendCustomerWhatsApp(pkt, type) {
  const custWa = fxCleanWaPhone(pkt.phone);
  const isPrepaid = String(pkt.payMode || "").toUpperCase() === "PREPAID" || String(pkt.payMode || "").toUpperCase() === "UPI";
  const codText = isPrepaid ? `Prepaid (₹0 देना है)` : `₹${pkt.amount} (Cash on Delivery)`;
  const otpLine = isPrepaid ? `\n🔐 *Delivery OTP (केवल Prepaid):* ${pkt.otp || "4589"}` : `\n💵 *COD ऑर्डर:* बिना OTP के कैश देकर पैकेट लें।`;
  let msg = "";

  if (type === "DISPATCHED") {
    msg = `📦 *Express Mart - Order Dispatched*\nनमस्ते *${pkt.customer}* जी,\nआपका ऑर्डर (*${pkt.id}*) पैक होकर डिस्पैच हो गया है!`;
  } else if (type === "OFD") {
    msg =
      `🚚 *Express Mart - Out for Delivery*\n` +
      `नमस्ते *${pkt.customer}* जी,\n` +
      `आपका पैकेट (*${pkt.id}*) आज डिलीवरी के लिए निकल चुका है!\n\n` +
      `💰 *पेमेंट:* ${codText}\n` +
      `👤 *डिलीवरी एजेंट:* ${pkt.agentName}\n` +
      `📞 *एजेंट मोबाइल:* ${pkt.agentPhone}` +
      otpLine;
  } else if (type === "NORESPONSE") {
    msg =
      `⚠️ *Express Mart - Delivery Attempt Failed*\n` +
      `नमस्ते *${pkt.customer}* जी,\n` +
      `हमारे एजेंट (*${pkt.agentName}*) ने कॉल किया लेकिन *${pkt.failReason || "No Response"}* रहा।\n` +
      `डिलीवरी कल के लिए Reschedule कर दी गई है।`;
  } else if (type === "DELIVERED") {
    msg =
      `✅ *Express Mart - Packet Delivered*\n` +
      `नमस्ते *${pkt.customer}* जी,\n` +
      `आपका ऑर्डर (*${pkt.id}*) सफलतापूर्वक *Delivered* हो गया है! धन्यवाद 🙏`;
  } else if (type === "RETURN_PICKED") {
    msg = `🔄 *Express Mart - Return Picked Up*\nआपका रिटर्न पैकेट (*${pkt.id}*) फोटो वेरिफिकेशन के बाद पिकअप कर लिया गया है।`;
  }

  if (msg) {
    window.open(`https://wa.me{custWa}?text=${encodeURIComponent(msg)}`, "_blank");
  }
}
