// ChatGPT wraps the composer in elements that trap position: fixed children,
// so popups, the settings modal and the progress bar render into a container
// on <body> instead. It carries the same class as the main root, so our scoped
// Tailwind utilities apply there too.
export const UPLOADER_CLASS = "chatgpt-file-uploader";
const OVERLAY_ID = "chatGPT-file-uploader-overlay";

export function getOverlayRoot(): HTMLElement {
  let overlay = document.getElementById(OVERLAY_ID);
  if (!overlay) {
    overlay = document.createElement("div");
    overlay.id = OVERLAY_ID;
    overlay.classList.add(UPLOADER_CLASS);
    document.body.appendChild(overlay);
  }
  return overlay;
}
