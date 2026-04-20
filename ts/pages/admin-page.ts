// Page source: admin page.

function renderAdminPage() {
    const container = document.getElementById('adminContent');
    if (!container) return;

    container.innerHTML = '<p class="text-center">Загрузка панели администратора...</p>';
    void renderAdminDashboard();
}
