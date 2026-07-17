window.Meda = window.Meda || {};
Meda.Pages = Meda.Pages || {};

Meda.Pages.help = function helpPage() {
    const C = Meda.Components;
    const faq = Meda.State.getState().faq;
    let filter = '';

    function renderList(query) {
        const q = (query || '').trim().toLowerCase();
        const items = faq.filter(
            (f) =>
                !q ||
                f.q.toLowerCase().includes(q) ||
                f.a.toLowerCase().includes(q),
        );
        if (!items.length) {
            return C.statePanel({
                type: 'empty',
                title: 'Sin resultados',
                description:
                    'No encontramos preguntas que coincidan con tu búsqueda. Prueba con otras palabras.',
            });
        }
        return items
            .map(
                (f, i) => `
      <div class="accordion">
        <h3>
          <button type="button" class="accordion__trigger" id="acc-btn-${f.id}" aria-expanded="${i === 0 && !q ? 'true' : 'false'}" aria-controls="acc-panel-${f.id}">
            ${C.escapeHtml(f.q)}
            ${C.icon('chevron')}
          </button>
        </h3>
        <div class="accordion__panel" id="acc-panel-${f.id}" role="region" aria-labelledby="acc-btn-${f.id}" ${i === 0 && !q ? '' : 'hidden'}>
          <p>${C.escapeHtml(f.a)}</p>
        </div>
      </div>`,
            )
            .join('');
    }

    const html = `
    <div class="page">
      <header class="page__header">
        <h1>Ayuda y preguntas frecuentes</h1>
        <p class="page__lead">Resuelve dudas sobre MEDA, solicitudes, estados y la sala virtual conceptual.</p>
      </header>
      <div class="help-search">
        <div class="field">
          <label class="field__label" for="help-q">Buscar en la ayuda</label>
          <div class="search-box">
            <input class="input" type="search" id="help-q" placeholder="Ej. cancelar, virtual, EVA" />
            <button type="button" class="btn btn--secondary" id="help-search-btn">${C.icon('search')} <span class="sr-only">Buscar</span></button>
          </div>
        </div>
      </div>
      <div id="faq-list">${renderList('')}</div>
      
    </div>`;

    return {
        title: 'Ayuda',
        html,
        bind(root) {
            const list = root.querySelector('#faq-list');
            const input = root.querySelector('#help-q');

            function refresh() {
                filter = input.value;
                list.innerHTML = renderList(filter);
                Meda.A11y.bindAccordion(list);
                const count = list.querySelectorAll('.accordion').length;
                Meda.A11y.announce(
                    count
                        ? `${count} resultados en la ayuda`
                        : 'Sin resultados en la ayuda',
                );
            }

            Meda.A11y.bindAccordion(list);
            input.addEventListener('input', refresh);
            root.querySelector('#help-search-btn').addEventListener(
                'click',
                refresh,
            );
        },
    };
};
