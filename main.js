(d => {
  let root = d.fullscreenElement;
  if (root) {
    if (root instanceof HTMLMediaElement)
      return;
  } else
    root = d.documentElement;
  let bg = d.createElement("bg");
  bg.setAttribute("style", "position:fixed;inset:0;z-index:2147483647;width:200vw;height:100vh;backdrop-filter:brightness(.8);cursor:crosshair");
  let rect = d.createElement("rc");
  let onResize;
  let onScroll;
  return new Promise(resolve => {
    let _resolve = v => (
      rect.remove(),
      bg.remove(),
      removeEventListener("resize", onResize, 1),
      onScroll && removeEventListener("scroll", onScroll),
      resolve(v)
    );
    let x = root.scrollLeft;
    let y = root.scrollTop;
    let width = innerWidth;
    let height = innerHeight;
    let zoom = devicePixelRatio;
    let scale = 1;
    chrome.runtime.connect().onMessage.addListener(m => (
      scale = Math.max(Math.min(m[1], 5), .25),
      m[0] && (
        m[0] === 1 && (
          x = y = 0,
          width = root.scrollWidth,
          height = root.scrollHeight
        ),
        _resolve({
          captureBeyondViewport: !0,
          clip: {
            x: x * zoom,
            y: y * zoom,
            width: width * zoom,
            height: height * zoom,
            scale
          }
        })
      )
    ));
    let onClick = e => {
      if (e.target !== bg)
        return;
      removeEventListener("click", onClick, 1);
      root.appendChild(rect).setAttribute("style", "width:0;height:0;position:absolute;inset:0;z-index:2147483647;box-sizing:border-box;border:dashed#fff+1px;backdrop-filter:brightness(1.2);cursor:crosshair");
      let scrollLeft = root.scrollLeft;
      let scrollTop = root.scrollTop;
      let bcr = rect.getBoundingClientRect();
      let onMouseMove = e => (
        rect.style.width = (width = Math.max(e.pageX - x, 1)) + "px",
        rect.style.height = (height = Math.max(e.pageY - y, 1)) + "px"
      );
      rect.style.inset = ((y = e.pageY) - bcr.y - scrollTop) + "px+0+0+" + ((x = e.pageX) - bcr.x - scrollLeft) + "px";
      rect.addEventListener("mousemove", onMouseMove);
      addEventListener("mousemove", onMouseMove);
      addEventListener("click", () =>
        _resolve({
          captureBeyondViewport: !0,
          clip: {
            x: x * zoom,
            y: y * zoom,
            width: width * zoom,
            height: height * zoom,
            scale
          }
        }),
        { capture: !0, once: !0 }
      );
      addEventListener("scroll", onScroll = () => (
        rect.style.width = Math.max(width - scrollLeft + (scrollLeft = root.scrollLeft), 1) + "px",
        rect.style.height = height = Math.max(height - scrollTop + (scrollTop = root.scrollTop), 1) + "px"
      ));
    }
    addEventListener("resize", onResize = () =>
      zoom = devicePixelRatio,
      1
    );
    root.appendChild(bg).addEventListener("click", onClick, 1);
    let exit = e => _resolve(e.stopImmediatePropagation());
    bg.addEventListener("contextmenu", exit, 1);
    addEventListener("fullscreenchange", exit, 1);
  }).then(result =>
    result
  );
})(document);