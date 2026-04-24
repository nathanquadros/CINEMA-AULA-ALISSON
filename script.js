/**
 * CineVault — script.js
 * Funcionalidades:
 *  1. Sistema de "Curtir" com contadores persistidos no localStorage
 *  2. Modal "Ver mais" com detalhes do filme
 *  3. Validação e envio do formulário de contato
 *  4. Animações de entrada dos cards via IntersectionObserver
 */

// ═══════════════════════════════════════════════════════════════
//  DADOS DOS FILMES (usados pelo modal)
// ═══════════════════════════════════════════════════════════════
const movieData = {
  1: {
    title:    'O Poderoso Chefão',
    year:     '1972',
    genre:    'Crime · Drama',
    overview: 'A saga épica de uma família da máfia italiana. Vito Corleone, o patriarca envelhecido, transfere o controle de seu império criminoso para o filho relutante Michael — desencadeando uma jornada de poder, lealdade e tragédia que definiu gerações de cinema.',
    poster:   'https://image.tmdb.org/t/p/w500/oU7Oq2kFAAlGqbU4VoAE36g4hoI.jpg',
  },
  2: {
    title:    'Clube da Luta',
    year:     '1999',
    genre:    'Thriller · Drama',
    overview: 'Um executivo insatisfeito com sua vida vazia encontra no carismático Tyler Durden uma saída radical: um clube de luta secreto que evolui para algo muito mais sombrio e perturbador. David Fincher no auge do seu cinema perturbador.',
    poster:   'https://image.tmdb.org/t/p/w500/f89U3ADr1oiB1s9GkdPOEpXUk5H.jpg',
  },
  3: {
    title:    'Pulp Fiction',
    year:     '1994',
    genre:    'Crime · Thriller',
    overview: 'Histórias interligadas de dois assassinos, um boxeador, um gângster e sua esposa se entrelaçam num balé violento e absurdamente engraçado pelo submundo de Los Angeles. Tarantino redefinindo o cinema independente.',
    poster:   'https://image.tmdb.org/t/p/w500/gEU2QniE6E77NI6lCU6MxlNBvIE.jpg',
  },
  4: {
    title:    'Interstellar',
    year:     '2014',
    genre:    'Sci-Fi · Drama',
    overview: 'Com a Terra agonizando, um ex-piloto da NASA lidera uma missão desesperada através de um buraco de minhoca em busca de um novo lar para a humanidade — enquanto o tempo se dilata e o amor desafia as leis da física.',
    poster:   'https://image.tmdb.org/t/p/w500/1hRoyzDtpgMU7Dz4JF22RANzQO7.jpg',
  },
  5: {
    title:    'O Cavaleiro das Trevas',
    year:     '2008',
    genre:    'Ação · Crime',
    overview: 'Batman, o comissário Gordon e o promotor Harvey Dent formam uma aliança para acabar com o crime em Gotham — até que o Coringa surge como uma força do caos puro, testando os limites morais de cada herói.',
    poster:   'https://image.tmdb.org/t/p/w500/q6y0Go1tsGEsmtFryDOJo3dEmqu.jpg',
  },
  6: {
    title:    'Parasita',
    year:     '2019',
    genre:    'Thriller · Drama',
    overview: 'A família Kim — toda desempregada — vai gradualmente infiltrando-se na abastada família Park. O que começa como uma farsa inteligente descamba em violência e revelações chocantes sobre a divisão de classes na Coreia do Sul.',
    poster:   'https://image.tmdb.org/t/p/w500/rCzpDGLbOoPwLjy3OAm5NUPOTrC.jpg',
  },
};

// ═══════════════════════════════════════════════════════════════
//  UTILITÁRIOS
// ═══════════════════════════════════════════════════════════════

/** Lê os likes salvos no localStorage */
function getLikes() {
  try {
    return JSON.parse(localStorage.getItem('cinevault_likes') || '{}');
  } catch {
    return {};
  }
}

/** Salva os likes no localStorage */
function saveLikes(likes) {
  localStorage.setItem('cinevault_likes', JSON.stringify(likes));
}

// ═══════════════════════════════════════════════════════════════
//  SISTEMA DE CURTIR
// ═══════════════════════════════════════════════════════════════
function initLikes() {
  const likeButtons = document.querySelectorAll('.btn-like');
  if (!likeButtons.length) return;

  const likes = getLikes();

  // Aplica estado salvo ao carregar a página
  likeButtons.forEach(btn => {
    const id = btn.dataset.id;
    const count = likes[id] || 0;
    const countEl = btn.querySelector('.like-count');

    countEl.textContent = count;
    if (count > 0) btn.classList.add('liked');
  });

  // Adiciona listener de clique
  likeButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const id  = btn.dataset.id;
      const likes = getLikes();

      // Alterna: se já está curtido, descurtir; senão, curtir
      if (btn.classList.contains('liked')) {
        likes[id] = Math.max(0, (likes[id] || 1) - 1);
        btn.classList.remove('liked');
      } else {
        likes[id] = (likes[id] || 0) + 1;
        btn.classList.add('liked');
      }

      // Atualiza contador na tela
      btn.querySelector('.like-count').textContent = likes[id];

      // Feedback visual: pulso
      btn.querySelector('.like-icon').animate(
        [{ transform: 'scale(1)' }, { transform: 'scale(1.5)' }, { transform: 'scale(1)' }],
        { duration: 300, easing: 'ease-out' }
      );

      saveLikes(likes);
    });
  });
}

// ═══════════════════════════════════════════════════════════════
//  MODAL "VER MAIS"
// ═══════════════════════════════════════════════════════════════
function initModal() {
  const backdrop   = document.getElementById('modalBackdrop');
  const closeBtn   = document.getElementById('modalClose');
  const detailBtns = document.querySelectorAll('.btn-detail');

  if (!backdrop || !detailBtns.length) return;

  /** Abre o modal com os dados do filme escolhido */
  function openModal(id) {
    const film = movieData[id];
    if (!film) return;

    document.getElementById('modalPoster').src    = film.poster;
    document.getElementById('modalPoster').alt    = `Pôster de ${film.title}`;
    document.getElementById('modalTitle').textContent    = film.title;
    document.getElementById('modalMeta').textContent     = `${film.year} · ${film.genre}`;
    document.getElementById('modalOverview').textContent = film.overview;
    document.getElementById('modalSearchLink').href =
      `https://www.google.com/search?q=${encodeURIComponent(film.title + ' filme')}`;

    backdrop.hidden = false;
    document.body.style.overflow = 'hidden'; // bloqueia scroll do fundo
    closeBtn.focus();
  }

  /** Fecha o modal */
  function closeModal() {
    backdrop.hidden = true;
    document.body.style.overflow = '';
  }

  // Botões "Ver mais" de cada card
  detailBtns.forEach(btn => {
    btn.addEventListener('click', () => openModal(btn.dataset.id));
  });

  // Botão fechar
  closeBtn.addEventListener('click', closeModal);

  // Clique no backdrop (fora do modal) fecha
  backdrop.addEventListener('click', e => {
    if (e.target === backdrop) closeModal();
  });

  // Tecla Escape fecha
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && !backdrop.hidden) closeModal();
  });
}

// ═══════════════════════════════════════════════════════════════
//  ANIMAÇÃO DE ENTRADA DOS CARDS (IntersectionObserver)
// ═══════════════════════════════════════════════════════════════
function initCardAnimations() {
  const cards = document.querySelectorAll('.movie-card');
  if (!cards.length) return;

  // Se o browser não suportar IntersectionObserver, mostra tudo
  if (!('IntersectionObserver' in window)) {
    cards.forEach(c => c.style.opacity = '1');
    return;
  }

  // Cards começam invisíveis (a animação CSS cuida do resto)
  // O observer só serve para re-triggerar se o card entrar na tela depois do load
  const observer = new IntersectionObserver(
    entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.style.animationPlayState = 'running';
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.1 }
  );

  cards.forEach(card => {
    card.style.animationPlayState = 'paused';
    observer.observe(card);
  });
}

// ═══════════════════════════════════════════════════════════════
//  FORMULÁRIO DE CONTATO
// ═══════════════════════════════════════════════════════════════
function initContactForm() {
  const form           = document.getElementById('contactForm');
  const successMessage = document.getElementById('successMessage');
  const btnBack        = document.getElementById('btnBack');

  if (!form) return; // não estamos na página de contato

  // Validações simples
  function validateField(id, errorId, checkFn, msg) {
    const input    = document.getElementById(id);
    const errorEl  = document.getElementById(errorId);
    const valid    = checkFn(input.value.trim());

    if (!valid) {
      input.classList.add('error');
      errorEl.textContent = msg;
    } else {
      input.classList.remove('error');
      errorEl.textContent = '';
    }
    return valid;
  }

  function isValidEmail(v) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
  }

  // Validação em tempo real ao sair do campo
  document.getElementById('nome')?.addEventListener('blur', () => {
    validateField('nome', 'nomeError', v => v.length >= 2, 'Por favor, informe seu nome.');
  });
  document.getElementById('email')?.addEventListener('blur', () => {
    validateField('email', 'emailError', isValidEmail, 'Insira um e-mail válido.');
  });
  document.getElementById('mensagem')?.addEventListener('blur', () => {
    validateField('mensagem', 'mensagemError', v => v.length >= 10, 'A mensagem precisa ter pelo menos 10 caracteres.');
  });

  // Envio do formulário
  form.addEventListener('submit', e => {
    e.preventDefault(); // impede envio real (sem backend)

    const nomeOk     = validateField('nome',     'nomeError',     v => v.length >= 2,   'Por favor, informe seu nome.');
    const emailOk    = validateField('email',    'emailError',    isValidEmail,          'Insira um e-mail válido.');
    const mensagemOk = validateField('mensagem', 'mensagemError', v => v.length >= 10,   'A mensagem precisa ter pelo menos 10 caracteres.');

    if (!nomeOk || !emailOk || !mensagemOk) return;

    // Simula envio com delay (como se fosse uma requisição)
    const btnSubmit = document.getElementById('btnSubmit');
    btnSubmit.disabled = true;
    btnSubmit.querySelector('.btn-text').textContent = 'Enviando…';

    setTimeout(() => {
      // Oculta formulário e exibe mensagem de sucesso
      form.hidden = true;
      successMessage.hidden = false;
    }, 1200);
  });

  // Botão "Enviar outra mensagem" — reseta tudo
  btnBack?.addEventListener('click', () => {
    form.reset();

    // Remove classes de erro
    form.querySelectorAll('.form-input').forEach(i => i.classList.remove('error'));
    form.querySelectorAll('.form-error').forEach(e => e.textContent = '');

    // Reabilita botão
    const btnSubmit = document.getElementById('btnSubmit');
    if (btnSubmit) {
      btnSubmit.disabled = false;
      btnSubmit.querySelector('.btn-text').textContent = 'Enviar Mensagem';
    }

    successMessage.hidden = true;
    form.hidden = false;
  });
}

// ═══════════════════════════════════════════════════════════════
//  INICIALIZAÇÃO
// ═══════════════════════════════════════════════════════════════
document.addEventListener('DOMContentLoaded', () => {
  initLikes();
  initModal();
  initCardAnimations();
  initContactForm();
});
