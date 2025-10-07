// =========================
// Dashboard Management System
// =========================

class DashboardManager {
    constructor() {
        this.mainContent = document.getElementById("main-content");
        this.currentScript = null;
        this.currentModule = null;
        this.loadingTimeout = null;
        this.isLoading = false;
        
        // Module configuration with correct paths
        this.moduleMap = {
            "../Dashboard/dashboard_content.php": { 
                script: "../Assets/js/Dashboard.js", 
                module: "Dashboard",
                type: "php"
            },
            "../Booking/Booking.php": { 
                script: "../Assets/js/Booking.js", 
                module: "BookingUI",
                type: "php"
            },
            "../InmateManagement/inmatemanagement.php": { 
                script: "../Assets/js/inmatemanagement.js", 
                module: "InmateManagement",
                type: "php"
            },
            "../SentenceTracking/SentenceTracking.php": { 
                script: "../Assets/js/SentenceTracking.js", 
                module: "SentenceTracking",
                type: "php"
            },
            "../CellManagement/Cell_Management.php": { 
                script: "../Assets/js/CellManagement.js", 
                module: "CellManagement",
                type: "php"
            },
            "../VisitorManagement/VisitorManagement.php": { 
                script: "../Assets/js/VisitorManagement.js", 
                module: "VisitorManagement",
                type: "php"
            },
            "../EventManagement/event_content.php": { 
                script: "../Assets/js/EventManagement.js", 
                module: "EventManagement",
                type: "php"
            },
            "../StaffManagement/staff_content.php": { 
                script: "../Assets/js/StaffManagement.js", 
                module: "StaffManagement",
                type: "php"
            },
            "../Analytics/analytics_content.php": { 
                script: "../Assets/js/Analytics.js", 
                module: "Analytics",
                type: "php"
            }
        };
        
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.loadDefaultPage();
    }

    setupEventListeners() {
        // Sidebar link handler
        document.addEventListener("click", (e) => {
            const link = e.target.closest(".nav-link");
            if (link && link.dataset.page) {
                e.preventDefault();
                this.loadPage(link.dataset.page);
            }
        });

        // User dropdown toggle
        const openBtn = document.getElementById('openBtn');
        const modalBox = document.getElementById('modalBox');

        if (openBtn && modalBox) {
            openBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                modalBox.classList.toggle('show');
            });

            document.addEventListener('click', (e) => {
                if (!modalBox.contains(e.target) && !openBtn.contains(e.target)) {
                    modalBox.classList.remove('show');
                }
            });
        }

        // Sidebar toggle
        const openSide = document.getElementById('sidebarToggle');
        const sidebarContent = document.getElementById('contentSideBtn');
        const closeBtn = document.getElementById('closeSideBtn');

        if (openSide && sidebarContent) {
            openSide.addEventListener('click', () => {
                sidebarContent.classList.add('open');
            });
        }
        
        if (closeBtn && sidebarContent) {
            closeBtn.addEventListener('click', () => {
                sidebarContent.classList.remove('open');
            });
        }
        
        document.addEventListener('click', (e) => {
            if (sidebarContent && !sidebarContent.contains(e.target) && !openSide.contains(e.target)) {
                sidebarContent.classList.remove('open');
            }
        });
    }

    async loadPage(url) {
        if (!this.mainContent || this.isLoading) return;

        this.isLoading = true;
        this.showLoadingState();

        try {
            // Clean up previous module
            await this.cleanupCurrentModule();

            // Load the page content
            const html = await this.fetchPageContent(url);
            this.mainContent.innerHTML = html;

            // Load and initialize the module script
            const config = this.moduleMap[url];
            if (config?.script) {
                await this.loadModuleScript(config);
            }

            this.hideLoadingState();
            this.isLoading = false;

        } catch (error) {
            console.error('Error loading page:', error);
            this.showErrorState(error.message);
            this.isLoading = false;
        }
    }

    async cleanupCurrentModule() {
        // Clean old module
        if (this.currentModule?.destroy) {
            try { 
                this.currentModule.destroy(); 
            } catch(e) {
                console.warn('Error destroying module:', e);
            }
            this.currentModule = null;
        }
        
        if (this.currentScript) {
            this.currentScript.remove();
            this.currentScript = null;
        }
    }

    async fetchPageContent(url) {
        const response = await fetch(url, {
            method: 'GET',
            headers: {
                'X-Requested-With': 'XMLHttpRequest'
            }
        });

        if (!response.ok) {
            throw new Error(`Failed to load ${url}: ${response.status} ${response.statusText}`);
        }

        return await response.text();
    }

    async loadModuleScript(config) {
        return new Promise((resolve, reject) => {
            // Check if script already exists
            const existingScript = document.querySelector(`script[src="${config.script}"]`);
            if (existingScript) {
                existingScript.remove();
            }

            this.currentScript = document.createElement("script");
            this.currentScript.src = config.script + "?v=" + Date.now();
            
            this.currentScript.onload = () => {
                try {
                    if (config.module && window[config.module]?.init) {
                        this.currentModule = window[config.module];
                        this.currentModule.init(this.mainContent);
                        console.log(`Module ${config.module} initialized successfully`);
                    } else {
                        console.warn(`Module ${config.module} not found or missing init method`);
                    }
                    resolve();
                } catch (error) {
                    console.error(`Error initializing module ${config.module}:`, error);
                    reject(error);
                }
            };

            this.currentScript.onerror = () => {
                const error = new Error(`Failed to load script: ${config.script}`);
                console.error(error);
                reject(error);
            };

            document.head.appendChild(this.currentScript);
        });
    }

    showLoadingState() {
        if (this.loadingTimeout) {
            clearTimeout(this.loadingTimeout);
        }

        this.mainContent.innerHTML = `
            <div class="loading-container" style="
                display: flex; 
                flex-direction: column; 
                align-items: center; 
                justify-content: center; 
                height: 200px; 
                color: #666;
            ">
                <div class="spinner" style="
                    width: 40px; 
                    height: 40px; 
                    border: 4px solid #f3f3f3; 
                    border-top: 4px solid #3498db; 
                    border-radius: 50%; 
                    animation: spin 1s linear infinite;
                    margin-bottom: 15px;
                "></div>
                <p>Loading content...</p>
            </div>
            <style>
                @keyframes spin {
                    0% { transform: rotate(0deg); }
                    100% { transform: rotate(360deg); }
                }
            </style>
        `;

        // Set timeout for loading state
        this.loadingTimeout = setTimeout(() => {
            if (this.isLoading) {
                this.showErrorState('Request timeout - please try again');
                this.isLoading = false;
            }
        }, 10000); // 10 second timeout
    }

    hideLoadingState() {
        if (this.loadingTimeout) {
            clearTimeout(this.loadingTimeout);
            this.loadingTimeout = null;
        }
    }

    showErrorState(message) {
        this.mainContent.innerHTML = `
            <div class="error-container" style="
                display: flex; 
                flex-direction: column; 
                align-items: center; 
                justify-content: center; 
                height: 200px; 
                color: #e74c3c;
                text-align: center;
                padding: 20px;
            ">
                <div style="font-size: 48px; margin-bottom: 15px;">⚠️</div>
                <h3 style="margin-bottom: 10px; color: #e74c3c;">Error Loading Content</h3>
                <p style="margin-bottom: 20px; color: #666;">${message}</p>
                <button onclick="location.reload()" style="
                    background: #3498db; 
                    color: white; 
                    border: none; 
                    padding: 10px 20px; 
                    border-radius: 5px; 
                    cursor: pointer;
                ">Retry</button>
            </div>
        `;
    }

    loadDefaultPage() {
        // Load dashboard content by default
        this.loadPage("../Dashboard/dashboard_content.php");
    }
}

// =========================
// Initialize Dashboard Manager
// =========================
let dashboardManager;

window.addEventListener("DOMContentLoaded", () => {
    dashboardManager = new DashboardManager();
});

// =========================
// Global Functions for Backward Compatibility
// =========================
window.loadPage = function(url) {
    if (dashboardManager) {
        dashboardManager.loadPage(url);
    }
};
