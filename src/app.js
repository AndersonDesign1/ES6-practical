// =======================
// app.js - Main Logic & Event Handling
// =======================

import { getUser, getRepos, searchUsers } from "./api.js";

// DOM Elements
const searchBtn = document.getElementById("searchBtn");
const searchInput = document.getElementById("searchInput");
const profileDiv = document.getElementById("profile");
const reposDiv = document.getElementById("repos");
const toggleTheme = document.getElementById("toggleTheme");
const controls = document.getElementById("controls");
const langFiltersDiv = document.getElementById("langFilters");
const suggestionsBox = document.getElementById("suggestions");
const loadingDiv = document.getElementById("loading");
const errorDiv = document.getElementById("error");
const sunIcon = document.getElementById("sunIcon");
const moonIcon = document.getElementById("moonIcon");
const clearBtn = document.getElementById("clearBtn");

let allRepos = [];
let currentRepos = [];

// =======================
// Utility Functions
// =======================
function showLoading() {
    loadingDiv.classList.remove("hidden");
    errorDiv.classList.add("hidden");
    profileDiv.innerHTML = "";
    reposDiv.innerHTML = "";
    controls.classList.add("hidden");
}

function hideLoading() {
    loadingDiv.classList.add("hidden");
}

function showError(message) {
    errorDiv.classList.remove("hidden");
    errorDiv.querySelector("div").textContent = message;
    hideLoading();
}

function hideError() {
    errorDiv.classList.add("hidden");
}

function updateThemeIcons(isDark) {
    if (isDark) {
        sunIcon.classList.remove("hidden");
        moonIcon.classList.add("hidden");
    } else {
        sunIcon.classList.add("hidden");
        moonIcon.classList.remove("hidden");
    }
}

function showClearButton() {
    clearBtn.classList.remove("hidden");
}

function hideClearButton() {
    clearBtn.classList.add("hidden");
}

function clearProfile() {
    // Clear all content
    profileDiv.innerHTML = "";
    reposDiv.innerHTML = "";
    controls.classList.add("hidden");

    // Clear search input
    searchInput.value = "";

    // Hide clear button
    hideClearButton();

    // Hide error if any
    hideError();

    // Reset data
    allRepos = [];
    currentRepos = [];

    // Focus on search input
    searchInput.focus();
}

// =======================
// Load user profile + repos
// =======================
async function loadUser(username) {
    try {
        showLoading();
        hideError();

        const user = await getUser(username);
        const repos = await getRepos(username);

        allRepos = repos;
        currentRepos = [...allRepos];

        // Top 5 repos by stars
        const topRepos = [...allRepos]
            .sort((a, b) => b.stargazers_count - a.stargazers_count)
            .slice(0, 5);

        // Save last search
        localStorage.setItem("lastUser", username);

        // Render UI
        profileDiv.innerHTML = showProfile(user, topRepos);
        reposDiv.innerHTML = showRepos(currentRepos);

        // Build dynamic language filters
        const langs = [...new Set(allRepos.map(r => r.language).filter(Boolean))];
        langFiltersDiv.innerHTML = showLanguages(langs);
        controls.classList.remove("hidden");

        // Show clear button
        showClearButton();

        hideLoading();

    } catch (error) {
        console.error("Error loading user:", error);
        showError(error.message);
        profileDiv.innerHTML = "";
        reposDiv.innerHTML = "";
        controls.classList.add("hidden");

        // Still show clear button even on error
        showClearButton();
    }
}

// =======================
// Search Button
// =======================
searchBtn.addEventListener("click", () => {
    const username = searchInput.value.trim();
    if (!username) {
        showError("Please enter a username");
        return;
    }
    loadUser(username);
    suggestionsBox.classList.add("hidden");
});

// =======================
// Clear Button
// =======================
clearBtn.addEventListener("click", clearProfile);

// =======================
// Enter Key Support
// =======================
searchInput.addEventListener("keypress", e => {
    if (e.key === "Enter") searchBtn.click();
});

// =======================
// Show suggestions on focus
// =======================
searchInput.addEventListener("focus", () => {
    if (searchInput.value.trim().length >= 2) {
        suggestionsBox.classList.remove("hidden");
    }
});

// =======================
// Live Search Suggestions
// =======================
let searchTimeout;
searchInput.addEventListener("input", async () => {
    const query = searchInput.value.trim();

    // Clear previous timeout
    clearTimeout(searchTimeout);

    if (query.length < 2) {
        suggestionsBox.classList.add("hidden");
        return;
    }

    // Debounce search to avoid too many API calls
    searchTimeout = setTimeout(async () => {
        try {
            const results = await searchUsers(query);
            const top5 = results.slice(0, 5);
            suggestionsBox.innerHTML = showSuggestions(top5);
            suggestionsBox.classList.remove("hidden");
        } catch (error) {
            console.error("Search error:", error);
            suggestionsBox.classList.add("hidden");
        }
    }, 300);
});

// Handle suggestion click
suggestionsBox.addEventListener("click", e => {
    if (e.target.closest("li")) {
        const username = e.target.closest("li").dataset.username;
        searchInput.value = username;
        loadUser(username);
        suggestionsBox.classList.add("hidden");
    }
});

// Close suggestions when clicking outside
document.addEventListener("click", e => {
    if (!e.target.closest("#searchInput") && !e.target.closest("#suggestions")) {
        suggestionsBox.classList.add("hidden");
    }
});

// =======================
// Sorting
// =======================
document.addEventListener("click", e => {
    if (e.target.classList.contains("sort-btn")) {
        const sortType = e.target.dataset.sort;

        // Reset all sort buttons
        document.querySelectorAll(".sort-btn").forEach(btn => {
            btn.classList.remove("bg-blue-500", "text-white");
            btn.classList.add("bg-gray-100", "dark:bg-github-border", "text-gray-700", "dark:text-github-text");
        });

        // Highlight selected button
        e.target.classList.remove("bg-gray-100", "dark:bg-github-border", "text-gray-700", "dark:text-github-text");
        e.target.classList.add("bg-blue-500", "text-white");

        if (sortType === "stars") {
            currentRepos.sort((a, b) => b.stargazers_count - a.stargazers_count);
        } else if (sortType === "forks") {
            currentRepos.sort((a, b) => b.forks_count - a.forks_count);
        } else if (sortType === "updated") {
            currentRepos.sort((a, b) => new Date(b.updated_at) - new Date(a.updated_at));
        }
        reposDiv.innerHTML = showRepos(currentRepos);
    }

    // Language filter
    if (e.target.classList.contains("filter-btn")) {
        const lang = e.target.dataset.lang;

        // Reset all filter buttons
        document.querySelectorAll(".filter-btn").forEach(btn => {
            btn.classList.remove("bg-blue-500", "text-white");
            if (btn.dataset.lang === "all") {
                btn.classList.remove("bg-blue-100", "dark:bg-blue-900/30", "text-blue-800", "dark:text-blue-300");
                btn.classList.add("bg-gray-100", "dark:bg-github-border", "text-gray-700", "dark:text-github-text");
            } else {
                btn.classList.remove("bg-blue-500", "text-white");
                btn.classList.add("bg-gray-100", "dark:bg-github-border", "text-gray-700", "dark:text-github-text");
            }
        });

        // Highlight selected filter
        e.target.classList.remove("bg-gray-100", "dark:bg-github-border", "text-gray-700", "dark:text-github-text");
        e.target.classList.add("bg-blue-500", "text-white");

        if (lang === "all") {
            currentRepos = [...allRepos];
        } else {
            currentRepos = allRepos.filter(r => r.language === lang);
        }
        reposDiv.innerHTML = showRepos(currentRepos);
    }
});

// =======================
// Dark/Light Mode Toggle
// =======================
toggleTheme.addEventListener("click", () => {
    document.documentElement.classList.toggle('dark');
    const isDark = document.documentElement.classList.contains('dark');
    localStorage.setItem("theme", isDark ? 'dark' : 'light');
    updateThemeIcons(isDark);
});

// =======================
// Initialize App
// =======================
function initApp() {
    // Load theme preference
    const savedTheme = localStorage.getItem("theme");
    const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    const shouldBeDark = savedTheme === 'dark' || (!savedTheme && prefersDark);

    if (shouldBeDark) {
        document.documentElement.classList.add('dark');
    } else {
        document.documentElement.classList.remove('dark');
    }

    updateThemeIcons(shouldBeDark);

    // Set last searched user in input if any
    const lastUser = localStorage.getItem("lastUser");
    if (lastUser) {
        searchInput.value = lastUser;
    }
}

// Initialize when DOM is loaded
if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initApp);
} else {
    initApp();
}

// =======================
// UI Functions
// =======================

// Profile UI (includes Top 5 repos placeholder)
function showProfile(user, topRepos) {
    const { avatar_url, login, name, bio, followers, following, public_repos, html_url, blog, hireable } = user;

    return `
    <div class="bg-primary border border-border p-8 rounded-3xl shadow-xl text-center">
      <div class="relative inline-block">
        <img src="${avatar_url}" alt="${login}" class="w-32 h-32 rounded-full mx-auto border-4 border-blue-100 dark:border-blue-900/30 shadow-lg">
        ${hireable ? '<div class="absolute -bottom-2 -right-2 bg-green-500 text-white text-xs px-2 py-1 rounded-full font-medium">Hireable</div>' : ''}
      </div>
      
      <h2 class="text-3xl font-bold mt-6 text-text">${name || login}</h2>
      ${login !== name ? `<p class="text-lg text-text-secondary mt-1">@${login}</p>` : ''}
      
      ${bio ? `<p class="mt-4 text-text-secondary text-lg max-w-2xl mx-auto">${bio}</p>` : ''}
      
      <div class="flex justify-center gap-8 mt-6 text-center">
        ${[
            { label: 'Followers', count: followers },
            { label: 'Following', count: following },
            { label: 'Repositories', count: public_repos }
        ].map(({ label, count }) => `
          <div class="bg-secondary px-6 py-3 rounded-2xl">
            <div class="text-2xl font-bold text-text">${count.toLocaleString()}</div>
            <div class="text-sm text-text-secondary">${label}</div>
          </div>
        `).join('')}
      </div>
      
      <div class="mt-8 flex justify-center gap-4">
        <a href="${html_url}" target="_blank" class="bg-gradient-to-r from-blue-600 to-blue-700 text-white px-6 py-3 rounded-2xl hover:from-blue-700 hover:to-blue-800 transform hover:scale-105 transition-all duration-200 font-semibold shadow-lg">
          View GitHub Profile
        </a>
        ${blog ? `<a href="${blog.startsWith('http') ? blog : `https://${blog}`}" target="_blank" class="bg-secondary text-text px-6 py-3 rounded-2xl hover:bg-tertiary transition-all duration-200 font-semibold border border-border">
          Visit Website
        </a>` : ''}
      </div>

      <div class="mt-10 pt-8 border-t border-border">
        <h3 class="text-xl font-bold text-text mb-6">⭐ Top 5 Starred Repositories</h3>
        <div class="grid gap-4 max-w-2xl mx-auto">
          ${topRepos.map(repo => `
            <div class="bg-secondary border border-border p-4 rounded-2xl hover:shadow-md transition-all duration-200">
              <div class="flex items-center justify-between">
                <a href="${repo.html_url}" target="_blank" class="font-semibold text-accent hover:underline">${repo.name}</a>
                <div class="flex items-center space-x-3 text-sm text-text-secondary">
                  <span class="flex items-center">
                    <i class="fas fa-star mr-1"></i>
                    ${repo.stargazers_count.toLocaleString()}
                  </span>
                  <span class="flex items-center">
                    <i class="fas fa-code-branch mr-1"></i>
                    ${repo.forks_count.toLocaleString()}
                  </span>
                </div>
              </div>
              ${repo.description ? `<p class="text-sm text-text-secondary mt-2 line-clamp-2">${repo.description}</p>` : ''}
            </div>
          `).join('')}
        </div>
      </div>
    </div>
  `;
}

// Repo cards UI
function showRepos(repos) {
    if (!repos.length) {
        return `
      <div class="col-span-full text-center py-12">
        <div class="text-text-secondary text-lg">No repositories found</div>
      </div>
    `;
    }

    return repos.map(repo => {
        const { html_url, name, fork, description, stargazers_count, forks_count, language, updated_at } = repo;

        return `
      <div class="bg-primary border border-border p-6 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-200 hover:scale-[1.02] group">
        <div class="flex items-start justify-between mb-3">
          <h3 class="font-bold text-lg text-text group-hover:text-accent transition-colors">
            <a href="${html_url}" target="_blank" class="hover:underline">${name}</a>
          </h3>
          ${fork ? '<span class="text-xs bg-secondary text-text-secondary px-2 py-1 rounded-full">Fork</span>' : ''}
        </div>
        
        ${description ?
                `<p class="text-sm text-text-secondary mb-4 line-clamp-3 leading-relaxed">${description}</p>` :
                '<p class="text-sm text-text-secondary mb-4 italic">No description available</p>'
            }
        
        <div class="flex items-center justify-between text-sm">
          <div class="flex items-center space-x-4">
            <span class="flex items-center text-text-secondary">
              <i class="fas fa-star mr-1"></i>
              ${stargazers_count.toLocaleString()}
            </span>
            <span class="flex items-center text-text-secondary">
              <i class="fas fa-code-branch mr-1"></i>
              ${forks_count.toLocaleString()}
            </span>
          </div>
          <div class="flex items-center space-x-2">
            ${language ? `<span class="text-xs bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300 px-2 py-1 rounded-full font-medium">${language}</span>` : ''}
            <span class="text-xs text-text-tertiary">${new Date(updated_at).toLocaleDateString()}</span>
          </div>
        </div>
      </div>
    `;
    }).join('');
}

// Language filter buttons
function showLanguages(langs) {
    if (!langs.length) return '';

    return `
    <div class="flex items-center gap-3 flex-wrap">
      <button data-lang="all" class="filter-btn bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300 px-4 py-2 rounded-xl font-medium border border-blue-200 dark:border-blue-800 hover:bg-blue-200 dark:hover:bg-blue-900/50 transition-all duration-200">
        All Languages
      </button>
      ${langs.map(lang => `
        <button data-lang="${lang}" class="filter-btn bg-secondary text-text px-4 py-2 rounded-xl font-medium border border-border hover:bg-tertiary transition-all duration-200">
          ${lang}
        </button>
      `).join('')}
    </div>
  `;
}

// Suggestion dropdown
function showSuggestions(users) {
    return users.map(({ login, avatar_url, type }) => `
    <li class="p-3 hover:bg-secondary cursor-pointer transition-colors duration-200 border-b border-border last:border-b-0" data-username="${login}">
      <div class="flex items-center space-x-3">
        <img src="${avatar_url}" class="w-8 h-8 rounded-full" alt="${login}">
        <div class="flex-1 min-w-0">
          <div class="text-sm font-medium text-text truncate">${login}</div>
          ${type === 'User' ? '<div class="text-xs text-text-secondary">User</div>' : ''}
        </div>
      </div>
    </li>
  `).join('');
}
