// ts/main.ts
var USERS_KEY = "geneablog_users";
var CURRENT_USER_KEY = "geneablog_current_user";
var USER_ARTICLES_KEY = "geneablog_user_articles";
var MOCK_DB_SEEDED_KEY = "geneablog_mock_db_seeded";
var MOCK_DB_PATH = "/data/mock-db.json";
var ADMIN_EMAIL = "admin@geneablog.ru";
function setJsonIfMissing(key, value) {
  if (localStorage.getItem(key) === null) {
    localStorage.setItem(key, JSON.stringify(value));
  }
}
function setStringIfMissing(key, value) {
  if (localStorage.getItem(key) === null) {
    localStorage.setItem(key, value);
  }
}
function mergeUsersWithSeed(seedUsers) {
  const existingUsers = getUsers();
  const mergedUsers = [...existingUsers];
  seedUsers.forEach((seedUser) => {
    if (!mergedUsers.some((user) => user.email === seedUser.email)) {
      mergedUsers.push(seedUser);
    }
  });
  saveUsers(mergedUsers);
}
function mergeUserArticlesWithSeed(seedArticles) {
  const existingArticles = getUserArticlesFromStorage();
  const mergedArticles = [...existingArticles];
  seedArticles.forEach((seedArticle) => {
    if (!mergedArticles.some((article) => article.id === seedArticle.id)) {
      mergedArticles.push(seedArticle);
    }
  });
  saveUserArticlesToStorage(mergedArticles);
}
async function initializeMockDatabase() {
  const alreadySeeded = localStorage.getItem(MOCK_DB_SEEDED_KEY) === "true";
  if (alreadySeeded && getUsers().some((user) => isAdmin(user))) {
    return;
  }
  try {
    const response = await fetch(MOCK_DB_PATH);
    if (!response.ok) {
      throw new Error(`Mock database request failed: ${response.status}`);
    }
    const data = await response.json();
    if (Array.isArray(data.users)) {
      mergeUsersWithSeed(data.users);
    }
    if (Array.isArray(data.userArticles)) {
      mergeUserArticlesWithSeed(data.userArticles);
    }
    if (data.likes) {
      Object.entries(data.likes).forEach(([articleId, likes]) => {
        setStringIfMissing(`likes_${articleId}`, String(likes));
      });
    }
    if (data.comments) {
      Object.entries(data.comments).forEach(([articleId, comments]) => {
        setJsonIfMissing(`comments_${articleId}`, comments);
      });
    }
    if (data.savedArticlesByUser) {
      Object.entries(data.savedArticlesByUser).forEach(([email, articleIds]) => {
        setJsonIfMissing(`saved_${email}`, articleIds);
      });
    }
    if (data.likedArticlesByUser) {
      Object.entries(data.likedArticlesByUser).forEach(([email, articleIds]) => {
        articleIds.forEach((articleId) => {
          setStringIfMissing(`liked_by_${email}_${articleId}`, "true");
        });
      });
    }
    if (data.viewedArticlesByUser) {
      Object.entries(data.viewedArticlesByUser).forEach(([email, articleIds]) => {
        setJsonIfMissing(`viewed_by_${email}`, articleIds);
      });
    }
    if (data.profilePhotos) {
      Object.entries(data.profilePhotos).forEach(([email, photoData]) => {
        setStringIfMissing(`profile_photo_${email}`, photoData);
      });
    }
    localStorage.setItem(MOCK_DB_SEEDED_KEY, "true");
    console.log("Mock database initialized from JSON.");
  } catch (error) {
    console.warn("Mock database initialization skipped:", error);
  }
}
async function loadBaseArticles() {
  try {
    const response = await fetch("/data/articles.json");
    if (!response.ok)
      throw new Error("Ошибка загрузки");
    const data = await response.json();
    console.log("Загружено базовых статей:", data.articles.length);
    return data.articles;
  } catch (error) {
    console.error("Ошибка загрузки JSON:", error);
    return [];
  }
}
function getUserArticlesFromStorage() {
  const data = localStorage.getItem(USER_ARTICLES_KEY);
  return data ? JSON.parse(data) : [];
}
function saveUserArticlesToStorage(articles) {
  localStorage.setItem(USER_ARTICLES_KEY, JSON.stringify(articles));
}
function addUserArticle(article) {
  const articles = getUserArticlesFromStorage();
  articles.push(article);
  saveUserArticlesToStorage(articles);
}
function getCurrentUserArticles() {
  const user = getCurrentUser();
  if (!user)
    return [];
  const allUserArticles = getUserArticlesFromStorage();
  return allUserArticles.filter((a) => a.authorEmail === user.email);
}
function deleteUserArticle(articleId) {
  let articles = getUserArticlesFromStorage();
  articles = articles.filter((a) => a.id !== articleId);
  saveUserArticlesToStorage(articles);
}
async function getAllArticles() {
  const baseArticles = await loadBaseArticles();
  const userArticles = getUserArticlesFromStorage();
  return [...baseArticles, ...userArticles];
}
function getImageForArticle(title) {
  const t = title.toLowerCase();
  if (t.includes("с чего начать") || t.includes("поиск"))
    return "images/poisk.jpg";
  if (t.includes("тупик"))
    return "images/tupik.jpg";
  if (t.includes("крестьян"))
    return "images/krest.jpg";
  if (t.includes("дворян"))
    return "images/dvor.jpg";
  if (t.includes("архив"))
    return "images/archive.jpg";
  if (t.includes("метрическ"))
    return "images/metr.jpg";
  if (t.includes("днк"))
    return "images/dnk.jpg";
  if (t.includes("фамил"))
    return "images/familii.jpg";
  if (t.includes("сервис") || t.includes("онлайн"))
    return "images/servis.jpg";
  if (t.includes("систематизац"))
    return "images/sistem.jpg";
  if (t.includes("экспедиц"))
    return "images/exped.jpg";
  if (t.includes("соцсет"))
    return "images/social.jpg";
  if (t.includes("хранен"))
    return "images/storage.jpg";
  if (t.includes("древо"))
    return "images/drevo.jpg";
  if (t.includes("интервью") || t.includes("ошибк"))
    return "images/inter.jpg";
  return "images/mainn.jpg";
}
function escapeHtml(str) {
  return str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}
function getUsers() {
  const data = localStorage.getItem(USERS_KEY);
  return data ? JSON.parse(data) : [];
}
function saveUsers(users) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}
function getCurrentUser() {
  const data = localStorage.getItem(CURRENT_USER_KEY);
  return data ? JSON.parse(data) : null;
}
function setCurrentUser(user) {
  localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
}
function isAdmin(user) {
  return !!user && (user.role === "admin" || user.email === ADMIN_EMAIL);
}
function logout() {
  localStorage.removeItem(CURRENT_USER_KEY);
  window.location.href = "index.html";
}
function setupRegistration() {
  const form = document.getElementById("registerForm");
  if (!form)
    return;
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = document.getElementById("name").value;
    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;
    if (!name || !email || !password) {
      const msg2 = document.getElementById("message");
      if (msg2)
        msg2.innerHTML = '<div class="alert alert-danger">Заполните все поля</div>';
      return;
    }
    const users = getUsers();
    if (users.find((u) => u.email === email)) {
      const msg2 = document.getElementById("message");
      if (msg2)
        msg2.innerHTML = '<div class="alert alert-danger">Пользователь с таким email уже существует</div>';
      return;
    }
    const newUser = {
      name,
      email,
      password,
      registeredAt: new Date().toLocaleDateString("ru-RU"),
      role: "user"
    };
    users.push(newUser);
    saveUsers(users);
    setCurrentUser(newUser);
    const msg = document.getElementById("message");
    if (msg)
      msg.innerHTML = '<div class="alert alert-success">Регистрация успешна! <a href="profile.html">Перейти в профиль</a></div>';
    form.reset();
    setTimeout(() => {
      window.location.href = "profile.html";
    }, 1500);
  });
}
function setupLogin() {
  const form = document.getElementById("loginForm");
  if (!form)
    return;
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;
    if (!email || !password) {
      const msg2 = document.getElementById("message");
      if (msg2)
        msg2.innerHTML = '<div class="alert alert-danger">Заполните все поля</div>';
      return;
    }
    const users = getUsers();
    const user = users.find((u) => u.email === email && u.password === password);
    const msg = document.getElementById("message");
    if (msg) {
      if (user) {
        setCurrentUser(user);
        msg.innerHTML = '<div class="alert alert-success">Вход выполнен! <a href="profile.html">Перейти в профиль</a></div>';
        form.reset();
        setTimeout(() => {
          window.location.href = "profile.html";
        }, 1500);
      } else {
        msg.innerHTML = '<div class="alert alert-danger">Неверный email или пароль</div>';
      }
    }
  });
}
function getSavedArticles() {
  const user = getCurrentUser();
  if (!user)
    return [];
  const saved = localStorage.getItem(`saved_${user.email}`);
  return saved ? JSON.parse(saved) : [];
}
function saveArticle(articleId) {
  const user = getCurrentUser();
  if (!user) {
    alert("Войдите в аккаунт, чтобы сохранять статьи");
    window.location.href = "login.html";
    return;
  }
  const saved = getSavedArticles();
  if (!saved.includes(articleId)) {
    saved.push(articleId);
    localStorage.setItem(`saved_${user.email}`, JSON.stringify(saved));
    alert("Статья сохранена!");
  }
}
function removeSavedArticle(articleId) {
  const user = getCurrentUser();
  if (!user)
    return;
  let saved = getSavedArticles();
  saved = saved.filter((id) => id !== articleId);
  localStorage.setItem(`saved_${user.email}`, JSON.stringify(saved));
  displaySavedArticles();
}
function hasUserSaved(articleId) {
  const user = getCurrentUser();
  if (!user)
    return false;
  const saved = getSavedArticles();
  return saved.includes(articleId);
}
function getLikes(articleId) {
  const likes = localStorage.getItem(`likes_${articleId}`);
  return likes ? parseInt(likes) : 0;
}
function saveLikes(articleId, count) {
  localStorage.setItem(`likes_${articleId}`, count.toString());
}
function hasUserLiked(articleId) {
  const user = getCurrentUser();
  if (!user)
    return false;
  const likedKey = `liked_by_${user.email}_${articleId}`;
  return localStorage.getItem(likedKey) === "true";
}
function getLikedArticlesCount() {
  const user = getCurrentUser();
  if (!user)
    return 0;
  let count = 0;
  for (let i = 0;i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key && key.startsWith(`liked_by_${user.email}_`)) {
      count++;
    }
  }
  return count;
}
function getComments(articleId) {
  const comments = localStorage.getItem(`comments_${articleId}`);
  return comments ? JSON.parse(comments) : [];
}
function saveComments(articleId, comments) {
  localStorage.setItem(`comments_${articleId}`, JSON.stringify(comments));
}
function addComment(articleId, text) {
  const user = getCurrentUser();
  if (!user) {
    alert("Войдите в аккаунт, чтобы оставлять комментарии");
    return false;
  }
  if (!text.trim()) {
    alert("Введите текст комментария");
    return false;
  }
  const comments = getComments(articleId);
  const newComment = {
    id: Date.now(),
    articleId,
    userName: user.name,
    userEmail: user.email,
    text: text.trim(),
    date: new Date().toLocaleString("ru-RU")
  };
  comments.push(newComment);
  saveComments(articleId, comments);
  return true;
}
function renderComments(articleId) {
  const comments = getComments(articleId);
  if (comments.length === 0) {
    return '<p class="text-muted">Пока нет комментариев. Будьте первым!</p>';
  }
  return comments.map((comment) => `
        <div class="comment-item">
            <div style="display: flex; justify-content: space-between; align-items: center;">
                <strong class="comment-author">${escapeHtml(comment.userName)}</strong>
                <span class="comment-date">${comment.date}</span>
            </div>
            <p class="comment-text">${escapeHtml(comment.text)}</p>
        </div>
    `).join("");
}
function incrementArticleView(articleId) {
  const user = getCurrentUser();
  if (!user)
    return;
  const viewedKey = `viewed_by_${user.email}`;
  let viewed = localStorage.getItem(viewedKey);
  let viewedArray = viewed ? JSON.parse(viewed) : [];
  if (!viewedArray.includes(articleId)) {
    viewedArray.push(articleId);
    localStorage.setItem(viewedKey, JSON.stringify(viewedArray));
  }
}
function getReadArticlesCount() {
  const user = getCurrentUser();
  if (!user)
    return 0;
  const viewedKey = `viewed_by_${user.email}`;
  const viewed = localStorage.getItem(viewedKey);
  return viewed ? JSON.parse(viewed).length : 0;
}
function getSavedArticlesCount() {
  return getSavedArticles().length;
}
function getCreatedArticlesCount() {
  return getCurrentUserArticles().length;
}
function saveProfilePhoto(userEmail, photoData) {
  localStorage.setItem(`profile_photo_${userEmail}`, photoData);
}
function loadProfilePhoto(userEmail) {
  return localStorage.getItem(`profile_photo_${userEmail}`);
}
function deleteProfilePhoto(userEmail) {
  localStorage.removeItem(`profile_photo_${userEmail}`);
}
function displayProfilePhoto() {
  const user = getCurrentUser();
  if (!user)
    return;
  const photoImg = document.getElementById("profilePhoto");
  const removeBtn = document.getElementById("removePhotoBtn");
  if (photoImg) {
    const savedPhoto = loadProfilePhoto(user.email);
    if (savedPhoto) {
      photoImg.src = savedPhoto;
      if (removeBtn)
        removeBtn.style.display = "inline-block";
    } else {
      photoImg.src = "";
      photoImg.style.background = "linear-gradient(135deg, #2c5f2d, #6b8c42)";
      if (removeBtn)
        removeBtn.style.display = "none";
    }
  }
}
function setupPhotoUpload() {
  const user = getCurrentUser();
  if (!user)
    return;
  const fileInput = document.getElementById("photoUpload");
  const removeBtn = document.getElementById("removePhotoBtn");
  if (fileInput) {
    fileInput.addEventListener("change", (e) => {
      const target = e.target;
      const file = target.files?.[0];
      if (file) {
        const reader = new FileReader;
        reader.onload = (event) => {
          const photoData = event.target?.result;
          saveProfilePhoto(user.email, photoData);
          displayProfilePhoto();
        };
        reader.readAsDataURL(file);
      }
    });
  }
  if (removeBtn) {
    removeBtn.addEventListener("click", () => {
      deleteProfilePhoto(user.email);
      displayProfilePhoto();
    });
  }
}
async function displayArticles() {
  const container = document.getElementById("articlesContainer");
  if (!container)
    return;
  container.innerHTML = '<p class="text-center">Загрузка статей...</p>';
  const articles = await getAllArticles();
  if (articles.length === 0) {
    container.innerHTML = '<p class="text-center text-danger">Статьи не загружены</p>';
    return;
  }
  container.innerHTML = articles.map((article) => {
    const isUserArticle = article.isUserCreated;
    const authorName = article.authorName || article.author || "GeneaBlog";
    const isLiked = hasUserLiked(article.id);
    const isSaved = hasUserSaved(article.id);
    return `
            <div class="article-card-horizontal">
                <div class="article-card-image">
                    <img src="${getImageForArticle(article.title)}" alt="${escapeHtml(article.title)}" onerror="this.src='https://placehold.co/400x300?text=Genealogy'">
                </div>
                <div class="article-card-content">
                    <h3>${escapeHtml(article.title)}</h3>
                    <p class="card-meta">
                        \uD83D\uDCC5 ${article.date} | \uD83D\uDCD6 ${article.readTime} мин чтения | \uD83C\uDFF7️ ${escapeHtml(article.category)}
                        ${isUserArticle ? `<span class="badge bg-info ms-2">✍️ ${escapeHtml(authorName)}</span>` : ""}
                    </p>
                    <p>${escapeHtml(article.shortDesc)}</p>
                    <div class="article-card-footer">
                        <a href="#" class="read-more read-btn" data-id="${article.id}">Читать статью →</a>
                        <div class="action-buttons">
                            <button type="button" class="save-btn ${isSaved ? "saved-active" : ""}" data-id="${article.id}">${isSaved ? "⭐ Сохранено" : "☆ Сохранить"}</button>
                            <button type="button" class="like-btn ${isLiked ? "liked-active" : ""}" data-id="${article.id}">\uD83D\uDC4D ${getLikes(article.id)}</button>
                        </div>
                    </div>
                </div>
            </div>
        `;
  }).join("");
  document.querySelectorAll(".read-btn").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      const id = e.currentTarget.getAttribute("data-id");
      if (id)
        showArticle(Number(id));
    });
  });
  document.querySelectorAll(".like-btn").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      const btnEl = e.currentTarget;
      const id = btnEl.getAttribute("data-id");
      if (id) {
        const articleId = Number(id);
        const user = getCurrentUser();
        if (!user) {
          alert("Войдите в аккаунт, чтобы ставить лайки");
          window.location.href = "login.html";
          return;
        }
        const likedKey = `liked_by_${user.email}_${articleId}`;
        if (localStorage.getItem(likedKey) === "true") {
          alert("Вы уже лайкнули эту статью");
          return;
        }
        const currentLikes = getLikes(articleId);
        saveLikes(articleId, currentLikes + 1);
        localStorage.setItem(likedKey, "true");
        btnEl.classList.add("liked-active");
        btnEl.textContent = `\uD83D\uDC4D ${currentLikes + 1}`;
      }
    });
  });
  document.querySelectorAll(".save-btn").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      const btnEl = e.currentTarget;
      const id = btnEl.getAttribute("data-id");
      if (id) {
        const articleId = Number(id);
        const user = getCurrentUser();
        if (!user) {
          alert("Войдите в аккаунт, чтобы сохранять статьи");
          window.location.href = "login.html";
          return;
        }
        const saved = getSavedArticles();
        if (saved.includes(articleId)) {
          const newSaved = saved.filter((sid) => sid !== articleId);
          localStorage.setItem(`saved_${user.email}`, JSON.stringify(newSaved));
          btnEl.classList.remove("saved-active");
          btnEl.textContent = "☆ Сохранить";
          alert("Статья удалена из сохранённых");
        } else {
          saved.push(articleId);
          localStorage.setItem(`saved_${user.email}`, JSON.stringify(saved));
          btnEl.classList.add("saved-active");
          btnEl.textContent = "⭐ Сохранено";
          alert("Статья сохранена!");
        }
      }
    });
  });
}
async function searchArticles() {
  const searchInput = document.getElementById("searchInput");
  if (!searchInput)
    return;
  const query = searchInput.value.toLowerCase();
  const articles = await getAllArticles();
  const filtered = articles.filter((a) => a.title.toLowerCase().includes(query) || a.shortDesc.toLowerCase().includes(query));
  const container = document.getElementById("articlesContainer");
  if (container) {
    if (filtered.length === 0) {
      container.innerHTML = '<p class="text-center">Ничего не найдено</p>';
      return;
    }
    container.innerHTML = filtered.map((article) => {
      const isUserArticle = article.isUserCreated;
      const authorName = article.authorName || article.author || "GeneaBlog";
      const isLiked = hasUserLiked(article.id);
      const isSaved = hasUserSaved(article.id);
      return `
                <div class="article-card-horizontal">
                    <div class="article-card-image">
                        <img src="${getImageForArticle(article.title)}" alt="${escapeHtml(article.title)}" onerror="this.src='https://placehold.co/400x300?text=Genealogy'">
                    </div>
                    <div class="article-card-content">
                        <h3>${escapeHtml(article.title)}</h3>
                        <p class="card-meta">
                            \uD83D\uDCC5 ${article.date} | \uD83D\uDCD6 ${article.readTime} мин чтения | \uD83C\uDFF7️ ${escapeHtml(article.category)}
                            ${isUserArticle ? `<span class="badge bg-info ms-2">✍️ ${escapeHtml(authorName)}</span>` : ""}
                        </p>
                        <p>${escapeHtml(article.shortDesc)}</p>
                        <div class="article-card-footer">
                            <a href="#" class="read-more read-btn" data-id="${article.id}">Читать статью →</a>
                            <div class="action-buttons">
                                <button type="button" class="save-btn ${isSaved ? "saved-active" : ""}" data-id="${article.id}">${isSaved ? "⭐ Сохранено" : "☆ Сохранить"}</button>
                                <button type="button" class="like-btn ${isLiked ? "liked-active" : ""}" data-id="${article.id}">\uD83D\uDC4D ${getLikes(article.id)}</button>
                            </div>
                        </div>
                    </div>
                </div>
            `;
    }).join("");
    document.querySelectorAll(".read-btn").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.preventDefault();
        const id = e.currentTarget.getAttribute("data-id");
        if (id)
          showArticle(Number(id));
      });
    });
    document.querySelectorAll(".like-btn").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        const btnEl = e.currentTarget;
        const id = btnEl.getAttribute("data-id");
        if (id) {
          const articleId = Number(id);
          const user = getCurrentUser();
          if (!user) {
            alert("Войдите в аккаунт, чтобы ставить лайки");
            window.location.href = "login.html";
            return;
          }
          const likedKey = `liked_by_${user.email}_${articleId}`;
          if (localStorage.getItem(likedKey) === "true") {
            alert("Вы уже лайкнули эту статью");
            return;
          }
          const currentLikes = getLikes(articleId);
          saveLikes(articleId, currentLikes + 1);
          localStorage.setItem(likedKey, "true");
          btnEl.classList.add("liked-active");
          btnEl.textContent = `\uD83D\uDC4D ${currentLikes + 1}`;
        }
      });
    });
    document.querySelectorAll(".save-btn").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        const btnEl = e.currentTarget;
        const id = btnEl.getAttribute("data-id");
        if (id) {
          const articleId = Number(id);
          const user = getCurrentUser();
          if (!user) {
            alert("Войдите в аккаунт, чтобы сохранять статьи");
            window.location.href = "login.html";
            return;
          }
          const saved = getSavedArticles();
          if (saved.includes(articleId)) {
            const newSaved = saved.filter((sid) => sid !== articleId);
            localStorage.setItem(`saved_${user.email}`, JSON.stringify(newSaved));
            btnEl.classList.remove("saved-active");
            btnEl.textContent = "☆ Сохранить";
            alert("Статья удалена из сохранённых");
          } else {
            saved.push(articleId);
            localStorage.setItem(`saved_${user.email}`, JSON.stringify(saved));
            btnEl.classList.add("saved-active");
            btnEl.textContent = "⭐ Сохранено";
            alert("Статья сохранена!");
          }
        }
      });
    });
  }
}
async function showArticle(id) {
  const articles = await getAllArticles();
  const article = articles.find((a) => a.id === id);
  if (!article)
    return;
  incrementArticleView(id);
  const modalTitle = document.getElementById("modalTitle");
  const modalBody = document.getElementById("modalBody");
  if (!modalTitle || !modalBody)
    return;
  modalTitle.textContent = article.title;
  const isUserArticle = article.isUserCreated;
  const authorName = article.authorName || article.author || "GeneaBlog";
  const imageUrl = article.imageUrl || getImageForArticle(article.title);
  const formattedContent = escapeHtml(article.content).split(`
`).filter((p) => p.trim()).map((para) => `<p>${para}</p>`).join("");
  modalBody.innerHTML = `
        <div class="article-full">
            <div class="article-image">
                <img src="${imageUrl}" alt="${escapeHtml(article.title)}" onerror="this.src='https://placehold.co/600x400?text=Genealogy'">
            </div>
            <div class="article-content">
                <div class="article-meta">
                    \uD83D\uDCC5 ${article.date} | \uD83D\uDC64 ${escapeHtml(authorName)} | \uD83D\uDCD6 ${article.readTime} мин чтения | \uD83C\uDFF7️ ${escapeHtml(article.category)}
                    ${isUserArticle ? '<span class="badge bg-info ms-2">Пользовательская статья</span>' : ""}
                </div>
                <div class="article-text">
                    ${formattedContent}
                </div>
            </div>
            
            <div class="comments-section">
                <h5>\uD83D\uDCAC Комментарии (${getComments(article.id).length})</h5>
                <div class="comments-list" id="commentsList">
                    ${renderComments(article.id)}
                </div>
                <div class="comment-input-area">
                    <textarea id="commentText" class="form-control" rows="2" placeholder="Написать комментарий..."></textarea>
                    <button id="submitCommentBtn" class="btn btn-success">Отправить</button>
                </div>
            </div>
        </div>
    `;
  const modalElement = document.getElementById("articleModal");
  if (modalElement) {
    const modal = new window.bootstrap.Modal(modalElement);
    modal.show();
    const saveBtn = document.getElementById("saveArticleModalBtn");
    if (saveBtn) {
      const newSaveBtn = saveBtn.cloneNode(true);
      saveBtn.parentNode?.replaceChild(newSaveBtn, saveBtn);
      const newBtnElement = newSaveBtn;
      const isSaved = hasUserSaved(article.id);
      newBtnElement.textContent = isSaved ? "⭐ Сохранено" : "☆ Сохранить";
      if (isSaved) {
        newBtnElement.classList.add("saved-active");
      } else {
        newBtnElement.classList.remove("saved-active");
      }
      newBtnElement.addEventListener("click", () => {
        if (hasUserSaved(article.id)) {
          removeSavedArticle(article.id);
          newBtnElement.textContent = "☆ Сохранить";
          newBtnElement.classList.remove("saved-active");
          alert("Статья удалена из сохранённых");
        } else {
          saveArticle(article.id);
          newBtnElement.textContent = "⭐ Сохранено";
          newBtnElement.classList.add("saved-active");
        }
      });
    }
    setTimeout(() => {
      const submitBtn = document.getElementById("submitCommentBtn");
      if (submitBtn) {
        const newSubmitBtn = submitBtn.cloneNode(true);
        submitBtn.parentNode?.replaceChild(newSubmitBtn, submitBtn);
        newSubmitBtn.addEventListener("click", () => {
          const commentText = document.getElementById("commentText");
          if (commentText && addComment(article.id, commentText.value)) {
            commentText.value = "";
            const commentsList = document.getElementById("commentsList");
            if (commentsList) {
              commentsList.innerHTML = renderComments(article.id);
              const commentsCount = document.querySelector(".comments-section h5");
              if (commentsCount) {
                commentsCount.textContent = `\uD83D\uDCAC Комментарии (${getComments(article.id).length})`;
              }
            }
          }
        });
      }
    }, 100);
  }
}
function displayUserProfile() {
  const user = getCurrentUser();
  if (!user)
    return;
  const nameSpan = document.getElementById("userName");
  const emailSpan = document.getElementById("userEmail");
  const sinceSpan = document.getElementById("userSince");
  const editName = document.getElementById("editName");
  const editEmail = document.getElementById("editEmail");
  const readCount = document.getElementById("readCount");
  const savedCount = document.getElementById("savedCount");
  const createdCount = document.getElementById("createdCount");
  const likedCount = document.getElementById("likedCount");
  if (nameSpan)
    nameSpan.textContent = user.name;
  if (emailSpan)
    emailSpan.textContent = user.email;
  if (sinceSpan)
    sinceSpan.textContent = `Зарегистрирован: ${user.registeredAt || "недавно"}`;
  if (editName)
    editName.value = user.name;
  if (editEmail)
    editEmail.value = user.email;
  if (readCount)
    readCount.textContent = getReadArticlesCount().toString();
  if (savedCount)
    savedCount.textContent = getSavedArticlesCount().toString();
  if (createdCount)
    createdCount.textContent = getCreatedArticlesCount().toString();
  if (likedCount)
    likedCount.textContent = getLikedArticlesCount().toString();
}
function setupProfileForm() {
  const form = document.getElementById("profileForm");
  if (!form)
    return;
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const user = getCurrentUser();
    if (!user)
      return;
    const newName = document.getElementById("editName").value;
    const newEmail = document.getElementById("editEmail").value;
    const newPassword = document.getElementById("editPassword").value;
    const users = getUsers();
    const userIndex = users.findIndex((u) => u.email === user.email);
    if (userIndex !== -1) {
      users[userIndex].name = newName;
      users[userIndex].email = newEmail;
      if (newPassword)
        users[userIndex].password = newPassword;
      saveUsers(users);
      const updatedUser = { ...users[userIndex] };
      setCurrentUser(updatedUser);
      alert("Профиль обновлён!");
      displayUserProfile();
      form.reset();
    }
  });
}
async function displaySavedArticles() {
  const container = document.getElementById("savedArticlesContainer");
  if (!container)
    return;
  const savedIds = getSavedArticles();
  if (savedIds.length === 0) {
    container.innerHTML = '<p class="text-center text-muted">У вас пока нет сохранённых статей</p>';
    return;
  }
  const articles = await getAllArticles();
  const savedArticles = articles.filter((a) => savedIds.includes(a.id));
  container.innerHTML = savedArticles.map((article) => `
        <div class="saved-article-card">
            <div class="saved-article-image">
                <img src="${getImageForArticle(article.title)}" alt="${escapeHtml(article.title)}">
            </div>
            <div class="saved-article-content">
                <h5>${escapeHtml(article.title)}</h5>
                <p>${escapeHtml(article.category)} | ${article.date}</p>
            </div>
            <button class="remove-saved" data-id="${article.id}">\uD83D\uDDD1️</button>
        </div>
    `).join("");
  document.querySelectorAll(".remove-saved").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      const id = Number(e.currentTarget.getAttribute("data-id"));
      removeSavedArticle(id);
      displaySavedArticles();
    });
  });
}
async function displayUserArticles() {
  const container = document.getElementById("userArticlesContainer");
  if (!container)
    return;
  const userArticles = getCurrentUserArticles();
  if (userArticles.length === 0) {
    container.innerHTML = '<p class="text-muted">У вас пока нет созданных статей. <a href="create-article.html">Создать первую статью</a></p>';
    return;
  }
  container.innerHTML = userArticles.map((article) => `
        <div class="user-article-card">
            <div class="user-article-info">
                <h5>${escapeHtml(article.title)}</h5>
                <p class="text-muted small">\uD83D\uDCC5 ${article.date} | \uD83C\uDFF7️ ${escapeHtml(article.category)}</p>
                <p class="small">${escapeHtml(article.shortDesc.substring(0, 100))}...</p>
            </div>
            <div class="user-article-actions">
                <button class="btn btn-sm btn-outline-danger delete-article" data-id="${article.id}">\uD83D\uDDD1️ Удалить</button>
            </div>
        </div>
    `).join("");
  document.querySelectorAll(".delete-article").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      const id = Number(e.currentTarget.getAttribute("data-id"));
      if (confirm("Удалить статью?")) {
        deleteUserArticle(id);
        displayUserArticles();
      }
    });
  });
}
function setupProfileTabs() {
  const tabs = document.querySelectorAll("[data-tab]");
  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const tabName = tab.getAttribute("data-tab");
      tabs.forEach((t) => t.classList.remove("active"));
      tab.classList.add("active");
      const savedTab = document.getElementById("savedTab");
      const myTab = document.getElementById("myTab");
      const settingsTab = document.getElementById("settingsTab");
      if (savedTab)
        savedTab.style.display = "none";
      if (myTab)
        myTab.style.display = "none";
      if (settingsTab)
        settingsTab.style.display = "none";
      if (tabName === "saved" && savedTab) {
        savedTab.style.display = "block";
        displaySavedArticles();
      } else if (tabName === "my" && myTab) {
        myTab.style.display = "block";
        displayUserArticles();
      } else if (tabName === "settings" && settingsTab) {
        settingsTab.style.display = "block";
      }
    });
  });
}
function setupCreateArticle() {
  const form = document.getElementById("createArticleForm");
  if (!form)
    return;
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const user = getCurrentUser();
    if (!user) {
      const msg2 = document.getElementById("message");
      if (msg2)
        msg2.innerHTML = '<div class="alert alert-danger">Необходимо войти в аккаунт</div>';
      setTimeout(() => {
        window.location.href = "login.html";
      }, 1500);
      return;
    }
    const title = document.getElementById("title").value;
    const category = document.getElementById("category").value;
    const shortDesc = document.getElementById("shortDesc").value;
    const content = document.getElementById("content").value;
    const imageUrl = document.getElementById("imageUrl").value;
    if (!title || !category || !shortDesc || !content) {
      const msg2 = document.getElementById("message");
      if (msg2)
        msg2.innerHTML = '<div class="alert alert-danger">Заполните все обязательные поля</div>';
      return;
    }
    const newArticle = {
      id: Date.now(),
      title,
      shortDesc,
      content,
      category,
      date: new Date().toLocaleDateString("ru-RU"),
      author: user.name,
      authorEmail: user.email,
      authorName: user.name,
      readTime: Math.ceil(content.length / 1500),
      isUserCreated: true,
      imageUrl: imageUrl || undefined
    };
    addUserArticle(newArticle);
    const msg = document.getElementById("message");
    if (msg)
      msg.innerHTML = '<div class="alert alert-success">Статья успешно опубликована! <a href="articles.html">Посмотреть все статьи</a></div>';
    form.reset();
  });
}
async function loadHomePageData() {
  const articles = await getAllArticles();
  const users = getUsers();
  let totalLikes = 0;
  for (let i = 0;i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key && key.startsWith("likes_")) {
      totalLikes += parseInt(localStorage.getItem(key) || "0");
    }
  }
  let totalComments = 0;
  for (let i = 0;i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key && key.startsWith("comments_")) {
      const comments = JSON.parse(localStorage.getItem(key) || "[]");
      totalComments += comments.length;
    }
  }
  const totalArticlesSpan = document.getElementById("totalArticles");
  const totalUsersSpan = document.getElementById("totalUsers");
  const totalLikesSpan = document.getElementById("totalLikes");
  const totalCommentsSpan = document.getElementById("totalComments");
  if (totalArticlesSpan)
    totalArticlesSpan.textContent = articles.length.toString();
  if (totalUsersSpan)
    totalUsersSpan.textContent = users.length.toString();
  if (totalLikesSpan)
    totalLikesSpan.textContent = totalLikes.toString();
  if (totalCommentsSpan)
    totalCommentsSpan.textContent = totalComments.toString();
  const articlesWithLikes = articles.map((article) => ({
    ...article,
    likes: getLikes(article.id)
  }));
  const topArticles = articlesWithLikes.sort((a, b) => b.likes - a.likes).slice(0, 3);
  const topContainer = document.getElementById("topArticlesContainer");
  if (topContainer) {
    if (topArticles.length === 0) {
      topContainer.innerHTML = '<p class="text-center">Пока нет статей</p>';
    } else {
      topContainer.innerHTML = topArticles.map((article, index) => {
        const ranks = ["\uD83E\uDD47", "\uD83E\uDD48", "\uD83E\uDD49"];
        const rankText = ranks[index] || `${index + 1}`;
        return `
                    <div class="top-article-card" data-id="${article.id}">
                        <div class="top-article-image">
                            <img src="${getImageForArticle(article.title)}" alt="${escapeHtml(article.title)}" onerror="this.src='https://placehold.co/400x200?text=Genealogy'">
                        </div>
                        <div class="top-article-content">
                            <h3>${escapeHtml(article.title)}</h3>
                            <div class="top-article-meta">
                                <span class="top-article-rank">${rankText} место</span>
                                <span class="top-article-likes">❤️ ${article.likes}</span>
                            </div>
                        </div>
                    </div>
                `;
      }).join("");
      document.querySelectorAll(".top-article-card").forEach((card) => {
        card.addEventListener("click", () => {
          const id = card.getAttribute("data-id");
          if (id)
            showArticle(Number(id));
        });
      });
    }
  }
  const facts = [
    "Слово «генеалогия» происходит от греческих слов «γενεά» (род) и «λόγος» (знание).",
    "Самое большое генеалогическое древо в мире принадлежит китайскому философу Конфуцию — оно насчитывает 86 поколений и более 2 миллионов потомков.",
    "В средние века генеалогией занимались только дворяне — это было нужно для подтверждения прав на титул и земли.",
    "Первые метрические книги в России появились в 1722 году по указу Петра I.",
    "Самая распространённая фамилия в России — Иванов. В мире — Ли (более 100 миллионов носителей).",
    "До 1918 года в России использовалась другая орфография — буквы «ѣ», «ѳ», «і» были в алфавите.",
    "Ревизские сказки (подушные переписи) проводились в России с 1719 по 1858 год, всего было 10 ревизий.",
    "ДНК-генеалогия появилась только в конце XX века, но уже помогла найти тысячи потерянных родственников.",
    "В исландской культуре существует приложение, которое позволяет проверить, не являются ли люди родственниками, перед свиданием.",
    "Самый старый документ, который помогает генеалогам, — это «Книга Страшного суда» 1086 года в Англии."
  ];
  const randomFact = facts[Math.floor(Math.random() * facts.length)];
  const factCard = document.getElementById("randomFact");
  if (factCard) {
    factCard.innerHTML = `<p>✨ ${randomFact}</p>`;
  }
}
function renderHomePage() {
  const container = document.getElementById("mainContent");
  if (!container)
    return;
  const html = `
        <section class="about-section">
            <h2>\uD83D\uDCD6 О проекте</h2>
            <p>GeneaBlog — это блог для тех, кто хочет узнать историю своей семьи, научиться работать с архивами и найти своих предков. Здесь ты найдешь полезные статьи, методички и советы от опытных генеалогов.</p>
            <p>Мы помогаем начинающим исследователям сделать первые шаги в увлекательном мире генеалогии.</p>
        </section>

        <div class="stats-site">
            <div class="stats-grid">
                <div class="stat-card">
                    <div class="stat-icon">\uD83D\uDCDA</div>
                    <div class="stat-number" id="totalArticles">0</div>
                    <div class="stat-label">статей</div>
                </div>
                <div class="stat-card">
                    <div class="stat-icon">\uD83D\uDC65</div>
                    <div class="stat-number" id="totalUsers">0</div>
                    <div class="stat-label">пользователей</div>
                </div>
                <div class="stat-card">
                    <div class="stat-icon">❤️</div>
                    <div class="stat-number" id="totalLikes">0</div>
                    <div class="stat-label">лайков</div>
                </div>
                <div class="stat-card">
                    <div class="stat-icon">\uD83D\uDCAC</div>
                    <div class="stat-number" id="totalComments">0</div>
                    <div class="stat-label">комментариев</div>
                </div>
            </div>
        </div>

        <section class="top-articles">
            <h2>⭐ Самые популярные статьи</h2>
            <div id="topArticlesContainer" class="top-articles-grid">
                <p class="text-center">Загрузка...</p>
            </div>
        </section>

        <section class="random-fact">
            <h2>\uD83D\uDCA1 Знаете ли вы?</h2>
            <div class="fact-card" id="randomFact">
                <p>Загрузка...</p>
            </div>
        </section>

        <section>
            <h2>\uD83C\uDFF7️ Категории статей</h2>
            <div class="categories-list">
                <span class="category-tag">Методика поиска</span>
                <span class="category-tag">Работа с архивами</span>
                <span class="category-tag">ДНК-генеалогия</span>
                <span class="category-tag">История фамилий</span>
                <span class="category-tag">Инструменты и сервисы</span>
                <span class="category-tag">Интервью</span>
            </div>
        </section>

        <footer>
            <h3>\uD83D\uDCEC Контакты</h3>
            <p>По вопросам сотрудничества: <a href="mailto:info@geneablog.ru">info@geneablog.ru</a></p>
            <p>Соцсети: Telegram | VK | YouTube</p>
            <p>© 2026 GeneaBlog. Все права защищены.</p>
        </footer>
    `;
  container.innerHTML = html;
  loadHomePageData();
}
function renderArticlesPage() {
  const container = document.getElementById("articlesContent");
  if (!container)
    return;
  const html = `
        <div class="page-header">
            <h1>\uD83D\uDCDA Все статьи</h1>
            <p class="page-subtitle">Подборка материалов по генеалогии</p>
        </div>
        
        <div class="search-wrapper">
            <input type="text" id="searchInput" class="search-input" placeholder="\uD83D\uDD0D Поиск статей по названию...">
        </div>
        
        <div id="articlesContainer">
            <p class="text-center">Загрузка статей...</p>
        </div>
    `;
  container.innerHTML = html;
  displayArticles();
  const searchInput = document.getElementById("searchInput");
  if (searchInput) {
    searchInput.addEventListener("input", searchArticles);
  }
}
function renderLoginPage() {
  const container = document.getElementById("loginContent");
  if (!container)
    return;
  const html = `
        <div class="auth-form">
            <h3>\uD83D\uDD10 Вход в аккаунт</h3>
            <form id="loginForm">
                <div class="mb-3">
                    <label for="email" class="form-label">Email</label>
                    <input type="email" class="form-control" id="email" required>
                </div>
                <div class="mb-3">
                    <label for="password" class="form-label">Пароль</label>
                    <input type="password" class="form-control" id="password" required>
                </div>
                <button type="submit" class="btn btn-success w-100">Войти</button>
            </form>
            <div id="message" class="mt-3"></div>
            <p class="text-center mt-3">Нет аккаунта? <a href="register.html">Зарегистрируйтесь</a></p>
        </div>
    `;
  container.innerHTML = html;
  setupLogin();
}
function renderRegisterPage() {
  const container = document.getElementById("registerContent");
  if (!container)
    return;
  const html = `
        <div class="auth-form">
            <h3>\uD83D\uDCDD Создание аккаунта</h3>
            <form id="registerForm">
                <div class="mb-3">
                    <label for="name" class="form-label">Имя</label>
                    <input type="text" class="form-control" id="name" required>
                </div>
                <div class="mb-3">
                    <label for="email" class="form-label">Email</label>
                    <input type="email" class="form-control" id="email" required>
                </div>
                <div class="mb-3">
                    <label for="password" class="form-label">Пароль</label>
                    <input type="password" class="form-control" id="password" required>
                </div>
                <button type="submit" class="btn btn-success w-100">Зарегистрироваться</button>
            </form>
            <div id="message" class="mt-3"></div>
            <p class="text-center mt-3">Уже есть аккаунт? <a href="login.html">Войдите</a></p>
        </div>
    `;
  container.innerHTML = html;
  setupRegistration();
}
function renderProfilePage() {
  const container = document.getElementById("profileContent");
  if (!container)
    return;
  const html = `
        <div class="row">
            <div class="col-md-4">
                <div class="card text-center">
                    <div class="card-body">
                        <div class="profile-photo-container">
                            <img id="profilePhoto" class="profile-photo" src="" alt="Фото профиля">
                            <label for="photoUpload" class="photo-upload-btn">\uD83D\uDCF7 Загрузить фото</label>
                            <input type="file" id="photoUpload" accept="image/jpeg,image/png,image/jpg" style="display: none;">
                            <button id="removePhotoBtn" class="remove-photo-btn" style="display: none;">\uD83D\uDDD1️ Удалить фото</button>
                        </div>
                        <h4 id="userName">Имя пользователя</h4>
                        <p class="text-muted" id="userEmail">email@example.com</p>
                        <p class="small text-muted" id="userSince">Зарегистрирован: --</p>
                    </div>
                </div>
                
                <div class="stats-card mt-3">
                    <div class="row text-center">
                        <div class="col-6">
                            <div class="stat-item">
                                <div class="stat-number" id="readCount">0</div>
                                <div class="stat-label">Прочитано</div>
                            </div>
                        </div>
                        <div class="col-6">
                            <div class="stat-item">
                                <div class="stat-number" id="savedCount">0</div>
                                <div class="stat-label">Сохранено</div>
                            </div>
                        </div>
                        <div class="col-6 mt-2">
                            <div class="stat-item">
                                <div class="stat-number" id="createdCount">0</div>
                                <div class="stat-label">Создано</div>
                            </div>
                        </div>
                        <div class="col-6 mt-2">
                            <div class="stat-item">
                                <div class="stat-number" id="likedCount">0</div>
                                <div class="stat-label">Лайков поставлено</div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            
            <div class="col-md-8">
                <ul class="nav nav-tabs mb-3" id="profileTabs">
                    <li class="nav-item">
                        <button class="nav-link active" data-tab="saved">\uD83D\uDCDA Сохранённые статьи</button>
                    </li>
                    <li class="nav-item">
                        <button class="nav-link" data-tab="my">✍️ Мои статьи</button>
                    </li>
                    <li class="nav-item">
                        <button class="nav-link" data-tab="settings">⚙️ Настройки</button>
                    </li>
                </ul>
                
                <div id="savedTab" class="tab-content">
                    <div id="savedArticlesContainer">
                        <p class="text-center text-muted">Загрузка...</p>
                    </div>
                </div>
                
                <div id="myTab" class="tab-content" style="display: none;">
                    <div class="mb-3 text-end">
                        <a href="create-article.html" class="btn btn-success btn-sm">➕ Новая статья</a>
                    </div>
                    <div id="userArticlesContainer">
                        <p class="text-muted">Загрузка...</p>
                    </div>
                </div>
                
                <div id="settingsTab" class="tab-content" style="display: none;">
                    <div class="card">
                        <div class="card-body">
                            <h5 class="card-title">Редактировать профиль</h5>
                            <form id="profileForm">
                                <div class="mb-3">
                                    <label for="editName" class="form-label">Имя</label>
                                    <input type="text" class="form-control" id="editName">
                                </div>
                                <div class="mb-3">
                                    <label for="editEmail" class="form-label">Email</label>
                                    <input type="email" class="form-control" id="editEmail">
                                </div>
                                <div class="mb-3">
                                    <label for="editPassword" class="form-label">Новый пароль</label>
                                    <input type="password" class="form-control" id="editPassword" placeholder="Оставьте пустым, если не хотите менять">
                                </div>
                                <button type="submit" class="btn btn-success">Сохранить изменения</button>
                            </form>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;
  container.innerHTML = html;
  displayUserProfile();
  setupProfileForm();
  setupProfileTabs();
  displaySavedArticles();
  displayUserArticles();
  displayProfilePhoto();
  setupPhotoUpload();
}
function renderCreateArticlePage() {
  const container = document.getElementById("createArticleContent");
  if (!container)
    return;
  const html = `
        <div class="row">
            <div class="col-md-8 mx-auto">
                <div class="auth-form" style="margin-top: 20px;">
                    <h3>✍️ Создание новой статьи</h3>
                    <form id="createArticleForm">
                        <div class="mb-3">
                            <label for="title" class="form-label">Название статьи *</label>
                            <input type="text" class="form-control" id="title" required>
                        </div>
                        
                        <div class="mb-3">
                            <label for="category" class="form-label">Категория *</label>
                            <select class="form-select" id="category" required>
                                <option value="">Выберите категорию</option>
                                <option value="Методика поиска">Методика поиска</option>
                                <option value="Работа с архивами">Работа с архивами</option>
                                <option value="ДНК-генеалогия">ДНК-генеалогия</option>
                                <option value="История фамилий">История фамилий</option>
                                <option value="Инструменты и сервисы">Инструменты и сервисы</option>
                                <option value="Интервью">Интервью</option>
                            </select>
                        </div>
                        
                        <div class="mb-3">
                            <label for="shortDesc" class="form-label">Краткое описание *</label>
                            <textarea class="form-control" id="shortDesc" rows="3" placeholder="Краткое описание статьи (до 200 символов)" required></textarea>
                        </div>
                        
                        <div class="mb-3">
                            <label for="content" class="form-label">Полный текст статьи *</label>
                            <textarea class="form-control" id="content" rows="10" placeholder="Полный текст статьи..." required></textarea>
                        </div>
                        
                        <div class="mb-3">
                            <label for="imageUrl" class="form-label">Ссылка на картинку (необязательно)</label>
                            <input type="text" class="form-control" id="imageUrl" placeholder="https://... или images/ваша_картинка.jpg">
                        </div>
                        
                        <button type="submit" class="btn btn-success w-100">Опубликовать статью</button>
                    </form>
                    <div id="message" class="mt-3"></div>
                </div>
                <div class="text-center mt-3 mb-5">
                    <a href="profile.html" class="btn btn-outline-secondary">← Назад в профиль</a>
                </div>
            </div>
        </div>
    `;
  container.innerHTML = html;
  setupCreateArticle();
}
function getLikesMap() {
  const likes = {};
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key && key.startsWith("likes_")) {
      likes[key.replace("likes_", "")] = parseInt(localStorage.getItem(key) || "0", 10);
    }
  }
  return likes;
}
function getCommentsMap() {
  const comments = {};
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key && key.startsWith("comments_")) {
      comments[key.replace("comments_", "")] = JSON.parse(localStorage.getItem(key) || "[]");
    }
  }
  return comments;
}
function getSavedArticlesByUserMap() {
  const saved = {};
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key && key.startsWith("saved_")) {
      saved[key.replace("saved_", "")] = JSON.parse(localStorage.getItem(key) || "[]");
    }
  }
  return saved;
}
function getLikedArticlesByUserMap() {
  const liked = {};
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (!key || !key.startsWith("liked_by_") || localStorage.getItem(key) !== "true") {
      continue;
    }
    const payload = key.replace("liked_by_", "");
    const separatorIndex = payload.lastIndexOf("_");
    if (separatorIndex === -1) {
      continue;
    }
    const email = payload.slice(0, separatorIndex);
    const articleId = Number(payload.slice(separatorIndex + 1));
    if (!liked[email]) {
      liked[email] = [];
    }
    liked[email].push(articleId);
  }
  return liked;
}
function getViewedArticlesByUserMap() {
  const viewed = {};
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key && key.startsWith("viewed_by_")) {
      viewed[key.replace("viewed_by_", "")] = JSON.parse(localStorage.getItem(key) || "[]");
    }
  }
  return viewed;
}
function getProfilePhotosMap() {
  const photos = {};
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key && key.startsWith("profile_photo_")) {
      photos[key.replace("profile_photo_", "")] = localStorage.getItem(key) || "";
    }
  }
  return photos;
}
function buildAdminDatabaseSnapshot() {
  return {
    users: getUsers(),
    userArticles: getUserArticlesFromStorage(),
    likes: getLikesMap(),
    comments: getCommentsMap(),
    savedArticlesByUser: getSavedArticlesByUserMap(),
    likedArticlesByUser: getLikedArticlesByUserMap(),
    viewedArticlesByUser: getViewedArticlesByUserMap(),
    profilePhotos: getProfilePhotosMap()
  };
}
function downloadAdminSnapshot(snapshot) {
  const blob = new Blob([JSON.stringify(snapshot, null, 2)], { type: "application/json" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = `geneablog-admin-snapshot-${Date.now()}.json`;
  link.click();
  URL.revokeObjectURL(link.href);
}
async function renderAdminDashboard() {
  const container = document.getElementById("adminContent");
  if (!container)
    return;
  const currentUser = getCurrentUser();
  if (!currentUser) {
    container.innerHTML = `
      <div class="auth-form admin-guard">
        <h3>Панель администратора</h3>
        <p>Для доступа войдите под администратором.</p>
        <p><strong>Логин:</strong> ${ADMIN_EMAIL}</p>
        <p><strong>Пароль:</strong> admin12345</p>
        <a href="login.html" class="btn btn-success w-100">Перейти ко входу</a>
      </div>
    `;
    return;
  }
  if (!isAdmin(currentUser)) {
    container.innerHTML = `
      <div class="auth-form admin-guard">
        <h3>Доступ ограничен</h3>
        <p>Эта страница доступна только администратору.</p>
        <p>Сейчас вы вошли как <strong>${escapeHtml(currentUser.email)}</strong>.</p>
        <a href="index.html" class="btn btn-outline-secondary w-100">Вернуться на главную</a>
      </div>
    `;
    return;
  }
  const snapshot = buildAdminDatabaseSnapshot();
  const articles = await getAllArticles();
  const articleTitleMap = new Map(articles.map((article) => [String(article.id), article.title]));
  const likesEntries = Object.entries(snapshot.likes).sort((a, b) => b[1] - a[1]);
  const commentsEntries = Object.values(snapshot.comments).flat().sort((a, b) => b.id - a.id);
  const totalComments = commentsEntries.length;
  const totalLikes = likesEntries.reduce((sum, [, count]) => sum + count, 0);
  const totalSavedRelations = Object.values(snapshot.savedArticlesByUser).reduce((sum, items) => sum + items.length, 0);
  const totalViewedRelations = Object.values(snapshot.viewedArticlesByUser).reduce((sum, items) => sum + items.length, 0);
  const activityUsers = snapshot.users.map((user) => ({
    email: user.email,
    saved: snapshot.savedArticlesByUser[user.email]?.length || 0,
    liked: snapshot.likedArticlesByUser[user.email]?.length || 0,
    viewed: snapshot.viewedArticlesByUser[user.email]?.length || 0
  }));
  container.innerHTML = `
    <div class="page-header admin-page-header">
      <h1>Панель администратора</h1>
      <p class="page-subtitle">Текущее состояние локальной базы сайта и пользовательской активности.</p>
      <div class="admin-note">
        <strong>Вы вошли как:</strong> ${escapeHtml(currentUser.name)} (${escapeHtml(currentUser.email)})
      </div>
    </div>
    <div class="stats-grid admin-stats-grid">
      <div class="stat-card"><div class="stat-number">${snapshot.users.length}</div><div class="stat-label">пользователей</div></div>
      <div class="stat-card"><div class="stat-number">${snapshot.userArticles.length}</div><div class="stat-label">пользовательских статей</div></div>
      <div class="stat-card"><div class="stat-number">${totalLikes}</div><div class="stat-label">лайков</div></div>
      <div class="stat-card"><div class="stat-number">${totalComments}</div><div class="stat-label">комментариев</div></div>
      <div class="stat-card"><div class="stat-number">${totalSavedRelations}</div><div class="stat-label">сохранений</div></div>
      <div class="stat-card"><div class="stat-number">${totalViewedRelations}</div><div class="stat-label">просмотров</div></div>
    </div>
    <div class="admin-actions">
      <button type="button" class="btn btn-success" id="refreshAdminBtn">Обновить данные</button>
      <button type="button" class="btn btn-outline-success" id="toggleSnapshotBtn">Показать JSON</button>
      <button type="button" class="btn btn-outline-secondary" id="exportSnapshotBtn">Скачать JSON</button>
    </div>
    <section class="admin-section">
      <div class="admin-section-header">
        <h2>Пользователи</h2>
        <p>Новые регистрации сразу появляются здесь.</p>
      </div>
      <div class="admin-table-wrapper">
        <table class="admin-table">
          <thead>
            <tr><th>Имя</th><th>Email</th><th>Роль</th><th>Дата регистрации</th></tr>
          </thead>
          <tbody>
            ${snapshot.users.map((user) => `
              <tr>
                <td>${escapeHtml(user.name)}</td>
                <td>${escapeHtml(user.email)}</td>
                <td><span class="admin-badge ${isAdmin(user) ? "admin-badge--accent" : ""}">${isAdmin(user) ? "admin" : "user"}</span></td>
                <td>${escapeHtml(user.registeredAt || "-")}</td>
              </tr>
            `).join("")}
          </tbody>
        </table>
      </div>
    </section>
    <section class="admin-section">
      <div class="admin-section-header">
        <h2>Пользовательские статьи</h2>
        <p>Все статьи, созданные через форму публикации.</p>
      </div>
      ${snapshot.userArticles.length === 0 ? '<p class="admin-empty">Пока нет пользовательских статей.</p>' : `
        <div class="admin-card-grid">
          ${snapshot.userArticles.map((article) => `
            <article class="admin-record-card">
              <h3>${escapeHtml(article.title)}</h3>
              <p><strong>Автор:</strong> ${escapeHtml(article.authorName)}</p>
              <p><strong>Email автора:</strong> ${escapeHtml(article.authorEmail)}</p>
              <p><strong>Категория:</strong> ${escapeHtml(article.category)}</p>
              <p><strong>Дата:</strong> ${escapeHtml(article.date)}</p>
              <p><strong>ID:</strong> ${article.id}</p>
            </article>
          `).join("")}
        </div>
      `}
    </section>
    <section class="admin-section">
      <div class="admin-section-header">
        <h2>Активность пользователей</h2>
        <p>Сохранения, лайки и просмотры по каждому пользователю.</p>
      </div>
      <div class="admin-table-wrapper">
        <table class="admin-table">
          <thead>
            <tr><th>Email</th><th>Сохранено</th><th>Лайков поставлено</th><th>Просмотрено</th></tr>
          </thead>
          <tbody>
            ${activityUsers.map((row) => `
              <tr>
                <td>${escapeHtml(row.email)}</td>
                <td>${row.saved}</td>
                <td>${row.liked}</td>
                <td>${row.viewed}</td>
              </tr>
            `).join("")}
          </tbody>
        </table>
      </div>
    </section>
    <section class="admin-section">
      <div class="admin-section-header">
        <h2>Комментарии</h2>
        <p>Последние комментарии из локальной базы.</p>
      </div>
      ${commentsEntries.length === 0 ? '<p class="admin-empty">Комментариев пока нет.</p>' : `
        <div class="admin-table-wrapper">
          <table class="admin-table">
            <thead>
              <tr><th>Статья</th><th>Пользователь</th><th>Комментарий</th><th>Дата</th></tr>
            </thead>
            <tbody>
              ${commentsEntries.map((comment) => `
                <tr>
                  <td>${escapeHtml(articleTitleMap.get(String(comment.articleId)) || `ID ${comment.articleId}`)}</td>
                  <td>${escapeHtml(comment.userName)}<br><span class="admin-muted">${escapeHtml(comment.userEmail)}</span></td>
                  <td>${escapeHtml(comment.text)}</td>
                  <td>${escapeHtml(comment.date)}</td>
                </tr>
              `).join("")}
            </tbody>
          </table>
        </div>
      `}
    </section>
    <section class="admin-section">
      <div class="admin-section-header">
        <h2>Лайки по статьям</h2>
        <p>Сводка по карточкам и статьям.</p>
      </div>
      ${likesEntries.length === 0 ? '<p class="admin-empty">Лайков пока нет.</p>' : `
        <div class="admin-table-wrapper">
          <table class="admin-table">
            <thead>
              <tr><th>Статья</th><th>ID</th><th>Лайков</th></tr>
            </thead>
            <tbody>
              ${likesEntries.map(([articleId, likes]) => `
                <tr>
                  <td>${escapeHtml(articleTitleMap.get(articleId) || `Статья ${articleId}`)}</td>
                  <td>${articleId}</td>
                  <td>${likes}</td>
                </tr>
              `).join("")}
            </tbody>
          </table>
        </div>
      `}
    </section>
    <section class="admin-section">
      <div class="admin-section-header">
        <h2>JSON snapshot базы</h2>
        <p>Текущее состояние записей, которые использует сайт после инициализации.</p>
      </div>
      <pre class="admin-json-output" id="adminJsonOutput" style="display: none;"></pre>
    </section>
  `;
  const jsonOutput = document.getElementById("adminJsonOutput");
  const refreshBtn = document.getElementById("refreshAdminBtn");
  const toggleBtn = document.getElementById("toggleSnapshotBtn");
  const exportBtn = document.getElementById("exportSnapshotBtn");
  if (refreshBtn) {
    refreshBtn.addEventListener("click", () => {
      void renderAdminDashboard();
    });
  }
  if (toggleBtn && jsonOutput) {
    toggleBtn.addEventListener("click", () => {
      const isHidden = jsonOutput.style.display === "none";
      jsonOutput.style.display = isHidden ? "block" : "none";
      jsonOutput.textContent = JSON.stringify(snapshot, null, 2);
      toggleBtn.textContent = isHidden ? "Скрыть JSON" : "Показать JSON";
    });
  }
  if (exportBtn) {
    exportBtn.addEventListener("click", () => {
      downloadAdminSnapshot(snapshot);
    });
  }
}
function renderAdminPage() {
  const container = document.getElementById("adminContent");
  if (!container)
    return;
  container.innerHTML = '<p class="text-center">Загрузка панели администратора...</p>';
  void renderAdminDashboard();
}
function updateNavigation() {
  const user = getCurrentUser();
  const loginLink = document.getElementById("loginLink");
  const registerLink = document.getElementById("registerLink");
  const profileLink = document.getElementById("profileLink");
  const adminLink = document.getElementById("adminLink");
  const logoutLink = document.getElementById("logoutLink");
  if (user) {
    if (loginLink)
      loginLink.style.display = "none";
    if (registerLink)
      registerLink.style.display = "none";
    if (profileLink)
      profileLink.style.display = "inline-block";
    if (adminLink)
      adminLink.style.display = isAdmin(user) ? "inline-block" : "none";
    if (logoutLink)
      logoutLink.style.display = "inline-block";
  } else {
    if (loginLink)
      loginLink.style.display = "inline-block";
    if (registerLink)
      registerLink.style.display = "inline-block";
    if (profileLink)
      profileLink.style.display = "none";
    if (adminLink)
      adminLink.style.display = "none";
    if (logoutLink)
      logoutLink.style.display = "none";
  }
}
document.addEventListener("DOMContentLoaded", async () => {
  console.log("Страница загружена:", window.location.pathname);
  await initializeMockDatabase();
  updateNavigation();
  if (window.location.pathname.includes("articles.html")) {
    renderArticlesPage();
  }
  if (window.location.pathname.includes("login.html")) {
    renderLoginPage();
  }
  if (window.location.pathname.includes("register.html")) {
    renderRegisterPage();
  }
  if (window.location.pathname.includes("profile.html")) {
    renderProfilePage();
  }
  if (window.location.pathname.includes("create-article.html")) {
    renderCreateArticlePage();
  }
  if (window.location.pathname.includes("admin.html")) {
    renderAdminPage();
  }
  if (window.location.pathname.includes("index.html") || window.location.pathname === "/" || window.location.pathname === "/index.html") {
    renderHomePage();
  }
  const logoutBtn = document.getElementById("logoutLink");
  if (logoutBtn) {
    logoutBtn.addEventListener("click", (e) => {
      e.preventDefault();
      logout();
    });
  }
});
