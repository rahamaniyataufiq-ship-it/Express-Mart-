// Express Mart (273413) - Smart Cart, Live Offer, Serial ID in WhatsApp & Direct Firebase Order Push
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

function getLiveLossLeader() {
  var def = { enabled: true, title: "🔥 ₹9 चीनी धमाका", name: "1Kg चीनी (₹9 ऑफर)", price: 9, minAmount: 599 };
  try {
    var raw = localStorage.getItem("en_loss_leader");
    if (raw) {
      var c = JSON.parse(raw);
      return {
        enabled: c.enabled !== false,
        title: c.title || def.title,
        name: c.name || def.name,
        price: Number(c.price) >= 0 ? Number(c.price) : def.price,
        minAmount: Number(c.minAmount) >= 1 ? Number(c.minAmount) : def.minAmount
      };
    }
  } catch (e) {}
  return def;
}

function addProductToSmartCart(id, name, price, size = "", hasReplacement = false, isChiniOffer = false) {
  if (typeof size === "boolean") { isChiniOffer = size; size = ""; }
  const regularSubtotal = smartCart.filter(i => !i.isChiniOffer).reduce((s, i) => s + (i.price * i.qty), 0);

  if (isChiniOffer) {
    const ll = getLiveLossLeader();
    if (!ll.enabled) return alert("⛔ यह स्पेशल ऑफर अभी बंद है!");
    name = ll.name;
    price = ll.price;
    if (smartCart.some(i => i.isChiniOffer)) {
      return alert("⚠️ ₹" + ll.price + " " + ll.name + " ऑफर प्रति ऑर्डर केवल 1 पैक के लिए है!");
    }
    if (regularSubtotal < ll.minAmount) {
      const baki = ll.minAmount - regularSubtotal;
      return alert("❌ यह ऑफर पाने के लिए कम से कम ₹" + ll.minAmount + " का सामान लेना ज़रूरी है!\n\nअभी आपका सामान ₹" + regularSubtotal + " का है — ₹" + baki + " का सामान और जोड़ें।");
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
  const ll = getLiveLossLeader();
  const regularSubtotal = smartCart.filter(i => !i.isChiniOffer).reduce((s, i) => s + (i.price * i.qty), 0);
  if ((!ll.enabled || regularSubtotal < ll.minAmount) && smartCart.some(i => i.isChiniOffer)) {
    smartCart = smartCart.filter(i => !i.isChiniOffer);
    alert("ℹ️ कार्ट का सामान ₹" + ll.minAmount + " से कम होने के कारण स्पेशल ऑफर आइटम हटा दिया गया है।");
  }

  localStorage.setItem("em_smart_cart", JSON.stringify(smartCart));
  const totalQty = smartCart.reduce((s, i) => s + i.qty, 0);
  const bill = calculateBillDetails();
  const barText = document.getElementById("cart-summary");
  if (barText) barText.innerText = `${totalQty} सामान | ₹${bill.finalTotal}`;
}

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

      ${smartCart.map((item, idx) => `
        <div style="display:flex;justify-content:space-between;align-items:center;padding:8px 0;border-bottom:1px solid #eee;font-size:13.5px;">
          <div style="flex:1;padding-right:8px;">
            <b>${idx + 1}. [Code: ${item.id}] ${item.name}</b> ${item.size ? `(${item.size})` : ""}<br/>
            <span style="color:#0c831f;font-weight:bold;">₹${item.price} x ${item.qty} = ₹${item.price * item.qty}</span>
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
      <div style="text-align:center;font-size:11.5px;color:#475569;margin-top:8px;">
        📞 24/7 Helpline & WhatsApp: <a href="tel:9278189704" style="color:#004aad;font-weight:bold;text-decoration:none;">9278189704</a>
      </div>
    </div>
  `;
}

function updateCartItemQty(key, delta) {
  const item = smartCart.find(i => i.key === key);
  if (!item) return;
  if (item.isChiniOffer && delta > 0) return alert("यह स्पेशल ऑफर केवल 1 पैक ही मिल सकता है!");
  item.qty += delta;
  if (item.qty <= 0) smartCart = smartCart.filter(i => i.key !== key);
  saveAndRefreshCart();
  if (smartCart.length === 0) {
    document.getElementById("em-cart-drawer").style.display = "none";
  } else {
    renderSmartCartModal();
  }
}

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

  const itemsText = smartCart.map((i, idx) =>
    `${idx + 1}. [Code: ${i.id}] ${i.name}${i.size ? ' (' + i.size + ')' : ''} x${i.qty} = ₹${i.price * i.qty}`
  ).join("\n");

  const shortItemsText = smartCart.map((i, idx) =>
    `${idx + 1}. [#${i.id}] ${i.name}${i.size ? ' [' + i.size + ']' : ''} x${i.qty}`
  ).join(", ");

  const orderData = {
    id: trackingId,
    trackingId: trackingId,
    customerName: name,
    customer: name,
    phone: phone,
    address: addr + " (273413)",
    item: shortItemsText,
    total: bill.finalTotal,
    amount: bill.finalTotal,
    discountApplied: bill.firstOrderDiscount + bill.promoDiscount,
    paymentMode: payMode,
    payMode: payMode,
    otp: deliveryOtp,
    status: "Packed & Ready",
    date: new Date().toLocaleString("hi-IN")
  };

    var S = String.fromCharCode(47, 47);
  var P = "ht" + "tps:" + S;
  var FB = P + "express-mart-c14fb-default-rtdb.firebaseio." + "com";
  var NTFY = P + "ntfy." + "sh/em_orders_273413";

  // 1. Ntfy ghanti turant bajana (bina kisi CORS block ke)
  var bellMsg = "🔔 नया ऑर्डर (" + trackingId + ") | Rs." + bill.finalTotal + " | " + name + " (" + phone + ")";
  fetch(NTFY, { method: "POST", mode: "no-cors", body: bellMsg }).catch(function () {});
  new Image().src = NTFY + "/publish?message=" + encodeURIComponent(bellMsg) + "&t=" + Date.now();

  // 2. Naya order safe inbox + sync nodes me bhejna
  try {
    await fetch(FB + "/inbox_orders/" + trackingId + ".json", {
      method: "PUT",
      body: JSON.stringify(orderData)
    });

    var r = await fetch(FB + "/sync/em_orders.json?t=" + Date.now());
    var d = await r.json();
    var cloudList = (d && d.val) ? JSON.parse(d.val) : [];
    if (!Array.isArray(cloudList)) cloudList = [];
    cloudList.unshift(orderData);
    var mergedStr = JSON.stringify(cloudList);

    localStorage.setItem("em_orders", mergedStr);
    localStorage.setItem("en_orders", mergedStr);

    await Promise.all([
      fetch(FB + "/sync/em_orders.json", { method: "PUT", body: JSON.stringify({ val: mergedStr, t: Date.now() }) }),
      fetch(FB + "/sync/en_orders.json", { method: "PUT", body: JSON.stringify({ val: mergedStr, t: Date.now() }) })
    ]);
  } catch (e) {
    var allOrders = JSON.parse(localStorage.getItem("em_orders") || "[]");
    allOrders.unshift(orderData);
    localStorage.setItem("em_orders", JSON.stringify(allOrders));
    localStorage.setItem("en_orders", JSON.stringify(allOrders));
  }

  localStorage.setItem("em_first_order_done", "1");
  smartCart = [];
  appliedPromo = false;
  saveAndRefreshCart();
  document.getElementById("em-cart-drawer").style.display = "none";

  var waMsg = encodeURIComponent(
    "*Express Mart New Order (" + trackingId + ")*\n" +
    "नाम: " + name + "\nमोबाइल: " + phone + "\nपता: " + addr + " (273413)\n" +
    "पेमेंट: " + payMode + "\n\n" +
    "📦 सामान विवरण (Serial No. के साथ):\n" + itemsText + "\n\n" +
    (bill.firstOrderDiscount > 0 ? "🎁 First Order " + bill.pct + "% छूट: -₹" + bill.firstOrderDiscount + "\n" : "") +
    "*कुल देय राशि: ₹" + bill.finalTotal + "*" +
    (deliveryOtp ? "\n*Delivery OTP: " + deliveryOtp + "*" : "")
  );

  alert("✅ ऑर्डर कन्फर्म हो गया! ID: " + trackingId + (deliveryOtp ? ("\n🔐 Delivery OTP: " + deliveryOtp) : ""));
  window.open(P + "wa." + "me/919278189704?text=" + waMsg, "_blank");
}
