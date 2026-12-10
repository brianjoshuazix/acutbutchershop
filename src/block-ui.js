import { blockCuts, getInitialCut } from './block-content.js';

export function initBlockUI(root, { expanded = false } = {}) {
  if (root.dataset.blockUi === 'ready') return;
  root.dataset.blockUi = 'ready';
  const select = (id) => {
    if (!Object.hasOwn(blockCuts, id)) return;
    const cut = blockCuts[id];
    root.dataset.selectedCut = id;
    root.querySelector('#block-title').textContent = cut.title;
    root.querySelector('#block-description').textContent = cut.text;
    root.querySelector('#block-tag').textContent = cut.tag;
    root.querySelectorAll('[data-cut]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.cut === id)));
    root.querySelectorAll('[data-cut-name]').forEach(element => element.textContent = cut.label);
    root.querySelectorAll('[data-cut-note]').forEach(element => element.textContent = cut.note);
    const features = root.querySelector('[data-cut-features]');
    if (features) features.replaceChildren(...cut.features.map(text => { const li = document.createElement('li'); li.textContent = text; return li; }));
    root.querySelectorAll('[data-expand-link]').forEach(link => link.href = `/expandedview/?mode=inspect&cut=${id}`);
    root.querySelectorAll('[data-block-back]').forEach(link => link.href = `/?cut=${id}#the-block`);
    if (expanded) {
      const url = new URL(location.href);
      url.searchParams.set('cut', id);
      history.replaceState(null, '', url);
      document.title = `${cut.label} in 3D | A Cut Above`;
    }
    root.dispatchEvent(new CustomEvent('block:select', { detail: id }));
  };
  root.querySelectorAll('[data-cut]').forEach(button => button.addEventListener('click', () => select(button.dataset.cut)));
  select(getInitialCut());
}
