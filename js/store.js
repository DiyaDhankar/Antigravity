// Store interacting with LocalStorage

const Store = {
  // Helpers
  get(key) {
    return JSON.parse(localStorage.getItem(key)) || [];
  },
  set(key, data) {
    localStorage.setItem(key, JSON.stringify(data));
  },
  generateId() {
    return '_' + Math.random().toString(36).substr(2, 9);
  },

  // USERS
  getUsers() {
    return this.get('lms_users');
  },
  createUser(username, password, role = 'user') {
    const users = this.getUsers();
    if (users.find(u => u.username === username)) {
      throw new Error('Username already exists');
    }
    users.push({ username, password, role });
    this.set('lms_users', users);
  },
  validateUser(username, password, expectedRole = null) {
    const users = this.getUsers();
    const user = users.find(u => u.username === username && u.password === password);
    if (!user) throw new Error('Invalid credentials');
    if (expectedRole && user.role !== expectedRole) throw new Error(`Must login as ${expectedRole}`);
    return user;
  },

  // BOOKS
  getBooks() {
    return this.get('lms_books');
  },
  addBook(title, author) {
    const books = this.getBooks();
    books.push({
      id: this.generateId(),
      title,
      author,
      isIssued: false
    });
    this.set('lms_books', books);
  },
  updateBook(id, title, author) {
    const books = this.getBooks();
    const index = books.findIndex(b => b.id === id);
    if (index !== -1) {
      books[index].title = title;
      books[index].author = author;
      this.set('lms_books', books);
    }
  },
  deleteBook(id) {
    let books = this.getBooks();
    books = books.filter(b => b.id !== id);
    this.set('lms_books', books);
  },

  // TRANSACTIONS (Borrowing)
  getTransactions() {
    return this.get('lms_transactions');
  },
  borrowBook(bookId, username, dueDateStr) {
    const books = this.getBooks();
    const bookIndex = books.findIndex(b => b.id === bookId);
    
    if (bookIndex === -1) throw new Error('Book not found');
    if (books[bookIndex].isIssued) throw new Error('Book is already issued');

    // Check limit
    const trans = this.getTransactions();
    const activeLoans = trans.filter(t => t.username === username && !t.returned);
    if (activeLoans.length >= 3) {
      throw new Error('You have reached the maximum limit of 3 borrowed books.');
    }

    // Process
    books[bookIndex].isIssued = true;
    this.set('lms_books', books);

    trans.push({
      id: this.generateId(),
      bookId,
      username,
      borrowDate: new Date().toISOString(),
      dueDate: new Date(dueDateStr).toISOString(),
      returned: false
    });
    this.set('lms_transactions', trans);
  },
  returnBook(transactionId) {
    const trans = this.getTransactions();
    const tIndex = trans.findIndex(t => t.id === transactionId);
    
    if (tIndex === -1) throw new Error('Transaction not found');
    if (trans[tIndex].returned) throw new Error('Book already returned');

    trans[tIndex].returned = true;
    this.set('lms_transactions', trans);

    // Free the book
    const books = this.getBooks();
    const bookIndex = books.findIndex(b => b.id === trans[tIndex].bookId);
    if (bookIndex !== -1) {
      books[bookIndex].isIssued = false;
      this.set('lms_books', books);
    }
  }
};
