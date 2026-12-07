// Express Mart - Manage Panel Integrated Live Stock Control (100% Safe)
(function(){
  var DB = "https://firebaseio.com";
  var stockState = JSON.parse(localStorage.getItem("em_stock_state") || "{}");

  // 1. Firebase se live stock status lana
  function syncStock() {
    fetch(DB + "/stock_status.json")
      .then(function(r){ return r.json(); })
      .then(function(d){
        if(d) {
          stockState = d;
          localStorage.setItem("em_stock_state", JSON.stringify(stockState));
        }
        injectManageButtons();
        updateStoreCards();
      }).catch(function(){
        injectManageButtons();
        updateStoreCards();
      });
  }

  // 2. Manage Panel ke 'Products (4)' box me 'Del' button ke bagal me Stock button lagana
  function injectManageButtons() {
    var delBtns = document.querySelectorAll("button");
    delBtns.forEach(function(btn){
      if(btn.innerText.trim() !== "Del") return;
      var row = btn.parentElement;
      if(!row || row.querySelector(".em-stk-btn")) return;

      // Product ka naam nikalna
      var prodName = row.innerText.replace("Del", "").trim();
      if(!prodName) return;
      var safeKey = prodName.replace(/[^a-zA-Z0-9]/g, "_");
      var isLive = (stockState[safeKey] !== false);

      var sBtn = document.createElement("button");
      sBtn.type = "button";
      sBtn.className = "em-stk-btn";
      sBtn.innerText = isLive ? "🟢 Live" : "🔴 Out";
      sBtn.style.cssText = "border:none;padding:5px 9px;border-radius:6px;font-weight:700;font-size:12px;margin-right:6px;cursor:pointer;" +
        (isLive ? "background:#dcfce7;color:#166534;border:1px solid #86efac" : "background:#fee2e2;color:#991b1b;border:1px solid #fca5a5");

      sBtn.onclick = function(e) {
        e.preventDefault();
        e.stopPropagation();
        var nextState = !(stockState[safeKey] !== false);
        stockState[safeKey] = nextState;
        localStorage.setItem("em_stock_state", JSON.stringify(stockState));
        
        sBtn.innerText = nextState ? "🟢 Live" : "🔴 Out";
        sBtn.style.background = nextState ? "#dcfce7" : "#fee2e2";
        sBtn.style.color = nextState ? "#166534" : "#991b1b";

        fetch(DB + "/stock_status/" + safeKey + ".json", {
          method: "PUT",
          body: JSON.stringify(nextState)
        });
        updateStoreCards();
      };

      row.insertBefore(sBtn, btn);
    });
  }

  // 3. Home Store par 'OUT OF STOCK' badge lagana aur 'Order Now (COD)' lock karna
  function updateStoreCards() {
    var orderBtns = document.querySelectorAll("button");
    orderBtns.forEach(function(btn){
      var bTxt = btn.innerText.trim();
      if(bTxt !== "Order Now (COD)" && bTxt !== "🔴 Out of Stock") return;
      var card = btn.parentElement;
      if(!card) return;

      var cardText = card.innerText || "";
      var matchedKey = null;
      Object.keys(stockState).forEach(function(k){
        var readable = k.replace(/_/g, " ");
        if(cardText.indexOf(readable) !== -1) matchedKey = k;
      });

      var isOut = matchedKey && (stockState[matchedKey] === false);
      var badge = card.querySelector(".em-oos-tag");

      if(isOut) {
        card.style.position = "relative";
        card.style.opacity = "0.75";
        if(!badge) {
          badge = document.createElement("div");
          badge.className = "em-oos-tag";
          badge.innerText = "OUT OF STOCK";
          badge.style.cssText = "position:absolute;top:10px;left:10px;background:#dc2626;color:#fff;font-size:11px;font-weight:800;padding:4px 8px;border-radius:6px;z-index:10";
          card.appendChild(badge);
        }
        btn.disabled = true;
        btn.style.background = "#cbd5e1";
        btn.style.color = "#475569";
        btn.innerText = "🔴 Out of Stock";
      } else {
        card.style.opacity = "1";
        if(badge) badge.remove();
        if(bTxt === "🔴 Out of Stock") {
          btn.disabled = false;
          btn.style.background = "";
          btn.style.color = "";
          btn.innerText = "Order Now (COD)";
        }
      }
    });
  }

  // Har 1 second me screen check karna taaki tab badalne par bhi button turant dikhe
  setInterval(function(){
    injectManageButtons();
    updateStoreCards();
  }, 1000);

  window.addEventListener("load", syncStock);
})();
