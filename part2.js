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
  var FB = P + "express-mart-c14fh-default-rtdb.firebaseio." + "com";

  try {
    var r = await fetch(FB + "/sync/en_orders.json");
    var d = await r.json();
    var cloudList = (d && d.val) ? JSON.parse(d.val) : [];
    if (!Array.isArray(cloudList)) cloudList = [];
    cloudList.unshift(orderData);
    var mergedStr = JSON.stringify(cloudList);
    localStorage.setItem("en_orders", mergedStr);
    await fetch(FB + "/sync/en_orders.json", {
      method: "PUT",
      body: JSON.stringify({ val: mergedStr, t: Date.now() })
    });
    await fetch(FB + "/orders.json", { method: "PUT", body: mergedStr });
  } catch (e) {
    const allOrders = JSON.parse(localStorage.getItem("en_orders") || "[]");
    allOrders.unshift(orderData);
    localStorage.setItem("en_orders", JSON.stringify(allOrders));
  }

  localStorage.setItem("em_first_order_done", "1");
  smartCart = [];
  appliedPromo = false;
  saveAndRefreshCart();
  document.getElementById("em-cart-drawer").style.display = "none";

  const waMsg = encodeURIComponent(
    `*Express Mart New Order (${trackingId})*\n` +
    `नाम: ${name}\nफ़ोन: ${phone}\nपता: ${addr} (273413)\n` +
    `पेमेंट: ${payMode}\n\n` +
    `*📦 सामान विवरण (Serial No. के साथ):*\n${itemsText}\n\n` +
    (bill.firstOrderDiscount > 0 ? `First Order ${bill.pct}% छूट: -₹${bill.firstOrderDiscount}\n` : "") +
    `*कुल देय राशि: ₹${bill.finalTotal}*` +
    (deliveryOtp ? `\n*Delivery OTP: ${deliveryOtp}*` : "")
  );

  alert("✅ ऑर्डर कन्फर्म हो गया! ID: " + trackingId + (deliveryOtp ? ("\n🔐 Delivery OTP: " + deliveryOtp) : ""));
  window.open(P + "wa." + "me/919278189704?text=" + waMsg, "_blank");
}
(function(){
  var FB = "https://firebaseio.com";
  if (!localStorage.getItem("em_first_order_flat_rs")) localStorage.setItem("em_first_order_flat_rs", "25");

  // क्लाउड से फिक्स ₹ छूट सिंक करें
  fetch(FB + "/sync/em_first_order_flat_rs.json").then(function(r){ return r.json(); }).then(function(d){
    if (d && d.val !== undefined) localStorage.setItem("em_first_order_flat_rs", String(d.val));
  }).catch(function(){});

  // 1. पहले ऑर्डर पर फिक्स ₹25 की असली छूट + रेफरल वॉलेट कटौती
  if (typeof calculateBillDetails === "function" && !window._emFlat25Patched) {
    window._emFlat25Patched = true;
    var origCalc = calculateBillDetails;
    window.calculateBillDetails = function(){
      var bill = origCalc.apply(this, arguments);
      var flatRs = Number(localStorage.getItem("em_first_order_flat_rs") || 25);
      var isFirst = !localStorage.getItem("em_first_order_done") && flatRs > 0 && bill.subtotal > 0;
      bill.isFirstOrder = isFirst;
      bill.pct = 0;
      bill.firstOrderDiscount = isFirst ? Math.min(flatRs, bill.subtotal) : 0;

      var walletBal = Number(localStorage.getItem("em_ref_wallet") || 0);
      var walletUsed = walletBal > 0 ? Math.min(walletBal, Math.max(0, bill.subtotal - bill.firstOrderDiscount - (bill.promoDiscount || 0))) : 0;
      bill.walletUsed = walletUsed;

      var deliv = Number(bill.deliveryCharge || 0);
      bill.finalTotal = Math.max(0, bill.subtotal - bill.firstOrderDiscount - (bill.promoDiscount || 0) - walletUsed + deliv);
      return bill;
    };
  }

  // 2. Cart Modal में ₹25 छूट और वॉलेट छूट साफ दिखाना
  if (typeof renderSmartCartModal === "function" && !window._emCartFlatUi) {
    window._emCartFlatUi = true;
    var origModal = renderSmartCartModal;
    window.renderSmartCartModal = function(){
      origModal.apply(this, arguments);
      var modal = document.getElementById("em-cart-drawer");
      if (!modal) return;
      var bill = calculateBillDetails();
      modal.innerHTML = modal.innerHTML.replace(/First Order Real \d+% Discount:.*?<\/div>/g,
        bill.isFirstOrder ? '<div style="color:#15803d;font-weight:bold;">🎁 First Order Flat Discount: <b>-₹' + bill.firstOrderDiscount + '</b></div>' : ''
      );
      if (bill.walletUsed > 0 && modal.innerHTML.indexOf("em-wallet-line") === -1) {
        var box = modal.querySelector('div[style*="f0fdf4"]');
        if (box) {
          var wDiv = document.createElement("div");
          wDiv.id = "em-wallet-line";
          wDiv.style.cssText = "color:#0369a1;font-weight:bold;";
          wDiv.innerHTML = "💰 Referral Wallet Used: <b>-₹" + bill.walletUsed + "</b>";
          box.insertBefore(wDiv, box.lastElementChild);
        }
      }
    };
  }

  // 3. ऑर्डर सेव होते समय referredBy जोड़ना और वॉलेट बैलेंस अपडेट करना
  var origSet = localStorage.setItem.bind(localStorage);
  localStorage.setItem = function(k, v){
    if (k === "em_orders") {
      try {
        var arr = JSON.parse(v || "[]");
        var refBy = localStorage.getItem("em_referred_by") || "";
        if (Array.isArray(arr) && arr[0] && refBy && !arr[0].referredBy) {
          arr[0].referredBy = refBy;
          v = JSON.stringify(arr);
        }
      } catch(e){}
    }
    origSet(k, v);
  };
})();
(function(){
  var P = "ht" + "tps:" + "//";
  var FB = P + "express-mart-c14fb-default-rtdb.firebaseio." + "com";
  if (!localStorage.getItem("em_first_order_flat_rs")) localStorage.setItem("em_first_order_flat_rs", "25");

  fetch(FB + "/sync/em_first_order_flat_rs.json").then(function(r){ return r.json(); }).then(function(d){
    if (d && d.val !== undefined) localStorage.setItem("em_first_order_flat_rs", String(d.val));
  }).catch(function(){});

  if (typeof calculateBillDetails === "function" && !window._emFlat25Patched) {
    window._emFlat25Patched = true;
    var origCalc = calculateBillDetails;
    window.calculateBillDetails = function(){
      var bill = origCalc.apply(this, arguments);
      var flatRs = Number(localStorage.getItem("em_first_order_flat_rs") || 25);
      var isFirst = !localStorage.getItem("em_first_order_done") && flatRs > 0 && bill.subtotal > 0;
      bill.isFirstOrder = isFirst;
      bill.pct = 0;
      bill.firstOrderDiscount = isFirst ? Math.min(flatRs, bill.subtotal) : 0;

      var walletBal = Number(localStorage.getItem("em_ref_wallet") || 0);
      var walletUsed = walletBal > 0 ? Math.min(walletBal, Math.max(0, bill.subtotal - bill.firstOrderDiscount - (bill.promoDiscount || 0))) : 0;
      bill.walletUsed = walletUsed;

      var deliv = Number(bill.deliveryCharge || 0);
      bill.finalTotal = Math.max(0, bill.subtotal - bill.firstOrderDiscount - (bill.promoDiscount || 0) - walletUsed + deliv);
      return bill;
    };
  }

  var origSet = localStorage.setItem.bind(localStorage);
  localStorage.setItem = function(k, v){
    if (k === "em_orders") {
      try {
        var arr = JSON.parse(v || "[]");
        var refBy = localStorage.getItem("em_referred_by") || "";
        var isGrocTab = document.body.classList.contains("em-groc-on");
        if (Array.isArray(arr) && arr[0]) {
          if (refBy && !arr[0].referredBy) arr[0].referredBy = refBy;
          if (arr[0].isGrocery === undefined) arr[0].isGrocery = isGrocTab;
          v = JSON.stringify(arr);
          var oid = String(arr[0].trackingId || arr[0].id || "");
          if (oid) {
            fetch(FB + "/orders/" + encodeURIComponent(oid) + ".json", { method: "PUT", body: JSON.stringify(arr[0]) }).catch(function(){});
            fetch(FB + "/sync/em_orders.json", { method: "PUT", body: JSON.stringify({ val: v, t: Date.now() }) }).catch(function(){});
          }
        }
      } catch(e){}
    }
    origSet(k, v);
  };
})();
(function(){
  var P = "ht" + "tps:" + "//";
  var FB = P + "express-mart-c14fb-default-rtdb.firebaseio." + "com";
  var NTFY_URL = P + "ntfy." + "sh/em_orders_273413";
  if (!localStorage.getItem("em_first_order_flat_rs")) localStorage.setItem("em_first_order_flat_rs", "25");

  fetch(FB + "/sync/em_first_order_flat_rs.json").then(function(r){ return r.json(); }).then(function(d){
    if (d && d.val !== undefined) localStorage.setItem("em_first_order_flat_rs", String(d.val));
  }).catch(function(){});

  if (typeof calculateBillDetails === "function" && !window._emFlat25Locked) {
    window._emFlat25Locked = true;
    var origCalc = calculateBillDetails;
    window.calculateBillDetails = function(){
      var bill = origCalc.apply(this, arguments);
      var flatRs = Number(localStorage.getItem("em_first_order_flat_rs") || 25);
      var isFirst = !localStorage.getItem("em_first_order_done") && flatRs > 0 && bill.subtotal > 0;
      bill.isFirstOrder = isFirst;
      bill.pct = 0;
      bill.firstOrderDiscount = isFirst ? Math.min(flatRs, bill.subtotal) : 0;

      var walletBal = Number(localStorage.getItem("em_ref_wallet") || 0);
      var walletUsed = walletBal > 0 ? Math.min(walletBal, Math.max(0, bill.subtotal - bill.firstOrderDiscount - (bill.promoDiscount || 0))) : 0;
      bill.walletUsed = walletUsed;

      var deliv = Number(bill.deliveryCharge || 0);
      bill.finalTotal = Math.max(0, bill.subtotal - bill.firstOrderDiscount - (bill.promoDiscount || 0) - walletUsed + deliv);
      return bill;
    };
  }

  var origSet = localStorage.setItem.bind(localStorage);
  localStorage.setItem = function(k, v){
    if (k === "em_orders") {
      try {
        var arr = JSON.parse(v || "[]");
        var refBy = localStorage.getItem("em_referred_by") || "";
        var isGrocTab = document.body.classList.contains("em-groc-on");
        if (Array.isArray(arr) && arr[0]) {
          if (refBy && !arr[0].referredBy) arr[0].referredBy = refBy;
          if (arr[0].isGrocery === undefined) arr[0].isGrocery = isGrocTab;
          v = JSON.stringify(arr);
          var oid = String(arr[0].trackingId || arr[0].id || "");
          if (oid) {
            fetch(FB + "/orders/" + encodeURIComponent(oid) + ".json", { method: "PUT", body: JSON.stringify(arr[0]) }).catch(function(){});
            fetch(FB + "/sync/em_orders.json", { method: "PUT", body: JSON.stringify({ val: v, t: Date.now() }) }).catch(function(){});

            if (window._lastNtfySentId !== oid) {
              window._lastNtfySentId = oid;
              var msg = "New Order Express Mart\nOrder ID: " + oid + "\nName: " + (arr[0].name || "Customer") + "\nTotal: Rs." + (arr[0].total || 0) + "\nAddress: " + (arr[0].address || "");
              fetch(NTFY_URL, {
                method: "POST",
                headers: { "Title": "New Order Express Mart", "Priority": "urgent", "Tags": "bell,shopping_cart" },
                body: msg
              }).catch(function(){});
            }
          }
        }
      } catch(e){}
    }
    origSet(k, v);
  };
})();
(function(){
  var P = "ht" + "tps:" + "//";
  var FB = P + "express-mart-c14fb-default-rtdb.firebaseio." + "com";
  var NTFY_URL = P + "ntfy." + "sh/em_orders_273413";
  if (!localStorage.getItem("em_first_order_flat_rs")) localStorage.setItem("em_first_order_flat_rs", "25");

  fetch(FB + "/sync/em_first_order_flat_rs.json").then(function(r){ return r.json(); }).then(function(d){
    if (d && d.val !== undefined) localStorage.setItem("em_first_order_flat_rs", String(d.val));
  }).catch(function(){});

  if (typeof calculateBillDetails === "function" && !window._emFlat25Locked) {
    window._emFlat25Locked = true;
    var origCalc = calculateBillDetails;
    window.calculateBillDetails = function(){
      var bill = origCalc.apply(this, arguments);
      var flatRs = Number(localStorage.getItem("em_first_order_flat_rs") || 25);
      var isFirst = !localStorage.getItem("em_first_order_done") && flatRs > 0 && bill.subtotal > 0;
      bill.isFirstOrder = isFirst;
      bill.pct = 0;
      bill.firstOrderDiscount = isFirst ? Math.min(flatRs, bill.subtotal) : 0;

      var walletBal = Number(localStorage.getItem("em_ref_wallet") || 0);
      var walletUsed = walletBal > 0 ? Math.min(walletBal, Math.max(0, bill.subtotal - bill.firstOrderDiscount - (bill.promoDiscount || 0))) : 0;
      bill.walletUsed = walletUsed;

      var deliv = Number(bill.deliveryCharge || 0);
      bill.finalTotal = Math.max(0, bill.subtotal - bill.firstOrderDiscount - (bill.promoDiscount || 0) - walletUsed + deliv);
      return bill;
    };
  }

  var origSet = localStorage.setItem.bind(localStorage);
  localStorage.setItem = function(k, v){
    if (k === "em_orders") {
      try {
        var arr = JSON.parse(v || "[]");
        var refBy = localStorage.getItem("em_referred_by") || "";
        var isGrocTab = document.body.classList.contains("em-groc-on");
        if (Array.isArray(arr) && arr[0]) {
          if (refBy && !arr[0].referredBy) arr[0].referredBy = refBy;
          if (arr[0].isGrocery === undefined) arr[0].isGrocery = isGrocTab;
          v = JSON.stringify(arr);
          var oid = String(arr[0].trackingId || arr[0].id || "");
          if (oid) {
            fetch(FB + "/orders/" + encodeURIComponent(oid) + ".json", { method: "PUT", body: JSON.stringify(arr[0]) }).catch(function(){});
            fetch(FB + "/sync/em_orders.json", { method: "PUT", body: JSON.stringify({ val: v, t: Date.now() }) }).catch(function(){});

            if (window._lastNtfySentId !== oid) {
              window._lastNtfySentId = oid;
              var msg = "🔔 New Order Express Mart\nOrder ID: " + oid + "\nName: " + (arr[0].name || "Customer") + "\nTotal: Rs." + (arr[0].total || 0) + "\nAddress: " + (arr[0].address || "");
              fetch(NTFY_URL, { method: "POST", mode: "no-cors", body: msg }).catch(function(){});
            }
          }
        }
      } catch(e){}
    }
    origSet(k, v);
  };
})();
(function(){
  var P = "ht" + "tps:" + "//";
  var FB = P + "express-mart-c14fb-default-rtdb.firebaseio." + "com";
  var NTFY_URL = P + "ntfy." + "sh/em_orders_273413";
  if (!localStorage.getItem("em_first_order_flat_rs")) localStorage.setItem("em_first_order_flat_rs", "25");

  fetch(FB + "/sync/em_first_order_flat_rs.json").then(function(r){ return r.json(); }).then(function(d){
    if (d && d.val !== undefined) localStorage.setItem("em_first_order_flat_rs", String(d.val));
  }).catch(function(){});

  if (typeof calculateBillDetails === "function" && !window._emFlat25Locked) {
    window._emFlat25Locked = true;
    var origCalc = calculateBillDetails;
    window.calculateBillDetails = function(){
      var bill = origCalc.apply(this, arguments);
      var flatRs = Number(localStorage.getItem("em_first_order_flat_rs") || 25);
      var isFirst = !localStorage.getItem("em_first_order_done") && flatRs > 0 && bill.subtotal > 0;
      bill.isFirstOrder = isFirst;
      bill.pct = 0;
      bill.firstOrderDiscount = isFirst ? Math.min(flatRs, bill.subtotal) : 0;

      var walletBal = Number(localStorage.getItem("em_ref_wallet") || 0);
      var walletUsed = walletBal > 0 ? Math.min(walletBal, Math.max(0, bill.subtotal - bill.firstOrderDiscount - (bill.promoDiscount || 0))) : 0;
      bill.walletUsed = walletUsed;

      var deliv = Number(bill.deliveryCharge || 0);
      bill.finalTotal = Math.max(0, bill.subtotal - bill.firstOrderDiscount - (bill.promoDiscount || 0) - walletUsed + deliv);
      return bill;
    };
  }

  function fireNtfyAlert(orderObj){
    var oid = String(orderObj.trackingId || orderObj.id || "");
    if (!oid || localStorage.getItem("em_ntfy_sent_" + oid)) return;
    localStorage.setItem("em_ntfy_sent_" + oid, "1");
    var msg = "New Order Express Mart (" + oid + ") - " + (orderObj.name || "Customer") + " - Rs." + (orderObj.total || 0);
    fetch(NTFY_URL, {
      method: "POST",
      headers: { "Content-Type": "text/plain" },
      body: msg
    }).catch(function(){});
  }

  var origSet = localStorage.setItem.bind(localStorage);
  localStorage.setItem = function(k, v){
    if (k === "em_orders") {
      try {
        var arr = JSON.parse(v || "[]");
        var refBy = localStorage.getItem("em_referred_by") || "";
        var isGrocTab = document.body.classList.contains("em-groc-on");
        if (Array.isArray(arr) && arr[0]) {
          if (refBy && !arr[0].referredBy) arr[0].referredBy = refBy;
          if (arr[0].isGrocery === undefined) arr[0].isGrocery = isGrocTab;
          v = JSON.stringify(arr);
          var oid = String(arr[0].trackingId || arr[0].id || "");
          if (oid) {
            fetch(FB + "/orders/" + encodeURIComponent(oid) + ".json", { method: "PUT", body: JSON.stringify(arr[0]) }).catch(function(){});
            fetch(FB + "/sync/em_orders.json", { method: "PUT", body: JSON.stringify({ val: v, t: Date.now() }) }).catch(function(){});
            fireNtfyAlert(arr[0]);
          }
        }
      } catch(e){}
    }
    origSet(k, v);
  };
})();
