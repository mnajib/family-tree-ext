// Utility functions
const Helpers = {
    // Generate a unique ID
    generateId: function() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    },
    
    // Format date for display
    formatDate: function(dateString) {
        if (!dateString) return '';
        try {
            const date = new Date(dateString);
            return date.toLocaleDateString();
        } catch (e) {
            return dateString;
        }
    },
    
    // Calculate age from birth date
    calculateAge: function(birthDate, deathDate = null) {
        if (!birthDate) return '';
        
        try {
            const endDate = deathDate ? new Date(deathDate) : new Date();
            const birth = new Date(birthDate);
            let age = endDate.getFullYear() - birth.getFullYear();
            
            const monthDiff = endDate.getMonth() - birth.getMonth();
            if (monthDiff < 0 || (monthDiff === 0 && endDate.getDate() < birth.getDate())) {
                age--;
            }
            
            return deathDate ? `(${age} years)` : `(${age} years old)`;
        } catch (e) {
            return '';
        }
    },
    
    // Deep clone an object
    deepClone: function(obj) {
        return JSON.parse(JSON.stringify(obj));
    },
    
    // Validate person data
    validatePerson: function(personData) {
        const errors = [];
        
        if (!personData.name || personData.name.trim() === '') {
            errors.push('Name is required');
        }
        
        if (personData.birthDate) {
            try {
                const birthDate = new Date(personData.birthDate);
                if (birthDate > new Date()) {
                    errors.push('Birth date cannot be in the future');
                }
            } catch (e) {
                errors.push('Invalid birth date format');
            }
        }
        
        if (personData.deathDate && personData.birthDate) {
            try {
                const birthDate = new Date(personData.birthDate);
                const deathDate = new Date(personData.deathDate);
                if (deathDate < birthDate) {
                    errors.push('Death date cannot be before birth date');
                }
            } catch (e) {
                errors.push('Invalid date format');
            }
        }
        
        return errors;
    },
    
    // Show error message
    showError: function(message) {
        console.error('Family Tree Error:', message);
        // You could implement a proper error display here
        alert('Error: ' + message);
    }
};
