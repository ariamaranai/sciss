L: {
  let d = document;
  debugger;
  let root = d.fullscreenElement;
  if (root) {
    if (root instanceof HTMLMediaElement)
      break L;
  } else
    root = d.documentElement;
  let styleChanged = [];
  let port = chrome.runtime.connect();
  port.onDisconnect.addListener(() => {
    let i = styleChanged.length;
    while (i) {
      let style = styleChanged[--i];
        style
          ? styleChanged[--i].setAttribute("style", style)
          : styleChanged[--i].removeAttribute("style");
    }
  });
  let walker = d.createTreeWalker(root, 1);
  let node = walker.currentNode;
  while (node) {
    let overflowY = getComputedStyle(node).overflowY;
    if (overflowY === "auto" || overflowY === "scroll") {
      styleChanged.push(node, node.getAttribute("style"));
      let style = node.style;
      style.height = style.overflowY = "auto!important";
      let parent = node.parentElement;
      while (parent)
        styleChanged.push(parent, parent.getAttribute("style")),
        (style = parent.style).height = style.overflowY = "auto!important",
        parent = parent.parentElement;
      node = walker.nextSibling();
    } else
      node = walker.nextNode();
  }
}