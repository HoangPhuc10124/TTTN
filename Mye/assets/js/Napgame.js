document.addEventListener('DOMContentLoaded', () => {
    // 1. LẤY CÁC PHẦN TỬ CẦN THIẾT
    const searchInput = document.querySelector('.search-box input');
    const filterButtons = document.querySelectorAll('.btn-filter');
    const gameCards = document.querySelectorAll('.game-card');
    const dots = document.querySelectorAll('.dot');

    // 2. CHỨC NĂNG TÌM KIẾM GAME (SEARCH)
    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            const keyword = e.target.value.toLowerCase().trim();

            gameCards.forEach(card => {
                const gameTitle = card.querySelector('.game-title').textContent.toLowerCase();
                const colElement = card.parentElement; // Lấy thẻ div.col chứa card

                if (gameTitle.includes(keyword)) {
                    colElement.style.display = 'block';
                } else {
                    colElement.style.display = 'none';
                }
            });
        });
    }

    // 3. CHỨC NĂNG LỌC THEO THỂ LOẠI (FILTER TAGS)
    filterButtons.forEach(button => {
        button.addEventListener('click', () => {
            // Chuyển class 'active' sang nút được click
            filterButtons.forEach(btn => btn.classList.remove('active'));
            button.classList.add('active');

            // (Có thể mở rộng thêm logic lọc theo category thật khi tích hợp Backend)
            console.log(`Đã chọn bộ lọc: ${button.textContent.trim()}`);
        });
    });

    // 4. CHỨC NĂNG CHUYỂN TRANG NÚT TRÒN (PAGINATION DOTS)
    dots.forEach((dot, index) => {
        dot.addEventListener('click', () => {
            dots.forEach(d => d.classList.remove('active'));
            dot.classList.add('active');
            
            console.log(`Chuyển sang trang: ${index + 1}`);
        });
    });
});