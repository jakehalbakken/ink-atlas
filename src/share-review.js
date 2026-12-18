// Keep the review transient. Every opening starts with just the visible artwork.
export function reviewFile({ approval, title, pieces, omitted, sizeText, thumbnail, planItems, cancel, create }) {
  const dialog = document.querySelector('#shareReview');
  const find = id => dialog.querySelector('#review' + id);
  const limit = approval ? 20 : Infinity;
  const send = find('Send'), back = find('Cancel'), list = find('Pieces');
  const options = approval ? ['CloseUps', 'Comments', 'Refs'] : ['Originals', 'Notes', 'Drawings'];
  const plan = find('Plan');
  for (const input of find('Extras').querySelectorAll('input')) {
    input.closest('label').hidden = !options.some(key => find(key) === input);
    input.checked = approval && input === find('CloseUps');
  }
  find('Extras').onchange = e => {
    if (e.target === plan) return;
    if (options.some(key => planItems[key] && find(key) === e.target)) plan.checked = false;
    plan.closest('label').hidden = !options.some(key => planItems[key] && find(key).checked);
  };
  find('Kind').textContent = approval ? 'Planned tattoos' : 'Tattoos in the packet';
  find('Details').textContent = (approval ? 'Artwork and sizes for approval.' : 'Four body views, artwork and sizes.') + ' The file shows the plan name “' + title + '”.';
  const hints = [];
  if (omitted) hints.push(omitted + (omitted === 1 ? ' hidden tattoo is' : ' hidden tattoos are') + ' left out.');
  if (pieces.length > limit) hints.push('Uncheck one to choose another. Each page holds up to 20.');
  find('Omitted').hidden = !hints.length;
  find('Omitted').textContent = hints.join(' ');
  list.replaceChildren();
  const boxes = pieces.map((t, i) => {
    const row = document.createElement('label'), box = document.createElement('input');
    box.type = 'checkbox';
    box.checked = i < limit;
    const image = document.createElement('img'), text = document.createElement('span'), size = document.createElement('small');
    image.alt = '';
    const src = thumbnail(t);
    if (src) image.src = src;
    text.textContent = t.name || 'Tattoo ' + (i + 1);
    size.textContent = sizeText(t);
    text.append(size);
    row.append(box, image, text);
    list.append(row);
    return box;
  });
  const chosen = () => pieces.filter((_, i) => boxes[i].checked);
  function update() {
    const n = chosen().length;
    for (const box of boxes) box.disabled = !box.checked && n >= limit;
    find('Count').textContent = approval ? n + ' of 20 selected' : n + (n === 1 ? ' tattoo' : ' tattoos');
    send.disabled = !n || n > limit;
  }
  function close() {
    for (const box of find('Extras').querySelectorAll('input')) box.checked = false;
    dialog.hidden = true;
    list.replaceChildren();
    find('Extras').onchange = list.onchange = back.onclick = send.onclick = null;
  }
  list.onchange = update;
  back.onclick = () => { close(); cancel(); };
  send.onclick = () => {
    const selected = chosen();
    if (!selected.length || selected.length > limit) return;
    const extras = Object.fromEntries(options.map(key => [key, find(key).checked]));
    extras.Plan = plan.checked;
    close();
    create(selected, extras);
  };
  update();
  dialog.hidden = false;
  dialog.querySelector('.review-body').scrollTop = 0;
  back.focus({ preventScroll: true });
}
