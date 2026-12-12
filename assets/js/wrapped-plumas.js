"use strict";

/*
 * =====================================================
 * NOSSO WRAPPED · Bodas de Plumas (6 meses)
 * =====================================================
 * Retrospectiva em telas cheias, no estilo stories.
 * Todo o texto vem do capitulos.json (componente "wrapped").
 *
 * Tipos de tela: capa, numero, texto, artista, top, linha, final.
 * Para testar antes da data: abra o site com ?previa=wrapped
 */

window.criarWrappedPlumas = function (dados, concluir) {
  const DURACAO_PADRAO = 6500;
  const reduzido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const previa = new URLSearchParams(location.search).get("previa") === "wrapped";
  const liberaEm = dados.liberaEm ? new Date(dados.liberaEm) : null;
  const telas = Array.isArray(dados.telas) ? dados.telas : [];
  const CHAVE_VISTO = "rayane-wrapped-plumas-visto";

  const esc = (v) => String(v ?? "")
    .replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;").replaceAll("'", "&#039;");
  const quebras = (v) => esc(v).replaceAll("\n", "<br>");

  const pena = `<svg viewBox="0 0 40 120" aria-hidden="true"><path d="M20 118 C20 80 20 40 21 4" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/><path d="M21 6 C6 22 2 52 8 78 C12 92 17 100 20 104 C24 96 32 82 35 64 C39 40 33 18 21 6 Z" fill="currentColor" opacity=".55"/></svg>`;

  /* ---------- Cartão dentro do capítulo ---------- */

  const el = document.createElement("article");
  el.className = "componente wrapped";
  el.innerHTML = `
    <div class="wrapped__plumas" aria-hidden="true"></div>
    <span class="componente__etiqueta">${esc(dados.etiqueta || "Bodas de plumas")}</span>
    <h3 class="wrapped__titulo">${esc(dados.titulo || "Nosso Wrapped")}</h3>
    <p class="wrapped__subtitulo">${esc(dados.subtitulo || "")}</p>
    <div class="wrapped__espera" hidden>
      <span>Libera em</span>
      <strong class="wrapped__contagem">--</strong>
    </div>
    <button type="button" class="botao wrapped__abrir">Abrir nosso Wrapped</button>
    <p class="wrapped__dica">Toque para avançar · segure para pausar</p>`;

  const plumasCartao = el.querySelector(".wrapped__plumas");
  for (let i = 0; i < 6; i += 1) {
    const p = document.createElement("span");
    p.innerHTML = pena;
    p.style.setProperty("--x", `${8 + i * 16}%`);
    p.style.setProperty("--d", `${i * -1.7}s`);
    plumasCartao.append(p);
  }

  const botaoAbrir = el.querySelector(".wrapped__abrir");
  const espera = el.querySelector(".wrapped__espera");
  const contagem = el.querySelector(".wrapped__contagem");

  function liberado() {
    return previa || !liberaEm || Date.now() >= liberaEm.getTime();
  }

  function atualizarEspera() {
    if (liberado()) {
      espera.hidden = true;
      botaoAbrir.disabled = false;
      botaoAbrir.textContent = localStorage.getItem(CHAVE_VISTO) ? "Ver de novo" : "Abrir nosso Wrapped";
      return true;
    }
    const falta = liberaEm.getTime() - Date.now();
    const d = Math.floor(falta / 86400000);
    const h = Math.floor((falta % 86400000) / 3600000);
    const m = Math.floor((falta % 3600000) / 60000);
    const s = Math.floor((falta % 60000) / 1000);
    contagem.textContent = d > 0
      ? `${d}d ${String(h).padStart(2, "0")}h ${String(m).padStart(2, "0")}min`
      : `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
    espera.hidden = false;
    botaoAbrir.disabled = true;
    botaoAbrir.textContent = "Ainda não, meu amor";
    return false;
  }

  if (!atualizarEspera()) {
    const relogio = setInterval(() => { if (atualizarEspera()) clearInterval(relogio); }, 1000);
  }
  if (localStorage.getItem(CHAVE_VISTO) && liberado()) {
    queueMicrotask(() => concluir(el));
  }

  botaoAbrir.addEventListener("click", () => { if (liberado()) abrir(); });

  /* ---------- Telas ---------- */

  function montarTela(t) {
    const tela = document.createElement("div");
    tela.className = `wr__tela wr__tela--${esc(t.tipo)}`;
    const etiqueta = t.etiqueta ? `<span class="wr__etiqueta wr__entra">${esc(t.etiqueta)}</span>` : "";
    const legenda = t.legenda ? `<p class="wr__legenda wr__entra">${quebras(t.legenda)}</p>` : "";

    switch (t.tipo) {
      case "capa":
        tela.innerHTML = `${etiqueta}
          <h2 class="wr__capa-titulo wr__entra">${quebras(t.titulo)}</h2>
          ${legenda}
          <span class="wr__capa-selo wr__entra">R <i>&amp;</i> J</span>`;
        break;

      case "numero":
        tela.innerHTML = `${etiqueta}
          <strong class="wr__numero wr__entra" data-contar="${Number(t.valor) || 0}">0</strong>
          <span class="wr__unidade wr__entra">${esc(t.unidade)}</span>
          ${t.extra ? `<span class="wr__extra wr__entra">${quebras(t.extra)}</span>` : ""}
          ${legenda}`;
        break;

      case "texto":
        tela.innerHTML = `${etiqueta}
          <strong class="wr__destaque wr__entra">${quebras(t.destaque)}</strong>
          ${legenda}`;
        break;

      case "artista":
        tela.innerHTML = `${etiqueta}
          <div class="wr__disco wr__entra">${t.capa ? `<img src="${esc(t.capa)}" alt="" onerror="this.remove()">` : ""}</div>
          <strong class="wr__artista wr__entra">${esc(t.nome)}</strong>
          <span class="wr__extra wr__entra">${esc(t.extra)}</span>
          ${legenda}`;
        break;

      case "top":
        tela.innerHTML = `${etiqueta}
          <h2 class="wr__top-titulo wr__entra">${esc(t.titulo)}</h2>
          <ol class="wr__top">${(t.musicas || []).map((m, i) => `
            <li class="wr__entra">
              <b>${i + 1}</b>
              <span class="wr__mini">${m.capa ? `<img src="${esc(m.capa)}" alt="" onerror="this.remove()">` : ""}</span>
              <span><strong>${esc(m.titulo)}</strong><small>${esc(m.artista)}</small></span>
            </li>`).join("")}
          </ol>
          ${legenda}`;
        break;

      case "linha":
        tela.innerHTML = `${etiqueta}
          <h2 class="wr__top-titulo wr__entra">${esc(t.titulo)}</h2>
          <ol class="wr__linha">${(t.marcos || []).map((m) => `
            <li class="wr__entra"><time>${esc(m.data)}</time><span>${esc(m.texto)}</span></li>`).join("")}
          </ol>
          ${legenda}`;
        break;

      case "final":
        tela.innerHTML = `
          <div class="wr__cartao wr__entra">
            <div class="wr__cartao-topo"><span>${esc(t.etiqueta)}</span><strong>R <i>&amp;</i> J</strong></div>
            <dl class="wr__resumo">${(t.resumo || []).map((r) => `
              <div><dt>${esc(r.rotulo)}</dt><dd>${esc(r.valor)}</dd></div>`).join("")}
            </dl>
            <p class="wr__cartao-rodape">${esc(t.rodape)}</p>
          </div>
          ${legenda}
          <button type="button" class="botao botao--claro wr__guardar wr__entra">${esc(t.botao || "Guardar")}</button>
          ${t.dica ? `<small class="wr__print wr__entra">${esc(t.dica)}</small>` : ""}`;
        break;

      default:
        tela.innerHTML = `${etiqueta}${legenda}`;
    }

    tela.querySelectorAll(".wr__entra").forEach((n, i) => n.style.setProperty("--i", i));
    return tela;
  }

  function contar(tela) {
    tela.querySelectorAll("[data-contar]").forEach((n) => {
      const alvo = Number(n.dataset.contar);
      const fmt = (v) => Math.round(v).toLocaleString("pt-BR");
      if (reduzido) { n.textContent = fmt(alvo); return; }
      const inicio = performance.now() + 250;
      const dur = 1400;
      (function passo(agora) {
        const p = Math.min(1, Math.max(0, (agora - inicio) / dur));
        n.textContent = fmt(alvo * (1 - Math.pow(1 - p, 3)));
        if (p < 1 && n.isConnected) requestAnimationFrame(passo);
      })(performance.now());
    });
  }

  /* ---------- Visualizador em tela cheia ---------- */

  function abrir() {
    if (!telas.length) return;
    let atual = 0;
    let decorrido = 0;
    let ultimo = 0;
    let pausado = false;
    let quadro = 0;
    let apertou = 0;
    let segurando = false;

    const ov = document.createElement("div");
    ov.className = "wr";
    ov.setAttribute("role", "dialog");
    ov.setAttribute("aria-modal", "true");
    ov.setAttribute("aria-label", dados.titulo || "Nosso Wrapped");
    ov.innerHTML = `
      <div class="wr__fundo" aria-hidden="true"></div>
      <div class="wr__plumas" aria-hidden="true"></div>
      <div class="wr__barras">${telas.map(() => "<span><i></i></span>").join("")}</div>
      <button type="button" class="wr__fechar" aria-label="Fechar">×</button>
      <div class="wr__palco" aria-live="polite"></div>
      <button type="button" class="wr__toque wr__toque--voltar" aria-label="Tela anterior"></button>
      <button type="button" class="wr__toque wr__toque--avancar" aria-label="Próxima tela"></button>`;

    const plumas = ov.querySelector(".wr__plumas");
    for (let i = 0; i < 14; i += 1) {
      const p = document.createElement("span");
      p.innerHTML = pena;
      p.style.setProperty("--x", `${Math.random() * 100}%`);
      p.style.setProperty("--d", `${-Math.random() * 14}s`);
      p.style.setProperty("--t", `${11 + Math.random() * 8}s`);
      p.style.setProperty("--s", `${0.5 + Math.random() * 0.8}`);
      plumas.append(p);
    }

    const palco = ov.querySelector(".wr__palco");
    const barras = [...ov.querySelectorAll(".wr__barras i")];

    function duracao() {
      const t = telas[atual];
      if (t.tipo === "final") return Infinity;
      return Number(t.duracao) || (t.tipo === "top" || t.tipo === "linha" ? 9500 : DURACAO_PADRAO);
    }

    function mostrar(indice) {
      atual = Math.max(0, Math.min(telas.length - 1, indice));
      decorrido = 0;
      const t = telas[atual];
      ov.dataset.tema = t.tema || "roxo";
      barras.forEach((b, i) => { b.style.transform = `scaleX(${i < atual ? 1 : 0})`; });
      const tela = montarTela(t);
      palco.replaceChildren(tela);
      contar(tela);
      const guardar = tela.querySelector(".wr__guardar");
      if (guardar) {
        guardar.addEventListener("click", (e) => {
          e.stopPropagation();
          localStorage.setItem(CHAVE_VISTO, "1");
          concluir(el);
          fechar();
        });
      }
      ov.classList.toggle("wr--final", t.tipo === "final");
    }

    function avancar() {
      if (atual < telas.length - 1) mostrar(atual + 1);
    }

    function ciclo(agora) {
      if (!ultimo) ultimo = agora;
      const dt = agora - ultimo;
      ultimo = agora;
      if (!pausado) {
        decorrido += dt;
        const dur = duracao();
        const p = dur === Infinity ? 1 : Math.min(1, decorrido / dur);
        if (barras[atual]) barras[atual].style.transform = `scaleX(${p})`;
        if (p >= 1 && dur !== Infinity) avancar();
      }
      quadro = requestAnimationFrame(ciclo);
    }

    function pausar(v) {
      pausado = v;
      ov.classList.toggle("wr--pausado", v);
    }

    function fechar() {
      cancelAnimationFrame(quadro);
      document.removeEventListener("keydown", teclas);
      document.removeEventListener("visibilitychange", visibilidade);
      document.body.classList.remove("wr-aberto");
      ov.classList.add("wr--saindo");
      setTimeout(() => ov.remove(), reduzido ? 0 : 450);
      botaoAbrir.textContent = "Ver de novo";
      botaoAbrir.focus({ preventScroll: true });
    }

    function teclas(e) {
      if (e.key === "Escape") fechar();
      else if (e.key === "ArrowRight") avancar();
      else if (e.key === "ArrowLeft") mostrar(atual - 1);
      else if (e.key === " ") { e.preventDefault(); pausar(!pausado); }
    }

    function visibilidade() {
      pausar(document.hidden);
    }

    // Toque curto navega; segurar pausa.
    ov.querySelectorAll(".wr__toque").forEach((zona) => {
      zona.addEventListener("pointerdown", () => {
        apertou = performance.now();
        segurando = false;
        setTimeout(() => {
          if (apertou) { segurando = true; pausar(true); }
        }, 220);
      });
      const soltar = () => {
        if (segurando) pausar(false);
        apertou = 0;
      };
      zona.addEventListener("pointerup", soltar);
      zona.addEventListener("pointercancel", soltar);
      zona.addEventListener("pointerleave", soltar);
      zona.addEventListener("click", () => {
        if (segurando) { segurando = false; return; }
        if (zona.classList.contains("wr__toque--voltar")) mostrar(atual - 1);
        else avancar();
      });
      zona.addEventListener("contextmenu", (e) => e.preventDefault());
    });

    ov.querySelector(".wr__fechar").addEventListener("click", fechar);
    document.addEventListener("keydown", teclas);
    document.addEventListener("visibilitychange", visibilidade);

    document.body.classList.add("wr-aberto");
    document.body.append(ov);
    requestAnimationFrame(() => ov.classList.add("wr--visivel"));
    mostrar(0);
    quadro = requestAnimationFrame(ciclo);
    ov.querySelector(".wr__fechar").focus({ preventScroll: true });
  }

  return el;
};
