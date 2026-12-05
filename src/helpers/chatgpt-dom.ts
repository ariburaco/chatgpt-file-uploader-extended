// All ChatGPT page selectors live here, so a ChatGPT UI change needs a fix in one place.
// The composer used to be a <textarea id="prompt-textarea">. Since 2024 it is a
// ProseMirror contenteditable <div>, and in late 2026 it lost the id as well.

const EDITOR_SELECTORS = [
  "#prompt-textarea",
  'form div.ProseMirror[contenteditable="true"]',
  'div.ProseMirror[contenteditable="true"]',
  "form textarea",
];

const SEND_BUTTON_SELECTORS = [
  'form button[data-composer-submit]:not([aria-label^="Stop" i])',
  'button[data-testid="send-button"]',
  "#composer-submit-button",
  'form button[aria-label="Send"]',
  'form button[aria-label="Send prompt"]',
];

const STOP_BUTTON_SELECTORS = [
  'form button[data-composer-submit][aria-label^="Stop" i]',
  'button[data-testid="stop-button"]',
  'form button[aria-label^="Stop"]',
];

function findFirst<T extends Element>(selectors: string[]): T | null {
  for (const selector of selectors) {
    const element = document.querySelector<T>(selector);
    if (element) return element;
  }
  return null;
}

export function findPromptEditor(): HTMLElement | null {
  return findFirst<HTMLElement>(EDITOR_SELECTORS);
}

export function findComposerForm(): HTMLFormElement | null {
  return findPromptEditor()?.closest("form") ?? null;
}

function setTextareaValue(element: HTMLTextAreaElement, value: string) {
  // React tracks the value setter, so call the native one and fire "input".
  const setter = Object.getOwnPropertyDescriptor(
    HTMLTextAreaElement.prototype,
    "value"
  )?.set;
  setter?.call(element, value);
  element.dispatchEvent(new Event("input", { bubbles: true }));
}

function setContentEditableValue(element: HTMLElement, value: string) {
  // Build the paragraphs with textContent, never innerHTML: the file content
  // must stay plain text and must not be parsed as HTML on the page.
  const paragraphs = value.split("\n").map((line) => {
    const paragraph = document.createElement("p");
    if (line) {
      paragraph.textContent = line;
    } else {
      paragraph.appendChild(document.createElement("br"));
    }
    return paragraph;
  });
  element.replaceChildren(...paragraphs);
  element.dispatchEvent(new Event("input", { bubbles: true }));
}

export function setPromptText(element: HTMLElement, value: string) {
  if (element instanceof HTMLTextAreaElement) {
    setTextareaValue(element, value);
  } else {
    element.focus();
    setContentEditableValue(element, value);
  }
}

export function isGenerating(): boolean {
  if (findFirst(STOP_BUTTON_SELECTORS)) return true;
  // Old ChatGPT UI showed a blinking cursor while it was writing.
  return !!document.querySelector(".text-2xl > span:not(.invisible)");
}

export function submitPrompt(editor: HTMLElement) {
  const sendButton = findFirst<HTMLButtonElement>(SEND_BUTTON_SELECTORS);
  if (sendButton && !sendButton.disabled) {
    sendButton.click();
    return;
  }
  editor.dispatchEvent(
    new KeyboardEvent("keydown", {
      key: "Enter",
      code: "Enter",
      which: 13,
      keyCode: 13,
      bubbles: true,
    })
  );
}
