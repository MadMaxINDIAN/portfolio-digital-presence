/* Contact fallback. mailto: links do nothing for visitors without a mail app,
   so clicking any email link opens a small dialog: mail app, Gmail, or copy the address.
   Without JavaScript (or without <dialog>), the plain mailto: link still works. */
(function () {
    'use strict';
    var EMAIL = 'naman22khater@gmail.com';
    if (typeof HTMLDialogElement === 'undefined') return;

    var dlg;
    function build() {
        var css = document.createElement('style');
        css.textContent =
            '#nk-contact{border:1px solid #8884;border-radius:16px;padding:22px 24px;max-width:min(92vw,420px);width:100%;background:#fff;color:#14182b;font:16px/1.5 system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif;box-shadow:0 24px 80px rgba(0,0,0,.45)}' +
            '#nk-contact::backdrop{background:rgba(5,8,22,.6)}' +
            '@media (prefers-color-scheme:dark){#nk-contact{background:#0f1430;color:#dde4fb;border-color:#262c4d}}' +
            '#nk-contact h2{margin:0 0 4px;font-size:1.25rem}' +
            '#nk-contact p{margin:0 0 14px;opacity:.8;font-size:14px}' +
            '#nk-contact .nk-addr{font:600 15px ui-monospace,Menlo,Consolas,monospace;padding:10px 12px;border:1px dashed #8886;border-radius:10px;margin-bottom:14px;word-break:break-all;user-select:all}' +
            '#nk-contact .nk-row{display:flex;flex-wrap:wrap;gap:8px}' +
            '#nk-contact .nk-b{flex:1 1 auto;text-align:center;padding:10px 14px;border-radius:10px;border:1px solid #0062c4;background:transparent;color:#0062c4;font-weight:600;font-size:14px;font-family:inherit;text-decoration:none;cursor:pointer}' +
            '#nk-contact .nk-b.p{background:#0062c4;color:#fff}' +
            '@media (prefers-color-scheme:dark){#nk-contact .nk-b{border-color:#3fd0ff;color:#3fd0ff}#nk-contact .nk-b.p{background:#3fd0ff;color:#050816}}' +
            '#nk-contact .nk-s{min-height:1.2em;font-size:13px;margin:10px 0 0;opacity:.85}' +
            '#nk-contact .nk-x{margin-top:6px;background:none;border:0;color:inherit;opacity:.7;cursor:pointer;font:inherit;text-decoration:underline;padding:4px 0}';
        document.head.appendChild(css);

        dlg = document.createElement('dialog');
        dlg.id = 'nk-contact';
        dlg.setAttribute('aria-labelledby', 'nk-title');
        dlg.innerHTML =
            '<h2 id="nk-title">Email Naman</h2>' +
            '<p>Pick whichever works for you.</p>' +
            '<div class="nk-addr">' + EMAIL + '</div>' +
            '<div class="nk-row">' +
              '<a class="nk-b p" data-nk-bypass href="mailto:' + EMAIL + '">Open mail app</a>' +
              '<a class="nk-b" href="https://mail.google.com/mail/?view=cm&fs=1&to=' + encodeURIComponent(EMAIL) + '" target="_blank" rel="noopener noreferrer">Write in Gmail</a>' +
              '<button class="nk-b" type="button" id="nk-copy">Copy address</button>' +
            '</div>' +
            '<p class="nk-s" id="nk-status" role="status"></p>' +
            '<button class="nk-x" type="button" id="nk-close">Close</button>';
        document.body.appendChild(dlg);

        dlg.querySelector('#nk-close').addEventListener('click', function () { dlg.close(); });
        dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
        dlg.querySelector('#nk-copy').addEventListener('click', function () {
            var s = dlg.querySelector('#nk-status');
            function done(m) { s.textContent = m; }
            if (navigator.clipboard && navigator.clipboard.writeText) {
                navigator.clipboard.writeText(EMAIL).then(function () { done('Copied ' + EMAIL); }, function () { done('Select the address above and copy it'); });
            } else { done('Select the address above and copy it'); }
        });
    }

    function open() {
        if (!dlg) build();
        dlg.querySelector('#nk-status').textContent = '';
        if (!dlg.open) dlg.showModal();
    }
    window.nkContact = { open: open };

    document.addEventListener('click', function (e) {
        if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        var a = e.target.closest && e.target.closest('a[href^="mailto:"]');
        if (!a || a.hasAttribute('data-nk-bypass')) return;
        e.preventDefault();
        open();
    });
})();
