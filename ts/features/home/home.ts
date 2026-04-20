// Source module: home page metrics and featured content.

async function loadHomePageData() {
    const articles = await getAllArticles();
    const users = getUsers();
    
    let totalLikes = 0;
    for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && key.startsWith('likes_')) {
            totalLikes += parseInt(localStorage.getItem(key) || '0');
        }
    }
    
    let totalComments = 0;
    for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && key.startsWith('comments_')) {
            const comments = JSON.parse(localStorage.getItem(key) || '[]');
            totalComments += comments.length;
        }
    }
    
    const totalArticlesSpan = document.getElementById('totalArticles');
    const totalUsersSpan = document.getElementById('totalUsers');
    const totalLikesSpan = document.getElementById('totalLikes');
    const totalCommentsSpan = document.getElementById('totalComments');
    
    if (totalArticlesSpan) totalArticlesSpan.textContent = articles.length.toString();
    if (totalUsersSpan) totalUsersSpan.textContent = users.length.toString();
    if (totalLikesSpan) totalLikesSpan.textContent = totalLikes.toString();
    if (totalCommentsSpan) totalCommentsSpan.textContent = totalComments.toString();
    
    const articlesWithLikes = articles.map(article => ({
        ...article,
        likes: getLikes(article.id)
    }));
    const topArticles = articlesWithLikes.sort((a, b) => b.likes - a.likes).slice(0, 3);
    
    const topContainer = document.getElementById('topArticlesContainer');
    if (topContainer) {
        if (topArticles.length === 0) {
            topContainer.innerHTML = '<p class="text-center">РџРѕРєР° РЅРµС‚ СЃС‚Р°С‚РµР№</p>';
        } else {
            topContainer.innerHTML = topArticles.map((article, index) => {
                const ranks = ['рџҐ‡', 'рџҐ€', 'рџҐ‰'];
                const rankText = ranks[index] || `${index + 1}`;
                return `
                    <div class="top-article-card" data-id="${article.id}">
                        <div class="top-article-image">
                            <img src="${getImageForArticle(article.title)}" alt="${escapeHtml(article.title)}" onerror="this.src='https://placehold.co/400x200?text=Genealogy'">
                        </div>
                        <div class="top-article-content">
                            <h3>${escapeHtml(article.title)}</h3>
                            <div class="top-article-meta">
                                <span class="top-article-rank">${rankText} РјРµСЃС‚Рѕ</span>
                                <span class="top-article-likes">вќ¤пёЏ ${article.likes}</span>
                            </div>
                        </div>
                    </div>
                `;
            }).join('');
            
            document.querySelectorAll('.top-article-card').forEach(card => {
                card.addEventListener('click', () => {
                    const id = card.getAttribute('data-id');
                    if (id) showArticle(Number(id));
                });
            });
        }
    }
    
    const facts = [
        'РЎР»РѕРІРѕ В«РіРµРЅРµР°Р»РѕРіРёСЏВ» РїСЂРѕРёСЃС…РѕРґРёС‚ РѕС‚ РіСЂРµС‡РµСЃРєРёС… СЃР»РѕРІ В«ОіОµОЅОµО¬В» (СЂРѕРґ) Рё В«О»ПЊОіОїП‚В» (Р·РЅР°РЅРёРµ).',
        'РЎР°РјРѕРµ Р±РѕР»СЊС€РѕРµ РіРµРЅРµР°Р»РѕРіРёС‡РµСЃРєРѕРµ РґСЂРµРІРѕ РІ РјРёСЂРµ РїСЂРёРЅР°РґР»РµР¶РёС‚ РєРёС‚Р°Р№СЃРєРѕРјСѓ С„РёР»РѕСЃРѕС„Сѓ РљРѕРЅС„СѓС†РёСЋ вЂ” РѕРЅРѕ РЅР°СЃС‡РёС‚С‹РІР°РµС‚ 86 РїРѕРєРѕР»РµРЅРёР№ Рё Р±РѕР»РµРµ 2 РјРёР»Р»РёРѕРЅРѕРІ РїРѕС‚РѕРјРєРѕРІ.',
        'Р’ СЃСЂРµРґРЅРёРµ РІРµРєР° РіРµРЅРµР°Р»РѕРіРёРµР№ Р·Р°РЅРёРјР°Р»РёСЃСЊ С‚РѕР»СЊРєРѕ РґРІРѕСЂСЏРЅРµ вЂ” СЌС‚Рѕ Р±С‹Р»Рѕ РЅСѓР¶РЅРѕ РґР»СЏ РїРѕРґС‚РІРµСЂР¶РґРµРЅРёСЏ РїСЂР°РІ РЅР° С‚РёС‚СѓР» Рё Р·РµРјР»Рё.',
        'РџРµСЂРІС‹Рµ РјРµС‚СЂРёС‡РµСЃРєРёРµ РєРЅРёРіРё РІ Р РѕСЃСЃРёРё РїРѕСЏРІРёР»РёСЃСЊ РІ 1722 РіРѕРґСѓ РїРѕ СѓРєР°Р·Сѓ РџРµС‚СЂР° I.',
        'РЎР°РјР°СЏ СЂР°СЃРїСЂРѕСЃС‚СЂР°РЅС‘РЅРЅР°СЏ С„Р°РјРёР»РёСЏ РІ Р РѕСЃСЃРёРё вЂ” РРІР°РЅРѕРІ. Р’ РјРёСЂРµ вЂ” Р›Рё (Р±РѕР»РµРµ 100 РјРёР»Р»РёРѕРЅРѕРІ РЅРѕСЃРёС‚РµР»РµР№).',
        'Р”Рѕ 1918 РіРѕРґР° РІ Р РѕСЃСЃРёРё РёСЃРїРѕР»СЊР·РѕРІР°Р»Р°СЃСЊ РґСЂСѓРіР°СЏ РѕСЂС„РѕРіСЂР°С„РёСЏ вЂ” Р±СѓРєРІС‹ В«СЈВ», В«СіВ», В«С–В» Р±С‹Р»Рё РІ Р°Р»С„Р°РІРёС‚Рµ.',
        'Р РµРІРёР·СЃРєРёРµ СЃРєР°Р·РєРё (РїРѕРґСѓС€РЅС‹Рµ РїРµСЂРµРїРёСЃРё) РїСЂРѕРІРѕРґРёР»РёСЃСЊ РІ Р РѕСЃСЃРёРё СЃ 1719 РїРѕ 1858 РіРѕРґ, РІСЃРµРіРѕ Р±С‹Р»Рѕ 10 СЂРµРІРёР·РёР№.',
        'Р”РќРљ-РіРµРЅРµР°Р»РѕРіРёСЏ РїРѕСЏРІРёР»Р°СЃСЊ С‚РѕР»СЊРєРѕ РІ РєРѕРЅС†Рµ XX РІРµРєР°, РЅРѕ СѓР¶Рµ РїРѕРјРѕРіР»Р° РЅР°Р№С‚Рё С‚С‹СЃСЏС‡Рё РїРѕС‚РµСЂСЏРЅРЅС‹С… СЂРѕРґСЃС‚РІРµРЅРЅРёРєРѕРІ.',
        'Р’ РёСЃР»Р°РЅРґСЃРєРѕР№ РєСѓР»СЊС‚СѓСЂРµ СЃСѓС‰РµСЃС‚РІСѓРµС‚ РїСЂРёР»РѕР¶РµРЅРёРµ, РєРѕС‚РѕСЂРѕРµ РїРѕР·РІРѕР»СЏРµС‚ РїСЂРѕРІРµСЂРёС‚СЊ, РЅРµ СЏРІР»СЏСЋС‚СЃСЏ Р»Рё Р»СЋРґРё СЂРѕРґСЃС‚РІРµРЅРЅРёРєР°РјРё, РїРµСЂРµРґ СЃРІРёРґР°РЅРёРµРј.',
        'РЎР°РјС‹Р№ СЃС‚Р°СЂС‹Р№ РґРѕРєСѓРјРµРЅС‚, РєРѕС‚РѕСЂС‹Р№ РїРѕРјРѕРіР°РµС‚ РіРµРЅРµР°Р»РѕРіР°Рј, вЂ” СЌС‚Рѕ В«РљРЅРёРіР° РЎС‚СЂР°С€РЅРѕРіРѕ СЃСѓРґР°В» 1086 РіРѕРґР° РІ РђРЅРіР»РёРё.'
    ];
    
    const randomFact = facts[Math.floor(Math.random() * facts.length)];
    const factCard = document.getElementById('randomFact');
    if (factCard) {
        factCard.innerHTML = `<p>вњЁ ${randomFact}</p>`;
    }
}

// ==================== Р Р•РќР”Р•Р Р« РЎРўР РђРќРР¦ ====================

