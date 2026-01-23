/* 3D View Content Script */
(function () {
  const IGNORED_TAGS = new Set(['SCRIPT', 'STYLE', 'META', 'HEAD', 'LINK', 'NOSCRIPT', 'TEMPLATE']);

  function isVisible(rect) {
    return rect.width > 0 && rect.height > 0;
  }

  function getStackingContextInfo(element) {
    const style = window.getComputedStyle(element);
    
    // Check for properties
    const isPositioned = style.position !== 'static';
    const hasZIndex = style.zIndex !== 'auto';
    const hasOpacity = parseFloat(style.opacity) < 1;
    const hasTransform = style.transform !== 'none';
    const hasFilter = style.filter !== 'none';
    const hasPerspective = style.perspective !== 'none';
    const hasWillChange = style.willChange !== 'auto';
    
    // Root stacking context
    if (element === document.documentElement) {
      return { isRoot: true, zIndex: 0 };
    }

    if (
      (isPositioned && hasZIndex) ||
      hasOpacity ||
      hasTransform ||
      hasFilter ||
      hasPerspective ||
      hasWillChange
    ) {
      const zIndex = hasZIndex ? parseInt(style.zIndex, 10) : 0;
      return { isStackingContext: true, zIndex };
    }

    return null;
  }

  function traverse(node, depth = 0, array = [], parentId = null) {
    if (node.nodeType !== Node.ELEMENT_NODE) return;
    if (IGNORED_TAGS.has(node.tagName)) return;

    const rect = node.getBoundingClientRect();
    
    if (!isVisible(rect)) return;
    
    const computedStyle = window.getComputedStyle(node);
    const stackingInfo = getStackingContextInfo(node);
    
    if (!node.dataset.view3dId) {
      node.dataset.view3dId = Math.random().toString(36).substr(2, 9);
    }
    const id = node.dataset.view3dId;

    const serializeRect = {
      x: rect.x,
      y: rect.y,
      width: rect.width,
      height: rect.height,
      top: rect.top,
      left: rect.left
    };

    const layerData = {
      id: id,
      tagName: node.tagName.toLowerCase(),
      rect: serializeRect,
      style: {
        backgroundColor: computedStyle.backgroundColor,
        backgroundImage: computedStyle.backgroundImage,
        opacity: computedStyle.opacity,
        zIndex: computedStyle.zIndex,
        position: computedStyle.position
      },
      depth: depth,
      stackingInfo: stackingInfo,
      parentId: parentId
    };

    array.push(layerData);

    const children = Array.from(node.children);
    for (const child of children) {
      traverse(child, depth + 1, array, id);
    }
    
    return array;
  }

  function captureSnapshot() {
    const layers = traverse(document.documentElement);
    
    return {
      width: window.innerWidth,
      height: window.innerHeight,
      layers: layers
    };
  }

  // Listen for messages
  chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.type === 'GET_DOM_SNAPSHOT') {
      const data = captureSnapshot();
      sendResponse(data);
    } else if (request.type === 'HIGHLIGHT_ELEMENT') {
      const el = document.querySelector(`[data-view3d-id="${request.id}"]`);
      if (el) {
        el.scrollIntoViewIfNeeded ? el.scrollIntoViewIfNeeded() : el.scrollIntoView();
      }
    }
  });
})();