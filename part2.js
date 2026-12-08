// Express Mart - Kauriram (273413) | Master Plan Step 1: part2.js
let smartCart = JSON.parse(localStorage.getItem("em_smart_cart")) || [];
let appliedPromo = false;

// 1. Add Item to Smart Cart (with ₹9 Chini Rules)
function addProductToSmartCart(id, name, price, size = "", hasReplacement = false, isChiniOffer = false) {
  const isFirstOrder = !localStorage.getItem("em_first_order_done");
  const regularItemCount = smartCart.filter(i => !i.isChiniOffer).reduce((s, i) => s + i.qty, 0);

  if (isChiniOffer) {
    if (smartCart.some(i => i.isChiniOffer)) {
      return alert("₹9 चीनी ऑफर प्रति ऑर्डर केवल 1 पैक (1 Kg) के लिए है!");
    }
    if (!isFirstOrder && regularItemCount < 3) {
      return alert("अगले ऑर्डर पर ₹9 चीनी पाने के लिए पहले कार्ट में कम से कम 3 सामान जोड़ें!");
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
}

function saveAndRefreshCart() {
  localStorage.setItem("em_smart_cart", JSON.stringify(smartCart));
  const totalQty = smartCart.reduce((s, i) => s + i.qty, 0);
  const totalPrice = calculateFinalTotal();
  const barText = document.getElementById("cart-summary");
  if (barText) barText.innerText = `${totalQty} सामान | ₹${totalPrice}`;
}

function calculateFinalTotal() {
  const subtotal = smartCart.reduce((s, i) => s + (i.price * i.qty), 0);
  return appliedPromo ? Math.max(0, subtotal - 50) : subtotal;
}

// 2. Apply Redeem Code (EXPRESS50)
function applyExpressPromo() {
  const codeInput = document.getElementById("promo-input");
  const code = (codeInput ? codeInput.value : "").trim().toUpperCase();
  if (code === STORE_CONFIG.promoCode) {
    if (localStorage.getItem("em_first_order_done")) {
      return alert("EXPRESS50 कोड केवल First Order के लिए मान्य है!");
    }
    appliedPromo = true;
    alert("🎉 EXPRESS50 लागू हो गया! आपको ₹50 की छूट मिली।");
    renderSmartCartModal();
  } else {
    alert("अमान्य Redeem Code! First Order के लिए EXPRESS50 डालें।");
  }
}

// 3. Open Smart Cart & Checkout Drawer
function openSmartCartModal() {
  if (smartCart.length === 0) return alert("आपका कार्ट अभी खाली है!");
  let modal = document.getElementById("em-cart-drawer");
  if (!modal) {
    modal = document.createElement("div");
    modal.id = "em-cart-drawer";
    modal.style.cssText = "position:fixed;inset:0;background:rgba(0,0,0,0.6);z-index:9998;display:flex;align-items:flex-end;justify-content:center;";
    document.body.appendChild(modal);
  }
  modal.style.display = "flex";
  renderSmartCartModal();
}

function renderSmartCartModal() {
  const modal = document.getElementById("em-cart-drawer");
  if (!modal) return;
  const finalTotal = calculateFinalTotal();

  modal.innerHTML = `
    <div style="background:#fff;width:100%;max-width:480px;max-height:90vh;overflow-y:auto;border-radius:18px 18px 0 0;padding:18px;">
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
            <button onclick="updateCartItemQty('${item.key}', -1)" style="width:26px;height:26px;border:1px solid #004aad;background:#eef4ff;border-radius:6px;font-weight:bold;">-</button>
            <b>${item.qty}</b>
            <button onclick="updateCartItemQty('${item.key}', 1)" style="width:26px;height:26px;border:1px solid #004aad;background:#eef4ff;border-radius:6px;font-weight:bold;">+</button>
          </div>
        </div>
      `).join("")}

      <div style="display:flex;gap:6px;margin:12px 0;">
        <input type="text" id="promo-input" placeholder="Redeem Code (EXPRESS50)" style="flex:1;padding:9px;border:1px solid #ccc;border-radius:8px;" />
        <button onclick="applyExpressPromo()" style="background:#ffd400;color:#000;border:none;padding:0 14px;border-radius:8px;font-weight:bold;">Apply</button>
      </div>

      <h4 style="margin:10px 0 6px;color:#002b6b;">📍 डिलीवरी पता (कौड़ीराम - 273413)</h4>
      <input type="text" id="ord-name" placeholder="ग्राहक का पूरा नाम *" style="width:100%;padding:9px;margin:5px 0;border:1px solid #ccc;border-radius:8px;" />
      <input type="tel" id="ord-phone" placeholder="मोबाइल नंबर *" style="width:100%;padding:9px;margin:5px 0;border:1px solid #ccc;border-radius:8px;" />
      <input type="text" id="ord-addr" placeholder="गाँव / मोहल्ला / लैंडमार्क (273413) *" style="width:100%;padding:9px;margin:5px 0;border:1px solid #ccc;border-radius:8px;" />
      <select id="ord-pay" style="width:100%;padding:9px;margin:5px 0;border:1px solid #ccc;border-radius:8px;">
        <option value="COD">💵 Cash on Delivery (डिलीवरी पर नकद)</option>
        <option value="UPI">📱 UPI Pay (${STORE_CONFIG.upiId})</option>
      </select>

      <button onclick="confirmSmartOrder()" style="width:100%;margin-top:10px;padding:13px;background:#0c831f;color:#fff;border:none;border-radius:10px;font-weight:bold;font-size:15px;">
        ✅ ऑर्डर कन्फर्म करें — ₹${finalTotal}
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

// 4. Confirm Order + UPI Link + Downloadable Invoice (₹49 Claim Ready) + WhatsApp
function confirmSmartOrder() {
  const name = document.getElementById("ord-name").value.trim();
  const phone = document.getElementById("ord-phone").value.trim();
  const addr = document.getElementById("ord-addr").value.trim();
  const payMode = document.getElementById("ord-pay").value;

  if (!name || !phone || !addr) return alert("कृपया नाम, मोबाइल नंबर और कौड़ीराम (273413) का पता भरें!");

  const total = calculateFinalTotal();
  const invoiceId = "INV-" + Date.now().toString().slice(-6);
  const itemsText = smartCart.map(i => `${i.name}${i.size ? ' ['+i.size+']' : ''} x${i.qty} = ₹${i.price * i.qty}`).join("\n");

  const orderData = {
    invoiceId, name, phone, addr, payMode, total,
    items: smartCart,
    status: "Packed & Ready",
    date: new Date().toLocaleString("hi-IN")
  };

  const allOrders = JSON.parse(localStorage.getItem("em_master_orders")) || [];
  allOrders.unshift(orderData);
  localStorage.setItem("em_master_orders", JSON.stringify(allOrders));
  localStorage.setItem("em_first_order_done", "1");

  // Trigger UPI Intent if UPI selected
  if (payMode === "UPI") {
    const upiUrl = `upi://pay?pa=${STORE_CONFIG.upiId}&pn=Express%20Mart&mc=${STORE_CONFIG.mc}&am=${total}&cu=INR&tn=${invoiceId}`;
    window.location.href = upiUrl;
  }

  // Send Order to WhatsApp (919278189704)
  const waMsg = encodeURIComponent(
    `*Express Mart Order (${invoiceId})*\n` +
    `नाम: ${name}\nफोन: ${phone}\nपता: ${addr} (273413)\n` +
    `पेमेंट: ${payMode}\nकुल राशि: ₹${total}\n\n*सामान:*\n${itemsText}`
  );
  window.open(`https://wa.me{STORE_CONFIG.whatsapp}?text=${waMsg}`, "_blank");

  // Show Invoice Download Screen
  showInvoiceDownloadPopup(orderData);

  smartCart = [];
  appliedPromo = false;
  saveAndRefreshCart();
}

function showInvoiceDownloadPopup(order) {
  const modal = document.getElementById("em-cart-drawer");
  if (!modal) return;
  modal.innerHTML = `
    <div style="background:#fff;width:100%;max-width:460px;border-radius:16px;padding:20px;margin:auto;text-align:center;">
      <h3 style="color:#0c831f;">✅ ऑर्डर सफल! (${order.invoiceId})</h3>
      <p style="font-size:12.5px;color:#444;margin:8px 0;">
        6 महीने के अंदर ₹49 Replacement क्लेम के लिए अपनी <b>Invoice डाउनलोड</b> रखें।<br/>
        कस्टमर केयर जाने की ज़रूरत नहीं—सीधे <b>9278189704</b> पर कॉल करें।
      </p>
      <button onclick='downloadInvoiceReceipt(${JSON.stringify(order)})' style="width:100%;padding:12px;background:#004aad;color:#fff;border:none;border-radius:8px;font-weight:bold;margin:10px 0;">
        📥 Invoice डाउनलोड करें (${order.invoiceId})
      </button>
      <button onclick="document.getElementById('em-cart-drawer').style.display='none'" style="width:100%;padding:10px;background:#eee;border:none;border-radius:8px;font-weight:bold;">
        बंद करें
      </button>
    </div>
  `;
}

function downloadInvoiceReceipt(order) {
  const receiptText =
    `====================================\n` +
    `     EXPRESS MART - KAURIRAM (273413)\n` +
    `     Helpline / Claim: 9278189704\n` +
    `====================================\n` +
    `Invoice No: ${order.invoiceId}\n` +
    `Date: ${order.date}\n` +
    `Customer: ${order.name} (${order.phone})\n` +
    `Address: ${order.addr}, 273413\n` +
    `Payment Mode: ${order.payMode}\n` +
    `------------------------------------\n` +
    order.items.map(i => `${i.name} x${i.qty} : Rs.${i.price * i.qty}`).join("\n") + `\n` +
    `------------------------------------\n` +
    `TOTAL PAID/DUE: Rs.${order.total}\n` +
