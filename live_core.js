/* EXPRESS MART LIVE CORE (PART 1/2) */
(function () {
  var S = String.fromCharCode(47, 47);
  var P = "ht" + "tps:" + S;
  var FB = P + "express-mart-c14fb-default-rtdb.firebaseio." + "com/em_live";
  var NTFY = P + "ntfy." + "sh/em_orders_273413";

  function cid(id) {
    return String(id || "").trim().replace(/[^A-Za-z0-9_-]/g, "");
  }

  function ringBell(oid, text) {
    var k = "em_live_ring_" + oid;
    if (localStorage.getItem(k)) return;
    localStorage.setItem(k, "1");
    var url = NTFY + "?title=" + encodeURIComponent("Express Mart Order") + "&priority=5&tags=bell";
    try { fetch(url, { method: "POST", mode: "no-cors", keepalive: true, body: text }).catch(function () {}); } catch (e) {}
    if (navigator.sendBeacon) { try { navigator.sendBeacon(url, text); } catch (e) {} }
  }

  window.EMLIVE = {
    FB: FB,
    P: P,
    cid: cid,

    createOrder: function (o) {
      var oid = cid(o && (o.id || o.trackingId));
      if (!oid) return Promise.resolve(false);
      var rec = {
        id: oid,
        customer: String(o.customer || "Customer"),
        phone: String(o.phone || ""),
        address: String(o.address || "Kauriram (273413)"),
        item: String(o.item || "Express Mart Order"),
        total: Number(o.total || 0),
        payMode: String(o.payMode || "COD"),
        status: "Packed",
        agentName: "",
        agentPhone: "",
        returnReason: "",
        updatedAt: Date.now()
      };
      ringBell(oid, "New Order (" + oid + ") | Rs." + rec.total + " | " + rec.customer);
      return fetch(FB + "/orders/" + oid + ".json", {
        method: "PUT",
        keepalive: true,
        body: JSON.stringify(rec)
      }).then(function () { return true; }).catch(function () { return false; });
    },
    updateOrder: function (id, changes) {
      var oid = cid(id);
      if (!oid || !changes) return Promise.resolve(false);
      var payload = Object.assign({}, changes, { updatedAt: Date.now() });
      return fetch(FB + "/orders/" + oid + ".json", {
        method: "PATCH",
        keepalive: true,
        body: JSON.stringify(payload)
      }).then(function () { return true; }).catch(function () { return false; });
    },

    deleteOrder: function (id) {
      var oid = cid(id);
      if (!oid) return Promise.resolve(false);
      return fetch(FB + "/orders/" + oid + ".json", {
        method: "DELETE"
      }).then(function () { return true; }).catch(function () { return false; });
    },

    fetchOrders: function () {
      return fetch(FB + "/orders.json?t=" + Date.now())
        .then(function (r) { return r.json(); })
        .then(function (obj) {
          if (!obj || typeof obj !== "object") return [];
          return Object.keys(obj).map(function (k) { return obj[k]; }).filter(Boolean)
            .sort(function (a, b) { return (b.updatedAt || 0) - (a.updatedAt || 0); });
        }).catch(function () { return []; });
    },

    watchOrders: function (cb) {
      var self = this;
      function pull() { self.fetchOrders().then(function (list) { if (cb) cb(list); }); }
      pull();
      if (window.EventSource) {
        try {
          var es = new EventSource(FB + "/orders.json");
          es.addEventListener("put", pull);
          es.addEventListener("patch", pull);
          return es;
        } catch (e) {}
      }
      return null;
    },

    getNode: function (path) {
      return fetch(FB + "/" + path + ".json?t=" + Date.now())
        .then(function (r) { return r.json(); })
        .catch(function () { return null; });
    },

    setNode: function (path, data) {
      return fetch(FB + "/" + path + ".json", {
        method: "PUT",
        body: JSON.stringify(data)
      }).then(function () { return true; }).catch(function () { return false; });
    },

    print3x5: function (o) {
      var tid = cid(o && (o.id || o.trackingId));
      var qr = "data:image/svg+xml;utf8," + encodeURIComponent(
        '<svg xmlns="http://w3.org" width="120" height="120" viewBox="0 0 120 120">' +
        '<rect width="120" height="120" fill="#fff"/>' +
        '<rect x="10" y="10" width="30" height="30" fill="none" stroke="#000" stroke-width="6"/><rect x="19" y="19" width="12" height="12" fill="#000"/>' +
        '<rect x="80" y="10" width="30" height="30" fill="none" stroke="#000" stroke-width="6"/><rect x="89" y="19" width="12" height="12" fill="#000"/>' +
        '<rect x="10" y="80" width="30" height="30" fill="none" stroke="#000" stroke-width="6"/><rect x="19" y="89" width="12" height="12" fill="#000"/>' +
        '<rect x="52" y="15" width="16" height="16" fill="#000"/><rect x="48" y="48" width="24" height="24" fill="#000"/>' +
        '<rect x="82" y="52" width="18" height="18" fill="#000"/><rect x="52" y="84" width="20" height="20" fill="#000"/>' +
        '<text x="60" y="116" font-size="11" font-family="Arial" font-weight="bold" text-anchor="middle">' + tid + '</text></svg>'
      );
      var w = window.open("", "_blank");
      w.document.write(
        "<html><head><style>@page{size:3in 5in;margin:0}body{margin:0;padding:6px;width:2.85in;font-family:Arial,sans-serif;color:#000;font-weight:900}" +
        ".box{border:3px solid #000;padding:8px;box-sizing:border-box}.hd{text-align:center;font-size:20px;border-bottom:3px solid #000;padding-bottom:4px}" +
        ".sub{text-align:center;font-size:11px;margin:4px 0;border-bottom:2px solid #000;padding-bottom:4px}" +
        ".row{display:flex;justify-content:space-between;align-items:center;border-bottom:2px solid #000;padding:6px 0}" +
        ".cod{font-size:18px;border:2px solid #000;padding:4px 6px;display:inline-block;margin-top:4px}" +
        ".sec{border-bottom:2px solid #000;padding:6px 0;font-size:13px;line-height:1.35}.ft{text-align:center;font-size:11px;padding-top:5px}" +
        "</style></head><body><div class='box'><div class='hd'>EXPRESS MART</div>" +
        "<div class='sub'>⚡ 24 HOURS DELIVERY • 100% OPEN-BOX</div>" +
        "<div class='row'><div><div style='font-size:15px'>AWB: " + tid + "</div>" +
        "<div class='cod'>" + String(o.payMode || "COD").toUpperCase() + " ₹" + (o.total || 0) + "</div></div>" +
        "<img src='" + qr + "' style='width:86px;height:86px;border:2px solid #000'></div>" +
        "<div class='sec'>DELIVER TO:<br><span style='font-size:15px'>" + (o.customer || "Customer") + "</span><br>" + (o.address || "Kauriram (273413)") + "</div>" +
        "<div class='sec'>ITEM:<br>" + (o.item || "Express Mart Parcel") + "</div>" +
        "<div class='ft'>RETURN: EXPRESS MART, KAURIRAM (273413)</div></div></body></html>"
      );
      w.document.close();
      setTimeout(function () { w.print(); }, 250);
    }
  };
})();
