import { posts, formatTimeAgo, getInitials } from './data.js';
import { init as initAuth, onAuthChange, logout as authLogout, isAuthenticated, getUser } from './auth/authManager.js';
import { openLoginModal } from './auth/LoginModal.js';
import { openRegisterModal } from './auth/RegisterModal.js';
import { openConfirmModal } from './auth/ConfirmModal.js';
import { showRequireAuthCard } from './auth/requireAuth.js';

const API_BASE_URL = 'http://localhost:8080/api';
import { authApi, votesApi, postsApi, commentsApi, followApi } from './auth/api.js';
import { openCreatePostModal } from './posts/CreatePostModal.js';
import { openEditPostModal } from './posts/EditPostModal.js';
import { openSettingsModal } from './settings/SettingsModal.js';

function updateCommentCount(postId, increment = true) {
  const post = posts.find(p => p.id === postId);
  if (post) {
    post.commentCount = post.commentCount || 0;
    post.commentCount = increment ? post.commentCount + 1 : Math.max(0, post.commentCount - 1);
    const commentBtn = document.querySelector(`.comment-btn[data-post-id="${postId}"]`);
    if (commentBtn) {
      commentBtn.querySelector('span').textContent = post.commentCount;
    }
  }
}

const icons = {
  logo: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/></svg>`,
  home: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>`,
  chevronDown: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m6 9 6 6 6-6"/></svg>`,
  search: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>`,
  plus: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 5v14M5 12h14"/></svg>`,
  arrowLeft: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m12 19-7-7 7-7"/><path d="M19 12H5"/></svg>`,
  moon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>`,
  sun: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>`,
  logout: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>`,
  settings: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>`,
  user: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>`,
  message: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>`,
  share: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/></svg>`,
  like: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 9V5a3 3 0 0 0-3-3l-4 9v11h11.28a2 2 0 0 0 2-1.7l1.38-9a2 2 0 0 0-2-2.3zM7 22H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h3"/></svg>`,
  dislike: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10 15v4a3 3 0 0 0 3 3l4-9V2H5.72a2 2 0 0 0-2 1.7l-1.38 9a2 2 0 0 0 2 2.3zm7-13h2.67A2.31 2.31 0 0 1 22 4v7a2.31 2.31 0 0 1-2.33 2H17"/></svg>`,
  verified: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M22.5 12.5c0-1.58-.875-2.95-2.148-3.6.154-.435.238-.905.238-1.4 0-2.21-1.71-3.998-3.818-3.998-.47 0-.92.084-1.336.25C14.818 2.415 13.51 1.5 12 1.5s-2.816.917-3.437 2.25c-.415-.165-.866-.25-1.336-.25-2.11 0-3.818 1.79-3.818 4 0 .494.083.964.237 1.4-1.272.65-2.147 2.018-2.147 3.6 0 1.495.782 2.798 1.942 3.486-.02.17-.032.34-.032.514 0 2.21 1.708 4 3.818 4 .47 0 .92-.086 1.335-.25.62 1.334 1.926 2.25 3.437 2.25 1.512 0 2.818-.916 3.437-2.25.415.163.865.248 1.336.248 2.11 0 3.818-1.79 3.818-4 0-.174-.012-.344-.033-.513 1.158-.687 1.943-1.99 1.943-3.484zm-6.616-3.334l-4.334 6.5c-.145.217-.382.334-.625.334-.143 0-.288-.04-.416-.126l-.115-.094-2.415-2.415c-.293-.293-.293-.768 0-1.06s.768-.294 1.06 0l1.77 1.767 3.825-5.74c.23-.345.696-.436 1.04-.207.346.23.44.696.21 1.04z"/></svg>`,
  heart: `<svg viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="2"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>`,
  file: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>`,
  bookmark: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m19 21-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/></svg>`,
  bookmarkFilled: `<svg viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="2"><path d="m19 21-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/></svg>`,
  edit: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>`,
  trash: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>`,
  users: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>`,
  following: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/></svg>`,
  userPlus: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="8.5" cy="7" r="4"/><line x1="20" y1="8" x2="20" y2="14"/><line x1="23" y1="11" x2="17" y2="11"/></svg>`,
  userCheck: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="8.5" cy="7" r="4"/><path d="M18 11a6 6 0 0 0-11.99-4.99"/></svg>`
};

let userVotes = {};
let userSavedPosts = {};
let currentView = 'feed';
let userVotedPosts = [];
let userPostCount = 0;
let feedMode = 'all';
let myFollowers = [];
let myFollowing = [];
let userFollowingIds = [];

const POPULAR_TAGS = ['java', 'javascript', 'python', 'spring', 'react', 'angular', 'vue', 'nodejs', 'mongodb', 'mysql', 'docker', 'kubernetes', 'git', 'api', 'backend', 'frontend', 'fullstack', 'devops', 'cloud', 'aws'];

function createNavbar() {
  const isDark = document.body.classList.contains('dark-theme');
  const loggedIn = window.isLoggedIn;
  const user = window.currentUser;

  const userSection = loggedIn && user ? `
    <div class="user-menu">
      <button class="user-avatar-btn" id="userMenuBtn" title="${user.displayName || user.username}">
        <div class="user-avatar">${getInitials(user.displayName || user.username)}</div>
        <span class="user-menu-chevron">${icons.chevronDown}</span>
      </button>
      <div class="dropdown-menu" id="userDropdown">
        <button class="dropdown-item" id="viewProfileBtn" onclick="window.navigateTo('profile')">
          ${icons.user}
          <span>Mi perfil</span>
        </button>
        <div class="dropdown-divider"></div>
        <button class="dropdown-item" id="logoutBtn">
          ${icons.logout}
          <span>Cerrar sesión</span>
        </button>
      </div>
    </div>
  ` : `
    <button class="login-btn" id="loginBtn">
      Iniciar Sesión
    </button>
  `;

  const feedTabs = loggedIn ? `
    <div class="navbar-tabs">
      <button class="nav-tab ${feedMode === 'all' ? 'active' : ''}" onclick="window.setFeedMode('all')">
        Para ti
      </button>
      <button class="nav-tab ${feedMode === 'following' ? 'active' : ''}" onclick="window.setFeedMode('following')">
        Siguiendo
      </button>
    </div>
  ` : '';

  return `
    <nav class="navbar">
      <div class="navbar-left">
        <div class="navbar-logo" onclick="window.navigateTo('feed')">
          <img src="/img/logo.png" alt="VoidForum" class="navbar-logo-img" />
          <span>VoidForum</span>
        </div>
        ${feedTabs}
      </div>
      <div class="navbar-actions">
        <button class="theme-toggle ${isDark ? 'dark' : ''}" id="themeToggleBtn" title="Cambiar tema">
          <span class="theme-toggle-slider">
            <span class="theme-toggle-icon">
              ${isDark ? icons.moon : icons.sun}
            </span>
          </span>
        </button>
        ${userSection}
      </div>
    </nav>
  `;
}

function createSearchBar() {
  const searchValue = window.isSearching ? window.lastSearchQuery || '' : '';
  return `
    <div class="search-container">
      <div class="search-box">
        <span class="search-icon">${icons.search}</span>
        <input type="text" id="searchInput" class="search-input" placeholder="Buscar posts, usuarios, tags..." value="${searchValue}" />
      </div>
    </div>
  `;
}

function createSidebar() {
  const isLoggedIn = window.isLoggedIn;
  
  const navItems = [
    { icon: icons.home, label: 'Inicio', action: "window.navigateTo('feed')", view: 'feed' },
    { icon: icons.user, label: 'Perfil', action: "window.navigateTo('profile')", view: 'profile' },
    { icon: icons.bookmark, label: 'Guardados', action: "window.navigateTo('saved')", view: 'saved' },
    { icon: icons.settings, label: 'Configuración', action: 'openSettingsModal()', view: null }
  ];

  const navItemsHtml = navItems.map(item => {
    const isActive = currentView === item.view || 
                     (item.view === 'saved' && currentView === 'saved' && savedPosts.length > 0);
    return `
      <button class="sidebar-item ${isActive ? 'active' : ''}" onclick="${item.action}">
        ${item.icon}
        <span>${item.label}</span>
      </button>
    `;
  }).join('');

  return `
    <aside class="sidebar">
      <nav class="sidebar-nav">
        ${navItemsHtml}
      </nav>
    </aside>
  `;
}

let searchTimeout;

function initSearch() {
  const searchInput = document.getElementById('searchInput');
  if (!searchInput) return;

  searchInput.addEventListener('keydown', async (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      const query = searchInput.value.trim();
      
      if (query.length === 0) {
        await loadPosts();
        window.isSearching = false;
        window.searchResults = [];
        render();
      } else {
        await searchPosts(query);
      }
    }
  });

  searchInput.addEventListener('input', () => {
    const query = searchInput.value.trim();
    if (query.length === 0) {
      window.isSearching = false;
      window.searchResults = [];
    }
  });
}

async function searchPosts(query) {
  try {
    let endpoint = '';
    let searchType = '';

    if (query.startsWith('#')) {
      const tag = query.slice(1).trim();
      if (tag) {
        endpoint = `${API_BASE_URL}/posts/search/by-tag?tag=${encodeURIComponent(tag)}`;
        searchType = `hashtag #${tag}`;
      }
    } else if (query.startsWith('@')) {
      const username = query.slice(1).trim();
      if (username) {
        endpoint = `${API_BASE_URL}/posts/search/by-author?username=${encodeURIComponent(username)}`;
        searchType = `usuario @${username}`;
      }
    } else {
      endpoint = `${API_BASE_URL}/posts/search/by-content?content=${encodeURIComponent(query)}`;
      searchType = `contenido "${query}"`;
    }

    if (endpoint) {
      const response = await fetch(endpoint);
      if (response.ok) {
        const posts = await response.json();
        window.searchResults = posts;
        window.isSearching = true;
        window.lastSearchQuery = query;
        window.lastSearchType = searchType;
        render();
      }
    }
  } catch (error) {
    console.error('Error searching posts:', error);
  }
}

function createPostCard(post, showActions = true) {
  const voteState = userVotes[post.id] || 0;
  const isSaved = userSavedPosts[post.id] || false;
  const savedCount = post.savedCount || 0;
  const currentUser = window.currentUser;
  const isAuthor = currentUser && (currentUser.id === post.authorId || currentUser.username === post.authorUsername);
  const amIFollowing = userFollowingIds && userFollowingIds.includes ? userFollowingIds.includes(post.authorId) : false;

  const authorDisplayName = post.authorDisplayName || post.authorUsername || 'Usuario';
  const authorUsername = post.authorUsername || 'usuario';
  const isDeletedUser = authorUsername && authorUsername.startsWith('[deleted]');

  const shouldShowFollowBtn = !isAuthor && window.isLoggedIn && !isDeletedUser;
  let followBtn = '';

  if (shouldShowFollowBtn && amIFollowing) {
    followBtn = `
      <button class="action-btn follow-action-btn following" data-author-id="${post.authorId}" onclick="event.stopPropagation(); window.quickUnfollow('${post.authorId}', '${post.authorUsername}')">
        ${icons.userCheck}
        <span>Siguiendo</span>
      </button>
    `;
  } else if (shouldShowFollowBtn && !amIFollowing) {
    followBtn = `
      <button class="action-btn follow-action-btn" data-author-id="${post.authorId}" onclick="event.stopPropagation(); window.quickFollow('${post.authorId}', '${post.authorUsername}')">
        ${icons.userPlus}
        <span>Seguir</span>
      </button>
    `;
  }

  return `
    <article class="post-card ${isAuthor ? 'is-author' : ''}" data-post-id="${post.id}" onclick="window.openPost('${post.id}')">
      <div class="post-header" onclick="event.stopPropagation()">
        <div class="post-avatar" onclick="event.stopPropagation(); window.navigateToUser('${post.authorId}')">${getInitials(authorDisplayName)}</div>
        <div class="post-user-info">
          <div class="post-username" onclick="event.stopPropagation(); window.navigateToUser('${post.authorId}')">
            ${authorDisplayName}
          </div>
          <div class="post-time">@${authorUsername} · ${formatTimeAgo(post.createdAt)}</div>
        </div>
        ${isAuthor && showActions ? `
          <div class="post-owner-actions">
            <button class="owner-action-btn edit-btn" data-post-id="${post.id}" onclick="event.stopPropagation(); window.handleEditPost('${post.id}')" title="Editar" aria-label="Editar publicación">
              ${icons.edit}
            </button>
            <button class="owner-action-btn delete-btn" data-post-id="${post.id}" onclick="event.stopPropagation(); window.handleDeletePost('${post.id}')" title="Eliminar" aria-label="Eliminar publicación">
              ${icons.trash}
            </button>
          </div>
        ` : ''}
      </div>
      ${post.title ? `<h3 class="post-title">${post.title}</h3>` : ''}
      <div class="post-content">${post.content}</div>
      ${post.tags?.length > 0 ? `
        <div class="post-tags">
          ${post.tags.map(tag => `<span class="post-tag tag-${tag}" onclick="event.stopPropagation(); window.searchByTag('${tag}')">#${tag}</span>`).join('')}
        </div>
      ` : ''}
      ${showActions ? `
        <div class="post-actions">
          <button class="action-btn vote-up ${voteState === 1 ? 'active' : ''}" data-post-id="${post.id}" data-vote="1" aria-label="Votar positivo" aria-pressed="${voteState === 1 ? 'true' : 'false'}" onclick="event.stopPropagation(); window.handleVote('${post.id}', 1)">
            ${icons.like}
            <span>${post.voteCount || 0}</span>
          </button>
          <button class="action-btn vote-down ${voteState === -1 ? 'active' : ''}" data-post-id="${post.id}" data-vote="-1" aria-label="Votar negativo" aria-pressed="${voteState === -1 ? 'true' : 'false'}" onclick="event.stopPropagation(); window.handleVote('${post.id}', -1)">
            ${icons.dislike}
          </button>
          <button class="action-btn comment-btn" data-post-id="${post.id}" aria-label="Comentarios" onclick="event.stopPropagation(); window.handleComment('${post.id}')">
            ${icons.message}
            <span>${post.commentCount || 0}</span>
          </button>
          <button class="action-btn save-btn ${isSaved ? 'active' : ''}" data-post-id="${post.id}" aria-label="Guardar publicación" aria-pressed="${isSaved ? 'true' : 'false'}" onclick="event.stopPropagation(); window.handleSave('${post.id}')">
            ${isSaved ? icons.bookmarkFilled : icons.bookmark}
            <span>${savedCount}</span>
          </button>
          ${followBtn}
        </div>
      ` : ''}
    </article>
  `;
}

function createFeed() {
  const displayPosts = window.isSearching ? (window.searchResults || []) : posts;
  const searchLabel = window.isSearching ?
    `<div class="search-results-label"><span class="label-text">Resultado de búsqueda:</span><span class="search-term">${window.lastSearchQuery || ''}</span></div>` : '';

  return `
    <main class="content-wrapper">
      <section class="glass-plate composer">
        <div class="plate-content">
          <div class="input-row">
            <span class="prompt">>>></span>
            <textarea 
              id="composerInput"
              placeholder="Crear post..." 
              rows="1"
              oninput="autoGrow(this)"
            ></textarea>
          </div>
          <div class="composer-tags-row">
            <input 
              type="text" 
              id="composerTagsInput" 
              class="composer-tags-input" 
              placeholder="#tags"
              autocomplete="off"
            />
            <div class="tags-suggestions composer-tags-suggestions" id="composerTagsSuggestions"></div>
          </div>
          <div class="tags-preview composer-tags-preview" id="composerTagsPreview"></div>
          <div class="composer-actions">
            <button class="btn-void" id="composerSubmitBtn" onclick="handleComposerSubmit()">CREAR</button>
          </div>
        </div>
      </section>
      ${searchLabel}
      <div class="stream">
        ${displayPosts.length > 0 ? displayPosts.map(post => createPostCard(post)).join('') : '<p class="no-posts">No hay posts aún.</p>'}
      </div>
    </main>
  `;
}

function clearSearch() {
  window.isSearching = false;
  window.searchResults = [];
  window.lastSearchQuery = '';
  window.lastSearchType = '';
  const searchInput = document.getElementById('searchInput');
  if (searchInput) searchInput.value = '';
  loadPosts().then(() => render());
}

function autoGrow(element) {
  element.style.height = '';
  element.style.height = element.scrollHeight + 'px';
}

let composerTags = [];

function getComposerTags() {
  const input = document.getElementById('composerTagsInput');
  if (!input) return [];
  return input.value
    .split(' ')
    .map(t => t.trim().replace(/^#/, ''))
    .filter(t => t.length > 0);
}

function updateComposerTagsPreview() {
  const preview = document.getElementById('composerTagsPreview');
  if (!preview) return;
  
  const tags = getComposerTags();
  if (tags.length === 0) {
    preview.innerHTML = '';
    return;
  }
  
  preview.innerHTML = tags.map(tag => `<span class="tag-preview">#${tag}</span>`).join('');
}

function handleComposerTagInput(e) {
  const input = e.target;
  const value = input.value;
  
  const parts = value.split(' ');
  const lastPart = parts[parts.length - 1];
  
  if (lastPart.startsWith('#')) {
    const search = lastPart.slice(1).toLowerCase();
    const suggestions = POPULAR_TAGS.filter(tag => 
      tag.toLowerCase().includes(search) && 
      !getComposerTags().includes(tag)
    );
    showComposerSuggestions(suggestions);
  } else if (lastPart === '' && parts.length > 1) {
    const previousPart = parts[parts.length - 2];
    if (previousPart.startsWith('#') && previousPart.length > 1) {
      const tagToAdd = previousPart.slice(1).trim();
      if (tagToAdd && !getComposerTags().includes(tagToAdd)) {
        const tags = getComposerTags();
        tags.push(tagToAdd);
        input.value = tags.map(t => `#${t}`).join(' ') + ' ';
        updateComposerTagsPreview();
        hideComposerSuggestions();
      }
    }
  } else {
    hideComposerSuggestions();
  }
  
  updateComposerTagsPreview();
}

function showComposerSuggestions(suggestions) {
  const container = document.getElementById('composerTagsSuggestions');
  if (!container || suggestions.length === 0) {
    hideComposerSuggestions();
    return;
  }

  container.innerHTML = suggestions.map((tag, index) => `
    <div class="tag-suggestion ${index === 0 ? 'selected' : ''}" data-tag="${tag}">
      #${tag}
    </div>
  `).join('');

  container.querySelectorAll('.tag-suggestion').forEach(el => {
    el.addEventListener('click', () => {
      addComposerTag(el.dataset.tag);
    });
  });

  container.style.display = 'block';
}

function hideComposerSuggestions() {
  const container = document.getElementById('composerTagsSuggestions');
  if (container) {
    container.style.display = 'none';
  }
}

function addComposerTag(tag) {
  const input = document.getElementById('composerTagsInput');
  const tags = getComposerTags();
  
  if (!tags.includes(tag)) {
    tags.push(tag);
    input.value = tags.map(t => `#${t}`).join(' ') + ' ';
  }
  
  updateComposerTagsPreview();
  hideComposerSuggestions();
  input.focus();
}

function handleComposerTagKeydown(e) {
  if (e.key === 'Enter') {
    e.preventDefault();
    const suggestions = document.querySelector('.tag-suggestion.selected');
    if (suggestions) {
      addComposerTag(suggestions.dataset.tag);
    }
  }
}

async function handleComposerSubmit() {
  const input = document.getElementById('composerInput');
  const content = input.value.trim();
  const tags = getComposerTags();
  const submitBtn = document.getElementById('composerSubmitBtn');
  
  if (!content) return;
  
  if (!isAuthenticated()) {
    showRequireAuthCard('crear un post');
    return;
  }
  
  submitBtn.disabled = true;
  submitBtn.textContent = 'TRANSMITIENDO...';
  
  try {
    console.log('Creando post con:', { content, tags });
    const result = await postsApi.create(content, tags);
    console.log('Post creado:', result);
    
    input.value = '';
    const tagsInput = document.getElementById('composerTagsInput');
    tagsInput.value = '';
    composerTags = [];
    updateComposerTagsPreview();
    
    if (typeof window.refreshPosts === 'function') {
      await window.refreshPosts();
    }
  } catch (error) {
    console.error('Error al crear post:', error);
    alert('Error al crear el post: ' + (error.message || 'Error desconocido'));
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = 'TRANSMITIR';
  }
}

function createProfileSidebar() {
  const user = window.currentUser;
  if (!user) return '';

  return `
    <aside class="profile-sidebar">
      <div class="profile-header">
        <div class="profile-avatar">${getInitials(user.displayName || user.username)}</div>
        <h2 class="profile-name">${user.displayName || user.username}</h2>
        <p class="profile-username">@${user.username}</p>
      </div>
      <div class="profile-stats">
        <div class="stat-item">
          <span class="stat-value">${userPostCount}</span>
          <span class="stat-label">Posts</span>
        </div>
        <div class="stat-item">
          <span class="stat-value">${userVotedPosts.length}</span>
          <span class="stat-label">Votos</span>
        </div>
      </div>
      <div class="profile-section">
        <h3 class="section-title">
          ${icons.heart}
          Posts que te gustaron
        </h3>
        <div class="voted-posts">
          ${userVotedPosts.length > 0 ? userVotedPosts.map(post => `
            <div class="voted-post-card" onclick="window.openPost('${post.id}')">
              <div class="voted-post-content">${post.content.substring(0, 80)}${post.content.length > 80 ? '...' : ''}</div>
              <div class="voted-post-meta">
                <span>@${post.user?.username || 'usuario'}</span>
                <span class="vote-count">${post.votes || 0} votos</span>
              </div>
            </div>
          `).join('') : '<p class="no-votes">Aún no diste like a ningún post.</p>'}
        </div>
      </div>
    </aside>
  `;
}

function createFAB() {
  return `
    <button class="create-post-btn fab-hidden" id="createPostBtn" title="Crear nuevo post">
      ${icons.plus}
    </button>
  `;
}

let fabVisible = true;
let lastScrollY = 0;
let searchVisible = true;
const SCROLL_THRESHOLD = 50;

function handleScroll() {
  const fab = document.getElementById('createPostBtn');
  const searchContainer = document.querySelector('.search-container');
  
  const currentScrollY = window.scrollY;
  const scrollDelta = currentScrollY - lastScrollY;
  
  // Handle FAB visibility
  if (fab) {
    if (currentScrollY < 100) {
      fab.classList.add('fab-hidden');
      fabVisible = false;
    } else {
      fab.classList.remove('fab-hidden');
      fabVisible = true;
    }
  }
  
  // Handle search bar visibility based on scroll direction
  if (searchContainer) {
    if (scrollDelta > SCROLL_THRESHOLD && searchVisible) {
      // Scrolling down - hide search bar
      searchContainer.classList.add('search-hidden');
      searchVisible = false;
    } else if (scrollDelta < -SCROLL_THRESHOLD && !searchVisible) {
      // Scrolling up - show search bar
      searchContainer.classList.remove('search-hidden');
      searchVisible = true;
    }
  }
  
  lastScrollY = currentScrollY;
}

function attachScrollListener() {
  window.addEventListener('scroll', handleScroll, { passive: true });
  handleScroll();
}

let currentProfileTab = 'posts';
let userPosts = [];
let savedPosts = [];

function createProfilePage() {
  const user = window.currentUser;

  return `
    <div class="profile-page">
      <div class="profile-header">
        <div class="profile-avatar-large">${getInitials(user.displayName || user.username)}</div>
        <div class="profile-info">
          <h1 class="profile-display-name">${user.displayName || user.username}</h1>
          <p class="profile-username">@${user.username}</p>
        </div>
      </div>
      <div class="profile-stats-row">
        <div class="stat-item" onclick="window.showMyFollowers()">
          <span class="stat-value">${myFollowers.length}</span>
          <span class="stat-label">Followers</span>
        </div>
        <div class="stat-item" onclick="window.showMyFollowing()">
          <span class="stat-value">${myFollowing.length}</span>
          <span class="stat-label">Following</span>
        </div>
      </div>
      <nav class="profile-tabs">
        <button class="profile-tab ${currentProfileTab === 'posts' ? 'active' : ''}" data-tab="posts" id="tabPosts">
          ${icons.file}
          <span>Posts</span>
        </button>
        <button class="profile-tab ${currentProfileTab === 'likes' ? 'active' : ''}" data-tab="likes" id="tabLikes">
          ${icons.heart}
          <span>Likes</span>
        </button>
        <button class="profile-tab ${currentProfileTab === 'saved' ? 'active' : ''}" data-tab="saved" id="tabSaved">
          ${icons.bookmark}
          <span>Guardados</span>
        </button>
      </nav>
      <div class="profile-content" id="profileContent">
        ${getProfileTabContent()}
      </div>
    </div>
  `;
}

function getProfileTabContent() {
  switch (currentProfileTab) {
    case 'posts':
      return renderProfilePosts();
    case 'likes':
      return renderProfileLikes();
    case 'saved':
      return renderProfileSaved();
    default:
      return renderProfilePosts();
  }
}

function renderProfilePosts() {
  if (userPosts.length === 0) {
    return '<p class="empty-tab-message">No tienes posts todavía.</p>';
  }
  return userPosts.map(post => createPostCard(post)).join('');
}

function renderProfileLikes() {
  if (userVotedPosts.length === 0) {
    return '<p class="empty-tab-message">No tienes posts con like todavía.</p>';
  }
  return userVotedPosts.map(post => createPostCard(post)).join('');
}

function renderProfileSaved() {
  if (savedPosts.length === 0) {
    return '<p class="empty-tab-message">No tienes posts guardados todavía.</p>';
  }
  return savedPosts.map(post => createPostCard(post)).join('');
}

async function renderProfile() {
  const user = window.currentUser;
  if (!user) {
    showRequireAuthCard('ver tu perfil');
    return;
  }

  currentView = 'profile';
  currentProfileTab = 'posts';

  const userId = window.currentUser?.id;
  if (userId) {
    try {
      myFollowers = await followApi.getFollowers(userId);
      myFollowing = await followApi.getFollowing(userId);
    } catch (error) {
      console.error('Error loading followers:', error);
    }
  }

  const app = document.getElementById('app');
  app.innerHTML = createNavbar() + `
    <div class="profile-container">
      ${createProfilePage()}
    </div>
  ` + createFAB();

  attachProfileEvents();
  attachScrollListener();
  loadProfileData();
}

async function renderSaved() {
  currentView = 'saved';
  
  if (savedPosts.length === 0) {
    try {
      const response = await votesApi.getUserVotedPosts();
      savedPosts = response.savedPosts || [];
    } catch (error) {
      console.error('Error loading saved posts:', error);
    }
  }
  
  const app = document.getElementById('app');
  app.innerHTML = createNavbar() + `
    <div class="app-layout">
      ${createSidebar()}
      <div class="main-content">
        <div class="content-wrapper">
          <h2 class="page-title">Posts Guardados</h2>
          <div class="saved-container">
            ${renderSavedContent()}
          </div>
        </div>
      </div>
    </div>
  ` + createFAB();
  attachCommonEvents();
  attachScrollListener();
}

function renderSavedContent() {
  if (savedPosts.length === 0) {
    return '<p class="empty-message">No tienes posts guardados todavía.</p>';
  }
  return savedPosts.map(post => createPostCard(post)).join('');
}

async function loadProfileData() {
  try {
    const response = await votesApi.getUserVotedPosts();
    userVotedPosts = response.posts || [];
    userPostCount = response.postCount || 0;
    userPosts = response.userPosts || [];
    savedPosts = response.savedPosts || [];

    const userId = window.currentUser?.id;
    if (userId) {
      myFollowers = await followApi.getFollowers(userId);
      myFollowing = await followApi.getFollowing(userId);
    }

    updateProfileContent();
  } catch (error) {
    console.error('Error loading profile data:', error);
  }
}

function updateProfileContent() {
  const content = document.getElementById('profileContent');
  if (content) {
    content.innerHTML = getProfileTabContent();
    attachTabEvents();
  }
}

function attachProfileEvents() {
  attachCommonEvents();
  attachTabEvents();
}

function attachTabEvents() {
  const tabs = document.querySelectorAll('.profile-tab');
  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      currentProfileTab = tab.dataset.tab;
      tabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      updateProfileContent();
    });
  });
}

window.handleVote = async (postId, vote) => {
  if (!isAuthenticated()) {
    showRequireAuthCard('dar like a un post');
    return;
  }

  const currentVote = userVotes[postId] || 0;

  if (currentVote === vote) {
    userVotes[postId] = 0;
  } else {
    userVotes[postId] = vote;
  }

  updateVoteUI(postId);

  try {
    const { voteCount } = await votesApi.vote(postId, userVotes[postId]);
    const voteUpBtn = document.querySelector(`[data-post-id="${postId}"].vote-up`);
    if (voteUpBtn) {
      voteUpBtn.querySelector('span').textContent = voteCount;
    }
    const post = posts.find(p => p.id === postId);
    if (post) {
      post.voteCount = voteCount;
    }

    const likedIndex = userVotedPosts.findIndex(p => p.id === postId);

    if (userVotes[postId] === 1 && likedIndex === -1) {
      userVotedPosts.push({...post});
    } else if (userVotes[postId] === 0 && likedIndex !== -1) {
      userVotedPosts.splice(likedIndex, 1);
    }

    if (currentView === 'profile' && currentProfileTab === 'likes') {
      updateProfileContent();
    } else if (currentView === 'feed') {
      updateVoteUI(postId);
    }
  } catch (error) {
    console.error('Error voting:', error);
    userVotes[postId] = currentVote;
    updateVoteUI(postId);
  }
};

function updateVoteUI(postId) {
  document.querySelectorAll(`[data-post-id="${postId}"].vote-up, [data-post-id="${postId}"].vote-down`).forEach(b => {
    b.classList.remove('active');
    b.setAttribute('aria-pressed', 'false');
  });

  if (userVotes[postId] !== 0) {
    const activeBtn = document.querySelector(`[data-post-id="${postId}"][data-vote="${userVotes[postId]}"]`);
    activeBtn?.classList.add('active');
    activeBtn?.setAttribute('aria-pressed', 'true');
  }
}

window.handleComment = async (postId) => {
  if (!isAuthenticated()) {
    showRequireAuthCard('comentar');
    return;
  }

  const input = document.getElementById('commentInput');
  if (!input) {
    window.openPost(postId);
    return;
  }

  const content = input.value.trim();

  if (!content) return;

  const submitBtn = document.getElementById('commentSubmitBtn');
  submitBtn.disabled = true;
  submitBtn.textContent = 'Enviando...';

  try {
    await commentsApi.create(postId, content);
    input.value = '';
    updateCommentCount(postId, true);

    if (typeof window.refreshPostComments === 'function') {
      await window.refreshPostComments(postId);
    }
  } catch (error) {
    console.error('Error creating comment:', error);
    alert('Error al crear comentario: ' + (error.message || 'Error desconocido'));
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = 'Comentar';
  }
};

window.handleReplyComment = async (postId, parentCommentId) => {
  if (!isAuthenticated()) {
    showRequireAuthCard('responder');
    return;
  }

  const input = document.getElementById(`replyInput-${parentCommentId}`);
  const content = input.value.trim();

  if (!content) return;

  const submitBtn = document.getElementById(`replySubmit-${parentCommentId}`);
  submitBtn.disabled = true;
  submitBtn.textContent = 'Enviando...';

  try {
    await commentsApi.create(postId, content, parentCommentId);
    input.value = '';

    if (typeof window.refreshPostComments === 'function') {
      await window.refreshPostComments(postId);
    }
  } catch (error) {
    console.error('Error creating reply:', error);
    alert('Error al crear respuesta: ' + (error.message || 'Error desconocido'));
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = 'Responder';
  }
};

window.handleDeleteComment = async (commentId, postId) => {
  if (!isAuthenticated()) {
    showRequireAuthCard('eliminar comentario');
    return;
  }

  openConfirmModal('¿Estás seguro de que querés eliminar este comentario?', async () => {
    try {
      await commentsApi.delete(commentId);
      updateCommentCount(postId, false);

      if (typeof window.refreshPostComments === 'function') {
        await window.refreshPostComments(postId);
      }
    } catch (error) {
      console.error('Error deleting comment:', error);
      alert('Error al eliminar comentario: ' + (error.message || 'Error desconocido'));
    }
  });
};

window.toggleCommentVote = async (commentId, value, postId) => {
  if (!isAuthenticated()) {
    showRequireAuthCard('votar');
    return;
  }

  try {
    await votesApi.vote(commentId, value, 'comment');

    if (typeof window.refreshPostComments === 'function') {
      await window.refreshPostComments(postId);
    }
  } catch (error) {
    console.error('Error voting comment:', error);
  }
};

let currentComments = [];

function renderComments(postId) {
  if (!currentComments || currentComments.length === 0) {
    return '<p class="no-comments">No hay comentarios aún. ¡Sé el primero en comentar!</p>';
  }

  return currentComments.map(comment => createCommentCard(comment, postId)).join('');
}

function createCommentCard(comment, postId) {
  const currentUser = window.currentUser;
  const isAuthor = currentUser && currentUser.username === comment.authorUsername;
  const userVote = comment.userVote || 0;

  const repliesHtml = comment.replies && comment.replies.length > 0
    ? `<div class="comment-replies">${comment.replies.map(reply => createCommentCard(reply, postId)).join('')}</div>`
    : '';

  return `
    <div class="comment" data-comment-id="${comment.id}">
      <div class="comment-avatar">${getInitials(comment.authorUsername)}</div>
      <div class="comment-body">
        <div class="comment-header">
          <span class="comment-username">${comment.authorUsername}</span>
          <span class="comment-time">${formatTimeAgo(comment.createdAt)}</span>
        </div>
        <p class="comment-text">${comment.content}</p>
        <div class="comment-actions">
          <button class="comment-action vote-up ${userVote === 1 ? 'active' : ''}" aria-label="Votar positivo comentario" aria-pressed="${userVote === 1 ? 'true' : 'false'}" onclick="event.stopPropagation(); window.toggleCommentVote('${comment.id}', 1, '${postId}')">
            ${icons.like}
            <span>${comment.voteCount || 0}</span>
          </button>
          <button class="comment-action vote-down ${userVote === -1 ? 'active' : ''}" aria-label="Votar negativo comentario" aria-pressed="${userVote === -1 ? 'true' : 'false'}" onclick="event.stopPropagation(); window.toggleCommentVote('${comment.id}', -1, '${postId}')">
            ${icons.dislike}
          </button>
          <button class="comment-action reply-btn" onclick="event.stopPropagation(); window.toggleReplyForm('${comment.id}')">
            ${icons.message}
            <span>Responder</span>
          </button>
          ${isAuthor ? `
            <button class="comment-action delete-btn" onclick="event.stopPropagation(); window.handleDeleteComment('${comment.id}', '${postId}')">
              ${icons.trash}
            </button>
          ` : ''}
        </div>
        <div class="reply-form" id="replyForm-${comment.id}" style="display: none;">
          <textarea
            id="replyInput-${comment.id}"
            class="reply-input"
            placeholder="Escribí una respuesta..."
            rows="2"
          ></textarea>
          <button class="reply-submit-btn" id="replySubmit-${comment.id}" onclick="window.handleReplyComment('${postId}', '${comment.id}')">
            Responder
          </button>
        </div>
        ${repliesHtml}
      </div>
    </div>
  `;
}

window.toggleReplyForm = (commentId) => {
  const form = document.getElementById(`replyForm-${commentId}`);
  if (form) {
    form.style.display = form.style.display === 'none' ? 'block' : 'none';
  }
};

window.refreshPostComments = async (postId) => {
  try {
    const comments = await commentsApi.getByPost(postId);
    currentComments = comments;
    const container = document.getElementById('commentsList');
    if (container) {
      container.innerHTML = renderComments(postId);
    }
  } catch (error) {
    console.error('Error loading comments:', error);
  }
};

window.handleCreatePost = () => {
  if (!isAuthenticated()) {
    showRequireAuthCard('crear un post');
    return;
  }
  openCreatePostModal();
};

window.handleEditPost = (postId) => {
  const post = posts.find(p => p.id === postId);
  if (!post) return;
  
  if (!isAuthenticated()) {
    showRequireAuthCard('editar un post');
    return;
  }
  
  openEditPostModal(post);
};

window.handleDeletePost = async (postId) => {
  if (!isAuthenticated()) {
    showRequireAuthCard('eliminar un post');
    return;
  }
  
  openConfirmModal('¿Estás seguro de que querés eliminar este post?', async () => {
    try {
      await postsApi.delete(postId);
      posts.splice(posts.findIndex(p => p.id === postId), 1);
      
      if (typeof window.refreshPosts === 'function') {
        window.refreshPosts();
      }
    } catch (error) {
      console.error('Error deleting post:', error);
      alert('Error al eliminar el post: ' + (error.message || 'Error desconocido'));
    }
  });
};

window.navigateTo = (view) => {
  if (view === 'profile') {
    window.history.pushState({ view: 'profile' }, '', '#/profile');
    renderProfile();
  } else if (view === 'saved') {
    window.history.pushState({ view: 'saved' }, '', '#/saved');
    renderSaved();
  } else {
    window.history.pushState({ view: 'feed' }, '', window.location.pathname);
    render();
  }
};

window.navigateToUser = (userId) => {
  window.history.pushState({ view: 'user', userId }, '', `#/user/${userId}`);
  renderUserProfile(userId);
};

function renderPostDetail(postId) {
  const post = posts.find(p => p.id === postId);
  if (!post) return;

  currentView = 'detail';
  const voteState = userVotes[post.id] || 0;
  const currentUser = window.currentUser;
  const isAuthor = currentUser && (currentUser.id === post.authorId || currentUser.username === post.authorUsername);
  const isSaved = userSavedPosts[post.id] || false;
  const savedCount = post.savedCount || 0;

  const authorDisplayName = post.authorDisplayName || post.authorUsername || 'Usuario';
  const authorUsername = post.authorUsername || 'usuario';
  const isDeletedUser = authorUsername && authorUsername.startsWith('[deleted]');

  const postDetail = `
    <div class="post-detail-container">
      <button class="back-btn" id="backBtn">
        ${icons.arrowLeft}
        <span>Volver</span>
      </button>
      <article class="post-card post-full">
        <div class="post-header">
          <div class="post-avatar" onclick="window.navigateToUser('${post.authorId}')">${getInitials(authorDisplayName)}</div>
          <div class="post-user-info">
            <div class="post-username" onclick="window.navigateToUser('${post.authorId}')">
              ${authorDisplayName}
            </div>
            <div class="post-time">@${authorUsername} · ${formatTimeAgo(post.createdAt)}</div>
          </div>
          ${isAuthor ? `
            <div class="post-owner-actions">
              <button class="owner-action-btn edit-btn" data-post-id="${post.id}" onclick="window.handleEditPost('${post.id}')" title="Editar" aria-label="Editar publicación">
                ${icons.edit}
              </button>
              <button class="owner-action-btn delete-btn" data-post-id="${post.id}" onclick="window.handleDeletePost('${post.id}')" title="Eliminar" aria-label="Eliminar publicación">
                ${icons.trash}
              </button>
            </div>
          ` : ''}
        </div>
        ${post.title ? `<h2 class="post-title">${post.title}</h2>` : ''}
        <div class="post-content">${post.content}</div>
        ${post.tags?.length > 0 ? `
          <div class="post-tags">
            ${post.tags.map(tag => `<span class="post-tag tag-${tag}" onclick="window.searchByTag('${tag}')">#${tag}</span>`).join('')}
          </div>
        ` : ''}
        <div class="post-actions">
          <button class="action-btn vote-up ${voteState === 1 ? 'active' : ''}" data-post-id="${post.id}" data-vote="1" aria-label="Votar positivo" aria-pressed="${voteState === 1 ? 'true' : 'false'}" onclick="window.handleVote('${post.id}', 1)">
            ${icons.like}
            <span>${post.voteCount || 0}</span>
          </button>
          <button class="action-btn vote-down ${voteState === -1 ? 'active' : ''}" data-post-id="${post.id}" data-vote="-1" aria-label="Votar negativo" aria-pressed="${voteState === -1 ? 'true' : 'false'}" onclick="window.handleVote('${post.id}', -1)">
            ${icons.dislike}
          </button>
          <button class="action-btn save-btn ${isSaved ? 'active' : ''}" data-post-id="${post.id}" aria-label="Guardar publicación" aria-pressed="${isSaved ? 'true' : 'false'}" onclick="window.handleSave('${post.id}')">
            ${isSaved ? icons.bookmarkFilled : icons.bookmark}
            <span>${savedCount}</span>
          </button>
        </div>
      </article>

      <div class="comments-section expanded">
        <div class="comment-form">
          <textarea
            id="commentInput"
            class="comment-input"
            placeholder="Escribí un comentario..."
            rows="2"
          ></textarea>
          <button class="comment-submit-btn" id="commentSubmitBtn" onclick="window.handleComment('${post.id}')">
            Comentar
          </button>
        </div>

        <div class="comments-list" id="commentsList">
          ${renderComments(post.id)}
        </div>
      </div>
    </div>
  `;

  const app = document.getElementById('app');
  app.innerHTML = createNavbar() + postDetail + createFAB();
  attachPostDetailEvents();
  attachScrollListener();

  window.refreshPostComments(postId);
}

function attachPostDetailEvents() {
  const backBtn = document.getElementById('backBtn');
  backBtn?.addEventListener('click', () => {
    window.history.back();
  });

  attachCommonEvents();
}

function attachCommonEvents() {
  const themeToggleBtn = document.getElementById('themeToggleBtn');
  const userMenuBtn = document.getElementById('userMenuBtn');
  const userDropdown = document.getElementById('userDropdown');
  const logoutBtn = document.getElementById('logoutBtn');
  const settingsBtn = document.getElementById('settingsBtn');
  const viewProfileBtn = document.getElementById('viewProfileBtn');
  const loginBtn = document.getElementById('loginBtn');
  const createPostBtn = document.getElementById('createPostBtn');

  themeToggleBtn?.addEventListener('click', () => {
    const isDark = document.body.classList.contains('dark-theme');

    if (isDark) {
      document.body.classList.remove('dark-theme');
      document.body.classList.add('light-theme');
      localStorage.setItem('theme', 'light');
      themeToggleBtn.classList.remove('dark');
      themeToggleBtn.querySelector('.theme-toggle-icon').innerHTML = icons.sun;
    } else {
      document.body.classList.remove('light-theme');
      document.body.classList.add('dark-theme');
      localStorage.setItem('theme', 'dark');
      themeToggleBtn.classList.add('dark');
      themeToggleBtn.querySelector('.theme-toggle-icon').innerHTML = icons.moon;
    }
  });

  userMenuBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    const userMenu = userMenuBtn.closest('.user-menu');
    userDropdown.classList.toggle('active');
    userMenu.classList.toggle('active');
  });

  document.addEventListener('click', (e) => {
    if (!e.target.closest('.user-menu')) {
      const userMenu = document.querySelector('.user-menu');
      userDropdown?.classList.remove('active');
      userMenu?.classList.remove('active');
    }
  });

  logoutBtn?.addEventListener('click', () => {
    authLogout();
    window.navigateTo('feed');
  });

  settingsBtn?.addEventListener('click', () => {
    const userMenu = document.querySelector('.user-menu');
    userDropdown?.classList.remove('active');
    userMenu?.classList.remove('active');
    openSettingsModal();
  });

  viewProfileBtn?.addEventListener('click', () => {
    const userMenu = document.querySelector('.user-menu');
    userDropdown?.classList.remove('active');
    userMenu?.classList.remove('active');
    window.navigateTo('profile');
  });

  loginBtn?.addEventListener('click', () => {
    openLoginModal(null, () => {
      openRegisterModal();
    });
  });

  createPostBtn?.addEventListener('click', window.handleCreatePost);

  const composerTagsInput = document.getElementById('composerTagsInput');
  composerTagsInput?.addEventListener('input', handleComposerTagInput);
  composerTagsInput?.addEventListener('keydown', handleComposerTagKeydown);

  const savedTheme = localStorage.getItem('theme');
  if (savedTheme === 'light') {
    document.body.classList.remove('dark-theme');
    document.body.classList.add('light-theme');
    if (themeToggleBtn) {
      themeToggleBtn.classList.remove('dark');
      themeToggleBtn.querySelector('.theme-toggle-icon').innerHTML = icons.sun;
    }
  } else {
    document.body.classList.remove('light-theme');
    document.body.classList.add('dark-theme');
    if (themeToggleBtn) {
      themeToggleBtn.classList.add('dark');
      themeToggleBtn.querySelector('.theme-toggle-icon').innerHTML = icons.moon;
    }
  }
}

function render() {
  currentView = 'feed';
  const app = document.getElementById('app');
  app.innerHTML = createNavbar() + `
    <div class="app-layout">
      ${createSidebar()}
      <div class="main-content">
        ${createSearchBar()}
        ${createFeed()}
      </div>
    </div>
  ` + createFAB();
  initSearch();
  attachEventListeners();
  attachScrollListener();
  
  const savedTheme = localStorage.getItem('theme');
  if (savedTheme === 'light') {
    document.body.classList.remove('dark-theme');
    document.body.classList.add('light-theme');
  } else {
    document.body.classList.remove('light-theme');
    document.body.classList.add('dark-theme');
  }
}

function attachEventListeners() {
  attachCommonEvents();
}

window.refreshUI = () => {
  if (currentView === 'profile') {
    renderProfile();
  } else {
    render();
  }
};

document.addEventListener('DOMContentLoaded', async () => {
  await initAuth();
  await loadUserVotes();
  await loadUserFollowingIds();
  await loadPosts();

  onAuthChange(async () => {
    await loadUserVotes();
    await loadUserFollowingIds();
    if (typeof window.refreshUI === 'function') {
      window.refreshUI();
    }
  });

  window.openPost = (postId) => {
    window.history.pushState({ postId }, '', `#post/${postId}`);
    renderPostDetail(postId);
  };

  window.addEventListener('popstate', (event) => {
    if (event.state?.view === 'profile') {
      renderProfile();
    } else if (event.state?.postId) {
      renderPostDetail(event.state.postId);
    } else if (window.location.hash.startsWith('#/profile')) {
      renderProfile();
    } else if (window.location.hash.startsWith('#post/')) {
      const postId = window.location.hash.replace('#post/', '');
      renderPostDetail(postId);
    } else {
      render();
    }
  });

  if (window.location.hash === '#/profile') {
    renderProfile();
  } else {
    render();
  }
});

async function loadUserVotes() {
  if (!isAuthenticated()) {
    userVotes = {};
    return;
  }

  try {
    const response = await votesApi.getUserVotedPosts();
    userVotedPosts = response.posts || [];
    userPostCount = response.postCount || 0;
    userPosts = response.userPosts || [];
    savedPosts = response.savedPosts || [];

    userVotes = {};
    userVotedPosts.forEach(post => {
      userVotes[post.id] = 1;
    });
  } catch (error) {
    console.error('Error loading user votes:', error);
  }
}

async function loadPosts() {
  try {
    let response;
    if (feedMode === 'following' && window.isLoggedIn) {
      response = await followApi.getFeed();
    } else {
      response = await postsApi.getAll();
    }
    const postsData = Array.isArray(response) ? response : (response.posts || []);
    posts.splice(0, posts.length, ...postsData);
    render();
  } catch (error) {
    console.error('Error loading posts:', error);
  }
}

window.setFeedMode = async (mode) => {
  feedMode = mode;
  await loadPosts();
};

window.refreshPosts = async () => {
  try {
    let response;
    if (feedMode === 'following' && window.isLoggedIn) {
      response = await followApi.getFeed();
    } else {
      response = await postsApi.getAll();
    }
    const postsData = Array.isArray(response) ? response : (response.posts || []);
    posts.splice(0, posts.length, ...postsData);

    if (currentView === 'profile') {
      renderProfile();
    } else {
      render();
    }
  } catch (error) {
    console.error('Error refreshing posts:', error);
  }
};

// Exponer funciones para uso inline en HTML
window.autoGrow = autoGrow;
window.handleComposerSubmit = handleComposerSubmit;
window.addComposerTag = addComposerTag;
window.navigateToUser = navigateToUser;

let currentTargetUser = null;
let userFollowers = [];
let userFollowing = [];
let targetUserPosts = [];
let currentTargetUserTab = 'posts';

async function renderUserProfile(userId) {
  currentView = 'user';
  currentTargetUserTab = 'posts';

  try {
    currentTargetUser = await authApi.getUserById(userId);
    await loadUserProfileData(userId);
    renderUserProfileUI();
  } catch (error) {
    console.error('Error loading user profile:', error);
    window.navigateTo('feed');
  }
}

async function loadUserProfileData(userId) {
  try {
    userFollowers = await followApi.getFollowers(userId);
    userFollowing = await followApi.getFollowing(userId);
    const allPosts = await postsApi.getAll();
    targetUserPosts = allPosts.filter(p => p.authorId === userId);
  } catch (error) {
    console.error('Error loading user data:', error);
  }
}

function renderUserProfileUI() {
  const user = currentTargetUser;
  if (!user) return;

  const app = document.getElementById('app');
  app.innerHTML = createNavbar() + `
    <div class="profile-container">
      ${createTargetUserPage()}
    </div>
  ` + createFAB();
  attachTargetUserProfileEvents();
  attachScrollListener();
}

function createTargetUserPage() {
  const user = currentTargetUser;
  const isMe = window.currentUser && window.currentUser.id === user.id;
  const isDeletedUser = user.username && user.username.startsWith('[deleted]');

  return `
    <div class="profile-page">
      <div class="profile-header">
        <div class="profile-avatar-large">${getInitials(user.displayName || user.username)}</div>
        <div class="profile-info">
          <h1 class="profile-display-name">${user.displayName || user.username}</h1>
          <p class="profile-username">@${user.username}</p>
          ${user.bio ? `<p class="profile-bio">${user.bio}</p>` : ''}
        </div>
        ${!isMe && !isDeletedUser ? `
          <button class="btn-void follow-btn" id="followBtn" onclick="window.handleFollowToggle()">
            ${user.isFollowing ? 'Dejar de seguir' : 'Seguir'}
          </button>
        ` : ''}
      </div>
      <div class="profile-stats-row">
        <div class="stat-item" onclick="window.showUserFollowers()">
          <span class="stat-value">${user.followerCount || 0}</span>
          <span class="stat-label">Followers</span>
        </div>
        <div class="stat-item" onclick="window.showUserFollowing()">
          <span class="stat-value">${user.followingCount || 0}</span>
          <span class="stat-label">Following</span>
        </div>
      </div>
      <nav class="profile-tabs">
        <button class="profile-tab ${currentTargetUserTab === 'posts' ? 'active' : ''}" data-tab="posts" onclick="window.setTargetUserTab('posts')">
          ${icons.file}
          <span>Posts</span>
        </button>
      </nav>
      <div class="profile-content">
        ${renderTargetUserTabContent()}
      </div>
    </div>
  `;
}

function renderTargetUserTabContent() {
  if (currentTargetUserTab === 'posts') {
    if (targetUserPosts.length === 0) {
      return '<p class="empty-tab-message">No tiene posts todavía.</p>';
    }
    return targetUserPosts.map(post => createPostCard(post)).join('');
  }
  return '';
}

window.setTargetUserTab = (tab) => {
  currentTargetUserTab = tab;
  document.querySelectorAll('.profile-tab').forEach(t => {
    t.classList.toggle('active', t.dataset.tab === tab);
  });
  document.querySelector('.profile-content').innerHTML = renderTargetUserTabContent();
};

function attachTargetUserProfileEvents() {
  attachCommonEvents();
}

window.handleFollowToggle = async () => {
  if (!window.isLoggedIn) {
    showRequireAuthCard('seguir a este usuario');
    return;
  }

  const user = currentTargetUser;
  if (!user || user.id === window.currentUser.id) return;

  try {
    if (user.isFollowing) {
      await followApi.unfollow(user.id);
      user.isFollowing = false;
      user.followerCount = Math.max(0, (user.followerCount || 1) - 1);
    } else {
      await followApi.follow(user.id);
      user.isFollowing = true;
      user.followerCount = (user.followerCount || 0) + 1;
    }
    renderUserProfileUI();
  } catch (error) {
    console.error('Error toggling follow:', error);
  }
};

window.showUserFollowers = () => {
  userFollowersModal(userFollowers);
};

window.showUserFollowing = () => {
  userFollowersModal(userFollowing);
};

window.showMyFollowers = () => {
  userFollowersModal(myFollowers, 'Seguidores');
};

window.showMyFollowing = () => {
  userFollowersModal(myFollowing, 'Siguiendo');
};

function userFollowersModal(users, title = 'Usuarios') {
  const usersHtml = users && users.length > 0 
    ? users.map(u => `
        <div class="user-list-item" onclick="closeUserListModal(); window.navigateToUser('${u.id}')">
          <div class="user-list-avatar">${getInitials(u.displayName || u.username)}</div>
          <div class="user-list-info">
            <div class="user-list-name">${u.displayName || u.username}</div>
            <div class="user-list-username">@${u.username}</div>
          </div>
        </div>
      `).join('')
    : '<p class="empty-list-message">No hay usuarios para mostrar.</p>';

  const modal = document.createElement('div');
  modal.className = 'modal-overlay';
  modal.id = 'userListModal';
  modal.innerHTML = `
    <div class="modal-content">
      <div class="modal-header">
        <h3>${title}</h3>
        <button class="modal-close" onclick="closeUserListModal()">×</button>
      </div>
      <div class="modal-body">
        ${usersHtml}
      </div>
    </div>
  `;
  document.body.appendChild(modal);
}

window.closeUserListModal = function() {
  const modal = document.getElementById('userListModal');
  if (modal) {
    modal.remove();
  }
};

window.quickFollow = async (userId, username) => {
  if (!window.isLoggedIn) {
    showRequireAuthCard('seguir a este usuario');
    return;
  }

  try {
    await followApi.follow(userId);
    userFollowingIds.push(userId);
    const btn = document.querySelector(`.follow-action-btn[data-author-id="${userId}"]`);
    if (btn) {
      btn.innerHTML = icons.userCheck + '<span>Siguiendo</span>';
      btn.classList.add('following');
      btn.setAttribute('onclick', `event.stopPropagation(); window.quickUnfollow('${userId}', '${username}')`);
    }
    await refreshPosts();
  } catch (error) {
    console.error('Error following:', error);
  }
};

window.quickUnfollow = async (userId, username) => {
  if (!window.isLoggedIn) {
    showRequireAuthCard('dejar de seguir a este usuario');
    return;
  }

  try {
    await followApi.unfollow(userId);
    userFollowingIds = userFollowingIds.filter(id => id !== userId);
    const btn = document.querySelector(`.follow-action-btn[data-author-id="${userId}"]`);
    if (btn) {
      btn.innerHTML = icons.userPlus + '<span>Seguir</span>';
      btn.classList.remove('following');
      btn.setAttribute('onclick', `event.stopPropagation(); window.quickFollow('${userId}', '${username}')`);
    }
    await refreshPosts();
  } catch (error) {
    console.error('Error unfollowing:', error);
  }
};

async function loadUserFollowingIds() {
  if (!window.isLoggedIn) {
    userFollowingIds = [];
    return;
  }
  try {
    const ids = await followApi.getMyFollowingIds();
    userFollowingIds = Array.isArray(ids) ? ids : [];
    console.log('Loaded following IDs:', userFollowingIds);
  } catch (error) {
    console.error('Error loading following ids:', error);
    userFollowingIds = [];
  }
}

window.handleSave = async (postId) => {
  if (!isAuthenticated()) {
    showRequireAuthCard('guardar un post');
    return;
  }

  try {
    const isCurrentlySaved = userSavedPosts[postId] || false;
    const method = isCurrentlySaved ? 'DELETE' : 'POST';
    const response = await fetch(`${API_BASE_URL}/users/saved/${postId}`, {
      method: method,
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('token')}`
      }
    });

    if (response.ok) {
      const data = await response.json();
      userSavedPosts[postId] = data.saved;
      
      const post = posts.find(p => p.id === postId);
      if (post) {
        if (data.saved) {
          const exists = savedPosts.find(p => p.id === postId);
          if (!exists) {
            savedPosts.push({...post});
          }
        } else {
          const idx = savedPosts.findIndex(p => p.id === postId);
          if (idx !== -1) {
            savedPosts.splice(idx, 1);
          }
        }
      }
      
      const saveBtn = document.querySelector(`.save-btn[data-post-id="${postId}"]`);
      if (saveBtn) {
        const saveIcon = saveBtn.querySelector('svg');
        if (saveIcon) {
          saveIcon.outerHTML = (data.saved ? icons.bookmarkFilled : icons.bookmark);
        }
        const countSpan = saveBtn.querySelector('span');
        if (countSpan) {
          countSpan.textContent = data.savedCount || 0;
        }
        saveBtn.classList.toggle('active', data.saved);
        saveBtn.setAttribute('aria-pressed', String(Boolean(data.saved)));
      }

      if (currentView === 'profile' && currentProfileTab === 'saved') {
        updateProfileContent();
      } else if (currentView === 'saved') {
        updateSavedContent();
      }
    }
  } catch (error) {
    console.error('Error saving post:', error);
  }
};

window.searchByTag = (tagName) => {
  const searchInput = document.getElementById('searchInput');
  if (searchInput) {
    searchInput.value = `#${tagName}`;
    searchInput.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
  }
};

window.openSettingsModal = openSettingsModal;
