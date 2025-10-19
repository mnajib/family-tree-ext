// Family tree rendering module
const TreeRenderer = (function() {
    let svg = null;
    let g = null;
    let currentData = null;
    
    function initialize(svgElement, containerGroup) {
        svg = svgElement;
        g = containerGroup;
    }
    
    function render(data) {
        currentData = data;
        
        // Clear existing content
        g.selectAll("*").remove();
        
        if (!data.people.length) {
            renderEmptyState();
            return;
        }
        
        // Create a proper tree layout
        const treeLayout = createTreeLayout(data);
        renderTree(treeLayout);
    }
    
    function createTreeLayout(data) {
        // This is a simplified tree layout
        // In a real implementation, you'd use d3.tree() or d3.cluster()
        
        const nodes = data.people.map(person => {
            const relationships = data.relationships.filter(rel => 
                rel.from === person.id || rel.to === person.id
            );
            
            // Calculate level based on relationships
            let level = 0;
            const marriages = relationships.filter(rel => rel.type === CONSTANTS.RELATIONSHIP_TYPES.MARRIAGE);
            if (marriages.length > 0) {
                level = 1;
            }
            
            // Simple positioning for demo - replace with proper tree layout
            return {
                ...person,
                x: Math.random() * 800 + 100, // Random for demo
                y: level * CONSTANTS.LEVEL_HEIGHT + 100
            };
        });
        
        return {
            nodes,
            links: data.relationships
        };
    }
    
    function renderTree(treeLayout) {
        // Render links (relationships) first so they appear behind nodes
        renderLinks(treeLayout.links, treeLayout.nodes);
        
        // Render nodes (people)
        renderNodes(treeLayout.nodes);
        
        // Render marriage nodes
        renderMarriageNodes(treeLayout.links, treeLayout.nodes);
    }
    
    function renderLinks(links, nodes) {
        const linkGroup = g.append("g").attr("class", "links");
        
        links.forEach(link => {
            const sourceNode = nodes.find(n => n.id === link.from);
            const targetNode = nodes.find(n => n.id === link.to);
            
            if (!sourceNode || !targetNode) return;
            
            // Create curved path
            const path = linkGroup.append("path")
                .attr("class", `link link-${link.type}`)
                .attr("d", createCurvedPath(sourceNode, targetNode, link.type));
                
            // Add tooltip
            path.append("title")
                .text(getLinkTooltip(link));
        });
    }
    
    function createCurvedPath(source, target, linkType) {
        const dx = target.x - source.x;
        const dy = target.y - source.y;
        const dr = Math.sqrt(dx * dx + dy * dy);
        
        // Different curvature for different relationship types
        let curvature = 0.3;
        if (linkType === CONSTANTS.RELATIONSHIP_TYPES.MARRIAGE) {
            curvature = 0.1;
        }
        
        return `M ${source.x} ${source.y} A ${dr * curvature} ${dr * curvature} 0 0 1 ${target.x} ${target.y}`;
    }
    
    function getLinkTooltip(link) {
        const fromPerson = currentData.people.find(p => p.id === link.from);
        const toPerson = currentData.people.find(p => p.id === link.to);
        
        let tooltip = `${fromPerson?.name} ↔ ${toPerson?.name}\n`;
        tooltip += `Type: ${link.type}`;
        
        if (link.date) {
            tooltip += `\nDate: ${Helpers.formatDate(link.date)}`;
        }
        
        return tooltip;
    }
    
    function renderNodes(nodes) {
        const nodeGroup = g.append("g").attr("class", "nodes");
        
        nodes.forEach(node => {
            const nodeElement = nodeGroup.append("g")
                .attr("class", `node node-${node.gender}`)
                .attr("transform", `translate(${node.x}, ${node.y})`)
                .on("click", () => handleNodeClick(node));
            
            // Add rectangle background
            nodeElement.append("rect")
                .attr("class", "node-rect")
                .attr("width", CONSTANTS.NODE_WIDTH)
                .attr("height", CONSTANTS.NODE_HEIGHT)
                .attr("x", -CONSTANTS.NODE_WIDTH / 2)
                .attr("y", -CONSTANTS.NODE_HEIGHT / 2);
            
            // Add photo placeholder
            nodeElement.append("circle")
                .attr("r", 25)
                .attr("cx", 0)
                .attr("cy", -30)
                .attr("fill", "#e0e0e0");
            
            // Add name
            nodeElement.append("text")
                .attr("class", "node-text node-name")
                .attr("text-anchor", "middle")
                .attr("y", 10)
                .text(node.name);
            
            // Add birth date
            nodeElement.append("text")
                .attr("class", "node-text")
                .attr("text-anchor", "middle")
                .attr("y", 30)
                .text(`b. ${Helpers.formatDate(node.birthDate)}`);
            
            // Add notes if available
            if (node.notes) {
                nodeElement.append("text")
                    .attr("class", "node-text")
                    .attr("text-anchor", "middle")
                    .attr("y", 50)
                    .text(node.notes)
                    .attr("font-size", "10px")
                    .attr("fill", "#666");
            }
            
            // Add tooltip
            nodeElement.append("title")
                .text(getNodeTooltip(node));
        });
    }
    
    function renderMarriageNodes(links, nodes) {
        const marriageLinks = links.filter(link => link.type === CONSTANTS.RELATIONSHIP_TYPES.MARRIAGE);
        
        marriageLinks.forEach(link => {
            const sourceNode = nodes.find(n => n.id === link.from);
            const targetNode = nodes.find(n => n.id === link.to);
            
            if (!sourceNode || !targetNode) return;
            
            // Position marriage node between partners
            const midX = (sourceNode.x + targetNode.x) / 2;
            const midY = (sourceNode.y + targetNode.y) / 2;
            
            g.append("rect")
                .attr("class", "marriage-node")
                .attr("width", CONSTANTS.MARRIAGE_NODE_SIZE)
                .attr("height", CONSTANTS.MARRIAGE_NODE_SIZE)
                .attr("x", midX - CONSTANTS.MARRIAGE_NODE_SIZE / 2)
                .attr("y", midY - CONSTANTS.MARRIAGE_NODE_SIZE / 2)
                .append("title")
                .text(`Marriage: ${Helpers.formatDate(link.date)}`);
        });
    }
    
    function getNodeTooltip(node) {
        let tooltip = `${node.name}\n`;
        tooltip += `Gender: ${node.gender}\n`;
        tooltip += `Birth: ${Helpers.formatDate(node.birthDate)}`;
        
        if (node.deathDate) {
            tooltip += `\nDeath: ${Helpers.formatDate(node.deathDate)}`;
            tooltip += `\n${Helpers.calculateAge(node.birthDate, node.deathDate)}`;
        } else {
            tooltip += `\n${Helpers.calculateAge(node.birthDate)}`;
        }
        
        if (node.notes) {
            tooltip += `\nNotes: ${node.notes}`;
        }
        
        return tooltip;
    }
    
    function handleNodeClick(node) {
        // Highlight related nodes
        highlightRelatedNodes(node.id);
        
        // Show node details in sidebar
        FormHandler.showNodeDetails(node);
    }
    
    function highlightRelatedNodes(nodeId) {
        // Reset all nodes
        g.selectAll(".node")
            .select(".node-rect")
            .attr("stroke-width", 2)
            .attr("fill", "white");
        
        // Highlight selected node
        g.selectAll(".node")
            .filter(d => d.id === nodeId)
            .select(".node-rect")
            .attr("stroke-width", 4)
            .attr("fill", "#f0f8ff");
        
        // Highlight related nodes
        const relationships = currentData.relationships.filter(rel => 
            rel.from === nodeId || rel.to === nodeId
        );
        
        relationships.forEach(rel => {
            const relatedNodeId = rel.from === nodeId ? rel.to : rel.from;
            g.selectAll(".node")
                .filter(d => d.id === relatedNodeId)
                .select(".node-rect")
                .attr("stroke-width", 3)
                .attr("fill", "#fff8f0");
        });
    }
    
    function renderEmptyState() {
        g.append("text")
            .attr("x", "50%")
            .attr("y", "50%")
            .attr("text-anchor", "middle")
            .attr("dominant-baseline", "middle")
            .attr("font-size", "18px")
            .attr("fill", "#666")
            .text("No family data available. Add some people to get started!");
    }
    
    return {
        initialize,
        render
    };
})();
