// Source module: admin dashboard and local database inspection.

interface AdminDatabaseSnapshot {
    users: User[];
    userArticles: UserArticle[];
    likes: Record<string, number>;
    comments: Record<string, UserComment[]>;
    savedArticlesByUser: Record<string, number[]>;
    likedArticlesByUser: Record<string, number[]>;
    viewedArticlesByUser: Record<string, number[]>;
    profilePhotos: Record<string, string>;
}

function getLikesMap(): Record<string, number> {
    const likes: Record<string, number> = {};

    for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && key.startsWith('likes_')) {
            likes[key.replace('likes_', '')] = parseInt(localStorage.getItem(key) || '0', 10);
        }
    }

    return likes;
}

function getCommentsMap(): Record<string, UserComment[]> {
    const comments: Record<string, UserComment[]> = {};

    for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && key.startsWith('comments_')) {
            comments[key.replace('comments_', '')] = JSON.parse(localStorage.getItem(key) || '[]');
        }
    }

    return comments;
}

function getSavedArticlesByUserMap(): Record<string, number[]> {
    const saved: Record<string, number[]> = {};

    for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && key.startsWith('saved_')) {
            saved[key.replace('saved_', '')] = JSON.parse(localStorage.getItem(key) || '[]');
        }
    }

    return saved;
}

function getLikedArticlesByUserMap(): Record<string, number[]> {
    const liked: Record<string, number[]> = {};

    for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (!key || !key.startsWith('liked_by_') || localStorage.getItem(key) !== 'true') {
            continue;
        }

        const payload = key.replace('liked_by_', '');
        const separatorIndex = payload.lastIndexOf('_');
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

function getViewedArticlesByUserMap(): Record<string, number[]> {
    const viewed: Record<string, number[]> = {};

    for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && key.startsWith('viewed_by_')) {
            viewed[key.replace('viewed_by_', '')] = JSON.parse(localStorage.getItem(key) || '[]');
        }
    }

    return viewed;
}

function getProfilePhotosMap(): Record<string, string> {
    const photos: Record<string, string> = {};

    for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && key.startsWith('profile_photo_')) {
            photos[key.replace('profile_photo_', '')] = localStorage.getItem(key) || '';
        }
    }

    return photos;
}

function buildAdminDatabaseSnapshot(): AdminDatabaseSnapshot {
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

function downloadAdminSnapshot(snapshot: AdminDatabaseSnapshot): void {
    const blob = new Blob([JSON.stringify(snapshot, null, 2)], { type: 'application/json' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `geneablog-admin-snapshot-${Date.now()}.json`;
    link.click();
    URL.revokeObjectURL(link.href);
}

async function renderAdminDashboard(): Promise<void> {
    const container = document.getElementById('adminContent');
    if (!container) return;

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
    const articleTitleMap = new Map<string, string>(articles.map((article) => [String(article.id), article.title]));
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
            <div class="stat-card">
                <div class="stat-number">${snapshot.users.length}</div>
                <div class="stat-label">пользователей</div>
            </div>
            <div class="stat-card">
                <div class="stat-number">${snapshot.userArticles.length}</div>
                <div class="stat-label">пользовательских статей</div>
            </div>
            <div class="stat-card">
                <div class="stat-number">${totalLikes}</div>
                <div class="stat-label">лайков</div>
            </div>
            <div class="stat-card">
                <div class="stat-number">${totalComments}</div>
                <div class="stat-label">комментариев</div>
            </div>
            <div class="stat-card">
                <div class="stat-number">${totalSavedRelations}</div>
                <div class="stat-label">сохранений</div>
            </div>
            <div class="stat-card">
                <div class="stat-number">${totalViewedRelations}</div>
                <div class="stat-label">просмотров</div>
            </div>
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
                        <tr>
                            <th>Имя</th>
                            <th>Email</th>
                            <th>Роль</th>
                            <th>Дата регистрации</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${snapshot.users.map((user) => `
                            <tr>
                                <td>${escapeHtml(user.name)}</td>
                                <td>${escapeHtml(user.email)}</td>
                                <td><span class="admin-badge ${isAdmin(user) ? 'admin-badge--accent' : ''}">${isAdmin(user) ? 'admin' : 'user'}</span></td>
                                <td>${escapeHtml(user.registeredAt || '-')}</td>
                            </tr>
                        `).join('')}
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
                    `).join('')}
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
                        <tr>
                            <th>Email</th>
                            <th>Сохранено</th>
                            <th>Лайков поставлено</th>
                            <th>Просмотрено</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${activityUsers.map((row) => `
                            <tr>
                                <td>${escapeHtml(row.email)}</td>
                                <td>${row.saved}</td>
                                <td>${row.liked}</td>
                                <td>${row.viewed}</td>
                            </tr>
                        `).join('')}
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
                            <tr>
                                <th>Статья</th>
                                <th>Пользователь</th>
                                <th>Комментарий</th>
                                <th>Дата</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${commentsEntries.map((comment) => `
                                <tr>
                                    <td>${escapeHtml(articleTitleMap.get(String(comment.articleId)) || `ID ${comment.articleId}`)}</td>
                                    <td>${escapeHtml(comment.userName)}<br><span class="admin-muted">${escapeHtml(comment.userEmail)}</span></td>
                                    <td>${escapeHtml(comment.text)}</td>
                                    <td>${escapeHtml(comment.date)}</td>
                                </tr>
                            `).join('')}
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
                            <tr>
                                <th>Статья</th>
                                <th>ID</th>
                                <th>Лайков</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${likesEntries.map(([articleId, likes]) => `
                                <tr>
                                    <td>${escapeHtml(articleTitleMap.get(articleId) || `Статья ${articleId}`)}</td>
                                    <td>${articleId}</td>
                                    <td>${likes}</td>
                                </tr>
                            `).join('')}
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

    const jsonOutput = document.getElementById('adminJsonOutput');
    const refreshBtn = document.getElementById('refreshAdminBtn');
    const toggleBtn = document.getElementById('toggleSnapshotBtn');
    const exportBtn = document.getElementById('exportSnapshotBtn');

    if (refreshBtn) {
        refreshBtn.addEventListener('click', () => {
            void renderAdminDashboard();
        });
    }

    if (toggleBtn && jsonOutput) {
        toggleBtn.addEventListener('click', () => {
            const isHidden = jsonOutput.style.display === 'none';
            jsonOutput.style.display = isHidden ? 'block' : 'none';
            jsonOutput.textContent = JSON.stringify(snapshot, null, 2);
            toggleBtn.textContent = isHidden ? 'Скрыть JSON' : 'Показать JSON';
        });
    }

    if (exportBtn) {
        exportBtn.addEventListener('click', () => {
            downloadAdminSnapshot(snapshot);
        });
    }
}
