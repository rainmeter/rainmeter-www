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
