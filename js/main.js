
/* ==================================================
   ARTORA — DIGITAL ART PORTFOLIO
   Main JavaScript
   ================================================== */

document.addEventListener("DOMContentLoaded", () => {

    "use strict";

    /* === 01. Global Configuration === */

    const CONFIG = {
        revealThreshold: 0.12,
        revealDuration: 700,
        counterDuration: 1800,
        scrollOffset: 110,
        backToTopThreshold: 450
    };

    const prefersReducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches;

    const isMobile = window.matchMedia(
        "(max-width: 991.98px)"
    ).matches;

    const body = document.body;

    /* === 02. DOM Elements === */

    const navigation = document.querySelector("#mainNavigation");

    const navLinks = document.querySelectorAll(
        "[data-nav-link]"
    );

    const sections = document.querySelectorAll(
        "#home, #works, #characters, #about, #contact"
    );

    const revealElements = document.querySelectorAll(
        "[data-reveal]"
    );

    const artworkElements = document.querySelectorAll(
        "[data-artwork]"
    );

    const counters = document.querySelectorAll(
        "[data-count]"
    );

    const backToTop = document.querySelector(
        "#backToTop"
    );

    const reelModal = document.querySelector(
        "#reelModal"
    );

    const reelPlayer = document.querySelector(
        "#reelPlayer"
    );

    const currentYear = document.querySelector(
        "#currentYear"
    );

    const heroCharacter = document.querySelector(
        ".hero-character"
    );

    /* === 03. JavaScript Initialization === */

    body.classList.add("js-enabled");

    /* === 04. Automatic Copyright Year === */

    if (currentYear) {
        currentYear.textContent = new Date().getFullYear();
    }

    /* === 05. Active Navigation === */

    const updateActiveNavigation = (sectionId) => {

        navLinks.forEach(link => {

            const target = link.getAttribute("href");

            const isActive = target === `#${sectionId}`;

            link.classList.toggle("active", isActive);

            if (isActive) {
                link.setAttribute("aria-current", "location");
            } else {
                link.removeAttribute("aria-current");
            }

        });

    };

    /* === 06. Navigation Click Handling === */

    navLinks.forEach(link => {

        link.addEventListener("click", event => {

            const target = link.getAttribute("href");

            if (!target || !target.startsWith("#")) {
                return;
            }

            const targetSection = document.querySelector(target);

            if (!targetSection) {
                return;
            }

            event.preventDefault();

            targetSection.scrollIntoView({
                behavior: prefersReducedMotion ? "auto" : "smooth",
                block: "start"
            });

            updateActiveNavigation(targetSection.id);

            /* Close Bootstrap Mobile Navigation */

            if (
                navigation &&
                navigation.classList.contains("show") &&
                window.bootstrap
            ) {

                const collapseInstance =
                    bootstrap.Collapse.getInstance(navigation) ||
                    new bootstrap.Collapse(navigation, {
                        toggle: false
                    });

                collapseInstance.hide();

            }

        });

    });

    /* === 07. Navigation Scroll Observer === */

    if ("IntersectionObserver" in window && sections.length) {

        const navigationObserver = new IntersectionObserver(
            entries => {

                const visibleSections = entries
                    .filter(entry => entry.isIntersecting)
                    .sort((a, b) => {
                        return b.intersectionRatio -
                            a.intersectionRatio;
                    });

                if (visibleSections.length) {

                    updateActiveNavigation(
                        visibleSections[0].target.id
                    );

                }

            },
            {
                root: null,
                rootMargin: "-20% 0px -60% 0px",
                threshold: [0, 0.1, 0.25, 0.5]
            }
        );

        sections.forEach(section => {
            navigationObserver.observe(section);
        });

    }

    /* === 08. Scroll Reveal Animation === */

    if (
        "IntersectionObserver" in window &&
        revealElements.length
    ) {

        const revealObserver = new IntersectionObserver(
            (entries, observer) => {

                entries.forEach(entry => {

                    if (!entry.isIntersecting) {
                        return;
                    }

                    entry.target.classList.add("is-visible");

                    observer.unobserve(entry.target);

                });

            },
            {
                threshold: CONFIG.revealThreshold,
                rootMargin: "0px 0px -40px 0px"
            }
        );

        revealElements.forEach((element, index) => {

            if (prefersReducedMotion) {

                element.classList.add("is-visible");
                return;

            }

            element.style.transitionDelay =
                `${Math.min(index % 4, 3) * 100}ms`;

            revealObserver.observe(element);

        });

    } else {

        revealElements.forEach(element => {
            element.classList.add("is-visible");
        });

    }

    /* === 09. Hero Entrance Animation === */

    const heroElements = [
        document.querySelector(".hero-copy .eyebrow"),
        document.querySelector(".hero-title"),
        document.querySelector(".hero-script"),
        document.querySelector(".hero-description"),
        document.querySelector(".hero-actions"),
        document.querySelector(".hero-socials"),
        heroCharacter
    ].filter(Boolean);

    if (!prefersReducedMotion) {

        heroElements.forEach((element, index) => {

            element.animate(
                [
                    {
                        opacity: 0,
                        transform: "translateY(22px)"
                    },
                    {
                        opacity: 1,
                        transform: "translateY(0)"
                    }
                ],
                {
                    duration: 750,
                    delay: 100 + index * 110,
                    easing: "cubic-bezier(0.22, 1, 0.36, 1)",
                    fill: "backwards"
                }
            );

        });

    }

    /* === 10. Artwork Hover Interaction === */

    artworkElements.forEach(artwork => {

        artwork.addEventListener("mouseenter", () => {

            artwork.classList.add("is-hovered");

        });

        artwork.addEventListener("mouseleave", () => {

            artwork.classList.remove("is-hovered");

        });

        artwork.addEventListener("focusin", () => {

            artwork.classList.add("is-hovered");

        });

        artwork.addEventListener("focusout", () => {

            artwork.classList.remove("is-hovered");

        });

    });

    /* === 11. Artwork Image Loading === */

    artworkElements.forEach(artwork => {

        const image = artwork.querySelector("img");

        if (!image) {
            return;
        }

        if (image.complete && image.naturalWidth > 0) {
            artwork.classList.add("image-loaded");
            return;
        }

        image.addEventListener("load", () => {

            artwork.classList.add("image-loaded");

        }, { once: true });

        image.addEventListener("error", () => {

            artwork.classList.add("image-error");

        }, { once: true });

    });

    /* === 12. Animated Statistics Counter === */

    const animateCounter = (element) => {

        if (element.dataset.counted === "true") {
            return;
        }

        element.dataset.counted = "true";

        const target = Number(element.dataset.count);

        if (!Number.isFinite(target)) {
            return;
        }

        const duration = prefersReducedMotion
            ? 0
            : CONFIG.counterDuration;

        const startTime = performance.now();

        const startValue = 0;

        const updateCounter = (currentTime) => {

            const elapsed = currentTime - startTime;

            const progress = Math.min(
                elapsed / duration,
                1
            );

            const easedProgress =
                1 - Math.pow(1 - progress, 4);

            const currentValue = Math.round(
                startValue +
                (target - startValue) * easedProgress
            );

            element.textContent = String(currentValue)
                .padStart(2, "0");

            if (progress < 1) {

                requestAnimationFrame(updateCounter);

            } else {

                element.textContent = String(target)
                    .padStart(2, "0");

            }

        };

        if (duration === 0) {

            element.textContent = String(target).padStart(2, "0");

        } else {

            requestAnimationFrame(updateCounter);

        }

    };

    /* === 13. Statistics Observer === */

    if ("IntersectionObserver" in window && counters.length) {

        const counterObserver = new IntersectionObserver(
            (entries, observer) => {

                entries.forEach(entry => {

                    if (entry.isIntersecting) {

                        animateCounter(entry.target);

                        observer.unobserve(entry.target);

                    }

                });

            },
            {
                threshold: 0.5
            }
        );

        counters.forEach(counter => {
            counterObserver.observe(counter);
        });

    } else {

        counters.forEach(animateCounter);

    }

    /* === 14. Back To Top Visibility === */

    if (backToTop) {

        let scrollTicking = false;

        const handleScroll = () => {

            if (scrollTicking) {
                return;
            }

            scrollTicking = true;

            requestAnimationFrame(() => {

                const scrollPosition =
                    window.scrollY ||
                    document.documentElement.scrollTop;

                backToTop.classList.toggle(
                    "is-visible",
                    scrollPosition > CONFIG.backToTopThreshold
                );

                scrollTicking = false;

            });

        };

        window.addEventListener(
            "scroll",
            handleScroll,
            { passive: true }
        );

        handleScroll();

        /* Back To Top Click */

        backToTop.addEventListener("click", event => {

            event.preventDefault();

            window.scrollTo({
                top: 0,
                behavior: prefersReducedMotion ? "auto" : "smooth"
            });

        });

    }

    /* === 15. Hero Subtle Parallax === */

    if (
        heroCharacter &&
        !isMobile &&
        !prefersReducedMotion
    ) {

        let pointerTicking = false;

        let pointerX = 0;
        let pointerY = 0;

        const handlePointerMove = event => {

            pointerX = (
                event.clientX / window.innerWidth - 0.5
            ) * 8;

            pointerY = (
                event.clientY / window.innerHeight - 0.5
            ) * 8;

            if (pointerTicking) {
                return;
            }

            pointerTicking = true;

            requestAnimationFrame(() => {

                heroCharacter.style.translate =
                    `${pointerX}px ${pointerY}px`;

                pointerTicking = false;

            });

        };

        window.addEventListener(
            "pointermove",
            handlePointerMove,
            { passive: true }
        );

        document.addEventListener("mouseleave", () => {

            heroCharacter.style.translate = "0 0";

        });

    }

    /* === 16. Video Modal Initialization === */

    if (reelModal && reelPlayer) {

        const videoModal = window.bootstrap
            ? bootstrap.Modal.getOrCreateInstance(reelModal)
            : null;

        /* Open Video Modal */

        const reelButtons = document.querySelectorAll(
            '[data-bs-target="#reelModal"], [data-open-reel]'
        );

        reelButtons.forEach(button => {

            button.addEventListener("click", event => {

                if (!videoModal) {
                    return;
                }

                event.preventDefault();

                videoModal.show();

            });

        });

        /* Play Video When Modal Opens */

        reelModal.addEventListener(
            "shown.bs.modal",
            () => {

                reelPlayer.currentTime = 0;

                const playPromise = reelPlayer.play();

                if (playPromise !== undefined) {

                    playPromise.catch(error => {

                        if (error.name !== "AbortError") {
                            console.warn(
                                "Video playback could not start:",
                                error
                            );
                        }

                    });

                }

            }
        );

        /* Stop Video When Modal Closes */

        reelModal.addEventListener(
            "hide.bs.modal",
            () => {

                reelPlayer.pause();

            }
        );

        /* Reset Video After Modal Closes */

        reelModal.addEventListener(
            "hidden.bs.modal",
            () => {

                reelPlayer.pause();
                reelPlayer.currentTime = 0;

            }
        );

    }

    /* === 17. Watch Reel Accessibility === */

    const reelLinks = document.querySelectorAll(
        ".reel-link"
    );

    reelLinks.forEach(button => {

        button.setAttribute("aria-label", "Watch artist showreel");

    });

    /* === 18. Smooth Anchor Handling === */

    document.querySelectorAll('a[href^="#"]').forEach(link => {

        if (
            link.hasAttribute("data-nav-link") ||
            link.hasAttribute("data-bs-toggle") ||
            link.hasAttribute("data-bs-dismiss") ||
            link.hasAttribute("data-bs-target")
        ) {
            return;
        }

        link.addEventListener("click", event => {

            const target = link.getAttribute("href");

            if (!target || target === "#") {
                return;
            }

            const destination = document.querySelector(target);

            if (!destination) {
                return;
            }

            event.preventDefault();

            destination.scrollIntoView({
                behavior: prefersReducedMotion ? "auto" : "smooth",
                block: "start"
            });

        });

    });

    /* === 19. Initial Navigation State === */

    const initialHash = window.location.hash;

    if (initialHash) {

        const initialSection = document.querySelector(initialHash);

        if (initialSection && initialSection.matches(
            "#home, #works, #characters, #about, #contact"
        )) {

            updateActiveNavigation(initialSection.id);

        }

    } else {

        updateActiveNavigation("home");

    }

    /* === 20. Page Initialization Complete === */

    body.classList.add("artora-ready");

    console.info("Artora Portfolio initialized successfully.");

});