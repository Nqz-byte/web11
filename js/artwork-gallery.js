
/* === Artwork Gallery Initialization === */

document.addEventListener("DOMContentLoaded", () => {
    "use strict";

    const galleryPage = document.querySelector(".gallery-page");

    if (!galleryPage) return;


    /* === DOM Elements === */

    const artworkGrid = document.getElementById("artworkGrid");
    const artworkCards = Array.from(
        document.querySelectorAll("[data-artwork]")
    );

    const filterButtons = document.querySelectorAll("[data-filter]");
    const searchInput = document.getElementById("artworkSearch");
    const searchTrigger = document.querySelector("[data-search-trigger]");
    const searchContainer = document.querySelector("[data-search-container]");
    const sortSelect = document.getElementById("artworkSort");

    const visibleCount = document.getElementById("artworkVisibleCount");
    const totalCount = document.getElementById("artworkTotalCount");
    const emptyState = document.getElementById("galleryEmptyState");

    const loadMoreButton = document.getElementById("loadMoreWorks");
    const pagination = document.querySelector(".gallery-pagination");
    const paginationButtons = document.querySelectorAll("[data-page]");
    const previousButton = document.querySelector("[data-page-prev]");
    const nextButton = document.querySelector("[data-page-next]");

    const artworkModal = document.getElementById("artworkModal");
    const artworkModalImage = document.getElementById("artworkModalImage");
    const artworkModalTitle = document.getElementById("artworkModalTitle");
    const artworkModalCategory = document.getElementById("artworkModalCategory");
    const artworkModalDescription = document.getElementById("artworkModalDescription");
    const artworkModalDate = document.getElementById("artworkModalDate");


    /* === Gallery Configuration === */

    const ITEMS_PER_PAGE = 6;
    const LOAD_MORE_INCREMENT = 3;

    let activeCategory = "all";
    let searchKeyword = "";
    let activeSort = "newest";
    let currentPage = 1;
    let showAllArtwork = false;

    let filteredArtwork = [...artworkCards];


    /* === Artwork Date Formatter === */

    const formatArtworkDate = (dateValue) => {
        if (!dateValue) return "Not specified";

        const date = new Date(`${dateValue}T00:00:00`);

        if (Number.isNaN(date.getTime())) {
            return dateValue;
        }

        return new Intl.DateTimeFormat("en-US", {
            day: "numeric",
            month: "long",
            year: "numeric"
        }).format(date);
    };


    /* === Artwork Sorting === */

    const sortArtwork = (items) => {
        const sortedItems = [...items];

        switch (activeSort) {
            case "oldest":
                sortedItems.sort((a, b) => {
                    return new Date(a.dataset.date) - new Date(b.dataset.date);
                });
                break;

            case "az":
                sortedItems.sort((a, b) => {
                    return a.dataset.title.localeCompare(b.dataset.title);
                });
                break;

            case "za":
                sortedItems.sort((a, b) => {
                    return b.dataset.title.localeCompare(a.dataset.title);
                });
                break;

            case "newest":
            default:
                sortedItems.sort((a, b) => {
                    return new Date(b.dataset.date) - new Date(a.dataset.date);
                });
                break;
        }

        return sortedItems;
    };


    /* === Artwork Filtering === */

    const filterArtwork = () => {
        const matchingArtwork = artworkCards.filter((card) => {
            const category = card.dataset.category || "";
            const title = card.dataset.title || "";

            const matchesCategory =
                activeCategory === "all" ||
                category === activeCategory;

            const matchesSearch =
                title.toLowerCase().includes(searchKeyword);

            return matchesCategory && matchesSearch;
        });

        filteredArtwork = sortArtwork(matchingArtwork);
    };


    /* === Pagination Rendering === */

    const updatePagination = (totalPages) => {
        if (!pagination) return;

        const shouldShowPagination =
            totalPages > 1 && !showAllArtwork;

        pagination.hidden = !shouldShowPagination;

        paginationButtons.forEach((button) => {
            const pageNumber = Number(button.dataset.page);
            const isAvailable = pageNumber <= totalPages;
            const isActive = pageNumber === currentPage;

            button.hidden = !isAvailable;
            button.classList.toggle("active", isActive);

            if (isActive) {
                button.setAttribute("aria-current", "page");
            } else {
                button.removeAttribute("aria-current");
            }
        });

        if (previousButton) {
            previousButton.disabled = currentPage <= 1;
        }

        if (nextButton) {
            nextButton.disabled = currentPage >= totalPages;
        }
    };


    /* === Artwork Rendering === */

    const renderArtwork = () => {
        filterArtwork();

        const totalArtwork = filteredArtwork.length;
        const totalPages = Math.ceil(totalArtwork / ITEMS_PER_PAGE);

        if (currentPage > Math.max(totalPages, 1)) {
            currentPage = 1;
        }

        const startIndex = showAllArtwork
            ? 0
            : (currentPage - 1) * ITEMS_PER_PAGE;

        const endIndex = showAllArtwork
            ? totalArtwork
            : startIndex + ITEMS_PER_PAGE;

        const visibleArtwork = filteredArtwork.slice(
            startIndex,
            endIndex
        );

        const visibleArtworkSet = new Set(visibleArtwork);

        artworkCards.forEach((card) => {
            const isVisible = visibleArtworkSet.has(card);

            card.hidden = !isVisible;

            if (isVisible) {
                card.classList.add("is-visible");
            }
        });

        visibleArtwork.forEach((card) => {
            artworkGrid.appendChild(card);
        });

        if (visibleCount) {
            visibleCount.textContent = visibleArtwork.length;
        }

        if (totalCount) {
            totalCount.textContent = totalArtwork;
        }

        if (emptyState) {
            emptyState.hidden = totalArtwork > 0;
        }

        if (artworkGrid) {
            artworkGrid.hidden = totalArtwork === 0;
        }

        if (loadMoreButton) {
            const hasMoreArtwork =
                !showAllArtwork &&
                totalArtwork > ITEMS_PER_PAGE &&
                currentPage === 1;

            loadMoreButton.hidden = !hasMoreArtwork;
        }

        updatePagination(totalPages);
    };


    /* === Category Filter Events === */

    filterButtons.forEach((button) => {
        button.addEventListener("click", () => {
            activeCategory = button.dataset.filter;

            showAllArtwork = false;
            currentPage = 1;

            filterButtons.forEach((filterButton) => {
                const isActive = filterButton === button;

                filterButton.classList.toggle("active", isActive);
                filterButton.setAttribute(
                    "aria-pressed",
                    String(isActive)
                );
            });

            renderArtwork();
        });
    });


    /* === Artwork Search === */

    const performSearch = () => {
        searchKeyword = searchInput.value.trim().toLowerCase();

        currentPage = 1;
        showAllArtwork = false;

        renderArtwork();
    };

    if (searchInput) {
        searchInput.addEventListener("input", performSearch);
    }


    /* === Search Toggle === */

    if (searchTrigger && searchContainer && searchInput) {
        searchTrigger.addEventListener("click", () => {
            const isOpen = searchContainer.classList.toggle("is-open");

            searchTrigger.setAttribute(
                "aria-expanded",
                String(isOpen)
            );

            if (isOpen) {
                searchInput.focus();
            } else {
                searchInput.value = "";
                performSearch();
            }
        });

        document.addEventListener("keydown", (event) => {
            if (event.key === "Escape") {
                searchContainer.classList.remove("is-open");
                searchTrigger.setAttribute("aria-expanded", "false");
                searchInput.blur();
            }
        });
    }


    /* === Artwork Sorting Events === */

    if (sortSelect) {
        sortSelect.addEventListener("change", () => {
            activeSort = sortSelect.value;

            currentPage = 1;
            showAllArtwork = false;

            renderArtwork();
        });
    }


    /* === Load More Artwork === */

    if (loadMoreButton) {
        loadMoreButton.addEventListener("click", () => {
            const totalArtwork = filteredArtwork.length;

            if (totalArtwork <= ITEMS_PER_PAGE) return;

            showAllArtwork = true;

            renderArtwork();

            loadMoreButton.hidden = true;
        });
    }


    /* === Pagination Events === */

    paginationButtons.forEach((button) => {
        button.addEventListener("click", () => {
            const selectedPage = Number(button.dataset.page);

            if (!selectedPage || selectedPage === currentPage) return;

            showAllArtwork = false;
            currentPage = selectedPage;

            renderArtwork();

            const galleryTop = document.querySelector(".gallery-toolbar");

            if (galleryTop) {
                galleryTop.scrollIntoView({
                    behavior: "smooth",
                    block: "start"
                });
            }
        });
    });


    if (previousButton) {
        previousButton.addEventListener("click", () => {
            if (currentPage <= 1) return;

            showAllArtwork = false;
            currentPage--;

            renderArtwork();
        });
    }


    if (nextButton) {
        nextButton.addEventListener("click", () => {
            const totalPages = Math.ceil(
                filteredArtwork.length / ITEMS_PER_PAGE
            );

            if (currentPage >= totalPages) return;

            showAllArtwork = false;
            currentPage++;

            renderArtwork();
        });
    }


    /* === Reset Gallery Filters === */

    const resetButton = document.querySelector("[data-reset-gallery]");

    if (resetButton) {
        resetButton.addEventListener("click", () => {
            activeCategory = "all";
            searchKeyword = "";
            activeSort = "newest";
            currentPage = 1;
            showAllArtwork = false;

            if (searchInput) {
                searchInput.value = "";
            }

            if (sortSelect) {
                sortSelect.value = "newest";
            }

            filterButtons.forEach((button) => {
                const isActive = button.dataset.filter === "all";

                button.classList.toggle("active", isActive);
                button.setAttribute(
                    "aria-pressed",
                    String(isActive)
                );
            });

            renderArtwork();
        });
    }


    /* === Artwork Detail Modal === */

    const openArtworkModal = (card) => {
        if (!artworkModal || !window.bootstrap) return;

        const image = card.querySelector(".artwork-image");
        const title = card.dataset.title || "Untitled Artwork";
        const category = card.dataset.category || "Artwork";
        const date = card.dataset.date || "";
        const description =
            card.dataset.description ||
            `Explore ${title}, a creative ${category.replaceAll("-", " ")} artwork from the Artora collection.`;

        if (artworkModalImage && image) {
            artworkModalImage.src = image.currentSrc || image.src;
            artworkModalImage.alt = image.alt || title;
        }

        if (artworkModalTitle) {
            artworkModalTitle.textContent = title;
        }

        if (artworkModalCategory) {
            artworkModalCategory.textContent = category
                .replaceAll("-", " ")
                .replace(/\b\w/g, (letter) => letter.toUpperCase());
        }

        if (artworkModalDescription) {
            artworkModalDescription.textContent = description;
        }

        if (artworkModalDate) {
            artworkModalDate.textContent = formatArtworkDate(date);
        }

        const modalInstance = bootstrap.Modal.getOrCreateInstance(
            artworkModal
        );

        modalInstance.show();
    };


    /* === Artwork Detail Click Events === */

    if (artworkGrid) {
        artworkGrid.addEventListener("click", (event) => {
            const detailButton = event.target.closest("[data-artwork-detail]");

            if (!detailButton) return;

            const artworkCard = detailButton.closest("[data-artwork]");

            if (!artworkCard) return;

            openArtworkModal(artworkCard);
        });
    }


    /* === Artwork Image Loading === */

    const initializeArtworkImages = () => {
        const artworkImages = document.querySelectorAll(".artwork-image");

        artworkImages.forEach((image) => {
            if (image.complete) {
                image.classList.toggle(
                    "image-loaded",
                    image.naturalWidth > 0
                );

                image.classList.toggle(
                    "image-error",
                    image.naturalWidth === 0
                );
            }

            image.addEventListener("load", () => {
                image.classList.add("image-loaded");
                image.classList.remove("image-error");
            });

            image.addEventListener("error", () => {
                image.classList.remove("image-loaded");
                image.classList.add("image-error");
            });
        });
    };

    /* === Scroll Reveal Animation === */

    const revealElements = document.querySelectorAll("[data-reveal]");

    if ("IntersectionObserver" in window && revealElements.length) {
        const revealObserver = new IntersectionObserver(
            (entries, observer) => {
                entries.forEach((entry) => {
                    if (!entry.isIntersecting) return;

                    entry.target.classList.add("is-visible");
                    observer.unobserve(entry.target);
                });
            },
            {
                threshold: 0.1,
                rootMargin: "0px 0px -20px 0px"
            }
        );

        revealElements.forEach((element) => {
            revealObserver.observe(element);
        });
    } else {
        revealElements.forEach((element) => {
            element.classList.add("is-visible");
        });
    }

    /* === Initial Gallery Setup === */

    initializeArtworkImages();

    renderArtwork();

    console.log("Artora Artwork Gallery initialized successfully.");

});