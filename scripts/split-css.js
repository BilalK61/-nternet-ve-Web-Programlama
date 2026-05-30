const fs = require('fs');
const path = require('path');

const cssDir = path.join(__dirname, '..', 'css');
const lines = fs.readFileSync(path.join(cssDir, 'style.css'), 'utf8').split(/\r?\n/);

const sections = [
    { file: 'base.css', start: 6, end: 73 },
    { file: 'header.css', start: 75, end: 281 },
    { file: 'home.css', start: 282, end: 1290 },
    { file: 'footer.css', start: 1291, end: 1371 },
    { file: 'modals.css', start: 1372, end: 1708 },
    { file: 'cart.css', start: 1709, end: 1903 },
    { file: 'components.css', start: 1904, end: 2003 },
    { file: 'checkout.css', start: 2004, end: 3034 },
    { file: 'profile.css', start: 3035, end: 3634 },
];

for (const s of sections) {
    const chunk = lines.slice(s.start - 1, s.end).join('\n') + '\n';
    fs.writeFileSync(path.join(cssDir, s.file), chunk);
}

const checkoutMedia = `
@media (max-width: 1023px) {
    .checkout-layout { grid-template-columns: 1fr; }
    .co-summary-col { position: static; }
}

@media (max-width: 767px) {
    .co-stepper { flex-wrap: nowrap; overflow-x: auto; padding-bottom: 12px; }
    .co-step-track { min-width: 30px; }
    .co-hero-content { flex-direction: column; align-items: flex-start; }
    .co-security-pills { display: none; }
    .co-form-row { grid-template-columns: 1fr; }
    .co-installment-grid { grid-template-columns: repeat(2, 1fr); }
    .co-credit-card { width: 100%; max-width: 100%; }
    .co-btn-row { flex-direction: column; }
    .co-success-body { padding: 32px 20px; }
    .co-operator-grid { grid-template-columns: 1fr; }
}

@media (max-width: 480px) {
    .co-stepper { gap: 4px; }
    .co-step-label { display: none; }
    .co-step-track { min-width: 16px; }
    .co-installment-grid { grid-template-columns: 1fr 1fr; }
}
`;

const profileMedia = `
@media (max-width: 1023px) {
    .pr-tab-grid { grid-template-columns: 1fr; }
    .pr-full-col { grid-column: auto; }
    .pr-settings-grid { grid-template-columns: 1fr; }
    .ph-quick-stats { display: none; }
}

@media (max-width: 767px) {
    .ph-user-row { gap: 14px; }
    .ph-avatar { width: 54px; height: 54px; font-size: 20px; }
    .ph-user-info h1 { font-size: 18px; }
    .ph-tab { padding: 12px 14px; font-size: 12px; }
    .ph-tab svg { display: none; }
    .my-ticket-card { flex-direction: column; }
    .my-ticket-left {
        flex-direction: row;
        gap: 8px;
        min-width: auto;
        padding: 12px 16px;
    }
    .my-ticket-center { border-right: none; border-bottom: 2px dashed var(--border); }
    .my-ticket-right {
        flex-direction: row;
        min-width: auto;
        justify-content: space-between;
        padding: 12px 16px;
    }
    .pr-danger-content { flex-direction: column; align-items: flex-start; }
    .favorites-grid { grid-template-columns: 1fr; }
    .pr-quick-actions { grid-template-columns: repeat(2, 1fr); }
}
`;

fs.appendFileSync(path.join(cssDir, 'checkout.css'), checkoutMedia);
fs.appendFileSync(path.join(cssDir, 'profile.css'), profileMedia);

const styleEntry = `@import url('https://cdn-uicons.flaticon.com/2.6.0/uicons-regular-rounded/css/uicons-regular-rounded.css');
@import url('https://cdn-uicons.flaticon.com/2.6.0/uicons-solid-rounded/css/uicons-solid-rounded.css');
@import url('icons.css');
@import url('base.css');
@import url('header.css');
@import url('home.css');
@import url('footer.css');
@import url('modals.css');
@import url('cart.css');
@import url('components.css');
@import url('checkout.css');
@import url('profile.css');
`;

fs.writeFileSync(path.join(cssDir, 'style.css'), styleEntry);
console.log('CSS split complete.');
