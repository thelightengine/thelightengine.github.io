// Tier page: opens Paddle checkout for the signed-in account (?account=<id> from the plugin's upgrade link).
// Sandbox until launch: switch CONFIG to the live token and live price ids, and Environment to production.
(function () {
  "use strict";

  var CONFIG = {
    environment: "sandbox",
    token: "test_b8c81aa61ae8dae65838494db30",      // client-side token: public by design, can only open checkouts
    prices: {
      monthly: "pri_01m8wxqky150axggadk9x1v1ar",
      yearly: "pri_01m8wxqm5pxmqzk1hdmkhwpffc"
    },
    labels: {
      monthly: { price: "₩4,900", per: "/ 월", alt: "연간으로 결제하면 ₩39,000 (약 34% 적게)" },
      yearly: { price: "₩39,000", per: "/ 년", alt: "월 ₩3,250꼴" }
    }
  };

  var params = new URLSearchParams(location.search);
  var account = params.get("account") || "";
  var validAccount = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(account);
  var cycle = "monthly";

  var $ = function (id) { return document.getElementById(id); };
  var buy = $("buy");
  var note = $("account-note");

  if (CONFIG.environment === "sandbox") $("test-banner").hidden = false;

  if (validAccount) {
    note.hidden = false;
    note.textContent = "로그인한 계정으로 결제합니다. 결제가 끝나면 플러그인에서 바로 Pro가 적용됩니다.";
    buy.disabled = false;
    buy.textContent = "Pro 시작하기";
  } else if (account) {
    note.hidden = false;
    note.textContent = "링크의 계정 정보가 올바르지 않습니다. 플러그인에서 업그레이드 링크를 다시 열어 주세요.";
  }

  function setCycle(c) {
    cycle = c;
    var L = CONFIG.labels[c];
    $("price").textContent = L.price;
    $("per").textContent = L.per;
    $("alt").textContent = L.alt;
    document.querySelectorAll(".toggle button").forEach(function (b) {
      b.setAttribute("aria-pressed", String(b.dataset.cycle === c));
    });
  }
  document.querySelectorAll(".toggle button").forEach(function (b) {
    b.addEventListener("click", function () { setCycle(b.dataset.cycle); });
  });

  if (!window.Paddle) return;                         // script blocked: the page still explains everything
  if (CONFIG.environment === "sandbox") Paddle.Environment.set("sandbox");
  Paddle.Initialize({
    token: CONFIG.token,
    checkout: { settings: { displayMode: "overlay", theme: "dark", locale: "ko" } },
    eventCallback: function (e) {
      if (e && e.name === "checkout.completed") {
        location.href = "success.html";
      }
    }
  });

  buy.addEventListener("click", function () {
    if (!validAccount) return;
    Paddle.Checkout.open({
      items: [{ priceId: CONFIG.prices[cycle], quantity: 1 }],
      customData: { account_id: account },
      settings: { displayMode: "overlay", theme: "dark", locale: "ko", allowLogout: false }
    });
  });
})();
