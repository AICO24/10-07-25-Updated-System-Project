window.InmateManagement = {
    init(container) {
        console.log("InmateManagement initialized");
        
        // Initialize all DOM elements
        this.initializeElements();
        
        // Set up event listeners
        this.initializeEventListeners();
        
        // Load initial data
        this.loadInmates();
    },

    initializeElements() {
        // Main elements
        this.tableBody = document.getElementById('table-body');
        this.inmateModal = document.getElementById('inmate-modal');
        this.inmateForm = document.getElementById('inmate-form');
        this.modalTitle = document.getElementById('modal-title');
        this.addInmateBtn = document.getElementById('add-inmate-btn');
        this.searchInput = document.getElementById('search-input');
        this.ageFilter = document.getElementById('age-filter');
        this.genderFilter = document.getElementById('gender-filter');

        // Multi-page Modal Elements
        this.pageIndicator = document.getElementById('modal-page-indicator');
        this.prevPageBtn = document.getElementById('prev-page-btn');
        this.nextPageBtn = document.getElementById('next-page-btn');
        this.submitFormBtn = document.getElementById('submit-form-btn');
        this.formPages = [
            document.getElementById('page-1'),
            document.getElementById('page-2'),
            document.getElementById('page-3'),
            document.getElementById('page-4')
        ];
        this.currentPage = 0; // 0-indexed current page

        // Cell management elements
        this.cellTypeSelect = document.getElementById('cell-type');
        this.cellNumberSelect = document.getElementById('cell-number');

        // Search elements (for Pre-fill logic)
        this.inmateSearchInput = document.getElementById('inmate-search-input');
        this.searchInmateBtn = document.getElementById('search-inmate-btn');
        this.searchStatusMessage = document.getElementById('search-status-message');

        // Pagination
        this.currentPageNum = 1;
        this.recordsPerPage = 10;
        this.prevBtn = document.getElementById('prev-btn');
        this.nextBtn = document.getElementById('next-btn');
        this.pageInfo = document.getElementById('page-info');

        // Confirmation Modal
        this.confirmModal = document.getElementById('confirm-modal');
        this.confirmSaveBtn = document.getElementById('confirm-save');
        this.confirmCancelBtn = document.getElementById('confirm-cancel');
        this.formSubmitData = null;

        // Show Details Modal
        this.showModal = document.getElementById('show-modal');
        this.showContent = document.getElementById('show-content');

        // Profile Picture Elements
        this.profilePictureInput = document.getElementById('profile-picture');
        this.currentProfilePicture = document.getElementById('current-profile-picture');
        this.profilePlaceholder = document.getElementById('profile-placeholder');
        this.uploadBtn = document.getElementById('upload-btn');
        this.clearProfileBtn = document.getElementById('clear-profile-btn');
        this.clearProfileFlag = document.getElementById('clear-profile-flag');
    },

    initializeEventListeners() {
        // Add inmate button
        if (this.addInmateBtn) {
            this.addInmateBtn.addEventListener('click', () => this.openAddInmateModal());
        }
        
        // Search and filters
        if (this.searchInput) {
            this.searchInput.addEventListener('input', () => { 
                this.currentPageNum = 1; 
                this.loadInmates(); 
            });
        }
        
        if (this.ageFilter) {
            this.ageFilter.addEventListener('change', () => { 
                this.currentPageNum = 1; 
                this.loadInmates(); 
            });
        }
        
        if (this.genderFilter) {
            this.genderFilter.addEventListener('change', () => { 
                this.currentPageNum = 1; 
                this.loadInmates(); 
            });
        }

        // Pagination controls
        if (this.prevBtn) {
            this.prevBtn.addEventListener('click', () => {
                if (this.currentPageNum > 1) {
                    this.currentPageNum--;
                    this.loadInmates();
                }
            });
        }

        if (this.nextBtn) {
            this.nextBtn.addEventListener('click', () => {
                this.currentPageNum++;
                this.loadInmates();
            });
        }

        // Form submission
        if (this.inmateForm) {
            this.inmateForm.addEventListener('submit', (e) => this.handleFormSubmit(e));
        }

        // Confirmation modal
        if (this.confirmSaveBtn) {
            this.confirmSaveBtn.addEventListener('click', () => this.handleConfirmSave());
        }
        
        if (this.confirmCancelBtn) {
            this.confirmCancelBtn.addEventListener('click', () => this.handleConfirmCancel());
        }

        // Close modals
        const closeBtn = document.querySelector('.close-btn');
        if (closeBtn) {
            closeBtn.addEventListener('click', () => this.toggleInmateModal(false));
        }
        
        if (this.inmateModal) {
            this.inmateModal.addEventListener('click', (e) => {
                if (e.target === this.inmateModal) {
                    this.toggleInmateModal(false);
                }
            });
        }

        // Show modal close
        const showCloseBtn = document.getElementById('show-close-btn');
        if (showCloseBtn) {
            showCloseBtn.addEventListener('click', () => this.showModal.style.display = 'none');
        }
        
        if (this.showModal) {
            this.showModal.addEventListener('click', (e) => {
                if (e.target === this.showModal) {
                    this.showModal.style.display = 'none';
                }
            });
        }

        // Profile picture events
        if (this.uploadBtn) {
            this.uploadBtn.addEventListener('click', () => this.profilePictureInput.click());
        }
        
        if (this.profilePictureInput) {
            this.profilePictureInput.addEventListener('change', (e) => this.handleProfilePictureChange(e));
        }
        
        if (this.clearProfileBtn) {
            this.clearProfileBtn.addEventListener('click', () => this.handleClearProfile());
        }

        // Cell management
        if (this.cellTypeSelect) {
            this.cellTypeSelect.addEventListener('change', () => this.loadCellNumbers());
        }
        
        const genderSelect = document.getElementById('gender');
        if (genderSelect) {
            genderSelect.addEventListener('change', () => this.loadCellNumbers());
        }

        // Search inmate
        if (this.searchInmateBtn) {
            this.searchInmateBtn.addEventListener('click', () => this.searchInmate());
        }

        // Multi-page navigation
        if (this.prevPageBtn) {
            this.prevPageBtn.addEventListener('click', () => this.showPage(this.currentPage - 1));
        }
        
        if (this.nextPageBtn) {
            this.nextPageBtn.addEventListener('click', () => this.showPage(this.currentPage + 1));
        }

        // DOB age calculation
        const dobInput = document.getElementById('dob');
        if (dobInput) {
            dobInput.addEventListener('change', () => this.calculateAge());
        }
    },

    // Utility functions
    showToast(message, type = 'success') {
        const toast = document.getElementById('toast');
        if (toast) {
            toast.textContent = message;
            toast.className = `toast show ${type}`;
            setTimeout(() => {
                toast.className = toast.className.replace('show', '');
            }, 3000);
        }
    },

    toggleInmateModal(show = true) {
        if (this.inmateModal) {
            this.inmateModal.style.display = show ? 'flex' : 'none';
        }
    },

    cleanMySQLDate(dateString) {
        return (dateString && dateString !== '0000-00-00' && dateString.substring(0, 10) !== '0000-00-00') ? dateString : '';
    },

    calculateAge() {
        const dobInput = document.getElementById('dob');
        const ageInput = document.getElementById('age');
        
        if (dobInput && ageInput) {
            const dob = new Date(dobInput.value);
            const today = new Date();
            let age = today.getFullYear() - dob.getFullYear();
            const m = today.getMonth() - dob.getMonth();
            if (m < 0 || (m === 0 && today.getDate() < dob.getDate())) {
                age--;
            }
            ageInput.value = age > 0 ? age : 0;
        }
    },

    // Profile picture functions
    updateProfilePicturePreview(filePath = null) {
        if (filePath) {
            this.currentProfilePicture.src = filePath;
            this.currentProfilePicture.style.display = 'block';
            this.profilePlaceholder.style.display = 'none';
            this.clearProfileBtn.style.display = 'block';
        } else {
            this.currentProfilePicture.src = '';
            this.currentProfilePicture.style.display = 'none';
            this.profilePlaceholder.style.display = 'block';
            this.clearProfileBtn.style.display = 'none';
        }
    },

    handleProfilePictureChange(event) {
        if (event.target.files && event.target.files[0]) {
            const reader = new FileReader();
            reader.onload = (e) => {
                this.updateProfilePicturePreview(e.target.result);
                this.clearProfileFlag.value = 'false';
            };
            reader.readAsDataURL(event.target.files[0]);
        }
    },

    handleClearProfile() {
        if (confirm('Are you sure you want to remove the profile picture?')) {
            this.profilePictureInput.value = '';
            this.updateProfilePicturePreview(null);
            this.clearProfileFlag.value = 'true';
        }
    },

    // Cell management
    async loadCellNumbers(selectedCellId = null) {
        const type = this.cellTypeSelect.value;
        const gender = document.getElementById('gender').value;

        // Reset cell number options
        this.cellNumberSelect.innerHTML = '<option value="">-- Select Cell --</option>';

        if (!type || !gender) return;

        try {
            const response = await fetch(`../InmateManagement/api.php?action=available_cells&cell_type=${type}&gender=${gender}`);
            const data = await response.json();

            if (data.success) {
                data.data.forEach(cell => {
                    const option = document.createElement('option');
                    option.value = cell.cell_id;
                    option.textContent = `${cell.cell_number} (Cap: ${cell.capacity}, Current: ${cell.current_occupancy})`;

                    if (selectedCellId == cell.cell_id) {
                        option.selected = true;
                    } else if (cell.current_occupancy >= cell.capacity && selectedCellId === null) {
                        option.disabled = true;
                    }
                    this.cellNumberSelect.appendChild(option);
                });
            } else {
                this.showToast(data.message || 'Failed to load cell options.', 'error');
            }
        } catch (error) {
            console.error('Error fetching cells:', error);
            this.showToast('Failed to connect to the server for cell options.', 'error');
        }
    },

    // Multi-page navigation
    showPage(index) {
        // Hide all pages
        this.formPages.forEach((page, i) => {
            page.style.display = i === index ? 'block' : 'none';
        });

        this.currentPage = index;

        // Update indicator
        const pageTitles = ["Basic Details & Vitals", "Medical Information", "Educational Background", "Family & Contacts"];
        this.pageIndicator.textContent = `Page ${this.currentPage + 1} of ${this.formPages.length}: ${pageTitles[this.currentPage]}`;

        // Update navigation buttons
        this.prevPageBtn.style.display = this.currentPage > 0 ? 'inline-block' : 'none';
        this.nextPageBtn.style.display = this.currentPage < this.formPages.length - 1 ? 'inline-block' : 'none';
        this.submitFormBtn.style.display = this.currentPage === this.formPages.length - 1 ? 'inline-block' : 'none';
    },

    // Search inmate functionality
    async searchInmate() {
        const inmateId = this.inmateSearchInput.value.trim();
        this.searchStatusMessage.className = 'status-message';

        if (!inmateId) {
            this.searchStatusMessage.textContent = 'Please enter an Inmate ID.';
            return;
        }

        this.searchStatusMessage.textContent = 'Searching...';

        try {
            const response = await fetch(`../InmateManagement/api.php?action=inmate_full&inmate_id=${inmateId}`);
            const data = await response.json();

            if (data.success && data.inmate) {
                const inmate = data.inmate;

                if (inmate.status === 'Archived') {
                    this.searchStatusMessage.className = 'status-message error';
                    this.searchStatusMessage.textContent = `Error: Inmate ID ${inmateId} is ARCHIVED. Restoration must be done on the Archive Management page.`;
                    this.showToast(`Inmate ID ${inmateId} is ARCHIVED and cannot be edited.`, 'error');
                    return;
                }

                this.populateFormWithInmateData(data);
                this.searchStatusMessage.className = 'status-message success';
                this.searchStatusMessage.textContent = `Inmate ID ${inmateId} loaded successfully. You can now update the record.`;
                this.inmateSearchInput.disabled = true;
                this.searchInmateBtn.style.display = 'none';
            } else {
                document.getElementById('inmate-id').value = '';
                this.searchStatusMessage.className = 'status-message warning';
                this.searchStatusMessage.textContent = data.message || `Inmate ID ${inmateId} not found. Treating as a new entry.`;
                this.inmateForm.reset();
                this.inmateSearchInput.value = inmateId;
                this.updateProfilePicturePreview(null);
                this.profilePictureInput.value = '';
                this.clearProfileFlag.value = 'false';
            }
        } catch (error) {
            this.searchStatusMessage.className = 'status-message error';
            this.searchStatusMessage.textContent = 'Error connecting to the server during search.';
            console.error('Inmate search error:', error);
        }
    },

    populateFormWithInmateData(data) {
        const inmate = data.inmate;
        const medical = data.medical || {};
        const education = data.education || {};
        const family = data.family || {};

        // Set the hidden ID field
        document.getElementById('inmate-id').value = inmate.inmate_id;

        // Page 1: Basic Details
        document.getElementById('first_name').value = inmate.first_name || '';
        document.getElementById('last_name').value = inmate.last_name || '';
        document.getElementById('middle_name').value = inmate.middle_name || '';
        document.getElementById('suffix').value = inmate.suffix || '';

        const dobDate = this.cleanMySQLDate(inmate.date_of_birth);
        document.getElementById('dob').value = dobDate ? dobDate.substring(0, 10) : '';

        document.getElementById('age').value = inmate.age || '';
        document.getElementById('gender').value = inmate.gender || '';
        document.getElementById('status').value = inmate.status || 'Active';

        const admittedDate = this.cleanMySQLDate(inmate.date_admitted);
        document.getElementById('admitted').value = admittedDate ? admittedDate.substring(0, 16).replace(' ', 'T') : '';

        const releaseDate = this.cleanMySQLDate(inmate.expected_release_date);
        document.getElementById('release').value = releaseDate ? releaseDate.substring(0, 10) : '';

        document.getElementById('charge').value = inmate.crime || '';
        document.getElementById('height').value = inmate.height || '';
        document.getElementById('weight').value = inmate.weight || '';
        document.getElementById('eye_color').value = inmate.eye_color || '';
        document.getElementById('hair_color').value = inmate.hair_color || '';
        document.getElementById('blood_type').value = inmate.blood_type || '';

        // Load cell options and select the current one
        document.getElementById('cell-type').value = inmate.cell_type || '';
        this.loadCellNumbers(inmate.cell_id);
        document.getElementById('cell-number').value = inmate.cell_id || '';

        // Profile Picture
        const profilePicturePath = inmate.profile_picture_path;
        this.updateProfilePicturePreview(profilePicturePath ? `../${profilePicturePath}` : null);
        this.profilePictureInput.value = '';
        this.clearProfileFlag.value = 'false';

        // Page 2: Medical
        document.getElementById('medical_condition').value = medical.condition || '';
        document.getElementById('medications').value = medical.medications || '';
        document.getElementById('allergies').value = medical.allergies || '';
        document.getElementById('medical_notes').value = medical.notes || '';

        // Page 3: Education
        document.getElementById('education_level').value = education.level || '';
        document.getElementById('school_name').value = education.school_name || '';
        document.getElementById('degree').value = education.degree || '';
        document.getElementById('honors').value = education.honors || '';
        document.getElementById('start_year').value = education.start_year || '';
        document.getElementById('end_year').value = education.end_year || '';
        document.getElementById('education_notes').value = education.notes || '';

        // Page 4: Family
        document.getElementById('family_name').value = family.full_name || '';
        document.getElementById('relation').value = family.relation || '';
        document.getElementById('contact_info').value = family.contact_info || '';
        document.getElementById('family_notes').value = family.notes || '';
    },

    // Form handling
    handleFormSubmit(e) {
        e.preventDefault();
        this.formSubmitData = new FormData(this.inmateForm);

        // Attach image file (if selected)
        if (this.profilePictureInput.files && this.profilePictureInput.files.length > 0) {
            this.formSubmitData.append('profile_picture', this.profilePictureInput.files[0]);
        } else if (this.clearProfileFlag.value === 'true') {
            this.formSubmitData.append('clear_profile', 'true');
        }

        this.formSubmitData.set('action', 'save_inmate');
        this.confirmModal.style.display = 'flex';
    },

    async handleConfirmSave() {
        this.confirmModal.style.display = 'none';
        this.confirmSaveBtn.disabled = true;

        try {
            const response = await fetch('../InmateManagement/api.php', {
                method: 'POST',
                body: this.formSubmitData
            });

            const data = await response.json();

            if (data.success) {
                this.showToast(data.message);
                this.toggleInmateModal(false);
                this.loadInmates();
            } else {
                this.showToast(data.message || 'Error processing request.', 'error');
            }
        } catch (error) {
            this.showToast('Network error or server connection failed.', 'error');
            console.error('Form submission error:', error);
        } finally {
            this.confirmSaveBtn.disabled = false;
        }
    },

    handleConfirmCancel() {
        this.confirmModal.style.display = 'none';
    },

    // Modal functions
    openAddInmateModal() {
        this.inmateForm.reset();
        this.modalTitle.textContent = 'Add New Inmate';
        document.getElementById('inmate-id').value = '';

        // Reset search elements
        this.inmateSearchInput.value = '';
        this.inmateSearchInput.disabled = false;
        this.searchInmateBtn.style.display = 'inline-block';
        this.searchStatusMessage.style.display = 'block';
        this.searchStatusMessage.className = 'status-message';
        this.searchStatusMessage.textContent = 'Enter existing Inmate ID to pre-fill basic details.';

        // Reset profile picture section
        this.updateProfilePicturePreview(null);
        this.profilePictureInput.value = '';
        this.clearProfileFlag.value = 'false';

        this.toggleInmateModal(true);
        this.showPage(0);
        this.loadCellNumbers();
    },

    // Data loading and display
    async loadInmates() {
        const query = this.searchInput ? this.searchInput.value.trim() : '';
        const ageFilterValue = this.ageFilter ? this.ageFilter.value : '';
        const genderFilterValue = this.genderFilter ? this.genderFilter.value : '';

        const url = `../InmateManagement/api.php?action=inmates&page=${this.currentPageNum}&limit=${this.recordsPerPage}&search=${query}&age=${ageFilterValue}&gender=${genderFilterValue}`;

        try {
            const response = await fetch(url);

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const data = await response.json();

            if (data.success) {
                this.renderTable(data.data, data.total_pages, this.currentPageNum);
            } else {
                this.showToast(data.message || 'Failed to fetch inmate data.', 'error');
                this.renderTable([], 0, 1);
            }
        } catch (error) {
            this.showToast('Network/Server connection failed during initial load. Check Console for details.', 'error');
            console.error('Fetch error during loadInmates:', error);
            this.renderTable([], 0, 1);
        }
    },

    renderTable(inmates, totalPages, currentPage) {
        if (!this.tableBody) return;
        
        this.tableBody.innerHTML = '';
        if (inmates.length === 0) {
            this.tableBody.innerHTML = '<tr><td colspan="10">No inmates found.</td></tr>';
            return;
        }

        inmates.forEach((inmate, index) => {
            const row = this.tableBody.insertRow();

            const formatDateTime = (dt) => {
                const cleanedDate = this.cleanMySQLDate(dt);
                if (!cleanedDate) return 'N/A';
                const date = new Date(cleanedDate.replace(' ', 'T'));
                if (isNaN(date)) return dt;
                return date.toLocaleDateString();
            };

            row.innerHTML = `
                <td>${((currentPage - 1) * this.recordsPerPage) + index + 1}</td>
                <td>${inmate.inmate_id}</td>
                <td>${inmate.last_name}, ${inmate.first_name} ${inmate.middle_name ? inmate.middle_name.charAt(0) + '.' : ''}</td>
                <td>${inmate.age || 'N/A'}</td>
                <td>${inmate.gender || 'N/A'}</td>
                <td>${inmate.status || 'N/A'}</td>
                <td>${formatDateTime(inmate.date_admitted)}</td>
                <td>${formatDateTime(inmate.expected_release_date)}</td>
                <td>${inmate.cell_number || 'Unassigned'}</td>
                <td>
                    <button class="show-btn" data-id="${inmate.inmate_id}">View</button>
                    <button class="edit-btn" data-id="${inmate.inmate_id}">Edit</button>
                    <button class="archive-btn" data-id="${inmate.inmate_id}">Archive</button>
                </td>
            `;
        });

        // Update pagination info
        if (this.pageInfo) {
            this.pageInfo.textContent = `Page ${this.currentPageNum} of ${totalPages}`;
        }
        if (this.prevBtn) {
            this.prevBtn.disabled = this.currentPageNum === 1;
        }
        if (this.nextBtn) {
            this.nextBtn.disabled = this.currentPageNum === totalPages || totalPages === 0;
        }

        // Attach event listeners to new buttons
        this.attachTableEventListeners();
    },

    attachTableEventListeners() {
        if (!this.tableBody) return;

        this.tableBody.querySelectorAll('.edit-btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.handleEdit(e));
        });
        
        this.tableBody.querySelectorAll('.archive-btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.handleArchive(e));
        });
        
        this.tableBody.querySelectorAll('.show-btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.handleShow(e));
        });
    },

    // CRUD operations
    async handleEdit(e) {
        const inmateId = e.target.dataset.id;
        this.inmateForm.reset();
        this.modalTitle.textContent = 'Edit Inmate Record';
        document.getElementById('inmate-id').value = inmateId;

        this.inmateSearchInput.value = inmateId;
        this.inmateSearchInput.disabled = true;
        this.searchInmateBtn.style.display = 'none';
        this.searchStatusMessage.style.display = 'none';

        this.toggleInmateModal(true);
        this.showPage(0);

        try {
            const response = await fetch(`../InmateManagement/api.php?action=inmate_full&inmate_id=${inmateId}`);
            const data = await response.json();

            if (data.success && data.inmate) {
                this.populateFormWithInmateData(data);
            } else {
                this.showToast(data.message || 'Failed to fetch inmate details for editing.', 'error');
                this.toggleInmateModal(false);
            }
        } catch (error) {
            this.showToast('Error loading inmate details.', 'error');
            console.error('Edit fetch error:', error);
            this.toggleInmateModal(false);
        }
    },

    async handleShow(e) {
        const inmateId = e.target.dataset.id;
        this.showModal.style.display = 'flex';
        this.showContent.innerHTML = 'Loading details...';

        try {
            const response = await fetch(`../InmateManagement/api.php?action=inmate_full&inmate_id=${inmateId}`);
            const data = await response.json();

            if (data.success && data.inmate) {
                const inmate = data.inmate;
                const medical = data.medical || {};
                const education = data.education || {};
                const family = data.family || {};

                const formatDateTime = (dt) => {
                    const cleanedDate = this.cleanMySQLDate(dt);
                    if (!cleanedDate) return 'N/A';
                    const date = new Date(cleanedDate.replace(' ', 'T'));
                    if (isNaN(date)) return dt;
                    return date.toLocaleDateString() + (cleanedDate.includes('T') || cleanedDate.includes(':') ? ' ' + date.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) : '');
                };

                const profilePicturePath = inmate.profile_picture_path;
                const profilePictureHtml = profilePicturePath
                    ? `<img src="../${profilePicturePath}" alt="Profile Picture" style="max-width: 150px; max-height: 150px; border-radius: 8px; margin-bottom: 10px;">`
                    : `<div style="width: 150px; height: 150px; border-radius: 8px; border: 2px solid #ccc; background-color: #eee; display: flex; justify-content: center; align-items: center; color: #999; font-size: 12px; margin-bottom: 10px;">No Image</div>`;

                let html = `
                    <div style="text-align: center; margin-bottom: 20px;">
                        ${profilePictureHtml}
                    </div>
                    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-bottom: 20px;">
                        <h3 style="grid-column: span 2; border-bottom: 1px solid #eee; padding-bottom: 5px; margin-bottom: 10px; color: #3498db;">Basic Details</h3>
                        <div><strong>ID:</strong> ${inmate.inmate_id}</div>
                        <div><strong>Name:</strong> ${inmate.last_name}, ${inmate.first_name} ${inmate.middle_name || ''}</div>
                        <div><strong>DOB:</strong> ${this.cleanMySQLDate(inmate.date_of_birth) || 'N/A'}</div>
                        <div><strong>Age:</strong> ${inmate.age || 'N/A'}</div>
                        <div><strong>Gender:</strong> ${inmate.gender || 'N/A'}</div>
                        <div><strong>Status:</strong> ${inmate.status || 'N/A'}</div>
                        <div><strong>Admitted:</strong> ${formatDateTime(inmate.date_admitted)}</div>
                        <div><strong>Release:</strong> ${formatDateTime(inmate.expected_release_date)}</div>
                        <div><strong>Cell:</strong> ${inmate.cell_number || 'Unassigned'} (${inmate.cell_type || 'N/A'})</div>
                        <div><strong>Charge:</strong> ${inmate.crime || 'N/A'}</div>

                        <h3 style="grid-column: span 2; border-bottom: 1px solid #eee; padding-bottom: 5px; margin-top: 20px; margin-bottom: 10px; color: #3498db;">Physical & Vitals</h3>
                        <div><strong>Height (cm):</strong> ${inmate.height || 'N/A'}</div>
                        <div><strong>Weight (kg):</strong> ${inmate.weight || 'N/A'}</div>
                        <div><strong>Eye Color:</strong> ${inmate.eye_color || 'N/A'}</div>
                        <div><strong>Hair Color:</strong> ${inmate.hair_color || 'N/A'}</div>
                        <div><strong>Blood Type:</strong> ${inmate.blood_type || 'N/A'}</div>
                        <div></div>
                    </div>

                    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-bottom: 20px;">
                        <h3 style="grid-column: span 2; border-bottom: 1px solid #eee; padding-bottom: 5px; margin-top: 20px; margin-bottom: 10px; color: #3498db;">Medical</h3>
                        <div style="grid-column: span 2;"><strong>Condition(s):</strong> ${medical.condition || 'None reported'}</div>
                        <div style="grid-column: span 2;"><strong>Allergies:</strong> ${medical.allergies || 'None reported'}</div>
                        <div style="grid-column: span 2;"><strong>Medications:</strong> ${medical.medications || 'None'}</div>
                        <div style="grid-column: span 2;"><strong>Notes:</strong> ${medical.notes || 'N/A'}</div>
                    </div>

                    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-bottom: 20px;">
                        <h3 style="grid-column: span 2; border-bottom: 1px solid #eee; padding-bottom: 5px; margin-top: 20px; margin-bottom: 10px; color: #3498db;">Education</h3>
                        <div><strong>Highest Level:</strong> ${education.level || 'N/A'}</div>
                        <div><strong>Institution:</strong> ${education.school_name || 'N/A'}</div>
                        <div><strong>Degree/Course:</strong> ${education.degree || 'N/A'}</div>
                        <div><strong>Years:</strong> ${education.start_year || 'N/A'} - ${education.end_year || 'N/A'}</div>
                        <div style="grid-column: span 2;"><strong>Honors:</strong> ${education.honors || 'N/A'}</div>
                        <div style="grid-column: span 2;"><strong>Notes:</strong> ${education.notes || 'N/A'}</div>
                    </div>

                    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px;">
                        <h3 style="grid-column: span 2; border-bottom: 1px solid #eee; padding-bottom: 5px; margin-top: 20px; margin-bottom: 10px; color: #3498db;">Family & Contacts</h3>
                        <div><strong>Name:</strong> ${family.full_name || 'N/A'}</div>
                        <div><strong>Relationship:</strong> ${family.relation || 'N/A'}</div>
                        <div style="grid-column: span 2;"><strong>Contact Info:</strong> ${family.contact_info || 'N/A'}</div>
                        <div style="grid-column: span 2;"><strong>Notes:</strong> ${family.notes || 'N/A'}</div>
                    </div>
                `;

                this.showContent.innerHTML = html;
            } else {
                this.showContent.innerHTML = `<p style="text-align: center; color: #e74c3c;">${data.message || 'Failed to load inmate details.'}</p>`;
            }
        } catch (error) {
            this.showContent.innerHTML = '<p style="text-align: center; color: #e74c3c;">Error loading details. Check server connection.</p>';
            console.error('Show fetch error:', error);
        }
    },

    handleArchive(e) {
        const inmateId = e.target.dataset.id;
        if (confirm(`Are you sure you want to archive Inmate ID ${inmateId}? This moves the record to the archive.`)) {
            fetch('../InmateManagement/api.php', {
                method: 'POST',
                headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
                body: `action=archive_inmate&inmate_id=${inmateId}`
            })
            .then(response => response.json())
            .then(data => {
                if (data.success) {
                    this.showToast(data.message);
                    this.loadInmates();
                } else {
                    this.showToast(data.message || 'Failed to archive inmate.', 'error');
                }
            })
            .catch(error => {
                this.showToast('Network error during archive operation.', 'error');
                console.error('Archive error:', error);
            });
        }
    },

    destroy() {
        console.log("InmateManagement destroyed");
        // Clean up any event listeners or resources
    }
};