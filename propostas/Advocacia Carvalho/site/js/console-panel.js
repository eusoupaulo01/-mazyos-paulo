/* Painel de controle: grade de módulos estilo HUD de espaçonave.
   Clicar num módulo acende o indicador e mostra o texto no visor
   (console-readout). Sem rotação — o movimento vem da linha de scan,
   do "equalizador" e das luzes piscando, sempre visíveis. */
(function () {
  const grid = document.getElementById("consoleGrid");
  const readout = document.getElementById("consoleReadout");
  if (!grid || !readout) return;

  const WA = "https://wa.me/5538999774152?text=Ol%C3%A1%2C%20vim%20pelo%20site%20e%20gostaria%20de%20falar%20sobre%20";

  const items = [
    {
      title: "Previdenciário",
      text: "Aposentadoria, auxílio-doença e benefícios negados ou cortados pelo INSS.",
      wa: WA + "uma%20quest%C3%A3o%20previdenci%C3%A1ria.",
      page: "servico-previdenciario.html",
      icon: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/>'
    },
    {
      title: "Trabalhista",
      text: "Rescisão, verbas não pagas, acidente de trabalho e assédio moral.",
      wa: WA + "uma%20quest%C3%A3o%20trabalhista.",
      page: "servico-trabalhista.html",
      icon: '<rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/>'
    },
    {
      title: "Administrativo",
      text: "Disputas com prefeitura, concursos públicos, servidores e licitações.",
      wa: WA + "uma%20quest%C3%A3o%20administrativa.",
      page: "servico-administrativo.html",
      icon: '<path d="M3 21h18"/><path d="M5 21V7l7-4 7 4v14"/><path d="M9 9h1M9 13h1M14 9h1M14 13h1"/>'
    },
    {
      title: "Cível",
      text: "Contratos, cobrança de dívidas, indenizações e questões de família.",
      wa: WA + "uma%20quest%C3%A3o%20c%C3%ADvel.",
      page: "servico-civel.html",
      icon: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/><path d="M9 15h6M9 11h3"/>'
    },
    {
      title: "Criminal",
      text: "Defesa em inquérito, audiência e prisão — do primeiro atendimento ao processo.",
      wa: WA + "um%20caso%20criminal.",
      page: "servico-criminal.html",
      icon: '<path d="M12 3v18M5 7l-3 6a3 3 0 0 0 6 0L5 7Z"/><path d="M19 7l-3 6a3 3 0 0 0 6 0l-3-6Z"/><path d="M5 7h14M8 21h8"/>'
    }
  ];

  let activeIndex = null;

  const buttons = items.map((item, i) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "c-mod";
    btn.innerHTML =
      '<span class="c-dot"></span>' +
      '<span class="c-ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + item.icon + '</svg></span>' +
      '<span class="c-label">' + item.title + '</span>';
    btn.addEventListener("click", () => {
      if (activeIndex === i) { deselect(); return; }
      select(i);
    });
    grid.appendChild(btn);
    return btn;
  });

  function deselect() {
    activeIndex = null;
    buttons.forEach(b => b.classList.remove("active"));
    readout.innerHTML = '<div class="cr-idle" id="crIdle">AGUARDANDO SELEÇÃO<span class="cr-cursor">_</span></div>';
  }

  function select(i) {
    activeIndex = i;
    buttons.forEach((b, bi) => b.classList.toggle("active", bi === i));
    const item = items[i];
    readout.innerHTML =
      '<div class="cr-active">' +
        '<span class="cr-tag">ÁREA ' + String(i + 1).padStart(2, "0") + '</span>' +
        "<h4>" + item.title + "</h4><p>" + item.text + "</p>" +
        '<a href="' + item.wa + '" class="btn cr-btn" target="_blank" rel="noopener">' +
          '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>' +
          "Quero resolver isso agora" +
        "</a>" +
        '<a href="' + item.page + '" class="cr-more">Ver como funciona, passo a passo <span aria-hidden="true">→</span></a>' +
      "</div>";
  }
})();
