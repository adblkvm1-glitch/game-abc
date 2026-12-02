// Module PWA: Đăng ký Service Worker, hỗ trợ cài App lên màn hình chính iPad / iPhone / Android & cập nhật mượt mà
window.GAME_PWA = (function () {
  let deferredPrompt = null;
  let swRegistration = null;

  function isStandalone() {
    return (
      (window.matchMedia && window.matchMedia("(display-mode: standalone)").matches) ||
      window.navigator.standalone === true
    );
  }

  function isIOS() {
    return (
      /iPad|iPhone|iPod/.test(navigator.userAgent) ||
      (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1)
    );
  }

  function isInAppBrowser() {
    return /Zalo|FBAN|FBAV|Messenger|Instagram|Line/i.test(navigator.userAgent);
  }

  function isIOSSafari() {
    if (!isIOS() || isInAppBrowser()) return false;
    return !/CriOS|FxiOS|EdgiOS|OPiOS/i.test(navigator.userAgent);
  }

  function isAndroid() {
    return /Android/i.test(navigator.userAgent);
  }

  function showToast(msg) {
    const toast = document.createElement("div");
    toast.className = "pwa-toast";
    toast.textContent = msg;
    document.body.appendChild(toast);
    setTimeout(() => {
      toast.remove();
    }, 3200);
  }

  function updateStatusUI() {
    const topBtn = document.getElementById("btn-install-app");
    const parentBtn = document.getElementById("btn-parent-install-app");
    const statusText = document.getElementById("pwa-status-text");
    const standalone = isStandalone();

    if (topBtn) {
      topBtn.classList.toggle("hidden", standalone);
    }
    if (parentBtn) {
      parentBtn.textContent = standalone
        ? "✅ Đã cài dưới dạng App"
        : deferredPrompt
        ? "📲 Cài thành App ngay"
        : "📲 Hướng dẫn cài thành App";
      parentBtn.disabled = standalone;
    }
    if (statusText) {
      const netLabel = navigator.onLine ? "Đang trực tuyến" : "Đang chơi Offline";
      statusText.textContent = standalone
        ? `✅ Đang chạy ở chế độ Ứng dụng (App) · ${netLabel}`
        : `🌐 Đang mở trên trình duyệt · ${netLabel} · Có thể cài thành App miễn phí cho iPad/iPhone/Android.`;
    }
  }

  function renderInstallSteps() {
    const container = document.getElementById("pwa-install-steps");
    const copyBtn = document.getElementById("btn-pwa-copy-link");
    const titleEl = document.getElementById("pwa-install-title");
    if (!container) return;

    container.textContent = "";
    const addStep = (badge, text) => {
      const row = document.createElement("div");
      row.className = "pwa-step-item";
      const num = document.createElement("span");
      num.className = "pwa-step-badge";
      num.textContent = badge;
      const desc = document.createElement("span");
      desc.className = "pwa-step-desc";
      desc.textContent = text;
      row.appendChild(num);
      row.appendChild(desc);
      container.appendChild(row);
    };

    if (isStandalone()) {
      if (titleEl) titleEl.textContent = "✅ Đã cài đặt thành App";
      addStep("🎉", "Trò chơi đã được cài trên màn hình chính và đang chạy ở chế độ ứng dụng toàn màn hình!");
      if (copyBtn) copyBtn.classList.add("hidden");
      return;
    }

    if (isIOS() && !isIOSSafari()) {
      if (titleEl) titleEl.textContent = "📲 Cài App trên iPad / iPhone";
      addStep("⚠️", "Bạn đang mở link trong Zalo/Facebook hoặc trình duyệt khác. Trên iPad/iPhone cần mở bằng Safari mới cài được thành App.");
      addStep("1", "Bấm nút \"Sao chép link game\" bên dưới.");
      addStep("2", "Mở trình duyệt Safari (biểu tượng la bàn xanh) và dán link vào.");
      addStep("3", "Trong Safari, bấm Chia sẻ (⬆️) → \"Thêm vào Màn hình chính\".");
      if (copyBtn) copyBtn.classList.remove("hidden");
      return;
    }

    if (isIOSSafari()) {
      if (titleEl) titleEl.textContent = "📲 Cài App trên iPad / iPhone (Safari)";
      addStep("1", "Bấm nút Chia sẻ (biểu tượng hình vuông có mũi tên hướng lên ⬆️) trên thanh Safari.");
      addStep("2", "Cuộn xuống và chọn \"Thêm vào Màn hình chính\" (Add to Home Screen ➕).");
      addStep("3", "Bấm \"Thêm\" (Add) ở góc trên bên phải — biểu tượng game sẽ xuất hiện như App thật!");
      if (copyBtn) copyBtn.classList.add("hidden");
      return;
    }

    if (isAndroid()) {
      if (titleEl) titleEl.textContent = "📲 Cài App trên điện thoại / máy tính bảng Android";
      if (isInAppBrowser()) {
        addStep("⚠️", "Hãy mở link bằng trình duyệt Google Chrome để cài ứng dụng mượt nhất.");
      }
      addStep("1", "Bấm dấu 3 chấm (⋮) ở góc trên bên phải trình duyệt Chrome.");
      addStep("2", "Chọn \"Cài đặt ứng dụng\" hoặc \"Thêm vào Màn hình chính\".");
      addStep("3", "Xác nhận \"Cài đặt\" để tải icon game ra màn hình chính.");
      if (copyBtn) copyBtn.classList.toggle("hidden", !isInAppBrowser());
      return;
    }

    if (titleEl) titleEl.textContent = "📲 Cài App trên máy tính / trình duyệt";
    addStep("1", "Bấm biểu tượng cài đặt (màn hình có mũi tên xuống) ở phía cuối thanh địa chỉ Chrome/Edge.");
    addStep("2", "Hoặc mở menu ⋮ → \"Lưu và chia sẻ\" / \"Ứng dụng\" → \"Cài đặt trang web này dưới dạng ứng dụng\".");
    if (copyBtn) copyBtn.classList.add("hidden");
  }

  function openInstallModal() {
    const modal = document.getElementById("modal-pwa-install");
    if (!modal) return;
    renderInstallSteps();
    modal.classList.remove("hidden");
  }

  function closeInstallModal() {
    const modal = document.getElementById("modal-pwa-install");
    if (modal) modal.classList.add("hidden");
  }

  async function triggerInstall() {
    if (isStandalone()) {
      openInstallModal();
      return;
    }
    if (deferredPrompt) {
      try {
        await deferredPrompt.prompt();
        const choice = await deferredPrompt.userChoice;
        deferredPrompt = null;
        updateStatusUI();
        if (choice && choice.outcome === "accepted") {
          showToast("🎉 Đang cài đặt App 29 Chữ Cái...");
        }
        return;
      } catch (_) {
        deferredPrompt = null;
        updateStatusUI();
      }
    }
    openInstallModal();
  }

  async function copyGameLink() {
    const cleanUrl = window.location.origin + window.location.pathname;
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(cleanUrl);
      } else {
        const tmp = document.createElement("textarea");
        tmp.value = cleanUrl;
        tmp.style.position = "fixed";
        tmp.style.opacity = "0";
        document.body.appendChild(tmp);
        tmp.select();
        document.execCommand("copy");
        tmp.remove();
      }
      showToast("✅ Đã sao chép link game! Hãy dán vào Safari để cài App.");
    } catch (_) {
      showToast("⚠️ Không sao chép tự động được, hãy chép địa chỉ trên thanh trình duyệt.");
    }
  }

  function registerServiceWorker() {
    if (!("serviceWorker" in navigator)) return;
    const okOrigin =
      window.location.protocol === "https:" ||
      window.location.hostname === "localhost" ||
      window.location.hostname === "127.0.0.1";
    if (!okOrigin) return;

    window.addEventListener("load", () => {
      navigator.serviceWorker
        .register("./sw.js", { scope: "./" })
        .then((reg) => {
          swRegistration = reg;
          updateStatusUI();
        })
        .catch(() => {});
    });
  }

  async function prepareUpdate() {
    if (!swRegistration) {
      if ("serviceWorker" in navigator) {
        try {
          swRegistration = await navigator.serviceWorker.getRegistration("./");
        } catch (_) {}
      }
    }
    if (!swRegistration) return;
    try {
      await Promise.race([
        swRegistration.update(),
        new Promise((resolve) => setTimeout(resolve, 1500))
      ]);
      if (swRegistration.waiting) {
        swRegistration.waiting.postMessage({ type: "SKIP_WAITING" });
      }
    } catch (_) {}
  }

  function bindEvents() {
    window.addEventListener("beforeinstallprompt", (e) => {
      e.preventDefault();
      deferredPrompt = e;
      updateStatusUI();
    });

    window.addEventListener("appinstalled", () => {
      deferredPrompt = null;
      closeInstallModal();
      updateStatusUI();
      showToast("🎉 Đã cài App 29 Chữ Cái thành công!");
    });

    window.addEventListener("online", updateStatusUI);
    window.addEventListener("offline", updateStatusUI);

    const topBtn = document.getElementById("btn-install-app");
    if (topBtn) topBtn.addEventListener("click", triggerInstall);

    const parentBtn = document.getElementById("btn-parent-install-app");
    if (parentBtn) parentBtn.addEventListener("click", triggerInstall);

    const closeBtn = document.getElementById("btn-close-pwa-install");
    if (closeBtn) closeBtn.addEventListener("click", closeInstallModal);

    const copyBtn = document.getElementById("btn-pwa-copy-link");
    if (copyBtn) copyBtn.addEventListener("click", copyGameLink);

    const modal = document.getElementById("modal-pwa-install");
    if (modal) {
      modal.addEventListener("click", (e) => {
        if (e.target === modal) closeInstallModal();
      });
    }
  }

  registerServiceWorker();
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => {
      bindEvents();
      updateStatusUI();
    });
  } else {
    bindEvents();
    updateStatusUI();
  }

  return {
    isStandalone,
    isIOS,
    isIOSSafari,
    isAndroid,
    triggerInstall,
    openInstallModal,
    closeInstallModal,
    updateStatusUI,
    prepareUpdate
  };
})();
