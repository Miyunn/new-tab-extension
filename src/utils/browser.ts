/**
 * Returns true when running in Firefox.
 */
export const isFirefox: boolean = (() => {
  if (
    typeof chrome !== "undefined" &&
    typeof chrome.runtime?.getURL === "function"
  ) {
    try {
      if (chrome.runtime.getURL("").startsWith("moz-extension://")) {
        return true;
      }
    } catch {
      // Fall back to user agent check
    }
  }
  return (
    typeof navigator !== "undefined" &&
    navigator.userAgent.toLowerCase().includes("firefox")
  );
})();

