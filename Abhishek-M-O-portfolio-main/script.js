/**
 * ABHISHEK M O — PORTFOLIO JAVASCRIPT
 * Interactive functionality: Articulated Centipede Nav, Command Palette (Cmd/Ctrl+K),
 * Role Typewriter, Spotlight Cards, Terminal Tabs, Project Filtering,
 * Lightbox, Scroll-Reveal, Live IST Clock, and Theme Switcher.
 */

(function () {
  "use strict";

  var prefersReducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ---------------------------------------------------------
  // 1. THEME SWITCHER (DARK DEFAULT / OPTIONAL LIGHT)
  // ---------------------------------------------------------
  var themeToggle = document.getElementById("themeToggle");
  var savedTheme = localStorage.getItem("theme") || "dark";
  document.documentElement.setAttribute("data-theme", savedTheme);

  function toggleTheme() {
    var currentTheme = document.documentElement.getAttribute("data-theme") || "dark";
    var nextTheme = currentTheme === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", nextTheme);
    localStorage.setItem("theme", nextTheme);
    showToast("Switched to " + nextTheme + " theme");
  }

  if (themeToggle) {
    themeToggle.addEventListener("click", toggleTheme);
  }

  // ---------------------------------------------------------
  // 2. MOBILE NAVIGATION TOGGLE
  // ---------------------------------------------------------
  var menuToggle = document.getElementById("menuToggle");
  var primaryNav = document.getElementById("primaryNav");

  if (menuToggle && primaryNav) {
    menuToggle.addEventListener("click", function () {
      var isOpen = primaryNav.classList.toggle("is-open");
      menuToggle.setAttribute("aria-expanded", isOpen ? "true" : "false");
    });

    primaryNav.querySelectorAll(".nav-link").forEach(function (link) {
      link.addEventListener("click", function () {
        primaryNav.classList.remove("is-open");
        menuToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  // ---------------------------------------------------------
  // 3. TOAST NOTIFICATION & CLIPBOARD HELPER
  // ---------------------------------------------------------
  var toastNotification = document.getElementById("toastNotification");
  var toastMessage = document.getElementById("toastMessage");
  var toastTimer = null;

  function showToast(message) {
    if (!toastNotification) return;
    if (toastMessage) toastMessage.textContent = message;
    toastNotification.classList.add("is-shown");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toastNotification.classList.remove("is-shown");
    }, 3000);
  }

  function copyText(text, successMsg) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () {
        showToast(successMsg);
      }).catch(function () {
        fallbackCopy(text, successMsg);
      });
    } else {
      fallbackCopy(text, successMsg);
    }
  }

  function fallbackCopy(text, successMsg) {
    var tempInput = document.createElement("textarea");
    tempInput.value = text;
    document.body.appendChild(tempInput);
    tempInput.select();
    try {
      document.execCommand("copy");
      showToast(successMsg);
    } catch (err) {
      showToast("Value: " + text);
    }
    document.body.removeChild(tempInput);
  }

  var copyEmailBtn = document.getElementById("copyEmailBtn");
  if (copyEmailBtn) {
    copyEmailBtn.addEventListener("click", function () {
      var email = copyEmailBtn.getAttribute("data-email") || "moabhishek039@gmail.com";
      copyText(email, "Copied email: " + email);
    });
  }

  document.querySelectorAll(".btn-copy-card").forEach(function (btn) {
    btn.addEventListener("click", function (e) {
      e.stopPropagation();
      var text = btn.getAttribute("data-copy") || "moabhishek039@gmail.com";
      copyText(text, "Copied to clipboard: " + text);
    });
  });

  // ---------------------------------------------------------
  // 4. HERO ROLE CYCLER (TYPEWRITER)
  // ---------------------------------------------------------
  var roleCycler = document.getElementById("roleCycler");
  if (roleCycler && !prefersReducedMotion) {
    var roles = [
      "Software Engineer",
      "Backend Architect (Java / Spring)",
      "AI & MCP Systems Builder",
      "Full-Stack Product Developer"
    ];
    var roleIdx = 0;
    var charIdx = roles[0].length;
    var isDeleting = false;

    setTimeout(function tickRole() {
      var currentRole = roles[roleIdx];
      if (isDeleting) {
        charIdx--;
        roleCycler.textContent = currentRole.substring(0, charIdx);
        if (charIdx <= 0) {
          isDeleting = false;
          roleIdx = (roleIdx + 1) % roles.length;
          setTimeout(tickRole, 320);
          return;
        }
        setTimeout(tickRole, 28);
      } else {
        charIdx++;
        roleCycler.textContent = currentRole.substring(0, charIdx);
        if (charIdx >= currentRole.length) {
          isDeleting = true;
          setTimeout(tickRole, 2200);
          return;
        }
        setTimeout(tickRole, 52);
      }
    }, 2200);
  }

  // ---------------------------------------------------------
  // 5. HERO PROFILE CARD 3D TILT & SPOTLIGHT CARDS
  // ---------------------------------------------------------
  var profileTiltCard = document.getElementById("profileTiltCard");
  if (profileTiltCard && !prefersReducedMotion && window.matchMedia("(pointer: fine)").matches) {
    profileTiltCard.addEventListener("mousemove", function (e) {
      var rect = profileTiltCard.getBoundingClientRect();
      var x = (e.clientX - rect.left) / rect.width - 0.5;
      var y = (e.clientY - rect.top) / rect.height - 0.5;
      profileTiltCard.style.transform =
        "perspective(900px) rotateX(" + (-y * 6).toFixed(2) + "deg) rotateY(" + (x * 6).toFixed(2) + "deg)";
    });
    profileTiltCard.addEventListener("mouseleave", function () {
      profileTiltCard.style.transform = "";
    });
  }

  if (!prefersReducedMotion && window.matchMedia("(pointer: fine)").matches) {
    document.querySelectorAll(".spotlight-card").forEach(function (card) {
      card.addEventListener("mousemove", function (e) {
        var rect = card.getBoundingClientRect();
        card.style.setProperty("--mx", (e.clientX - rect.left) + "px");
        card.style.setProperty("--my", (e.clientY - rect.top) + "px");
      });
    });
  }

  // ---------------------------------------------------------
  // 6. INTERACTIVE TERMINAL TABS & CLI SHELL (ABOUT SECTION)
  // ---------------------------------------------------------
  var terminalTabs = document.querySelectorAll(".terminal-tab");
  var terminalPanels = document.querySelectorAll(".terminal-panel");
  var copyTerminalBtn = document.getElementById("copyTerminalBtn");
  var cliOutput = document.getElementById("cliOutput");
  var cliInput = document.getElementById("cliInput");
  var cliForm = document.getElementById("cliForm");
  var cliHistory = [];
  var cliHistoryIdx = -1;

  function activateTerminalTab(target) {
    terminalTabs.forEach(function (t) {
      var active = t.getAttribute("data-tab") === target;
      t.classList.toggle("is-active", active);
      t.setAttribute("aria-selected", active ? "true" : "false");
    });
    terminalPanels.forEach(function (panel) {
      var isMatch = panel.getAttribute("data-panel") === target;
      panel.classList.toggle("is-active", isMatch);
      panel.hidden = !isMatch;
    });
    if (copyTerminalBtn) {
      copyTerminalBtn.textContent = target === "cli" ? "Copy Log" : "Copy";
    }
  }

  terminalTabs.forEach(function (tab) {
    tab.addEventListener("click", function () {
      var target = tab.getAttribute("data-tab");
      activateTerminalTab(target);
      if (target === "cli" && cliInput) {
        setTimeout(function () { cliInput.focus(); }, 40);
      }
    });
  });

  if (copyTerminalBtn) {
    copyTerminalBtn.addEventListener("click", function () {
      var activePanel = document.querySelector(".terminal-panel.is-active");
      if (!activePanel) return;
      var codeEl = activePanel.querySelector("code");
      var text = codeEl ? codeEl.innerText.replace(/^\d{2}\s?/gm, "") : (cliOutput ? cliOutput.innerText : "");
      copyText(text, "Copied terminal content to clipboard");
    });
  }

  function appendCliLine(text, cls) {
    if (!cliOutput) return;
    var div = document.createElement("div");
    div.className = "cli-line" + (cls ? " " + cls : "");
    div.textContent = text;
    cliOutput.appendChild(div);
    cliOutput.scrollTop = cliOutput.scrollHeight;
  }

  function appendCliPrompt(cmd) {
    if (!cliOutput) return;
    var div = document.createElement("div");
    div.className = "cli-line";
    var tag = document.createElement("span");
    tag.className = "cli-prompt-tag";
    tag.textContent = "abhishek@dev:~$ ";
    div.appendChild(tag);
    div.appendChild(document.createTextNode(cmd));
    cliOutput.appendChild(div);
  }

  function runCliCommand(rawCmd) {
    var cmd = (rawCmd || "").trim();
    if (!cmd) return;
    var key = cmd.toLowerCase();
    cliHistory.unshift(cmd);
    cliHistoryIdx = -1;

    if (key === "clear") {
      if (cliOutput) cliOutput.innerHTML = "";
      return;
    }

    appendCliPrompt(cmd);

    var responses = {
      help: [
        "Commands: whoami | projects | skills | experience | education | contact | resume | github | theme | clear"
      ],
      whoami: [
        "Abhishek M O — Software Engineer & AI Systems Builder",
        "B.Tech CSE (2022–2026) | Java Full Stack Trainee @ JSpiders, Bengaluru (Open to Relocation)"
      ],
      skills: [
        "Languages : Java (17+), SQL, JavaScript (ES6+), Python, C",
        "Backend   : Spring Boot, Spring MVC, Spring Security, JPA/Hibernate, Node.js, Express, FastAPI",
        "Frontend  : React.js, HTML5, CSS3, Tailwind CSS, Bootstrap, Vite",
        "Databases : MySQL, Oracle SQL, MongoDB, Flyway",
        "AI & QA   : RAG (Embeddings + Cosine Similarity), Gemini API, MCP, JUnit, Postman, Docker"
      ],
      experience: [
        "[ACTIVE] Java Full Stack Development Trainee — JSpiders, Marathahalli, Bangalore",
        "Started: May 21, 2026 – Present",
        "• 15+ Core Java concepts (OOP, Collections Framework, Multithreading, Java 8 Stream API)",
        "• Built & unit-tested DB-backed apps across 5+ technologies (JDBC, Hibernate/JPA, Spring, JS, SQL)"
      ],
      education: [
        "[COMPLETED] B.Tech Computer Science and Engineering",
        "University: APJ Abdul Kalam Technological University (2022–2026)"
      ],
      projects: [
        "01. Auto Legal Drafting System       [MERN | RAG Embeddings + Cosine Similarity | Gemini | JWT RBAC]",
        "02. Enterprise HRMS                  [Java 17 | Spring Boot | Spring Security | JPA | MySQL + Flyway | React]",
        "03. Classroom Voice Analytics        [FastAPI | FFmpeg 16kHz | VAD | Faster-Whisper / Gemini]",
        "04. Skinfluence                      [Python | ML Skincare Recommendation System]",
        "05. MCP Threat Detection System      [Python | Model Context Protocol | Automated Security Triage]"
      ],
      certs: [
        "• IBM: Introduction to Software Engineering",
        "• JSpiders: Java Full Stack Development Training",
        "• Udemy: Manual Testing"
      ],
      contact: [
        "Email   : moabhishek039@gmail.com (copied to clipboard)",
        "GitHub  : https://github.com/Abhishekk039",
        "LinkedIn: https://www.linkedin.com/in/abhishek-m-o/"
      ]
    };

    if (key === "theme") {
      toggleTheme();
      var currentTheme = document.documentElement.getAttribute("data-theme") || "light";
      appendCliLine("Theme switched to: " + currentTheme, "cli-line--out");
    } else if (key === "resume") {
      appendCliLine("Opening Resume Preview & Download modal...", "cli-line--out");
      if (typeof openResumeModal === "function") openResumeModal();
    } else if (key === "github") {
      appendCliLine("Opening https://github.com/Abhishekk039 ...", "cli-line--out");
      window.open("https://github.com/Abhishekk039", "_blank", "noopener,noreferrer");
    } else if (responses[key]) {
      responses[key].forEach(function (line) {
        appendCliLine(line, "cli-line--out");
      });
      if (key === "contact") {
        copyText("moabhishek039@gmail.com", "Copied email: moabhishek039@gmail.com");
      }
    } else {
      appendCliLine("Command not found: " + cmd + " (try 'help')", "cli-line--err");
    }
  }

  if (cliForm && cliInput) {
    cliForm.addEventListener("submit", function (e) {
      e.preventDefault();
      runCliCommand(cliInput.value);
      cliInput.value = "";
    });
    cliInput.addEventListener("keydown", function (e) {
      if (e.key === "ArrowUp" && cliHistory.length) {
        e.preventDefault();
        cliHistoryIdx = Math.min(cliHistory.length - 1, cliHistoryIdx + 1);
        cliInput.value = cliHistory[cliHistoryIdx];
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        cliHistoryIdx = Math.max(-1, cliHistoryIdx - 1);
        cliInput.value = cliHistoryIdx === -1 ? "" : cliHistory[cliHistoryIdx];
      }
    });
  }

  document.querySelectorAll(".cli-chip").forEach(function (chip) {
    chip.addEventListener("click", function () {
      runCliCommand(chip.getAttribute("data-cli") || "");
      if (cliInput) cliInput.focus();
    });
  });

  // ---------------------------------------------------------
  // 7. PROJECT CATEGORY FILTERING
  // ---------------------------------------------------------
  var filterBtns = document.querySelectorAll(".filter-btn");
  var projectCards = document.querySelectorAll(".project-card");

  function applyProjectFilter(filter) {
    filterBtns.forEach(function (b) {
      var isMatch = b.getAttribute("data-filter") === filter;
      b.classList.toggle("is-active", isMatch);
      b.setAttribute("aria-selected", isMatch ? "true" : "false");
    });

    projectCards.forEach(function (card) {
      var category = card.getAttribute("data-category") || "";
      var shouldShow = filter === "all" || category.indexOf(filter) !== -1;

      if (shouldShow) {
        card.classList.add("is-revealed");
        card.style.display = card.classList.contains("project-card--featured") && window.innerWidth > 840 ? "grid" : "flex";
        card.style.opacity = "0";
        card.style.transform = "translateY(10px)";
        setTimeout(function () {
          card.style.opacity = "1";
          card.style.transform = "translateY(0)";
        }, 30);
      } else {
        card.style.display = "none";
      }
    });
  }

  filterBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      applyProjectFilter(btn.getAttribute("data-filter") || "all");
    });
  });

  window.addEventListener("resize", function () {
    projectCards.forEach(function (card) {
      if (card.style.display !== "none") {
        if (card.classList.contains("project-card--featured") && window.innerWidth > 840) {
          card.style.display = "grid";
        } else {
          card.style.display = "flex";
        }
      }
    });
  });

  // ---------------------------------------------------------
  // 8. SCREENSHOT LIGHTBOX MODAL
  // ---------------------------------------------------------
  var lightboxModal = document.getElementById("lightboxModal");
  var lightboxOverlay = document.getElementById("lightboxOverlay");
  var lightboxClose = document.getElementById("lightboxClose");
  var lightboxImg = document.getElementById("lightboxImg");
  var lightboxTitle = document.getElementById("lightboxTitle");
  var lightboxDesc = document.getElementById("lightboxDesc");
  var lightboxUrl = document.getElementById("lightboxUrl");

  function openLightbox(imgSrc, title, desc, url) {
    if (!lightboxModal) return;
    lightboxImg.src = imgSrc;
    lightboxImg.alt = title;
    lightboxTitle.textContent = title;
    lightboxDesc.textContent = desc;
    if (lightboxUrl) {
      lightboxUrl.textContent = url || "screenshot-preview.png";
    }
    lightboxModal.classList.add("is-open");
    lightboxModal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }

  function closeLightbox() {
    if (!lightboxModal) return;
    lightboxModal.classList.remove("is-open");
    lightboxModal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    setTimeout(function () {
      lightboxImg.src = "";
    }, 280);
  }

  document.querySelectorAll(".lightbox-trigger").forEach(function (trigger) {
    trigger.addEventListener("click", function () {
      var imgEl = trigger.querySelector("img");
      var imgSrc = trigger.getAttribute("data-img") || (imgEl ? imgEl.src : "");
      var title = trigger.getAttribute("data-title") || "";
      var desc = trigger.getAttribute("data-desc") || "";
      var mockup = trigger.closest(".project-mockup");
      var mockupUrlEl = mockup ? mockup.querySelector(".mockup-url span") : null;
      var url = mockupUrlEl ? mockupUrlEl.textContent : "";
      openLightbox(imgSrc, title, desc, url);
    });
  });

  if (lightboxClose) lightboxClose.addEventListener("click", closeLightbox);
  if (lightboxOverlay) lightboxOverlay.addEventListener("click", closeLightbox);

  // ---------------------------------------------------------
  // 9. DATA PACKET JOURNEY + ARTICULATED CENTIPEDE NAV
  // ---------------------------------------------------------
  var floatingTopBtn = document.getElementById("floatingTopBtn");
  var navLinks = document.querySelectorAll(".nav-link");
  var sections = document.querySelectorAll("section[id]");
  var centipedeSegments = document.querySelectorAll(".c-segment");
  var centipedeSpineFill = document.getElementById("centipedeSpineFill");
  var centipedeSvgLine = document.getElementById("centipedeSvgLine");
  var centipedePacket = document.getElementById("centipedePacket");
  var centipedeScrollPct = document.getElementById("centipedeScrollPct");
  var headerProgressFill = document.getElementById("headerProgressFill");
  var headerTelemetry = document.getElementById("headerTelemetry");
  var activeSectionCode = document.getElementById("activeSectionCode");
  var activePacketMsg = document.getElementById("activePacketMsg");

  var packetJourney = {
    top: { code: "BOOT", msg: "Initializing Engineer Profile", tooltip: "BOOT" },
    about: { code: "AUTH", msg: "Verified Core CS & Java Foundations", tooltip: "AUTH" },
    skills: { code: "COMPILE", msg: "Wiring Spring Boot, React & RAG Modules", tooltip: "COMPILE" },
    work: { code: "DEPLOY", msg: "Live Systems: Legal RAG, HRMS, Audio AI, MCP", tooltip: "DEPLOY" },
    focus: { code: "RUNTIME", msg: "Active @ JSpiders Bengaluru", tooltip: "RUNTIME" },
    contact: { code: "200 OK", msg: "Ready to Collaborate", tooltip: "200 OK" }
  };

  var activeJourneySection = "top";
  var lastScrollY = window.pageYOffset || 0;
  var wavePhase = 0;
  var waveEnergy = 0;
  var hoveredSegmentIdx = -1;
  var rafId = null;

  function applyJourneySection(sectionId) {
    activeJourneySection = sectionId || "top";
    var state = packetJourney[activeJourneySection] || packetJourney.top;

    if (activeSectionCode) activeSectionCode.textContent = state.code;
    if (activePacketMsg) activePacketMsg.textContent = state.msg;
    if (headerTelemetry) {
      headerTelemetry.setAttribute("title", state.code + " // " + state.msg);
      headerTelemetry.classList.toggle("is-arrived", activeJourneySection === "contact");
    }

    navLinks.forEach(function (link) {
      link.classList.toggle("is-active", link.getAttribute("href") === "#" + activeJourneySection);
    });

    var activeSegIdx = 0;
    centipedeSegments.forEach(function (seg, idx) {
      if (seg.getAttribute("data-section") === activeJourneySection) {
        activeSegIdx = idx;
      }
    });
    centipedeSegments.forEach(function (seg, idx) {
      seg.classList.toggle("is-active", idx === activeSegIdx);
      seg.classList.toggle("is-passed", idx < activeSegIdx);
    });
  }

  // Efficient IntersectionObserver for section state transitions
  if ("IntersectionObserver" in window && sections.length) {
    var sectionObserver = new IntersectionObserver(function (entries) {
      var best = null;
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          if (!best || entry.intersectionRatio > best.intersectionRatio) {
            best = entry;
          }
        }
      });
      if (best && best.target) {
        applyJourneySection(best.target.getAttribute("id"));
      }
    }, { rootMargin: "-25% 0px -45% 0px", threshold: [0.05, 0.25, 0.5] });

    sections.forEach(function (sec) {
      sectionObserver.observe(sec);
    });
  }

  function updateCentipedeWave() {
    if (prefersReducedMotion) return;

    waveEnergy *= 0.9;
    wavePhase += 0.22;

    centipedeSegments.forEach(function (seg, idx) {
      var sway = 0;
      var legWave = 0;
      var scale = 1;

      if (waveEnergy > 0.05) {
        sway += Math.sin(wavePhase - idx * 0.85) * Math.min(3.5, waveEnergy * 1.4);
        legWave += Math.cos(wavePhase - idx * 0.85) * Math.min(18, waveEnergy * 7);
      }

      if (hoveredSegmentIdx !== -1) {
        var dist = Math.abs(idx - hoveredSegmentIdx);
        if (dist === 0) {
          sway -= 3;
          scale = 1.12;
          legWave += 14;
        } else if (dist === 1) {
          sway -= 1.5;
          scale = 1.05;
          legWave -= 8;
        }
      }

      seg.style.setProperty("--seg-sway", sway.toFixed(2) + "px");
      seg.style.setProperty("--seg-scale", scale.toFixed(3));
      seg.style.setProperty("--leg-wave", legWave.toFixed(2) + "deg");
    });

    if (waveEnergy > 0.05 || hoveredSegmentIdx !== -1) {
      rafId = requestAnimationFrame(updateCentipedeWave);
    } else {
      rafId = null;
      centipedeSegments.forEach(function (seg) {
        seg.style.setProperty("--seg-sway", "0px");
        seg.style.setProperty("--seg-scale", "1");
        seg.style.setProperty("--leg-wave", "0deg");
      });
    }
  }

  function kickCentipedeAnimation() {
    if (!rafId && !prefersReducedMotion) {
      rafId = requestAnimationFrame(updateCentipedeWave);
    }
  }

  centipedeSegments.forEach(function (seg, idx) {
    seg.addEventListener("mouseenter", function () {
      hoveredSegmentIdx = idx;
      kickCentipedeAnimation();
    });
    seg.addEventListener("mouseleave", function () {
      hoveredSegmentIdx = -1;
      kickCentipedeAnimation();
    });
  });

  function updateScrollState() {
    var scrollY = window.pageYOffset || document.documentElement.scrollTop;
    var docHeight = document.documentElement.scrollHeight - window.innerHeight;
    var progress = docHeight > 0 ? Math.min(100, Math.max(0, (scrollY / docHeight) * 100)) : 0;

    // Velocity pulse for centipede legs
    var delta = Math.abs(scrollY - lastScrollY);
    lastScrollY = scrollY;
    if (delta > 0.5) {
      waveEnergy = Math.min(3.5, waveEnergy + delta * 0.035);
      kickCentipedeAnimation();
    }

    if (headerProgressFill) {
      headerProgressFill.style.width = progress.toFixed(1) + "%";
    }
    if (centipedeSpineFill) {
      centipedeSpineFill.style.height = progress.toFixed(1) + "%";
      centipedeSpineFill.style.setProperty("--scroll-w", progress.toFixed(1) + "%");
    }
    if (centipedeSvgLine) {
      centipedeSvgLine.style.strokeDashoffset = (200 - (progress / 100) * 200).toFixed(1);
    }
    if (centipedePacket) {
      centipedePacket.style.top = progress.toFixed(1) + "%";
      centipedePacket.style.setProperty("--scroll-w", progress.toFixed(1) + "%");
    }
    if (centipedeScrollPct) {
      centipedeScrollPct.textContent = Math.round(progress) + "%";
    }

    if (floatingTopBtn) {
      floatingTopBtn.classList.toggle("is-visible", scrollY > 450);
    }

    if (scrollY < 100) {
      applyJourneySection("top");
    } else if (window.innerHeight + scrollY >= document.documentElement.scrollHeight - 40) {
      applyJourneySection("contact");
    }
  }

  window.addEventListener("scroll", updateScrollState, { passive: true });
  updateScrollState();

  if (floatingTopBtn) {
    floatingTopBtn.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  // ---------------------------------------------------------
  // 10. COMMAND PALETTE (Ctrl+K / Cmd+K)
  // ---------------------------------------------------------
  var cmdModal = document.getElementById("cmdModal");
  var cmdTrigger = document.getElementById("cmdTrigger");
  var cmdOverlay = document.getElementById("cmdOverlay");
  var cmdInput = document.getElementById("cmdInput");
  var cmdItems = Array.prototype.slice.call(document.querySelectorAll(".cmd-item"));
  var selectedCmdIdx = 0;

  function openCmdPalette() {
    if (!cmdModal) return;
    cmdModal.classList.add("is-open");
    cmdModal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    if (cmdInput) {
      cmdInput.value = "";
      filterCmdItems("");
      setTimeout(function () { cmdInput.focus(); }, 40);
    }
  }

  function closeCmdPalette() {
    if (!cmdModal) return;
    cmdModal.classList.remove("is-open");
    cmdModal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }

  function getVisibleCmdItems() {
    return cmdItems.filter(function (item) {
      return item.style.display !== "none";
    });
  }

  function updateCmdSelection(newIdx) {
    var visible = getVisibleCmdItems();
    if (!visible.length) return;
    selectedCmdIdx = (newIdx + visible.length) % visible.length;
    cmdItems.forEach(function (item) { item.classList.remove("is-selected"); });
    visible[selectedCmdIdx].classList.add("is-selected");
    visible[selectedCmdIdx].scrollIntoView({ block: "nearest" });
  }

  function filterCmdItems(query) {
    var q = query.trim().toLowerCase();
    cmdItems.forEach(function (item) {
      var text = item.textContent.toLowerCase();
      item.style.display = text.indexOf(q) !== -1 ? "flex" : "none";
    });
    selectedCmdIdx = 0;
    updateCmdSelection(0);
  }

  function executeCmdItem(item) {
    if (!item) return;
    var action = item.getAttribute("data-action");
    var target = item.getAttribute("data-target");
    closeCmdPalette();

    if (action === "scroll" && target) {
      var el = document.querySelector(target);
      if (el) el.scrollIntoView({ behavior: "smooth" });
    } else if (action === "filter" && target) {
      var workEl = document.getElementById("work");
      if (workEl) workEl.scrollIntoView({ behavior: "smooth" });
      applyProjectFilter(target);
    } else if (action === "cli") {
      var aboutEl = document.getElementById("about");
      if (aboutEl) aboutEl.scrollIntoView({ behavior: "smooth" });
      activateTerminalTab("cli");
      if (cliInput) setTimeout(function () { cliInput.focus(); }, 350);
    } else if (action === "resume") {
      if (typeof openResumeModal === "function") openResumeModal();
    } else if (action === "copy-email") {
      copyText("moabhishek039@gmail.com", "Copied email: moabhishek039@gmail.com");
    } else if (action === "toggle-theme") {
      toggleTheme();
    } else if (action === "link" && target) {
      window.open(target, "_blank", "noopener,noreferrer");
    }
  }

  if (cmdTrigger) cmdTrigger.addEventListener("click", openCmdPalette);
  if (cmdOverlay) cmdOverlay.addEventListener("click", closeCmdPalette);

  if (cmdInput) {
    cmdInput.addEventListener("input", function () {
      filterCmdItems(cmdInput.value);
    });
    cmdInput.addEventListener("keydown", function (e) {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        updateCmdSelection(selectedCmdIdx + 1);
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        updateCmdSelection(selectedCmdIdx - 1);
      } else if (e.key === "Enter") {
        e.preventDefault();
        var visible = getVisibleCmdItems();
        if (visible[selectedCmdIdx]) executeCmdItem(visible[selectedCmdIdx]);
      }
    });
  }

  cmdItems.forEach(function (item) {
    item.addEventListener("click", function () {
      executeCmdItem(item);
    });
  });

  document.addEventListener("keydown", function (e) {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      if (cmdModal && cmdModal.classList.contains("is-open")) {
        closeCmdPalette();
      } else {
        openCmdPalette();
      }
    } else if (e.key === "Escape") {
      if (cmdModal && cmdModal.classList.contains("is-open")) {
        closeCmdPalette();
      } else if (typeof archModal !== "undefined" && archModal && archModal.classList.contains("is-open")) {
        closeArchModal();
      } else if (typeof resumeModal !== "undefined" && resumeModal && resumeModal.classList.contains("is-open")) {
        closeResumeModal();
      } else if (lightboxModal && lightboxModal.classList.contains("is-open")) {
        closeLightbox();
      }
    }
  });

  // ---------------------------------------------------------
  // 11. LIVE IST CLOCK & SCROLL REVEAL
  // ---------------------------------------------------------
  var liveClockText = document.getElementById("liveClockText");
  function updateIstClock() {
    if (!liveClockText) return;
    try {
      var now = new Date();
      var ist = now.toLocaleTimeString("en-IN", {
        timeZone: "Asia/Kolkata",
        hour: "2-digit",
        minute: "2-digit",
        hour12: true
      });
      liveClockText.textContent = "IST " + ist;
    } catch (err) {
      liveClockText.textContent = "IST (UTC+5:30)";
    }
  }
  updateIstClock();
  setInterval(updateIstClock, 30000);

  // Scroll-reveal observer
  var revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !prefersReducedMotion) {
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-revealed");
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.02, rootMargin: "0px 0px 40px 0px" });

    revealEls.forEach(function (el) {
      revealObserver.observe(el);
    });
  } else {
    revealEls.forEach(function (el) {
      el.classList.add("is-revealed");
    });
  }

  // ---------------------------------------------------------
  // 12. INTERACTIVE NEURAL NODE CANVAS BACKGROUND
  // ---------------------------------------------------------
  var neuralCanvas = document.getElementById("neuralCanvas");
  if (neuralCanvas && neuralCanvas.getContext && !prefersReducedMotion) {
    var ctx = neuralCanvas.getContext("2d");
    var width = 0;
    var height = 0;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var nodes = [];
    var pointer = { x: -9999, y: -9999, active: false };
    var canvasRaf = null;

    function initNeuralNodes() {
      width = window.innerWidth;
      height = window.innerHeight;
      neuralCanvas.width = Math.floor(width * dpr);
      neuralCanvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      var count = Math.max(22, Math.min(54, Math.floor((width * height) / 28000)));
      nodes = [];
      for (var i = 0; i < count; i++) {
        nodes.push({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * 0.36,
          vy: (Math.random() - 0.5) * 0.36,
          r: 1.4 + Math.random() * 1.4
        });
      }
    }

    function drawNeuralFrame() {
      ctx.clearRect(0, 0, width, height);
      var isDark = document.documentElement.getAttribute("data-theme") === "dark";
      var nodeColor = isDark ? "rgba(96, 165, 250, 0.42)" : "rgba(37, 99, 235, 0.24)";
      var linkRgb = isDark ? "148, 163, 184" : "15, 23, 42";
      var accentRgb = isDark ? "52, 211, 153" : "37, 99, 235";
      var maxDist = 135;

      for (var i = 0; i < nodes.length; i++) {
        var n = nodes[i];
        n.x += n.vx;
        n.y += n.vy;

        if (n.x < 0 || n.x > width) n.vx *= -1;
        if (n.y < 0 || n.y > height) n.vy *= -1;

        if (pointer.active) {
          var dxp = pointer.x - n.x;
          var dyp = pointer.y - n.y;
          var dp = Math.sqrt(dxp * dxp + dyp * dyp);
          if (dp < 160 && dp > 0) {
            n.x += (dxp / dp) * 0.14;
            n.y += (dyp / dp) * 0.14;
            ctx.beginPath();
            ctx.moveTo(n.x, n.y);
            ctx.lineTo(pointer.x, pointer.y);
            ctx.strokeStyle = "rgba(" + accentRgb + ", " + ((1 - dp / 160) * (isDark ? 0.26 : 0.16)).toFixed(3) + ")";
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }

        for (var j = i + 1; j < nodes.length; j++) {
          var m = nodes[j];
          var dx = n.x - m.x;
          var dy = n.y - m.y;
          var dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < maxDist) {
            var alpha = (1 - dist / maxDist) * (isDark ? 0.13 : 0.085);
            ctx.beginPath();
            ctx.moveTo(n.x, n.y);
            ctx.lineTo(m.x, m.y);
            ctx.strokeStyle = "rgba(" + linkRgb + ", " + alpha.toFixed(3) + ")";
            ctx.lineWidth = 0.9;
            ctx.stroke();
          }
        }

        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
        ctx.fillStyle = nodeColor;
        ctx.fill();
      }

      canvasRaf = requestAnimationFrame(drawNeuralFrame);
    }

    initNeuralNodes();
    drawNeuralFrame();

    window.addEventListener("resize", initNeuralNodes);
    window.addEventListener("mousemove", function (e) {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.active = true;
    }, { passive: true });
    window.addEventListener("mouseleave", function () {
      pointer.active = false;
    });
    document.addEventListener("visibilitychange", function () {
      if (document.hidden && canvasRaf) {
        cancelAnimationFrame(canvasRaf);
        canvasRaf = null;
      } else if (!document.hidden && !canvasRaf) {
        drawNeuralFrame();
      }
    });
  }

  // ---------------------------------------------------------
  // 13. LIVE GITHUB API TELEMETRY (Abhishekk039)
  // ---------------------------------------------------------
  var ghRepoCount = document.getElementById("ghRepoCount");
  var ghFollowerCount = document.getElementById("ghFollowerCount");
  var ghRepoCards = document.querySelectorAll(".gh-repo-card[data-repo]");

  function formatGhDate(isoStr) {
    if (!isoStr) return "Updated";
    var d = new Date(isoStr);
    if (isNaN(d.getTime())) return "Updated";
    return d.toLocaleDateString("en-US", { month: "short", year: "numeric" });
  }

  function applyGithubData(user, repos) {
    if (ghRepoCount && user && typeof user.public_repos === "number") {
      ghRepoCount.textContent = "Public Repos: " + user.public_repos;
    }
    if (ghFollowerCount && user && typeof user.followers === "number") {
      ghFollowerCount.textContent = "Followers: " + user.followers;
    }
    if (!Array.isArray(repos)) return;

    var repoMap = {};
    repos.forEach(function (r) {
      if (r && r.name) repoMap[r.name.toLowerCase()] = r;
    });

    ghRepoCards.forEach(function (card) {
      var targetName = (card.getAttribute("data-repo") || "").toLowerCase();
      var repo = repoMap[targetName];
      if (!repo) return;

      var langEl = card.querySelector("[data-gh-lang]");
      var starsEl = card.querySelector("[data-gh-stars]");
      var forksEl = card.querySelector("[data-gh-forks]");
      var updatedEl = card.querySelector("[data-gh-updated]");

      if (langEl && repo.language) langEl.textContent = repo.language;
      if (starsEl) starsEl.textContent = "\u2605 " + (repo.stargazers_count || 0);
      if (forksEl) forksEl.textContent = "Forks: " + (repo.forks_count || 0);
      if (updatedEl) updatedEl.textContent = "Updated " + formatGhDate(repo.pushed_at || repo.updated_at);
    });
  }

  function loadLiveGithubTelemetry() {
    if (!ghRepoCards.length || typeof fetch !== "function") return;
    var cacheKey = "abhishek_gh_cache_v1";
    try {
      var cached = sessionStorage.getItem(cacheKey);
      if (cached) {
        var parsed = JSON.parse(cached);
        if (parsed && Date.now() - parsed.ts < 300000) {
          applyGithubData(parsed.user, parsed.repos);
          return;
        }
      }
    } catch (err) { /* ignore storage errors */ }

    Promise.all([
      fetch("https://api.github.com/users/Abhishekk039").then(function (r) { return r.ok ? r.json() : null; }),
      fetch("https://api.github.com/users/Abhishekk039/repos?per_page=100&sort=updated").then(function (r) { return r.ok ? r.json() : null; })
    ]).then(function (res) {
      var user = res[0];
      var repos = res[1];
      if (user || repos) {
        applyGithubData(user, repos);
        try {
          sessionStorage.setItem(cacheKey, JSON.stringify({ ts: Date.now(), user: user, repos: repos }));
        } catch (err) { /* ignore */ }
      }
    }).catch(function () {
      ghRepoCards.forEach(function (card) {
        var updatedEl = card.querySelector("[data-gh-updated]");
        if (updatedEl && updatedEl.textContent === "Syncing...") {
          updatedEl.textContent = "GitHub Repo \u2192";
        }
      });
    });
  }

  loadLiveGithubTelemetry();

  // ---------------------------------------------------------
  // 14. PROJECT SYSTEM ARCHITECTURE FLOW MODAL
  // ---------------------------------------------------------
  var archModal = document.getElementById("archModal");
  var archOverlay = document.getElementById("archOverlay");
  var archModalClose = document.getElementById("archModalClose");
  var archReplayBtn = document.getElementById("archReplayBtn");
  var archResetBtn = document.getElementById("archResetBtn");
  var archModalTitle = document.getElementById("archModalTitle");
  var archModalSubtitle = document.getElementById("archModalSubtitle");
  var archModalSvgProgress = document.getElementById("archModalSvgProgress");
  var archModalSvgPacket = document.getElementById("archModalSvgPacket");
  var archFlowStrip = document.getElementById("archFlowStrip");
  var archDetailsList = document.getElementById("archDetailsList");
  var archStackChips = document.getElementById("archStackChips");
  var archRepoLink = document.getElementById("archRepoLink");
  var archFlowTimer = null;
  var activeArchKey = null;

  var projectArchitectures = {
    autolegal: {
      title: "Auto Legal Drafting System",
      subtitle: "MERN architecture with embeddings RAG, Gemini generation, and multi-role JWT workflow",
      repo: "https://github.com/Abhishekk039/Auto-legal-drafting-sysytem",
      flow: [
        { layer: "FRONTEND", label: "React UI" },
        { layer: "BACKEND", label: "Express + JWT RBAC" },
        { layer: "PIPELINE", label: "Embeddings + Cosine RAG" },
        { layer: "EXTERNAL API", label: "Gemini API" },
        { layer: "DATABASE", label: "MongoDB" }
      ],
      points: [
        "React frontend serving document drafting forms and User, Lawyer, and Admin role views.",
        "Node.js & Express backend enforcing JWT authentication and role-based access control.",
        "RAG pipeline using vector embeddings and cosine similarity for contextual legal document retrieval.",
        "Google Gemini API integration generating context-aware legal drafts from retrieved clauses.",
        "MongoDB persistence storing documents, user roles, and lawyer verification & review workflows."
      ],
      stack: ["React", "Node.js", "Express", "MongoDB", "RAG (Embeddings)", "Cosine Similarity", "Gemini API", "JWT"]
    },
    hrms: {
      title: "Enterprise HRMS",
      subtitle: "Java 17 & Spring Boot enterprise backend paired with Flyway migrations and React admin UI",
      repo: "https://github.com/Abhishekk039/Enterprise-HRMS",
      flow: [
        { layer: "FRONTEND", label: "React Admin Dashboard" },
        { layer: "SECURITY", label: "Spring Security" },
        { layer: "BACKEND", label: "Spring Boot Controller" },
        { layer: "ORM", label: "Spring Data JPA" },
        { layer: "DATABASE", label: "MySQL + Flyway" }
      ],
      points: [
        "React administrative dashboard for employee governance, departments, and HR workflows.",
        "Spring Security authentication and authorization enforcing role and permission boundaries.",
        "Java 17 and Spring Boot backend exposing RESTful APIs for employee and HR lifecycle operations.",
        "Spring Data JPA & Hibernate ORM managing entity relationships and repository queries.",
        "MySQL database with Flyway for version-controlled schema migrations."
      ],
      stack: ["Java 17", "Spring Boot", "Spring Security", "Spring Data JPA", "MySQL", "Flyway", "React"]
    },
    classroom: {
      title: "Classroom Voice Analytics",
      subtitle: "FastAPI audio processing pipeline with FFmpeg normalization, VAD chunking, and dual transcription",
      repo: "https://github.com/Abhishekk039/Class-Room-Analysis-",
      flow: [
        { layer: "INPUT", label: "Classroom Audio" },
        { layer: "PREPROCESS", label: "FFmpeg (16 kHz Mono)" },
        { layer: "SEGMENT", label: "VAD + Overlap Chunks" },
        { layer: "EXTERNAL API", label: "Faster-Whisper / Gemini" },
        { layer: "ANALYTICS", label: "Speaker Participation" }
      ],
      points: [
        "FastAPI-based audio processing backend orchestrating recording ingestion and analysis endpoints.",
        "FFmpeg audio preprocessing normalizing classroom recordings to 16 kHz mono format.",
        "Voice Activity Detection (VAD) and overlapping audio chunk segmentation for speech boundaries.",
        "Faster-Whisper / Google Gemini transcription pipeline converting speech chunks into structured transcripts.",
        "Teacher/student speaker identification and classroom participation analytics."
      ],
      stack: ["FastAPI", "Python", "FFmpeg (16 kHz)", "VAD", "Faster-Whisper", "Gemini API"]
    },
    skinfluence: {
      title: "Skinfluence",
      subtitle: "AI-powered skincare recommendation system built with Python & predictive modeling",
      repo: "https://github.com/Abhishekk039/Skin-fluence",
      flow: [
        { layer: "INPUT", label: "Skin & Sensitivity Profile" },
        { layer: "BACKEND", label: "Python ML Pipeline" },
        { layer: "MODEL", label: "Attribute Classifier" },
        { layer: "FILTER", label: "Ingredient Matching" },
        { layer: "OUTPUT", label: "Curated Regimen" }
      ],
      points: [
        "Collects user skin attributes, condition indicators, and ingredient sensitivities.",
        "Python data modeling pipeline prepares structured skin feature vectors.",
        "Predictive machine learning classifier evaluates skin attributes and conditions.",
        "Multi-factor filter cross-references user ingredient sensitivities against product formulations.",
        "Outputs tailored cosmetic product recommendations and curated skincare regimens."
      ],
      stack: ["Python", "Machine Learning", "Recommendation Engine", "Data Modeling", "Predictive Analytics"]
    },
    mcp: {
      title: "MCP Threat Detection System",
      subtitle: "Model Context Protocol security investigation and automated threat triage platform",
      repo: "https://github.com/Abhishekk039/MCP-Threat-Detection-System",
      flow: [
        { layer: "TELEMETRY", label: "Logs & Events" },
        { layer: "PROTOCOL", label: "MCP Tool Server" },
        { layer: "EXTERNAL API", label: "LLM Reasoning Loop" },
        { layer: "DETECTION", label: "Anomaly Alerting" },
        { layer: "OUTPUT", label: "Incident Triage" }
      ],
      points: [
        "Ingests system logs and security event telemetry for contextual inspection.",
        "Model Context Protocol (MCP) server exposes specialized security inspection tools to LLMs.",
        "LLM reasoning loop invokes MCP tools directly to inspect and correlate event evidence.",
        "Identifies suspicious activity patterns and triggers anomalous event alerting.",
        "Produces automated incident triage summaries in Python to accelerate security review."
      ],
      stack: ["Model Context Protocol (MCP)", "Python", "LLMs", "Cybersecurity", "Automated Triage"]
    }
  };

  function setArchModalStep(stepIdx, totalSteps) {
    var nodes = archFlowStrip ? archFlowStrip.querySelectorAll(".arch-flow-node") : [];
    var items = archDetailsList ? archDetailsList.querySelectorAll(".arch-detail-item") : [];

    nodes.forEach(function (n, idx) {
      n.classList.toggle("is-active", idx === stepIdx);
      n.classList.toggle("is-done", stepIdx >= 0 && idx < stepIdx);
    });
    items.forEach(function (it, idx) {
      it.classList.toggle("is-active", idx === stepIdx);
    });

    var ratio = stepIdx < 0 || totalSteps <= 1 ? 0 : stepIdx / (totalSteps - 1);
    if (archModalSvgProgress) {
      archModalSvgProgress.style.strokeDashoffset = (960 - ratio * 960).toFixed(1);
    }
    if (archModalSvgPacket) {
      archModalSvgPacket.setAttribute("cx", (20 + ratio * 960).toFixed(1));
    }
  }

  function resetArchFlow() {
    clearInterval(archFlowTimer);
    archFlowTimer = null;
    var data = projectArchitectures[activeArchKey];
    setArchModalStep(-1, data ? data.flow.length : 1);
  }

  function playArchFlow() {
    var data = projectArchitectures[activeArchKey];
    if (!data) return;
    clearInterval(archFlowTimer);

    var total = data.flow.length;
    if (prefersReducedMotion) {
      setArchModalStep(total - 1, total);
      return;
    }

    var current = 0;
    setArchModalStep(current, total);
    archFlowTimer = setInterval(function () {
      current++;
      if (current >= total) {
        clearInterval(archFlowTimer);
        archFlowTimer = null;
        return;
      }
      setArchModalStep(current, total);
    }, 650);
  }

  function openArchModal(key) {
    var data = projectArchitectures[key];
    if (!archModal || !data) return;
    activeArchKey = key;

    archModalTitle.textContent = data.title;
    archModalSubtitle.textContent = data.subtitle;
    archRepoLink.href = data.repo;

    archFlowStrip.innerHTML = "";
    data.flow.forEach(function (step, idx) {
      var node = document.createElement("button");
      node.type = "button";
      node.className = "arch-flow-node";
      var layerSpan = document.createElement("span");
      layerSpan.className = "arch-flow-layer";
      layerSpan.textContent = step.layer;
      var labelSpan = document.createElement("span");
      labelSpan.textContent = step.label;
      node.appendChild(layerSpan);
      node.appendChild(labelSpan);
      node.addEventListener("click", function () {
        clearInterval(archFlowTimer);
        setArchModalStep(idx, data.flow.length);
      });
      archFlowStrip.appendChild(node);

      if (idx < data.flow.length - 1) {
        var arrow = document.createElement("span");
        arrow.className = "arch-flow-arrow";
        arrow.textContent = "\u2192";
        archFlowStrip.appendChild(arrow);
      }
    });

    archDetailsList.innerHTML = "";
    data.points.forEach(function (pt, idx) {
      var item = document.createElement("div");
      item.className = "arch-detail-item";
      item.setAttribute("tabindex", "0");
      var num = document.createElement("span");
      num.className = "arch-detail-idx";
      num.textContent = "0" + (idx + 1);
      var txt = document.createElement("span");
      txt.textContent = pt;
      item.appendChild(num);
      item.appendChild(txt);
      item.addEventListener("click", function () {
        clearInterval(archFlowTimer);
        setArchModalStep(idx, data.flow.length);
      });
      item.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          clearInterval(archFlowTimer);
          setArchModalStep(idx, data.flow.length);
        }
      });
      archDetailsList.appendChild(item);
    });

    archStackChips.innerHTML = "";
    data.stack.forEach(function (s) {
      var chip = document.createElement("span");
      chip.className = "tech-chip";
      chip.textContent = s;
      archStackChips.appendChild(chip);
    });

    archModal.classList.add("is-open");
    archModal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    playArchFlow();
  }

  function closeArchModal() {
    if (!archModal) return;
    clearInterval(archFlowTimer);
    archModal.classList.remove("is-open");
    archModal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }

  document.querySelectorAll(".btn-view-arch").forEach(function (btn) {
    btn.addEventListener("click", function () {
      openArchModal(btn.getAttribute("data-arch"));
    });
  });

  if (archReplayBtn) archReplayBtn.addEventListener("click", playArchFlow);
  if (archResetBtn) archResetBtn.addEventListener("click", resetArchFlow);
  if (archModalClose) archModalClose.addEventListener("click", closeArchModal);
  if (archOverlay) archOverlay.addEventListener("click", closeArchModal);

  // ---------------------------------------------------------
  // 15. RESUME PREVIEW MODAL (VIEW + DOWNLOAD)
  // ---------------------------------------------------------
  var resumeModal = document.getElementById("resumeModal");
  var resumeOverlay = document.getElementById("resumeOverlay");
  var resumeModalClose = document.getElementById("resumeModalClose");
  var resumePdfWrap = document.getElementById("resumePdfWrap");
  var resumePdfFrame = document.getElementById("resumePdfFrame");
  var resumeFallback = document.getElementById("resumeFallback");
  var navViewResumeBtn = document.getElementById("navViewResumeBtn");
  var heroViewResumeBtn = document.getElementById("heroViewResumeBtn");
  var resumePdfChecked = false;
  var resumePdfAvailable = false;

  function openResumeModal() {
    if (!resumeModal) return;
    resumeModal.classList.add("is-open");
    resumeModal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";

    if (!resumePdfChecked) {
      resumePdfChecked = true;
      if (window.location.protocol !== "file:" && typeof fetch === "function") {
        fetch("Abhishek.M_O.pdf", { method: "HEAD" }).then(function (res) {
          if (res.ok) {
            resumePdfAvailable = true;
            if (resumePdfFrame) resumePdfFrame.src = "Abhishek.M_O.pdf";
            if (resumePdfWrap) resumePdfWrap.hidden = false;
            if (resumeFallback) resumeFallback.hidden = true;
          }
        }).catch(function () { /* keep structured view fallback */ });
      }
    } else if (resumePdfAvailable && resumePdfWrap && resumeFallback) {
      resumePdfWrap.hidden = false;
      resumeFallback.hidden = true;
    }
  }

  function closeResumeModal() {
    if (!resumeModal) return;
    resumeModal.classList.remove("is-open");
    resumeModal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }

  if (navViewResumeBtn) navViewResumeBtn.addEventListener("click", openResumeModal);
  if (heroViewResumeBtn) heroViewResumeBtn.addEventListener("click", openResumeModal);
  if (resumeModalClose) resumeModalClose.addEventListener("click", closeResumeModal);
  if (resumeOverlay) resumeOverlay.addEventListener("click", closeResumeModal);

  ["navDownloadResumeLink", "heroDownloadResumeLink", "modalDownloadResumeLink"].forEach(function (id) {
    var dlLink = document.getElementById(id);
    if (!dlLink) return;
    dlLink.addEventListener("click", function (e) {
      if (window.location.protocol !== "file:" && typeof fetch === "function" && !resumePdfAvailable) {
        e.preventDefault();
        fetch("Abhishek.M_O.pdf", { method: "HEAD" }).then(function (res) {
          if (res.ok) {
            resumePdfAvailable = true;
            var temp = document.createElement("a");
            temp.href = "Abhishek.M_O.pdf";
            temp.download = "Abhishek_MO_Resume.pdf";
            document.body.appendChild(temp);
            temp.click();
            document.body.removeChild(temp);
          } else {
            openResumeModal();
            showToast("Place Abhishek.M_O.pdf in the site folder to download PDF");
          }
        }).catch(function () {
          openResumeModal();
          showToast("Place Abhishek.M_O.pdf in the site folder to download PDF");
        });
      }
    });
  });

  // ---------------------------------------------------------
  // 16. CLICKABLE CERTIFICATION CARDS
  // ---------------------------------------------------------
  document.querySelectorAll(".cert-card-btn").forEach(function (card) {
    card.addEventListener("click", function () {
      var issuer = card.getAttribute("data-cert-issuer") || "Issuer";
      var title = card.getAttribute("data-cert-title") || "Certification";
      var url = (card.getAttribute("data-cert-url") || "").trim();
      var certId = (card.getAttribute("data-cert-id") || "").trim();

      if (url) {
        window.open(url, "_blank", "noopener,noreferrer");
      } else if (certId) {
        copyText(certId, issuer + " Credential ID copied: " + certId);
      } else {
        showToast(issuer + " — " + title + " (credential link pending)");
      }
    });
  });

  // ---------------------------------------------------------
  // 17. MAILTO SMART COMPOSER
  // ---------------------------------------------------------
  var smartMailForm = document.getElementById("smartMailForm");
  var mailSenderName = document.getElementById("mailSenderName");
  var mailSenderEmail = document.getElementById("mailSenderEmail");
  var mailSubject = document.getElementById("mailSubject");
  var mailBody = document.getElementById("mailBody");
  var copyComposedBtn = document.getElementById("copyComposedBtn");

  document.querySelectorAll(".preset-chip").forEach(function (chip) {
    chip.addEventListener("click", function () {
      var preset = chip.getAttribute("data-preset");
      if (preset === "hiring") {
        if (mailSubject) mailSubject.value = "Software Engineer / Java Full-Stack Opportunity — Abhishek M O";
        if (mailBody) mailBody.value = "Hi Abhishek,\n\nWe reviewed your portfolio (Java 17, Spring Boot, React, and AI/RAG projects) and would like to schedule a conversation regarding an engineering opportunity.\n\nBest regards,";
      } else if (preset === "project") {
        if (mailSubject) mailSubject.value = "AI / Full-Stack Project Inquiry — Abhishek M O";
        if (mailBody) mailBody.value = "Hi Abhishek,\n\nI saw your work on RAG, MCP, and full-stack systems and would love to discuss collaborating on a project.\n\nBest,";
      }
      if (mailSenderName) mailSenderName.focus();
    });
  });

  function buildComposedText() {
    var name = mailSenderName ? mailSenderName.value.trim() : "";
    var email = mailSenderEmail ? mailSenderEmail.value.trim() : "";
    var body = mailBody ? mailBody.value.trim() : "";
    var footer = [];
    if (name) footer.push("From: " + name);
    if (email) footer.push("Reply-To: " + email);
    return body + (footer.length ? "\n\n---\n" + footer.join("\n") : "");
  }

  if (smartMailForm) {
    smartMailForm.addEventListener("submit", function (e) {
      e.preventDefault();
      var subject = mailSubject ? mailSubject.value.trim() : "Portfolio Inquiry";
      var fullBody = buildComposedText();
      var mailtoUrl = "mailto:moabhishek039@gmail.com?subject=" +
        encodeURIComponent(subject) + "&body=" + encodeURIComponent(fullBody);
      window.location.href = mailtoUrl;
      showToast("Opening email composer for moabhishek039@gmail.com");
    });
  }

  if (copyComposedBtn) {
    copyComposedBtn.addEventListener("click", function () {
      var subject = mailSubject ? mailSubject.value.trim() : "";
      var text = (subject ? "Subject: " + subject + "\n\n" : "") + buildComposedText();
      if (!text.trim()) {
        showToast("Enter a message or pick a preset first");
        return;
      }
      copyText(text, "Formatted message copied to clipboard");
    });
  }

  // ---------------------------------------------------------
  // 18. INTERACTIVE ENGINEERING COMMAND CENTER (ABOUT)
  // ---------------------------------------------------------
  var cmdCenterRows = document.querySelectorAll(".cmd-center-row");
  var cmdCenterDetail = document.getElementById("cmdCenterDetail");

  var ccDetails = {
    java: {
      msg: "Java Development (ACTIVE): Core Java 17, OOP, Collections, Multithreading & Streams — applied in Enterprise HRMS and JSpiders training.",
      action: "scrollSkills"
    },
    spring: {
      msg: "Spring Boot (LEARNING): Actively training at JSpiders Bengaluru while building Enterprise HRMS (Spring Web, Security, Data JPA).",
      action: "filterFullstack"
    },
    react: {
      msg: "React Development (ACTIVE): Component-driven UIs built for Auto Legal Drafting System and Enterprise HRMS dashboard.",
      action: "filterFullstack"
    },
    ai: {
      msg: "AI / RAG Integration (IMPLEMENTED): Built Auto Legal RAG (Embeddings + Cosine + Gemini), Classroom Voice Analytics & MCP Threat Detection.",
      action: "filterAi"
    },
    sql: {
      msg: "SQL / Database (ACTIVE): Relational modeling, Joins, Indexing, ACID & Flyway migrations in MySQL/Oracle SQL, plus MongoDB.",
      action: "scrollSkills"
    },
    github: {
      msg: "GitHub (CONNECTED): Live repository telemetry synced from github.com/Abhishekk039.",
      action: "scrollGithub"
    }
  };

  cmdCenterRows.forEach(function (row) {
    row.addEventListener("click", function () {
      var key = row.getAttribute("data-cc-key");
      var info = ccDetails[key];
      cmdCenterRows.forEach(function (r) { r.classList.remove("is-active"); });
      row.classList.add("is-active");
      if (!info) return;
      if (cmdCenterDetail) cmdCenterDetail.textContent = info.msg;

      if (info.action === "filterFullstack") {
        applyProjectFilter("fullstack");
        var workSec = document.getElementById("work");
        if (workSec) workSec.scrollIntoView({ behavior: "smooth" });
      } else if (info.action === "filterAi") {
        applyProjectFilter("ai");
        var workSec2 = document.getElementById("work");
        if (workSec2) workSec2.scrollIntoView({ behavior: "smooth" });
      } else if (info.action === "scrollGithub") {
        var ghPanel = document.getElementById("githubTelemetryPanel");
        if (ghPanel) ghPanel.scrollIntoView({ behavior: "smooth" });
      } else if (info.action === "scrollSkills") {
        var skillsSec = document.getElementById("skills");
        if (skillsSec) skillsSec.scrollIntoView({ behavior: "smooth" });
      }
    });
  });

  // ---------------------------------------------------------
  // 19. INTERACTIVE EVOLUTION PIPELINE (2022–PRESENT)
  // ---------------------------------------------------------
  var evoStageBtns = document.querySelectorAll(".evo-stage-btn");
  var evoStageBadge = document.getElementById("evoStageBadge");
  var evoStageHeading = document.getElementById("evoStageHeading");
  var evoStageSummary = document.getElementById("evoStageSummary");
  var evoProjectPill = document.getElementById("evoProjectPill");
  var evoNodesGrid = document.getElementById("evoNodesGrid");
  var evoDepChain = document.getElementById("evoDepChain");

  var evolutionStages = [
    {
      badge: "Stage 01 of 04",
      heading: "Stage 01: Foundations (2022\u20132024)",
      summary: "Computer Science and Engineering \u2013 APJ Abdul Kalam Technological University (KTU)",
      project: "Core CS Foundation",
      nodes: [
        { name: "C Programming", level: "CORE" },
        { name: "Java Fundamentals", level: "CORE" },
        { name: "Object-Oriented Programming", level: "CORE" },
        { name: "Data Structures & Algorithms", level: "CORE" },
        { name: "DBMS & CS Fundamentals", level: "CORE" }
      ],
      chain: ["C & OOP", "Java Fundamentals", "DSA", "DBMS Foundations"]
    },
    {
      badge: "Stage 02 of 04",
      heading: "Stage 02: Full-Stack Development (2024\u20132025)",
      summary: "Web architecture, relational & NoSQL persistence, and predictive product builds",
      project: "Project: Skinfluence",
      nodes: [
        { name: "React.js", level: "ACTIVE" },
        { name: "Node.js & Express.js", level: "ACTIVE" },
        { name: "JavaScript (ES6+)", level: "ACTIVE" },
        { name: "MySQL & MongoDB", level: "ACTIVE" },
        { name: "Full-Stack Web Apps", level: "APPLIED" },
        { name: "Skinfluence (ML Recs)", level: "PROJECT" }
      ],
      chain: ["JavaScript", "React.js + Express", "MySQL / MongoDB", "Full-Stack Apps"]
    },
    {
      badge: "Stage 03 of 04",
      heading: "Stage 03: Applied AI & Security (2025\u20132026)",
      summary: "RAG retrieval pipelines, audio transcription systems, and MCP-driven security tooling",
      project: "Projects: Auto Legal, Voice Analytics, MCP",
      nodes: [
        { name: "LLM Integration", level: "APPLIED" },
        { name: "RAG (Embeddings + Cosine)", level: "APPLIED" },
        { name: "Gemini API", level: "APPLIED" },
        { name: "Faster-Whisper & Audio", level: "APPLIED" },
        { name: "Model Context Protocol", level: "APPLIED" },
        { name: "AI Security Tooling", level: "PROJECT" }
      ],
      chain: ["Python / FastAPI", "Embeddings + Cosine RAG", "Gemini / MCP", "AI Applications"]
    },
    {
      badge: "Stage 04 of 04",
      heading: "Stage 04: Enterprise Java (May 2026\u2013Present)",
      summary: "Structured Java Full Stack Development Training at JSpiders, Bengaluru",
      project: "Project: Enterprise HRMS",
      nodes: [
        { name: "Java 17", level: "ACTIVE" },
        { name: "Spring Boot", level: "TRAINING", training: true },
        { name: "Spring Security", level: "TRAINING", training: true },
        { name: "Hibernate / JPA", level: "TRAINING", training: true },
        { name: "MySQL & Flyway", level: "ACTIVE" },
        { name: "REST API Development", level: "ACTIVE" },
        { name: "JSpiders Bengaluru", level: "ACTIVE" }
      ],
      chain: ["Java", "Spring Boot", "Spring Security", "Enterprise HRMS"]
    }
  ];

  function renderEvolutionStage(idx) {
    var stage = evolutionStages[idx];
    if (!stage) return;

    evoStageBtns.forEach(function (btn, bIdx) {
      var active = bIdx === idx;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-selected", active ? "true" : "false");
    });

    if (evoStageBadge) evoStageBadge.textContent = stage.badge;
    if (evoStageHeading) evoStageHeading.textContent = stage.heading;
    if (evoStageSummary) evoStageSummary.textContent = stage.summary;
    if (evoProjectPill) evoProjectPill.textContent = stage.project;

    if (evoNodesGrid) {
      evoNodesGrid.innerHTML = "";
      stage.nodes.forEach(function (n, nIdx) {
        var chip = document.createElement("span");
        chip.className = "evo-node-chip";
        if (n.training) chip.setAttribute("data-level", "training");
        chip.style.animationDelay = (nIdx * 45) + "ms";
        var label = document.createTextNode(n.name + " ");
        var badge = document.createElement("i");
        badge.textContent = n.level;
        chip.appendChild(label);
        chip.appendChild(badge);
        evoNodesGrid.appendChild(chip);
      });
    }

    if (evoDepChain) {
      evoDepChain.innerHTML = "";
      stage.chain.forEach(function (item, cIdx) {
        var step = document.createElement("span");
        step.className = "evo-dep-step";
        step.textContent = item;
        evoDepChain.appendChild(step);
        if (cIdx < stage.chain.length - 1) {
          var arr = document.createElement("span");
          arr.className = "evo-dep-arrow";
          arr.textContent = "\u2192";
          evoDepChain.appendChild(arr);
        }
      });
    }
  }

  evoStageBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      renderEvolutionStage(parseInt(btn.getAttribute("data-evo-stage") || "0", 10));
    });
  });
  renderEvolutionStage(0);

  // ---------------------------------------------------------
  // 20. LIVE REQUEST LIFECYCLE SIMULATOR (SKILLS)
  // ---------------------------------------------------------
  var archModeBtns = document.querySelectorAll(".arch-mode-btn");
  var archSimNodes = document.getElementById("archSimNodes");
  var archSimProgressLine = document.getElementById("archSimProgressLine");
  var archSimPacket = document.getElementById("archSimPacket");
  var simTraceBtn = document.getElementById("simTraceBtn");
  var simResetBtn = document.getElementById("simResetBtn");
  var archTraceBadge = document.getElementById("archTraceBadge");
  var archTraceText = document.getElementById("archTraceText");
  var currentSimMode = "java";
  var simTimer = null;

  var simModes = {
    java: {
      steps: [
        {
          step: "01",
          title: "React Admin Dashboard",
          meta: "Frontend UI",
          detail: "Step 01 [Simulated]: React Admin Dashboard dispatches an authenticated REST request (employee/HR action)."
        },
        {
          step: "02",
          title: "Spring Security",
          meta: "Auth & Authorization",
          detail: "Step 02 [Simulated]: Spring Security intercepts the request, validates credentials, and checks role permissions."
        },
        {
          step: "03",
          title: "Spring Boot Controller",
          meta: "Java 17 REST Layer",
          detail: "Step 03 [Simulated]: Spring Boot Controller validates DTOs and delegates business logic to the service layer."
        },
        {
          step: "04",
          title: "JPA / Hibernate",
          meta: "ORM Mapping",
          detail: "Step 04 [Simulated]: Spring Data JPA & Hibernate translate domain entities into parameterized SQL operations."
        },
        {
          step: "05",
          title: "MySQL Database",
          meta: "Flyway Schema",
          detail: "Step 05 [Simulated]: MySQL executes the transaction against Flyway-versioned tables and returns the response."
        }
      ]
    },
    ai: {
      steps: [
        {
          step: "01",
          title: "User Query",
          meta: "Legal Input",
          detail: "Step 01 [Simulated]: User submits a legal drafting prompt through the React interface (JWT role verified)."
        },
        {
          step: "02",
          title: "Text Embeddings",
          meta: "Vector Encoding",
          detail: "Step 02 [Simulated]: The query is converted into dense vector embeddings so semantic meaning can be matched."
        },
        {
          step: "03",
          title: "Cosine Similarity Retrieval",
          meta: "Vector Search",
          detail: "Step 03 [Simulated]: Cosine similarity ranks stored legal templates/clauses to find the closest semantic matches."
        },
        {
          step: "04",
          title: "Relevant Context",
          meta: "Grounded Clauses",
          detail: "Step 04 [Simulated]: Top-ranked clauses ground the prompt in verified legal structure, reducing hallucination."
        },
        {
          step: "05",
          title: "Gemini API",
          meta: "AI Synthesis",
          detail: "Step 05 [Simulated]: Gemini API combines user intent with retrieved legal context to draft accurate language."
        },
        {
          step: "06",
          title: "Generated Legal Document",
          meta: "Review Ready",
          detail: "Step 06 [Simulated]: Structured legal draft is persisted in MongoDB and routed for lawyer verification/review."
        }
      ]
    }
  };

  function setSimStep(idx) {
    var steps = simModes[currentSimMode].steps;
    var nodeEls = archSimNodes ? archSimNodes.querySelectorAll(".arch-node") : [];

    nodeEls.forEach(function (el, nIdx) {
      el.classList.toggle("is-sim-active", nIdx === idx);
      el.classList.toggle("is-sim-done", idx >= 0 && nIdx < idx);
    });

    var ratio = idx < 0 || steps.length <= 1 ? 0 : idx / (steps.length - 1);
    if (archSimProgressLine) {
      archSimProgressLine.style.strokeDashoffset = (960 - ratio * 960).toFixed(1);
    }
    if (archSimPacket) {
      archSimPacket.setAttribute("cx", (20 + ratio * 960).toFixed(1));
    }

    if (idx >= 0 && steps[idx]) {
      if (archTraceBadge) {
        archTraceBadge.textContent = idx === steps.length - 1 ? "SIMULATED // COMPLETE" : "STEP " + steps[idx].step;
      }
      if (archTraceText) archTraceText.textContent = steps[idx].detail;
    } else {
      if (archTraceBadge) archTraceBadge.textContent = "READY";
      if (archTraceText) {
        archTraceText.textContent = "Click \"SIMULATE REQUEST\" or select any layer to inspect its responsibility (illustrative simulation).";
      }
    }
  }

  function renderSimMode(mode) {
    currentSimMode = simModes[mode] ? mode : "java";
    clearInterval(simTimer);
    simTimer = null;

    archModeBtns.forEach(function (btn) {
      var active = btn.getAttribute("data-arch-mode") === currentSimMode;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-selected", active ? "true" : "false");
    });

    if (!archSimNodes) return;
    archSimNodes.innerHTML = "";
    simModes[currentSimMode].steps.forEach(function (st, idx) {
      var node = document.createElement("button");
      node.type = "button";
      node.className = "arch-node" + (idx === 2 ? " arch-node--accent" : "");
      var s1 = document.createElement("span");
      s1.className = "arch-step";
      s1.textContent = st.step;
      var s2 = document.createElement("strong");
      s2.className = "arch-title";
      s2.textContent = st.title;
      var s3 = document.createElement("span");
      s3.className = "arch-meta";
      s3.textContent = st.meta;
      node.appendChild(s1);
      node.appendChild(s2);
      node.appendChild(s3);
      node.addEventListener("click", function () {
        clearInterval(simTimer);
        simTimer = null;
        setSimStep(idx);
      });
      archSimNodes.appendChild(node);
    });

    setSimStep(-1);
  }

  function runRequestSimulation() {
    var steps = simModes[currentSimMode].steps;
    clearInterval(simTimer);

    if (prefersReducedMotion) {
      setSimStep(steps.length - 1);
      return;
    }

    var idx = 0;
    setSimStep(idx);
    simTimer = setInterval(function () {
      idx++;
      if (idx >= steps.length) {
        clearInterval(simTimer);
        simTimer = null;
        return;
      }
      setSimStep(idx);
    }, 700);
  }

  archModeBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      renderSimMode(btn.getAttribute("data-arch-mode"));
    });
  });
  if (simTraceBtn) simTraceBtn.addEventListener("click", runRequestSimulation);
  if (simResetBtn) simResetBtn.addEventListener("click", function () {
    clearInterval(simTimer);
    simTimer = null;
    setSimStep(-1);
  });
  renderSimMode("java");

  // Keyboard ArrowLeft/ArrowRight navigation for all tablists
  document.querySelectorAll('[role="tablist"]').forEach(function (tablist) {
    var tabs = Array.prototype.slice.call(tablist.querySelectorAll('[role="tab"]'));
    if (tabs.length < 2) return;
    tablist.addEventListener("keydown", function (e) {
      var idx = tabs.indexOf(document.activeElement);
      if (idx === -1) return;
      if (e.key === "ArrowRight") {
        e.preventDefault();
        var next = tabs[(idx + 1) % tabs.length];
        next.focus();
        next.click();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        var prev = tabs[(idx - 1 + tabs.length) % tabs.length];
        prev.focus();
        prev.click();
      }
    });
  });

})();
