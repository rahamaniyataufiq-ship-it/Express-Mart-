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
// =========================================================================
// Express Mart & Logistics | Part 3: Smart Return Finish, OTP & Partner UI
// =========================================================================

// (Part 2 का बाकी हिस्सा) Return फोटो को कंप्रेस करके प्रीव्यू दिखाएं
function fxCaptureReturnPhoto(input) {
  const file = input.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = e => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement("canvas");
      const maxW = 450;
      const scale = maxW / img.width;
      canvas.width = maxW;
      canvas.height = img.height * scale;
      const ctx = canvas.getContext("2d");
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      fxTempReturnPhoto = canvas.toDataURL("image/jpeg", 0.65);

      document.getElementById("fxPhotoPreview").innerHTML = `
        <img src="${fxTempReturnPhoto}" style="max-height:140px;border-radius:8px;border:2px solid #16a34a;">
        <div style="font-size:11px;color:#16a34a;font-weight:bold;margin-top:4px;">✅ फोटो कैप्चर हो गई है</div>
      `;
    };
    img.src = e.target.result;
  };
  reader.readAsDataURL(file);
}

// 5. Return Pickup कन्फर्म करें (3 चेकबॉक्स + लाइव फोटो अनिवार्य)
async function fxConfirmReturnPickup(pktId) {
  const c1 = document.getElementById("chk1")?.checked;
  const c2 = document.getElementById("chk2")?.checked;
  const c3 = document.getElementById("chk3")?.checked;

  if (!c1 || !c2 || !c3) {
    return alert("⚠️ कृपया पहले तीनों क्वालिटी चेक (Checkboxes) पर टिक करें!");
  }
  if (!fxTempReturnPhoto) {
    return alert("📸 कृपया सामान की लाइव फोटो जरूर खींचें!");
  }

  let pkts = await fxPullLiveOrders();
  let pkt = pkts.find(p => p.id === pktId);
  if (!pkt) return;

  pkt.status = "Return Picked Up";
  pkt.returnPhoto = fxTempReturnPhoto;
  pkt.pickedAt = new Date().toLocaleTimeString("hi-IN");
  pkt.updatedAt = new Date().toLocaleString("hi-IN");

  await fxPushLiveOrders(pkts);
  document.getElementById("fxReturnModal").style.display = "none";
  if (typeof renderPartnerPackets === "function") renderPartnerPackets();

  alert(`✅ पैकेट ${pktId} का Return Pickup सफल रहा!`);
  fxSendCustomerWhatsApp(pkt, "RETURN_PICKED");
}

// 6. OTP या POD (Proof of Delivery) वेरिफिकेशन पॉपअप
function fxVerifyAndDeliver(pktId, expectedOtp) {
  const entered = prompt(`पैकेट ${pktId} डिलीवर करने के लिए ग्राहक से 4-अंकों का OTP पूछें:\n(या बिना OTP डिलीवर करने के लिए OK दबाएं)`, "");
  if (entered === null) return; // Cancel दबाया

  if (entered.trim() === String(expectedOtp)) {
    fxCompleteDelivery(pktId, "OTP Verified");
  } else if (entered.trim() === "") {
    if (confirm("बिना OTP के 'Direct / Call Verified' के रूप में डिलीवर मार्क करें?")) {
      fxCompleteDelivery(pktId, "Direct Verified");
    }
  } else {
    alert("❌ गलत OTP! कृपया ग्राहक के WhatsApp मैसेज में आया सही OTP डालें।");
  }
}

// 7. Partner Dashboard UI: एजेंट के सभी पैकेट्स और COD कैश हिसाब रेंडर करें
async function renderPartnerPackets() {
  const container = document.getElementById("partnerPacketList");
  const statsBox = document.getElementById("partnerCodStats");
  const partner = JSON.parse(localStorage.getItem("fxCurrentPartner") || "null");

  if (!container || !partner) return;

  const allPkts = await fxPullLiveOrders();
  const myPkts = allPkts.filter(p => p.assignedTo === partner.phone);

  // COD कैश और पैकेट गिनती का हिसाब
  let deliveredCount = 0;
  let pendingCount = 0;
  let totalCodCollected = 0;

  myPkts.forEach(p => {
    if (p.status === "Delivered") {
      deliveredCount++;
      if (p.payMode === "COD") totalCodCollected += Number(p.amount || 0);
    } else if (p.status !== "Return Picked Up") {
      pendingCount++;
    }
  });

  if (statsBox) {
    statsBox.innerHTML = `
      <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:14px;text-align:center;">
        <div style="background:#eff6ff;padding:10px;border-radius:10px;border:1px solid #bfdbfe;">
          <div style="font-size:11px;color:#1e40af;">बाकी (Pending)</div>
          <div style="font-size:18px;font-weight:bold;color:#1d4ed8;">${pendingCount}</div>
        </div>
        <div style="background:#f0fdf4;padding:10px;border-radius:10px;border:1px solid #bbf7d0;">
          <div style="font-size:11px;color:#166534;">डिलीवर (Done)</div>
          <div style="font-size:18px;font-weight:bold;color:#15803d;">${deliveredCount}</div>
        </div>
        <div style="background:#fefce8;padding:10px;border-radius:10px;border:1px solid #fef08a;">
          <div style="font-size:11px;color:#854d0e;">COD कैश जमा</div>
          <div style="font-size:18px;font-weight:bold;color:#ca8a04;">₹${totalCodCollected}</div>
        </div>
      </div>
    `;
  }

  if (myPkts.length === 0) {
    container.innerHTML = `<p style="text-align:center;color:#64748b;padding:20px;">अभी आपके पास कोई पैकेट Assign नहीं है। ऊपर Tracking ID डालकर पैकेट जोड़ें।</p>`;
    return;
  }

  container.innerHTML = myPkts.map(pkt => {
    const isDone = pkt.status === "Delivered" || pkt.status === "Return Picked Up";
    const isReturn = String(pkt.id).startsWith("RET") || pkt.type === "RETURN";
    const badgeColor = isDone ? "#16a34a" : (pkt.status.includes("Rescheduled") ? "#dc2626" : "#2563eb");

    return `
      <div style="background:#fff;border:1px solid #e2e8f0;border-radius:12px;padding:14px;margin-bottom:12px;box-shadow:0 2px 6px rgba(0,0,0,0.04);">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
          <span style="font-weight:bold;font-size:15px;color:#0f172a;">📦 ${pkt.id}</span>
          <span style="background:${badgeColor};color:#fff;font-size:11px;padding:3px 8px;border-radius:20px;font-weight:bold;">${pkt.status}</span>
        </div>

        <div style="font-size:13px;color:#334155;line-height:1.6;margin-bottom:10px;">
          <div>👤 <b>${pkt.customer}</b> (${pkt.phone || "No Number"})</div>
          <div>📍 ${pkt.address || "Kauriram (273413)"}</div>
          <div>💰 पेमेंट: <b style="color:${pkt.payMode === 'COD' ? '#dc2626' : '#16a34a'};">${pkt.payMode} ${pkt.amount > 0 ? '₹' + pkt.amount : ''}</b></div>
          ${pkt.failReason ? `<div style="color:#dc2626;font-size:12px;">⚠️ कारण: ${pkt.failReason}</div>` : ""}
        </div>

        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:8px;">
          <a href="tel:${pkt.phone}" style="text-align:center;background:#0f172a;color:#fff;text-decoration:none;padding:9px;border-radius:8px;font-size:13px;font-weight:bold;">📞 Call Customer</a>
          <button onclick="fxSendCustomerWhatsApp(${JSON.stringify(pkt).replace(/"/g, '&quot;')}, 'OFD')" style="background:#25D366;color:#fff;border:none;padding:9px;border-radius:8px;font-size:13px;font-weight:bold;cursor:pointer;">💬 WhatsApp</button>
        </div>

        ${!isDone ? `
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
            ${isReturn 
              ? `<button onclick="fxOpenSmartReturnModal('${pkt.id}')" style="background:#7c3aed;color:#fff;border:none;padding:10px;border-radius:8px;font-weight:bold;cursor:pointer;">🔄 Return Pickup</button>`
              : `<button onclick="fxVerifyAndDeliver('${pkt.id}', '${pkt.otp}')" style="background:#16a34a;color:#fff;border:none;padding:10px;border-radius:8px;font-weight:bold;cursor:pointer;">✅ Deliver (OTP)</button>`
            }
            <button onclick="fxOpenFailModal('${pkt.id}')" style="background:#fee2e2;color:#dc2626;border:1px solid #fecaca;padding:10px;border-radius:8px;font-weight:bold;cursor:pointer;">⚠️ No Response</button>
          </div>
        ` : `<div style="text-align:center;font-size:12px;color:#16a34a;font-weight:bold;padding-top:4px;">✔️ कम्प्लीट समय: ${pkt.deliveredAt || pkt.pickedAt || pkt.updatedAt}</div>`}
      </div>
    `;
  }).join("");
}

function fxRenderReferralCard() {
  var hdr = document.querySelector("header");
  if (!hdr || document.getElementById("emRefBox")) return;
  var p = JSON.parse(localStorage.getItem("fx_partner") || "null");
  if (!p || !p.phone) return;
  var code = "EM-" + String(p.phone).slice(-4);
  var link = "https://github.io" + code;
  var qr = "https://qrserver.com" + encodeURIComponent(link);
  var orders = JSON.parse(localStorage.getItem("em_orders") || "[]");
  var pkts = JSON.parse(localStorage.getItem("em_logistics_packets") || "[]");
  var uPhones = {};
  orders.forEach(function(o){ if(String(o.refCode||"").toUpperCase()===code && o.phone) uPhones[o.phone]=true; });
  window._fxRefData = { code: code, link: link, qr: qr, newCust: Object.keys(uPhones).length, delCnt: pkts.filter(function(x){ return (!x.assignedTo || x.assignedTo===p.phone) && x.status==="Delivered"; }).length };
  fxBuildRefUI(hdr);
}
function fxBuildRefUI(hdr) {
  var d = window._fxRefData; if (!d) return;
  var delEarn = d.delCnt * 18, refEarn = d.newCust * 10;
  var div = document.createElement("div");
  div.id = "emRefBox";
  div.style.cssText = "background:#eff6ff;border:2px dashed #2563eb;margin:10px;padding:12px;border-radius:10px;text-align:center";
  div.innerHTML = '<b>🎁 Customer Referral QR & Rate Card</b><img src="'+d.qr+'" style="width:120px;height:120px;margin:8px auto;display:block;border-radius:8px"><b>'+d.code+'</b><div style="font-size:12px;margin-top:6px;text-align:left;background:#fff;padding:8px;border-radius:6px">🚚 डिलीवरी कमाई (₹17-₹20 रेट कार्ड): '+d.delCnt+' × ₹18 = <b>₹'+delEarn+'</b><br>👤 नया कस्टमर बोनस (₹10/ग्राहक): '+d.newCust+' × ₹10 = <b>₹'+refEarn+'</b><br><b>💰 कुल कमाई: ₹'+(delEarn+refEarn)+'</b></div><button type="button" onclick="fxShareRef()" style="width:100%;margin-top:8px;padding:9px;background:#16a34a;color:#fff;border:none;border-radius:6px;font-weight:bold">📲 WhatsApp पर QR लिंक भेजें</button>';
  hdr.insertAdjacentElement("afterend", div);
}
function fxShareRef() {
  var d = window._fxRefData; if (!d) return;
  var msg = "🛍️ Express Mart (273413) से घर बैठे सामान मंगाएं!\n🎉 पहले ऑर्डर पर 30% छूट + 3 सामान पर ₹9 चीनी!\n🎁 मेरा Referral Code: " + d.code + "\n👉 लिंक: " + d.link;
  window.open("https://wa.me" + encodeURIComponent(msg), "_blank");
}
setInterval(fxRenderReferralCard, 1200);
