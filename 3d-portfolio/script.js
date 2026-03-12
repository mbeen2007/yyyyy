/* ================================================
   SCRIPT.JS
   GSAP animations, typing effect, scroll reveals,
   3D tilt cards, skill bars, cursor glow, nav, form.
   ================================================ */

(function () {
  "use strict";

  // ---- GSAP ScrollTrigger Registration ----
  gsap.registerPlugin(ScrollTrigger);

  // ================================================
  // 1. TYPING EFFECT
  // ================================================
  const typedElement = document.getElementById("typedText");
  const phrases = [
    "Full-Stack Developer",
    "3D Web Designer",
    "Creative Technologist",
    "UI/UX Enthusiast",
    "Open Source Contributor",
  ];
  let phraseIndex = 0;
  let charIndex = 0;
  let isDeleting = false;

  function typeEffect() {
    const current = phrases[phraseIndex];

    if (isDeleting) {
      typedElement.textContent = current.substring(0, charIndex - 1);
      charIndex--;
    } else {
      typedElement.textContent = current.substring(0, charIndex + 1);
      charIndex++;
    }

    let speed = isDeleting ? 40 : 80;

    if (!isDeleting && charIndex === current.length) {
      speed = 2000; // Pause at full word
      isDeleting = true;
    } else if (isDeleting && charIndex === 0) {
      isDeleting = false;
      phraseIndex = (phraseIndex + 1) % phrases.length;
      speed = 400;
    }

    setTimeout(typeEffect, speed);
  }

  typeEffect();

  // ================================================
  // 2. CURSOR GLOW
  // ================================================
  const cursorGlow = document.getElementById("cursorGlow");

  document.addEventListener("mousemove", function (e) {
    cursorGlow.style.left = e.clientX + "px";
    cursorGlow.style.top = e.clientY + "px";
  });

  // ================================================
  // 3. NAVBAR
  // ================================================
  const navbar = document.getElementById("navbar");
  const hamburger = document.getElementById("hamburger");
  const mobileMenu = document.getElementById("mobileMenu");
  const navLinks = document.querySelectorAll(".nav-link");
  const mobileLinks = document.querySelectorAll(".mobile-link");

  // Scroll class
  window.addEventListener("scroll", function () {
    if (window.scrollY > 60) {
      navbar.classList.add("scrolled");
    } else {
      navbar.classList.remove("scrolled");
    }
  });

  // Hamburger toggle
  hamburger.addEventListener("click", function () {
    hamburger.classList.toggle("active");
    mobileMenu.classList.toggle("active");
  });

  // Close mobile menu on link click
  mobileLinks.forEach(function (link) {
    link.addEventListener("click", function () {
      hamburger.classList.remove("active");
      mobileMenu.classList.remove("active");
    });
  });

  // Active nav link on scroll
  const sections = document.querySelectorAll(".section");

  function updateActiveNav() {
    var scrollPos = window.scrollY + 200;
    sections.forEach(function (section) {
      var top = section.offsetTop;
      var height = section.offsetHeight;
      var id = section.getAttribute("id");

      if (scrollPos >= top && scrollPos < top + height) {
        navLinks.forEach(function (link) {
          link.classList.remove("active");
          if (link.getAttribute("href") === "#" + id) {
            link.classList.add("active");
          }
        });
      }
    });
  }

  window.addEventListener("scroll", updateActiveNav);

  // ================================================
  // 4. SCROLL REVEAL (Custom AOS)
  // ================================================
  const aosElements = document.querySelectorAll("[data-aos]");

  function checkAOS() {
    aosElements.forEach(function (el) {
      var rect = el.getBoundingClientRect();
      var delay = parseInt(el.getAttribute("data-aos-delay")) || 0;

      if (rect.top < window.innerHeight * 0.88) {
        setTimeout(function () {
          el.classList.add("aos-animate");
        }, delay);
      }
    });
  }

  window.addEventListener("scroll", checkAOS);
  window.addEventListener("load", checkAOS);

  // ================================================
  // 5. ANIMATED SKILL BARS
  // ================================================
  const skillBars = document.querySelectorAll(".skill-progress");

  function animateSkillBars() {
    skillBars.forEach(function (bar) {
      var rect = bar.getBoundingClientRect();
      if (
        rect.top < window.innerHeight * 0.9 &&
        bar.style.width === "0px" ||
        bar.style.width === ""
      ) {
        var width = bar.getAttribute("data-width");
        bar.style.width = width + "%";
      }
    });
  }

  window.addEventListener("scroll", animateSkillBars);
  window.addEventListener("load", animateSkillBars);

  // ================================================
  // 6. STAT COUNTER ANIMATION
  // ================================================
  const statNumbers = document.querySelectorAll(".stat-number");
  let statsAnimated = false;

  function animateStats() {
    if (statsAnimated) return;

    var aboutSection = document.getElementById("about");
    if (!aboutSection) return;

    var rect = aboutSection.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.7) {
      statsAnimated = true;
      statNumbers.forEach(function (stat) {
        var target = parseInt(stat.getAttribute("data-count"));
        var duration = 2000;
        var start = 0;
        var startTime = null;

        function countUp(timestamp) {
          if (!startTime) startTime = timestamp;
          var progress = Math.min((timestamp - startTime) / duration, 1);
          var eased = 1 - Math.pow(1 - progress, 3); // ease-out cubic
          stat.textContent = Math.floor(eased * target);
          if (progress < 1) {
            requestAnimationFrame(countUp);
          } else {
            stat.textContent = target;
          }
        }

        requestAnimationFrame(countUp);
      });
    }
  }

  window.addEventListener("scroll", animateStats);
  window.addEventListener("load", animateStats);

  // ================================================
  // 7. 3D TILT CARD EFFECT
  // ================================================
  var tiltCards = document.querySelectorAll(".tilt-card");

  tiltCards.forEach(function (card) {
    card.addEventListener("mousemove", function (e) {
      var rect = card.getBoundingClientRect();
      var x = e.clientX - rect.left;
      var y = e.clientY - rect.top;
      var centerX = rect.width / 2;
      var centerY = rect.height / 2;
      var rotateX = ((y - centerY) / centerY) * -8;
      var rotateY = ((x - centerX) / centerX) * 8;

      var inner = card.querySelector(".project-card-inner");
      if (inner) {
        inner.style.transform =
          "rotateX(" + rotateX + "deg) rotateY(" + rotateY + "deg) scale3d(1.03, 1.03, 1.03)";
      }
    });

    card.addEventListener("mouseleave", function () {
      var inner = card.querySelector(".project-card-inner");
      if (inner) {
        inner.style.transform =
          "rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)";
      }
    });
  });

  // ================================================
  // 8. GSAP SCROLL ANIMATIONS
  // ================================================

  // Section titles
  gsap.utils.toArray(".section-title").forEach(function (title) {
    gsap.from(title, {
      scrollTrigger: {
        trigger: title,
        start: "top 85%",
        toggleActions: "play none none none",
      },
      y: 40,
      opacity: 0,
      duration: 0.8,
      ease: "power3.out",
    });
  });

  // Glass cards stagger entrance
  gsap.utils.toArray(".glass-card").forEach(function (card, i) {
    gsap.from(card, {
      scrollTrigger: {
        trigger: card,
        start: "top 88%",
        toggleActions: "play none none none",
      },
      y: 50,
      opacity: 0,
      duration: 0.7,
      delay: i * 0.05,
      ease: "power2.out",
    });
  });

  // Parallax floating objects via scroll
  gsap.to(".hero-content", {
    scrollTrigger: {
      trigger: ".hero-section",
      start: "top top",
      end: "bottom top",
      scrub: 1,
    },
    y: -100,
    opacity: 0,
  });

  // ================================================
  // 9. SMOOTH SCROLL FOR NAV LINKS
  // ================================================
  document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
    anchor.addEventListener("click", function (e) {
      e.preventDefault();
      var targetId = this.getAttribute("href");
      var target = document.querySelector(targetId);
      if (target) {
        target.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    });
  });

  // ================================================
  // 10. CONTACT FORM
  // ================================================
  var contactForm = document.getElementById("contactForm");

  contactForm.addEventListener("submit", function (e) {
    e.preventDefault();

    var btn = contactForm.querySelector(".submit-btn span");
    var originalText = btn.textContent;

    btn.textContent = "Sent!";
    btn.parentElement.style.background =
      "linear-gradient(135deg, #00ff88, #00f0ff)";

    setTimeout(function () {
      btn.textContent = originalText;
      btn.parentElement.style.background = "";
      contactForm.reset();
    }, 2500);
  });

  // ================================================
  // 11. PAGE LOAD ANIMATION
  // ================================================
  window.addEventListener("load", function () {
    gsap.from(".navbar", {
      y: -80,
      opacity: 0,
      duration: 1,
      ease: "power3.out",
    });

    gsap.from(".scroll-indicator", {
      y: 20,
      opacity: 0,
      duration: 0.8,
      delay: 1.8,
      ease: "power2.out",
    });
  });
})();
