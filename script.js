(() => {
  const data = window.portfolio;
  const root = document.documentElement;
  const byId = (id) => document.getElementById(id);

  function element(tag, text, className) {
    const node = document.createElement(tag);
    if (text) node.textContent = text;
    if (className) node.className = className;
    return node;
  }

  function icon(name) {
    const namespace = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(namespace, "svg");
    const use = document.createElementNS(namespace, "use");
    svg.setAttribute("class", "icon");
    svg.setAttribute("aria-hidden", "true");
    use.setAttribute("href", "#icon-" + name);
    svg.append(use);
    return svg;
  }

  function link(label, url, className, iconName) {
    const anchor = element("a", label, className);
    anchor.href = url;
    if (url.startsWith("https://")) {
      anchor.target = "_blank";
      anchor.rel = "noopener noreferrer";
    }
    if (iconName) anchor.prepend(icon(iconName));
    return anchor;
  }

  function entry(title, status, context, details) {
    const article = element("article", null, "entry");
    const heading = element("div", null, "entry-heading");
    heading.append(element("h3", title));
    if (status) heading.append(element("p", status, "entry-status"));
    article.append(heading);
    if (context) article.append(element("p", context, "entry-context"));
    if (details) article.append(element("p", details, "entry-detail"));
    return article;
  }

  function projectEntry(project) {
    const article = entry(project.name);
    article.append(
      element("p", [project.problem, project.implementation, project.outcome].filter(Boolean).join(" "), "project-description"),
      element("p", project.technologies.join(" · "), "project-tech"),
    );
    const actions = element("div", null, "project-actions");
    const repository = link("GitHub", project.repository, "button", "github");
    repository.setAttribute("aria-label", "GitHub repository for " + project.name);
    actions.append(repository);
    if (project.demo) {
      const demo = link("Live demo", project.demo, "button");
      demo.setAttribute("aria-label", "Live demo of " + project.name);
      actions.append(demo);
    }
    article.append(actions);
    return article;
  }

  function definition(term, description) {
    const row = element("div");
    const value = element("dd");
    value.append(description);
    row.append(element("dt", term), value);
    return row;
  }

  document.querySelectorAll("[data-name]").forEach((node) => {
    node.textContent = data.name;
  });
  byId("role").textContent = data.role;
  byId("bio").textContent = data.bio;
  byId("year").textContent = new Date().getFullYear();
  byId("location").textContent = data.location;
  const university = data.education[0];
  if (university) {
    byId("intro-education").textContent = university.qualification + " · " + university.institution;
  }
  const photo = byId("profile-photo");
  photo.alt = "Portrait of " + data.name;
  photo.src = data.photo;

  const socialLinks = byId("social-links");
  const contactList = byId("contact-entries");
  const contactForm = byId("contact-form");
  const formStatus = byId("form-status");
  const emailContact = data.contacts.find((contact) => contact.url.startsWith("mailto:"));

  function setFormStatus(type, message, mailtoUrl) {
    if (!formStatus) return;
    formStatus.className = "form-status" + (type ? " is-" + type : "");
    formStatus.replaceChildren(document.createTextNode(message));
    if (mailtoUrl) {
      formStatus.append(" ");
      const fallback = element("a", "Send via email app", null);
      fallback.href = mailtoUrl;
      formStatus.append(fallback, ".");
    }
  }

  function buildMailto(recipient, name, senderEmail, subject, message) {
    const body = [
      "Name: " + name,
      "Email: " + senderEmail,
      "",
      message,
    ].join("\n");
    return (
      "mailto:" +
      recipient +
      "?subject=" +
      encodeURIComponent(subject || "Portfolio inquiry") +
      "&body=" +
      encodeURIComponent(body)
    );
  }

  if (emailContact && contactForm) {
    const recipient = emailContact.value;
    contactForm.action = "https://formsubmit.co/" + recipient;

    contactForm.addEventListener("submit", (event) => {
      const formData = new FormData(contactForm);
      const senderName = String(formData.get("name") || "").trim();
      const senderEmail = String(formData.get("email") || "").trim();
      const subject = String(formData.get("subject") || "").trim();
      const message = String(formData.get("message") || "").trim();

      if (!senderName || !senderEmail || !subject || !message) {
        event.preventDefault();
        setFormStatus("error", "Please fill out your name, a valid email, subject, and message.");
        return;
      }

      if (window.location.protocol === "file:") {
        event.preventDefault();
        setFormStatus(
          "error",
          "The contact form requires a website connection. You can send your message using your email app:",
          buildMailto(recipient, senderName, senderEmail, subject, message),
        );
        return;
      }

      setFormStatus("", "Continuing to FormSubmit.");
    });
  } else if (contactForm) {
    contactForm.hidden = true;
  }
  for (const contact of data.contacts) {
    const item = element("li");
    item.append(link(contact.label, contact.url, null, contact.icon));
    socialLinks.append(item);

    const row = definition(contact.label, link(contact.value, contact.url));
    if (contact.url.startsWith("mailto:") && navigator.clipboard) {
      const copy = element("button", "Copy", "button copy-button");
      copy.type = "button";
      copy.setAttribute("aria-label", "Copy email address");
      copy.addEventListener("click", async () => {
        const feedback = byId("copy-status");
        try {
          await navigator.clipboard.writeText(contact.value);
          feedback.textContent = "Email address copied.";
        } catch {
          feedback.textContent = "Select the email address above to copy it.";
        }
      });
      row.lastElementChild.append(copy);
    }
    contactList.append(row);
  }

  const experience = [...data.experience, ...data.research];
  byId("experience").hidden = experience.length === 0;
  byId("experience-entries").append(...experience.map((item) =>
    entry(item.title, item.status, item.organization, item.description),
  ));
  byId("all-repositories").href = data.repositories;
  byId("project-entries").append(...data.projects.map(projectEntry));
  byId("skill-entries").append(...data.skills.map((skill) =>
    definition(skill.category, skill.items.join(", ")),
  ));
  byId("education-entries").append(...data.education.map((item) =>
    entry(item.institution, item.status, item.qualification, item.details),
  ));

  const navList = byId("nav-links");
  const sections = [...document.querySelectorAll("main > section[id]:not([hidden])")];
  const navLinks = sections.map((section) => {
    const item = element("li");
    const label = section.id === "about" ? "About" : section.querySelector("h2").textContent;
    const anchor = link(label, "#" + section.id);
    item.append(anchor);
    navList.append(item);
    return anchor;
  });

  const themeButton = byId("theme-toggle");
  function setTheme(theme) {
    root.dataset.theme = theme;
    const label = theme === "dark" ? "Switch to light mode" : "Switch to dark mode";
    themeButton.setAttribute("aria-label", label);
    themeButton.title = label;
  }

  setTheme(root.dataset.theme);
  themeButton.addEventListener("click", () => {
    const theme = root.dataset.theme === "light" ? "dark" : "light";
    setTheme(theme);
    try {
      localStorage.setItem("cv-theme", theme);
    } catch {}
  });

  const menuButton = byId("menu-toggle");
  const mobileNav = window.matchMedia("(max-width: 56rem)");
  function setMenu(open) {
    navList.classList.toggle("is-open", open);
    menuButton.setAttribute("aria-expanded", String(open));
    menuButton.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
  }

  menuButton.addEventListener("click", () => {
    const open = !navList.classList.contains("is-open");
    setMenu(open);
    if (open) navLinks[0]?.focus({ preventScroll: true });
  });
  mobileNav.addEventListener("change", () => setMenu(false));
  navLinks.forEach((anchor, index) => anchor.addEventListener("click", () => {
    if (navList.classList.contains("is-open")) {
      setMenu(false);
      sections[index].focus({ preventScroll: true });
    }
  }));
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && navList.classList.contains("is-open")) {
      setMenu(false);
      menuButton.focus();
    }
  });
  document.addEventListener("click", (event) => {
    if (navList.classList.contains("is-open") && !event.target.closest(".site-nav")) setMenu(false);
  });

  let updateFrame;
  function updateNavigation() {
    updateFrame = null;
    const headerHeight = document.querySelector(".site-header").offsetHeight;
    const activationLine = headerHeight + 32;
    let current = 0;
    sections.forEach((section, index) => {
      if (section.getBoundingClientRect().top <= activationLine) current = index;
    });
    if (scrollY > 0 && Math.ceil(scrollY + innerHeight) >= document.documentElement.scrollHeight) {
      current = sections.length - 1;
    }
    navLinks.forEach((anchor, index) => {
      if (index === current) anchor.setAttribute("aria-current", "location");
      else anchor.removeAttribute("aria-current");
    });
  }

  function scheduleNavigationUpdate() {
    if (updateFrame == null) updateFrame = requestAnimationFrame(updateNavigation);
  }

  window.addEventListener("scroll", scheduleNavigationUpdate, { passive: true });
  window.addEventListener("resize", scheduleNavigationUpdate);
  scheduleNavigationUpdate();

  function loadScript(source) {
    return new Promise((resolve, reject) => {
      const script = element("script");
      script.src = source;
      script.onload = resolve;
      script.onerror = () => {
        script.remove();
        reject(new Error("Could not load " + source));
      };
      document.head.append(script);
    });
  }

  const download = document.querySelector("[data-download]");
  const status = byId("download-status");
  let statusTimer;
  download.addEventListener("click", async () => {
    if (download.hasAttribute("aria-busy")) return;
    clearTimeout(statusTimer);
    download.setAttribute("aria-busy", "true");
    status.textContent = "Preparing your CV…";

    try {
      if (!window.PDFLib) await loadScript("vendor/pdf-lib-1.17.1.min.js");
      if (!window.createPortfolioCV) await loadScript("cv.js");
      const bytes = await window.createPortfolioCV(data);
      const url = URL.createObjectURL(new Blob([bytes], { type: "application/pdf" }));
      const file = element("a");
      file.href = url;
      file.download = data.cvFilename;
      document.body.append(file);
      file.click();
      file.remove();
      setTimeout(() => URL.revokeObjectURL(url), 10000);
      status.textContent = "CV download started.";
      statusTimer = setTimeout(() => { status.textContent = ""; }, 3500);
    } catch (error) {
      console.error(error);
      status.textContent = "The CV could not be downloaded. Select Download CV to try again.";
    } finally {
      download.removeAttribute("aria-busy");
    }
  });
})();
