// Export and import functionality module
const ExportImport = (function() {
    function exportToJSON(data) {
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
        
        return true;
    }
    
    function importFromJSON(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            
            reader.onload = function(event) {
                try {
                    const data = JSON.parse(event.target.result);
                    
                    // Validate the data structure
                    if (!isValidFamilyData(data)) {
                        reject(new Error('Invalid family tree data format'));
                        return;
                    }
                    
                    resolve(data);
                } catch (error) {
                    reject(new Error('Failed to parse JSON file'));
                }
            };
            
            reader.onerror = function() {
                reject(new Error('Failed to read file'));
            };
            
            reader.readAsText(file);
        });
    }
    
    function isValidFamilyData(data) {
        return (
            data &&
            Array.isArray(data.people) &&
            Array.isArray(data.relationships) &&
            data.people.every(person => 
                person.id && 
                person.name && 
                typeof person.name === 'string'
            ) &&
            data.relationships.every(relationship =>
                relationship.id &&
                relationship.type &&
                relationship.from &&
                relationship.to
            )
        );
    }
    
    function exportToCSV(data) {
        // Convert people data to CSV
        let csvContent = "ID,Name,Gender,BirthDate,DeathDate,Notes\n";
        
        data.people.forEach(person => {
            const row = [
                person.id,
                `"${person.name.replace(/"/g, '""')}"`,
                person.gender,
                person.birthDate,
                person.deathDate,
                `"${(person.notes || '').replace(/"/g, '""')}"`
            ].join(',');
            
            csvContent += row + '\n';
        });
        
        // Create and download CSV file
        const blob = new Blob([csvContent], {type: 'text/csv'});
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = 'family-tree-people.csv';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    }
    
    return {
        exportToJSON,
        importFromJSON,
        exportToCSV
    };
})();
