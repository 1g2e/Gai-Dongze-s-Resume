/* ============================================================
   主逻辑：渲染 + 动效 + 交互
   ============================================================ */
(function () {
  "use strict";

  /* ---------- 工具 ---------- */
  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => Array.from(document.querySelectorAll(sel));
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  }[c]));

  /* ============================================================
     1. 渲染机器人项目卡片
     ============================================================ */
  function renderProjects() {
    const grid = $("#projects-grid");
    if (!grid) return;
    grid.innerHTML = PROJECTS.map((p, i) => {
      const tech = (p.tech || []).map((t) => `<span class="meta-chip">${esc(t)}</span>`).join("");
      const thumb = p.thumb
        ? `<img src="${esc(p.thumb)}" alt="${esc(p.title)}" loading="lazy" />`
        : `<div class="thumb-placeholder"><span class="ph-icon">${p.icon || "🤖"}</span><span class="ph-text">IMAGE PLACEHOLDER</span></div>`;
      return `
        <article class="project-card reveal" data-id="${esc(p.id)}" data-delay="${i % 3}">
          <div class="project-thumb">${thumb}</div>
          <span class="project-date">${esc(p.time)}</span>
          <h3 class="project-title">${esc(p.title)}</h3>
          <p class="project-desc">${esc(p.desc)}</p>
          <div class="project-meta">${tech}</div>
          <span class="project-more">查看详情 <span class="arrow">→</span></span>
        </article>`;
    }).join("");

    // 绑定点击打开详情
    $$(".project-card").forEach((card) => {
      card.addEventListener("click", () => {
        const id = card.dataset.id;
        const p = PROJECTS.find((x) => x.id === id);
        if (p) openProjectModal(p);
      });
    });
  }

  /* ============================================================
     2. 渲染简历
     ============================================================ */
  function renderList(el, items) {
    el.innerHTML = items.map((it) => `
      <div class="resume-item">
        <div class="resume-item-head">
          <span class="resume-item-title">${esc(it.title)}${it.placeholder ? '<span class="placeholder-note">待补充</span>' : ""}</span>
          <span class="resume-item-time">${esc(it.time || "")}</span>
        </div>
        ${it.sub ? `<div class="resume-item-sub">${esc(it.sub)}</div>` : ""}
        ${it.desc ? `<p class="resume-item-desc">${esc(it.desc)}</p>` : ""}
      </div>`).join("");
  }

  function renderResume() {
    renderList($("#resume-education-list"), EDUCATION);
    renderList($("#resume-experience-list"), EXPERIENCE);
    renderList($("#resume-awards-list"), AWARDS);

    const skillsEl = $("#resume-skills-list");
    skillsEl.innerHTML = SKILLS.map((s) => `
      <div class="skill-row">
        <div class="skill-head">
          <span class="skill-name">${esc(s.name)}</span>
          <span class="skill-level">${s.level}%</span>
        </div>
        <div class="skill-bar"><div class="skill-bar-fill" data-level="${s.level}"></div></div>
      </div>`).join("");

    // 语言能力
    if (typeof LANGUAGES !== "undefined" && LANGUAGES.length) {
      const langBlock = document.createElement("div");
      langBlock.className = "resume-block reveal";
      langBlock.innerHTML = `
        <h3 class="resume-h"><span class="icon">🌐</span>语言能力</h3>
        <div class="resume-items">${LANGUAGES.map((l) => `
          <div class="resume-item">
            <div class="resume-item-head">
              <span class="resume-item-title">${esc(l.name)}</span>
            </div>
            <p class="resume-item-desc">${esc(l.detail)}</p>
          </div>`).join("")}</div>`;
      skillsEl.parentElement.appendChild(langBlock);
    }
  }

  /* ============================================================
     3. 渲染研究兴趣
     ============================================================ */
  function renderResearch() {
    const grid = $("#research-grid");
    if (!grid) return;
    grid.innerHTML = RESEARCH.map((r, i) => `
      <div class="research-card reveal" data-delay="${i % 4}">
        <span class="research-icon">${r.icon}</span>
        <h3 class="research-name">${esc(r.name)}</h3>
        <p class="research-desc">${esc(r.desc)}</p>
      </div>`).join("");

    if (RESEARCH_STATEMENT) {
      $(".statement-text").textContent = RESEARCH_STATEMENT;
    }
  }

  /* ============================================================
     4. 项目详情弹窗
     ============================================================ */
  function openProjectModal(p) {
    const body = $("#modal-body");
    const results = (p.results || []).map((r) => `<li>${esc(r)}</li>`).join("");
    const tech = (p.tech || []).map((t) => `<span class="meta-chip">${esc(t)}</span>`).join("");
    const links = (p.links || []).map((l) => `<a class="btn btn-ghost" href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.label)} ↗</a>`).join("");
    const thumb = p.thumb
      ? `<img src="${esc(p.thumb)}" alt="${esc(p.title)}" />`
      : `<div class="thumb-placeholder"><span class="ph-icon">${p.icon || "🤖"}</span><span class="ph-text">IMAGE PLACEHOLDER</span></div>`;

    body.innerHTML = `
      <div class="modal-thumb">${thumb}</div>
      <span class="project-date">${esc(p.time)}</span>
      <h3>${esc(p.title)}</h3>
      <p class="project-desc">${esc(p.desc)}</p>
      <div class="modal-section">
        <h4>关键技术</h4>
        <div class="project-meta">${tech}</div>
      </div>
      <div class="modal-section">
        <h4>我的职责</h4>
        <p>${esc(p.role)}</p>
      </div>
      <div class="modal-section">
        <h4>成果展示</h4>
        <ul>${results}</ul>
      </div>
      ${links ? `<div class="modal-links">${links}</div>` : ""}
    `;

    openModal("#project-modal");
  }

  /* ============================================================
     5. 简历预览弹窗
     ============================================================ */
  function buildResumeDoc() {
    const edu = EDUCATION.map((e) => `
      <div class="resume-item">
        <div class="resume-item-head">
          <span class="resume-item-title">${esc(e.title)}${e.placeholder ? '<span class="placeholder-note">待补充</span>' : ""}</span>
          <span class="resume-item-time">${esc(e.time || "")}</span>
        </div>
        ${e.sub ? `<div class="resume-item-sub">${esc(e.sub)}</div>` : ""}
        ${e.desc ? `<p class="resume-item-desc">${esc(e.desc)}</p>` : ""}
      </div>`).join("");

    const exp = EXPERIENCE.map((e) => `
      <div class="resume-item">
        <div class="resume-item-head">
          <span class="resume-item-title">${esc(e.title)}${e.placeholder ? '<span class="placeholder-note">待补充</span>' : ""}</span>
          <span class="resume-item-time">${esc(e.time || "")}</span>
        </div>
        ${e.sub ? `<div class="resume-item-sub">${esc(e.sub)}</div>` : ""}
        ${e.desc ? `<p class="resume-item-desc">${esc(e.desc)}</p>` : ""}
      </div>`).join("");

    const awards = AWARDS.map((a) => `
      <div class="resume-item">
        <div class="resume-item-head">
          <span class="resume-item-title">${esc(a.title)}${a.placeholder ? '<span class="placeholder-note">待补充</span>' : ""}</span>
          <span class="resume-item-time">${esc(a.time || "")}</span>
        </div>
        ${a.desc ? `<p class="resume-item-desc">${esc(a.desc)}</p>` : ""}
      </div>`).join("");

    const skills = SKILLS.map((s) => `<span class="meta-chip">${esc(s.name)}</span>`).join("");

    return `
      <div class="resume-doc">
        <div class="rd-head">
          <div class="rd-name">${esc(PROFILE.name)}</div>
          <div class="rd-role">${esc(PROFILE.role)}</div>
        </div>
        <div class="rd-section"><div class="rd-h">教育背景</div>${edu}</div>
        <div class="rd-section"><div class="rd-h">项目经历</div>${exp}</div>
        <div class="rd-section"><div class="rd-h">技术技能</div><div class="project-meta">${skills}</div></div>
        <div class="rd-section"><div class="rd-h">成果 / 获奖</div>${awards}</div>
      </div>`;
  }

  function openResumeModal() {
    $("#resume-modal-body").innerHTML = buildResumeDoc();
    openModal("#resume-modal");
  }

  /* ============================================================
     6. 简历下载（生成 HTML 文件下载；建议后续导出正式 PDF）
     ============================================================ */
  function downloadResume() {
    const doc = `<!DOCTYPE html>
<html lang="zh-CN"><head><meta charset="UTF-8"><title>简历 - ${esc(PROFILE.name)}</title>
<style>
  body{font-family:"Microsoft YaHei","PingFang SC",sans-serif;max-width:780px;margin:40px auto;padding:0 24px;color:#222;line-height:1.8}
  h1{text-align:center;font-size:28px;margin-bottom:4px}
  .role{text-align:center;color:#4d8dff;margin-bottom:24px}
  h2{font-size:18px;color:#4d8dff;border-bottom:2px solid #4d8dff;padding-bottom:6px;margin:28px 0 12px}
  .item{margin-bottom:14px}
  .head{display:flex;justify-content:space-between;font-weight:bold}
  .sub{color:#666;font-size:14px}
  .time{color:#999;font-size:13px;white-space:nowrap}
  .desc{color:#555;font-size:14px}
  .chips{display:flex;flex-wrap:wrap;gap:8px}
  .chip{font-size:13px;padding:2px 10px;border:1px solid #ccc;border-radius:14px;color:#555}
  .note{color:#ff5ca8;font-size:12px;font-weight:normal}
</style></head><body>
<h1>${esc(PROFILE.name)}</h1>
<div class="role">${esc(PROFILE.role)}</div>
<h2>教育背景</h2>${EDUCATION.map(renderDocItem).join("")}
<h2>项目经历</h2>${EXPERIENCE.map(renderDocItem).join("")}
<h2>技术技能</h2><div class="chips">${SKILLS.map((s) => `<span class="chip">${esc(s.name)}</span>`).join("")}</div>
<h2>成果 / 获奖</h2>${AWARDS.map(renderDocItem).join("")}
</body></html>`;

    function renderDocItem(it) {
      return `<div class="item">
        <div class="head"><span>${esc(it.title)}${it.placeholder ? ' <span class="note">待补充</span>' : ""}</span><span class="time">${esc(it.time || "")}</span></div>
        ${it.sub ? `<div class="sub">${esc(it.sub)}</div>` : ""}
        ${it.desc ? `<div class="desc">${esc(it.desc)}</div>` : ""}
      </div>`;
    }

    const blob = new Blob([doc], { type: "text/html;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "简历.html";
    a.click();
    URL.revokeObjectURL(a.href);
  }

  /* ============================================================
     7. 弹窗控制
     ============================================================ */
  function openModal(sel) {
    const m = $(sel);
    m.classList.add("open");
    m.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }
  function closeModal(m) {
    m.classList.remove("open");
    m.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }
  function bindModal(sel, closeSel, backdropSel) {
    const m = $(sel);
    $(closeSel).addEventListener("click", () => closeModal(m));
    $(backdropSel).addEventListener("click", () => closeModal(m));
  }

  /* ============================================================
     8. 导航（平滑滚动 + 滚动高亮 + 移动端菜单）
     ============================================================ */
  function bindNav() {
    const nav = $("#nav");
    const toggle = $("#nav-toggle");
    const links = $("#nav-links");
    const linkEls = $$(".nav-link");

    // 移动端菜单
    toggle.addEventListener("click", () => {
      const open = links.classList.toggle("open");
      toggle.classList.toggle("open", open);
      toggle.setAttribute("aria-expanded", open);
    });
    linkEls.forEach((l) => l.addEventListener("click", () => {
      links.classList.remove("open");
      toggle.classList.remove("open");
      toggle.setAttribute("aria-expanded", "false");
    }));

    // 导航栏背景
    const onScroll = () => {
      nav.classList.toggle("scrolled", window.scrollY > 40);
      // 高亮当前区块
      const sections = ["home", "projects", "resume", "research", "contact"];
      let current = "home";
      sections.forEach((id) => {
        const el = document.getElementById(id);
        if (el && window.scrollY >= el.offsetTop - 120) current = id;
      });
      linkEls.forEach((l) => l.classList.toggle("active", l.getAttribute("href") === "#" + current));
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  /* ============================================================
     9. 滚动入场动画
     ============================================================ */
  function bindReveal() {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add("visible");
          // 技能条动画
          e.target.querySelectorAll(".skill-bar-fill").forEach((bar) => {
            bar.style.width = bar.dataset.level + "%";
          });
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.12 });

    $$(".reveal").forEach((el) => io.observe(el));
  }

  /* ============================================================
     10. 粒子背景画布
     ============================================================ */
  function initParticles() {
    const canvas = $("#bg-canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    let w, h, particles = [];

    function resize() {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
    }
    resize();
    window.addEventListener("resize", resize);

    const count = Math.min(90, Math.floor(window.innerWidth / 14));
    for (let i = 0; i < count; i++) {
      particles.push({
        x: Math.random() * w,
        y: Math.random() * h,
        r: Math.random() * 2 + 0.5,
        vx: (Math.random() - 0.5) * 0.4,
        vy: (Math.random() - 0.5) * 0.4,
        c: ["#4d8dff", "#3ce0ff", "#7b5cff", "#34f5c5"][Math.floor(Math.random() * 4)],
      });
    }

    // 连接线
    const lines = [];
    for (let i = 0; i < 18; i++) {
      lines.push({
        a: Math.floor(Math.random() * count),
        b: Math.floor(Math.random() * count),
      });
    }

    function draw() {
      ctx.clearRect(0, 0, w, h);
      // 连线
      particles.forEach((p) => {
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0 || p.x > w) p.vx *= -1;
        if (p.y < 0 || p.y > h) p.vy *= -1;
      });
      // 粒子间连线
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const d = Math.sqrt(dx * dx + dy * dy);
          if (d < 120) {
            ctx.strokeStyle = `rgba(77,141,255,${(1 - d / 120) * 0.18})`;
            ctx.lineWidth = 0.6;
            ctx.beginPath();
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.stroke();
          }
        }
      }
      // 粒子
      particles.forEach((p) => {
        ctx.fillStyle = p.c;
        ctx.shadowBlur = 8;
        ctx.shadowColor = p.c;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.shadowBlur = 0;
      requestAnimationFrame(draw);
    }
    draw();
  }

  /* ============================================================
     11. 光标粒子特效（鼠标跟随微光）
     ============================================================ */
  function initCursorGlow() {
    const glow = document.createElement("div");
    glow.className = "cursor-glow";
    document.body.appendChild(glow);
    const style = document.createElement("style");
    style.textContent = `
      .cursor-glow{position:fixed;width:300px;height:300px;border-radius:50%;pointer-events:none;z-index:1;
      background:radial-gradient(circle,rgba(60,224,255,.08),transparent 70%);transform:translate(-50%,-50%);transition:opacity .3s;opacity:0}
      @media (hover:none){.cursor-glow{display:none}}
    `;
    document.head.appendChild(style);
    window.addEventListener("mousemove", (e) => {
      glow.style.opacity = "1";
      glow.style.left = e.clientX + "px";
      glow.style.top = e.clientY + "px";
    });
  }

  /* ============================================================
     12. 初始化
     ============================================================ */
  function init() {
    $("#year").textContent = new Date().getFullYear();

    // 首页姓名 / 副标题从数据注入
    if (typeof PROFILE !== "undefined") {
      const hn = $("#hero-name");
      if (hn && PROFILE.name) hn.textContent = PROFILE.name;
      const hs = $("#hero-sub");
      if (hs && PROFILE.heroSub) hs.innerHTML = `<span>${esc(PROFILE.heroSub)}</span>`;
      if (PROFILE.github && PROFILE.github !== "https://github.com/") {
        const g = $("#contact-github");
        if (g) { g.href = PROFILE.github; g.target = "_blank"; g.rel = "noopener"; }
      }
    }

    // 微信复制
    const wechatCard = document.querySelector('[data-copy]');
    if (wechatCard) {
      wechatCard.addEventListener("click", (e) => {
        e.preventDefault();
        const v = wechatCard.dataset.copy;
        navigator.clipboard?.writeText(v).then(() => {
          const val = wechatCard.querySelector(".contact-value");
          const orig = val.textContent;
          val.textContent = "已复制 ✓";
          setTimeout(() => (val.textContent = orig), 1500);
        });
      });
    }

    renderProjects();
    renderResume();
    renderResearch();
    bindNav();
    bindReveal();
    bindModal("#project-modal", "#modal-close", "#modal-backdrop");
    bindModal("#resume-modal", "#resume-close", "#resume-backdrop");

    $("#btn-preview-resume").addEventListener("click", openResumeModal);
    $("#btn-download-resume").addEventListener("click", downloadResume);

    // ESC 关闭弹窗
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        $$(".modal.open").forEach((m) => closeModal(m));
      }
    });

    initParticles();
    initCursorGlow();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
