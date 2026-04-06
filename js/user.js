// User JS Logic

let currentUser = null;

document.addEventListener('DOMContentLoaded', () => {
  currentUser = JSON.parse(sessionStorage.getItem('lms_current_user'));
  if (!currentUser || currentUser.role !== 'user') {
    window.location.href = 'index.html';
    return;
  }

  document.getElementById('welcomeText').innerText = `Welcome, ${currentUser.username}`;

  // Set min date on date picker
  const today = new Date().toISOString().split('T')[0];
  document.getElementById('borrowDueDate').setAttribute('min', today);

  renderCatalog();
  renderLoans();

  document.getElementById('borrowForm').addEventListener('submit', handleBorrow);
});

function logout() {
  sessionStorage.removeItem('lms_current_user');
  window.location.href = 'index.html';
}

function switchTab(tabId) {
  document.querySelectorAll('.tab-btn').forEach(el => el.classList.remove('active'));
  document.querySelector(`.tab-btn[data-tab="${tabId}"]`).classList.add('active');

  document.querySelectorAll('.tab-content').forEach(el => el.classList.remove('active'));
  document.getElementById(`tab-${tabId}`).classList.add('active');

  if(tabId === 'catalog') renderCatalog();
  if(tabId === 'myloans') renderLoans();
}

function renderCatalog() {
  const grid = document.getElementById('catalogGrid');
  const query = document.getElementById('catalogSearch').value.toLowerCase();
  const books = Store.getBooks();
  
  grid.innerHTML = '';

  const filtered = books.filter(b => 
    b.title.toLowerCase().includes(query) || 
    b.author.toLowerCase().includes(query)
  );

  if (filtered.length === 0) {
    grid.innerHTML = `<p style="color: var(--text-muted); grid-column: 1/-1;">No books available matching your search.</p>`;
    return;
  }

  filtered.forEach(book => {
    const isIssued = book.isIssued;
    
    let btnHtml;
    if (isIssued) {
      btnHtml = `<span class="badge issued" style="padding: 0.5rem 1rem;">Not Available</span>`;
    } else {
      btnHtml = `<button class="btn btn-primary" style="padding: 0.4rem 1rem; font-size: 0.9rem;" onclick="openBorrowModal('${book.id}', '${book.title.replace(/'/g, "\\'")}')">Borrow</button>`;
    }

    grid.innerHTML += `
      <div class="glass-panel book-card fade-in">
        <div>
          <div class="book-title">${book.title}</div>
          <div class="book-author">by ${book.author}</div>
        </div>
        <div class="book-footer">
          ${isIssued ? `<span style="color: var(--warning); font-size: 0.85rem;">Already Issued</span>` : `<span style="color: var(--success); font-size: 0.85rem;">Available</span>`}
          ${btnHtml}
        </div>
      </div>
    `;
  });
}

function renderLoans() {
  const grid = document.getElementById('loansGrid');
  const trans = Store.getTransactions().filter(t => t.username === currentUser.username && !t.returned);
  const books = Store.getBooks();
  
  grid.innerHTML = '';

  if (trans.length === 0) {
    grid.innerHTML = `<p style="color: var(--text-muted); grid-column: 1/-1;">You have no active loans right now.</p>`;
    return;
  }

  const now = new Date();

  trans.forEach(t => {
    const book = books.find(b => b.id === t.bookId);
    if (!book) return;

    const dueDate = new Date(t.dueDate);
    const diffTime = dueDate - now;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    let warningHtml = '';
    if (diffDays < 0) {
      warningHtml = `<div class="deadline-danger">⚠️ Overdue by ${Math.abs(diffDays)} days!</div>`;
    } else if (diffDays <= 3) {
      warningHtml = `<div class="deadline-warning">⏳ Due in ${diffDays} days!</div>`;
    } else {
      warningHtml = `<div style="color: var(--text-muted); font-size: 0.85rem; margin-top: 0.5rem;">Due: ${UI.formatDate(t.dueDate)}</div>`;
    }

    grid.innerHTML += `
      <div class="glass-panel book-card fade-in" style="border-color: ${diffDays < 0 ? 'rgba(239, 68, 68, 0.5)' : 'var(--card-border)'}">
        <div>
          <div class="book-title">${book.title}</div>
          <div class="book-author">by ${book.author}</div>
          ${warningHtml}
        </div>
        <div class="book-footer">
          <button class="btn btn-secondary" style="width: 100%; margin-top: 1rem;" onclick="returnBook('${t.id}')">Return Book</button>
        </div>
      </div>
    `;
  });
}

function openBorrowModal(id, title) {
  document.getElementById('borrowBookId').value = id;
  document.getElementById('borrowBookTitle').innerText = title;
  document.getElementById('borrowDueDate').value = '';
  UI.showModal('borrowModal');
}

function handleBorrow(e) {
  e.preventDefault();
  const bookId = document.getElementById('borrowBookId').value;
  const dueDateStr = document.getElementById('borrowDueDate').value;

  try {
    Store.borrowBook(bookId, currentUser.username, dueDateStr);
    UI.showToast('Book borrowed successfully!', 'success');
    UI.hideModal();
    renderCatalog();
    renderLoans();
  } catch (err) {
    UI.showToast(err.message, 'error');
  }
}

function returnBook(transactionId) {
  if(confirm("Are you sure you want to return this book?")) {
    try {
      Store.returnBook(transactionId);
      UI.showToast('Book returned!', 'success');
      renderCatalog();
      renderLoans();
    } catch (err) {
      UI.showToast(err.message, 'error');
    }
  }
}
