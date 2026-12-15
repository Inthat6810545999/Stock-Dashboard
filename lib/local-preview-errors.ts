// Urban VPN injects this script into local Chrome tabs. Vinext's overlay
// treats its rejections as application failures and repeatedly blocks the UI.
const urbanFrame = /^\s*at (?:[^()]* \()?chrome-extension:\/\/eppiocemhmnlbhjplcgkofciiegomcon\/executors\/200\.js:\d+:\d+\)?\s*$/;
export function filterPreviewRejection(event:PromiseRejectionEvent) {
  const error=event.reason;
  if (!(error instanceof TypeError) || error.message!=="Cannot read properties of undefined (reading 'M_ID')" || typeof error.stack!=='string') return;
  const frames=error.stack.trim().split('\n').slice(1);
  // Leave Chrome's default console reporting intact. Mixed or missing stacks
  // must still reach the development overlay.
  if (frames.length && frames.every(frame=>urbanFrame.test(frame))) event.stopImmediatePropagation();
}
