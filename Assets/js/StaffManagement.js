window.StaffManagement = {
    init(container) {
        console.log("StaffManagement initialized");
        
        this.container = container;
        this.staff = [];
        this.currentStaffId = null;
        this.isEditMode = false;
        
        // API endpoint
        this.API_ENDPOINT = "../StaffManagement/api.php";
        
        this.setupEventListeners();
        this.initializeExistingStaff();
        this.setupTableEventListeners();
    },

    setupEventListeners() {
        // Add staff button
        const addStaffBtn = document.getElementById('add-staff-btn');
        if (addStaffBtn) {
            addStaffBtn.addEventListener('click', () => this.openAddStaffModal());
        }

        // Staff form submission
        const staffForm = document.getElementById('staff-form');
        if (staffForm) {
            staffForm.addEventListener('submit', (e) => this.handleStaffSubmit(e));
        }

        // Modal close button logic
        const closeBtn = document.querySelector('#staff-modal .close-btn');
        if (closeBtn) {
            closeBtn.onclick = () => this.closeStaffModal();
        }
        // Also close modal on outside click
        const modal = document.getElementById('staff-modal');
        if (modal) {
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    this.closeStaffModal();
                }
            });
        }

        // Search functionality
        const searchInput = document.getElementById('staff-search');
        if (searchInput) {
            searchInput.addEventListener('input', () => this.filterStaff());
        }

        // Department filter
        const deptFilter = document.getElementById('department-filter');
        if (deptFilter) {
            deptFilter.addEventListener('change', () => this.filterStaff());
        }

        // Status filter
        const statusFilter = document.getElementById('status-filter');
        if (statusFilter) {
            statusFilter.addEventListener('change', () => this.filterStaff());
        }
    },

    initializeExistingStaff() {
        // Get existing staff from the static table that's already rendered
        const tableRows = document.querySelectorAll('#staff-table-body tr');
        this.staff = [];
        
        tableRows.forEach((row, index) => {
            const cells = row.querySelectorAll('td');
            if (cells.length > 1) {
                this.staff.push({
                    staff_id: cells[1].textContent.trim(), // Badge Number
                    full_name: cells[2].textContent.trim(),
                    position: cells[3].textContent.trim(),
                    department: cells[4].textContent.trim(),
                    email: cells[5].textContent.trim(),
                    phone: cells[6].textContent.trim(),
                    status: cells[7].textContent.trim().toLowerCase(),
                    hire_date: cells[8].textContent.trim()
                });
            }
        });
        
        // Attach event listeners to existing buttons
        this.setupTableEventListeners();
    },

    setupTableEventListeners() {
        // Remove previous listeners to prevent double firing
        document.querySelectorAll('#staff-table-body .view-staff-btn').forEach(btn => {
            btn.replaceWith(btn.cloneNode(true));
        });
        document.querySelectorAll('#staff-table-body .edit-staff-btn').forEach(btn => {
            btn.replaceWith(btn.cloneNode(true));
        });
        document.querySelectorAll('#staff-table-body .deactivate-staff-btn').forEach(btn => {
            btn.replaceWith(btn.cloneNode(true));
        });
        // Re-attach listeners
        document.querySelectorAll('#staff-table-body .view-staff-btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.viewStaff(e.target.dataset.id));
        });
        document.querySelectorAll('#staff-table-body .edit-staff-btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.editStaff(e.target.dataset.id));
        });
        document.querySelectorAll('#staff-table-body .deactivate-staff-btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.deactivateStaff(e.target.dataset.id));
        });
    },

    loadStaff() {
        console.log("Loading staff...");
        
        // Placeholder data
        const staff = [
            {
                id: 1,
                firstName: "John",
                lastName: "Doe",
                position: "Officer",
                department: "Security",
                badgeNumber: "001",
                email: "john.doe@jail.com",
                phone: "09123456789",
                status: "Active",
                hireDate: "2023-01-15"
            },
            {
                id: 2,
                firstName: "Jane",
                lastName: "Smith",
                position: "Nurse",
                department: "Medical",
                badgeNumber: "002",
                email: "jane.smith@jail.com",
                phone: "09123456790",
                status: "Active",
                hireDate: "2023-02-20"
            }
        ];

        this.renderStaff(staff);
    },

    renderStaff(staff) {
        const staffTable = document.getElementById('staff-table-body');
        if (!staffTable) return;

        staffTable.innerHTML = '';

        staff.forEach(member => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${member.badgeNumber}</td>
                <td>${member.firstName} ${member.lastName}</td>
                <td>${member.position}</td>
                <td>${member.department}</td>
                <td>${member.email}</td>
                <td>${member.phone}</td>
                <td><span class="status ${member.status.toLowerCase()}">${member.status}</span></td>
                <td>${member.hireDate}</td>
                <td>
                    <button class="edit-staff-btn" data-id="${member.id}">Edit</button>
                    <button class="view-staff-btn" data-id="${member.id}">View</button>
                    <button class="deactivate-staff-btn" data-id="${member.id}">Deactivate</button>
                </td>
            `;

            staffTable.appendChild(row);
        });

        this.attachStaffEventListeners();
    },

    attachStaffEventListeners() {
        const editButtons = document.querySelectorAll('.edit-staff-btn');
        editButtons.forEach(btn => {
            btn.addEventListener('click', (e) => this.editStaff(e.target.dataset.id));
        });

        const viewButtons = document.querySelectorAll('.view-staff-btn');
        viewButtons.forEach(btn => {
            btn.addEventListener('click', (e) => this.viewStaff(e.target.dataset.id));
        });

        const deactivateButtons = document.querySelectorAll('.deactivate-staff-btn');
        deactivateButtons.forEach(btn => {
            btn.addEventListener('click', (e) => this.deactivateStaff(e.target.dataset.id));
        });
    },

    openAddStaffModal() {
        const modal = document.getElementById('staff-modal');
        const title = document.getElementById('modal-title');
        const form = document.getElementById('staff-form');
        
        if (modal) {
            modal.style.display = 'flex';
            title.textContent = 'Add New Staff';
            form.reset();
            document.getElementById('staff-id').value = '';
            this.isEditMode = false;
            this.currentStaffId = null;
        }
    },

    async handleStaffSubmit(e) {
        e.preventDefault();
        const staffId = document.getElementById('staff-id').value;
        const firstName = document.getElementById('first-name').value.trim();
        const lastName = document.getElementById('last-name').value.trim();
        const position = document.getElementById('position').value.trim();
        const department = document.getElementById('department').value;
        const badgeNumber = document.getElementById('badge-number').value.trim();
        const email = document.getElementById('email').value.trim();
        const phone = document.getElementById('phone').value.trim();
        const hireDate = document.getElementById('hire-date').value;
        const status = document.getElementById('status').value;

        // Basic validation
        if (!firstName || !lastName || !position || !department || !badgeNumber || !hireDate || !status) {
            this.showMessage('Please fill in all required fields.', 'error');
            return;
        }

        const formData = new FormData();
        formData.append('action', 'save_staff');
        formData.append('first_name', firstName);
        formData.append('last_name', lastName);
        formData.append('position', position);
        formData.append('department', department);
        formData.append('badge_number', badgeNumber);
        formData.append('email', email);
        formData.append('phone', phone);
        formData.append('hire_date', hireDate);
        formData.append('status', status);
        if (staffId) {
            formData.append('staff_id', staffId);
        }

        try {
            const response = await fetch(this.API_ENDPOINT, {
                method: 'POST',
                body: formData
            });
            const result = await response.json();
            if (result.success) {
                this.showMessage(result.message, 'success');
                this.closeStaffModal();
                location.reload();
            } else {
                this.showMessage('Error: ' + result.message, 'error');
            }
        } catch (error) {
            this.showMessage('Error: ' + error.message, 'error');
        }
    },

    editStaff(staffId) {
    // ...existing code...
    },

    viewStaff(staffId) {
    // ...existing code...
    },

    deactivateStaff(staffId) {
        if (confirm('Are you sure you want to deactivate this staff member?')) {
            // Use an async IIFE to allow await
            (async () => {
                try {
                    const formData = new FormData();
                    formData.append('action', 'save_staff');
                    formData.append('staff_id', staffId);
                    formData.append('status', 'Inactive');
                    const response = await fetch(this.API_ENDPOINT, {
                        method: 'POST',
                        body: formData
                    });
                    const result = await response.json();
                    if (result.success) {
                        this.showMessage(result.message, 'success');
                        location.reload();
                    } else {
                        this.showMessage('Error: ' + result.message, 'error');
                    }
                } catch (error) {
                    this.showMessage('Error deactivating staff: ' + error.message, 'error');
                }
            })();
        }
    },

    filterStaff() {
        const searchTerm = document.getElementById('staff-search')?.value.toLowerCase() || '';
        const deptFilter = document.getElementById('department-filter')?.value || '';
        const statusFilter = document.getElementById('status-filter')?.value || '';
        const staffTable = document.getElementById('staff-table-body');
        if (!staffTable) return;

        // Get all rows
        const rows = staffTable.querySelectorAll('tr');
        rows.forEach(row => {
            const cells = row.querySelectorAll('td');
            if (cells.length < 9) return;
            const fullName = cells[2].textContent.toLowerCase();
            const department = cells[4].textContent;
            const status = cells[7].textContent;
            // Filter logic
            let show = true;
            if (searchTerm && !fullName.includes(searchTerm)) show = false;
            if (deptFilter && department !== deptFilter) show = false;
            if (statusFilter && status !== statusFilter) show = false;
            row.style.display = show ? '' : 'none';
        });
    },

    async viewStaff(staffId) {
        try {
            const response = await fetch(`${this.API_ENDPOINT}?action=get_staff&staff_id=${staffId}`);
            const result = await response.json();
            
            if (result.success) {
                const staff = result.data;
                let detailsHtml = `
                    <div style="padding: 20px;">
                        <h2>Staff Details</h2>
                        <p><strong>Staff ID:</strong> ${staff.staff_id}</p>
                        <p><strong>Name:</strong> ${staff.full_name}</p>
                        <p><strong>Position:</strong> ${staff.position}</p>
                        <p><strong>Department:</strong> ${staff.department}</p>
                        <p><strong>Badge Number:</strong> ${staff.badge_number}</p>
                        <p><strong>Email:</strong> ${staff.email}</p>
                        <p><strong>Phone:</strong> ${staff.phone}</p>
                        <p><strong>Status:</strong> <span class="status ${staff.status}">${staff.status}</span></p>
                        <p><strong>Hire Date:</strong> ${staff.hire_date}</p>
                    </div>
                `;
                this.showModal(detailsHtml);
            } else {
                this.showMessage('Error loading staff details: ' + result.message, 'error');
            }
        } catch (error) {
            this.showMessage('Error loading staff details: ' + error.message, 'error');
        }
    },

    async editStaff(staffId) {
        try {
            const response = await fetch(`${this.API_ENDPOINT}?action=get_staff&staff_id=${staffId}`);
            const result = await response.json();
            
            if (result.success) {
                const staff = result.data;
                
                // Fill form with staff data
                document.getElementById('staff-id').value = staff.staff_id;
                document.getElementById('first-name').value = staff.first_name || '';
                document.getElementById('last-name').value = staff.last_name || '';
                document.getElementById('position').value = staff.position || '';
                document.getElementById('department').value = staff.department || '';
                document.getElementById('badge-number').value = staff.badge_number || '';
                document.getElementById('email').value = staff.email || '';
                document.getElementById('phone').value = staff.phone || '';
                document.getElementById('hire-date').value = staff.hire_date || '';
                document.getElementById('status').value = staff.status || '';
                
                // Show modal in edit mode
                const modal = document.getElementById('staff-modal');
                const title = document.getElementById('modal-title');
                
                modal.style.display = 'flex';
                title.textContent = 'Edit Staff';
                this.isEditMode = true;
                this.currentStaffId = staffId;
            } else {
                this.showMessage('Error loading staff: ' + result.message, 'error');
            }
        } catch (error) {
            this.showMessage('Error loading staff: ' + error.message, 'error');
        }
    },

    async deactivateStaff(staffId) {
        if (confirm('Are you sure you want to deactivate this staff member?')) {
            // Use an async IIFE to allow await
            (async () => {
                try {
                    const formData = new FormData();
                    formData.append('action', 'save_staff');
                    formData.append('staff_id', staffId);
                    formData.append('status', 'Inactive');
                    const response = await fetch(this.API_ENDPOINT, {
                        method: 'POST',
                        body: formData
                    });
                    const result = await response.json();
                    if (result.success) {
                        this.showMessage(result.message, 'success');
                        location.reload();
                    } else {
                        this.showMessage('Error: ' + result.message, 'error');
                    }
                } catch (error) {
                    this.showMessage('Error deactivating staff: ' + error.message, 'error');
                }
            })();
        }
    },

    async handleStaffSubmit(e) {
        e.preventDefault();
        const staffId = document.getElementById('staff-id').value;
        const firstName = document.getElementById('first-name').value.trim();
        const lastName = document.getElementById('last-name').value.trim();
        const position = document.getElementById('position').value.trim();
        const department = document.getElementById('department').value;
        const badgeNumber = document.getElementById('badge-number').value.trim();
        const email = document.getElementById('email').value.trim();
        const phone = document.getElementById('phone').value.trim();
        const hireDate = document.getElementById('hire-date').value;
        const status = document.getElementById('status').value;

        // Basic validation
        if (!firstName || !lastName || !position || !department || !badgeNumber || !hireDate || !status) {
            this.showMessage('Please fill in all required fields.', 'error');
            return;
        }

        const formData = new FormData();
        formData.append('action', 'save_staff');
        formData.append('first_name', firstName);
        formData.append('last_name', lastName);
        formData.append('position', position);
        formData.append('department', department);
        formData.append('badge_number', badgeNumber);
        formData.append('email', email);
        formData.append('phone', phone);
        formData.append('hire_date', hireDate);
        formData.append('status', status);
        if (staffId) {
            formData.append('staff_id', staffId);
        }

        try {
            const response = await fetch(this.API_ENDPOINT, {
                method: 'POST',
                body: formData
            });
            const result = await response.json();
            if (result.success) {
                this.showMessage(result.message, 'success');
                this.closeStaffModal();
                location.reload();
            } else {
                this.showMessage('Error: ' + result.message, 'error');
            }
        } catch (error) {
            this.showMessage('Error: ' + error.message, 'error');
        }
    },

    openAddStaffModal() {
        const modal = document.getElementById('staff-modal');
        const title = document.getElementById('modal-title');
        const form = document.getElementById('staff-form');
        
        if (modal) {
            modal.style.display = 'flex';
            title.textContent = 'Add New Staff';
            form.reset();
            document.getElementById('staff-id').value = '';
            this.isEditMode = false;
            this.currentStaffId = null;
        }
    },

    closeStaffModal() {
        const modal = document.getElementById('staff-modal');
        if (modal) {
            modal.style.display = 'none';
        }
    },

    filterStaff() {
        const searchTerm = document.getElementById('staff-search')?.value.toLowerCase() || '';
        const deptFilter = document.getElementById('department-filter')?.value || '';
        const statusFilter = document.getElementById('status-filter')?.value || '';
        const staffTable = document.getElementById('staff-table-body');
        if (!staffTable) return;

        // Get all rows
        const rows = staffTable.querySelectorAll('tr');
        rows.forEach(row => {
            const cells = row.querySelectorAll('td');
            if (cells.length < 9) return;
            const fullName = cells[2].textContent.toLowerCase();
            const department = cells[4].textContent;
            const status = cells[7].textContent;
            // Filter logic
            let show = true;
            if (searchTerm && !fullName.includes(searchTerm)) show = false;
            if (deptFilter && department !== deptFilter) show = false;
            if (statusFilter && status !== statusFilter) show = false;
            row.style.display = show ? '' : 'none';
        });
    },

    showMessage(message, type) {
        // Simple alert for now - can be enhanced with toast notifications
        alert(message);
    },

    showModal(content) {
        // Create a simple modal for viewing staff details
        const modal = document.createElement('div');
        modal.style.cssText = `
            position: fixed; top: 0; left: 0; width: 100%; height: 100%; 
            background: rgba(0,0,0,0.5); z-index: 10000; display: flex; 
            justify-content: center; align-items: center;
        `;
        const modalContent = document.createElement('div');
        modalContent.style.cssText = `
            background: white; padding: 0; border-radius: 8px; 
            max-width: 500px; width: 90%; max-height: 80%; overflow-y: auto;
        `;
        modalContent.innerHTML = `
            <div style="border-bottom: 1px solid #eee; padding: 15px 20px; position:relative;">
                <h3 style="margin: 0;">Staff Details</h3>
                <button id="view-modal-close-btn" style="position:absolute;top:10px;right:15px;background:none;border:none;font-size:24px;cursor:pointer;">&times;</button>
            </div>
            <div style="padding: 20px;">${content}</div>
        `;
        modal.className = 'modal-overlay';
        modal.appendChild(modalContent);
        document.body.appendChild(modal);
        // Close modal when clicking outside
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.remove();
            }
        });
        // Close modal on close button
        modalContent.querySelector('#view-modal-close-btn').onclick = () => {
            modal.remove();
        };
    },

    destroy() {
        console.log("StaffManagement destroyed");
    }
};

