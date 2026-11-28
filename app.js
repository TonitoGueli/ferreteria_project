const products = [
    { id: 'SKU-001', name: 'Taladro percutor 750W', category: 'Herramientas eléctricas', description: '2 velocidades, portabrocas 13 mm y maletín.', price: 69990, discount: 15, emoji: '🔧' },
    { id: 'SKU-002', name: 'Sierra circular 7¼"', category: 'Herramientas eléctricas', description: 'Motor potente con guía paralela y disco incluido.', price: 84990, discount: 10, emoji: '⚙️' },
    { id: 'SKU-003', name: 'Herramientas manuales 108 piezas', category: 'Herramientas manuales', description: 'Juego completo para reparaciones del hogar.', price: 32990, discount: 20, emoji: '🧰' },
    { id: 'SKU-004', name: 'Juego de llaves combinadas', category: 'Herramientas manuales', description: 'Acero cromado, 12 medidas desde 8 a 19 mm.', price: 24990, discount: 5, emoji: '🗜️' },
    { id: 'SKU-005', name: 'Pintura interior lavable 4L', category: 'Pinturas', description: 'Acabado mate, excelente cobertura y bajo olor.', price: 18990, discount: 12, emoji: '🎨' },
    { id: 'SKU-006', name: 'Brocha profesional 2½"', category: 'Pinturas', description: 'Cerda sintética para esmaltes y pinturas al agua.', price: 6990, discount: 0, emoji: '🖌️' },
    { id: 'SKU-007', name: 'Pegamento PU para construcción', category: 'Construcción', description: 'Sellante y adhesivo de alta resistencia, 300 ml.', price: 8990, discount: 8, emoji: '🧴' },
    { id: 'SKU-008', name: 'Pack tornillos inox 200 piezas', category: 'Construcción', description: 'Tornillos surtidos para madera y fijaciones livianas.', price: 11990, discount: 10, emoji: '🔩' },
    { id: 'SKU-009', name: 'Foco LED 12W cálido', category: 'Electricidad', description: 'Luz cálida, 1050 lúmenes y bajo consumo.', price: 2990, discount: 15, emoji: '💡' },
    { id: 'SKU-010', name: 'Alargador 10 metros', category: 'Electricidad', description: 'Cable reforzado con 4 enchufes independientes.', price: 14990, discount: 5, emoji: '🔌' },
    { id: 'SKU-011', name: 'Llave monomando lavatorio', category: 'Sanitarios', description: 'Cromo brillante y cartucho cerámico de larga vida.', price: 21990, discount: 18, emoji: '🚰' },
    { id: 'SKU-012', name: 'Teflón profesional 12 mm', category: 'Sanitarios', description: 'Pack de 10 cintas selladoras para roscas.', price: 3990, discount: 0, emoji: '➰' }
];

const categories = ['Todas', 'Herramientas eléctricas', 'Herramientas manuales', 'Pinturas', 'Construcción', 'Electricidad', 'Sanitarios'];
const state = {
    category: 'Todas',
    search: '',
    cart: load('ferreteria_cart') || [],
    cartId: load('ferreteria_cart_id') || 'CAR-' + uuid().slice(0, 8).toUpperCase()
};
save('ferreteria_cart_id', state.cartId);

function load(key) { try { return JSON.parse(localStorage.getItem(key)); } catch { return null } }
function save(key, value) { localStorage.setItem(key, JSON.stringify(value)) }
function money(value) { return new Intl.NumberFormat('es-CL', { style: 'currency', currency: 'CLP', maximumFractionDigits: 0 }).format(value) }
function uuid() { return (crypto.randomUUID ? crypto.randomUUID() : String(Date.now()) + '-' + Math.random().toString(16).slice(2)) }

const els = {
    grid: document.querySelector('#productGrid'), tabs: document.querySelector('#categoryTabs'), search: document.querySelector('#searchInput'),
    cartDrawer: document.querySelector('#cartDrawer'), overlay: document.querySelector('#overlay'), cartItems: document.querySelector('#cartItems'), cartFooter: document.querySelector('#cartFooter'), cartCount: document.querySelector('#cartCount'),
    toast: document.querySelector('#toast'), sessionBanner: document.querySelector('#sessionBanner'), sessionText: document.querySelector('#sessionText'), renewButton: document.querySelector('#renewSession')
};

function renderCategories() {
    els.tabs.innerHTML = categories.map(c => `<button type="button" class="${c === state.category ? 'active' : ''}" data-category="${c}">${c}</button>`).join('');
    els.tabs.querySelectorAll('button').forEach(btn => btn.addEventListener('click', () => { state.category = btn.dataset.category; renderCategories(); renderProducts() }));
}

function discountedPrice(p) { return Math.round(p.price * (1 - p.discount / 100)) }
function renderProducts() {
    const list = products.filter(p => (state.category === 'Todas' || p.category === state.category) && (`${p.name} ${p.category} ${p.description}`.toLowerCase().includes(state.search.toLowerCase())));
    els.grid.innerHTML = list.map(p => `<article class="product-card"><div class="product-image">${p.emoji}</div><div class="product-info"><span class="product-category">${p.category}</span><h3>${p.name}</h3><p>${p.description}</p><div class="price-row"><div><strong class="price">${money(discountedPrice(p))}</strong>${p.discount ? `<span class="old-price">${money(p.price)}</span>` : ''}</div>${p.discount ? `<span class="discount">-${p.discount}%</span>` : ''}</div><button class="add-button" type="button" data-add="${p.id}">Agregar al carrito</button></div></article>`).join('');
    els.grid.querySelectorAll('[data-add]').forEach(b => b.addEventListener('click', () => addToCart(b.dataset.add)));
}

function addToCart(id) { const p = products.find(x => x.id === id); const item = state.cart.find(x => x.id === id); if (item) item.quantity++; else state.cart.push({ ...p, price: discountedPrice(p), quantity: 1 }); saveCart(); showToast(`${p.name} agregado al carrito`) }
function saveCart() { save('ferreteria_cart', state.cart); renderCart(); }
function cartTotal() { return state.cart.reduce((sum, p) => sum + p.price * p.quantity, 0) }
function renderCart() {
    els.cartCount.textContent = state.cart.reduce((n, p) => n + p.quantity, 0);
    if (!state.cart.length) { els.cartItems.innerHTML = '<div class="empty-cart"><span>🛒</span><strong>Tu carrito está vacío</strong><p>Agrega productos para comenzar.</p></div>'; els.cartFooter.innerHTML = ''; return }
    els.cartItems.innerHTML = state.cart.map(p => `<article class="cart-row"><div class="cart-thumb">${p.emoji}</div><div><h4>${p.name}</h4><small>${p.category} · ${money(p.price)}</small><div class="quantity"><button type="button" data-minus="${p.id}">−</button><span>${p.quantity}</span><button type="button" data-plus="${p.id}">+</button></div></div><button class="remove-button" type="button" data-remove="${p.id}" title="Eliminar">×</button></article>`).join('');
    els.cartFooter.innerHTML = `<div class="total-row"><span>Total</span><strong>${money(cartTotal())}</strong></div><small>Carrito: ${state.cartId}</small><button class="primary-button full" id="checkoutButton" type="button">Aceptar carrito</button>`;
    els.cartItems.querySelectorAll('[data-plus]').forEach(b => b.onclick = () => changeQuantity(b.dataset.plus, 1));
    els.cartItems.querySelectorAll('[data-minus]').forEach(b => b.onclick = () => changeQuantity(b.dataset.minus, -1));
    els.cartItems.querySelectorAll('[data-remove]').forEach(b => b.onclick = () => removeItem(b.dataset.remove));
    document.querySelector('#checkoutButton').onclick = openCheckout;
}
function changeQuantity(id, delta) { const item = state.cart.find(p => p.id === id); item.quantity += delta; if (item.quantity < 1) removeItem(id); else saveCart() }
function removeItem(id) { state.cart = state.cart.filter(p => p.id !== id); saveCart() }

function openCart() { els.cartDrawer.classList.add('open'); els.overlay.classList.add('visible'); els.cartDrawer.setAttribute('aria-hidden', 'false') }
function closeCart() { els.cartDrawer.classList.remove('open'); els.overlay.classList.remove('visible'); els.cartDrawer.setAttribute('aria-hidden', 'true') }

let toastTimer;
function showToast(text) { els.toast.textContent = text; els.toast.classList.add('visible'); clearTimeout(toastTimer); toastTimer = setTimeout(() => els.toast.classList.remove('visible'), 2600) }

const accountModal = document.querySelector('#accountModal');
const checkoutModal = document.querySelector('#checkoutModal');
const ordersModal = document.querySelector('#ordersModal');
function currentUser() { return load('ferreteria_session') }
function isAdmin(user = currentUser()) { return user?.role === 'admin' && user.email === 'admin@admin.cl' }
function updateAdminHeader() {
    const button = document.querySelector('#adminOrdersButton');
    if (!button) return;
    button.classList.toggle('hidden', !isAdmin());
}
function openAccount() {
    const user = currentUser();
    document.querySelector('#accountTitle').textContent = user ? `Hola, ${user.firstName || 'usuario'}` : 'Ingresar';

    if (isAdmin(user)) {
        document.querySelector('.account-tabs').classList.add('hidden');
        document.querySelector('#registerForm').classList.add('hidden');
        document.querySelector('#loginForm').classList.remove('hidden');
        document.querySelector('#loginForm').innerHTML = `
            <div class="account-summary"><strong>Administrador</strong><small>${user.email}</small></div>
            <div class="profile-actions account-actions"><button type="button" class="primary-button" id="adminViewSales">Ver registro de ventas</button><button type="button" class="add-button" id="logoutButton">Cerrar sesión</button></div>`;
        document.querySelector('#adminViewSales').onclick = () => { accountModal.close(); openOrders(user) };
        document.querySelector('#logoutButton').onclick = logoutSession;
    } else if (user) {
        document.querySelector('.account-tabs').classList.add('hidden');
        document.querySelector('#registerForm').classList.add('hidden');

        if (!Array.isArray(user.addresses)) {
            user.addresses = user.address ? [{ id: 'ADR-' + uuid().slice(0, 8).toUpperCase(), ...user.address }] : [];
        }

        document.querySelector('#loginForm').classList.remove('hidden');
        document.querySelector('#loginForm').innerHTML = `
            <div class="account-summary"><strong>${user.firstName} ${user.lastName}</strong><small>RUT: ${user.rut} · Datos personales no editables</small></div>
            <form id="emailForm" class="profile-section">
                <h3>Correo electrónico</h3>
                <label>Correo electrónico<input name="email" type="email" value="${user.email}" required></label>
                <button class="primary-button" type="submit">Guardar correo</button>
            </form>
            <section class="profile-section">
                <div class="profile-section-heading"><h3>Mis direcciones</h3><button type="button" id="addAddressButton" class="add-button compact">Agregar dirección</button></div>
                <div id="addressList"></div>
                <form id="addressForm" class="hidden">
                    <input type="hidden" name="addressId">
                    <div class="form-grid">
                        <label>Región<select name="region" required><option value="">Selecciona una región</option><option>Región Metropolitana</option><option>Región de Valparaíso</option><option>Región del Biobío</option><option>Otra región</option></select></label>
                        <label>Comuna<input name="commune" required placeholder="Santiago"></label>
                        <label>Dirección (calle)<input name="street" required placeholder="Lord Cochrane"></label>
                        <label>Tipo de vivienda<select name="housingType" required><option value="">Selecciona</option><option value="Casa">Casa</option><option value="Departamento">Departamento</option></select></label>
                        <label id="profileHouseField">Número de casa<input name="houseNumber" placeholder="347"></label>
                        <label id="profileDepartmentField" class="hidden">Número de departamento<input name="departmentNumber" placeholder="812"></label>
                    </div>
                    <div class="profile-actions"><button type="submit" class="primary-button">Guardar dirección</button><button type="button" id="cancelAddressButton" class="add-button">Cancelar</button></div>
                </form>
            </section>
            <div class="profile-actions account-actions"><button type="button" class="primary-button" id="viewSales">Ver mis ventas</button><button type="button" class="add-button" id="logoutButton">Cerrar sesión</button></div>`;

        bindProfileActions(user);
    } else {
        resetAccountForms();
    }
    updateHeaderLogout();
    if (!accountModal.open) {
        accountModal.showModal();
    }
}

function syncCurrentUser(updatedUser) {
    const users = load('ferreteria_users') || [];
    const index = users.findIndex(user => user.id === updatedUser.id);
    if (index >= 0) users[index] = updatedUser;
    save('ferreteria_users', users);
    save('ferreteria_session', updatedUser);
}

function renderAddressList(user) {
    const container = document.querySelector('#addressList');
    if (!container) return;
    if (!user.addresses.length) {
        container.innerHTML = '<p class="muted">Aún no tienes direcciones guardadas.</p>';
        return;
    }
    container.innerHTML = user.addresses.map(address => {
        const number = address.housingType === 'Casa' ? address.houseNumber : address.departmentNumber;
        return `<article class="address-card"><div><strong>${address.street} ${number || ''}</strong><small>${address.commune}, ${address.region} · ${address.housingType}</small></div><div class="address-actions"><button type="button" data-edit-address="${address.id}">Editar</button><button type="button" data-delete-address="${address.id}">Eliminar</button></div></article>`;
    }).join('');
}

function bindProfileActions(initialUser) {
    let user = currentUser() || initialUser;
    renderAddressList(user);

    document.querySelector('#emailForm').onsubmit = event => {
        event.preventDefault();
        const email = new FormData(event.target).get('email').trim().toLowerCase();
        const users = load('ferreteria_users') || [];
        if (users.some(item => item.id !== user.id && item.email.toLowerCase() === email)) return showToast('Ese correo ya está registrado');
        user = { ...user, email };
        syncCurrentUser(user);
        showToast('Correo actualizado');
    };

    const addressForm = document.querySelector('#addressForm');
    const housingSelect = addressForm.elements.housingType;
    function updateAddressNumberFields() {
        const housing = housingSelect.value;
        document.querySelector('#profileHouseField').classList.toggle('hidden', housing !== 'Casa');
        document.querySelector('#profileDepartmentField').classList.toggle('hidden', housing !== 'Departamento');
        addressForm.elements.houseNumber.required = housing === 'Casa';
        addressForm.elements.departmentNumber.required = housing === 'Departamento';
    }
    housingSelect.onchange = updateAddressNumberFields;

    document.querySelector('#addAddressButton').onclick = () => {
        addressForm.reset();
        addressForm.elements.addressId.value = '';
        updateAddressNumberFields();
        addressForm.classList.remove('hidden');
    };

    document.querySelector('#cancelAddressButton').onclick = () => addressForm.classList.add('hidden');

    document.querySelector('#addressList').onclick = event => {
        const editId = event.target.dataset.editAddress;
        const deleteId = event.target.dataset.deleteAddress;
        if (editId) {
            const address = user.addresses.find(item => item.id === editId);
            if (!address) return;
            addressForm.elements.addressId.value = address.id;
            addressForm.elements.region.value = address.region || '';
            addressForm.elements.commune.value = address.commune || '';
            addressForm.elements.street.value = address.street || '';
            addressForm.elements.housingType.value = address.housingType || '';
            addressForm.elements.houseNumber.value = address.houseNumber || '';
            addressForm.elements.departmentNumber.value = address.departmentNumber || '';
            updateAddressNumberFields();
            addressForm.classList.remove('hidden');
        }
        if (deleteId) {
            user = { ...user, addresses: user.addresses.filter(item => item.id !== deleteId) };
            syncCurrentUser(user);
            renderAddressList(user);
            showToast('Dirección eliminada');
        }
    };

    addressForm.onsubmit = event => {
        event.preventDefault();
        const data = Object.fromEntries(new FormData(addressForm));
        const address = {
            id: data.addressId || 'ADR-' + uuid().slice(0, 8).toUpperCase(),
            region: data.region,
            commune: data.commune,
            street: data.street,
            housingType: data.housingType,
            houseNumber: data.housingType === 'Casa' ? data.houseNumber : null,
            departmentNumber: data.housingType === 'Departamento' ? data.departmentNumber : null
        };
        const addresses = user.addresses || [];
        const index = addresses.findIndex(item => item.id === address.id);
        if (index >= 0) addresses[index] = address;
        else addresses.push(address);
        user = { ...user, addresses: [...addresses], address };
        syncCurrentUser(user);
        renderAddressList(user);
        addressForm.reset();
        addressForm.classList.add('hidden');
        showToast(index >= 0 ? 'Dirección actualizada' : 'Dirección agregada');
    };

    document.querySelector('#viewSales').onclick = () => { accountModal.close(); openOrders(user) };
    document.querySelector('#logoutButton').onclick = logoutSession;
}
function resetAccountForms() {
    document.querySelector('.account-tabs').classList.remove('hidden');
    document.querySelectorAll('[data-account-tab]').forEach(tab => tab.classList.toggle('active', tab.dataset.accountTab === 'login'));
    document.querySelector('#loginForm').classList.remove('hidden');
    document.querySelector('#registerForm').classList.add('hidden');
    document.querySelector('#loginForm').innerHTML = `<label>Correo electrónico<input name="email" type="email" required placeholder="correo@ejemplo.cl"></label><label>Contraseña<input name="password" type="password" required></label><button class="primary-button full" type="submit">Ingresar</button>`;
    document.querySelector('#registerForm').innerHTML = `<div class="form-grid"><label>RUT<input name="rut" required placeholder="19.655.541-2"></label><label>Nombre<input name="firstName" required placeholder="Anthonny"></label><label>Apellido<input name="lastName" required placeholder="Gueli"></label><label>Correo electrónico<input name="email" type="email" required placeholder="correo@ejemplo.cl"></label><label>Contraseña<input name="password" type="password" required minlength="6"></label></div><button class="primary-button full" type="submit">Crear cuenta</button>`;
    bindAccountForms();
}
function bindAccountForms() {
    document.querySelector('#loginForm').onsubmit = e => {
        e.preventDefault();
        const data = Object.fromEntries(new FormData(e.target));
        if (data.email.trim().toLowerCase() === 'admin@admin.cl' && data.password === '123456') {
            const admin = { id: 'ADM-001', firstName: 'Administrador', lastName: '', email: 'admin@admin.cl', role: 'admin', addresses: [] };
            startSession(admin);
            accountModal.close();
            showToast('Sesión administrativa iniciada');
            return;
        }
        const users = load('ferreteria_users') || [];
        const user = users.find(u => u.email.toLowerCase() === data.email.trim().toLowerCase() && u.password === data.password);
        if (!user) return showToast('Contraseña errónea');
        startSession(user);
        accountModal.close();
        showToast(`Bienvenido, ${user.firstName}`)
    };
    document.querySelector('#registerForm').onsubmit = e => {
        e.preventDefault();
        const data = Object.fromEntries(new FormData(e.target));
        if (!validateRut(data.rut)) return showToast('Ingresa un RUT válido, por ejemplo 19.655.541-2');
        const users = load('ferreteria_users') || [];
        if (users.some(u => u.email.toLowerCase() === data.email.toLowerCase())) return showToast('Este correo ya está registrado');
        const user = { id: 'USR-' + uuid().slice(0, 8).toUpperCase(), rut: data.rut, firstName: data.firstName, lastName: data.lastName, email: data.email.toLowerCase(), password: data.password, address: null, addresses: [] };
        users.push(user);
        save('ferreteria_users', users);
        startSession(user);
        accountModal.close();
        showToast('Cuenta creada correctamente');
    };
}

function startSession(user) {
    save('ferreteria_session', user);
    document.querySelector('#accountLabel').textContent = user.firstName || 'Mi cuenta';
    updateAdminHeader();
    updateHeaderLogout();
    restartSessionTimer();
}

document.querySelector('#headerLogoutButton').onclick = logoutSession;

function openCheckout() {
    if (!state.cart.length) return;
    closeCart(); const form = document.querySelector('#checkoutForm');
    const user = currentUser();
    if (user) {
        for (const key of ['rut', 'firstName', 'lastName', 'email']) if (form.elements[key]) form.elements[key].value = user[key] || '';
        const existingSelector = form.querySelector('#savedAddressSelector');
        if (existingSelector) existingSelector.remove();
        const addresses = Array.isArray(user.addresses) ? user.addresses : [];
        if (addresses.length) {
            const regionLabel = form.querySelector('select[name="region"]')?.closest('label');
            if (regionLabel) {
                const wrapper = document.createElement('label');
                wrapper.id = 'savedAddressSelector';
                wrapper.innerHTML = `Usar dirección guardada<select name="savedAddress"><option value="">Selecciona una dirección</option>${addresses.map(address => `<option value="${address.id}">${address.street} ${address.houseNumber || address.departmentNumber || ''}, ${address.commune}</option>`).join('')}</select>`;
                regionLabel.before(wrapper);
                wrapper.querySelector('select').onchange = event => {
                    const address = addresses.find(item => item.id === event.target.value);
                    if (!address) return;
                    form.elements.region.value = address.region;
                    form.elements.commune.value = address.commune;
                    form.elements.street.value = address.street;
                    form.elements.housingType.value = address.housingType;
                    form.elements.houseNumber.value = address.houseNumber || '';
                    form.elements.departmentNumber.value = address.departmentNumber || '';
                    updateDeliveryFields();
                };
            }
        }
    }
    document.querySelector('#checkoutSummary').innerHTML = `<span>${state.cart.reduce((n, p) => n + p.quantity, 0)} productos</span><strong>${money(cartTotal())}</strong>`;
    updateDeliveryFields(); checkoutModal.showModal();
}
function updateDeliveryFields() {
    const delivery = document.querySelector('input[name="delivery"]:checked')?.value;
    const fields = document.querySelector('#deliveryFields');
    const isHome = delivery === 'home';
    const addressNames = ['region', 'commune', 'street', 'housingType', 'houseNumber', 'departmentNumber'];
    fields.classList.remove('hidden');
    fields.querySelectorAll('label').forEach(label => {
        const input = label.querySelector('input,select');
        if (input && addressNames.includes(input.name)) label.classList.toggle('hidden', !isHome);
    });
    fields.querySelectorAll('input,select').forEach(el => {
        if (!addressNames.includes(el.name)) el.required = true;
        else if (el.name === 'houseNumber') el.required = isHome && document.querySelector('#housingType').value === 'Casa';
        else if (el.name === 'departmentNumber') el.required = isHome && document.querySelector('#housingType').value === 'Departamento';
        else el.required = isHome;
    });
    document.querySelector('#houseNumberField').classList.toggle('hidden', document.querySelector('#housingType').value !== 'Casa' || !isHome);
    document.querySelector('#departmentNumberField').classList.toggle('hidden', document.querySelector('#housingType').value !== 'Departamento' || !isHome);
}

document.querySelector('#checkoutForm').onsubmit = e => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.target));
    if (!validateRut(data.rut)) return showToast('Ingresa un RUT válido antes de confirmar');

    const delivery = data.delivery === 'home' ? 'Envío a domicilio' : 'Retiro en tienda';
    const user = currentUser();
    const customer = { rut: data.rut, firstName: data.firstName, lastName: data.lastName, email: data.email };
    const address = data.delivery === 'home' ? {
        region: data.region,
        commune: data.commune,
        street: data.street,
        housingType: data.housingType,
        houseNumber: data.housingType === 'Casa' ? data.houseNumber : null,
        departmentNumber: data.housingType === 'Departamento' ? data.departmentNumber : null
    } : null;

    if (user) {
        const users = load('ferreteria_users') || [];
        const index = users.findIndex(u => u.id === user.id);
        if (index >= 0) {
            users[index] = { ...users[index], ...customer, address };
            save('ferreteria_users', users);
            save('ferreteria_session', users[index]);
        }
    }

    const sale = {
        id: 'VENT-' + uuid().slice(0, 8).toUpperCase(),
        cartId: state.cartId,
        userId: user?.id || 'INVITADO-' + uuid().slice(0, 8).toUpperCase(),
        customer,
        address,
        delivery,
        items: state.cart.map(p => ({ id: p.id, sku: p.id, name: p.name, category: p.category, description: p.description, price: p.price, discount: p.discount, quantity: p.quantity })),
        total: cartTotal(),
        status: 'Cursada',
        date: new Date().toISOString()
    };

    const sales = load('ferreteria_sales') || [];
    sales.unshift(sale);
    save('ferreteria_sales', sales);
    state.cart = [];
    state.cartId = 'CAR-' + uuid().slice(0, 8).toUpperCase();
    save('ferreteria_cart_id', state.cartId);
    saveCart();
    checkoutModal.close();
    showToast(`Compra confirmada · ${sale.id}`);
};

function openOrders(user) {
    if (!user) return;
    const allSales = load('ferreteria_sales') || [];
    const sales = isAdmin(user)
        ? allSales
        : allSales.filter(s => s.userId === user.id || s.customer.email === user.email);
    document.querySelector('#ordersTable').innerHTML = sales.length
        ? sales.map(s => `<tr><td>${s.id}<br><small>${s.cartId}</small></td><td>${s.customer.firstName} ${s.customer.lastName}</td><td>${s.delivery}</td><td>${money(s.total)}</td><td>${s.status}</td></tr>`).join('')
        : '<tr><td colspan="5">No hay ventas registradas.</td></tr>';
    ordersModal.showModal();
}

// Sesión persistente de 10 minutos; renovación disponible durante los últimos 2 minutos.
let sessionExpires = 0;
let sessionInterval;

function restartSessionTimer() {
    if (!currentUser()) {
        clearInterval(sessionInterval);
        sessionExpires = 0;
        els.sessionBanner.classList.remove('visible');
        els.renewButton.classList.add('hidden');
        return;
    }
    sessionExpires = Date.now() + 10 * 60 * 1000;
    save('ferreteria_session_activity', sessionExpires);
    clearInterval(sessionInterval);
    sessionInterval = setInterval(updateSession, 1000);
    els.renewButton.classList.add('hidden');
    els.sessionBanner.classList.add('visible');
    updateSession();
}

function updateSession() {
    if (!sessionExpires || !currentUser()) {
        clearInterval(sessionInterval);
        sessionExpires = 0;
        els.sessionBanner.classList.remove('visible');
        els.renewButton.classList.add('hidden');
        return;
    }

    const remaining = sessionExpires - Date.now();
    if (remaining <= 0) {
        clearInterval(sessionInterval);
        sessionExpires = 0;
        localStorage.removeItem('ferreteria_session');
        localStorage.removeItem('ferreteria_session_activity');
        els.sessionBanner.classList.remove('visible');
        els.renewButton.classList.add('hidden');
        updateAdminHeader();
        document.querySelector('#accountLabel').textContent = 'Ingresar';
        showToast('Tu sesión ha expirado');
        return;
    }

    const seconds = Math.ceil(remaining / 1000);
    const minutes = Math.floor(seconds / 60);
    const remainder = String(seconds % 60).padStart(2, '0');
    els.sessionBanner.classList.add('visible');

    if (remaining <= 2 * 60 * 1000) {
        els.sessionText.textContent = `Tu sesión expirará en ${minutes}:${remainder}`;
        els.renewButton.classList.remove('hidden');
    } else {
        els.sessionText.textContent = `Sesión activa · tiempo restante: ${minutes}:${remainder}`;
        els.renewButton.classList.add('hidden');
    }
}

els.search.oninput = e => { state.search = e.target.value; renderProducts() };
document.querySelector('#cartButton').onclick = openCart; document.querySelector('#closeCart').onclick = closeCart; els.overlay.onclick = closeCart; document.querySelector('#accountButton').addEventListener('click', openAccount); document.querySelector('#renewSession').onclick = restartSessionTimer;
document.querySelectorAll('[data-close-modal]').forEach(b => b.onclick = () => b.closest('dialog').close());
document.querySelectorAll('[data-account-tab]').forEach(b => b.onclick = () => { document.querySelectorAll('[data-account-tab]').forEach(x => x.classList.remove('active')); b.classList.add('active'); document.querySelector('#loginForm').classList.toggle('hidden', b.dataset.accountTab === 'register'); document.querySelector('#registerForm').classList.toggle('hidden', b.dataset.accountTab === 'login') });
document.querySelectorAll('input[name="delivery"]').forEach(r => r.onchange = updateDeliveryFields); document.querySelector('#housingType').onchange = updateDeliveryFields;
document.querySelector('#allOrdersButton')?.remove();

// Inicialización estricta de cuenta y sesión
const savedUser = currentUser();
const savedExpiry = load('ferreteria_session_activity');
clearInterval(sessionInterval);
sessionExpires = 0;
els.sessionBanner.classList.remove('visible');
els.renewButton.classList.add('hidden');

if (savedUser && savedExpiry && Number(savedExpiry) > Date.now()) {
    document.querySelector('#accountLabel').textContent = savedUser.firstName || 'Mi cuenta';
    sessionExpires = Number(savedExpiry);
    sessionInterval = setInterval(updateSession, 1000);
    updateSession();
} else {
    if (savedUser) {
        localStorage.removeItem('ferreteria_session');
    }
    localStorage.removeItem('ferreteria_session_activity');
    document.querySelector('#accountLabel').textContent = 'Ingresar';
}

bindAccountForms();
renderCategories();
renderProducts();
renderCart();
document.querySelector('#productCount').textContent = String(products.length);

function validateRut(rut) {
    const clean = String(rut).replace(/[^0-9kK]/g, '').toLowerCase();
    if (clean.length < 2) return false;
    const body = clean.slice(0, -1);
    let digit = clean.slice(-1);
    let sum = 0;
    let multiplier = 2;
    for (let i = body.length - 1; i >= 0; i--) {
        sum += Number(body[i]) * multiplier;
        multiplier = multiplier === 7 ? 2 : multiplier + 1;
    }
    const remainder = 11 - (sum % 11);
    const expected = remainder === 11 ? '0' : remainder === 10 ? 'k' : String(remainder);
    return digit === expected;
}

document.querySelector('#adminOrdersButton').onclick = () => {
    const user = currentUser();
    if (isAdmin(user)) openOrders(user);
};

updateAdminHeader();
updateHeaderLogout();

function logoutSession() {
    localStorage.removeItem('ferreteria_session');
    localStorage.removeItem('ferreteria_session_activity');
    clearInterval(sessionInterval);
    sessionExpires = 0;
    els.sessionBanner.classList.remove('visible');
    els.renewButton.classList.add('hidden');
    updateAdminHeader();
    updateHeaderLogout();
    document.querySelector('#accountLabel').textContent = 'Ingresar';
    if (accountModal.open) accountModal.close();
    showToast('Sesión cerrada');
}

function updateHeaderLogout() {
    const button = document.querySelector('#headerLogoutButton');
    const user = currentUser();
    if (!button) return;
    button.classList.toggle('hidden', !user || isAdmin(user));
}
