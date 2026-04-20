// Source module: article loading and user-created article storage.

async function loadBaseArticles(): Promise<Article[]> {
    try {
        const response = await fetch('/data/articles.json');
        if (!response.ok) throw new Error('РћС€РёР±РєР° Р·Р°РіСЂСѓР·РєРё');
        const data = await response.json();
        console.log('Р—Р°РіСЂСѓР¶РµРЅРѕ Р±Р°Р·РѕРІС‹С… СЃС‚Р°С‚РµР№:', data.articles.length);
        return data.articles;
    } catch (error) {
        console.error('РћС€РёР±РєР° Р·Р°РіСЂСѓР·РєРё JSON:', error);
        return [];
    }
}

// ==================== Р РђР‘РћРўРђ РЎ РџРћР›Р¬Р—РћР’РђРўР•Р›Р¬РЎРљРРњР РЎРўРђРўР¬РЇРњР ====================

function getUserArticlesFromStorage(): UserArticle[] {
    const data = localStorage.getItem(USER_ARTICLES_KEY);
    return data ? JSON.parse(data) : [];
}

function saveUserArticlesToStorage(articles: UserArticle[]): void {
    localStorage.setItem(USER_ARTICLES_KEY, JSON.stringify(articles));
}

function addUserArticle(article: UserArticle): void {
    const articles = getUserArticlesFromStorage();
    articles.push(article);
    saveUserArticlesToStorage(articles);
}

function getCurrentUserArticles(): UserArticle[] {
    const user = getCurrentUser();
    if (!user) return [];
    const allUserArticles = getUserArticlesFromStorage();
    return allUserArticles.filter(a => a.authorEmail === user.email);
}

function deleteUserArticle(articleId: number): void {
    let articles = getUserArticlesFromStorage();
    articles = articles.filter(a => a.id !== articleId);
    saveUserArticlesToStorage(articles);
}

async function getAllArticles(): Promise<Article[]> {
    const baseArticles = await loadBaseArticles();
    const userArticles = getUserArticlesFromStorage();
    return [...baseArticles, ...userArticles];
}

// ==================== Р РђР‘РћРўРђ РЎ РР—РћР‘Р РђР–Р•РќРРЇРњР ====================

