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

    //-------------------------------------------------------------------------
    function createTreeLayout(data) {
        // First, identify roots (people without parents)
        const roots = findRoots(data);

        if (roots.length === 0 && data.people.length > 0) {
            // If no clear roots, use the first person as root
            roots.push(data.people[0]);
        }

        const nodes = [];
        const positionedNodes = new Set();

        // Position roots at the top
        let currentX = 150;
        roots.forEach(root => {
            if (!positionedNodes.has(root.id)) {
                positionNode(root, 0, currentX, nodes, positionedNodes, data);
                currentX += CONSTANTS.NODE_SPACING;
            }
        });

        // Position any unplaced nodes (orphans, etc.)
        data.people.forEach(person => {
            if (!positionedNodes.has(person.id)) {
                nodes.push({
                    ...person,
                    x: currentX,
                    y: 0 * CONSTANTS.LEVEL_HEIGHT + 100,
                    level: 0
                });
                positionedNodes.add(person.id);
                currentX += CONSTANTS.NODE_SPACING;
            }
        });

        return {
            nodes,
            links: data.relationships
        };
    }

    function findRoots(data) {
        const roots = [];
        const hasParents = new Set();

        // Find all people who have parents
        data.relationships.forEach(rel => {
            if (rel.type === CONSTANTS.RELATIONSHIP_TYPES.BIOLOGICAL ||
                rel.type === CONSTANTS.RELATIONSHIP_TYPES.ADOPTION) {
                hasParents.add(rel.to); // 'to' is the child
            }
        });

        // Roots are people without parents
        data.people.forEach(person => {
            if (!hasParents.has(person.id)) {
                roots.push(person);
            }
        });

        return roots;
    }

    function positionNode(person, level, startX, nodes, positionedNodes, data) {
        if (positionedNodes.has(person.id)) return startX;

        // Position current person
        const node = {
            ...person,
            x: startX,
            y: level * CONSTANTS.LEVEL_HEIGHT + 100,
            level: level
        };
        nodes.push(node);
        positionedNodes.add(person.id);

        // Find marriages for this person
        const marriages = data.relationships.filter(rel =>
            rel.type === CONSTANTS.RELATIONSHIP_TYPES.MARRIAGE &&
            (rel.from === person.id || rel.to === person.id)
        );

        let currentX = startX;

        marriages.forEach(marriage => {
            const spouseId = marriage.from === person.id ? marriage.to : marriage.from;
            const spouse = data.people.find(p => p.id === spouseId);

            if (spouse && !positionedNodes.has(spouse.id)) {
                // Position spouse at same level
                currentX += CONSTANTS.NODE_SPACING;
                const spouseNode = {
                    ...spouse,
                    x: currentX,
                    y: level * CONSTANTS.LEVEL_HEIGHT + 100,
                    level: level
                };
                nodes.push(spouseNode);
                positionedNodes.add(spouse.id);

                // Create marriage node below the couple
                const marriageNode = {
                    id: marriage.id,
                    type: 'marriage',
                    x: (node.x + spouseNode.x) / 2,
                    y: (level * CONSTANTS.LEVEL_HEIGHT + 100) + (CONSTANTS.LEVEL_HEIGHT / 2),
                    level: level + 0.5
                };
                nodes.push(marriageNode);

                // Find children from this marriage
                const children = findChildren(marriage, data);
                if (children.length > 0) {
                    // Position children below marriage node
                    const childrenStartX = marriageNode.x - ((children.length - 1) * CONSTANTS.NODE_SPACING) / 2;

                    children.forEach((child, index) => {
                        const childX = childrenStartX + (index * CONSTANTS.NODE_SPACING);
                        positionNode(child, level + 1, childX, nodes, positionedNodes, data);
                    });
                }

                currentX += CONSTANTS.NODE_SPACING;
            }
        });

        return currentX;
    }

    function findChildren(marriage, data) {
        const children = [];

        data.relationships.forEach(rel => {
            if (rel.type === CONSTANTS.RELATIONSHIP_TYPES.BIOLOGICAL ||
                rel.type === CONSTANTS.RELATIONSHIP_TYPES.ADOPTION) {
                // Check if this child has both parents in this marriage
                const hasFather = rel.from === marriage.from || rel.to === marriage.from;
                const hasMother = rel.from === marriage.to || rel.to === marriage.to;

                if (hasFather && hasMother) {
                    const childId = rel.from === marriage.from || rel.from === marriage.to ? rel.to : rel.from;
                    const child = data.people.find(p => p.id === childId);
                    if (child) {
                        children.push(child);
                    }
                }
            }
        });

        return children;
    }
    //-------------------------------------------------------------------------

    function renderTree(treeLayout) {
        // Store references to nodes and links
        nodes = treeLayout.nodes;
        links = treeLayout.links;
        
        // Render links first (behind everything)
        renderLinks(links, nodes);
        
        // Render nodes (both people and marriage nodes)
        renderNodes(nodes);
    }

    /*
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
    */

    function renderLinks(links, nodes) {
        const linkGroup = g.append("g").attr("class", "links");
        
        links.forEach(link => {
            if (link.type === CONSTANTS.RELATIONSHIP_TYPES.MARRIAGE) {
                renderMarriageLink(link, nodes, linkGroup);
            } else {
                renderChildLink(link, nodes, linkGroup);
            }
        });
    }

    function renderMarriageLink(link, nodes, linkGroup) {
        const person1 = nodes.find(n => n.id === link.from && !n.type);
        const person2 = nodes.find(n => n.id === link.to && !n.type);
        const marriageNode = nodes.find(n => n.type === 'marriage' && n.id === link.id);
        
        if (!person1 || !person2 || !marriageNode) return;
        
        // Link from person1 to marriage node
        linkGroup.append("path")
            .attr("class", `link link-${link.type}`)
            .attr("d", createCurvedPath(person1, marriageNode, link.type))
            .append("title")
            .text(getLinkTooltip(link));
        
        // Link from person2 to marriage node
        linkGroup.append("path")
            .attr("class", `link link-${link.type}`)
            .attr("d", createCurvedPath(person2, marriageNode, link.type))
            .append("title")
            .text(getLinkTooltip(link));
    }

    function renderChildLink(link, nodes, linkGroup) {
        const child = nodes.find(n => n.id === link.to && !n.type);
        const parent1 = nodes.find(n => n.id === link.from && !n.type);
        
        if (!child || !parent1) return;
        
        // Find the marriage node that connects to this parent
        const marriageLinks = links.filter(l => 
            l.type === CONSTANTS.RELATIONSHIP_TYPES.MARRIAGE && 
            (l.from === parent1.id || l.to === parent1.id)
        );
        
        if (marriageLinks.length > 0) {
            const marriageLink = marriageLinks[0];
            const marriageNode = nodes.find(n => n.type === 'marriage' && n.id === marriageLink.id);
            
            if (marriageNode) {
                // Link from marriage node to child
                linkGroup.append("path")
                    .attr("class", `link link-${link.type}`)
                    .attr("d", createCurvedPath(marriageNode, child, link.type))
                    .append("title")
                    .text(getLinkTooltip(link));
                return;
            }
        }
        
        // Fallback: direct parent-child link if no marriage found
        linkGroup.append("path")
            .attr("class", `link link-${link.type}`)
            .attr("d", createCurvedPath(parent1, child, link.type))
            .append("title")
            .text(getLinkTooltip(link));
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
        
        // Render person nodes
        const personNodes = nodes.filter(node => !node.type || node.type !== 'marriage');
        const marriageNodes = nodes.filter(node => node.type === 'marriage');
        
        // Render marriage nodes first (so they're behind person nodes)
        renderMarriageNodes(marriageNodes);
        
        // Render person nodes
        const nodeElements = nodeGroup.selectAll(".person-node")
            .data(personNodes, d => d.id)
            .enter()
            .append("g")
            .attr("class", d => `node node-${d.gender} person-node`)
            .attr("transform", d => `translate(${d.x}, ${d.y})`)
            .on("click", function(event, d) {
                handleNodeClick(d);
            });
        
        // Add rectangle background for person nodes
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
    /*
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
    */
    function renderMarriageNodes(marriageNodes) {
        const marriageGroup = g.append("g").attr("class", "marriage-nodes");
        
        marriageNodes.forEach(marriageNode => {
            const marriageGroup = g.append("g")
                .attr("class", "marriage-group")
                .attr("transform", `translate(${marriageNode.x}, ${marriageNode.y})`)
                .on("click", function(event) {
                    // Handle marriage node click if needed
                    console.log('Marriage node clicked:', marriageNode);
                });
            
            // Add the diamond shape (rotated square)
            marriageGroup.append("rect")
                .attr("class", "marriage-node")
                .attr("width", CONSTANTS.MARRIAGE_NODE_SIZE)
                .attr("height", CONSTANTS.MARRIAGE_NODE_SIZE)
                .attr("x", -CONSTANTS.MARRIAGE_NODE_SIZE / 2)
                .attr("y", -CONSTANTS.MARRIAGE_NODE_SIZE / 2);
            
            // Add marriage symbol
            marriageGroup.append("text")
                .attr("text-anchor", "middle")
                .attr("dominant-baseline", "middle")
                .attr("fill", "white")
                .attr("font-size", "10px")
                .attr("font-weight", "bold")
                .attr("transform", "rotate(-45)")
                .text("💍");
            
            // Add tooltip
            marriageGroup.append("title")
                .text("Marriage");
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
