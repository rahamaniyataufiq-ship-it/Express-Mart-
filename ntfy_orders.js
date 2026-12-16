(function() {
  var NTFY = "ht" + "tps:" + "//ntfy" + ".sh/em_orders_273413/json?poll=1&since=24h";

  document.addEventListener("click", function(e) {
    var btn = e.target && e.target.closest ? e.target.closest("button") : null;
    if (!btn) return;
    var txt = btn.innerText || "";
    if (/साफ़|clear/i.test(txt) && /ऑर्डर|order/i.test(txt)) {
      localStorage.setItem("em_ntfy_clear_time", String(Math.floor(Date.now() / 1000)));
    }
    if (/डिलीट|delete/i.test(txt)) {
      var m = txt.match(/EM-\d+/);
      if (m) {
        var del = [];
        try { del = JSON.parse(localStorage.getItem("em_deleted_ids") || "[]"); } catch(err) {}
        if (del.indexOf(m[0]) === -1) {
          del.push(m[0]);
          localStorage.setItem("em_deleted_ids", JSON.stringify(del));
        }
      }
    }
  }, true);

  function fetchNtfyOrders() {
    fetch(NTFY).then(function(r) { return r.text(); }).then(function(txt) {
      if (!txt) return;
      var clearTime = Number(localStorage.getItem("em_ntfy_clear_time") || 0);
      var delIds = [];
      try { delIds = JSON.parse(localStorage.getItem("em_deleted_ids") || "[]"); } catch(e) {}
      var list = [];
      try { list = JSON.parse(localStorage.getItem("em_orders") || "[]"); } catch(e) {}
      if (!Array.isArray(list)) list = [];
      var changed = false;

      txt.trim().split("\n").forEach(function(line) {
        try {
          var d = JSON.parse(line);
          if (clearTime && d.time && d.time <= clearTime) return;
          var msg = d.message || "";
          var mId = msg.match(/EM-\d+/);
          if (!mId || msg.indexOf("Name:") === -1) return;
          var rid = mId[0];
          if (delIds.indexOf(rid) !== -1) return;

          var mName = msg.match(/Name:\s*([^\n]+)/i);
          var mAddr = msg.match(/(?:Address|Addr|पता):\s*([^\n]+)/i);
          var mItem = msg.match(/(?:Items?|Product|सामान):\s*([^\n]+)/i);
          var mTot = msg.match(/Rs\.?\s*(\d+)/i);

          var addrVal = mAddr ? mAddr[1].trim() : "";
          var itemVal = mItem ? mItem[1].trim() : "";

          var existing = list.find(function(o) { return String(o.trackingId || o.id || "").trim() === rid; });
          if (!existing) {
            list.unshift({
              id: rid, trackingId: rid,
              customerName: mName ? mName[1].trim() : "Customer",
              customer: mName ? mName[1].trim() : "Customer",
              phone: "",
              address: addrVal,
              addr: addrVal,
              item: itemVal,
              items: itemVal,
              total: mTot ? Number(mTot[1]) : 0,
              amount: mTot ? Number(mTot[1]) : 0,
              status: "Packed", payMode: "COD",
              date: new Date((d.time || Date.now()/1000) * 1000).toLocaleString("hi-IN")
            });
            changed = true;
          } else if ((addrVal && !existing.address) || (itemVal && !existing.item)) {
            if (addrVal) { existing.address = addrVal; existing.addr = addrVal; }
            if (itemVal) { existing.item = itemVal; existing.items = itemVal; }
            changed = true;
          }
        } catch(e) {}
      });

      if (changed) {
        localStorage.setItem("em_orders", JSON.stringify(list));
        if (typeof renderOrders === "function") renderOrders();
      }
    }).catch(function(){});
  }

  fetchNtfyOrders();
  setInterval(fetchNtfyOrders, 5000);
})();
