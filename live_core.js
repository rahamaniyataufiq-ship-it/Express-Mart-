/* EXPRESS MART LIVE CORE - LOUD SIREN + GUARANTEED NTFY + REALTIME SYNC */
(function () {
  var S = String.fromCharCode(47, 47);
  var P = "ht" + "tps:" + S;
  var FB = P + "express-mart-c14fb-default-rtdb.firebaseio." + "com/em_live";
    var NTFY = P + "ntfy." + "sh/expressmart_taufiq_927818";

  function cid(id) {
    return String(id || "").trim().replace(/[^A-Za-z0-9_-]/g, "");
  }

  function qrUrl(txt) {
    return P + "api.qrserver." + "com/v1/create-qr-code/?size=180x180&margin=4&data=" + encodeURIComponent(String(txt || "EM"));
  }

  function playSiren() {
    try {
      var Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      var ctx = new Ctx();
      if (ctx.state === "suspended") ctx.resume();
      [0, 0.28, 0.56, 0.84, 1.12].forEach(function (t, idx) {
        var o = ctx.createOscillator();
        var g = ctx.createGain();
        o.type = "triangle";
        o.frequency.value = idx % 2 === 0 ? 1050 : 880;
        g.gain.value = 1.0;
        o.connect(g);
        g.connect(ctx.destination);
        o.start(ctx.currentTime + t);
        o.stop(ctx.currentTime + t + 0.22);
      });
    } catch (e) {}
  }

    function ringBell(oid, text) {
    try {
      var Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) {
        var ctx = new Ctx(), o = ctx.createOscillator(), g = ctx.createGain();
        o.type = "sine"; o.frequency.value = 600; g.gain.value = 0.05;
        o.connect(g); g.connect(ctx.destination);
        o.start(); o.stop(ctx.currentTime + 0.12);
      }
    } catch (e) {}
    try {
      fetch(NTFY, {
        method: "POST",
        keepalive: true,
        body: "Express Mart Order (" + oid + ") - " + text
      }).catch(function () {});
    } catch (e) {}
  }

  window.EMLIVE = {
    FB: FB,
    P: P,
    cid: cid,
    qrUrl: qrUrl,
    ringBell: ringBell,
    playSiren: playSiren,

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
        proofNote: "",
        updatedAt: Date.now()
      };
      ringBell(oid, "Rs." + rec.total + " | " + rec.customer + " (" + rec.phone + ")");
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
      return fetch(FB + "/orders/" + oid + ".json", { method: "DELETE" })
        .then(function () { return true; }).catch(function () { return false; });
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
        .then(function (r) { return r.json(); }).catch(function () { return null; });
    },

    setNode: function (path, data) {
      return fetch(FB + "/" + path + ".json", { method: "PUT", body: JSON.stringify(data) })
        .then(function () { return true; }).catch(function () { return false; });
    },

        print3x5: function (o) {
      var tid = cid(o && (o.id || o.trackingId));
      var w = window.open("", "_blank");
      w.document.write(
        "<html><head><style>@page{size:3in 5in;margin:0}body{margin:0;padding:8px;width:2.85in;font-family:Arial,sans-serif;color:#000;font-weight:900}" +
        ".box{border:3px solid #000;padding:10px;box-sizing:border-box;height:4.7in;display:flex;flex-direction:column;justify-content:space-between}" +
        ".hd{display:flex;justify-content:space-between;align-items:center;border-bottom:3px solid #000;padding-bottom:6px;font-size:14px}" +
        ".mid{display:flex;justify-content:space-between;align-items:center;border-bottom:3px solid #000;padding:10px 0}" +
        ".cod{font-size:18px;border:2.5px solid #000;padding:5px 8px;display:inline-block;margin-top:6px}" +
        ".addr{font-size:14px;line-height:1.45;padding:8px 0;border-bottom:2px solid #000}" +
        ".ft{display:flex;justify-content:space-between;align-items:flex-end;font-size:11px;padding-top:6px}" +
        "</style></head><body><div class='box'>" +
        "<div class='hd'><span>EXPRESS MART</span><span>" + String(o.payMode || "COD").toUpperCase() + "</span></div>" +
        "<div class='mid'><div><div style='font-size:12px'>KAU / 273413</div><div style='font-size:16px;margin-top:4px'>AWB: " + tid + "</div>" +
        "<div class='cod'>Rs." + (o.total || 0) + "</div></div>" +
        "<img src='" + qrUrl(tid) + "' style='width:118px;height:118px;border:2px solid #000'></div>" +
        "<div class='addr'><div style='font-size:11px;color:#333'>DELIVER TO:</div><div style='font-size:17px;margin:2px 0'>" + (o.customer || "Customer") + "</div>" + (o.address || "Kauriram (273413)") + "</div>" +
        "<div class='ft'><div>100% OPEN-BOX<br>24 HR DELIVERY</div><div style='text-align:right'>Ordered Through Express Mart<br><b>" + tid + "</b></div></div>" +
        "</div></body></html>"
      );
      w.document.close();
      var done = false;
      function gp() { if (!done) { done = true; w.print(); } }
      var im = w.document.querySelector("img");
      if (im) im.onload = gp;
      setTimeout(gp, 1600);
    }
  };

  if ("serviceWorker" in navigator) { navigator.serviceWorker.register("sw.js").catch(function () {}); }
  var defPrompt = null;
  window.addEventListener("beforeinstallprompt", function (e) { e.preventDefault(); defPrompt = e; });
  window.emToast = function (msg) {
    var d = document.createElement("div");
    d.style.cssText = "position:fixed;bottom:76px;left:12px;right:12px;background:#0f172a;color:#fff;padding:12px 14px;border-radius:10px;font-size:13px;font-weight:800;z-index:9999;box-shadow:0 4px 14px rgba(0,0,0,.35);border-left:5px solid #ffe500;text-align:center";
    d.innerText = msg;
    document.body.appendChild(d);
    setTimeout(function () { if (d.parentNode) d.parentNode.removeChild(d); }, 3500);
  };
  window.installEMApp = function () {
    if (defPrompt) { defPrompt.prompt(); defPrompt = null; }
    else { window.emToast("Chrome me upar 3 dots (⋮) dabakar 'Add to Home screen' > 'Create shortcut' par click karein!"); }
  };
      window.EMLIVE.ringBell = function (oid, text) {
    playSiren();
    try {
      fetch(NTFY, {
        method: "POST",
        mode: "no-cors",
        keepalive: true,
        body: "🔔 Express Mart Order (" + oid + ") - " + text
      }).catch(function () {});
    } catch (e) {}
  };
  var _origFetch = window.fetch;
  window.fetch = function (url, opts) {
    var u = String(url || "");
    var m = opts && opts.method ? String(opts.method).toUpperCase() : "GET";
    if ((m === "POST" || m === "PUT") && u.indexOf("firebaseio.") !== -1 && u.indexOf("orders") !== -1) {
      try {
        var b = opts && opts.body ? JSON.parse(opts.body) : {};
        var oid = b.id || b.trackingId || "NEW";
        var info = "Rs." + (b.total || 0) + " | " + (b.customer || "Customer");
        window.EMLIVE.ringBell(oid, info);
      } catch (e) {
        window.EMLIVE.ringBell("NEW", "Naya Order Aaya Hai!");
      }
    }
    return _origFetch.apply(this, arguments);
  };
})();
