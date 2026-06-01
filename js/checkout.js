
let currentStep = 1;
let selectedPayment = 'card';
let selectedInstallment = 1;
let couponApplied = false;
let checkoutTotal = 0;
let checkoutItems = [];

function loadCheckout() {
    const savedCart = JSON.parse(localStorage.getItem('ebilet_cart') || '[]');
    checkoutItems = savedCart;
    if (checkoutItems.length === 0) {
        const el = document.getElementById('orderItems');
        if (el) {
            el.innerHTML = '<p class="muted" style="padding:16px;text-align:center;">Sepetiniz boş. Önce etkinlik seçin.</p>';
        }
        updateStepperUI(1);
        return;
    }
    renderOrderSummary(checkoutItems);
    updateStepperUI(1);
}

function renderOrderSummary(items) {
    const el = document.getElementById('orderItems');
    if (!el) return;
    el.innerHTML = items.map(item => `
        <div class="co-order-item">
            <div class="co-oi-icon">${cartItemIcon(item)}</div>
            <div class="co-oi-info"><h4>${item.title}</h4><p>${item.type} • ${item.quantity} Adet</p></div>
            <div class="co-oi-price">${formatPrice(item.totalPrice)}</div>
        </div>
    `).join('');

    const countEl = document.getElementById('cartItemCount');
    if (countEl) countEl.textContent = `${items.length} ürün`;

    const subtotal = items.reduce((sum, item) => sum + item.totalPrice, 0);
    const serviceFee = Math.round(subtotal * 0.05);
    checkoutTotal = subtotal + serviceFee;

    const sub = document.getElementById('subtotal');
    const fee = document.getElementById('serviceFee');
    const tot = document.getElementById('orderTotal');
    if (sub) sub.textContent = formatPrice(subtotal);
    if (fee) fee.textContent = formatPrice(serviceFee);
    if (tot) tot.textContent = formatPrice(checkoutTotal);

    updateInstallments(checkoutTotal);
}

function updateInstallments(total) {
    const el1 = document.getElementById('inst1');
    const el3 = document.getElementById('inst3');
    const el6 = document.getElementById('inst6');
    const el9 = document.getElementById('inst9');
    if (el1) el1.textContent = formatPrice(total);
    if (el3) el3.textContent = `${formatPrice(Math.round(total / 3))} x 3`;
    if (el6) el6.textContent = `${formatPrice(Math.round(total / 6))} x 6`;
    if (el9) el9.textContent = `${formatPrice(Math.round(total / 9))} x 9`;
}

function selectPayment(el, method) {
    document.querySelectorAll('.co-pay-method').forEach(m => m.classList.remove('selected'));
    el.classList.add('selected');
    selectedPayment = method;

    const cf = document.getElementById('cardForm');
    const cp = document.getElementById('cardPayment');
    const tf = document.getElementById('transferForm');
    const mf = document.getElementById('mobileForm');
    if (cf) cf.style.display = method === 'card' ? 'block' : 'none';
    if (cp) cp.style.display = method === 'card' ? 'block' : 'none';
    if (tf) tf.style.display = method === 'transfer' ? 'block' : 'none';
    if (mf) mf.style.display = method === 'mobile' ? 'block' : 'none';
}

function selectInstallment(el, count) {
    document.querySelectorAll('.co-inst-opt').forEach(o => o.classList.remove('selected'));
    el.classList.add('selected');
    selectedInstallment = count;
}

function updateCardPreview() {
    const name = document.getElementById('cardName');
    const number = document.getElementById('cardNumber');
    const expiry = document.getElementById('cardExpiry');
    const nd = document.getElementById('cardNameDisplay');
    const nnd = document.getElementById('cardNumberDisplay');
    const ed = document.getElementById('cardExpiryDisplay');

    if (nd) nd.textContent = (name?.value || 'AD SOYAD').toUpperCase();
    if (nnd) nnd.textContent = number?.value || '•••• •••• •••• ••••';
    if (ed) ed.textContent = expiry?.value || 'MM/YY';
}

function formatCardNumber(input) {
    let v = input.value.replace(/\D/g, '');
    v = v.replace(/(.{4})/g, '$1 ').trim();
    input.value = v;
}

function formatExpiry(input) {
    let v = input.value.replace(/\D/g, '');
    if (v.length >= 2) v = v.substring(0, 2) + '/' + v.substring(2);
    input.value = v;
}

function applyCoupon() {
    const code = document.getElementById('couponCode')?.value.trim().toUpperCase();
    if (code === 'HOSGELDIN') {
        if (couponApplied) { showToast('Bu kupon zaten uygulanmış!', 'error'); return; }
        couponApplied = true;
        const discount = Math.round(checkoutTotal * 0.1);
        checkoutTotal -= discount;

        const dr = document.getElementById('discountRow');
        const da = document.getElementById('discountAmount');
        const ot = document.getElementById('orderTotal');
        if (dr) dr.style.display = 'flex';
        if (da) da.textContent = `-${formatPrice(discount)}`;
        if (ot) ot.textContent = formatPrice(checkoutTotal);

        updateInstallments(checkoutTotal);
        showToast('Kupon uygulandı! %10 indirim kazandınız', 'success');
    } else {
        showToast('Geçersiz kupon kodu!', 'error');
    }
}

function hashSeed(str) {
    let h = 0;
    for (let i = 0; i < str.length; i++) {
        h = ((h << 5) - h) + str.charCodeAt(i);
        h |= 0;
    }
    return Math.abs(h);
}

function generateQrGrid(seed, size = 11) {
    const base = hashSeed(String(seed));
    let html = '';
    for (let row = 0; row < size; row++) {
        for (let col = 0; col < size; col++) {
            const corner =
                (row < 3 && col < 3) ||
                (row < 3 && col >= size - 3) ||
                (row >= size - 3 && col < 3);
            const finder = corner && (
                row === 0 || row === 2 || col === 0 || col === 2 ||
                (row >= size - 3 && (row === size - 3 || row === size - 1 || col === 0 || col === 2)) ||
                (col >= size - 3 && (col === size - 3 || col === size - 1 || row === 0 || row === 2))
            );
            const innerCorner = corner && row === 1 && (
                (col === 1) ||
                (col === size - 2 && row < 3) ||
                (col === 1 && row >= size - 3)
            );
            const pseudo = (base + row * 17 + col * 31) % 5;
            const on = finder || innerCorner || pseudo > 1;
            html += `<span class="${on ? 'qr-on' : 'qr-off'}"></span>`;
        }
    }
    return html;
}

function renderBarcode(orderNum) {
    const el = document.getElementById('barcodeLines');
    if (!el) return;
    const seed = hashSeed(orderNum);
    el.innerHTML = Array.from({ length: 42 }, (_, i) => {
        const h = 60 + ((seed + i * 7) % 40);
        const w = ((seed + i * 3) % 3) + 1;
        return `<span style="height:${h}%;width:${w}px"></span>`;
    }).join('');
}

function renderSuccessTickets(orderNum) {
    const fn = document.getElementById('firstName')?.value || '';
    const ln = document.getElementById('lastName')?.value || '';
    const holder = `${fn} ${ln}`.trim();
    const payLabel = selectedPayment === 'card' ? 'Kredi Kartı'
        : selectedPayment === 'transfer' ? 'Havale/EFT' : 'Mobil Ödeme';
    const today = new Date().toLocaleDateString('tr-TR', {
        day: 'numeric', month: 'long', year: 'numeric'
    });

    const wrap = document.getElementById('successTickets');
    if (!wrap) return;

    wrap.innerHTML = checkoutItems.map((item, i) => {
        const ticketId = `${orderNum}-${String(i + 1).padStart(2, '0')}`;
        return `
            <div class="eb-ticket" style="animation-delay:${i * 0.12}s">
                <div class="eb-ticket-top">
                    <div class="eb-ticket-brand">
                        ${catIcon(item.category, 'fi-icon')}
                        <span>e<span class="logo-accent">Bilet</span></span>
                    </div>
                    <span class="eb-ticket-type">${item.type}</span>
                </div>
                <h3 class="eb-ticket-title">${item.title}</h3>
                <div class="eb-ticket-meta">
                    <span>${appIcon('calendar', 'fi-icon fi-inline')} ${item.date || today}</span>
                    <span>${appIcon('ticket', 'fi-icon fi-inline')} ${item.quantity} Adet</span>
                </div>
                <div class="eb-ticket-bottom">
                    <div class="eb-ticket-info">
                        <div class="eb-ticket-field">
                            <span class="eb-tf-label">Bilet Sahibi</span>
                            <span class="eb-tf-value">${holder}</span>
                        </div>
                        <div class="eb-ticket-field">
                            <span class="eb-tf-label">Bilet No</span>
                            <span class="eb-tf-value">${ticketId}</span>
                        </div>
                        <div class="eb-ticket-field">
                            <span class="eb-tf-label">Tutar</span>
                            <span class="eb-tf-value">${formatPrice(item.totalPrice)}</span>
                        </div>
                    </div>
                    <div class="eb-ticket-qr">
                        <div class="eb-qr-grid">${generateQrGrid(ticketId, 9)}</div>
                    </div>
                </div>
                <div class="eb-ticket-footer">
                    <span>${payLabel}</span>
                    <span>${today}</span>
                </div>
                <div class="eb-ticket-notch eb-notch-left"></div>
                <div class="eb-ticket-notch eb-notch-right"></div>
            </div>
        `;
    }).join('');

    const qrMain = document.getElementById('qrCodeMain');
    if (qrMain) qrMain.innerHTML = generateQrGrid(orderNum, 13);

    const barcodeNum = document.getElementById('coBarcodeNum');
    if (barcodeNum) barcodeNum.textContent = orderNum;

    renderBarcode(orderNum);
}

function completePayment() {
    const orderNum = 'EB-' + Math.floor(100000 + Math.random() * 900000);
    const user = typeof getCurrentUser === 'function' ? getCurrentUser() : null;

    if (user && typeof saveUserOrder === 'function' && checkoutItems.length) {
        saveUserOrder(user.id, orderNum, checkoutItems, checkoutTotal);
    }

    const on = document.getElementById('orderNumber');
    if (on) on.textContent = orderNum;

    const email = document.getElementById('email');
    const ce = document.getElementById('confirmEmail');
    if (ce && email) ce.textContent = email.value;

    renderSuccessTickets(orderNum);
    localStorage.removeItem('ebilet_cart');
    if (typeof updateCartUI === 'function') updateCartUI();
}

function updateStepperUI(step) {
    document.querySelectorAll('.co-step').forEach(el => {
        const s = parseInt(el.dataset.step, 10);
        el.classList.remove('active', 'completed');
        if (s < step) el.classList.add('completed');
        if (s === step) el.classList.add('active');
    });

    const fill1 = document.getElementById('stepFill1');
    const fill2 = document.getElementById('stepFill2');
    if (fill1) fill1.style.width = step >= 2 ? '100%' : '0%';
    if (fill2) fill2.style.width = step >= 3 ? '100%' : '0%';
}

function slideToStep(step) {
    const track = document.getElementById('stepsTrack');
    if (!track) return;

    track.classList.add('is-sliding');
    track.style.transform = `translateX(-${(step - 1) * 100}%)`;

    window.setTimeout(() => track.classList.remove('is-sliding'), 480);
}

function goToStep(step) {
    if (step === currentStep) return;

    if (step > currentStep + 1) step = currentStep + 1;

    if (step === 2 && currentStep === 1) {
        const fields = ['firstName', 'lastName', 'email', 'phone', 'tcNo'];
        for (const f of fields) {
            const el = document.getElementById(f);
            if (el && !el.value.trim()) {
                showToast('Lütfen tüm alanları doldurun!', 'error');
                return;
            }
        }
    }

    if (step === 3 && currentStep === 2) {
        if (selectedPayment === 'card') {
            const cardFields = ['cardName', 'cardNumber', 'cardExpiry', 'cardCVV'];
            for (const f of cardFields) {
                const el = document.getElementById(f);
                if (el && !el.value.trim()) {
                    showToast('Lütfen kart bilgilerini doldurun!', 'error');
                    return;
                }
            }
        }
        completePayment();
    }

    if (step === 3 && currentStep !== 2) return;

    slideToStep(step);
    updateStepperUI(step);

    const layout = document.querySelector('.checkout-layout');
    const successBody = document.getElementById('successBody');

    if (step === 3) {
        layout?.classList.add('co-layout-success');
        window.setTimeout(() => successBody?.classList.add('co-success-visible'), 350);
        showToast('Ödeme başarıyla tamamlandı!', 'success');
    } else {
        layout?.classList.remove('co-layout-success');
        successBody?.classList.remove('co-success-visible');
    }

    currentStep = step;
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function copyIban() {
    const iban = 'TR00 0000 0000 0000 0000 0000 00';
    navigator.clipboard.writeText(iban).then(() => {
        showToast('IBAN kopyalandı!', 'success');
    });
}

function selectOperator(el) {
    document.querySelectorAll('.co-operator').forEach(o => o.classList.remove('selected'));
    el.classList.add('selected');
}
