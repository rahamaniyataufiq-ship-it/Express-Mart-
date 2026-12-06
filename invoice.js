// Express Mart - Seller Sticker + Customer Bill Download + 7-Day Return/Replacement (invoice.js)

(function () {
  // 1. Offline SVG Barcode & QR Generator
  function generateBarcodeSVG(text) {
    let bars = "";
    let x = 4;
    for (let i = 0; i < text.length; i++) {
      const code = text.charCodeAt(i);
      const w1 = (code % 3) + 1;
      const w2 = ((code >> 2) % 2) + 1;
      bars += `<rect x="${x}" y="2" width="${w1}" height="140" fill="#000"/>`;
      x += w1 + w2 + 1;
      bars += `<rect x="${x}" y="2" width="1" height="140" fill="#000"/>`;
      x += 3;
    }
    return `data:image/svg+xml;utf8,` + encodeURIComponent(
      `<svg xmlns="http://w3.org" width="55" height="150" viewBox="0 0 ${x + 4} 150"><rect width="100%" height="100%" fill="#fff"/>${bars}</svg>`
    );
  }

  function generateQRSVG(text) {
    let cells = "";
    const size = 21;
    let seed = 0;
    for (let i = 0; i < text.length; i++) seed += text.charCodeAt(i) * (i + 1);
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        const inTL = r < 7 && c < 7;
        const inTR = r < 7 && c >= size - 7;
        const inBL = r >= size - 7 && c < 7;
        let fill = false;
        if (inTL || inTR || inBL) {
          const lr = inBL ? r - (size - 7) : r;
          const lc = inTR ? c - (size - 7) : c;
          if (lr === 0 || lr === 6 || lc === 0 || lc === 6 || (lr >= 2 && lr <= 4 && lc >= 2 && lc <= 4)) fill = true;
        } else {
          fill = ((r * 17 + c * 31 + seed) % 3) === 0;
        }
        if (fill) cells += `<rect x="${c * 5 + 5}" y="${r * 5 + 5}" width="5" height="5" fill="#000"/>`;
      }
    }
    return `data:image/svg+xml;utf8,` + encodeURIComponent(
      `<svg xmlns="http://w3.org" width="115" height="115" viewBox="0 0 115 115"><rect width="115" height="115" fill="#fff"/>${cells}</svg>`
    );
  }

  // 2. Helper: Sabhi jagah se Orders nikalna (taaki purana aur naya dono data mile)
  function getAllOrders() {
    let all = [];
    ["orders", "em_orders", "allOrders", "expressOrders"].forEach(k => {
      try {
        const arr = JSON.parse(localStorage.getItem(k) || "[]");
        if (Array.isArray(arr)) all = all.concat(arr);
      } catch (e) {}
    });
    // Duplicate hatana
    const seen = new Set();
    return all.filter(o => {
      const id = o.trackingId || o.id || o.orderId;
      if (!id || seen.has(id)) return false;
      seen.add(id);
      return true;
    });
  }

  // 3. Header me Customer ke liye "My Orders" Button jodna
  function injectCustomerOrderBtn() {
    const topRow = document.querySelector(".top-row");
    if (!topRow || document.getElementById("custOrdersBtn")) return;

    const btn = document.createElement("button");
    btn.id = "custOrdersBtn";
    btn.innerHTML = "📦 My Orders";
    btn.style.cssText = "background:#ffe500; color:#111; border:none; padding:5px 10px; border-radius:5px; font-weight:bold; font-size:12px; cursor:pointer; margin-left:auto; margin-right:8px;";
    btn.onclick = openCustomerOrdersPage;

    const userArea = document.getElementById("userArea");
    if (userArea) {
      topRow.insertBefore(btn, userArea);
    } else {
      topRow.appendChild(btn);
    }
  }

  // 4. Customer "My Orders" + Download Bill + 7-Day Return/Replace Page
  window.openCustomerOrdersPage = function () {
    const main = document.getElementById("main");
    if (!main) return;

    const orders = getAllOrders();
    const returns = JSON.parse(localStorage.getItem("em_returns") || "{}");

    if (orders.length === 0) {
      main.innerHTML = `
        <div class="box" style="text-align:center;">
          <h3 style="color:#2874f0;">📦 My Orders</h3>
          <p style="color:#666; font-size:14px;">Aapka abhi koi order nahi mila. Home Store se shopping karein!</p>
          <button class="btn-blue" onclick="showHome()">Continue Shopping</button>
        </div>
      `;
      return;
    }

    const cardsHtml = orders.map(o => {
      const tid = o.trackingId || o.id || o.orderId || "EM-000000";
      const item = o.item || o.productName || o.items || "Express Mart Product";
      const price = o.total || o.price || o.amount || "299";
      const cname = o.customerName || o.name || "Customer";
      const mob = o.phone || o.mobile || o.mob || "";
      const addr = o.address || o.addr || "";
      const orderTs = o.timestamp || o.createdAt || Date.now();
      const daysPassed = Math.floor((Date.now() - Number(orderTs)) / (1000 * 60 * 60 * 24));
      const isEligible = daysPassed <= 7;
      const reqInfo = returns[tid];

      let actionArea = "";
      if (reqInfo) {
        actionArea = `
          <div style="background:#fff3e0; border:1px solid #ffb74d; color:#e65100; padding:8px; border-radius:6px; font-size:12px; margin-top:8px;">
            <b>✔ ${reqInfo.type} Requested</b> (${reqInfo.date})<br>
            Reason: ${reqInfo.reason} • Status: <b>Under Process</b>
          </div>
        `;
      } else if (isEligible) {
        actionArea = `
          <button onclick="openReturnForm('${tid}', '${item.replace(/'/g, "")}')" 
            style="flex:1; background:#fff; color:#d32f2f; border:1px solid #d32f2f; padding:8px; border-radius:6px; font-weight:bold; font-size:12px; cursor:pointer;">
            🔄 Return / Replace (${7 - daysPassed}d left)
          </button>
        `;
      } else {
        actionArea = `<span style="font-size:11px; color:#888;">7-Day Return window closed</span>`;
      }

      return `
        <div class="box" style="border-left:4px solid #2874f0;">
          <div style="display:flex; justify-content:space-between; align-items:center;">
            <strong style="color:#2874f0; font-size:14px;">Order ID: ${tid}</strong>
            <span style="font-size:11px; background:#e8f5e9; color:#2e7d32; padding:3px 7px; border-radius:4px; font-weight:bold;">7-Day Policy Active</span>
          </div>
          <div style="margin:8px 0; font-size:14px; color:#222;">
            <b>${item}</b><br>
            <span style="font-size:13px; color:#555;">Amount: <b>₹${price}</b> • ${cname}</span>
          </div>
          <div style="display:flex; gap:8px; margin-top:10px; flex-wrap:wrap;">
            <button onclick="downloadCustomerBill('${tid}', '${encodeURIComponent(cname)}', '${encodeURIComponent(mob)}', '${encodeURIComponent(addr)}', '${encodeURIComponent(item)}', '${price}')" 
              style="flex:1; background:#2874f0; color:#fff; border:none; padding:9px; border-radius:6px; font-weight:bold; font-size:12px; cursor:pointer;">
              📄 Download Bill (PDF)
            </button>
            ${!reqInfo && isEligible ? actionArea : ""}
          </div>
          ${reqInfo ? actionArea : ""}
        </div>
      `;
    }).join("");

    main.innerHTML = `
      <div style="padding:10px 12px 0; display:flex; justify-content:space-between; align-items:center;">
        <h3 style="margin:0; font-size:17px;">📦 My Orders & Returns</h3>
        <button onclick="showHome()" style="background:#eee; border:none; padding:6px 12px; border-radius:6px; font-weight:bold; font-size:12px;">← Back</button>
      </div>
      ${cardsHtml}
    `;
  };

  // 5. Customer Only Clean Bill Download (Bina Seller Sticker ke)
  window.downloadCustomerBill = function (tid, cname, mob, addr, item, price) {
    const main = document.getElementById("main");
    if (!main) return;
    const today = new Date().toLocaleDateString("en-IN");

    main.innerHTML = `
      <div id="cust-bill-only" style="background:#fff; border:2px solid #000; margin:12px; padding:15px; font-family:Arial,sans-serif; color:#000;">
        <div style="display:flex; justify-content:space-between; border-bottom:2px solid #000; padding-bottom:8px; margin-bottom:10px;">
          <div>
            <strong style="font-size:18px; color:#2874f0;">EXPRESS MART</strong><br>
            <span style="font-size:11px;">Customer Tax Invoice / Receipt</span>
          </div>
          <div style="text-align:right; font-size:12px;">
            <b>Invoice:</b> INV-${tid.replace("EM-", "")}<br>
            <b>Order ID:</b> ${tid}<br>
            <b>Date:</b> ${today}
          </div>
        </div>
        <div style="font-size:13px; margin-bottom:10px; line-height:1.4;">
          <strong>Customer Details:</strong><br>
          <b>${decodeURIComponent(cname)}</b><br>
          ${mob ? "Mobile: " + decodeURIComponent(mob) + "<br>" : ""}
          ${decodeURIComponent(addr)}
        </div>
        <table style="width:100%; border-collapse:collapse; font-size:13px; margin-bottom:10px;">
          <thead>
            <tr style="background:#f2f2f2; border-top:1px solid #000; border-bottom:1px solid #000;">
              <th style="text-align:left; padding:6px;">Product</th>
              <th style="text-align:center; padding:6px;">Qty</th>
              <th style="text-align:right; padding:6px;">Amount</th>
            </tr>
          </thead>
          <tbody>
            <tr style="border-bottom:1px solid #ccc;">
              <td style="padding:8px 6px;">${decodeURIComponent(item)}</td>
              <td style="text-align:center; padding:8px 6px;">1</td>
              <td style="text-align:right; padding:8px 6px;">₹${price}</td>
            </tr>
          </tbody>
        </table>
        <div style="text-align:right; font-size:15px; font-weight:bold; margin-bottom:10px;">
          Total Paid / Payable: ₹${price}.00
        </div>
        <div style="background:#f9f9f9; border:1px dashed #666; padding:8px; font-size:11px; line-height:1.4;">
          <strong>7-Day Easy Return & Replacement Policy:</strong><br>
          Agar product damaged, galat ya size me fit nahi hai, to delivery ke 7 din ke andar "My Orders" me jakar Return ya Replacement apply karein.
        </div>
      </div>
      <div style="padding:0 12px;">
