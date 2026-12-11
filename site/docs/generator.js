// Link generator: builds prefill links with the library's own buildPrefillUrl.
(function () {
  const lib = window.AutoFormFiller;
  const root = document.getElementById('generator');
  if (!lib || !root) return;

  const urlInput = document.getElementById('gen-url');
  const rows = document.getElementById('gen-rows');
  const prefixInput = document.getElementById('gen-prefix');
  const hashInput = document.getElementById('gen-hash');
  const output = document.getElementById('gen-link');
  const code = document.getElementById('gen-code');
  const copyButton = document.getElementById('gen-copy');
  const openLink = document.getElementById('gen-open');

  const STARTING_VALUES = [['email', 'ada@example.com'], ['plan', 'team']];
  let rowCount = 0;

  function addRow(name, value) {
    rowCount += 1;
    const id = 'gen-row-' + rowCount;
    const row = document.createElement('div');
    row.className = 'gen-row';
    row.innerHTML =
      '<label class="gen-field"><span>Name</span><input type="text" spellcheck="false" autocomplete="off" id="' + id + '-name"></label>' +
      '<label class="gen-field"><span>Value</span><input type="text" spellcheck="false" autocomplete="off" id="' + id + '-value"></label>' +
      '<button class="gen-remove" type="button" aria-label="Remove this value">' +
      '<svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="M3.5 3.5l7 7M10.5 3.5l-7 7" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>' +
      '</button>';
    row.querySelector('[id$="-name"]').value = name || '';
    row.querySelector('[id$="-value"]').value = value || '';
    row.querySelector('.gen-remove').addEventListener('click', () => {
      row.remove();
      update();
      const next = rows.querySelector('input');
      if (next) next.focus();
    });
    rows.appendChild(row);
    return row;
  }

  /** Values from the rows; a repeated name becomes an array. */
  function collect() {
    const data = {};
    rows.querySelectorAll('.gen-row').forEach((row) => {
      const name = row.querySelector('[id$="-name"]').value.trim();
      const value = row.querySelector('[id$="-value"]').value;
      if (!name) return;
      if (Object.prototype.hasOwnProperty.call(data, name)) {
        data[name] = [].concat(data[name], value);
      } else {
        data[name] = value;
      }
    });
    return data;
  }

  function quote(text) {
    return "'" + String(text).replace(/\\/g, '\\\\').replace(/'/g, "\\'") + "'";
  }

  function codeFor(url, data, options) {
    const lines = Object.keys(data).map((key) => {
      const value = data[key];
      const shown = Array.isArray(value) ? '[' + value.map(quote).join(', ') + ']' : quote(value);
      const name = /^[A-Za-z_$][\w$]*$/.test(key) ? key : quote(key);
      return '  ' + name + ': ' + shown + ',';
    });
    const optionParts = [];
    if (options.prefix) optionParts.push('prefix: ' + quote(options.prefix));
    if (options.hash) optionParts.push('hash: true');
    const optionText = optionParts.length ? ', { ' + optionParts.join(', ') + ' }' : '';
    return 'buildPrefillUrl(' + quote(url) + ', {\n' + lines.join('\n') + (lines.length ? '\n' : '') + '}' + optionText + ');';
  }

  function update() {
    const url = urlInput.value.trim() || '/';
    const data = collect();
    const options = { prefix: prefixInput.value.trim(), hash: hashInput.checked };
    const link = lib.buildPrefillUrl(url, data, options);
    output.textContent = link;
    copyButton.dataset.copy = link;
    const isWebLink = /^https?:\/\//i.test(link);
    openLink.href = isWebLink ? link : '#';
    openLink.setAttribute('aria-disabled', String(!isWebLink));
    code.textContent = codeFor(url, data, options);
  }

  STARTING_VALUES.forEach(([name, value]) => addRow(name, value));
  root.addEventListener('input', update);
  hashInput.addEventListener('change', update);
  document.getElementById('gen-add').addEventListener('click', () => {
    addRow('', '').querySelector('input').focus();
    update();
  });
  openLink.addEventListener('click', (event) => {
    if (openLink.getAttribute('aria-disabled') === 'true') event.preventDefault();
  });
  copyButton.addEventListener('click', () => {
    if (window.copyText) window.copyText(output.textContent, copyButton);
  });
  update();
})();
