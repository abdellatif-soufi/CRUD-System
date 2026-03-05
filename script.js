const API = 'api.php'; 

let title    = document.getElementById('title');
let price    = document.getElementById('price');
let taxes    = document.getElementById('taxes');
let ads      = document.getElementById('ads');
let discount = document.getElementById('discount');
let total    = document.getElementById('total');
let count    = document.getElementById('count');
let category = document.getElementById('category');
let submit   = document.getElementById('submit');

let mood = 'create'; 
let tmp;             

function getTotal() {
    if (price.value !== '') {
        let result = (+price.value + +taxes.value + +ads.value) - +discount.value;
        total.innerHTML = result;
        total.style.background = '#040';
    } else {
        total.innerHTML = '';
        total.style.background = '#a00d02';
    }
}

submit.onclick = async function () {
    if (title.value === '' || price.value === '' || category.value === '') {
        alert('Please fill in Title, Price, and Category.');
        return;
    }

    const product = {
        title:    title.value,
        price:    price.value,
        taxes:    taxes.value    || 0,
        ads:      ads.value      || 0,
        discount: discount.value || 0,
        count:    parseInt(count.value) > 1 ? parseInt(count.value) : 1,
        category: category.value
    };

    if (mood === 'create') {
        await fetch(API, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(product)
        });
    } else {
        await fetch(`${API}?id=${tmp}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(product)
        });
        mood = 'create';
        submit.innerHTML = 'Create';
        count.style.display = 'block';
    }

    clearData();
    showData();
};

function clearData() {
    title.value     = '';
    price.value     = '';
    taxes.value     = '';
    ads.value       = '';
    discount.value  = '';
    total.innerHTML = '';
    total.style.background = '#a00d02';
    count.value     = '';
    category.value  = '';
}

async function showData(searchValue = '', searchType = 'title') {
    let url = API;
    if (searchValue.trim() !== '') {
        url += `?search=${encodeURIComponent(searchValue)}&type=${searchType}`;
    }

    const res      = await fetch(url);
    const products = await res.json();

    let table = '';
    products.forEach((p, index) => {
        table += `
        <tr>
            <td>${index + 1}</td>
            <td>${p.title}</td>
            <td>${p.price}</td>
            <td>${p.taxes}</td>
            <td>${p.ads}</td>
            <td>${p.discount}</td>
            <td>${p.total}</td>
            <td>${p.count}</td>
            <td>${p.category}</td>
            <td><button onclick="updateData(${p.id})">Update</button></td>
            <td><button onclick="deleteData(${p.id})">Delete</button></td>
        </tr>`;
    });

    document.getElementById('tbody').innerHTML = table || '<tr><td colspan="11">No products found.</td></tr>';

    const btnDelete = document.getElementById('deleteAll');
    btnDelete.innerHTML = products.length > 0
        ? `<button onclick="deleteAll()">Delete All (${products.length})</button>`
        : '';
}

showData();

async function deleteData(id) {
    await fetch(`${API}?id=${id}`, { method: 'DELETE' });
    if (mood === 'update' && tmp === id) {
        mood = 'create';
        submit.innerHTML = 'Create';
        clearData();
    }
    showData();
}

async function deleteAll() {
    if (!confirm('Are you sure you want to delete all products?')) return;
    await fetch(`${API}?all=1`, { method: 'DELETE' });
    mood = 'create';
    submit.innerHTML = 'Create';
    clearData();
    showData();
}

async function updateData(id) {
    const res      = await fetch(API);
    const products = await res.json();
    const p        = products.find(x => x.id == id);
    if (!p) return;

    title.value    = p.title;
    price.value    = p.price;
    taxes.value    = p.taxes;
    ads.value      = p.ads;
    discount.value = p.discount;
    count.value    = p.count;
    category.value = p.category;
    getTotal();

    count.style.display  = 'block';
    submit.innerHTML     = 'Update';
    mood = 'update';
    tmp  = id;
}

let searchType = 'title';

document.getElementById('searchTitle').onclick = function () {
    searchType = 'title';
    showData(document.getElementById('search').value, searchType);
};

document.getElementById('searchCategory').onclick = function () {
    searchType = 'category';
    showData(document.getElementById('search').value, searchType);
};

document.getElementById('search').oninput = function () {
    showData(this.value, searchType);
};