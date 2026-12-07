(function (root) {
  "use strict";

  function normalizeText(value) {
    if (typeof value !== "string") {
      return "";
    }
    return value.trim().toLowerCase();
  }

  function matchesProject(project, selectedCategory, searchQuery) {
    if (!project || typeof project !== "object") {
      return false;
    }

    var categoryFilter = normalizeText(selectedCategory || "All");
    var projectCategory = normalizeText(project.category || "");
    var categoryMatches =
      categoryFilter === "" ||
      categoryFilter === "all" ||
      projectCategory === categoryFilter;

    if (!categoryMatches) {
      return false;
    }

    var query = normalizeText(searchQuery || "");
    if (query === "") {
      return true;
    }

    var searchable = [
      project.title || "",
      project.repo || "",
      project.category || "",
      project.stack || "",
      project.description || "",
      project.evidence || "",
      project.branch || ""
    ]
      .join(" ")
      .toLowerCase();

    var tokens = query.split(/\s+/).filter(Boolean);
    return tokens.every(function (token) {
      return searchable.indexOf(token) !== -1;
    });
  }

  function filterProjects(projects, selectedCategory, searchQuery) {
    if (!Array.isArray(projects)) {
      return [];
    }
    return projects.filter(function (project) {
      return matchesProject(project, selectedCategory, searchQuery);
    });
  }

  function computeCategoryCounts(projects) {
    var counts = { All: 0 };
    if (!Array.isArray(projects)) {
      return counts;
    }
    projects.forEach(function (project) {
      if (!project || typeof project.category !== "string") {
        return;
      }
      counts.All += 1;
      counts[project.category] = (counts[project.category] || 0) + 1;
    });
    return counts;
  }

  function toggleEvidenceState(currentExpanded) {
    return !Boolean(currentExpanded);
  }

  function extractProjectDataFromCard(card) {
    var titleEl = card.querySelector("h3");
    var descEl = card.querySelector(".project-desc");
    var evidenceEl = card.querySelector(".evidence-text");
    var branchEl = card.querySelector(".branch-badge");

    return {
      element: card,
      repo: card.getAttribute("data-repo") || "",
      category: card.getAttribute("data-category") || "",
      stack: card.getAttribute("data-stack") || "",
      title: titleEl ? titleEl.textContent : "",
      description: descEl ? descEl.textContent : "",
      evidence: evidenceEl ? evidenceEl.textContent : "",
      branch: branchEl ? branchEl.textContent : ""
    };
  }

  function initPortfolioApp() {
    var cards = Array.prototype.slice.call(
      document.querySelectorAll("#project-grid .project-card")
    );
    var projects = cards.map(extractProjectDataFromCard);

    var categoryButtons = Array.prototype.slice.call(
      document.querySelectorAll(".filter-btn[data-category]")
    );
    var searchInput = document.getElementById("project-search");
    var clearFiltersBtn = document.getElementById("clear-filters-btn");
    var emptyResetBtn = document.getElementById("empty-reset-btn");
    var resultsCountEl = document.getElementById("results-count");
    var emptyStateEl = document.getElementById("empty-state");
    var printBtn = document.getElementById("print-cv-btn");
    var toggleAllEvidenceBtn = document.getElementById("toggle-all-evidence-btn");

    var state = {
      category: "All",
      query: "",
      allEvidenceExpanded: false
    };

    function applyFilters() {
      var matching = filterProjects(projects, state.category, state.query);
      var visibleSet = new Set(
        matching.map(function (item) {
          return item.element;
        })
      );

      cards.forEach(function (card) {
        var isVisible = visibleSet.has(card);
        card.hidden = !isVisible;
      });

      if (resultsCountEl) {
        resultsCountEl.textContent =
          "Showing " + matching.length + " of " + projects.length + " repositories";
      }

      if (emptyStateEl) {
        emptyStateEl.hidden = matching.length > 0;
      }

      categoryButtons.forEach(function (button) {
        var isCurrent =
          normalizeText(button.getAttribute("data-category")) ===
          normalizeText(state.category);
        button.classList.toggle("is-active", isCurrent);
        button.setAttribute("aria-pressed", isCurrent ? "true" : "false");
      });
    }

    function setEvidenceDrawerState(button, drawer, expanded) {
      button.setAttribute("aria-expanded", expanded ? "true" : "false");
      button.textContent = expanded
        ? "Hide Verification Evidence"
        : "Verification Evidence";
      drawer.hidden = !expanded;
    }

    categoryButtons.forEach(function (button) {
      button.addEventListener("click", function () {
        state.category = button.getAttribute("data-category") || "All";
        applyFilters();
      });
    });

    if (searchInput) {
      searchInput.addEventListener("input", function (event) {
        state.query = event.target.value || "";
        applyFilters();
      });
    }

    function resetFilters() {
      state.category = "All";
      state.query = "";
      if (searchInput) {
        searchInput.value = "";
      }
      applyFilters();
    }

    if (clearFiltersBtn) {
      clearFiltersBtn.addEventListener("click", resetFilters);
    }

    if (emptyResetBtn) {
      emptyResetBtn.addEventListener("click", resetFilters);
    }

    cards.forEach(function (card) {
      var toggleBtn = card.querySelector(".evidence-toggle");
      var drawer = card.querySelector(".evidence-drawer");
      if (!toggleBtn || !drawer) {
        return;
      }
      toggleBtn.addEventListener("click", function () {
        var currentlyExpanded =
          toggleBtn.getAttribute("aria-expanded") === "true";
        var nextExpanded = toggleEvidenceState(currentlyExpanded);
        setEvidenceDrawerState(toggleBtn, drawer, nextExpanded);
      });
    });

    if (toggleAllEvidenceBtn) {
      toggleAllEvidenceBtn.addEventListener("click", function () {
        state.allEvidenceExpanded = toggleEvidenceState(
          state.allEvidenceExpanded
        );
        toggleAllEvidenceBtn.setAttribute(
          "aria-pressed",
          state.allEvidenceExpanded ? "true" : "false"
        );
        toggleAllEvidenceBtn.textContent = state.allEvidenceExpanded
          ? "Collapse All Evidence"
          : "Expand All Evidence";

        cards.forEach(function (card) {
          var toggleBtn = card.querySelector(".evidence-toggle");
          var drawer = card.querySelector(".evidence-drawer");
          if (toggleBtn && drawer) {
            setEvidenceDrawerState(
              toggleBtn,
              drawer,
              state.allEvidenceExpanded
            );
          }
        });
      });
    }

    if (printBtn && typeof root.print === "function") {
      printBtn.addEventListener("click", function () {
        root.print();
      });
    }

    applyFilters();
  }

  if (typeof document !== "undefined") {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", initPortfolioApp);
    } else {
      initPortfolioApp();
    }
  }

  if (typeof module !== "undefined" && module.exports) {
    module.exports = {
      normalizeText: normalizeText,
      matchesProject: matchesProject,
      filterProjects: filterProjects,
      computeCategoryCounts: computeCategoryCounts,
      toggleEvidenceState: toggleEvidenceState
    };
  }
})(typeof globalThis !== "undefined" ? globalThis : this);
