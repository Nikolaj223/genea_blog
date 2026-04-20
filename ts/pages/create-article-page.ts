// Page source: create article page.

function renderCreateArticlePage() {
    const container = document.getElementById('createArticleContent');
    if (!container) return;
    
    const html = `
        <div class="row">
            <div class="col-md-8 mx-auto">
                <div class="auth-form" style="margin-top: 20px;">
                    <h3>вњЌпёЏ РЎРѕР·РґР°РЅРёРµ РЅРѕРІРѕР№ СЃС‚Р°С‚СЊРё</h3>
                    <form id="createArticleForm">
                        <div class="mb-3">
                            <label for="title" class="form-label">РќР°Р·РІР°РЅРёРµ СЃС‚Р°С‚СЊРё *</label>
                            <input type="text" class="form-control" id="title" required>
                        </div>
                        
                        <div class="mb-3">
                            <label for="category" class="form-label">РљР°С‚РµРіРѕСЂРёСЏ *</label>
                            <select class="form-select" id="category" required>
                                <option value="">Р’С‹Р±РµСЂРёС‚Рµ РєР°С‚РµРіРѕСЂРёСЋ</option>
                                <option value="РњРµС‚РѕРґРёРєР° РїРѕРёСЃРєР°">РњРµС‚РѕРґРёРєР° РїРѕРёСЃРєР°</option>
                                <option value="Р Р°Р±РѕС‚Р° СЃ Р°СЂС…РёРІР°РјРё">Р Р°Р±РѕС‚Р° СЃ Р°СЂС…РёРІР°РјРё</option>
                                <option value="Р”РќРљ-РіРµРЅРµР°Р»РѕРіРёСЏ">Р”РќРљ-РіРµРЅРµР°Р»РѕРіРёСЏ</option>
                                <option value="РСЃС‚РѕСЂРёСЏ С„Р°РјРёР»РёР№">РСЃС‚РѕСЂРёСЏ С„Р°РјРёР»РёР№</option>
                                <option value="РРЅСЃС‚СЂСѓРјРµРЅС‚С‹ Рё СЃРµСЂРІРёСЃС‹">РРЅСЃС‚СЂСѓРјРµРЅС‚С‹ Рё СЃРµСЂРІРёСЃС‹</option>
                                <option value="РРЅС‚РµСЂРІСЊСЋ">РРЅС‚РµСЂРІСЊСЋ</option>
                            </select>
                        </div>
                        
                        <div class="mb-3">
                            <label for="shortDesc" class="form-label">РљСЂР°С‚РєРѕРµ РѕРїРёСЃР°РЅРёРµ *</label>
                            <textarea class="form-control" id="shortDesc" rows="3" placeholder="РљСЂР°С‚РєРѕРµ РѕРїРёСЃР°РЅРёРµ СЃС‚Р°С‚СЊРё (РґРѕ 200 СЃРёРјРІРѕР»РѕРІ)" required></textarea>
                        </div>
                        
                        <div class="mb-3">
                            <label for="content" class="form-label">РџРѕР»РЅС‹Р№ С‚РµРєСЃС‚ СЃС‚Р°С‚СЊРё *</label>
                            <textarea class="form-control" id="content" rows="10" placeholder="РџРѕР»РЅС‹Р№ С‚РµРєСЃС‚ СЃС‚Р°С‚СЊРё..." required></textarea>
                        </div>
                        
                        <div class="mb-3">
                            <label for="imageUrl" class="form-label">РЎСЃС‹Р»РєР° РЅР° РєР°СЂС‚РёРЅРєСѓ (РЅРµРѕР±СЏР·Р°С‚РµР»СЊРЅРѕ)</label>
                            <input type="text" class="form-control" id="imageUrl" placeholder="https://... РёР»Рё images/РІР°С€Р°_РєР°СЂС‚РёРЅРєР°.jpg">
                        </div>
                        
                        <button type="submit" class="btn btn-success w-100">РћРїСѓР±Р»РёРєРѕРІР°С‚СЊ СЃС‚Р°С‚СЊСЋ</button>
                    </form>
                    <div id="message" class="mt-3"></div>
                </div>
                <div class="text-center mt-3 mb-5">
                    <a href="profile.html" class="btn btn-outline-secondary">в†ђ РќР°Р·Р°Рґ РІ РїСЂРѕС„РёР»СЊ</a>
                </div>
            </div>
        </div>
    `;
    
    container.innerHTML = html;
    setupCreateArticle();
}

// ==================== РќРђР’РР“РђР¦РРЇ ====================

