document.addEventListener("DOMContentLoaded", function () {
    // ==========================================
    // 1. LẤY DỮ LIỆU TỪ TRANG NAPGAME (Nếu có)
    // ==========================================
    const urlParams = new URLSearchParams(window.location.search);
    const selectedGame = urlParams.get("game");

    if (selectedGame) {
        console.log("Game được chọn từ trang trước:", selectedGame);
        // Bạn có thể dùng tên game này để thay đổi Banner hoặc Breadcrumb nếu muốn
    }

    // ==========================================
    // 2. XỬ LÝ CHỌN HÌNH THỨC NẠP
    // ==========================================
    const paymentCards = document.querySelectorAll(".payment-card");
    let selectedPaymentMethod = "Thanh toán trực tiếp"; // Mặc định

    paymentCards.forEach((card) => {
        card.addEventListener("click", function () {
            // Xóa class active ở tất cả thẻ
            paymentCards.forEach((c) => c.classList.remove("active"));

            // Thêm class active cho thẻ được click
            this.classList.add("active");

            // Lấy tên hình thức nạp vừa chọn
            const paymentName = this.querySelector("span").innerText.replace("\n", " ");
            selectedPaymentMethod = paymentName;

            console.log("Hình thức nạp đã chọn:", selectedPaymentMethod);
        });
    });

    // ==========================================
    // 3. XỬ LÝ MUA GÓI NẠP (CLICK NÚT GIÁ TIỀN)
    // ==========================================
    const buyButtons = document.querySelectorAll(".btn-buy");

    buyButtons.forEach((btn) => {
        btn.addEventListener("click", function () {
            // Lấy gói nạp tương ứng trong card
            const packageCard = this.closest(".package-card");
            const coinAmount = packageCard.querySelector(".coin-amount").innerText;
            const price = this.innerText;

            // Xác nhận giao dịch (Có thể thay bằng Modal Bootstrap)
            const confirmMessage = `XÁC NHẬN GIAO DỊCH:\n` +
                `- Gói nạp: ${coinAmount}\n` +
                `- Giá tiền: ${price}\n` +
                `- Hình thức: ${selectedPaymentMethod}\n\n` +
                `Bạn có muốn tiếp tục thanh toán?`;

            if (confirm(confirmMessage)) {
                alert(`Đang chuyển hướng đến cổng thanh toán ${selectedPaymentMethod}...`);
                // Tại đây bạn kết nối API thanh toán thực tế
            }
        });
    });

    // ==========================================
    // 4. SỰ KIỆN NÚT NẠP GAME TRÊN HEADER / BREADCRUMB
    // ==========================================
    // Giúp người dùng click quay lại trang Napgame.html dễ dàng
    const backToNapGameLinks = document.querySelectorAll('a[href="#"]');
    backToNapGameLinks.forEach((link) => {
        if (link.innerText.trim() === "Nạp Game" || link.innerText.trim() === "Trò Chơi") {
            link.setAttribute("href", "Napgame.html");
        }
    });
});