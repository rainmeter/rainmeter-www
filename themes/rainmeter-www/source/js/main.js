// Warn users on unsupported Windows before downloading Rainmeter 5.
const latestDownload = document.getElementById("latest-download");
const downloadDialog = document.getElementById("download-dialog");
if (latestDownload && downloadDialog) {
    const match = navigator.userAgent.match(/Windows NT (\d+)\.\d+/);
    let needsLegacy = Boolean(match && Number(match[1]) < 10);
    let pendingCheck = null;

    const ua = navigator.userAgentData;
    if (ua && ua.platform === "Windows" && ua.getHighEntropyValues) {
        pendingCheck = ua.getHighEntropyValues(["platformVersion", "bitness", "wow64"]).then((hints) => {
            // Windows 10 version 1903 introduced Universal API Contract 8.
            const version = parseInt(hints.platformVersion, 10);
            needsLegacy = version < 8 || (hints.bitness === "32" && hints.wow64 === false)
                || (isNaN(version) && needsLegacy);
        }, () => {
            // Keep the traditional user-agent result if hints are unavailable.
        }).then(() => {
            pendingCheck = null;
        });
    }

    function showDownloadDialog() {
        if (typeof downloadDialog.showModal === "function") {
            if (!downloadDialog.open) downloadDialog.showModal();
        } else if (window.confirm("Rainmeter 5.0 requires 64-bit Windows 10 (version 1903 or later) or Windows 11. Open the Rainmeter 4.5.28 download page?")) {
            window.location.assign(document.getElementById("legacy-download").href);
        }
    }

    latestDownload.addEventListener("click", (event) => {
        if (needsLegacy) {
            event.preventDefault();
            showDownloadDialog();
        } else if (pendingCheck) {
            event.preventDefault();
            pendingCheck.then(() => {
                if (needsLegacy) showDownloadDialog();
                else window.location.assign(latestDownload.href);
            });
        }
    });
}

// Native media previews: full-size media is requested only when opened.
const dialog = document.querySelector(".media-dialog");
if (dialog && typeof dialog.showModal === "function") {
    const content = dialog.querySelector(".dialog-content");
    const credit = dialog.querySelector(".dialog-credit");
    document.querySelectorAll("[data-media]").forEach((link) => {
        link.addEventListener("click", (event) => {
            if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
            event.preventDefault();
            const media = document.createElement(link.dataset.media === "video" ? "video" : "img");
            media.src = link.href;
            if (media.tagName === "VIDEO") {
                media.controls = true;
                media.autoplay = true;
                media.loop = true;
                media.playsInline = true;
            } else media.alt = `${link.dataset.title} by ${link.dataset.author}`;
            content.replaceChildren(media);
            credit.href = link.dataset.credit;
            credit.textContent = `${link.dataset.title} by ${link.dataset.author}`;
            dialog.showModal();
        });
    });
    dialog.querySelector(".dialog-close").addEventListener("click", () => dialog.close());
    dialog.addEventListener("click", (event) => {
        if (event.target === dialog) {
            const rect = dialog.getBoundingClientRect();
            if (
                event.clientX < rect.left ||
                event.clientX > rect.right ||
                event.clientY < rect.top ||
                event.clientY > rect.bottom
            )
                dialog.close();
        }
    });
    dialog.addEventListener("close", () => content.replaceChildren());
}

const themeToggle = document.getElementById("theme-toggle");
if (themeToggle) {
    const root = document.documentElement;
    const system = window.matchMedia("(prefers-color-scheme: light)");
    const label = themeToggle.lastElementChild;
    const currentTheme = () => root.dataset.theme || (system.matches ? "light" : "dark");

    function updateThemeToggle() {
        const isDark = currentTheme() === "dark";
        themeToggle.dataset.nextTheme = isDark ? "light" : "dark";
        label.textContent = isDark ? "Light theme" : "Dark theme";
        themeToggle.setAttribute("aria-label", `Switch to ${label.textContent.toLowerCase()}`);
    }

    themeToggle.addEventListener("click", () => {
        const theme = currentTheme() === "dark" ? "light" : "dark";
        root.dataset.theme = theme;
        try {
            localStorage.setItem("rainmeter-www-theme", theme);
        } catch {}
        updateThemeToggle();
    });
    system.addEventListener("change", updateThemeToggle);
    updateThemeToggle();
    themeToggle.hidden = false;
}
