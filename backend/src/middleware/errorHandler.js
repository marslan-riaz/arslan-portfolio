/** True when the model provider is overloaded or our quota is used up. */
function isBusy(err) {
  const status = err?.status ?? err?.code;
  return status === 429 || status === 503 || /RESOURCE_EXHAUSTED|quota|overloaded|UNAVAILABLE/i.test(String(err?.message));
}

/**
 * Visitors never see raw errors. The response carries a `code` the chat widget
 * turns into a friendly reply ("busy" → try again shortly, "error" → generic).
 */
export function errorHandler(err, req, res, _next) {
  const busy = isBusy(err);
  console.error(`[error] ${req.method} ${req.path} (${busy ? "busy" : "error"}):`, err.message);
  res.status(busy ? 503 : 500).json({
    code: busy ? "busy" : "error",
    error: busy
      ? "I'm getting a lot of questions right now. Please try again in a minute."
      : "Sorry, I couldn't finish that one. Please try again.",
  });
}
