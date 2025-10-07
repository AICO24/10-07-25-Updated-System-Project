window.BookingUI = {
    init(container) {
	console.log("BookingUI initialized");

        // Wait for DOM elements to be available
        setTimeout(() => {
            this.initializeElements();
            this.setupEventListeners();
            this.fetchData();
        }, 100);
    },

    initializeElements() {
        this.tableBody = document.getElementById('users-table-body');
        this.addBookingBtn = document.getElementById('add-booking-btn');
        this.crudModal = document.getElementById('crud-modal');
        this.modalTitle = document.getElementById('modal-title');
        this.closeModalBtn = document.querySelector('.close-btn');
        this.bookingForm = document.getElementById('booking-form');
        this.searchInput = document.getElementById('search-input');
        this.genderFilter = document.getElementById('gender-filter');
        this.ageFilter = document.getElementById('age-filter');
        this.prevBtn = document.getElementById('prev-btn');
        this.nextBtn = document.getElementById('next-btn');
        this.pageInfoSpan = document.getElementById('page-info');
        this.saveBtn = document.getElementById('save-btn');
        this.refreshButton = document.getElementById('refreshButton');
    },

    setupEventListeners() {
        this.API_ENDPOINT = "../Booking/api.php";
        this.bookings = [];
        this.currentPage = 1;
        this.rowsPerPage = 5;
        this.currentBookingId = null;
        this.currentAction = 'add';

        if (this.refreshButton) {
            this.refreshButton.addEventListener('click', () => window.location.reload());
        }

        if (this.addBookingBtn) {
            this.addBookingBtn.addEventListener('click', () => this.openAddModal());
        }

        if (this.closeModalBtn) {
            this.closeModalBtn.addEventListener('click', () => this.closeModal());
        }

        if (this.bookingForm) {
            this.bookingForm.addEventListener('submit', (e) => this.handleFormSubmit(e));
        }

        if (this.searchInput) {
            this.searchInput.addEventListener('input', () => this.fetchData());
        }

        if (this.genderFilter) {
            this.genderFilter.addEventListener('change', () => this.fetchData());
        }

        if (this.ageFilter) {
            this.ageFilter.addEventListener('change', () => this.fetchData());
        }

        if (this.prevBtn) {
            this.prevBtn.addEventListener('click', () => this.previousPage());
        }

        if (this.nextBtn) {
            this.nextBtn.addEventListener('click', () => this.nextPage());
        }
    },

    async fetchData() {
        try {
            const response = await fetch(`${this.API_ENDPOINT}?page=${this.currentPage}&search=${this.searchInput?.value || ''}&gender=${this.genderFilter?.value || ''}&age=${this.ageFilter?.value || ''}`);
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            const data = await response.json();
            if (data.success) {
                this.bookings = data.data;
                this.renderTable();
                this.updatePagination(data.total_pages, data.current_page);
            } else {
                this.showToast(data.message, 'error');
            }
        } catch (error) {
            this.showToast('Error fetching data: ' + error.message, 'error');
            console.error('Fetch error:', error);
        }
    },

    renderTable() {
        if (!this.tableBody) return;
        
        this.tableBody.innerHTML = '';
        
        if (this.bookings.length === 0) {
            this.tableBody.innerHTML = '<tr><td colspan="12">No bookings found.</td></tr>';
            return;
        }
        
        this.bookings.forEach((booking, index) => {
            const row = this.tableBody.insertRow();
            row.innerHTML = `
                <td>${((this.currentPage - 1) * this.rowsPerPage) + index + 1}</td>
                <td>${booking.booking_id}</td>
                <td>${booking.full_name}</td>
                <td>${booking.age}</td>
                <td>${booking.gender}</td>
                <td>${booking.charge}</td>
                <td><span class="status ${booking.status.toLowerCase().replace(' ', '-')}">${booking.status}</span></td>
                <td>${this.formatDateTime(booking.booked_at)}</td>
                <td>${booking.arresting_officer || 'N/A'}</td>
                <td>$${booking.bail_amount || '0.00'}</td>
                <td>${this.formatDateTime(booking.last_update)}</td>
                <td>
                    <button class="view-btn" data-id="${booking.booking_id}">View</button>
                    <button class="edit-btn" data-id="${booking.booking_id}">Edit</button>
                    <button class="delete-btn" data-id="${booking.booking_id}">Delete</button>
                </td>
            `;
        });
        
        this.attachTableEventListeners();
    },

    attachTableEventListeners() {
        if (!this.tableBody) return;

        this.tableBody.querySelectorAll('.view-btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.viewBooking(e.target.dataset.id));
        });

        this.tableBody.querySelectorAll('.edit-btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.editBooking(e.target.dataset.id));
        });

        this.tableBody.querySelectorAll('.delete-btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.deleteBooking(e.target.dataset.id));
        });
    },

    async viewBooking(bookingId) {
        try {
            const response = await fetch(`${this.API_ENDPOINT}?action=get_single&id=${bookingId}`);
            const data = await response.json();
            
            if (data.success) {
                this.populateModal(data.data, 'view');
                this.crudModal.style.display = 'flex';
            } else {
                this.showToast(data.message, 'error');
            }
        } catch (error) {
            this.showToast('Error loading booking: ' + error.message, 'error');
        }
    },

    async editBooking(bookingId) {
        try {
            const response = await fetch(`${this.API_ENDPOINT}?action=get_single&id=${bookingId}`);
            const data = await response.json();
            
            if (data.success) {
                this.populateModal(data.data, 'edit');
                this.crudModal.style.display = 'flex';
            } else {
                this.showToast(data.message, 'error');
            }
        } catch (error) {
            this.showToast('Error loading booking: ' + error.message, 'error');
        }
    },

    async deleteBooking(bookingId) {
        if (confirm('Are you sure you want to delete this booking?')) {
        try {
            const formData = new FormData();
                formData.append('action', 'delete');
                formData.append('booking_id', bookingId);

                const response = await fetch(this.API_ENDPOINT, {
                method: 'POST',
                    body: formData
                });

                const data = await response.json();
                
                if (data.success) {
                    this.showToast(data.message, 'success');
                    this.fetchData();
            } else {
                    this.showToast(data.message, 'error');
            }
        } catch (error) {
                this.showToast('Error deleting booking: ' + error.message, 'error');
            }
        }
    },

    openAddModal() {
        this.modalTitle.textContent = 'Add New Booking';
        this.bookingForm.reset();
        this.currentBookingId = null;
        this.currentAction = 'add';
        this.crudModal.style.display = 'flex';
    },

    closeModal() {
        this.crudModal.style.display = 'none';
    },

    populateModal(booking, action) {
        this.currentAction = action;
        this.currentBookingId = booking.booking_id;
        
        if (action === 'view') {
            this.modalTitle.textContent = 'View Booking Details';
            this.bookingForm.querySelectorAll('input, select, textarea').forEach(field => {
                field.disabled = true;
            });
            this.saveBtn.style.display = 'none';
        } else {
            this.modalTitle.textContent = 'Edit Booking';
            this.bookingForm.querySelectorAll('input, select, textarea').forEach(field => {
                field.disabled = false;
            });
            this.saveBtn.style.display = 'block';
        }

    // Populate form fields (use correct IDs with underscores)
    document.getElementById('booking_id').value = booking.booking_id || '';
    document.getElementById('inmate_id').value = booking.inmate_id || '';
    document.getElementById('full_name').value = booking.full_name || '';
    document.getElementById('age').value = booking.age || '';
    document.getElementById('gender').value = booking.gender || '';
    document.getElementById('charge').value = booking.charge || '';
    document.getElementById('status').value = booking.status || '';
    document.getElementById('booked_at').value = booking.booked_at ? booking.booked_at.substring(0, 16) : '';
    document.getElementById('arresting_officer').value = booking.arresting_officer || '';
    document.getElementById('bail_amount').value = booking.bail_amount || '';
    },

    async handleFormSubmit(e) {
        e.preventDefault();
        
        const formData = new FormData(this.bookingForm);
        formData.append('action', this.currentAction === 'add' ? 'create' : 'update');
        
        if (this.currentBookingId) {
            formData.append('booking_id', this.currentBookingId);
        }

        try {
            const response = await fetch(this.API_ENDPOINT, {
                method: 'POST',
                body: formData
            });

            const data = await response.json();

            if (data.success) {
                this.showToast(data.message, 'success');
                this.closeModal();
                this.fetchData();
            } else {
                this.showToast(data.message, 'error');
            }
        } catch (error) {
            this.showToast('Error saving booking: ' + error.message, 'error');
        }
    },

    updatePagination(totalPages, currentPage) {
        if (this.pageInfoSpan) {
            this.pageInfoSpan.textContent = `Page ${currentPage} of ${totalPages}`;
        }
        
        if (this.prevBtn) {
            this.prevBtn.disabled = currentPage === 1;
        }
        
        if (this.nextBtn) {
            this.nextBtn.disabled = currentPage === totalPages;
        }
    },

    previousPage() {
        if (this.currentPage > 1) {
            this.currentPage--;
            this.fetchData();
        }
    },

    nextPage() {
        this.currentPage++;
        this.fetchData();
    },

    formatDateTime(dateString) {
        if (!dateString) return 'N/A';
        return new Date(dateString).toLocaleString();
    },

    showToast(message, type) {
        // Simple alert for now - can be enhanced with toast notifications
        alert(message);
    },

    destroy() {
        console.log("BookingUI destroyed");
    }
};