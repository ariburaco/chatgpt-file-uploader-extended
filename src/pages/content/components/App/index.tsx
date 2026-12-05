import { createRoot } from "react-dom/client";
import App from "@src/pages/content/components/App/app";
import { findComposerForm } from "@src/helpers/chatgpt-dom";
import { UPLOADER_CLASS } from "@src/helpers/overlay-root";
// import refreshOnUpdate from "virtual:reload-on-update-in-view";
// refreshOnUpdate("pages/content/components/App");

const root = document.createElement("div");
root.id = "chatGPT-file-uploader-root";
root.classList.add(UPLOADER_CLASS);
// Inline styles, because our scoped utilities only reach elements inside the root.
Object.assign(root.style, {
  display: "flex",
  flexDirection: "row",
  justifyContent: "flex-end",
  alignItems: "center",
});

let rendered = false;

const placeFileUploaderSectionToDOM = () => {
  // Place the uploader right above the ChatGPT composer form.
  const form = findComposerForm();

  if (form?.parentElement) {
    form.parentElement.insertBefore(root, form);
    // ChatGPT re-renders the composer often. Move the same element back and
    // keep one React root, or every move would start a second app (and a
    // second donation popup on <body>).
    if (!rendered) {
      createRoot(root).render(<App />);
      rendered = true;
    }
  }
};

placeFileUploaderSectionToDOM();

const observer = new MutationObserver((mutationsList, observer) => {
  // Look through all mutations that just occured
  for (const mutation of mutationsList) {
    // If the addedNode property has a value
    if (mutation.addedNodes.length) {
      const rootOld = document.getElementById(root.id);
      if (!rootOld) {
        placeFileUploaderSectionToDOM();
      }
    }
  }
});

// Start observing the document with the configured parameters
observer.observe(document, { childList: true, subtree: true });
