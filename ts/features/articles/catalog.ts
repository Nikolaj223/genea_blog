// Source module: article list, search and modal article view.

async function displayArticles() {
    const container = document.getElementById('articlesContainer');
    if (!container) return;
    
    container.innerHTML = '<p class="text-center">Р—Р°РіСЂСѓР·РєР° СЃС‚Р°С‚РµР№...</p>';
    
    const articles = await getAllArticles();
    
    if (articles.length === 0) {
        container.innerHTML = '<p class="text-center text-danger">РЎС‚Р°С‚СЊРё РЅРµ Р·Р°РіСЂСѓР¶РµРЅС‹</p>';
        return;
    }
    
    container.innerHTML = articles.map(article => {
        const isUserArticle = (article as UserArticle).isUserCreated;
        const authorName = (article as UserArticle).authorName || article.author || 'GeneaBlog';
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
                        рџ“… ${article.date} | рџ“– ${article.readTime} РјРёРЅ С‡С‚РµРЅРёСЏ | рџЏ·пёЏ ${escapeHtml(article.category)}
                        ${isUserArticle ? `<span class="badge bg-info ms-2">вњЌпёЏ ${escapeHtml(authorName)}</span>` : ''}
                    </p>
                    <p>${escapeHtml(article.shortDesc)}</p>
                    <div class="article-card-footer">
                        <a href="#" class="read-more read-btn" data-id="${article.id}">Р§РёС‚Р°С‚СЊ СЃС‚Р°С‚СЊСЋ в†’</a>
                        <div class="action-buttons">
                            <button type="button" class="save-btn ${isSaved ? 'saved-active' : ''}" data-id="${article.id}">${isSaved ? 'в­ђ РЎРѕС…СЂР°РЅРµРЅРѕ' : 'в† РЎРѕС…СЂР°РЅРёС‚СЊ'}</button>
                            <button type="button" class="like-btn ${isLiked ? 'liked-active' : ''}" data-id="${article.id}">рџ‘Ќ ${getLikes(article.id)}</button>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }).join('');
    
    document.querySelectorAll('.read-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            const id = (e.currentTarget as HTMLElement).getAttribute('data-id');
            if (id) showArticle(Number(id));
        });
    });
    
    document.querySelectorAll('.like-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            const btnEl = e.currentTarget as HTMLElement;
            const id = btnEl.getAttribute('data-id');
            if (id) {
                const articleId = Number(id);
                const user = getCurrentUser();
                if (!user) {
                    alert('Р’РѕР№РґРёС‚Рµ РІ Р°РєРєР°СѓРЅС‚, С‡С‚РѕР±С‹ СЃС‚Р°РІРёС‚СЊ Р»Р°Р№РєРё');
                    window.location.href = 'login.html';
                    return;
                }
                
                const likedKey = `liked_by_${user.email}_${articleId}`;
                if (localStorage.getItem(likedKey) === 'true') {
                    alert('Р’С‹ СѓР¶Рµ Р»Р°Р№РєРЅСѓР»Рё СЌС‚Сѓ СЃС‚Р°С‚СЊСЋ');
                    return;
                }
                
                const currentLikes = getLikes(articleId);
                saveLikes(articleId, currentLikes + 1);
                localStorage.setItem(likedKey, 'true');
                
                btnEl.classList.add('liked-active');
                btnEl.textContent = `рџ‘Ќ ${currentLikes + 1}`;
            }
        });
    });
    
    document.querySelectorAll('.save-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            const btnEl = e.currentTarget as HTMLElement;
            const id = btnEl.getAttribute('data-id');
            if (id) {
                const articleId = Number(id);
                const user = getCurrentUser();
                if (!user) {
                    alert('Р’РѕР№РґРёС‚Рµ РІ Р°РєРєР°СѓРЅС‚, С‡С‚РѕР±С‹ СЃРѕС…СЂР°РЅСЏС‚СЊ СЃС‚Р°С‚СЊРё');
                    window.location.href = 'login.html';
                    return;
                }
                
                const saved = getSavedArticles();
                if (saved.includes(articleId)) {
                    const newSaved = saved.filter(sid => sid !== articleId);
                    localStorage.setItem(`saved_${user.email}`, JSON.stringify(newSaved));
                    btnEl.classList.remove('saved-active');
                    btnEl.textContent = 'в† РЎРѕС…СЂР°РЅРёС‚СЊ';
                    alert('РЎС‚Р°С‚СЊСЏ СѓРґР°Р»РµРЅР° РёР· СЃРѕС…СЂР°РЅС‘РЅРЅС‹С…');
                } else {
                    saved.push(articleId);
                    localStorage.setItem(`saved_${user.email}`, JSON.stringify(saved));
                    btnEl.classList.add('saved-active');
                    btnEl.textContent = 'в­ђ РЎРѕС…СЂР°РЅРµРЅРѕ';
                    alert('РЎС‚Р°С‚СЊСЏ СЃРѕС…СЂР°РЅРµРЅР°!');
                }
            }
        });
    });
}

async function searchArticles() {
    const searchInput = document.getElementById('searchInput') as HTMLInputElement;
    if (!searchInput) return;
    
    const query = searchInput.value.toLowerCase();
    const articles = await getAllArticles();
    const filtered = articles.filter(a => 
        a.title.toLowerCase().includes(query) || 
        a.shortDesc.toLowerCase().includes(query)
    );
    
    const container = document.getElementById('articlesContainer');
    if (container) {
        if (filtered.length === 0) {
            container.innerHTML = '<p class="text-center">РќРёС‡РµРіРѕ РЅРµ РЅР°Р№РґРµРЅРѕ</p>';
            return;
        }
        
        container.innerHTML = filtered.map(article => {
            const isUserArticle = (article as UserArticle).isUserCreated;
            const authorName = (article as UserArticle).authorName || article.author || 'GeneaBlog';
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
                            рџ“… ${article.date} | рџ“– ${article.readTime} РјРёРЅ С‡С‚РµРЅРёСЏ | рџЏ·пёЏ ${escapeHtml(article.category)}
                            ${isUserArticle ? `<span class="badge bg-info ms-2">вњЌпёЏ ${escapeHtml(authorName)}</span>` : ''}
                        </p>
                        <p>${escapeHtml(article.shortDesc)}</p>
                        <div class="article-card-footer">
                            <a href="#" class="read-more read-btn" data-id="${article.id}">Р§РёС‚Р°С‚СЊ СЃС‚Р°С‚СЊСЋ в†’</a>
                            <div class="action-buttons">
                                <button type="button" class="save-btn ${isSaved ? 'saved-active' : ''}" data-id="${article.id}">${isSaved ? 'в­ђ РЎРѕС…СЂР°РЅРµРЅРѕ' : 'в† РЎРѕС…СЂР°РЅРёС‚СЊ'}</button>
                                <button type="button" class="like-btn ${isLiked ? 'liked-active' : ''}" data-id="${article.id}">рџ‘Ќ ${getLikes(article.id)}</button>
                            </div>
                        </div>
                    </div>
                </div>
            `;
        }).join('');
        
        document.querySelectorAll('.read-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                const id = (e.currentTarget as HTMLElement).getAttribute('data-id');
                if (id) showArticle(Number(id));
            });
        });
        
        document.querySelectorAll('.like-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                const btnEl = e.currentTarget as HTMLElement;
                const id = btnEl.getAttribute('data-id');
                if (id) {
                    const articleId = Number(id);
                    const user = getCurrentUser();
                    if (!user) {
                        alert('Р’РѕР№РґРёС‚Рµ РІ Р°РєРєР°СѓРЅС‚, С‡С‚РѕР±С‹ СЃС‚Р°РІРёС‚СЊ Р»Р°Р№РєРё');
                        window.location.href = 'login.html';
                        return;
                    }
                    
                    const likedKey = `liked_by_${user.email}_${articleId}`;
                    if (localStorage.getItem(likedKey) === 'true') {
                        alert('Р’С‹ СѓР¶Рµ Р»Р°Р№РєРЅСѓР»Рё СЌС‚Сѓ СЃС‚Р°С‚СЊСЋ');
                        return;
                    }
                    
                    const currentLikes = getLikes(articleId);
                    saveLikes(articleId, currentLikes + 1);
                    localStorage.setItem(likedKey, 'true');
                    
                    btnEl.classList.add('liked-active');
                    btnEl.textContent = `рџ‘Ќ ${currentLikes + 1}`;
                }
            });
        });
        
        document.querySelectorAll('.save-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                const btnEl = e.currentTarget as HTMLElement;
                const id = btnEl.getAttribute('data-id');
                if (id) {
                    const articleId = Number(id);
                    const user = getCurrentUser();
                    if (!user) {
                        alert('Р’РѕР№РґРёС‚Рµ РІ Р°РєРєР°СѓРЅС‚, С‡С‚РѕР±С‹ СЃРѕС…СЂР°РЅСЏС‚СЊ СЃС‚Р°С‚СЊРё');
                        window.location.href = 'login.html';
                        return;
                    }
                    
                    const saved = getSavedArticles();
                    if (saved.includes(articleId)) {
                        const newSaved = saved.filter(sid => sid !== articleId);
                        localStorage.setItem(`saved_${user.email}`, JSON.stringify(newSaved));
                        btnEl.classList.remove('saved-active');
                        btnEl.textContent = 'в† РЎРѕС…СЂР°РЅРёС‚СЊ';
                        alert('РЎС‚Р°С‚СЊСЏ СѓРґР°Р»РµРЅР° РёР· СЃРѕС…СЂР°РЅС‘РЅРЅС‹С…');
                    } else {
                        saved.push(articleId);
                        localStorage.setItem(`saved_${user.email}`, JSON.stringify(saved));
                        btnEl.classList.add('saved-active');
                        btnEl.textContent = 'в­ђ РЎРѕС…СЂР°РЅРµРЅРѕ';
                        alert('РЎС‚Р°С‚СЊСЏ СЃРѕС…СЂР°РЅРµРЅР°!');
                    }
                }
            });
        });
    }
}

async function showArticle(id: number) {
    const articles = await getAllArticles();
    const article = articles.find(a => a.id === id);
    
    if (!article) return;
    
    incrementArticleView(id);
    
    const modalTitle = document.getElementById('modalTitle');
    const modalBody = document.getElementById('modalBody');
    
    if (!modalTitle || !modalBody) return;
    
    modalTitle.textContent = article.title;
    
    const isUserArticle = (article as UserArticle).isUserCreated;
    const authorName = (article as UserArticle).authorName || article.author || 'GeneaBlog';
    const imageUrl = (article as UserArticle).imageUrl || getImageForArticle(article.title);
    
    const formattedContent = escapeHtml(article.content).split('\n').filter(p => p.trim()).map(para => `<p>${para}</p>`).join('');
    
    modalBody.innerHTML = `
        <div class="article-full">
            <div class="article-image">
                <img src="${imageUrl}" alt="${escapeHtml(article.title)}" onerror="this.src='https://placehold.co/600x400?text=Genealogy'">
            </div>
            <div class="article-content">
                <div class="article-meta">
                    рџ“… ${article.date} | рџ‘¤ ${escapeHtml(authorName)} | рџ“– ${article.readTime} РјРёРЅ С‡С‚РµРЅРёСЏ | рџЏ·пёЏ ${escapeHtml(article.category)}
                    ${isUserArticle ? '<span class="badge bg-info ms-2">РџРѕР»СЊР·РѕРІР°С‚РµР»СЊСЃРєР°СЏ СЃС‚Р°С‚СЊСЏ</span>' : ''}
                </div>
                <div class="article-text">
                    ${formattedContent}
                </div>
            </div>
            
            <div class="comments-section">
                <h5>рџ’¬ РљРѕРјРјРµРЅС‚Р°СЂРёРё (${getComments(article.id).length})</h5>
                <div class="comments-list" id="commentsList">
                    ${renderComments(article.id)}
                </div>
                <div class="comment-input-area">
                    <textarea id="commentText" class="form-control" rows="2" placeholder="РќР°РїРёСЃР°С‚СЊ РєРѕРјРјРµРЅС‚Р°СЂРёР№..."></textarea>
                    <button id="submitCommentBtn" class="btn btn-success">РћС‚РїСЂР°РІРёС‚СЊ</button>
                </div>
            </div>
        </div>
    `;
    
    const modalElement = document.getElementById('articleModal');
    if (modalElement) {
        const modal = new (window as any).bootstrap.Modal(modalElement);
        modal.show();
        
        const saveBtn = document.getElementById('saveArticleModalBtn');
        if (saveBtn) {
            const newSaveBtn = saveBtn.cloneNode(true);
            saveBtn.parentNode?.replaceChild(newSaveBtn, saveBtn);
            
            const newBtnElement = newSaveBtn as HTMLElement;
            const isSaved = hasUserSaved(article.id);
            newBtnElement.textContent = isSaved ? 'в­ђ РЎРѕС…СЂР°РЅРµРЅРѕ' : 'в† РЎРѕС…СЂР°РЅРёС‚СЊ';
            if (isSaved) {
                newBtnElement.classList.add('saved-active');
            } else {
                newBtnElement.classList.remove('saved-active');
            }
            
            newBtnElement.addEventListener('click', () => {
                if (hasUserSaved(article.id)) {
                    removeSavedArticle(article.id);
                    newBtnElement.textContent = 'в† РЎРѕС…СЂР°РЅРёС‚СЊ';
                    newBtnElement.classList.remove('saved-active');
                    alert('РЎС‚Р°С‚СЊСЏ СѓРґР°Р»РµРЅР° РёР· СЃРѕС…СЂР°РЅС‘РЅРЅС‹С…');
                } else {
                    saveArticle(article.id);
                    newBtnElement.textContent = 'в­ђ РЎРѕС…СЂР°РЅРµРЅРѕ';
                    newBtnElement.classList.add('saved-active');
                }
            });
        }
        
        setTimeout(() => {
            const submitBtn = document.getElementById('submitCommentBtn');
            if (submitBtn) {
                const newSubmitBtn = submitBtn.cloneNode(true);
                submitBtn.parentNode?.replaceChild(newSubmitBtn, submitBtn);
                (newSubmitBtn as HTMLElement).addEventListener('click', () => {
                    const commentText = document.getElementById('commentText') as HTMLTextAreaElement;
                    if (commentText && addComment(article.id, commentText.value)) {
                        commentText.value = '';
                        const commentsList = document.getElementById('commentsList');
                        if (commentsList) {
                            commentsList.innerHTML = renderComments(article.id);
                            const commentsCount = document.querySelector('.comments-section h5');
                            if (commentsCount) {
                                commentsCount.textContent = `рџ’¬ РљРѕРјРјРµРЅС‚Р°СЂРёРё (${getComments(article.id).length})`;
                            }
                        }
                    }
                });
            }
        }, 100);
    }
}

// ==================== Р›РР§РќР«Р™ РљРђР‘РРќР•Рў ====================

