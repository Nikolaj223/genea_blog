// Source module: presentational helpers and XSS protection.

function getImageForArticle(title: string): string {
    const t = title.toLowerCase();
    
    if (t.includes('СЃ С‡РµРіРѕ РЅР°С‡Р°С‚СЊ') || t.includes('РїРѕРёСЃРє')) return 'images/poisk.jpg';
    if (t.includes('С‚СѓРїРёРє')) return 'images/tupik.jpg';
    if (t.includes('РєСЂРµСЃС‚СЊСЏРЅ')) return 'images/krest.jpg';
    if (t.includes('РґРІРѕСЂСЏРЅ')) return 'images/dvor.jpg';
    if (t.includes('Р°СЂС…РёРІ')) return 'images/archive.jpg';
    if (t.includes('РјРµС‚СЂРёС‡РµСЃРє')) return 'images/metr.jpg';
    if (t.includes('РґРЅРє')) return 'images/dnk.jpg';
    if (t.includes('С„Р°РјРёР»')) return 'images/familii.jpg';
    if (t.includes('СЃРµСЂРІРёСЃ') || t.includes('РѕРЅР»Р°Р№РЅ')) return 'images/servis.jpg';
    if (t.includes('СЃРёСЃС‚РµРјР°С‚РёР·Р°С†')) return 'images/sistem.jpg';
    if (t.includes('СЌРєСЃРїРµРґРёС†')) return 'images/exped.jpg';
    if (t.includes('СЃРѕС†СЃРµС‚')) return 'images/social.jpg';
    if (t.includes('С…СЂР°РЅРµРЅ')) return 'images/storage.jpg';
    if (t.includes('РґСЂРµРІРѕ')) return 'images/drevo.jpg';
    if (t.includes('РёРЅС‚РµСЂРІСЊСЋ') || t.includes('РѕС€РёР±Рє')) return 'images/inter.jpg';
    
    return 'images/mainn.jpg';
}

// ==================== Р—РђР©РРўРђ РћРў XSS ====================

function escapeHtml(str: string): string {
    return str
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

// ==================== Р РђР‘РћРўРђ РЎ РџРћР›Р¬Р—РћР’РђРўР•Р›РЇРњР ====================

