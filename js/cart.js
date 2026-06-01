
function openModal(eventId) {
    window.location.href = `etkinlik.html?id=${eventId}`;
}

function openTicketModal(eventId) {
    currentEvent = events.find(e => e.id === eventId);
    if (!currentEvent) return;

    ticketQty = 1;
    ticketMultiplier = 1;

    document.getElementById('modalTitle').textContent = currentEvent.title;
    document.getElementById('modalSubtitle').innerHTML =
        `${appIcon('calendar', 'fi-icon fi-inline')} ${formatDate(currentEvent.date)} ${currentEvent.time} • ${appIcon('marker', 'fi-icon fi-inline')} ${currentEvent.venue}`;

    document.getElementById('priceStandard').textContent = formatPrice(currentEvent.price);
    document.getElementById('priceVIP').textContent = formatPrice(Math.round(currentEvent.price * 1.5));
    document.getElementById('pricePremium').textContent = formatPrice(Math.round(currentEvent.price * 2.5));

    document.getElementById('qtyDisplay').textContent = '1';

    document.querySelectorAll('.ttype').forEach((t, i) => {
        t.classList.toggle('selected', i === 0);
    });

    updateModalTotal();
    document.getElementById('ticketModal').classList.add('show');
}

function closeModal() {
    const modal = document.getElementById('ticketModal');
    if (modal) modal.classList.remove('show');
}

function selectTicketType(el, multiplier) {
    document.querySelectorAll('.ttype').forEach(t => t.classList.remove('selected'));
    el.classList.add('selected');
    ticketMultiplier = multiplier;
    updateModalTotal();
}

function changeQty(delta) {
    ticketQty = Math.max(1, Math.min(10, ticketQty + delta));
    document.getElementById('qtyDisplay').textContent = ticketQty;
    updateModalTotal();
}

function updateModalTotal() {
    if (!currentEvent) return;
    const total = Math.round(currentEvent.price * ticketMultiplier * ticketQty);
    document.getElementById('modalTotal').textContent = formatPrice(total);
}

function addToCart() {
    if (!currentEvent) return;

    const typeNames = { 1: 'Standart', 1.5: 'VIP', 2.5: 'Premium Loca' };
    const unitPrice = Math.round(currentEvent.price * ticketMultiplier);

    cart.push({
        id: Date.now(),
        eventId: currentEvent.id,
        title: currentEvent.title,
        type: typeNames[ticketMultiplier] || 'Standart',
        quantity: ticketQty,
        unitPrice: unitPrice,
        totalPrice: unitPrice * ticketQty,
        date: formatDate(currentEvent.date),
        eventDate: currentEvent.date,
        venue: currentEvent.venue || '',
        time: currentEvent.time || '',
        day: currentEvent.day || '',
        month: currentEvent.month || '',
        category: currentEvent.category,
    });

    updateCartUI();
    closeModal();
    showToast(`${currentEvent.title} sepete eklendi!`, 'success');
}

function removeFromCart(cartItemId) {
    cart = cart.filter(item => item.id !== cartItemId);
    updateCartUI();
    showToast('Ürün sepetten çıkarıldı', 'error');
}

function updateCartUI() {
    const count = cart.reduce((sum, item) => sum + item.quantity, 0);
    const cartCountEl = document.getElementById('cartCount');
    if (cartCountEl) cartCountEl.textContent = count;

    const cartItemsEl = document.getElementById('cartItems');
    const cartFooterEl = document.getElementById('cartFooter');
    const cartItemCountEl = document.getElementById('cartItemCount');

    if (cartItemCountEl) cartItemCountEl.textContent = `${cart.length} ürün`;

    if (!cartItemsEl) return;

    if (cart.length === 0) {
        cartItemsEl.innerHTML = `
            <div class="cart-empty-state">
                <div class="ces-icon">${appIcon('ticket', 'fi-icon fi-icon-lg')}</div>
                <h3>Sepetiniz Boş</h3>
                <p>Harika etkinlikleri keşfetmeye başlayın!</p>
            </div>
        `;
        if (cartFooterEl) cartFooterEl.style.display = 'none';
    } else {
        cartItemsEl.innerHTML = cart.map(item => `
            <div class="cart-item">
                <div class="ci-icon">${cartItemIcon(item)}</div>
                <div class="ci-details">
                    <h4>${item.title}</h4>
                    <p>${item.type} • ${item.quantity} Adet • ${item.date}</p>
                </div>
                <div class="ci-price">${formatPrice(item.totalPrice)}</div>
                <button class="ci-remove" onclick="removeFromCart(${item.id})">${appIcon('cross', 'fi-icon')}</button>
            </div>
        `).join('');
        if (cartFooterEl) cartFooterEl.style.display = 'block';

        const subtotal = cart.reduce((sum, item) => sum + item.totalPrice, 0);
        const subtotalEl = document.getElementById('cartSubtotal');
        const totalPriceEl = document.getElementById('cartTotalPrice');
        if (subtotalEl) subtotalEl.textContent = formatPrice(subtotal);
        if (totalPriceEl) totalPriceEl.textContent = formatPrice(subtotal);
    }
}

function closeCart() {
    const sidebar = document.getElementById('cartSidebar');
    const overlay = document.getElementById('cartOverlay');
    if (sidebar) sidebar.classList.remove('open');
    if (overlay) overlay.classList.remove('show');
}

function checkout() {
    if (cart.length === 0) return;
    localStorage.setItem('ebilet_cart', JSON.stringify(cart));
    showToast('Ödeme sayfasına yönlendiriliyorsunuz...', 'success');
    setTimeout(() => {
        window.location.href = 'odeme.html';
    }, 1000);
}
