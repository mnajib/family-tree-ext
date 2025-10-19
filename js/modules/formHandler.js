// Form handling and UI management module
const FormHandler = (function() {
    function initialize() {
        setupSidebar();
        setupEventListeners();
        updatePersonDropdowns();
    }
    
    function setupSidebar() {
        const sidebar = document.getElementById('sidebar');
        
        sidebar.innerHTML = `
            <div class="form-group">
                <h3 class="section-title">Add Family Member</h3>
                <label for="name">Full Name</label>
                <input type="text" id="name" placeholder="Enter full name">
                
                <label for="gender">Gender</label>
                <select id="gender">
                    <option value="${CONSTANTS.GENDER.MALE}">Male</option>
                    <option value="${CONSTANTS.GENDER.FEMALE}">Female</option>
                    <option value="${CONSTANTS.GENDER.UNKNOWN}">Unknown</option>
                </select>
                
                <label for="birthDate">Birth Date</label>
                <input type="date" id="birthDate">
                
                <label for="deathDate">Death Date (if applicable)</label>
                <input type="date" id="deathDate">
                
                <label for="photo">Photo URL</label>
                <input type="text" id="photo" placeholder="Enter image URL">
                
                <label for="notes">Notes</label>
                <textarea id="notes" rows="3" placeholder="Additional information"></textarea>
                
                <div class="form-actions">
                    <button class="btn-primary" id="add-person">Add Person</button>
                    <button class="btn-danger" id="clear-form">Clear</button>
                </div>
            </div>
            
            <div class="form-group">
                <h3 class="section-title">Create Relationship</h3>
                <label for="person1">Person 1</label>
                <select id="person1">
                    <option value="">Select a person</option>
                </select>
                
                <label for="person2">Person 2</label>
                <select id="person2">
                    <option value="">Select a person</option>
                </select>
                
                <label for="relationship-type">Relationship Type</label>
                <select id="relationship-type">
                    <option value="${CONSTANTS.RELATIONSHIP_TYPES.MARRIAGE}">Marriage</option>
                    <option value="${CONSTANTS.RELATIONSHIP_TYPES.BIOLOGICAL}">Biological Child</option>
                    <option value="${CONSTANTS.RELATIONSHIP_TYPES.ADOPTION}">Adoption</option>
                </select>
                
                <div id="marriage-date-container" style="display: none;">
                    <label for="marriage-date">Marriage Date</label>
                    <input type="date" id="marriage-date">
                </div>
                
                <div class="form-actions">
                    <button class="btn-success" id="add-relationship">Create Relationship</button>
                </div>
            </div>
            
            <div class="data-import-export">
                <h3 class="section-title">Data Management</h3>
                <div class="data-actions">
                    <button class="btn-primary" id="import-data">Import Data</button>
                    <button class="btn-success" id="export-data">Export Data</button>
                    <button class="btn-danger" id="load-sample">Load Sample</button>
                </div>
            </div>
            
            <div class="legend">
                <h3 class="section-title">Legend</h3>
                <div class="legend-item">
                    <div class="legend-color" style="background-color: ${CONSTANTS.COLORS.MALE};"></div>
                    <span>Male</span>
                </div>
                <div class="legend-item">
                    <div class="legend-color" style="background-color: ${CONSTANTS.COLORS.FEMALE};"></div>
                    <span>Female</span>
                </div>
                <div class="legend-item">
                    <div class="legend-color" style="background-color: ${CONSTANTS.COLORS.MARRIAGE};"></div>
                    <span>Marriage</span>
                </div>
                <div class="legend-item">
                    <div class="legend-color" style="border: 2px solid ${CONSTANTS.COLORS.BIOLOGICAL};"></div>
                    <span>Biological Connection</span>
                </div>
                <div class="legend-item">
                    <div class="legend-color" style="border: 2px dashed ${CONSTANTS.COLORS.ADOPTION};"></div>
                    <span>Adoption</span>
                </div>
            </div>
            
            <div class="instructions">
                <h3 class="section-title">How to Use</h3>
                <ul>
                    <li>Add family members using the form</li>
                    <li>Create relationships between members</li>
                    <li>Zoom and pan to navigate the tree</li>
                    <li>Click on nodes to see details</li>
                    <li>Import/export your family tree data</li>
                </ul>
            </div>
            
            <div id="node-details" style="display: none; margin-top: 20px; padding: 15px; background: white; border-radius: 8px;">
                <h3 class="section-title">Selected Person</h3>
                <div id="node-details-content"></div>
            </div>
        `;
    }
    
    function setupEventListeners() {
        // Add person form
        document.getElementById("add-person").addEventListener("click", addPerson);
        document.getElementById("clear-form").addEventListener("click", clearForm);
        
        // Relationship form
        document.getElementById("add-relationship").addEventListener("click", addRelationship);
        document.getElementById("relationship-type").addEventListener("change", toggleMarriageDate);
        
        // Data management
        document.getElementById("import-data").addEventListener("click", importData);
        document.getElementById("export-data").addEventListener("click", exportData);
        document.getElementById("load-sample").addEventListener("click", loadSampleData);
    }
    
    function updatePersonDropdowns() {
        const data = DataManager.getData();
        const dropdown1 = document.getElementById("person1");
        const dropdown2 = document.getElementById("person2");
        
        // Clear existing options (except the first one)
        while (dropdown1.children.length > 1) {
            dropdown1.removeChild(dropdown1.lastChild);
        }
        while (dropdown2.children.length > 1) {
            dropdown2.removeChild(dropdown2.lastChild);
        }
        
        // Add people to dropdowns
        data.people.forEach(person => {
            const option1 = document.createElement("option");
            option1.value = person.id;
            option1.textContent = person.name;
            dropdown1.appendChild(option1);
            
            const option2 = document.createElement("option");
            option2.value = person.id;
            option2.textContent = person.name;
            dropdown2.appendChild(option2);
        });
    }
    
    function addPerson() {
        const name = document.getElementById("name").value;
        const gender = document.getElementById("gender").value;
        const birthDate = document.getElementById("birthDate").value;
        const deathDate = document.getElementById("deathDate").value;
        const photo = document.getElementById("photo").value;
        const notes = document.getElementById("notes").value;
        
        try {
            const newPerson = DataManager.addPerson({
                name, gender, birthDate, deathDate, photo, notes
            });
            
            updatePersonDropdowns();
            clearForm();
            
            // Refresh the tree visualization
            const data = DataManager.getData();
            TreeRenderer.render(data);
            
            showNotification(`Added ${name} to the family tree`, 'success');
        } catch (error) {
            showNotification(error.message, 'error');
        }
    }
    
    function clearForm() {
        document.getElementById("name").value = "";
        document.getElementById("gender").value = CONSTANTS.GENDER.MALE;
        document.getElementById("birthDate").value = "";
        document.getElementById("deathDate").value = "";
        document.getElementById("photo").value = "";
        document.getElementById("notes").value = "";
    }
    
    function addRelationship() {
        const person1Id = document.getElementById("person1").value;
        const person2Id = document.getElementById("person2").value;
        const relationshipType = document.getElementById("relationship-type").value;
        const marriageDate = document.getElementById("marriage-date").value;
        
        if (!person1Id || !person2Id) {
            showNotification("Please select two people", 'error');
            return;
        }
        
        if (person1Id === person2Id) {
            showNotification("Please select two different people", 'error');
            return;
        }
        
        const relationshipData = {
            type: relationshipType,
            from: person1Id,
            to: person2Id
        };
        
        if (relationshipType === CONSTANTS.RELATIONSHIP_TYPES.MARRIAGE && marriageDate) {
            relationshipData.date = marriageDate;
        }
        
        DataManager.addRelationship(relationshipData);
        
        // Refresh the tree visualization
        const data = DataManager.getData();
        TreeRenderer.render(data);
        
        showNotification(`Added ${relationshipType} relationship`, 'success');
    }
    
    function toggleMarriageDate() {
        const relationshipType = document.getElementById("relationship-type").value;
        const marriageDateContainer = document.getElementById("marriage-date-container");
        
        if (relationshipType === CONSTANTS.RELATIONSHIP_TYPES.MARRIAGE) {
            marriageDateContainer.style.display = 'block';
        } else {
            marriageDateContainer.style.display = 'none';
        }
    }
    
    function showNodeDetails(node) {
        const detailsContainer = document.getElementById("node-details");
        const detailsContent = document.getElementById("node-details-content");
        
        const relationships = DataManager.getRelationshipsForPerson(node.id);
        
        let detailsHTML = `
            <p><strong>Name:</strong> ${node.name}</p>
            <p><strong>Gender:</strong> ${node.gender}</p>
            <p><strong>Birth Date:</strong> ${Helpers.formatDate(node.birthDate)} ${Helpers.calculateAge(node.birthDate)}</p>
        `;
        
        if (node.deathDate) {
            detailsHTML += `<p><strong>Death Date:</strong> ${Helpers.formatDate(node.deathDate)}</p>`;
        }
        
        if (node.notes) {
            detailsHTML += `<p><strong>Notes:</strong> ${node.notes}</p>`;
        }
        
        if (relationships.length > 0) {
            detailsHTML += `<p><strong>Relationships:</strong></p><ul>`;
            relationships.forEach(rel => {
                const otherPersonId = rel.from === node.id ? rel.to : rel.from;
                const otherPerson = DataManager.findPersonById(otherPersonId);
                if (otherPerson) {
                    detailsHTML += `<li>${rel.type} with ${otherPerson.name}</li>`;
                }
            });
            detailsHTML += `</ul>`;
        }
        
        detailsContent.innerHTML = detailsHTML;
        detailsContainer.style.display = 'block';
    }
    
    function importData() {
        showNotification("Import functionality would be implemented here", 'info');
        // This would typically:
        // 1. Create a file input element
        // 2. Handle file selection
        // 3. Parse and validate data
        // 4. Update DataManager and refresh visualization
    }
    
    function exportData() {
        const data = DataManager.getData();
        const dataStr = JSON.stringify(data, null, 2);
        const dataBlob = new Blob([dataStr], {type: 'application/json'});
        
        const url = URL.createObjectURL(dataBlob);
        const link = document.createElement('a');
        link.href = url;
        link.download = 'family-tree-data.json';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
        
        showNotification("Family tree data exported successfully", 'success');
    }
    
    function loadSampleData() {
        DataManager.loadSampleData();
        updatePersonDropdowns();
        
        const data = DataManager.getData();
        TreeRenderer.render(data);
        
        showNotification("Sample data loaded successfully", 'success');
    }
    
    function showNotification(message, type = 'info') {
        // Create notification element
        const notification = document.createElement('div');
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 12px 20px;
            border-radius: 6px;
            color: white;
            font-weight: 500;
            z-index: 1000;
            transition: all 0.3s ease;
        `;
        
        switch (type) {
            case 'success':
                notification.style.backgroundColor = '#27ae60';
                break;
            case 'error':
                notification.style.backgroundColor = '#e74c3c';
                break;
            case 'warning':
                notification.style.backgroundColor = '#f39c12';
                break;
            default:
                notification.style.backgroundColor = '#3498db';
        }
        
        notification.textContent = message;
        document.body.appendChild(notification);
        
        // Remove notification after 3 seconds
        setTimeout(() => {
            notification.style.opacity = '0';
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.parentNode.removeChild(notification);
                }
            }, 300);
        }, 3000);
    }
    
    return {
        initialize,
        updatePersonDropdowns,
        showNodeDetails
    };
})();
