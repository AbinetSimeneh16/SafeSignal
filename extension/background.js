// Adds "Check with SafeSignal" to the right-click menu for selected text.
// The selected text is kept only in session storage and checked on the device.

chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: "safesignal-check",
    title: "Check with SafeSignal",
    contexts: ["selection"],
  });
});

chrome.contextMenus.onClicked.addListener(async (info) => {
  if (info.menuItemId !== "safesignal-check" || !info.selectionText) return;
  await chrome.storage.session.set({ pendingText: info.selectionText.slice(0, 5000) });
  chrome.windows.create({ url: chrome.runtime.getURL("popup.html?from=menu"), type: "popup", width: 440, height: 640 });
});
