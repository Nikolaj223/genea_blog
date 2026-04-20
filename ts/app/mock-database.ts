// Source module: mock JSON database bootstrap.

interface MockDatabasePayload {
    users?: User[];
    userArticles?: UserArticle[];
    likes?: Record<string, number>;
    comments?: Record<string, UserComment[]>;
    savedArticlesByUser?: Record<string, number[]>;
    likedArticlesByUser?: Record<string, number[]>;
    viewedArticlesByUser?: Record<string, number[]>;
    profilePhotos?: Record<string, string>;
}

function setJsonIfMissing(key: string, value: unknown): void {
    if (localStorage.getItem(key) === null) {
        localStorage.setItem(key, JSON.stringify(value));
    }
}

function setStringIfMissing(key: string, value: string): void {
    if (localStorage.getItem(key) === null) {
        localStorage.setItem(key, value);
    }
}

function mergeUsersWithSeed(seedUsers: User[]): void {
    const existingUsers = getUsers();
    const mergedUsers = [...existingUsers];

    seedUsers.forEach((seedUser) => {
        if (!mergedUsers.some((user) => user.email === seedUser.email)) {
            mergedUsers.push(seedUser);
        }
    });

    saveUsers(mergedUsers);
}

function mergeUserArticlesWithSeed(seedArticles: UserArticle[]): void {
    const existingArticles = getUserArticlesFromStorage();
    const mergedArticles = [...existingArticles];

    seedArticles.forEach((seedArticle) => {
        if (!mergedArticles.some((article) => article.id === seedArticle.id)) {
            mergedArticles.push(seedArticle);
        }
    });

    saveUserArticlesToStorage(mergedArticles);
}

async function initializeMockDatabase(): Promise<void> {
    const alreadySeeded = localStorage.getItem(MOCK_DB_SEEDED_KEY) === 'true';
    if (alreadySeeded && getUsers().some((user) => isAdmin(user))) {
        return;
    }

    try {
        const response = await fetch(MOCK_DB_PATH);
        if (!response.ok) {
            throw new Error(`Не удалось загрузить mock database: ${response.status}`);
        }

        const data = await response.json() as MockDatabasePayload;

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
                    setStringIfMissing(`liked_by_${email}_${articleId}`, 'true');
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

        localStorage.setItem(MOCK_DB_SEEDED_KEY, 'true');
        console.log('Mock database initialized from JSON.');
    } catch (error) {
        console.warn('Mock database initialization skipped:', error);
    }
}
