window.CellManagement = {
  init(container) {
    console.log("CellManagement initialized");

        // Wait for DOM elements to be available
        setTimeout(() => {
            this.initializeElements();
            this.setupEventListeners();
            this.loadCells();
        }, 100);
    },

    initializeElements() {
        this.tableBody = document.getElementById('cellsTableBody');
        this.addCellBtn = document.getElementById('add-cell-btn');
        this.cellModal = document.getElementById('cell-modal');
        this.modalTitle = document.getElementById('modal-title');
        this.closeModalBtn = document.querySelector('.close-btn');
        this.cellForm = document.getElementById('cell-form');
        this.searchInput = document.getElementById('search-input');
        this.cellTypeFilter = document.getElementById('cell-type-filter');
        this.statusFilter = document.getElementById('status-filter');
        this.saveCellBtn = document.getElementById('save-cell-btn');
    },

    setupEventListeners() {
        this.API_ENDPOINT = "../CellManagement/api.php";
        this.cells = [];
        this.currentCellId = null;
        this.isEditMode = false;

        if (this.addCellBtn) {
            this.addCellBtn.addEventListener('click', () => this.openAddModal());
        }

        if (this.closeModalBtn) {
            this.closeModalBtn.addEventListener('click', () => this.closeModal());
        }

        if (this.cellForm) {
            this.cellForm.addEventListener('submit', (e) => this.handleFormSubmit(e));
        }

        if (this.searchInput) {
            this.searchInput.addEventListener('input', () => this.filterCells());
        }

        if (this.cellTypeFilter) {
            this.cellTypeFilter.addEventListener('change', () => this.filterCells());
        }

        if (this.statusFilter) {
            this.statusFilter.addEventListener('change', () => this.filterCells());
        }
    },

    async loadCells() {
        try {
            const response = await fetch(`${this.API_ENDPOINT}?action=cells`);
        const result = await response.json();
        
        if (result.success) {
                this.cells = result.data;
                this.renderCells();
        } else {
                this.showMessage('Error loading cells: ' + result.message);
        }
      } catch (error) {
        console.error('Error loading cells:', error);
            this.showMessage('Error loading cells: ' + error.message);
        }
    },

    renderCells() {
        if (!this.tableBody) return;
        
        this.tableBody.innerHTML = '';
        
        this.cells.forEach((cell, index) => {
            const row = this.tableBody.insertRow();
        row.innerHTML = `
          <td>${index + 1}</td>
          <td>${cell.cell_number}</td>
          <td>${cell.cell_type}</td>
          <td>${cell.capacity}</td>
                <td>
                    <span class="occupancy ${cell.actual_occupancy >= cell.capacity ? 'full' : 'available'}">
                        ${cell.actual_occupancy}/${cell.capacity}
                    </span>
                </td>
          <td>${cell.gender}</td>
                <td><span class="status ${cell.status.toLowerCase().replace(' ', '-')}">${cell.status}</span></td>
          <td>${cell.cell_condition}</td>
          <td>
                    <button class="view-cell-btn" data-id="${cell.cell_id}">View</button>
                    <button class="edit-cell-btn" data-id="${cell.cell_id}">Edit</button>
                    <button class="assign-inmate-btn" data-id="${cell.cell_id}">Assign</button>
          </td>
        `;
      });
      
        this.attachTableEventListeners();
    },

    attachTableEventListeners() {
        if (!this.tableBody) return;

        this.tableBody.querySelectorAll('.view-cell-btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.viewCell(e.target.dataset.id));
        });

        this.tableBody.querySelectorAll('.edit-cell-btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.editCell(e.target.dataset.id));
        });

        this.tableBody.querySelectorAll('.assign-inmate-btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.assignInmate(e.target.dataset.id));
        });
    },

    async viewCell(cellId) {
        try {
            const response = await fetch(`${this.API_ENDPOINT}?action=get_cell&cell_id=${cellId}`);
            const result = await response.json();
            
            if (result.success) {
                const cell = result.data;
                let detailsHtml = `
                    <div style="padding: 20px;">
                        <h2>Cell Details</h2>
                        <p><strong>Cell ID:</strong> ${cell.cell_id}</p>
                        <p><strong>Cell Number:</strong> ${cell.cell_number}</p>
                        <p><strong>Type:</strong> ${cell.cell_type}</p>
                        <p><strong>Capacity:</strong> ${cell.capacity}</p>
                        <p><strong>Current Occupancy:</strong> ${cell.current_occupancy}</p>
                        <p><strong>Gender:</strong> ${cell.gender}</p>
                        <p><strong>Status:</strong> <span class="status ${cell.status.toLowerCase()}">${cell.status}</span></p>
                        <p><strong>Condition:</strong> ${cell.cell_condition}</p>
                    </div>
                `;
                this.showModal(detailsHtml);
            } else {
                this.showMessage('Error loading cell details: ' + result.message);
            }
        } catch (error) {
            this.showMessage('Error loading cell details: ' + error.message);
        }
    },

    async editCell(cellId) {
        try {
            const response = await fetch(`${this.API_ENDPOINT}?action=get_cell&cell_id=${cellId}`);
        const result = await response.json();
        
        if (result.success) {
          const cell = result.data;
          
          // Fill form with cell data
                document.getElementById('cell-id').value = cell.cell_id;
                document.getElementById('cell-number').value = cell.cell_number;
                document.getElementById('cell-type').value = cell.cell_type;
                document.getElementById('capacity').value = cell.capacity;
                document.getElementById('gender').value = cell.gender;
                document.getElementById('status').value = cell.status;
                document.getElementById('cell-condition').value = cell.cell_condition;
          
          // Show modal in edit mode
                this.modalTitle.textContent = 'Edit Cell';
                this.cellModal.style.display = 'flex';
                this.isEditMode = true;
                this.currentCellId = cellId;
        } else {
                this.showMessage('Error loading cell: ' + result.message);
        }
      } catch (error) {
            this.showMessage('Error loading cell: ' + error.message);
        }
    },

    assignInmate(cellId) {
        // This would open a modal to assign inmates to the cell
        this.showMessage('Assign inmate functionality would be implemented here', 'info');
    },

    openAddModal() {
        this.modalTitle.textContent = 'Add New Cell';
        this.cellForm.reset();
        document.getElementById('cell-id').value = '';
        this.isEditMode = false;
        this.currentCellId = null;
        this.cellModal.style.display = 'flex';
    },

    closeModal() {
        this.cellModal.style.display = 'none';
    },

    async handleFormSubmit(e) {
        e.preventDefault();
        
        const formData = new FormData(this.cellForm);
      formData.append('action', 'save_cell');
        
        if (this.currentCellId) {
            formData.append('cell_id', this.currentCellId);
      }

      try {
            const response = await fetch(this.API_ENDPOINT, {
          method: 'POST',
          body: formData
        });

        const result = await response.json();
        
        if (result.success) {
                this.showMessage(result.message, 'success');
                this.closeModal();
                this.loadCells();
        } else {
                this.showMessage(result.message, 'error');
        }
      } catch (error) {
            this.showMessage('Error saving cell: ' + error.message, 'error');
        }
    },

    filterCells() {
        if (!this.tableBody) return;
        const searchValue = this.searchInput ? this.searchInput.value.trim().toLowerCase() : '';
        const typeValue = this.cellTypeFilter ? this.cellTypeFilter.value : '';
        const statusValue = this.statusFilter ? this.statusFilter.value : '';

        // Filter cells array
        const filteredCells = this.cells.filter(cell => {
            const matchesSearch = searchValue === '' || (cell.cell_number && cell.cell_number.toLowerCase().includes(searchValue)) || (cell.cell_type && cell.cell_type.toLowerCase().includes(searchValue));
            const matchesType = typeValue === '' || cell.cell_type === typeValue;
            const matchesStatus = statusValue === '' || cell.status === statusValue;
            return matchesSearch && matchesType && matchesStatus;
        });

        // Render filtered cells
        this.tableBody.innerHTML = '';
        filteredCells.forEach((cell, index) => {
            const row = this.tableBody.insertRow();
            row.innerHTML = `
                <td>${index + 1}</td>
                <td>${cell.cell_number || '<span style="color:red">N/A</span>'}</td>
                <td>${cell.cell_type || '<span style="color:red">N/A</span>'}</td>
                <td>${cell.capacity}</td>
                <td>
                    <span class="occupancy ${cell.actual_occupancy >= cell.capacity ? 'full' : 'available'}">
                        ${cell.actual_occupancy}/${cell.capacity}
                    </span>
                </td>
                <td>${cell.gender}</td>
                <td><span class="status ${cell.status.toLowerCase().replace(' ', '-')}">${cell.status}</span></td>
                <td>${cell.cell_condition}</td>
                <td>
                    <button class="view-cell-btn" data-id="${cell.cell_id}">View</button>
                    <button class="edit-cell-btn" data-id="${cell.cell_id}">Edit</button>
                    <button class="assign-inmate-btn" data-id="${cell.cell_id}">Assign</button>
                </td>
            `;
        });
        this.attachTableEventListeners();
    },

    showMessage(message, type = 'info') {
        // Simple alert for now - can be enhanced with toast notifications
        alert(message);
    },

    showModal(content) {
        // Create a simple modal for viewing cell details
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
                <h3 style="margin: 0;">Cell Details</h3>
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

  destroy() {
    console.log("CellManagement destroyed");
  }
};