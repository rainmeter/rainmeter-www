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
document.querySelectorAll(".clickable-row").forEach((row) => {
    row.addEventListener("click", (event) => {
        if (event.target.tagName === "TD" && row.dataset.href) window.location.href = row.dataset.href;
    });
});
