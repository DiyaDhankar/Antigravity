// Common UI Utilities

const UI = {
  showToast(message, type = 'success') {
    // Remove existing toast if any
    const existing = document.querySelector('.toast');
    if (existing) existing.remove();

    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    
    const icon = type === 'success' ? '✅' : type === 'error' ? '❌' : '⚠️';
    
    toast.innerHTML = `
      <span>${icon}</span>
      <div>${message}</div>
    `;

    document.body.appendChild(toast);

    // Trigger animation
    setTimeout(() => toast.classList.add('show'), 100);

    // Remove after 3 seconds
    setTimeout(() => {
      toast.classList.remove('show');
      setTimeout(() => toast.remove(), 300);
    }, 3000);
  },

  showModal(modalId) {
    const overlay = document.getElementById('modalOverlay');
    const modal = document.getElementById(modalId);
    if(overlay && modal) {
      overlay.classList.add('active');
      modal.style.display = 'block';
    }
  },

  hideModal() {
    const overlay = document.getElementById('modalOverlay');
    if(overlay) {
      overlay.classList.remove('active');
      // Hide all child modals
      const modals = overlay.querySelectorAll('.modal-content');
      modals.forEach(m => m.style.display = 'none');
    }
  },
  
  formatDate(dateString) {
    if (!dateString) return '-';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric', month: 'short', day: 'numeric'
    });
  }
};

// Global escape key to close modals
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    UI.hideModal();
  }
});
