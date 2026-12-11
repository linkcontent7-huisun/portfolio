// ===== 설정 =====
const GITHUB_USER = 'linkcontent7-huisun';
const SCROLL_NAV_THRESHOLD = 60;   // 이 값(px) 이상 스크롤하면 네비게이션 배경 변경 (README 명시)
const SCROLL_TOP_THRESHOLD = 300;  // 이 값(px) 이상 스크롤하면 맨 위로 버튼 표시 (README 명시)
const REVEAL_THRESHOLD = 0.2;      // Intersection Observer 임계값 (README 명시)

// ===== DOM 선택 =====
const header = document.getElementById('site-header');
const hamburger = document.getElementById('hamburger');
const navMenu = document.getElementById('nav-menu');
const themeToggle = document.getElementById('theme-toggle');
const scrollTopBtn = document.getElementById('scroll-top');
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
    const targetId = link.getAttribute('href');
    const target = document.querySelector(targetId);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    // 모바일 메뉴가 열려 있었다면 닫기
    navMenu.classList.remove('active');
    hamburger.classList.remove('active');
    hamburger.setAttribute('aria-expanded', 'false');
  });
});

// ===== 3. 다크 모드 (로컬스토리지에 저장) =====
const THEME_KEY = 'portfolio-theme';

const applyTheme = (theme) => {
  document.documentElement.setAttribute('data-theme', theme);
  themeToggle.textContent = theme === 'dark' ? '☀️' : '🌙';
};

const savedTheme = localStorage.getItem(THEME_KEY) || 'light';
applyTheme(savedTheme);

themeToggle.addEventListener('click', () => {
  const current = document.documentElement.getAttribute('data-theme');
  const next = current === 'dark' ? 'light' : 'dark';
  applyTheme(next);
  localStorage.setItem(THEME_KEY, next);
});

// ===== 4. 스크롤 이벤트: 네비게이션 배경 변경 + 맨 위로 버튼 =====
const handleScroll = () => {
  const y = window.scrollY;
  header.classList.toggle('scrolled', y >= SCROLL_NAV_THRESHOLD);
  scrollTopBtn.classList.toggle('show', y >= SCROLL_TOP_THRESHOLD);
};
window.addEventListener('scroll', handleScroll);
handleScroll();

// 맨 위로 버튼
scrollTopBtn.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

// ===== 5. 스크롤 애니메이션 (Intersection Observer) =====
const revealObserver = new IntersectionObserver(
  (entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);   // 한 번 나타나면 계속 보이게
      }
    });
  },
  { threshold: REVEAL_THRESHOLD }
);
revealElements.forEach((el) => revealObserver.observe(el));

// ===== 6. 폼 유효성 검사 =====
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
};

// 입력할 때마다 해당 칸의 에러를 갱신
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

  if (isValid) {
    successMsg.textContent = '메시지가 준비되었습니다. 감사합니다!';   // 실제 전송은 보너스 과제
    contactForm.reset();
  }
});

// ===== 7. GitHub API 연동 (로딩 / 성공 / 에러 / 빈 상태) =====
const escapeHtml = (text) =>
  String(text ?? '').replace(/[&<>"']/g, (ch) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[ch]));

const setStatus = (html) => {
  projectsStatus.innerHTML = html;
};

const renderRepos = (repos) => {
  // filter: 포크한 저장소는 제외
  const ownRepos = repos.filter((repo) => !repo.fork);

  if (ownRepos.length === 0) {
    projectsGrid.innerHTML = '';
    setStatus('표시할 프로젝트가 없습니다.');
    return;
  }

  // map: 저장소 데이터 → HTML 카드 (템플릿 리터럴 + 구조분해 할당)
  projectsGrid.innerHTML = ownRepos
    .map(({ name, html_url, description, language, stargazers_count }) => `
      <article class="card">
        <h4 class="card-title">${escapeHtml(name)}</h4>
        <p class="card-meta">${escapeHtml(language || '언어 정보 없음')} · ⭐ ${stargazers_count}</p>
        <p class="card-desc">${escapeHtml(description || '설명이 없습니다.')}</p>
        <a href="${escapeHtml(html_url)}" class="card-link" target="_blank" rel="noopener">저장소 보기 →</a>
      </article>
    `)
    .join('');

  setStatus('');
};

const renderError = (message) => {
  projectsGrid.innerHTML = '';
  setStatus(`${escapeHtml(message)} <button type="button" class="retry-btn" id="retry-btn">다시 시도</button>`);
  // 재시도 버튼은 방금 만든 요소이므로, 상태 영역에 생성된 뒤에 연결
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

loadProjects();
