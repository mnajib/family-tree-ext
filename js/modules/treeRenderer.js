// Family tree rendering module
const TreeRenderer = (function() {
    let svg = null;
    let g = null;
    let currentData = null;
    let nodes = null;
    let links = null;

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
        // Simple grid layout for demo - replace with proper tree algorithm
        const nodes = data.people.map((person, index) => {
            // Simple positioning - you'll want to replace this with a proper tree layout
            const row = Math.floor(index / 3);
            const col = index % 3;
            return {
                ...person,
                x: col * CONSTANTS.NODE_SPACING + 150,
                y: row * CONSTANTS.LEVEL_HEIGHT + 100
            };
        });

        return {
            nodes,
            links: data.relationships
        };
    }

    function renderTree(treeLayout) {
        // Store references to nodes and links
        nodes = treeLayout.nodes;
        links = treeLayout.links;

        // Render links (relationships) first so they appear behind nodes
        renderLinks(links, nodes);

        // Render nodes (people)
        renderNodes(nodes);

        // Render marriage nodes
        renderMarriageNodes(links, nodes);
    }

    function renderLinks(links, nodes) {
        const linkGroup = g.append("g").attr("class", "links");

        links.forEach(link => {
            const sourceNode = nodes.find(n => n.id === link.from);
            const targetNode = nodes.find(n => n.id === link.to);

            if (!sourceNode || !targetNode) {
                console.warn('Missing node for link:', link);
                return;
            }

            // Create curved path
            const path = linkGroup.append("path")
                .attr("class", `link link-${link.type}`)
                .attr("d", createCurvedPath(sourceNode, targetNode, link.type))
                .datum(link); // Bind data to the path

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

        const nodeElements = nodeGroup.selectAll(".node")
            .data(nodes, d => d.id) // Use id as key function for proper data binding
            .enter()
            .append("g")
            .attr("class", d => `node node-${d.gender}`)
            .attr("transform", d => `translate(${d.x}, ${d.y})`)
            .on("click", function(event, d) {
                handleNodeClick(d);
            });

        // Add rectangle background
        nodeElements.append("rect")
            .attr("class", "node-rect")
            .attr("width", CONSTANTS.NODE_WIDTH)
            .attr("height", CONSTANTS.NODE_HEIGHT)
            .attr("x", -CONSTANTS.NODE_WIDTH / 2)
            .attr("y", -CONSTANTS.NODE_HEIGHT / 2);

        // Add photo placeholder
        nodeElements.append("circle")
            .attr("r", 25)
            .attr("cx", 0)
            .attr("cy", -30)
            .attr("fill", "#e0e0e0");

        // Add name
        nodeElements.append("text")
            .attr("class", "node-text node-name")
            .attr("text-anchor", "middle")
            .attr("y", 10)
            .text(d => d.name);

        // Add birth date
        nodeElements.append("text")
            .attr("class", "node-text")
            .attr("text-anchor", "middle")
            .attr("y", 30)
            .text(d => `b. ${Helpers.formatDate(d.birthDate)}`);

        // Add notes if available
        nodeElements.append("text")
            .attr("class", "node-text")
            .attr("text-anchor", "middle")
            .attr("y", 50)
            .text(d => d.notes || "")
            .attr("font-size", "10px")
            .attr("fill", "#666")
            .attr("display", d => d.notes ? "block" : "none");

        // Add tooltip
        nodeElements.append("title")
            .text(d => getNodeTooltip(d));
    }

    //-------------------------------------------------------------------------

    function renderMarriageNodes(links, nodes) {
        const marriageLinks = links.filter(link => link.type === CONSTANTS.RELATIONSHIP_TYPES.MARRIAGE);

        marriageLinks.forEach(link => {
            const sourceNode = nodes.find(n => n.id === link.from);
            const targetNode = nodes.find(n => n.id === link.to);

            if (!sourceNode || !targetNode) return;

            // Position marriage node between partners
            const midX = (sourceNode.x + targetNode.x) / 2;
            const midY = (sourceNode.y + targetNode.y) / 2;

            // Create diagonal/diamond marriage node
            const marriageGroup = g.append("g")
                .attr("class", "marriage-group")
                .attr("transform", `translate(${midX}, ${midY})`);

            // Add the diamond shape (rotated square)
            marriageGroup.append("rect")
                .attr("class", "marriage-node")
                .attr("width", CONSTANTS.MARRIAGE_NODE_SIZE)
                .attr("height", CONSTANTS.MARRIAGE_NODE_SIZE)
                .attr("x", -CONSTANTS.MARRIAGE_NODE_SIZE / 2)
                .attr("y", -CONSTANTS.MARRIAGE_NODE_SIZE / 2);

            // Add marriage symbol (optional)
            marriageGroup.append("text")
                .attr("text-anchor", "middle")
                .attr("dominant-baseline", "middle")
                .attr("fill", "white")
                .attr("font-size", "10px")
                .attr("font-weight", "bold")
                .attr("transform", "rotate(-45)") // Counter-rotate text to make it readable
                .text("💍");

            // Add tooltip
            marriageGroup.append("title")
                .text(`Marriage: ${Helpers.formatDate(link.date) || 'No date specified'}`);
        });
    }

    //-------------------------------------------------------------------------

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
        if (!node || !node.id) {
            console.warn('Invalid node clicked:', node);
            return;
        }

        // Highlight related nodes
        highlightRelatedNodes(node.id);

        // Show node details in sidebar
        if (typeof FormHandler !== 'undefined' && FormHandler.showNodeDetails) {
            FormHandler.showNodeDetails(node);
        }
    }

    function highlightRelatedNodes(nodeId) {
        if (!nodes) return;

        // Reset all nodes
        g.selectAll(".node")
            .select(".node-rect")
            .attr("stroke-width", 2)
            .attr("fill", "white");

        // Highlight selected node
        g.selectAll(".node")
            .filter(d => d && d.id === nodeId)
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
                .filter(d => d && d.id === relatedNodeId)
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
        render,
        highlightRelatedNodes
    };
})();
