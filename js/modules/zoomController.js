// Zoom and pan control module
const ZoomController = (function() {
    let zoomBehavior = null;
    let svg = null;
    let g = null;
    
    function initialize(svgElement, containerGroup) {
        svg = svgElement;
        g = containerGroup;
        
        // Set up zoom behavior
        zoomBehavior = d3.zoom()
            .scaleExtent([0.1, 4])
            .on("zoom", handleZoom);
            
        svg.call(zoomBehavior);
        
        // Add zoom controls to the UI
        setupZoomControls();
    }
    
    function handleZoom(event) {
        g.attr("transform", event.transform);
    }
    
    function setupZoomControls() {
        const headerControls = document.getElementById('header-controls');
        const zoomControls = document.getElementById('zoom-controls');
        
        // Header controls
        headerControls.innerHTML = `
            <button id="zoom-in">
                <span>+</span> Zoom In
            </button>
            <button id="zoom-out">
                <span>-</span> Zoom Out
            </button>
            <button id="reset-view">
                <span>↺</span> Reset View
            </button>
        `;
        
        // Floating zoom controls
        zoomControls.innerHTML = `
            <div class="zoom-btn" id="zoom-in-btn">+</div>
            <div class="zoom-btn" id="zoom-out-btn">-</div>
            <div class="zoom-btn" id="reset-zoom-btn">↺</div>
        `;
        
        // Add event listeners
        document.getElementById("zoom-in").addEventListener("click", zoomIn);
        document.getElementById("zoom-out").addEventListener("click", zoomOut);
        document.getElementById("reset-view").addEventListener("click", resetView);
        document.getElementById("zoom-in-btn").addEventListener("click", zoomIn);
        document.getElementById("zoom-out-btn").addEventListener("click", zoomOut);
        document.getElementById("reset-zoom-btn").addEventListener("click", resetView);
    }
    
    function zoomIn() {
        svg.transition().duration(250).call(zoomBehavior.scaleBy, 1.5);
    }
    
    function zoomOut() {
        svg.transition().duration(250).call(zoomBehavior.scaleBy, 0.75);
    }
    
    function resetView() {
        svg.transition().duration(250).call(zoomBehavior.transform, d3.zoomIdentity);
    }
    
    function getZoomBehavior() {
        return zoomBehavior;
    }
    
    return {
        initialize,
        zoomIn,
        zoomOut,
        resetView,
        getZoomBehavior
    };
})();
