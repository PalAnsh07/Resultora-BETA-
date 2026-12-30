/* Resultora: show existing status next to the action that produced it.
   Load after script.js and cloud.js. No changes to data or cloud operations. */
(function () {
  'use strict';
  const byId = id => document.getElementById(id);
  const groups = {
    status: ['generate', 'reset', 'save'],
    ocrStatus: ['readScan', 'applyScan', 'scan', 'page'],
    tplMsg: ['tplUse', 'tplLoad', 'tplImage', 'tplAdd', 'tplUpdate', 'tplRemove', 'tplSave', 'tplExport', 'tplImport', 'tplPreview'],
    cloudStatus: ['signup', 'signout', 'cloudSave', 'cloudLoad']
  };
  function place(event) {
    const target = event.target;
    if (!(target instanceof Element)) return;
    const action = target.closest('button, input, select, form');
    if (!action) return;
    let id = action.id;
    if (id === 'authForm' && event.type === 'submit') id = 'authForm';
    for (const [statusId, ids] of Object.entries(groups)) {
      if (!ids.includes(id) && !(statusId === 'cloudStatus' && id === 'authForm')) continue;
      const status = byId(statusId);
      if (!status) return;
      let anchor = action;
      if (id === 'authForm') anchor = action.querySelector('button[type="submit"], button:not([type])') || action;
      if (anchor === status || anchor.contains(status) || status.contains(anchor)) return;
      anchor.insertAdjacentElement('afterend', status);
      status.classList.add('resultora-inline-status');
      status.setAttribute('role', 'status');
      status.setAttribute('aria-live', 'polite');
      return;
    }
  }
  document.addEventListener('click', place, true);
  document.addEventListener('change', place, true);
  document.addEventListener('submit', place, true);
  const style = document.createElement('style');
  style.textContent = '.resultora-inline-status{margin:6px 0 10px;white-space:pre-wrap;overflow-wrap:anywhere;font-size:14px;line-height:1.4}.resultora-inline-status:empty{display:none}';
  document.head.appendChild(style);
})();
