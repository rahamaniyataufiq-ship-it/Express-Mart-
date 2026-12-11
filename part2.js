// Express Mart (273413) - Smart Cart, 3+ Items Chini Offer, Live Admin Discount & Prepaid OTP
let smartCart = JSON.parse(localStorage.getItem("em_smart_cart")) || [];
let appliedPromo = false;

function getLiveFirstPct() {
  try {
    var keys = ["en_offer_config", "em_offer_config", "en_store_config", "em_store_config"];
    for (var i = 0; i < keys.length; i++) {
      var raw = localStorage.getItem(keys[i]);
      if (raw) {
        var c = JSON.parse(raw);
        var p = Number(c.firstPct !== undefined ? c.firstPct : (c.firstOrderPct !== undefined ? c.firstOrderPct : (c.pct !== undefined ? c.pct : c.discount)));
        if (!isNaN(p) && p >= 0) return p;
      }
    }
  } catch (e) {}
  return 10;
}

// 1. Add Item to Smart Cart (नियम: ₹9 चीनी केवल 3 या उससे अधिक सामान लेने पर)
function addProductToSmartCart(id, name, price, size = "", hasReplacement = false, isChiniOffer = false) {
  const regularItemCount = smartCart.filter(i => !i.isChiniOffer).reduce((s, i) => s + i.qty, 0);

  if (isChiniOffer) {
    if (smartCart.some(i => i.isChiniOffer)) {
      return alert("⚠️ ₹9 चीनी ऑफर प्रति ऑर्डर केवल 1 पैक (1 Kg) के लिए है!");
    }
    if (regularItemCount < 3) {
      return alert("❌ ₹9 चीनी ऑफर पाने के लिए कार्ट में कम से कम 3 सामान (चीनी के अलावा) होना ज़रूरी है! अभी आपके कार्ट में " + regularItemCount + " सामान हैं।");
    }
  }

  const key = `${id}-${size}-${hasReplacement ? "rep" : "std"}`;
  const existing = smartCart.find(i => i.key === key);
  if (existing) {
    existing.qty += 1;
  } else {
    smartCart.push({ key, id, name, price, size, qty: 1, isChiniOffer, hasReplacement });
  }

  saveAndRefreshCart();
  alert("✅ " + name + " कार्ट में जुड़ गया!");
}

function saveAndRefreshCart() {
  const regularItemCount = smartCart.filter(i => !i.isChiniOffer).reduce((s, i) => s + i.qty, 0);
  if (regularItemCount < 3 && smartCart.some(i => i.isChiniOffer)) {
    smartCart = smartCart.filter(i => !i.isChiniOffer);
    alert("ℹ️ कार्ट में 3 से कम सामान होने के कारण ₹9 चीनी ऑफर हटा दिया गया है।");
  }

  localStorage.setItem("em_smart_cart", JSON.stringify(smartCart));
  const totalQty = smartCart.reduce((s, i) => s + i.qty, 0);
  const bill = calculateBillDetails();
  const barText = document.getElementById("cart-summary");
  if (barText) barText.innerText = `${totalQty} सामान | ₹${bill.finalTotal}`;
}

// 2. बिल कैलकुलेशन (एडमिन पैनल से सेट किया गया असली % लागू होगा)
function calculateBillDetails() {
  const pct = getLiveFirstPct();
  const subtotal = smartCart.reduce((s, i) => s + (i.price * i.qty), 0);
  const isFirstOrder = !localStorage.getItem("em_first_order_done") && pct > 0;
  const firstOrderDiscount = isFirstOrder ? Math.round(subtotal * (pct / 100)) : 0;
  const promoDiscount = appliedPromo ? 50 : 0;
  const finalTotal = Math.max(0, subtotal - firstOrderDiscount - promoDiscount);
  return { subtotal, isFirstOrder, pct, firstOrderDiscount, promoDiscount, finalTotal };
}

function applyExpressPromo() {
  const code = (document.getElementById("promo-input")?.value || "").trim().toUpperCase();
  if (code === "EXPRESS50") {
    appliedPromo = true;
    alert("🎉 EXPRESS50 लागू हो गया! ₹50 की अतिरिक्त छूट मिली।");
    renderSmartCartModal();
  } else {
    alert("❌ अमान्य कोड! EXPRESS50 डालें।");
  }
}

function openSmartCartModal() {
  if (smartCart.length === 0) return alert("आपका कार्ट अभी खाली है!");
  let modal = document.getElementById("em-cart-drawer");
  if (!modal) {
    modal = document.createElement("div");
    modal.id = "em-cart-drawer";
    modal.style.cssText = "position:fixed;inset:0;background:rgba(0,0,0,0.65);z-index:9998;display:flex;align-items:flex-end;justify-content:center;";
    document.body.appendChild(modal);
  }
  modal.style.display = "flex";
  renderSmartCartModal();
}
function renderSmartCartModal() {
  const modal = document.getElementById("em-cart-drawer");
  if (!modal) return;
  const bill = calculateBillDetails();

  modal.innerHTML = `
    <div style="background:#fff;width:100%;max-width:480px;max-height:92vh;overflow-y:auto;border-radius:18px 18px 0 0;padding:18px;">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
        <h3 style="color:#004aad;">🛒 Express Mart Smart Cart</h3>
        <button onclick="document.getElementById('em-cart-drawer').style.display='none'" style="border:none;background:#eee;padding:6px 12px;border-radius:6px;font-weight:bold;">✕</button>
      </div>

      ${smartCart.map(item => `
        <div style="display:flex;justify-content:space-between;align-items:center;padding:8px 0;border-bottom:1px solid #eee;font-size:13.5px;">
          <div style="flex:1;padding-right:8px;">
            <b>${item.name}</b> ${item.size ? `(${item.size})` : ""}<br/>
            <span style="color:#0c831f;font-weight:bold;">₹${item.price * item.qty}</span>
          </div>
          <div style="display:flex;align-items:center;gap:8px;">
            <button onclick="updateCartItemQty('${item.key}', -1)" style="width:28px;height:28px;border:1px solid #004aad;background:#eef4ff;border-radius:6px;font-weight:bold;">-</button>
            <b>${item.qty}</b>
            <button onclick="updateCartItemQty('${item.key}', 1)" style="width:28px;height:28px;border:1px solid #004aad;background:#eef4ff;border-radius:6px;font-weight:bold;">+</button>
          </div>
        </div>
      `).join("")}

      <div style="background:#f0fdf4;border:1px dashed #16a34a;padding:10px;border-radius:8px;margin-top:10px;font-size:13px;line-height:1.7;">
        <div>कुल सामान का मूल्य: <b>₹${bill.subtotal}</b></div>
        ${bill.isFirstOrder ? `<div style="color:#15803d;">🎉 First Order Real ${bill.pct}% Discount: <b>- ₹${bill.firstOrderDiscount}</b></div>` : ""}
        ${bill.promoDiscount > 0 ? `<div style="color:#15803d;">🎟️ Promo Discount: <b>- ₹${bill.promoDiscount}</b></div>` : ""}
        <div style="font-size:15px;color:#0f172a;border-top:1px solid #bbf7d0;margin-top:4px;padding-top:4px;"><b>अंतिम देय राशि (Final Pay): ₹${bill.finalTotal}</b></div>
      </div>

      <div style="display:flex;gap:6px;margin:10px 0;">
        <input type="text" id="promo-input" placeholder="Redeem Code (EXPRESS50)" style="flex:1;padding:9px;border:1px solid #ccc;border-radius:8px;" />
        <button onclick="applyExpressPromo()" style="background:#ffd400;color:#000;border:none;padding:0 14px;border-radius:8px;font-weight:bold;">Apply</button>
      </div>

      <h4 style="margin:10px 0 6px;color:#002b6b;">📍 डिलीवरी पता (कौड़ीराम - 273413)</h4>
      <input type="text" id="ord-name" placeholder="ग्राहक का पूरा नाम *" style="width:100%;padding:9px;margin:5px 0;border:1px solid #ccc;border-radius:8px;" />
      <input type="tel" id="ord-phone" maxlength="10" placeholder="10 अंकों का मोबाइल नंबर *" style="width:100%;padding:9px;margin:5px 0;border:1px solid #ccc;border-radius:8px;" />
      <input type="text" id="ord-addr" placeholder="गाँव / मोहल्ला / लैंडमार्क (273413) *" style="width:100%;padding:9px;margin:5px 0;border:1px solid #ccc;border-radius:8px;" />
      <select id="ord-pay" style="width:100%;padding:9px;margin:5px 0;border:1px solid #ccc;border-radius:8px;">
        <option value="COD">💵 Cash on Delivery (बिना OTP सीधी डिलीवरी)</option>
        <option value="Prepaid">📱 Online UPI Payment (Prepaid + Screen OTP सुरक्षा)</option>
      </select>

      <button onclick="confirmSmartOrder()" style="width:100%;margin-top:10px;padding:13px;background:#0c831f;color:#fff;border:none;border-radius:10px;font-weight:bold;font-size:15px;">
        ✅ ऑर्डर कन्फर्म करें — ₹${bill.finalTotal}
      </button>
    </div>
  `;
}

function updateCartItemQty(key, delta) {
  const item = smartCart.find(i => i.key === key);
  if (!item) return;
  if (item.isChiniOffer && delta > 0) return alert("₹9 चीनी केवल 1 पैक ही मिल सकती है!");
  item.qty += delta;
  if (item.qty <= 0) smartCart = smartCart.filter(i => i.key !== key);
  saveAndRefreshCart();
  if (smartCart.length === 0) {
    document.getElementById("em-cart-drawer").style.display = "none";
  } else {
    renderSmartCartModal();
  }
}

// 3. ऑर्डर कन्फर्म करना + Prepaid पर Screen OTP जनरेट + Live Sync में भेजना
async function confirmSmartOrder() {
  const name = document.getElementById("ord-name").value.trim();
  const phone = document.getElementById("ord-phone").value.trim();
  const addr = document.getElementById("ord-addr").value.trim();
  const payMode = document.getElementById("ord-pay").value;

  if (!name || phone.length < 10 || !addr) return alert("कृपया पूरा नाम, 10 अंकों का मोबाइल नंबर और कौड़ीराम (273413) का पता भरें!");

  const bill = calculateBillDetails();
  const trackingId = "EM-" + Math.floor(100000 + Math.random() * 900000);
  const isPrepaid = (payMode === "Prepaid");
  const deliveryOtp = isPrepaid ? String(Math.floor(1000 + Math.random() * 9000)) : "";
  const itemsText = smartCart.map(i => `${i.name}${i.size ? ' ['+i.size+']' : ''} x${i.qty}`).join(", ");

  const orderData = {
    id: trackingId,
    trackingId: trackingId,
    customerName: name,
    customer: name,
    phone: phone,
    address: addr + " (273413)",
    item: itemsText,
    total: bill.finalTotal,
    amount: bill.finalTotal,
    discountApplied: bill.firstOrderDiscount + bill.promoDiscount,
    paymentMode: payMode,
    payMode: payMode,
    otp: deliveryOtp,
    status: "Packed & Ready",
    date: new Date().toLocaleString("hi-IN")
  };

  const allOrders = JSON.parse(localStorage.getItem("en_orders") || "[]");
  allOrders.unshift(orderData);
  localStorage.setItem("en_orders", JSON.stringify(allOrders));
  localStorage.setItem("em_first_order_done", "1");

  if (typeof fxPushLiveOrders === "function" && typeof fxPullLiveOrders === "function") {
    let pkts = await fxPullLiveOrders();
    pkts.unshift(orderData);
    await fxPushLiveOrders(pkts);
  }

  smartCart = [];
  appliedPromo = false;
  saveAndRefreshCart();
  document.getElementById("em-cart-drawer").style.display = "none";

  if (isPrepaid && typeof STORE_CONFIG !== "undefined") {
    const upiUrl = `upi://pay?pa=${STORE_CONFIG.upiId}&pn=Express%20Mart&am=${bill.finalTotal}&cu=INR`;
    window.location.href = upiUrl;
  }

  const waMsg = encodeURIComponent(
    `*Express Mart New Order (${trackingId})*\n` +
    `नाम: ${name}\nफ़ोन: ${phone}\nपता: ${addr} (273413)\n` +
    `पेमेंट: ${payMode}\n` +
    (bill.firstOrderDiscount > 0 ? `First Order ${bill.pct}% छूट: -₹${bill.firstOrderDiscount}\n` : "") +
    `सामान: ${itemsText}\n*कुल राशि: ₹${bill.finalTotal}*` +
    (deliveryOtp ? `\n*Delivery OTP: ${deliveryOtp}*` : "")
  );

  alert("✅ ऑर्डर कन्फर्म हो गया! ID: " + trackingId + (deliveryOtp ? ("\n🔐 Delivery OTP: " + deliveryOtp) : ""));
  if (typeof STORE_CONFIG !== "undefined" && STORE_CONFIG.whatsapp) {
    window.open("https:" + "https://wa.me" + STORE_CONFIG.whatsapp + "?text=" + waMsg, "_blank");
  }
}
