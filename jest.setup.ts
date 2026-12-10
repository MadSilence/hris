import { TextDecoder as NodeTextDecoder, TextEncoder as NodeTextEncoder } from "util";

import "@testing-library/jest-dom";
import { setBrowserCatalogue } from "@/i18n/catalogue";
import { messagesFor } from "@/i18n/messages";
import { configure } from "@testing-library/react";

// In the app `LocaleBridge` supplies this; a test renders no bridge.
setBrowserCatalogue(messagesFor("en"));

// jsdom does not provide these; some code under test (and undici) needs them.
if (typeof TextEncoder === "undefined") {
  global.TextEncoder = NodeTextEncoder as typeof global.TextEncoder;
  global.TextDecoder = NodeTextDecoder as typeof global.TextDecoder;
}

class ResizeObserverMock {
  observe() {
  }

  unobserve() {
  }

  disconnect() {
  }
}

Object.defineProperty(global, "ResizeObserver", {
  writable: true,
  configurable: true,
  value: ResizeObserverMock,
});

class IntersectionObserverMock {
  observe() {
  }

  unobserve() {
  }

  disconnect() {
  }
}

Object.defineProperty(global, "IntersectionObserver", {
  writable: true,
  configurable: true,
  value: IntersectionObserverMock,
});

// A suite that runs in node (a server stream, the model's SDK) has no window to dress.
if (typeof window !== "undefined") {
  Object.defineProperty(window, "matchMedia", {
    writable: true,
    value: (query: string) => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: () => {
      },
      removeListener: () => {
      },
      addEventListener: () => {
      },
      removeEventListener: () => {
      },
      dispatchEvent: () => false,
    }),
  });

  window.scrollTo = () => {
  };

  // jsdom lacks Pointer Capture and scrollIntoView, which Radix calls when a listbox opens.
  Object.assign(Element.prototype, {
    hasPointerCapture: Element.prototype.hasPointerCapture ?? (() => false),
    setPointerCapture: Element.prototype.setPointerCapture ?? (() => {
    }),
    releasePointerCapture: Element.prototype.releasePointerCapture ?? (() => {
    }),
    scrollIntoView: Element.prototype.scrollIntoView ?? (() => {
    }),
  });
}

configure({
  testIdAttribute: "data-test",
});
