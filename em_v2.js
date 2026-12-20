/* EXPRESS MART V2 SHARED ENGINE (PART 1/2) - ZERO LOOP, PER-ORDER PATCH */
(function () {
  var S = String.fromCharCode(47, 47);
  var P = "ht" + "tps:" + S;
  var FB = P + "express-mart-c14fb-default-rtdb.firebaseio." + "com";
  var NTFY = P + "ntfy." + "sh/em_orders_273413";

  function cleanId(id) {
    return String(id || "").trim().replace(/[^A-Za-z0-9_-]/g, "");
  }

  function ringOnce(oid, title, msg) {
    var k = "em_v2_bell_" + oid;
    if (localStorage.getItem(k)) return;
    localStorage.setItem(k, "1");
    var url = NTFY + "?title=" + encodeURIComponent(title) + "&priority=5&tags=bell";
    try {
      fetch(url, { method: "POST", mode: "no-cors", keepalive: true, body: msg }).catch(function () {});
    } catch (e) {}
    if (navigator.sendBeacon) {
      try { navigator.sendBeacon(url, msg); } catch (e) {}
    }
  }

  window.EMV2 = {
    FB: FB,
    P: P,
    cleanId: cleanId,
    ringOnce: ringOnce,

    saveOrder: function (order) {
      var oid = cleanId(order && (order.trackingId || order.id));
      if (!oid) return Promise.resolve(false);
      var rec = {
        id: oid,
        trackingId: oid,
        customer: String(order.customer || order.customerName || "Customer"),
        phone: String(order.phone || ""),
        address: String(order.address || "Kauriram (273413)"),
        item: String(order.item || "Express Mart Order"),
        total: Number(order.total || order.amount || 0),
        payMode: String(order.payMode || order.paymentMode || "COD"),
        status: String(order.status || "Packed"),
        agentName: String(order.agentName || ""),
        agentPhone: String(order.agentPhone || ""),
        returnReason: String(order.returnReason || ""),
        createdAt: Number(order.createdAt || Date.now()),
        updatedAt: Date.now()
      };
      ringOnce(oid, "Express Mart Order", "New Order (" + oid + ") | Rs." + rec.total + " | " + rec.customer);
      return fetch(FB + "/v2_orders/" + oid + ".json", {
        method: "PUT",
        keepalive: true,
        body: JSON.stringify(rec)
      }).then(function () { return true; }).catch(function () { return false; });
    },
    patchOrder: function (id, changes) {
      var oid = cleanId(id);
      if (!oid || !changes) return Promise.resolve(false);
      var payload = Object.assign({}, changes, { updatedAt: Date.now() });
      return fetch(FB + "/v2_orders/" + oid + ".json", {
        method: "PATCH",
        keepalive: true,
        body: JSON.stringify(payload)
      }).then(function () { return true; }).catch(function () { return false; });
    },

    deleteOrder: function (id) {
      var oid = cleanId(id);
      if (!oid) return Promise.resolve(false);
      return fetch(FB + "/v2_orders/" + oid + ".json", {
        method: "DELETE"
      }).then(function () { return true; }).catch(function () { return false; });
    },

    listOrders: function () {
      return fetch(FB + "/v2_orders.json?t=" + Date.now())
        .then(function (r) { return r.json(); })
        .then(function (obj) {
          if (!obj || typeof obj !== "object") return [];
          return Object.keys(obj)
            .map(function (k) { return obj[k]; })
            .filter(Boolean)
            .sort(function (a, b) { return (b.updatedAt || 0) - (a.updatedAt || 0); });
        })
        .catch(function () { return []; });
    },

    getConfig: function (key) {
      return fetch(FB + "/sync/" + key + ".json?t=" + Date.now())
        .then(function (r) { return r.json(); })
        .then(function (d) { return (d && d.val) ? JSON.parse(d.val) : null; })
        .catch(function () { return null; });
    },

    print3x5Label: function (o) {
      var tid = cleanId(o && (o.trackingId || o.id));
      var qr = P + "api.qrserver." + "com/v1/create-qr-code/?size=160x160&data=" + encodeURIComponent(tid);
      var w = window.open("", "_blank");
      w.document.write(
        "<html><head><style>" +
        "@page{size:3in 5in;margin:0}" +
        "body{margin:0;padding:6px;width:2.85in;font-family:Arial,sans-serif;color:#000;font-weight:900}" +
        ".box{border:3px solid #000;padding:8px;box-sizing:border-box;page-break-inside:avoid}" +
        ".hd{text-align:center;font-size:20px;border-bottom:3px solid #000;padding-bottom:4px;letter-spacing:1px}" +
        ".sub{text-align:center;font-size:11px;margin:4px 0;border-bottom:2px solid #000;padding-bottom:4px}" +
        ".row{display:flex;justify-content:space-between;align-items:center;border-bottom:2px solid #000;padding:6px 0}" +
        ".cod{font-size:18px;border:2px solid #000;padding:4px 6px;display:inline-block;margin-top:4px}" +
        ".sec{border-bottom:2px solid #000;padding:6px 0;font-size:13px;line-height:1.35}" +
        ".ft{text-align:center;font-size:11px;padding-top:5px}" +
        "</style></head><body><div class='box'>" +
        "<div class='hd'>EXPRESS MART</div>" +
        "<div class='sub'>⚡ 24 HOURS DELIVERY • 100% OPEN-BOX</div>" +
        "<div class='row'><div><div style='font-size:15px'>AWB: " + tid + "</div>" +
        "<div class='cod'>" + String(o.payMode || "COD").toUpperCase() + " ₹" + (o.total || 0) + "</div></div>" +
        "<img src='" + qr + "' style='width:86px;height:86px;border:2px solid #000'></div>" +
        "<div class='sec'>DELIVER TO:<br><span style='font-size:15px'>" + (o.customer || "Customer") + "</span><br>" +
        (o.address || "Kauriram, Gorakhpur (273413)") + "</div>" +
        "<div class='sec'>ITEM:<br>" + (o.item || "Express Mart Parcel") + "</div>" +
        "<div class='ft'>RETURN: EXPRESS MART, KAURIRAM (273413)</div>" +
        "</div></body></html>"
      );
      w.document.close();
      var done = false;
      function goPrint() { if (!done) { done = true; w.print(); } }
      var qImg = w.document.querySelector("img");
      if (qImg) qImg.onload = goPrint;
      setTimeout(goPrint, 1800);
    }
  };
})();
