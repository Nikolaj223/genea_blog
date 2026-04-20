// Source module: saves, likes, comments and counters.

function getSavedArticles(): number[] {
    const user = getCurrentUser();
    if (!user) return [];
    const saved = localStorage.getItem(`saved_${user.email}`);
    return saved ? JSON.parse(saved) : [];
}

function saveArticle(articleId: number): void {
    const user = getCurrentUser();
    if (!user) {
        alert('Р’РѕР№РґРёС‚Рµ РІ Р°РєРєР°СѓРЅС‚, С‡С‚РѕР±С‹ СЃРѕС…СЂР°РЅСЏС‚СЊ СЃС‚Р°С‚СЊРё');
        window.location.href = 'login.html';
        return;
    }
    
    const saved = getSavedArticles();
    if (!saved.includes(articleId)) {
        saved.push(articleId);
        localStorage.setItem(`saved_${user.email}`, JSON.stringify(saved));
        alert('РЎС‚Р°С‚СЊСЏ СЃРѕС…СЂР°РЅРµРЅР°!');
    }
}

function removeSavedArticle(articleId: number): void {
    const user = getCurrentUser();
    if (!user) return;
    
    let saved = getSavedArticles();
    saved = saved.filter(id => id !== articleId);
    localStorage.setItem(`saved_${user.email}`, JSON.stringify(saved));
    displaySavedArticles();
}

function hasUserSaved(articleId: number): boolean {
    const user = getCurrentUser();
    if (!user) return false;
    const saved = getSavedArticles();
    return saved.includes(articleId);
}

// ==================== Р›РђР™РљР ====================

function getLikes(articleId: number): number {
    const likes = localStorage.getItem(`likes_${articleId}`);
    return likes ? parseInt(likes) : 0;
}

function saveLikes(articleId: number, count: number): void {
    localStorage.setItem(`likes_${articleId}`, count.toString());
}

function addLike(articleId: number): boolean {
    const user = getCurrentUser();
    if (!user) {
        alert('Р’РѕР№РґРёС‚Рµ РІ Р°РєРєР°СѓРЅС‚, С‡С‚РѕР±С‹ СЃС‚Р°РІРёС‚СЊ Р»Р°Р№РєРё');
        return false;
    }
    
    const likedKey = `liked_by_${user.email}_${articleId}`;
    if (localStorage.getItem(likedKey) === 'true') {
        alert('Р’С‹ СѓР¶Рµ Р»Р°Р№РєРЅСѓР»Рё СЌС‚Сѓ СЃС‚Р°С‚СЊСЋ');
        return false;
    }
    
    const currentLikes = getLikes(articleId);
    saveLikes(articleId, currentLikes + 1);
    localStorage.setItem(likedKey, 'true');
    
    return true;
}

function hasUserLiked(articleId: number): boolean {
    const user = getCurrentUser();
    if (!user) return false;
    const likedKey = `liked_by_${user.email}_${articleId}`;
    return localStorage.getItem(likedKey) === 'true';
}

function getLikedArticlesCount(): number {
    const user = getCurrentUser();
    if (!user) return 0;
    
    let count = 0;
    for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && key.startsWith(`liked_by_${user.email}_`)) {
            count++;
        }
    }
    return count;
}

// ==================== РљРћРњРњР•РќРўРђР РР ====================

function getComments(articleId: number): UserComment[] {
    const comments = localStorage.getItem(`comments_${articleId}`);
    return comments ? JSON.parse(comments) : [];
}

function saveComments(articleId: number, comments: UserComment[]): void {
    localStorage.setItem(`comments_${articleId}`, JSON.stringify(comments));
}

function addComment(articleId: number, text: string): boolean {
    const user = getCurrentUser();
    if (!user) {
        alert('Р’РѕР№РґРёС‚Рµ РІ Р°РєРєР°СѓРЅС‚, С‡С‚РѕР±С‹ РѕСЃС‚Р°РІР»СЏС‚СЊ РєРѕРјРјРµРЅС‚Р°СЂРёРё');
        return false;
    }
    
    if (!text.trim()) {
        alert('Р’РІРµРґРёС‚Рµ С‚РµРєСЃС‚ РєРѕРјРјРµРЅС‚Р°СЂРёСЏ');
        return false;
    }
    
    const comments = getComments(articleId);
    const newComment: UserComment = {
        id: Date.now(),
        articleId,
        userName: user.name,
        userEmail: user.email,
        text: text.trim(),
        date: new Date().toLocaleString('ru-RU')
    };
    
    comments.push(newComment);
    saveComments(articleId, comments);
    return true;
}

function renderComments(articleId: number): string {
    const comments: UserComment[] = getComments(articleId);
    
    if (comments.length === 0) {
        return '<p class="text-muted">РџРѕРєР° РЅРµС‚ РєРѕРјРјРµРЅС‚Р°СЂРёРµРІ. Р‘СѓРґСЊС‚Рµ РїРµСЂРІС‹Рј!</p>';
    }
    
    return comments.map(comment => `
        <div class="comment-item">
            <div style="display: flex; justify-content: space-between; align-items: center;">
                <strong class="comment-author">${escapeHtml(comment.userName)}</strong>
                <span class="comment-date">${comment.date}</span>
            </div>
            <p class="comment-text">${escapeHtml(comment.text)}</p>
        </div>
    `).join('');
}

// ==================== РЎРўРђРўРРЎРўРРљРђ ====================

function incrementArticleView(articleId: number): void {
    const user = getCurrentUser();
    if (!user) return;
    
    const viewedKey = `viewed_by_${user.email}`;
    let viewed = localStorage.getItem(viewedKey);
    let viewedArray = viewed ? JSON.parse(viewed) : [];
    
    if (!viewedArray.includes(articleId)) {
        viewedArray.push(articleId);
        localStorage.setItem(viewedKey, JSON.stringify(viewedArray));
    }
}

function getReadArticlesCount(): number {
    const user = getCurrentUser();
    if (!user) return 0;
    const viewedKey = `viewed_by_${user.email}`;
    const viewed = localStorage.getItem(viewedKey);
    return viewed ? JSON.parse(viewed).length : 0;
}

function getSavedArticlesCount(): number {
    return getSavedArticles().length;
}

function getCreatedArticlesCount(): number {
    return getCurrentUserArticles().length;
}

// ==================== Р¤РћРўРћ РџР РћР¤РР›РЇ ====================

