// Express Mart - Custom Admin Discount Manager + Smooth Print Label + 7-Day Return (invoice.js)

(function () {
  // 0. Default Discount Settings (Admin apne hisab se badal sakta hai)
  function getDiscSettings() {
    const def = {
      active: true,
      bannerTitle: "🎉 MEGA SALE: Heavy Discount!",
      offPercent: 40,
      couponCode: "EXPRESS50",
      couponAmount: 50
    };
    try {
      const saved = JSON.parse(localStorage.getItem("em_disc_cfg") || "null");
      return saved ? Object.assign({}, def, saved) : def;
    } catch (e) {
      return def;
    }
  }

  // 1. Offline SVG Barcode & QR Code Generator
  function makeBarcode(text) {
    let bars = "";
    let x = 4;
    for (let i = 0; i < text.length; i++) {
      const code = text.charCodeAt(i);
      const w = (code % 3) + 1;
      bars += '<rect x="' + x + '" y="2" width="' + w + '" height="140" fill="#000"/>';
      x += w + 3;
      bars += '<rect x="' + x + '" y="2" width="1" height="140" fill="#000"/>';
      x += 3;
    }
    const svg = '<svg xmlns="http://w3.org" width="55" height="150" viewBox="0 0 ' + (x + 4) + ' 150"><rect width="100%" height="100%" fill="#fff"/>' + bars + '</svg>';
    return "data:image/svg+xml;utf8," + encodeURIComponent(svg);
  }

  function makeQR(text) {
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
        if (fill) {
          cells += '<rect x="' + (c * 5 + 5) + '" y="' + (r * 5 + 5) + '" width="5" height="5" fill="#000"/>';
        }
      }
    }
    const svg = '<svg xmlns="http://w3.org" width="115" height="115" viewBox="0 0 115 115"><rect width="115" height="115" fill="#fff"/>' + cells + '</svg>';
    return "data:image/svg+xml;utf8," + encodeURIComponent(svg);
  }

  // 2. Get Orders from Storage
  function getOrdersList() {
    let list = [];
    ["orders", "em_orders", "allOrders", "expressOrders", "myOrders"].forEach(function (k) {
      try {
        const data = JSON.parse(localStorage.getItem(k) || "[]");
        if (Array.isArray(data)) list = list.concat(data);
      } catch (e) {}
    });
    const seen = {};
    return list.filter(function (o) {
      const id = o.trackingId || o.id || o.orderId;
      if (!id || seen[id]) return false;
      seen[id] = true;
      return true;
    });
  }

  // 3. SMOOTH "Print Label" TAB FUNCTION
  window.openScannerInvoice = function () {
    const main = document.getElementById("main");
    if (!main) return;

    const orders = getOrdersList();
    let returns = {};
    try { returns = JSON.parse(localStorage.getItem("em_returns") || "{}"); } catch (e) {}
    const retKeys = Object.keys(returns);

    let retAlertHtml = "";
    if (retKeys.length > 0) {
      retAlertHtml = '<div class="box" style="border:2px solid #ff9800; background:#fff8e1;">' +
        '<h3 style="color:#e65100; margin:0 0 6px;">⚠️ Return / Replace Requests (' + retKeys.length + ')</h3>' +
        retKeys.map(function (k) {
          return '<div style="font-size:13px; border-bottom:1px solid #ffe0b2; padding:5px 0;"><b>' + k + '</b>: ' + returns[k].type + ' (' + returns[k].reason + ')</div>';
        }).join("") + '</div>';
    }

    let listHtml = "";
    if (orders.length === 0) {
      listHtml = '<p style="color:#666; font-size:14px;">Abhi koi order nahi hai. Home Store se ek order karke dekhein.</p>';
    } else {
      listHtml = orders.map(function (o, idx) {
        const tid = o.trackingId || o.id || o.orderId || ("EM-" + (100000 + idx));
        const cname = o.customerName || o.name || "Customer";
        const price = o.total || o.price || o.amount || "299";
        const item = o.item || o.productName || o.items || "Express Mart Parcel";
        return '<div style="border:1px solid #ddd; border-radius:8px; padding:10px; margin-top:10px; display:flex; justify-content:space-between; align-items:center; background:#fafafa;">' +
          '<div><div style="font-weight:bold; color:#1565c0;">' + tid + '</div>' +
          '<div style="font-size:13px; color:#333;">' + cname + ' • <b>Rs.' + price + '</b></div>' +
          '<div style="font-size:12px; color:#666;">' + item + '</div></div>' +
          '<button onclick="renderEkartSticker(\'' + tid + '\')" style="background:#2874f0; color:#fff; border:none; padding:9px 12px; border-radius:6px; font-weight:bold; cursor:pointer;">Print Label</button>' +
          '</div>';
      }).join("");
    }

    main.innerHTML = retAlertHtml +
      '<div class="box">' +
      '<h3 style="margin:0 0 10px; color:#1565c0;">Shipping Label & Dispatch</h3>' +
      '<input id="manualTrackInp" placeholder="Enter Tracking ID (EM-XXXXXX)" style="width:100%; padding:11px; border:1px solid #ccc; border-radius:8px; margin-bottom:10px; box-sizing:border-box;" />' +
      '<button onclick="searchTrackAndPrint()" style="width:100%; background:#2874f0; color:#fff; border:none; padding:11px; border-radius:8px; font-weight:bold; font-size:14px; cursor:pointer;">Generate E-Kart Style Label</button>' +
      '</div>' +
      '<div class="box"><h3 style="margin:0 0 6px;">Ready to Ship (' + orders.length + ')</h3>' + listHtml + '</div>';
  };

  window.searchTrackAndPrint = function () {
    const inp = document.getElementById("manualTrackInp");
    const tid = (inp ? inp.value : "").trim().toUpperCase();
    if (!tid) return alert("Kripya Tracking ID (EM-XXXXXX) dalein!");
    window.renderEkartSticker(tid);
  };

  // 4. E-Kart Sticker + Tax Invoice View
  window.renderEkartSticker = function (tid) {
    const main = document.getElementById("main");
    if (!main) return;
    const orders = getOrdersList();
    const o = orders.find(function (x) { return (x.trackingId || x.id || x.orderId) === tid; }) || {
      trackingId: tid,
      customerName: "Taufique Customer",
      phone: "9876543210",
      address: "Express Mart Delivery Hub, India",
      item: "Express Mart Product",
      total: "299",
      paymentMode: "COD"
    };

    const cname = o.customerName || o.name || "Customer";
    const mob = o.phone || o.mobile || o.mob || "9876543210";
    const addr = o.address || o.addr || "India";
    const item = o.item || o.productName || o.items || "Product";
    const price = o.total || o.price || o.amount || "299";
    const payMode = o.paymentMode || "COD";
    const today = new Date().toLocaleDateString("en-IN");

    main.innerHTML =
      '<div id="seller-print-sheet" style="padding:10px;">' +
      '<div style="border:2px solid #000; background:#fff; padding:12px; font-family:Arial,sans-serif; color:#000;">' +
      '<div style="display:flex; justify-content:space-between; border-bottom:2px solid #000; padding-bottom:6px; font-weight:bold; font-size:15px;">' +
      '<span>STD | EXPRESS MART</span><span>' + payMode + ' | Rs.' + price + '</span></div>' +
      '<div style="display:flex; justify-content:space-around; align-items:center; padding:10px 0; border-bottom:2px solid #000;">' +
      '<img src="' + makeBarcode(tid) + '" style="height:110px;" />' +
      '<div style="text-align:center;"><img src="' + makeQR(tid) + '" style="width:105px; height:105px;" /><div style="font-weight:bold; font-size:13px;">' + tid + '</div></div>' +
      '</div>' +
      '<div style="padding:8px 0; border-bottom:1px solid #000; font-size:13px; line-height:1.4;">' +
      '<strong>DELIVER TO:</strong><br><b>' + cname + '</b><br>' + addr + '<br><b>Mob: ' + mob + '</b></div>' +
      '<div style="padding-top:6px; font-size:12px;"><b>' + tid + '</b> | ' + item + ' (Rs.' + price + ')</div></div>' +

      '<div style="border:2px solid #000; border-top:2px dashed #000; background:#fff; padding:12px; margin-top:8px; font-family:Arial,sans-serif; font-size:12px; color:#000;">' +
      '<div style="display:flex; justify-content:space-between; border-bottom:1px solid #000; padding-bottom:5px; margin-bottom:6px;">' +
      '<div><strong style="font-size:14px;">TAX INVOICE</strong><br>Seller: <b>Express Mart</b></div>' +
      '<div style="text-align:right;">Inv No: <b>INV-' + tid.replace("EM-", "") + '</b><br>Date: ' + today + '</div></div>' +
      '<div style="margin-bottom:6px;"><b>Bill To:</b> ' + cname + ' (' + mob + ')<br>' + addr + '</div>' +
      '<table style="width:100%; border-collapse:collapse; margin-bottom:6px;">' +
      '<tr style="background:#f0f0f0; border-top:1px solid #000; border-bottom:1px solid #000;"><th style="text-align:left; padding:4px;">Item</th><th style="text-align:right; padding:4px;">Amount</th></tr>' +
      '<tr><td style="padding:5px 4px;">' + item + ' (Qty: 1)</td><td style="text-align:right; padding:5px 4px;"><b>Rs.' + price + '</b></td></tr></table>' +
      '<div style="text-align:right; font-weight:bold; font-size:13px;">Grand Total: Rs.' + price + '.00</div></div>' +
      '</div>' +

      '<div style="padding:0 10px 15px;">' +
      '<button onclick="cleanPrintArea(\'seller-print-sheet\')" style="width:100%; background:#2874f0; color:#fff; border:none; padding:12px; border-radius:8px; font-weight:bold; font-size:15px; cursor:pointer;">🖨️ Print Sticker & Invoice</button>' +
      '<button onclick="openScannerInvoice()" style="width:100%; margin-top:8px; background:#ffe500; color:#111; border:none; padding:10px; border-radius:8px; font-weight:bold;">Back</button>' +
      '</div>';
  };

