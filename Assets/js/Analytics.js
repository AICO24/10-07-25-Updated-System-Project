window.Analytics = {
    init(container) {
        console.log("Analytics initialized");
        
        this.container = container;
        this.setupEventListeners();
        this.loadAnalytics();
    },

    setupEventListeners() {
        // Date range picker
        const dateFrom = document.getElementById('date-from');
        const dateTo = document.getElementById('date-to');
        
        if (dateFrom && dateTo) {
            dateFrom.addEventListener('change', () => this.updateAnalytics());
            dateTo.addEventListener('change', () => this.updateAnalytics());
        }

        // Refresh button
        const refreshBtn = document.getElementById('refresh-analytics');
        if (refreshBtn) {
            refreshBtn.addEventListener('click', () => this.loadAnalytics());
        }

        // Export buttons
        const exportPdfBtn = document.getElementById('export-pdf');
        const exportExcelBtn = document.getElementById('export-excel');
        
        if (exportPdfBtn) {
            exportPdfBtn.addEventListener('click', () => this.exportToPDF());
        }
        
        if (exportExcelBtn) {
            exportExcelBtn.addEventListener('click', () => this.exportToExcel());
        }
    },

    loadAnalytics() {
        console.log("Loading analytics...");
        
        // Load dashboard statistics
        this.loadDashboardStats();
        
        // Load charts
        this.loadCharts();
        
        // Load recent activities
        this.loadRecentActivities();
    },

    loadDashboardStats() {
        // Placeholder data
        const stats = {
            totalInmates: 150,
            totalStaff: 25,
            totalVisitors: 45,
            totalEvents: 12,
            occupancyRate: 85,
            averageStay: 45
        };

        // Update stat cards
        this.updateStatCard('total-inmates', stats.totalInmates);
        this.updateStatCard('total-staff', stats.totalStaff);
        this.updateStatCard('total-visitors', stats.totalVisitors);
        this.updateStatCard('total-events', stats.totalEvents);
        this.updateStatCard('occupancy-rate', stats.occupancyRate + '%');
        this.updateStatCard('average-stay', stats.averageStay + ' days');
    },

    updateStatCard(elementId, value) {
        const element = document.getElementById(elementId);
        if (element) {
            element.textContent = value;
        }
    },

    loadCharts() {
        // Load inmate demographics chart
        this.loadInmateDemographicsChart();
        
        // Load occupancy trend chart
        this.loadOccupancyTrendChart();
        
        // Load incident reports chart
        this.loadIncidentReportsChart();
    },

    loadInmateDemographicsChart() {
        const ctx = document.getElementById('inmate-demographics-chart');
        if (!ctx) return;

        // Placeholder chart data
        const data = {
            labels: ['Male', 'Female', 'Juvenile', 'Adult'],
            datasets: [{
                data: [120, 30, 15, 135],
                backgroundColor: ['#3498db', '#e74c3c', '#f39c12', '#2ecc71']
            }]
        };

        // Create pie chart (you would use Chart.js or similar)
        console.log('Creating inmate demographics chart:', data);
    },

    loadOccupancyTrendChart() {
        const ctx = document.getElementById('occupancy-trend-chart');
        if (!ctx) return;

        // Placeholder chart data
        const data = {
            labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
            datasets: [{
                label: 'Occupancy Rate (%)',
                data: [80, 82, 85, 83, 87, 85],
                borderColor: '#3498db',
                backgroundColor: 'rgba(52, 152, 219, 0.1)',
                fill: true
            }]
        };

        console.log('Creating occupancy trend chart:', data);
    },

    loadIncidentReportsChart() {
        const ctx = document.getElementById('incident-reports-chart');
        if (!ctx) return;

        // Placeholder chart data
        const data = {
            labels: ['Fights', 'Medical', 'Escape Attempts', 'Other'],
            datasets: [{
                label: 'Number of Incidents',
                data: [5, 12, 2, 8],
                backgroundColor: ['#e74c3c', '#f39c12', '#9b59b6', '#95a5a6']
            }]
        };

        console.log('Creating incident reports chart:', data);
    },

    loadRecentActivities() {
        const activitiesContainer = document.getElementById('recent-activities');
        if (!activitiesContainer) return;

        // Placeholder data
        const activities = [
            {
                type: 'booking',
                description: 'New inmate booked - John Doe',
                timestamp: '2024-01-15 10:30',
                icon: 'fa-user-plus'
            },
            {
                type: 'release',
                description: 'Inmate released - Jane Smith',
                timestamp: '2024-01-15 09:15',
                icon: 'fa-user-minus'
            },
            {
                type: 'medical',
                description: 'Medical emergency - Cell Block A',
                timestamp: '2024-01-15 08:45',
                icon: 'fa-ambulance'
            },
            {
                type: 'visitor',
                description: 'Visitor check-in - Maria Garcia',
                timestamp: '2024-01-15 08:30',
                icon: 'fa-users'
            }
        ];

        activitiesContainer.innerHTML = '';

        activities.forEach(activity => {
            const activityItem = document.createElement('div');
            activityItem.className = 'activity-item';
            activityItem.innerHTML = `
                <div class="activity-icon">
                    <i class="fa ${activity.icon}"></i>
                </div>
                <div class="activity-content">
                    <p class="activity-description">${activity.description}</p>
                    <span class="activity-timestamp">${activity.timestamp}</span>
                </div>
            `;

            activitiesContainer.appendChild(activityItem);
        });
    },

    updateAnalytics() {
        const dateFrom = document.getElementById('date-from')?.value;
        const dateTo = document.getElementById('date-to')?.value;

        if (dateFrom && dateTo) {
            console.log('Updating analytics for date range:', { dateFrom, dateTo });
            // Reload analytics with new date range
            this.loadAnalytics();
        }
    },

    exportToPDF() {
        console.log('Exporting analytics to PDF...');
        // Implement PDF export functionality
        alert('PDF export functionality would be implemented here');
    },

    exportToExcel() {
        console.log('Exporting analytics to Excel...');
        // Implement Excel export functionality
        alert('Excel export functionality would be implemented here');
    },

    destroy() {
        console.log("Analytics destroyed");
    }
};

