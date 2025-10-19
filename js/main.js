// Main application entry point
const FamilyTreeApp = (function() {
    let svg, g;
    
    async function initialize() {
        try {
            console.log('Initializing Family Tree App...');
            
            // Check if D3 is loaded
            if (typeof d3 === 'undefined') {
                throw new Error('D3.js library failed to load. Please check the console for errors.');
            }
            
            // Get extension version and display it
            await displayVersionInfo();
            
            // Check installation type and show appropriate welcome
            await checkInstallationScenario();
            
            // Initialize data manager first
            console.log('Initializing DataManager...');
            await DataManager.initialize();
            
            // Set up SVG container
            console.log('Setting up SVG...');
            setupSVG();
            
            // Initialize modules
            console.log('Initializing modules...');
            ZoomController.initialize(svg, g);
            TreeRenderer.initialize(svg, g);
            FormHandler.initialize();
            
            // Load and render initial data
            console.log('Rendering tree...');
            const data = DataManager.getData();
            console.log('Data loaded:', data);
            TreeRenderer.render(data);
            
            console.log('Family Tree App initialized successfully');
        } catch (error) {
            console.error('Failed to initialize Family Tree App:', error);
            showError('Failed to initialize application: ' + error.message);
        }
    }
    
    function setupSVG() {
        const treeContainer = document.getElementById('family-tree');
        
        if (!treeContainer) {
            throw new Error('Could not find family-tree container');
        }
        
        // Clear any existing SVG
        treeContainer.innerHTML = '';
        
        // Create SVG element
        svg = d3.select(treeContainer)
            .append('svg')
            .attr('width', '100%')
            .attr('height', '100%');
            
        // Create main group for zoomable content
        g = svg.append('g');
        
        console.log('SVG setup completed');
    }
    
    async function displayVersionInfo() {
        try {
            // Get version from manifest
            const version = browser.runtime.getManifest().version;
            const versionElement = document.getElementById('version-display');
            if (versionElement) {
                versionElement.textContent = `v${version}`;
            }
        } catch (error) {
            console.log("Could not get version info:", error);
        }
    }
    
    async function checkInstallationScenario() {
        try {
            // Check if this is a first run or update
            const installInfo = await browser.storage.local.get(['firstRun', 'lastVersion']);
            const currentVersion = browser.runtime.getManifest().version;
            
            if (!installInfo.lastVersion) {
                // First time ever
                await browser.storage.local.set({
                    firstRun: true,
                    lastVersion: currentVersion,
                    installDate: new Date().toISOString()
                });
                showFirstRunWelcome();
            } else if (installInfo.lastVersion !== currentVersion) {
                // Version update
                await browser.storage.local.set({
                    lastVersion: currentVersion,
                    updateDate: new Date().toISOString()
                });
                showUpdateWelcome(installInfo.lastVersion, currentVersion);
            }
            
            // Clear first run flag after showing welcome
            if (installInfo.firstRun) {
                await browser.storage.local.set({firstRun: false});
            }
        } catch (error) {
            console.log("Error checking installation scenario:", error);
        }
    }
    
    function showFirstRunWelcome() {
        showWelcomeMessage(
            'Welcome to Family Tree Visualizer! 🌳',
            `Get started with your family tree:
• Add family members using the form on the left
• Create relationships between them  
• Zoom and pan to navigate your tree
• Import/export your data for safekeeping
            
The sample family tree has been loaded to get you started!`
        );
    }
    
    function showUpdateWelcome(previousVersion, currentVersion) {
        showWelcomeMessage(
            'Family Tree Updated! ✨',
            `Updated from v${previousVersion} to v${currentVersion}
            
New features available:
• Auto-open on installation
• Enhanced navigation
• Better family tree visualization
• Improved data management`
        );
    }
    
    function showWelcomeMessage(title, message) {
        const welcomeOverlay = document.createElement('div');
        welcomeOverlay.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0, 0, 0, 0.8);
            display: flex;
            justify-content: center;
            align-items: center;
            z-index: 10000;
            color: white;
            font-family: Arial, sans-serif;
        `;
        
        welcomeOverlay.innerHTML = `
            <div style="background: white; color: #333; padding: 30px; border-radius: 15px; max-width: 500px; text-align: center; box-shadow: 0 10px 30px rgba(0,0,0,0.3);">
                <h2 style="color: #2c3e50; margin-bottom: 20px; border-bottom: 2px solid #3498db; padding-bottom: 10px;">${title}</h2>
                <div style="text-align: left; margin-bottom: 25px; line-height: 1.6; white-space: pre-line;">${message}</div>
                <button id="welcome-close-btn" style="background: #3498db; color: white; border: none; padding: 12px 30px; border-radius: 6px; cursor: pointer; font-size: 16px; font-weight: bold;">
                    Start Exploring →
                </button>
            </div>
        `;
        
        document.body.appendChild(welcomeOverlay);
        
        // Add event listener properly (not inline)
        const closeBtn = document.getElementById('welcome-close-btn');
        if (closeBtn) {
            closeBtn.addEventListener('click', function() {
                if (welcomeOverlay.parentNode) {
                    welcomeOverlay.remove();
                }
            });
        }
        
        // Auto-close after 15 seconds
        setTimeout(() => {
            if (welcomeOverlay.parentNode) {
                welcomeOverlay.remove();
            }
        }, 15000);
    }
    
    function showError(message) {
        const errorDiv = document.createElement('div');
        errorDiv.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            right: 0;
            background: #e74c3c;
            color: white;
            padding: 15px;
            text-align: center;
            font-weight: bold;
            z-index: 10000;
        `;
        errorDiv.innerHTML = `
            ${message}
            <button id="reload-btn" style="margin-left: 20px; background: white; color: #e74c3c; border: none; padding: 5px 10px; border-radius: 3px; cursor: pointer;">
                Reload Page
            </button>
        `;
        document.body.appendChild(errorDiv);
        
        // Add reload button listener
        const reloadBtn = document.getElementById('reload-btn');
        if (reloadBtn) {
            reloadBtn.addEventListener('click', () => location.reload());
        }
    }
    
    // Public API
    return {
        initialize,
        getData: () => DataManager.getData(),
        refresh: () => {
            const data = DataManager.getData();
            TreeRenderer.render(data);
            FormHandler.updatePersonDropdowns();
        }
    };
})();

// Initialize the application when the DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    console.log('DOM Content Loaded - starting Family Tree App');
    FamilyTreeApp.initialize();
});
