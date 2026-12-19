// ============================================================
// Small shared helper for showing/hiding a screen or step.
// Beyond the CSS fade (opacity/pointer-events), inactive panels
// are marked `inert` so keyboard and screen-reader users can't
// land on controls that aren't actually visible.
// ============================================================

function activateStep(el) {
  el.classList.add('is-active');
  el.removeAttribute('inert');
}

function deactivateStep(el) {
  el.classList.remove('is-active');
  el.setAttribute('inert', '');
}
