const API_URL = 'http://localhost:3000/api';

async function loadProducts() {
    const productsList = document.getElementById('productsList');
    if (!productsList) return;
    try {
        productsList.innerHTML = '<p class="loading">Carregando produtos...</p>';
        const response = await fetch(`${API_URL}/produtos`);
        const result = await response.json();
        if (result.success) {
            displayProducts(result.data);
        } else {
            productsList.innerHTML = '<p class="error">Erro ao carregar produtos.</p>';
        }
    } catch (error) {
        productsList.innerHTML = '<p class="error">Erro de conexão com o servidor.</p>';
    }
}

function displayProducts(products) {
    const productsList = document.getElementById('productsList');
    if (!productsList) return;
    if (products.length === 0) {
        productsList.innerHTML = '<p class="info">Nenhum produto cadastrado.</p>';
        return;
    }
    let html = '';
    products.forEach(product => {
        html += `
            <div class="product-card">
                <h3>${escapeHtml(product.nome)}</h3>
                <p class="description">${escapeHtml(product.descricao || 'Sem descrição')}</p>
                <p class="price">R$ ${formatPrice(product.preco)}</p>
                <p class="quantity">Quantidade: ${product.quantidade}</p>
                <span class="category">${escapeHtml(product.categoria || 'Sem categoria')}</span>
                <p class="date">Cadastrado em: ${formatDate(product.data_cadastro)}</p>
            </div>
        `;
    });
    productsList.innerHTML = html;
}

function searchProducts() {
    const searchInput = document.getElementById('searchInput');
    const searchTerm = searchInput.value.toLowerCase();
    loadProducts().then(() => {
        const productCards = document.querySelectorAll('.product-card');
        productCards.forEach(card => {
            const title = card.querySelector('h3').textContent.toLowerCase();
            const description = card.querySelector('.description').textContent.toLowerCase();
            if (title.includes(searchTerm) || description.includes(searchTerm)) {
                card.style.display = 'block';
            } else {
                card.style.display = 'none';
            }
        });
    });
}

async function submitProduct(event) {
    event.preventDefault();
    const form = document.getElementById('productForm');
    const messageDiv = document.getElementById('message');
    const formData = {
        nome: document.getElementById('nome').value,
        descricao: document.getElementById('descricao').value,
        preco: parseFloat(document.getElementById('preco').value),
        quantidade: parseInt(document.getElementById('quantidade').value),
        categoria: document.getElementById('categoria').value
    };
    try {
        messageDiv.innerHTML = '<p class="info">Cadastrando produto...</p>';
        const response = await fetch(`${API_URL}/produtos`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(formData)
        });
        const result = await response.json();
        if (result.success) {
            messageDiv.innerHTML = '<p class="success">Produto cadastrado com sucesso!</p>';
            form.reset();
            setTimeout(() => {
                window.location.href = 'index.html';
            }, 2000);
        } else {
            messageDiv.innerHTML = `<p class="error">Erro: ${result.message}</p>`;
        }
    } catch (error) {
        messageDiv.innerHTML = '<p class="error">Erro de conexão com o servidor.</p>';
    }
}

function formatPrice(price) {
    return Number(price).toFixed(2).replace('.', ',');
}

function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('pt-BR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

document.addEventListener('DOMContentLoaded', () => {
    loadProducts();
    const productForm = document.getElementById('productForm');
    if (productForm) {
        productForm.addEventListener('submit', submitProduct);
    }
    const searchInput = document.getElementById('searchInput');
    if (searchInput) {
        searchInput.addEventListener('keyup', (e) => {
            if (e.key === 'Enter') {
                searchProducts();
            }
        });
    }
});