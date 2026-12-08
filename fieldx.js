// Express Mart & Logistics | Part 2: FieldX Delivery, Call, Reschedule & Smart Return (fieldx.js)

let fxTempReturnPhoto = "";

// 1. जब एजेंट पैकेट Assign (Pickup) करे -> एजेंट का नाम/नंबर जुड़े + ग्राहक को WhatsApp जाए
async function fxAssignPacketToAgent(rawId, partner) {
  const cleanId = String(rawId || "").trim().toUpperCase();
  if (!cleanId) return alert("कृपया Tracking ID डालें या स्कैन करें!");
  if (!partner || !partner.phone) return alert("कृपया पहले Partner Login करें!");

  let pkts = await fxPullLiveOrders();
  let pkt = pkts.find(p => String(p.id).toUpperCase() === cleanId);

  if (!pkt) {
    const custName = prompt(`पैकेट ${cleanId} नया है। ग्राहक का नाम लिखें:`, "Customer");
    if (custName === null) return;
    const custPhone = prompt("ग्राहक का 10 अंकों का WhatsApp मोबाइल नंबर लिखें:", "");
    const codAmt = prompt("COD राशि लिखें (Prepaid हो तो 0 लिखें):", "299");
    pkt = {
      id: cleanId,
      customer: custName || "Customer",
      phone: (custPhone || "").trim(),
      address: "Kauriram (273413)",
      amount: Number(codAmt) || 0,
      payMode: Number(codAmt) > 0 ? "COD" : "Prepaid",
      otp: String(Math.floor(1000 + Math.random() * 9000)),
      status: "Out for Delivery"
    };
    pkts.unshift(pkt);
  } else {
    if (pkt.status === "Delivered") return alert("यह पैकेट पहले ही Delivered हो चुका है!");
    if (!pkt.phone || pkt.phone.length < 10) {
      const askPh = prompt(`ग्राहक (${pkt.customer}) का 10 अंकों का WhatsApp नंबर कन्फर्म करें:`, pkt.phone || "");
      if (askPh) pkt.phone = askPh.trim();
    }
    pkt.status = "Out for Delivery";
  }

  pkt.assignedTo = partner.phone;
  pkt.agentName = partner.name;
  pkt.agentPhone = partner.phone;
  pkt.failReason = "";
  pkt.updatedAt = new Date().toLocaleString("hi-IN");

  await fxPushLiveOrders(pkts);
  if (typeof renderPartnerPackets === "function") renderPartnerPackets();

  // तुरंत ग्राहक के WhatsApp पर Out for Delivery + COD + Agent Name/Number भेजें
  if (confirm(`✅ पैकेट ${cleanId} Assign हो गया!\nक्या ग्राहक को Out for Delivery WhatsApp मैसेज (COD ₹${pkt.amount} व आपका नंबर) भेजें?`)) {
    fxSendCustomerWhatsApp(pkt, "OFD");
  }
}

// 2. कॉल न उठाने पर: No Response / Reschedule Modal (FieldX Style)
function fxOpenFailModal(pktId) {
  let modal = document.getElementById("fxFailModal");
  if (!modal) {
    modal = document.createElement("div");
    modal.id = "fxFailModal";
    modal.style.cssText = "position:fixed;inset:0;background:rgba(15,23,42,.82);z-index:9999;display:flex;align-items:center;justify-content:center;padding:16px;";
    document.body.appendChild(modal);
  }

  modal.innerHTML = `
    <div style="background:#fff;width:100%;max-width:360px;border-radius:16px;padding:18px;">
      <h3 style="color:#dc2626;margin-bottom:6px;">⚠️ Call Not Picked / Reschedule</h3>
      <p style="font-size:12px;color:#475569;margin-bottom:10px;">पैकेट <b>${pktId}</b> डिलीवर न होने का कारण चुनें:</p>
      <select id="fxReasonSel" style="width:100%;padding:10px;border:1px solid #cbd5e1;border-radius:8px;margin-bottom:10px;font-size:13.5px;">
        <option value="Customer Not Picking Call (No Response)">📵 Customer Call Nahi Utha Raha (No Response)</option>
        <option value="Phone Switched Off / Out of Reach">📴 Phone Switch Off / Network Nahi</option>
        <option value="Customer Asked to Reschedule Tomorrow">📅 Customer Ne Kal Lane Ko Kaha (Reschedule)</option>
        <option value="Incomplete Address / Not at Home">🏠 Ghar Par Koi Nahi Hai</option>
      </select>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
        <button onclick="fxSubmitNoResponse('${pktId}')" style="background:#dc2626;color:#fff;border:none;padding:11px;border-radius:8px;font-weight:bold;cursor:pointer;">Save & WhatsApp</button>
        <button onclick="document.getElementById('fxFailModal').style.display='none'" style="background:#e2e8f0;color:#1e293b;border:none;padding:11px;border-radius:8px;font-weight:bold;cursor:pointer;">Cancel</button>
      </div>
    </div>
  `;
  modal.style.display = "flex";
}

async function fxSubmitNoResponse(pktId) {
  const reason = document.getElementById("fxReasonSel").value;
  let pkts = await fxPullLiveOrders();
  let pkt = pkts.find(p => p.id === pktId);
  if (!pkt) return;

  pkt.status = "Rescheduled (No Response)";
  pkt.failReason = reason;
  pkt.updatedAt = new Date().toLocaleString("hi-IN");

  await fxPushLiveOrders(pkts);
  document.getElementById("fxFailModal").style.display = "none";
  if (typeof renderPartnerPackets === "function") renderPartnerPackets();

  // ग्राहक को WhatsApp पर No Response / Reschedule अलर्ट भेजें
  fxSendCustomerWhatsApp(pkt, "NORESPONSE");
}

// 3. पैकेट Delivered होने पर -> ऐप + ग्राहक के WhatsApp दोनों पर अपडेट
async function fxCompleteDelivery(pktId, method) {
  let pkts = await fxPullLiveOrders();
  let pkt = pkts.find(p => p.id === pktId);
  if (!pkt) return;

  pkt.status = "Delivered";
  pkt.verifyMethod = method;
  pkt.deliveredAt = new Date().toLocaleTimeString("hi-IN");
  pkt.updatedAt = new Date().toLocaleString("hi-IN");

  await fxPushLiveOrders(pkts);
  if (typeof renderPartnerPackets === "function") renderPartnerPackets();

  alert(`🎉 पैकेट ${pktId} Delivered हो गया! अब ग्राहक को WhatsApp कन्फर्मेशन भेजें।`);
  fxSendCustomerWhatsApp(pkt, "DELIVERED");
}

// 4. RETURN PICKUP: Photo Click + Smart Check Modal (बिल्कुल FieldX जैसा)
function fxOpenSmartReturnModal(pktId) {
  fxTempReturnPhoto = "";
  let modal = document.getElementById("fxReturnModal");
  if (!modal) {
    modal = document.createElement("div");
    modal.id = "fxReturnModal";
    modal.style.cssText = "position:fixed;inset:0;background:rgba(15,23,42,.85);z-index:9999;display:flex;align-items:center;justify-content:center;padding:14px;";
    document.body.appendChild(modal);
  }

  modal.innerHTML = `
    <div style="background:#fff;width:100%;max-width:390px;border-radius:16px;padding:16px;max-height:90vh;overflow-y:auto;">
      <h3 style="color:#1e3a8a;margin-bottom:4px;">🔄 FieldX Smart Return Check</h3>
      <p style="font-size:12px;color:#64748b;margin-bottom:10px;">पैकेट <b>${pktId}</b> पिकअप करने से पहले जाँच करें:</p>

      <div style="background:#f8fafc;border:1px solid #cbd5e1;border-radius:10px;padding:10px;font-size:12.5px;line-height:1.8;margin-bottom:12px;">
        <label style="display:flex;align-items:center;gap:8px;cursor:pointer;">
          <input type="checkbox" id="chk1" style="width:18px;height:18px;"> 1. सामान बिल्कुल सही है (टूटा-फूटा नहीं है)
        </label>
        <label style="display:flex;align-items:center;gap:8px;cursor:pointer;">
          <input type="checkbox" id="chk2" style="width:18px;height:18px;"> 2. ब्रांड टैग, बॉक्स और एक्सेसरीज़ साथ में हैं
        </label>
        <label style="display:flex;align-items:center;gap:8px;cursor:pointer;">
          <input type="checkbox" id="chk3" style="width:18px;height:18px;"> 3. ऑर्डर वाला वही असली (Genuine) प्रोडक्ट है
        </label>
      </div>

      <label style="display:block;font-size:12.5px;font-weight:bold;color:#0f172a;margin-bottom:6px;">📸 सामान की लाइव फोटो खींचें (अनिवार्य) *</label>
      <input type="file" accept="image/*" capture="environment" onchange="fxCaptureReturnPhoto(this)" style="width:100%;padding:8px;border:1px dashed #2563eb;border-radius:8px;margin-bottom:8px;">
      <div id="fxPhotoPreview" style="margin-bottom:10px;text-align:center;"></div>

      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
        <button onclick="fxConfirmReturnPickup('${pktId}')" style="background:#16a34a;color:#fff;border:none;padding:12px;border-radius:8px;font-weight:bold;cursor:pointer;">✅ Pickup Complete</button>
        <button onclick="document.getElementById('fxReturnModal').style.display='none'" style="background:#ef4444;color:#fff;border:none;padding:12px;border-radius:8px;font-weight:bold;cursor:pointer;">Cancel</button>
      </div>
    </div>
  `;
  modal.style.display = "flex";
}

function fxCaptureReturnPhoto(input) {
  const file = input.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = e => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement("canvas");
      const scale = Math.min(1, 550 / img.width);
      canvas.width = img.width * scale;
      canvas.height = img.height * scale;
      canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
      fxTempReturnPhoto = canvas.toDataURL("image/jpeg", 0.72);
      document.getElementById("fxPhotoPreview").innerHTML =
        `<img src="${fxTempReturnPhoto}" style="max-height:130px;border-radius:8px;border:2px solid #16a34a;">`;
    };
    img.src = e.target.result;
  };
  reader.readAsDataURL(file);
}

async function fxConfirmReturnPickup(pktId) {
  const c1 = document.getElementById("chk1").checked;
  const c2 = document.getElementById("chk2").checked;
  const c3 = document.getElementById("chk3").checked;

  if (!c1 || !c2 || !c3) {
    return alert("❌ कृपया तीनों Smart Check बॉक्स टिक करके पुष्टि करें कि सामान टूटा-फूटा नहीं है!");
  }
  if (!fxTempReturnPhoto) {
    return alert("📸 बिना लाइव फोटो खींचे रिटर्न पिकअप पूरा नहीं होगा!");
  }

  let pkts = await fxPullLiveOrders();
  let pkt = pkts.find(p => p.id === pktId);
  if (!pkt) return;

  const partner = JSON.parse(localStorage.getItem("em_logistics_partner") || "{}");
  pkt.status = "Return Picked Up";
  pkt.agentName = partner.name || "Agent";
  pkt.agentPhone = partner.phone || "";
  pkt.returnPhoto = fxTempReturnPhoto;
  pkt.smartCheckPassed = true;
  pkt.updatedAt = new Date().toLocaleString("hi-IN");

  await fxPushLiveOrders(pkts);
  document.getElementById("fxReturnModal").style.display = "none";
  if (typeof renderPartnerPackets === "function") renderPartnerPackets();

  alert(`✅ पैकेट ${pktId} का Smart Check व फोटो सेव हो गया! रिटर्न पिकअप सफल।`);
  fxSendCustomerWhatsApp(pkt, "RETURN_PICKED");
}

