(function() {
  var NTFY = "ht" + "tps:" + "//ntfy" + ".sh/em_orders_273413/json?poll=1&since=24h";
  

  function fetchNtfyOrders() {
    fetch(NTFY).then(function(r) { return r.text(); }).then(function(txt) {
      if (!txt) return;
      var delIds = [];
      try { delIds = JSON.parse(localStorage.getItem("em_deleted_ids") || "[]"); } catch(e) {}
      var list = [];
      try { list = JSON.parse(localStorage.getItem("em_orders") || "[]"); } catch(e) {}
      if (!Array.isArray(list)) list = [];
      var changed = false;

      txt.trim().split("\n").forEach(function(line) {
        try {
          var d = JSON.parse(line);
          var msg = d.message || "";
          var mId = msg.match(/EM-\d+/);
          if (!mId || msg.indexOf("Name:") === -1) return;
          var rid = mId[0];
          if (delIds.indexOf(rid) !== -1) return;
          var exists = list.some(function(o) { return String(o.trackingId || o.id || "").trim() === rid; });
          if (!exists) {
            var mName = msg.match(/Name:\s*([^\n]+)/i);
            var mTot = msg.match(/Rs\.?\s*(\d+)/i);
            list.unshift({
              id: rid, trackingId: rid,
              customerName: mName ? mName[1].trim() : "Customer",
              customer: mName ? mName[1].trim() : "Customer",
              total: mTot ? Number(mTot[1]) : 0,
              amount: mTot ? Number(mTot[1]) : 0,
              status: "Packed", payMode: "COD",
              date: new Date((d.time || Date.now()/1000) * 1000).toLocaleString("hi-IN")
            });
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
