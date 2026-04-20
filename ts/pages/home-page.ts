// Page source: home page.

function renderHomePage() {
    const container = document.getElementById('mainContent');
    if (!container) return;
    
    const html = `
        <section class="about-section">
            <h2>рџ“– Рћ РїСЂРѕРµРєС‚Рµ</h2>
            <p>GeneaBlog вЂ” СЌС‚Рѕ Р±Р»РѕРі РґР»СЏ С‚РµС…, РєС‚Рѕ С…РѕС‡РµС‚ СѓР·РЅР°С‚СЊ РёСЃС‚РѕСЂРёСЋ СЃРІРѕРµР№ СЃРµРјСЊРё, РЅР°СѓС‡РёС‚СЊСЃСЏ СЂР°Р±РѕС‚Р°С‚СЊ СЃ Р°СЂС…РёРІР°РјРё Рё РЅР°Р№С‚Рё СЃРІРѕРёС… РїСЂРµРґРєРѕРІ. Р—РґРµСЃСЊ С‚С‹ РЅР°Р№РґРµС€СЊ РїРѕР»РµР·РЅС‹Рµ СЃС‚Р°С‚СЊРё, РјРµС‚РѕРґРёС‡РєРё Рё СЃРѕРІРµС‚С‹ РѕС‚ РѕРїС‹С‚РЅС‹С… РіРµРЅРµР°Р»РѕРіРѕРІ.</p>
            <p>РњС‹ РїРѕРјРѕРіР°РµРј РЅР°С‡РёРЅР°СЋС‰РёРј РёСЃСЃР»РµРґРѕРІР°С‚РµР»СЏРј СЃРґРµР»Р°С‚СЊ РїРµСЂРІС‹Рµ С€Р°РіРё РІ СѓРІР»РµРєР°С‚РµР»СЊРЅРѕРј РјРёСЂРµ РіРµРЅРµР°Р»РѕРіРёРё.</p>
        </section>

        <div class="stats-site">
            <div class="stats-grid">
                <div class="stat-card">
                    <div class="stat-icon">рџ“љ</div>
                    <div class="stat-number" id="totalArticles">0</div>
                    <div class="stat-label">СЃС‚Р°С‚РµР№</div>
                </div>
                <div class="stat-card">
                    <div class="stat-icon">рџ‘Ґ</div>
                    <div class="stat-number" id="totalUsers">0</div>
                    <div class="stat-label">РїРѕР»СЊР·РѕРІР°С‚РµР»РµР№</div>
                </div>
                <div class="stat-card">
                    <div class="stat-icon">вќ¤пёЏ</div>
                    <div class="stat-number" id="totalLikes">0</div>
                    <div class="stat-label">Р»Р°Р№РєРѕРІ</div>
                </div>
                <div class="stat-card">
                    <div class="stat-icon">рџ’¬</div>
                    <div class="stat-number" id="totalComments">0</div>
                    <div class="stat-label">РєРѕРјРјРµРЅС‚Р°СЂРёРµРІ</div>
                </div>
            </div>
        </div>

        <section class="top-articles">
            <h2>в­ђ РЎР°РјС‹Рµ РїРѕРїСѓР»СЏСЂРЅС‹Рµ СЃС‚Р°С‚СЊРё</h2>
            <div id="topArticlesContainer" class="top-articles-grid">
                <p class="text-center">Р—Р°РіСЂСѓР·РєР°...</p>
            </div>
        </section>

        <section class="random-fact">
            <h2>рџ’Ў Р—РЅР°РµС‚Рµ Р»Рё РІС‹?</h2>
            <div class="fact-card" id="randomFact">
                <p>Р—Р°РіСЂСѓР·РєР°...</p>
            </div>
        </section>

        <section>
            <h2>рџЏ·пёЏ РљР°С‚РµРіРѕСЂРёРё СЃС‚Р°С‚РµР№</h2>
            <div class="categories-list">
                <span class="category-tag">РњРµС‚РѕРґРёРєР° РїРѕРёСЃРєР°</span>
                <span class="category-tag">Р Р°Р±РѕС‚Р° СЃ Р°СЂС…РёРІР°РјРё</span>
                <span class="category-tag">Р”РќРљ-РіРµРЅРµР°Р»РѕРіРёСЏ</span>
                <span class="category-tag">РСЃС‚РѕСЂРёСЏ С„Р°РјРёР»РёР№</span>
                <span class="category-tag">РРЅСЃС‚СЂСѓРјРµРЅС‚С‹ Рё СЃРµСЂРІРёСЃС‹</span>
                <span class="category-tag">РРЅС‚РµСЂРІСЊСЋ</span>
            </div>
        </section>

        <footer>
            <h3>рџ“¬ РљРѕРЅС‚Р°РєС‚С‹</h3>
            <p>РџРѕ РІРѕРїСЂРѕСЃР°Рј СЃРѕС‚СЂСѓРґРЅРёС‡РµСЃС‚РІР°: <a href="mailto:info@geneablog.ru">info@geneablog.ru</a></p>
            <p>РЎРѕС†СЃРµС‚Рё: Telegram | VK | YouTube</p>
            <p>В© 2026 GeneaBlog. Р’СЃРµ РїСЂР°РІР° Р·Р°С‰РёС‰РµРЅС‹.</p>
        </footer>
    `;
    
    container.innerHTML = html;
    loadHomePageData();
}

