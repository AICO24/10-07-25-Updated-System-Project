window.VisitorManagement = {
    init(container) {
        console.log("VisitorManagement initialized");
        
        // Wait for DOM elements to be available
        setTimeout(() => {
            this.initializeElements();
            this.setupEventListeners();
            this.loadVisitors();
        }, 100);
    },

    initializeElements() {
        this.tableBody = document.getElementById('visitors-table-body');
        this.addVisitorBtn = document.getElementById('add-visitor-btn');
        this.visitorModal = document.getElementById('visitor-modal');
        this.modalTitle = document.getElementById('modal-title');
        this.closeModalBtn = document.querySelector('.close-btn');
        this.visitorForm = document.getElementById('visitor-form');
        this.searchInput = document.getElementById('visitor-search');
        this.statusFilter = document.getElementById('status-filter');
        this.saveVisitorBtn = document.getElementById('save-visitor-btn');
        this.scanQrBtn = document.createElement('button');
        this.scanQrBtn.textContent = 'Scan QR';
        this.scanQrBtn.className = 'btn-primary';
        document.querySelector('.title').appendChild(this.scanQrBtn);
    },

    setupEventListeners() {
        this.visitors = [];
        this.currentVisitorId = null;
        this.isEditMode = false;
        this.API_ENDPOINT = "../VisitorManagement/api.php";

        if (this.addVisitorBtn) {
            this.addVisitorBtn.addEventListener('click', () => this.openVisitorModal());
        }

        if (this.closeModalBtn) {
            this.closeModalBtn.addEventListener('click', () => this.closeVisitorModal());
        }

        if (this.visitorForm) {
            this.visitorForm.addEventListener('submit', (e) => this.handleFormSubmit(e));
        }

        if (this.searchInput) {
            this.searchInput.addEventListener('input', () => this.filterVisitors());
        }

        if (this.statusFilter) {
            this.statusFilter.addEventListener('change', () => this.filterVisitorsByStatus());
        }

        if (this.scanQrBtn) {
            this.scanQrBtn.addEventListener('click', () => this.openQrScanModal());
        }
    },

    async loadVisitors() {
        try {
            const response = await fetch(`${this.API_ENDPOINT}?action=visitors`);
            const result = await response.json();
            
            if (result.success) {
                this.visitors = result.data;
                this.renderVisitors();
            } else {
                this.showMessage('Error loading visitors: ' + result.message, 'error');
            }
        } catch (error) {
            console.error('Error loading visitors:', error);
            this.showMessage('Error loading visitors: ' + error.message, 'error');
        }
    },

    initializeExistingVisitors() {
        // Get existing visitors from the static table that's already rendered
        const tableRows = document.querySelectorAll('#visitors-table-body tr');
        this.visitors = [];
        
        tableRows.forEach((row, index) => {
            const cells = row.querySelectorAll('td');
            if (cells.length > 1) {
                this.visitors.push({
                    visitor_id: cells[1].textContent.trim(),
                    full_name: cells[2].textContent.trim(),
                    contact_number: cells[3].textContent.trim(),
                    company: cells[4].textContent.trim(),
                    purpose: cells[5].textContent.trim(),
                    person_to_visit: cells[6].textContent.trim(),
                    status: cells[7].textContent.trim().toLowerCase()
                });
            }
        });
        
        // Attach event listeners to existing buttons
        this.attachTableEventListeners();
    },

    renderVisitors() {
        const tableBody = document.getElementById('visitors-table-body');
        if (!tableBody) return;
        tableBody.innerHTML = '';
        this.visitors.forEach((visitor, index) => {
            const row = tableBody.insertRow();
            row.innerHTML = `
                <td>${index + 1}</td>
                <td>${visitor.visitor_id}</td>
                <td>${visitor.full_name}</td>
                <td>${visitor.contact_number}</td>
                <td>${visitor.company || 'N/A'}</td>
                <td>${visitor.purpose}</td>
                <td>${visitor.person_to_visit}</td>
                <td><span class="status ${visitor.status}">${visitor.status.charAt(0).toUpperCase() + visitor.status.slice(1)}</span></td>
                <td>${visitor.check_in_time ? new Date(visitor.check_in_time).toLocaleString() : '-'}</td>
                <td>${visitor.check_out_time ? new Date(visitor.check_out_time).toLocaleString() : '-'}</td>
                <td>${visitor.queue_number || '-'}</td>
                <td>
                    <button class="view-visitor-btn" data-id="${visitor.visitor_id}">View</button>
                    <button class="edit-visitor-btn" data-id="${visitor.visitor_id}">Edit</button>
                    <button class="checkin-btn" data-id="${visitor.visitor_id}" ${visitor.status === 'inside' ? 'disabled' : ''}>Check In</button>
                    <button class="checkout-btn" data-id="${visitor.visitor_id}" ${visitor.status === 'out' ? 'disabled' : ''}>Check Out</button>
                </td>
            `;
        });
        this.setupTableEventListeners();
    },

    attachVisitorEvents() {
        // Edit buttons
        document.querySelectorAll('.edit-btn').forEach(btn => {
            btn.onclick = () => {
                const visitorId = btn.dataset.id;
                this.editVisitor(visitorId);
            };
        });

        // Delete buttons
        document.querySelectorAll('.delete-btn').forEach(btn => {
            btn.onclick = () => {
                const visitorId = btn.dataset.id;
                if (confirm('Are you sure you want to delete this visitor?')) {
                    this.deleteVisitor(visitorId);
                }
            };
        });
    },

    setupTableEventListeners() {
        // Add event listeners to existing table buttons
        document.querySelectorAll('#visitors-table-body .view-visitor-btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.viewVisitor(e.target.dataset.id));
        });
        
        document.querySelectorAll('#visitors-table-body .edit-visitor-btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.editVisitor(e.target.dataset.id));
        });
        
        document.querySelectorAll('#visitors-table-body .checkin-btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.checkInVisitor(e.target.dataset.id));
        });
        
        document.querySelectorAll('#visitors-table-body .checkout-btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.checkOutVisitor(e.target.dataset.id));
        });
    },

    openVisitorModal() {
        const modal = document.getElementById('visitor-modal');
        const title = document.getElementById('modal-title');
        const form = document.getElementById('visitor-form');
        const visitorIdInput = document.getElementById('visitor-id');
        
        if (modal) {
            modal.style.display = 'flex';
            title.textContent = 'Add New Visitor';
            form.reset();
            visitorIdInput.value = '';
            this.isEditMode = false;
            this.currentVisitorId = null;
        }
    },

    closeVisitorModal() {
        const modal = document.getElementById('visitor-modal');
        if (modal) {
            modal.style.display = 'none';
        }
    },

    async handleFormSubmit(e) {
        e.preventDefault();
        
        const formData = new FormData();
        const visitorId = document.getElementById('visitor-id').value;
        
        // Collect form data
        formData.append('action', 'save_visitor');
        formData.append('first_name', document.getElementById('first-name').value);
        formData.append('last_name', document.getElementById('last-name').value);
        formData.append('contact_number', document.getElementById('contact-number').value);
        formData.append('company', document.getElementById('company').value);
        formData.append('purpose', document.getElementById('purpose').value);
        formData.append('person_to_visit', document.getElementById('person-to-visit').value);
        formData.append('status', document.getElementById('status').value);
        
        if (visitorId) {
            formData.append('visitor_id', visitorId);
        }

        try {
            const response = await fetch(this.API_ENDPOINT, {
                method: 'POST',
                body: formData
            });
            const result = await response.json();
            if (result.success) {
                this.showMessage(result.message, 'success');
                this.closeVisitorModal();
                this.loadVisitors(); // Reload the table
                // Show QR code after successful registration
                if (!visitorId && result.visitor_id) {
                    this.showQRCode(result.visitor_id);
                }
            } else {
                this.showMessage('Error: ' + result.message, 'error');
            }
        } catch (error) {
            this.showMessage('Error: ' + error.message, 'error');
        }
    },

    showQRCode(visitorId) {
        // Create modal for QR code
        const modal = document.createElement('div');
        modal.style.cssText = `position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.5); z-index: 10000; display: flex; justify-content: center; align-items: center;`;
        const modalContent = document.createElement('div');
        modalContent.style.cssText = `background: white; padding: 30px; border-radius: 8px; max-width: 350px; width: 90%; text-align: center;`;
        modalContent.innerHTML = `<h3>Visitor QR Code</h3><canvas id="visitor-qr-canvas"></canvas><p style="margin-top:10px;">Scan this QR code for visitor identification.</p><button id="close-qr-btn" style="margin-top:15px;">Close</button>`;
        modal.appendChild(modalContent);
        document.body.appendChild(modal);
        // Generate QR code
        const qr = new QRious({
            element: document.getElementById('visitor-qr-canvas'),
            value: visitorId,
            size: 200
        });
        document.getElementById('close-qr-btn').onclick = () => modal.remove();
    },

    async editVisitor(visitorId) {
        try {
            const response = await fetch(`${this.API_ENDPOINT}?action=get_visitor&visitor_id=${visitorId}`);
            const result = await response.json();
            
            if (result.success) {
                const visitor = result.data;
                
                // Fill form with visitor data
                document.getElementById('visitor-id').value = visitor.visitor_id;
                document.getElementById('first-name').value = visitor.first_name || '';
                document.getElementById('last-name').value = visitor.last_name || '';
                document.getElementById('contact-number').value = visitor.contact_number;
                document.getElementById('company').value = visitor.company || '';
                document.getElementById('purpose').value = visitor.purpose;
                document.getElementById('person-to-visit').value = visitor.person_to_visit;
                document.getElementById('status').value = visitor.status;
                
                // Show modal in edit mode
                const modal = document.getElementById('visitor-modal');
                const title = document.getElementById('modal-title');
                
                modal.style.display = 'flex';
                title.textContent = 'Edit Visitor';
                this.isEditMode = true;
                this.currentVisitorId = visitorId;
            } else {
                this.showMessage('Error loading visitor: ' + result.message, 'error');
            }
        } catch (error) {
            this.showMessage('Error loading visitor: ' + error.message, 'error');
        }
    },

    async deleteVisitor(visitorId) {
        try {
            const formData = new FormData();
            formData.append('action', 'delete_visitor');
            formData.append('visitor_id', visitorId);

            const response = await fetch(this.API_ENDPOINT, {
                method: 'POST',
                body: formData
            });

            const result = await response.json();
            
            if (result.success) {
                this.showMessage(result.message, 'success');
                this.loadVisitors(); // Reload the table
            } else {
                this.showMessage('Error: ' + result.message, 'error');
            }
        } catch (error) {
            this.showMessage('Error: ' + error.message, 'error');
        }
    },

    filterVisitors() {
        if (!this.tableBody) return;
        const searchValue = this.searchInput ? this.searchInput.value.trim().toLowerCase() : '';
        const filtered = this.visitors.filter(visitor => {
            return (
                visitor.full_name && visitor.full_name.toLowerCase().includes(searchValue)) ||
                (visitor.contact_number && visitor.contact_number.toLowerCase().includes(searchValue)) ||
                (visitor.company && visitor.company.toLowerCase().includes(searchValue)) ||
                (visitor.purpose && visitor.purpose.toLowerCase().includes(searchValue)) ||
                (visitor.person_to_visit && visitor.person_to_visit.toLowerCase().includes(searchValue));
        });
        this.renderFilteredVisitors(filtered);
    },

    filterVisitorsByStatus() {
        if (!this.tableBody) return;
        const statusValue = this.statusFilter ? this.statusFilter.value : '';
        const filtered = statusValue === '' ? this.visitors : this.visitors.filter(visitor => visitor.status === statusValue);
        this.renderFilteredVisitors(filtered);
    },

    renderFilteredVisitors(filteredVisitors) {
        this.tableBody.innerHTML = '';
        filteredVisitors.forEach((visitor, index) => {
            const row = this.tableBody.insertRow();
            row.innerHTML = `
                <td>${index + 1}</td>
                <td>${visitor.visitor_id}</td>
                <td>${visitor.full_name}</td>
                <td>${visitor.contact_number}</td>
                <td>${visitor.company || 'N/A'}</td>
                <td>${visitor.purpose}</td>
                <td>${visitor.person_to_visit}</td>
                <td><span class="status ${visitor.status}">${visitor.status.charAt(0).toUpperCase() + visitor.status.slice(1)}</span></td>
                <td>${visitor.check_in_time ? new Date(visitor.check_in_time).toLocaleString() : '-'}</td>
                <td>${visitor.check_out_time ? new Date(visitor.check_out_time).toLocaleString() : '-'}</td>
                <td>${visitor.queue_number || '-'}</td>
                <td>
                    <button class="view-visitor-btn" data-id="${visitor.visitor_id}">View</button>
                    <button class="edit-visitor-btn" data-id="${visitor.visitor_id}">Edit</button>
                    <button class="checkin-btn" data-id="${visitor.visitor_id}" ${visitor.status === 'inside' ? 'disabled' : ''}>Check In</button>
                    <button class="checkout-btn" data-id="${visitor.visitor_id}" ${visitor.status === 'out' ? 'disabled' : ''}>Check Out</button>
                </td>
            `;
        });
        this.setupTableEventListeners();
    },

    formatDate(dateString) {
        if (!dateString) return 'N/A';
        return new Date(dateString).toLocaleDateString();
    },

    showMessage(message, type) {
        // Simple alert for now - can be enhanced with toast notifications
        alert(message);
    },

    async viewVisitor(visitorId) {
        try {
            const response = await fetch(`${this.API_ENDPOINT}?action=get_visitor&visitor_id=${visitorId}`);
            const result = await response.json();
            
            if (result.success) {
                const visitor = result.data;
                let detailsHtml = `
                    <div style="padding: 20px;">
                        <h2>Visitor Details</h2>
                        <p><strong>Visitor ID:</strong> ${visitor.visitor_id}</p>
                        <p><strong>Name:</strong> ${visitor.full_name}</p>
                        <p><strong>Contact:</strong> ${visitor.contact_number}</p>
                        <p><strong>Company:</strong> ${visitor.company || 'N/A'}</p>
                        <p><strong>Purpose:</strong> ${visitor.purpose}</p>
                        <p><strong>Person to Visit:</strong> ${visitor.person_to_visit}</p>
                        <p><strong>Status:</strong> <span class="status ${visitor.status}">${visitor.status}</span></p>
                        <p><strong>Check In:</strong> ${visitor.check_in_time ? new Date(visitor.check_in_time).toLocaleString() : 'Not checked in'}</p>
                        <p><strong>Check Out:</strong> ${visitor.check_out_time ? new Date(visitor.check_out_time).toLocaleString() : 'Not checked out'}</p>
                        <p><strong>Queue #:</strong> ${visitor.queue_number || 'N/A'}</p>
                    </div>
                `;
                this.showModal(detailsHtml);
            } else {
                this.showMessage('Error loading visitor details: ' + result.message, 'error');
            }
        } catch (error) {
            this.showMessage('Error loading visitor details: ' + error.message, 'error');
        }
    },

    async checkInVisitor(visitorId) {
        try {
            const response = await fetch(this.API_ENDPOINT, {
                method: 'POST',
                headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
                body: `action=checkin&visitor_id=${visitorId}`
            });
            const result = await response.json();
            
            if (result.success) {
                this.showMessage(result.message, 'success');
                location.reload(); // Refresh to update the table
            } else {
                this.showMessage('Error: ' + result.message, 'error');
            }
        } catch (error) {
            this.showMessage('Error checking in visitor: ' + error.message, 'error');
        }
    },

    async checkOutVisitor(visitorId) {
        try {
            const response = await fetch(this.API_ENDPOINT, {
                method: 'POST',
                headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
                body: `action=checkout&visitor_id=${visitorId}`
            });
            const result = await response.json();
            
            if (result.success) {
                this.showMessage(result.message, 'success');
                location.reload(); // Refresh to update the table
            } else {
                this.showMessage('Error: ' + result.message, 'error');
            }
        } catch (error) {
            this.showMessage('Error checking out visitor: ' + error.message, 'error');
        }
    },

    showModal(content) {
        // Create a simple modal for viewing visitor details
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
            <div style="border-bottom: 1px solid #eee; padding: 15px 20px;">
                <h3 style="margin: 0;">Visitor Details</h3>
                <button onclick="this.closest('.modal-overlay').remove()" style="float: right; background: none; border: none; font-size: 24px; cursor: pointer;">&times;</button>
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
    },

    openQrScanModal() {
        // Create modal for QR scanning
        const modal = document.createElement('div');
        modal.style.cssText = `position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.5); z-index: 10000; display: flex; justify-content: center; align-items: center;`;
        const modalContent = document.createElement('div');
        modalContent.style.cssText = `background: white; padding: 30px; border-radius: 8px; max-width: 350px; width: 90%; text-align: center; position: relative;`;
        modalContent.innerHTML = `<h3>Scan Visitor QR Code</h3><div id="qr-reader" style="width: 250px; margin: 0 auto;"></div><div id="qr-result" style="margin-top: 15px;"></div><button id="close-qrscan-btn" style="margin-top:15px;">Close</button>`;
        // Add a top-right close (X) button
        const xBtn = document.createElement('button');
        xBtn.textContent = '×';
        xBtn.style.cssText = 'position: absolute; top: 10px; right: 15px; background: none; border: none; font-size: 24px; cursor: pointer;';
        modalContent.appendChild(xBtn);
        modal.appendChild(modalContent);
        document.body.appendChild(modal);
        // Start QR scanner
        const qrReader = new Html5Qrcode("qr-reader");
        qrReader.start({ facingMode: "environment" }, { fps: 10, qrbox: 200 },
            (decodedText) => {
                qrReader.stop();
                document.getElementById('qr-result').textContent = 'Checking visitor...';
                this.validateVisitorQr(decodedText, modal);
            },
            (errorMessage) => {
                // Ignore scan errors
            }
        );
        // Fix: Both close buttons and outside click stop scanner and remove modal
        function closeModal() {
            qrReader.stop().then(() => {
                modal.remove();
            }).catch(() => {
                modal.remove();
            });
        }
        document.getElementById('close-qrscan-btn').onclick = closeModal;
        xBtn.onclick = closeModal;
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                closeModal();
            }
        });
    },

    async validateVisitorQr(visitorId, modal) {
        try {
            const response = await fetch(`${this.API_ENDPOINT}?action=get_visitor&visitor_id=${visitorId}`);
            const result = await response.json();
            if (result.success && result.data) {
                document.getElementById('qr-result').innerHTML = `<span style='color:green;'>Visitor Registered:</span> <br>ID: ${result.data.visitor_id}<br>Name: ${result.data.full_name}`;
            } else {
                document.getElementById('qr-result').innerHTML = `<span style='color:red;'>Visitor not found or not registered.</span>`;
            }
        } catch (error) {
            document.getElementById('qr-result').innerHTML = `<span style='color:red;'>Error checking visitor.</span>`;
        }
    },
};
