// ===== 설정 =====
const GITHUB_USER = 'linkcontent7-huisun';
const CONTACT_EMAIL = 'visitholykorea@gmail.com';  // 공개용 연락 메일
const SCROLL_NAV_THRESHOLD = 60;   // 이 값(px) 이상 스크롤하면 네비게이션 배경 변경 (README 명시)
const SCROLL_TOP_THRESHOLD = 300;  // 이 값(px) 이상 스크롤하면 맨 위로 버튼 표시 (README 명시)
const REVEAL_THRESHOLD = 0.2;      // Intersection Observer 임계값 (README 명시)

// ===== DOM 선택 =====
const header = document.getElementById('site-header');
const hamburger = document.getElementById('hamburger');
const navMenu = document.getElementById('nav-menu');
const themeToggle = document.getElementById('theme-toggle');
const scrollTopBtn = document.getElementById('scroll-top');
const voyageFill = document.getElementById('voyage-fill');
const projectsGrid = document.getElementById('projects-grid');
const projectsStatus = document.getElementById('projects-status');
const contactForm = document.getElementById('contact-form');
const revealElements = document.querySelectorAll('.reveal');
const navLinks = document.querySelectorAll('.nav-link');

// ===== 1. 햄버거 메뉴 토글 =====
hamburger.addEventListener('click', () => {
  const isOpen = navMenu.classList.toggle('active');
  hamburger.classList.toggle('active', isOpen);
  hamburger.setAttribute('aria-expanded', String(isOpen));
  hamburger.setAttribute('aria-label', isOpen ? '메뉴 닫기' : '메뉴 열기');
});

// ===== 2. 부드러운 스크롤 (메뉴 클릭 시 해당 섹션으로 이동) =====
navLinks.forEach((link) => {
  link.addEventListener('click', (event) => {
    event.preventDefault();
    const target = document.querySelector(link.getAttribute('href'));
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    navMenu.classList.remove('active');
    hamburger.classList.remove('active');
    hamburger.setAttribute('aria-expanded', 'false');
  });
});

// ===== 3. 다크 모드 (로컬스토리지에 저장) =====
const THEME_KEY = 'mariners-log-theme';

const applyTheme = (theme) => {
  document.documentElement.setAttribute('data-theme', theme);
  themeToggle.textContent = theme === 'dark' ? 'Light' : 'Dark';
};

applyTheme(localStorage.getItem(THEME_KEY) || 'light');

themeToggle.addEventListener('click', () => {
  const current = document.documentElement.getAttribute('data-theme');
  const next = current === 'dark' ? 'light' : 'dark';
  applyTheme(next);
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

const showFieldError = (key, message) => {
  const { input, error } = fields[key];
  error.textContent = message;
  input.parentElement.classList.toggle('invalid', message !== '');
  input.setAttribute('aria-invalid', message !== '' ? 'true' : 'false');
};

Object.keys(fields).forEach((key) => {
  fields[key].input.addEventListener('input', () => {
    showFieldError(key, validators[key](fields[key].input.value));
  });
});

contactForm.addEventListener('submit', (event) => {
  event.preventDefault();   // 기본 제출 동작 막기

  const successMsg = document.getElementById('form-success');
  successMsg.textContent = '';

  let isValid = true;
  Object.keys(fields).forEach((key) => {
    const message = validators[key](fields[key].input.value);
    showFieldError(key, message);
    if (message !== '') isValid = false;
  });
  if (!isValid) return;

  const { name, email, message } = {
    name: fields.name.input.value.trim(),
    email: fields.email.input.value.trim(),
    message: fields.message.input.value.trim(),
  };
  const subject = encodeURIComponent(`[포트폴리오] ${name}님의 메시지`);
  const body = encodeURIComponent(`${message}\n\n보낸 사람: ${name} (${email})`);
  window.location.href = `mailto:${CONTACT_EMAIL}?subject=${subject}&body=${body}`;

  successMsg.textContent = '메일 앱을 열었습니다. 전송은 메일 앱에서 완료해 주세요.';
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

const GROUP_ORDER = ['A', 'B', 'M', 'E', '기타'];
const groupTitle = (letter) => (letter === '기타' ? '그 밖의 저장소' : `${letter} 프로젝트`);

const repoCard = ({ name, html_url, description, language, stargazers_count }, key) => `
  <article class="look">
    <p class="look-no">${escapeHtml(key)}</p>
    <h3 class="look-title">${escapeHtml(name)}</h3>
    <p class="card-meta">${escapeHtml(language || '언어 정보 없음')} · ★ ${stargazers_count}</p>
    <p class="card-desc">${escapeHtml(description || "설명이 없습니다.")}</p>
    <a href="${escapeHtml(html_url)}" class="look-link" target="_blank" rel="noopener">저장소 →</a>
  </article>
`;

const renderRepos = (repos) => {
  // filter: 포크한 저장소는 제외
  const ownRepos = repos.filter((repo) => !repo.fork);

  if (ownRepos.length === 0) {
    projectsGrid.innerHTML = '';
    setStatus('표시할 프로젝트가 없습니다.');
    return;
  }

  // 코드(A·B·M·E)별로 묶고, 묶음 안에서는 코드 순서로 정렬
  const groups = ownRepos.reduce((acc, repo) => {
    const { letter, key } = getCode(repo);
    (acc[letter] = acc[letter] || []).push({ repo, key });
    return acc;
  }, {});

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
  renderStats(ownRepos);
};

const renderError = (message) => {
  projectsGrid.innerHTML = '';
  setStatus(`${escapeHtml(message)} <button type="button" class="retry-btn" id="retry-btn">다시 시도</button>`);
  document.getElementById('retry-btn').addEventListener('click', loadProjects);
};

async function loadProjects() {
  setStatus('<span class="spinner"></span>프로젝트를 불러오는 중…');
  projectsGrid.innerHTML = '';

  try {
    const response = await fetch(`https://api.github.com/users/${GITHUB_USER}/repos?sort=updated&per_page=100`);

    if (response.status === 403) {
      throw new Error('GitHub 요청 한도에 걸렸습니다. 잠시 뒤 다시 시도해 주세요. 프로젝트를 불러올 수 없습니다.');
    }
    if (!response.ok) {
      throw new Error(`프로젝트를 불러올 수 없습니다. (오류 코드 ${response.status})`);
    }

    const repos = await response.json();
    renderRepos(repos);
  } catch (error) {
    renderError(error.message);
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

loadProjects();
