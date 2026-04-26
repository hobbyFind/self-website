(function () {
  const { profile, skillGroups, skills, projects, flowDiagrams, experiences, certificates } = window.siteData;

  const qs = (selector, parent = document) => parent.querySelector(selector);
  const qsa = (selector, parent = document) => Array.from(parent.querySelectorAll(selector));

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const revealNode = (node, extraDelay = 0) => {
    if (!node) return;
    if (reducedMotion) {
      node.classList.add('in-view');
      return;
    }

    const ownDelay = Number(node.dataset.revealDelay || 0);
    const total = Math.max(0, ownDelay + extraDelay);
    window.setTimeout(() => node.classList.add('in-view'), total);
  };

  const setProfile = () => {
    qs('[data-bind="role-name"]').textContent = `${profile.role} · ${profile.name}`;
    qs('[data-bind="hero-title"]').textContent = profile.title;
    qs('[data-bind="hero-summary"]').textContent = profile.summary;
    qs('[data-bind="hero-target"]').textContent = profile.target;

    const ctaWrap = qs('[data-bind="hero-ctas"]');
    profile.ctas.forEach((cta, index) => {
      const link = document.createElement('a');
      link.className = 'btn btn-primary reveal-item';
      link.href = cta.href;
      link.dataset.revealDelay = String(430 + index * 90);
      link.textContent = cta.label;
      ctaWrap.appendChild(link);
    });

    const highlightWrap = qs('[data-bind="hero-highlights"]');
    profile.highlights.forEach((item, index) => {
      const card = document.createElement('article');
      card.className = 'stat-card reveal-item';
      card.dataset.revealDelay = String(580 + index * 110);
      card.innerHTML = `<p>${item.label}</p><h3>${item.value}</h3>`;
      highlightWrap.appendChild(card);
    });

    qs('[data-bind="contact-email"]').textContent = `邮箱：${profile.contacts.email}`;
    qs('[data-bind="contact-email"]').setAttribute('href', `mailto:${profile.contacts.email}`);
    qs('[data-bind="contact-github"]').textContent = `GitHub：${profile.contacts.github}`;
    qs('[data-bind="contact-github"]').setAttribute('href', profile.contacts.github);
    qs('[data-bind="contact-wechat"]').textContent = `公众号：${profile.contacts.wechatPublic}`;
    qs('[data-bind="contact-article"]').setAttribute('href', profile.contacts.article);
  };

  const renderSkills = () => {
    const tabWrap = qs('[data-bind="skills-tabs"]');
    const grid = qs('[data-bind="skills-grid"]');
    let activeGroup = skillGroups[0].id;

    const renderCards = () => {
      grid.innerHTML = '';
      const filtered = skills.filter((skill) => skill.group === activeGroup);
      filtered.forEach((skill, index) => {
        const card = document.createElement('article');
        card.className = 'skill-card reveal-item';
        card.dataset.revealDelay = String(index * 65);

        const tags = skill.tags.map((tag) => `<span class="chip">${tag}</span>`).join('');
        const scenarios = skill.scenarios.map((text) => `<li>${text}</li>`).join('');
        const metrics = skill.metrics.map((text) => `<li>${text}</li>`).join('');

        card.innerHTML = `
          <div class="skill-header">
            <div>
              <h3>${skill.title}</h3>
              <p>${skill.summary}</p>
            </div>
            <span class="badge">${skill.level}</span>
          </div>
          <div class="chip-row">${tags}</div>
          <div class="skill-columns">
            <div>
              <h4>真实场景</h4>
              <ul>${scenarios}</ul>
            </div>
            <div>
              <h4>结果指标</h4>
              <ul class="metric-list">${metrics}</ul>
            </div>
          </div>
        `;
        grid.appendChild(card);
      });

      qsa('.reveal-item', grid).forEach((node) => revealNode(node));
    };

    skillGroups.forEach((group, index) => {
      const btn = document.createElement('button');
      btn.className = `tab-btn${index === 0 ? ' active' : ''}`;
      btn.type = 'button';
      btn.textContent = group.label;
      btn.addEventListener('click', () => {
        activeGroup = group.id;
        qsa('.tab-btn', tabWrap).forEach((node) => node.classList.remove('active'));
        btn.classList.add('active');
        renderCards();
      });
      tabWrap.appendChild(btn);
    });

    renderCards();
  };

  const renderProjects = () => {
    const wrap = qs('[data-bind="projects-list"]');
    projects.forEach((project, index) => {
      const article = document.createElement('article');
      article.className = 'project-card reveal-item';
      article.dataset.revealDelay = String(index * 90);

      const stack = project.stack.map((item) => `<span class="chip">${item}</span>`).join('');
      const solution = project.solution.map((item) => `<li>${item}</li>`).join('');
      const outcome = project.outcome.map((item) => `<li>${item}</li>`).join('');

      article.innerHTML = `
        <header>
          <h3>${project.title}</h3>
          <p class="role">角色：${project.role}</p>
          <div class="chip-row">${stack}</div>
        </header>
        <div class="project-grid">
          <div>
            <h4>挑战</h4>
            <p>${project.challenge}</p>
          </div>
          <div>
            <h4>方案</h4>
            <ul>${solution}</ul>
          </div>
          <div>
            <h4>结果</h4>
            <ul class="metric-list">${outcome}</ul>
          </div>
        </div>
      `;

      wrap.appendChild(article);
    });
  };

  const renderFlows = () => {
    const wrap = qs('[data-bind="flow-diagrams"]');

    flowDiagrams.forEach((diagram, blockIndex) => {
      const block = document.createElement('article');
      block.className = 'flow-block reveal-item';
      block.dataset.revealDelay = String(blockIndex * 120);

      const fragments = diagram.nodes
        .map((node, index) => {
          const statusClass = node.status === 'warning' ? 'warning' : node.status === 'success' ? 'success' : 'default';
          const hasNext = index < diagram.nodes.length - 1;

          const connector = hasNext
            ? `<div class="flow-connector" aria-hidden="true">
                 <svg viewBox="0 0 140 56" preserveAspectRatio="none">
                   <path d="M6 46 C 42 8, 96 8, 134 46" />
                 </svg>
               </div>`
            : '';

          return `
            <div class="flow-fragment">
              <div class="flow-node ${statusClass}${statusClass === 'warning' ? ' pulse' : ''}">
                <div class="node-head">
                  <span class="node-light ${statusClass}"></span>
                  <h4>${node.title}</h4>
                </div>
                <p>${node.description}</p>
              </div>
              ${connector}
            </div>
          `;
        })
        .join('');

      const extra =
        diagram.id === 'game-alert'
          ? `
          <div class="alert-extra" id="game-alert-panel">
            <div class="alert-note">
              <h4>告警策略要点</h4>
              <ul>
                <li>存活探针连续失败才升级告警，减少抖动误报</li>
                <li>告警附带服务名、版本、节点与最近变更</li>
                <li>支持自动重试恢复与人工确认双通道</li>
              </ul>
            </div>
            <div class="alert-image-wrap reveal-item" data-reveal-delay="120">
              <h4>钉钉告警模板示例</h4>
              <img src="./public/images/game-alert.png" alt="游戏服钉钉告警模板截图" loading="lazy" />
            </div>
          </div>
        `
          : '';

      block.innerHTML = `
        <header>
          <h3>${diagram.title}</h3>
          <p>${diagram.subtitle}</p>
        </header>
        <div class="flow-line">${fragments}</div>
        ${extra}
      `;

      wrap.appendChild(block);
    });
  };

  const renderExperience = () => {
    const expWrap = qs('[data-bind="experience-list"]');
    const certWrap = qs('[data-bind="cert-list"]');

    experiences.forEach((item, index) => {
      const article = document.createElement('article');
      article.className = 'timeline-item reveal-item';
      article.dataset.revealDelay = String(index * 80);
      article.innerHTML = `<p class="period">${item.period}</p><h4>${item.title}</h4><p>${item.description}</p>`;
      expWrap.appendChild(article);
    });

    certificates.forEach((item, index) => {
      const li = document.createElement('li');
      li.className = 'cert-item reveal-item';
      li.dataset.revealDelay = String(index * 75);
      li.innerHTML = `<h4>${item.name}</h4><p>${item.note}</p>`;
      certWrap.appendChild(li);
    });
  };

  const setupNavHighlight = () => {
    const sections = qsa('main section[id]');
    const navLinks = qsa('[data-nav]');

    const setActiveNav = (id) => {
      navLinks.forEach((link) => {
        const target = (link.getAttribute('href') || '').replace('#', '');
        if (target === id) {
          link.classList.add('active');
        } else {
          link.classList.remove('active');
        }
      });
    };

    navLinks.forEach((link) => {
      link.addEventListener('click', () => {
        const id = (link.getAttribute('href') || '').replace('#', '');
        if (id) {
          setActiveNav(id);
        }
      });
    });

    const applyHashActive = () => {
      const id = (window.location.hash || '').replace('#', '');
      if (id) {
        setActiveNav(id);
      }
    };

    applyHashActive();
    window.addEventListener('hashchange', applyHashActive);

    if (!('IntersectionObserver' in window)) {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];

        if (!visible) return;

        setActiveNav(visible.target.id);
      },
      { threshold: [0.2, 0.45, 0.7], rootMargin: '-110px 0px -48% 0px' },
    );

    sections.forEach((section) => observer.observe(section));
  };

  const setupRevealObserver = () => {
    const nodes = qsa('.reveal-item');

    if (!('IntersectionObserver' in window) || reducedMotion) {
      nodes.forEach((node) => revealNode(node));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            revealNode(entry.target);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15, rootMargin: '0px 0px -8% 0px' },
    );

    nodes.forEach((node) => observer.observe(node));
  };

  const boot = () => {
    setProfile();
    renderSkills();
    renderProjects();
    renderFlows();
    renderExperience();
    setupNavHighlight();
    setupRevealObserver();
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
