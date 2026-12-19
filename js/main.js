// ===== 설정 =====
const GITHUB_USER = 'linkcontent7-huisun';
const CONTACT_EMAIL = 'visitholykorea@gmail.com';  // 공개용 연락 메일
const SCROLL_NAV_THRESHOLD = 60;   // 이 값(px) 이상 스크롤하면 네비게이션 배경 변경 (README 명시)
const SCROLL_TOP_THRESHOLD = 300;  // 이 값(px) 이상 스크롤하면 맨 위로 버튼 표시 (README 명시)
const REVEAL_THRESHOLD = 0.2;      // Intersection Observer 임계값 (README 명시)
const THEME_KEY = 'mariners-log-theme';

// ===== DOM 선택 =====
const header = document.getElementById('site-header');
const hamburger = document.getElementById('hamburger');
const navMenu = document.getElementById('nav-menu');
const themeToggle = document.getElementById('theme-toggle');
const scrollTopBtn = document.getElementById('scroll-top');
const voyageFill = document.getElementById('voyage-fill');
const projectsGrid = document.getElementById('projects-grid');
const projectsStatus = document.getElementById('projects-status');
const reposFold = document.getElementById('repos-fold');     // 저장소 카드를 접어 두는 <details>
const reposCount = document.getElementById('repos-count');
const contactForm = document.getElementById('contact-form');
const revealElements = document.querySelectorAll('.reveal');
const navLinks = document.querySelectorAll('.nav-link');

// ===== 0. 상태(STATE): 화면에 보이는 값은 모두 이 객체 한 곳에서 관리 =====
// 흐름: 이벤트 → setState(patch)로 상태 변경 → 바뀐 항목의 render 함수만 DOM 갱신
// 이벤트 핸들러는 DOM을 직접 고치지 않고 상태만 바꾼다. 그래서 "지금 화면이 왜 이런지"를 state 하나로 설명할 수 있다.
const state = {
  menuOpen: false,                                              // 햄버거 메뉴 열림 여부
  theme: localStorage.getItem(THEME_KEY) || 'light',            // 'light' | 'dark' (저장된 값으로 복원)
  projects: { status: 'loading', repos: [], message: '' },      // 'loading' | 'success' | 'empty' | 'error'
  form: { errors: { name: '', email: '', message: '' }, success: '' },
};

function renderMenu() {
  navMenu.classList.toggle('active', state.menuOpen);
  hamburger.classList.toggle('active', state.menuOpen);
  hamburger.setAttribute('aria-expanded', String(state.menuOpen));
  hamburger.setAttribute('aria-label', state.menuOpen ? '메뉴 닫기' : '메뉴 열기');
}

function renderTheme() {
  document.documentElement.setAttribute('data-theme', state.theme);   // CSS 변수 세트가 통째로 바뀜
  themeToggle.textContent = state.theme === 'dark' ? 'Light' : 'Dark';
}

const renderers = { menuOpen: renderMenu, theme: renderTheme, projects: renderProjects, form: renderForm };

const setState = (patch) => {
  Object.assign(state, patch);                                   // 1) 상태 변경
  Object.keys(patch).forEach((key) => renderers[key]());         // 2) 바뀐 항목만 화면 갱신
};

// ===== 1. 햄버거 메뉴 토글 (상태: menuOpen) =====
// addEventListener를 쓰는 이유: HTML(구조)과 JS(동작)를 분리하고, 한 요소에 여러 핸들러를 붙일 수 있으며 onclick 속성보다 유지보수가 쉽다.
hamburger.addEventListener('click', () => {
  setState({ menuOpen: !state.menuOpen });
});

// ===== 2. 부드러운 스크롤 (메뉴 클릭 시 해당 섹션으로 이동) =====
navLinks.forEach((link) => {
  link.addEventListener('click', (event) => {
    event.preventDefault();
    const target = document.querySelector(link.getAttribute('href'));
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    setState({ menuOpen: false });
  });
});

// ===== 3. 다크 모드 (상태: theme, 로컬스토리지에 저장) =====
// 클릭 시: 상태 변경 → 화면 갱신 → 저장 / 새로고침 시: state.theme가 저장된 값으로 시작
themeToggle.addEventListener('click', () => {
  const next = state.theme === 'dark' ? 'light' : 'dark';
  setState({ theme: next });
  localStorage.setItem(THEME_KEY, next);
});

// ===== 4. 스크롤: 진행 바 + 네비 배경 + 맨 위로 버튼 =====
const handleScroll = () => {
  const y = window.scrollY;
  const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
  const progress = maxScroll > 0 ? (y / maxScroll) * 100 : 0;

  voyageFill.value = progress;   // progress 요소: 인라인 스타일 없이 값만 바꿈
  header.classList.toggle('scrolled', y >= SCROLL_NAV_THRESHOLD);
  scrollTopBtn.classList.toggle('show', y >= SCROLL_TOP_THRESHOLD);
};
window.addEventListener('scroll', handleScroll);
handleScroll();

scrollTopBtn.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

// ===== 5. 스크롤 애니메이션 (Intersection Observer) =====
const revealObserver = new IntersectionObserver(
  (entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  },
  { threshold: REVEAL_THRESHOLD }
);
revealElements.forEach((el) => revealObserver.observe(el));

// ===== 6. 폼 유효성 검사 + 메일 앱 열기 =====
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const fields = {
  name: { input: document.getElementById('name'), error: document.getElementById('name-error') },
  email: { input: document.getElementById('email'), error: document.getElementById('email-error') },
  message: { input: document.getElementById('message'), error: document.getElementById('message-error') },
};

const validators = {
  name: (value) => (value.trim() === '' ? '이름을 입력해 주세요.' : ''),
  email: (value) => {
    if (value.trim() === '') return '이메일을 입력해 주세요.';
    if (!EMAIL_PATTERN.test(value.trim())) return '이메일 형식이 올바르지 않습니다.';
    return '';
  },
  message: (value) => (value.trim() === '' ? '메시지를 입력해 주세요.' : ''),
};

// 상태(state.form)가 바뀌면 입력칸 근처 오류 메시지와 성공 메시지를 한꺼번에 다시 그린다
function renderForm() {
  Object.keys(fields).forEach((key) => {
    const { input, error } = fields[key];
    const message = state.form.errors[key];
    error.textContent = message;
    input.parentElement.classList.toggle('invalid', message !== '');
    input.setAttribute('aria-invalid', message !== '' ? 'true' : 'false');
  });
  document.getElementById('form-success').textContent = state.form.success;
}

// 입력 중(input 이벤트): 그 칸의 오류만 실시간으로 갱신 → 고치는 즉시 오류가 사라진다
Object.keys(fields).forEach((key) => {
  fields[key].input.addEventListener('input', () => {
    const message = validators[key](fields[key].input.value);
    setState({ form: { errors: { ...state.form.errors, [key]: message }, success: '' } });
  });
});

// 제출(submit 이벤트): 세 칸 전체를 한 번에 검증 → 하나라도 틀리면 전송하지 않음
contactForm.addEventListener('submit', (event) => {
  event.preventDefault();   // 기본 제출 동작 막기

  const errors = Object.fromEntries(
    Object.keys(fields).map((key) => [key, validators[key](fields[key].input.value)])
  );
  setState({ form: { errors, success: '' } });
  if (Object.values(errors).some((message) => message !== '')) return;

  const { name, email, message } = {
    name: fields.name.input.value.trim(),
    email: fields.email.input.value.trim(),
    message: fields.message.input.value.trim(),
  };
  const subject = encodeURIComponent(`[포트폴리오] ${name}님의 메시지`);
  const body = encodeURIComponent(`${message}\n\n보낸 사람: ${name} (${email})`);
  window.location.href = `mailto:${CONTACT_EMAIL}?subject=${subject}&body=${body}`;

  setState({ form: { errors: { name: '', email: '', message: '' }, success: '메일 앱을 열었습니다. 전송은 메일 앱에서 완료해 주세요.' } });
  contactForm.reset();
});

// ===== 7. GitHub API 연동 (로딩 / 성공 / 에러 / 빈 상태) =====
const escapeHtml = (text) =>
  String(text ?? '').replace(/[&<>"']/g, (ch) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[ch]));

const setStatus = (html) => {
  projectsStatus.innerHTML = html;
};

// 과정 코드 뽑기: 이름(codyssey_A1-1, A2-1-5teamPJ …) → 없으면 설명의 "(코디세이 M1-2)"에서
const getCode = ({ name, description }) => {
  const match = name.match(/(?<![A-Za-z])([ABEM])(\d)-(\d)/) || (description || '').match(/코디세이 ([ABEM])(\d)-(\d)/);
  return match ? { letter: match[1], key: `${match[1]}${match[2]}-${match[3]}` } : { letter: '기타', key: name };
};

// 포트폴리오에 보이지 않게 할 저장소 이름
const HIDDEN_REPOS = ['codyssey_A2-2', 'codyssey_A2-3'];
const GROUP_ORDER = ['A', 'B', 'M', 'E', '기타'];
const groupTitle = (letter) => (letter === '기타' ? '그 밖의 저장소' : `${letter} 프로젝트`);

const repoCard = ({ name, html_url, description, language, stargazers_count }, key) => `
  <article class="look">
    <p class="look-no">${escapeHtml(key)}</p>
    <h3 class="look-title">${escapeHtml(name)}</h3>
    <p class="card-meta"><span>${escapeHtml(language || '언어 정보 없음')}</span><span>★ ${stargazers_count}</span></p>
    <p class="card-desc">${escapeHtml(description || "설명이 없습니다.")}</p>
    <a href="${escapeHtml(html_url)}" class="look-link" target="_blank" rel="noopener">저장소</a>
  </article>
`;

// 성공 상태: 저장소(내 것만, 비어 있지 않음)를 코드별로 묶어 카드로 그린다
const renderRepos = (ownRepos) => {
  // [reduce] 코드(A·B·M·E)별로 묶고, 묶음 안에서는 코드 순서로 정렬
  const groups = ownRepos.reduce((acc, repo) => {
    const { letter, key } = getCode(repo);
    (acc[letter] = acc[letter] || []).push({ repo, key });
    return acc;
  }, {});

  // [filter] 저장소가 있는 묶음만 → [map] 묶음마다 카드 HTML 문자열 → join으로 한 덩어리로 렌더
  projectsGrid.innerHTML = GROUP_ORDER
    .filter((letter) => groups[letter])
    .map((letter) => {
      const cards = groups[letter]
        .sort((a, b) => a.key.localeCompare(b.key, 'en', { numeric: true }))
        .map(({ repo, key }) => repoCard(repo, letter === '기타' ? 'GitHub' : key))
        .join('');
      return `<h4 class="group-title">${groupTitle(letter)}</h4>${cards}`;
    })
    .join('');

  setStatus('');
  reposCount.textContent = `${ownRepos.length}개`;
  reposFold.hidden = false;   // 성공했을 때만 접이식 목록을 보여 준다
  renderStats(ownRepos);
};

// 상태(state.projects.status)에 따라 Projects 영역을 통째로 바꿔 그린다
function renderProjects() {
  const { status, repos, message } = state.projects;
  if (status === 'loading') {
    reposFold.hidden = true;
    projectsGrid.innerHTML = '';
    setStatus('<span class="spinner"></span>프로젝트를 불러오는 중…');
  } else if (status === 'error') {
    reposFold.hidden = true;
    projectsGrid.innerHTML = '';
    setStatus(`${escapeHtml(message)} <button type="button" class="retry-btn">다시 시도</button>`);
  } else if (status === 'empty') {
    reposFold.hidden = true;
    projectsGrid.innerHTML = '';
    setStatus('표시할 프로젝트가 없습니다.');
  } else {
    renderRepos(repos);
  }
}

// 이벤트 위임: 「다시 시도」 버튼은 화면을 다시 그릴 때마다 새로 만들어지므로, 버튼마다 핸들러를 붙이지 않고 부모에 한 번만 붙인다
projectsStatus.addEventListener('click', (event) => {
  if (event.target.closest('.retry-btn')) loadProjects();
});

async function loadProjects() {
  setState({ projects: { status: 'loading', repos: [], message: '' } });

  try {
    // [정상 흐름] fetch → response.ok → json() → 포크 제외 → success 또는 empty
    // [예외 흐름] 403(요청 한도)·그 밖의 오류 코드는 Error를 던져 catch로 보내고, 네트워크 오류도 같은 catch로 간다
    const response = await fetch(`https://api.github.com/users/${GITHUB_USER}/repos?sort=updated&per_page=100`);

    if (response.status === 403) {
      throw new Error('GitHub 요청 한도에 걸렸습니다. 잠시 뒤 다시 시도해 주세요. 프로젝트를 불러올 수 없습니다.');
    }
    if (!response.ok) {
      throw new Error(`프로젝트를 불러올 수 없습니다. (오류 코드 ${response.status})`);
    }

    const repos = await response.json();
    // filter: 포크한 저장소와 숨기기로 한 저장소는 제외
    const ownRepos = repos.filter((repo) => !repo.fork && !HIDDEN_REPOS.includes(repo.name));
    setState({ projects: { status: ownRepos.length === 0 ? 'empty' : 'success', repos: ownRepos, message: '' } });
  } catch (error) {
    setState({ projects: { status: 'error', repos: [], message: error.message } });
  }
}

// ===== 8. 숫자로 보기 (GitHub 실제 값) — 카운터 + 막대 애니메이션 =====
const statsCard = document.getElementById('stats-card');
const langBars = document.getElementById('lang-bars');
const countEls = { repos: document.getElementById('stat-repos'), stars: document.getElementById('stat-stars'), langs: document.getElementById('stat-langs') };
let statsRevealed = false;
let statsTarget = { repos: 0, stars: 0, langs: 0, bars: [] };

const animateCount = (el, target, duration = 1400) => {
  const start = performance.now();
  const step = (now) => {
    const t = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - t, 3);            // 처음 빠르고 끝에서 느려지는 움직임
    el.textContent = Math.round(target * eased).toLocaleString('ko-KR');
    if (t < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
};

// progress 요소의 value를 시간에 따라 바꿔 막대를 차오르게 함 (인라인 스타일 없음)
const animateValue = (el, target, duration, delay = 0) => {
  setTimeout(() => {
    const start = performance.now();
    const step = (now) => {
      const t = Math.min((now - start) / duration, 1);
      el.value = target * (1 - Math.pow(1 - t, 3));
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, delay);
};

const playStats = () => {
  if (statsRevealed) return;
  statsRevealed = true;
  animateCount(countEls.repos, statsTarget.repos);
  animateCount(countEls.stars, statsTarget.stars);
  animateCount(countEls.langs, statsTarget.langs);
  document.querySelectorAll('.lang-fill').forEach((bar, i) => {
    animateValue(bar, Number(bar.dataset.pct), 1200, i * 80);   // 막대가 0에서 목표값까지 차오름
  });
};

const renderStats = (repos) => {
  const repoCount = repos.length;
  const starSum = repos.reduce((sum, repo) => sum + (repo.stargazers_count || 0), 0);

  // reduce: 언어별 저장소 개수 세기
  const byLang = repos.reduce((acc, { language }) => {
    const key = language || '기타';
    acc[key] = (acc[key] || 0) + 1;
    return acc;
  }, {});
  const entries = Object.entries(byLang).sort((a, b) => b[1] - a[1]);
  const bars = entries.map(([lang, n]) => ({ lang, pct: Math.round((n / repoCount) * 100) }));

  statsTarget = { repos: repoCount, stars: starSum, langs: entries.length, bars };

  langBars.innerHTML = bars.map(({ lang, pct }, i) => `
    <li class="lang-row">
      <span class="lang-name">${escapeHtml(lang)}</span>
      <progress class="lang-fill" max="100" value="0" data-pct="${pct}"></progress>
      <span class="lang-pct">${pct}%</span>
    </li>`).join('');

  // 카드가 화면에 들어오면 한 번만 재생
  if (statsCard) {
    const obs = new IntersectionObserver((entries2, o) => {
      if (entries2[0].isIntersecting) { playStats(); o.disconnect(); }
    }, { threshold: REVEAL_THRESHOLD });
    obs.observe(statsCard);
  }
};

renderTheme();   // 저장된 테마를 첫 화면에 바로 적용
loadProjects();
