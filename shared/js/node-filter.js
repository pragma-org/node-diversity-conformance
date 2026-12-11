'use strict';

// A row of buttons, one for each node, that selects the nodes that a table shows. The buttons are in alphabetical
// order, and the table gets its columns in the same order. A click shows or hides the column of a node.
//
// `onChange` runs after a click. It must draw the table again, with the nodes that `render` returns.
function createNodeFilter(containerId, onChange) {
  const container = document.getElementById(containerId);
  const escapeHtml = (value) => String(value ?? '').replace(/[&<>"']/g, (character) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  })[character]);
  const logo = (node) => (node.logo
    ? `<img class="node-logo-small" src="../../${escapeHtml(node.logo)}" alt="">`
    : `<span class="dot" style="background:${escapeHtml(node.color || '#ffffff')}"></span>`);
  // One selection for each key, so that a page can keep a selection for each of its views.
  const selections = new Map();
  let current = null;

  container.addEventListener('click', (event) => {
    const id = event.target.closest('button[data-node]')?.dataset.node;
    if (!id || !current) return;
    const selected = current;
    // The table always keeps one node.
    if (!selected.delete(id)) selected.add(id);
    else if (selected.size === 0) selected.add(id);
    onChange();
  });

  return {
    // Draws the buttons and returns the selected nodes. A node without a report cannot be selected. The first time,
    // the selection is the first node in alphabetical order that has a report.
    render(nodes, { key = '' } = {}) {
      const sorted = [...nodes].sort((a, b) => a.name.localeCompare(b.name));
      const available = sorted.filter((node) => node.report);
      if (!selections.has(key)) {
        selections.set(key, new Set(available.slice(0, 1).map((node) => node.id)));
      }
      const selected = selections.get(key);
      current = selected;
      container.innerHTML = sorted.map((node) => {
        const on = selected.has(node.id);
        return `<button type="button" class="button node-toggle${on ? ' active' : ''}" data-node="${escapeHtml(node.id)}" aria-pressed="${on}"${node.report ? '' : ' disabled'}>${logo(node)}${escapeHtml(node.name)}</button>`;
      }).join('');
      return available.filter((node) => selected.has(node.id));
    },
  };
}
