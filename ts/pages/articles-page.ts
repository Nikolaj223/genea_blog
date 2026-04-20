// Page source: articles page.

function renderArticlesPage() {
    const container = document.getElementById('articlesContent');
    if (!container) return;
    
    const html = `
        <div class="page-header">
            <h1>рџ“љ Р’СЃРµ СЃС‚Р°С‚СЊРё</h1>
            <p class="page-subtitle">РџРѕРґР±РѕСЂРєР° РјР°С‚РµСЂРёР°Р»РѕРІ РїРѕ РіРµРЅРµР°Р»РѕРіРёРё</p>
        </div>
        
        <div class="search-wrapper">
            <input type="text" id="searchInput" class="search-input" placeholder="рџ”Ќ РџРѕРёСЃРє СЃС‚Р°С‚РµР№ РїРѕ РЅР°Р·РІР°РЅРёСЋ...">
        </div>
        
        <div id="articlesContainer">
            <p class="text-center">Р—Р°РіСЂСѓР·РєР° СЃС‚Р°С‚РµР№...</p>
        </div>
    `;
    
    container.innerHTML = html;
    displayArticles();
    
    const searchInput = document.getElementById('searchInput');
    if (searchInput) {
        searchInput.addEventListener('input', searchArticles);
    }
}

