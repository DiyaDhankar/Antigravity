// Admin JS Logic

document.addEventListener('DOMContentLoaded', () => {
  // Authentication Check
  const currentUser = JSON.parse(sessionStorage.getItem('lms_current_user'));
  if (!currentUser || currentUser.role !== 'admin') {
    window.location.href = 'index.html';
    return;
  }

  document.getElementById('welcomeText').innerText = `Welcome, ${currentUser.username}`;

  // Initial Render
  renderDashboard();
  renderBooks();
  renderLoans();

  // Event Listeners
  document.getElementById('addBookForm').addEventListener('submit', handleAddBook);
  document.getElementById('editBookForm').addEventListener('submit', handleEditBook);
});

function logout() {
  sessionStorage.removeItem('lms_current_user');
  window.location.href = 'index.html';
}

function switchTab(tabId) {
  // Update nav UI
  document.querySelectorAll('.nav-item').forEach(el => el.classList.remove('active'));
  document.querySelector(`.nav-item[data-tab="${tabId}"]`).classList.add('active');

  // Update content UI
  document.querySelectorAll('.tab-content').forEach(el => el.classList.remove('active'));
  document.getElementById(`tab-${tabId}`).classList.add('active');

  // Refresh data based on tab
  if(tabId === 'overview') renderDashboard();
  if(tabId === 'books') renderBooks();
  if(tabId === 'loans') renderLoans();
}

function renderDashboard() {
  const books = Store.getBooks();
  const total = books.length;
  const issued = books.filter(b => b.isIssued).length;
  const available = total - issued;

  document.getElementById('statTotalBooks').innerText = total;
  document.getElementById('statAvailableBooks').innerText = available;
  document.getElementById('statIssuedBooks').innerText = issued;
}

function renderBooks() {
  const tbody = document.getElementById('booksTableBody');
  const query = document.getElementById('bookSearch').value.toLowerCase();
  const books = Store.getBooks();
  
  tbody.innerHTML = '';

  const filtered = books.filter(b => 
    b.title.toLowerCase().includes(query) || 
    b.author.toLowerCase().includes(query)
  );

  if (filtered.length === 0) {
    tbody.innerHTML = `<tr><td colspan="4" style="text-align: center; color: var(--text-muted)">No books found.</td></tr>`;
    return;
  }

  filtered.forEach(book => {
    const statusBadge = book.isIssued 
      ? `<span class="badge issued">Issued</span>`
      : `<span class="badge available">Available</span>`;

    tbody.innerHTML += `
      <tr>
        <td>${book.title}</td>
        <td>${book.author}</td>
        <td>${statusBadge}</td>
        <td>
          <button class="btn btn-secondary" style="padding: 0.4rem 0.8rem; font-size: 0.85rem; margin-right: 0.5rem;" onclick="openEditModal('${book.id}', '${book.title.replace(/'/g, "\\'")}', '${book.author.replace(/'/g, "\\'")}')">Edit</button>
          <button class="btn btn-danger" style="padding: 0.4rem 0.8rem; font-size: 0.85rem;" onclick="deleteBook('${book.id}')">Delete</button>
        </td>
      </tr>
    `;
  });
}

function renderLoans() {
  const tbody = document.getElementById('loansTableBody');
  const trans = Store.getTransactions();
  const books = Store.getBooks();
  
  tbody.innerHTML = '';

  if (trans.length === 0) {
    tbody.innerHTML = `<tr><td colspan="5" style="text-align: center; color: var(--text-muted)">No loan records found.</td></tr>`;
    return;
  }

  // Sort by date mostly recent first
  trans.reverse().forEach(t => {
    const book = books.find(b => b.id === t.bookId);
    const bookTitle = book ? book.title : 'Deleted Book';
    const statusBadge = t.returned 
      ? `<span class="badge available">Returned</span>`
      : `<span class="badge issued">Active</span>`;

    tbody.innerHTML += `
      <tr>
        <td><strong>${t.username}</strong></td>
        <td>${bookTitle}</td>
        <td>${UI.formatDate(t.borrowDate)}</td>
        <td>${UI.formatDate(t.dueDate)}</td>
        <td>${statusBadge}</td>
      </tr>
    `;
  });
}

function handleAddBook(e) {
  e.preventDefault();
  const title = document.getElementById('newBookTitle').value;
  const author = document.getElementById('newBookAuthor').value;
  
  try {
    Store.addBook(title, author);
    UI.showToast('Book added successfully');
    document.getElementById('addBookForm').reset();
    UI.hideModal();
    renderBooks();
    renderDashboard();
  } catch(err) {
    UI.showToast(err.message, 'error');
  }
}

function openEditModal(id, title, author) {
  document.getElementById('editBookId').value = id;
  document.getElementById('editBookTitle').value = title;
  document.getElementById('editBookAuthor').value = author;
  UI.showModal('editBookModal');
}

function handleEditBook(e) {
  e.preventDefault();
  const id = document.getElementById('editBookId').value;
  const title = document.getElementById('editBookTitle').value;
  const author = document.getElementById('editBookAuthor').value;
  
  try {
    Store.updateBook(id, title, author);
    UI.showToast('Book updated successfully');
    UI.hideModal();
    renderBooks();
  } catch(err) {
    UI.showToast(err.message, 'error');
  }
}

function deleteBook(id) {
  if (confirm('Are you sure you want to delete this book?')) {
    Store.deleteBook(id);
    UI.showToast('Book deleted');
    renderBooks();
    renderDashboard();
  }
}
