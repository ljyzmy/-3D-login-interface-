/**
 * Detect HTML-in-Canvas (canvas-draw-element flag).
 * Do NOT use `"layoutsubtree" in canvas` — it is an HTML attribute, not an IDL property.
 */
export function isHtmlInCanvasSupported() {
  if (typeof document === "undefined") return false;

  try {
    const canvas = document.createElement("canvas");
    canvas.setAttribute("layoutsubtree", "");
    canvas.width = 2;
    canvas.height = 2;

    const ctx = canvas.getContext("2d");
    if (!ctx) return false;

    const hasDraw =
      typeof ctx.drawElementImage === "function" ||
      typeof CanvasRenderingContext2D.prototype.drawElementImage ===
        "function";

    const hasPaint =
      typeof canvas.requestPaint === "function" ||
      "onpaint" in canvas;

    return hasDraw && hasPaint;
  } catch {
    return false;
  }
}

/** For troubleshooting in devtools: isHtmlInCanvasSupportDebug() */
export function getHtmlInCanvasSupportDebug() {
  if (typeof document === "undefined") {
    return { supported: false, reason: "no document" };
  }
  try {
    const canvas = document.createElement("canvas");
    canvas.setAttribute("layoutsubtree", "");
    const ctx = canvas.getContext("2d");
    return {
      supported: isHtmlInCanvasSupported(),
      drawElementImageOnCtx: typeof ctx?.drawElementImage,
      drawElementImageOnProto:
        typeof CanvasRenderingContext2D.prototype.drawElementImage,
      requestPaint: typeof canvas.requestPaint,
      onpaint: "onpaint" in canvas,
      userAgent: navigator.userAgent,
    };
  } catch (e) {
    return { supported: false, reason: String(e) };
  }
}
