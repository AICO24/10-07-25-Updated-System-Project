window.EventManagement = {
    init(container) {
        console.log("EventManagement initialized");
        
        // Initialize event management functionality
        this.container = container;
        this.events = [];
        this.currentEventId = null;
        this.isEditMode = false;
        
        // API endpoint
        this.API_ENDPOINT = "../EventManagement/api.php";
        
        this.setupEventListeners();
        this.initializeExistingEvents();
        this.setupTableEventListeners();
    },

    setupEventListeners() {
        // Add event listeners for event management
        const addEventBtn = document.getElementById('add-event-btn');
        if (addEventBtn) {
            addEventBtn.addEventListener('click', () => this.openAddEventModal());
        }

        const eventForm = document.getElementById('event-form');
        if (eventForm) {
            eventForm.addEventListener('submit', (e) => this.handleEventSubmit(e));
        }

        // Modal close button logic
        const closeBtn = document.querySelector('#event-modal .close-btn');
        if (closeBtn) {
            closeBtn.onclick = () => this.closeEventModal();
        }
        // Also close modal on outside click
        const modal = document.getElementById('event-modal');
        if (modal) {
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    this.closeEventModal();
                }
            });
        }

        // Search and filter functionality
        const searchInput = document.getElementById('event-search');
        if (searchInput) {
            searchInput.addEventListener('input', () => this.filterEvents());
        }

        const statusFilter = document.getElementById('event-status-filter');
        if (statusFilter) {
            statusFilter.addEventListener('change', () => this.filterEvents());
        }
    },

    initializeExistingEvents() {
        // Get existing events from the static table that's already rendered
        const tableRows = document.querySelectorAll('#events-list tr');
        this.events = [];
        
        tableRows.forEach((row, index) => {
            const cells = row.querySelectorAll('td');
            if (cells.length > 1) {
                this.events.push({
                    event_id: cells[0].textContent.trim(), // Assuming the first cell has the ID
                    title: cells[1].textContent.trim(),
                    event_date: cells[2].textContent.trim(),
                    event_time: cells[3].textContent.trim(),
                    location: cells[4].textContent.trim(),
                    event_type: cells[5].textContent.trim(),
                    status: cells[6].textContent.trim().toLowerCase(),
                    participants_count: cells[7].textContent.trim()
                });
            }
        });
        
        // Attach event listeners to existing buttons
        this.setupTableEventListeners();
    },

    setupTableEventListeners() {
        // Add event listeners to existing table buttons
        document.querySelectorAll('#events-list .view-event-btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.viewEvent(e.target.dataset.id));
        });
        
        document.querySelectorAll('#events-list .edit-event-btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.editEvent(e.target.dataset.id));
        });
        
        document.querySelectorAll('#events-list .delete-event-btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.deleteEvent(e.target.dataset.id));
        });
    },

    loadEvents() {
        // Load events from server or local storage
        console.log("Loading events...");
        
        // Placeholder data that you might not need since we have static data
        const events = [
            {
                id: 1,
                title: "Court Hearing",
                date: "2024-01-15",
                time: "09:00",
                location: "Court Room 1",
                status: "Scheduled",
                description: "Regular court hearing for inmate cases"
            },
            {
                id: 2,
                title: "Medical Checkup",
                date: "2024-01-16",
                time: "14:00",
                location: "Medical Wing",
                status: "Completed",
                description: "Monthly medical checkup for all inmates"
            }
        ];

        this.renderEvents(events);
    },

    renderEvents(events) {
        const eventsContainer = document.getElementById('events-list');
        if (!eventsContainer) return;

        eventsContainer.innerHTML = '';

        events.forEach(event => {
            const eventCard = document.createElement('div');
            eventCard.className = 'event-card';
            eventCard.innerHTML = `
                <div class="event-header">
                    <h3>${event.title}</h3>
                    <span class="event-status ${event.status.toLowerCase()}">${event.status}</span>
                </div>
                <div class="event-details">
                    <p><strong>Date:</strong> ${event.date}</p>
                    <p><strong>Time:</strong> ${event.time}</p>
                    <p><strong>Location:</strong> ${event.location}</p>
                    <p><strong>Description:</strong> ${event.description}</p>
                </div>
                <div class="event-actions">
                    <button class="edit-event-btn" data-id="${event.id}">Edit</button>
                    <button class="delete-event-btn" data-id="${event.id}">Delete</button>
                </div>
            `;

            eventsContainer.appendChild(eventCard);
        });

        // Attach event listeners to action buttons
        this.attachEventListeners();
    },

    attachEventListeners() {
        const editButtons = document.querySelectorAll('.edit-event-btn');
        editButtons.forEach(btn => {
            btn.addEventListener('click', (e) => this.editEvent(e.target.dataset.id));
        });

        const deleteButtons = document.querySelectorAll('.delete-event-btn');
        deleteButtons.forEach(btn => {
            btn.addEventListener('click', (e) => this.deleteEvent(e.target.dataset.id));
        });
    },

    openAddEventModal() {
        const modal = document.getElementById('event-modal');
        if (modal) {
            modal.style.display = 'flex';
            const form = document.getElementById('event-form');
            if (form) {
                form.reset();
            }
        }
    },

    handleEventSubmit(e) {
        e.preventDefault();
        const formData = new FormData(e.target);
        
        // Process form data
        const eventData = {
            title: formData.get('title'),
            date: formData.get('date'),
            time: formData.get('time'),
            location: formData.get('location'),
            description: formData.get('description'),
            status: 'Scheduled'
        };

        console.log('Event data:', eventData);
        
        // Close modal
        const modal = document.getElementById('event-modal');
        if (modal) {
            modal.style.display = 'none';
        }

        // Reload events
        this.loadEvents();
    },

    editEvent(eventId) {
        console.log('Edit event:', eventId);
        // Implement edit functionality
    },

    deleteEvent(eventId) {
        if (confirm('Are you sure you want to delete this event?')) {
            console.log('Delete event:', eventId);
            // Implement delete functionality
            this.loadEvents();
        }
    },

    filterEvents() {
        const searchTerm = document.getElementById('event-search')?.value.toLowerCase() || '';
        const statusFilter = document.getElementById('event-status-filter')?.value || '';

        // Implement filtering logic
        console.log('Filtering events:', { searchTerm, statusFilter });
    },

    async viewEvent(eventId) {
        try {
            const response = await fetch(`${this.API_ENDPOINT}?action=get_event&event_id=${eventId}`);
            const result = await response.json();
            
            if (result.success) {
                const event = result.data;
                let detailsHtml = `
                    <div style="padding: 20px;">
                    <p><strong>Event ID:</strong> ${event.event_id}</p>
                    <p><strong>Title:</strong> ${event.title}</p>
                    <p><strong>Date:</strong> ${event.event_date}</p>
                    <p><strong>Time:</strong> ${event.event_time}</p>
                    <p><strong>Location:</strong> ${event.location}</p>
                    <p><strong>Type:</strong> ${event.event_type}</p>
                    <p><strong>Status:</strong> <span class="status ${event.status}">${event.status}</span></p>
                    <p><strong>Participants:</strong> ${event.participants_count}</p>
                    <p><strong>Description:</strong> ${event.description || 'No description provided'}</p>
                    <p><strong>Resources Required:</strong> ${event.resources_required || 'None'}</p>
                    <p><strong>Security Notes:</strong> ${event.security_notes || 'None'}</p>
                    </div>
                `;
                this.showModal(detailsHtml);
            } else {
                this.showMessage('Error loading event details: ' + result.message, 'error');
            }
        } catch (error) {
            this.showMessage('Error loading event details: ' + error.message, 'error');
        }
    },

    async editEvent(eventId) {
        try {
            const response = await fetch(`${this.API_ENDPOINT}?action=get_event&event_id=${eventId}`);
            const result = await response.json();
            
            if (result.success) {
                const event = result.data;
                
                // Fill form with event data
                document.getElementById('event-id').value = event.event_id;
                document.getElementById('event-title').value = event.title;
                document.getElementById('event-description').value = event.description || '';
                document.getElementById('event-date').value = event.event_date;
                document.getElementById('event-time').value = event.event_time;
                document.getElementById('event-location').value = event.location;
                document.getElementById('event-type').value = event.event_type;
                document.getElementById('event-status').value = event.status;
                document.getElementById('participants-count').value = event.participants_count;
                document.getElementById('resources-required').value = event.resources_required || '';
                document.getElementById('security-notes').value = event.security_notes || '';
                
                // Show modal in edit mode
                const modal = document.getElementById('event-modal');
                const title = document.getElementById('modal-title');
                
                modal.style.display = 'flex';
                title.textContent = 'Edit Event';
                this.isEditMode = true;
                this.currentEventId = eventId;
            } else {
                this.showMessage('Error loading event: ' + result.message, 'error');
            }
        } catch (error) {
            this.showMessage('Error loading event: ' + error.message, 'error');
        }
    },

    async deleteEvent(eventId) {
        if (confirm('Are you sure you want to delete this event?')) {
            try {
                const response = await fetch(this.API_ENDPOINT, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
                    body: `action=delete_event&event_id=${eventId}`
                });
                const result = await response.json();
                
                if (result.success) {
                    this.showMessage(result.message, 'success');
                    location.reload(); // Refresh to update the table
                } else {
                    this.showMessage('Error: ' + result.message, 'error');
                }
            } catch (error) {
                this.showMessage('Error deleting event: ' + error.message, 'error');
            }
        }
    },

    openAddEventModal() {
        const modal = document.getElementById('event-modal');
        const title = document.getElementById('modal-title');
        const form = document.getElementById('event-form');
        
        if (modal) {
            modal.style.display = 'flex';
            title.textContent = 'Add New Event';
            form.reset();
            document.getElementById('event-id').value = '';
            this.isEditMode = false;
            this.currentEventId = null;
        }
    },

    async handleEventSubmit(e) {
        e.preventDefault();
        
        const formData = new FormData();
        const eventId = document.getElementById('event-id').value;
        
        // Collect form data
        formData.append('action', 'save_event');
        formData.append('title', document.getElementById('event-title').value);
        formData.append('description', document.getElementById('event-description').value);
        formData.append('event_date', document.getElementById('event-date').value);
        formData.append('event_time', document.getElementById('event-time').value);
        formData.append('location', document.getElementById('event-location').value);
        formData.append('event_type', document.getElementById('event-type').value);
        formData.append('status', document.getElementById('event-status').value);
        formData.append('participants_count', document.getElementById('participants-count').value);
        formData.append('resources_required', document.getElementById('resources-required').value);
        formData.append('security_notes', document.getElementById('security-notes').value);
        
        if (eventId) {
            formData.append('event_id', eventId);
        }

        try {
            const response = await fetch(this.API_ENDPOINT, {
                method: 'POST',
                body: formData
            });

            const result = await response.json();
            
            if (result.success) {
                this.showMessage(result.message, 'success');
                this.closeEventModal();
                location.reload(); // Reload to update the table
            } else {
                this.showMessage('Error: ' + result.message, 'error');
            }
        } catch (error) {
            this.showMessage('Error: ' + error.message, 'error');
        }
    },

    closeEventModal() {
        const modal = document.getElementById('event-modal');
        if (modal) {
            modal.style.display = 'none';
        }
    },

    showMessage(message, type) {
        // Simple alert for now - can be enhanced with toast notifications
        alert(message);
    },

    showModal(content) {
        // Create a simple modal for viewing event details
        const modal = document.createElement('div');
        modal.style.cssText = `
            position: fixed; top: 0; left: 0; width: 100%; height: 100%; 
            background: rgba(0,0,0,0.5); z-index: 10000; display: flex; 
            justify-content: center; align-items: center;
        `;
        const modalContent = document.createElement('div');
        modalContent.style.cssText = `
            background: white; padding: 0; border-radius: 8px; 
            max-width: 500px; width: 90%; max-height: 80%; overflow-y: auto; position: relative;
        `;
        modalContent.innerHTML = `
            <div style="border-bottom: 1px solid #eee; padding: 15px 20px; position: relative;">
                <h3 style="margin: 0;">Event Details</h3>
            </div>
            <div style="padding: 20px;">${content}</div>
        `;
        // Add top-right X button
        const xBtn = document.createElement('button');
        xBtn.textContent = '×';
        xBtn.style.cssText = 'position: absolute; top: 10px; right: 15px; background: none; border: none; font-size: 24px; cursor: pointer;';
        xBtn.onclick = () => modal.remove();
        modalContent.appendChild(xBtn);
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
        console.log("EventManagement destroyed");
    }
};

