// Data management module
const DataManager = (function() {
    let familyData = {
        people: [],
        relationships: []
    };
    
    // Initialize with sample data or stored data
    function initialize() {
        return new Promise((resolve) => {
            // Try to load from storage first
            loadFromStorage().then(() => {
                if (familyData.people.length === 0) {
                    // Load sample data if no stored data
                    loadSampleData();
                }
                resolve(familyData);
            });
        });
    }
    
    // Load sample data - FIXED VERSION
    function loadSampleData() {
        // Create people first
        const people = [
            { 
                id: Helpers.generateId(), 
                name: "John Smith", 
                gender: CONSTANTS.GENDER.MALE, 
                birthDate: "1950-05-15", 
                deathDate: "", 
                photo: "", 
                notes: "Family patriarch" 
            },
            { 
                id: Helpers.generateId(), 
                name: "Mary Smith", 
                gender: CONSTANTS.GENDER.FEMALE, 
                birthDate: "1952-08-22", 
                deathDate: "", 
                photo: "", 
                notes: "Family matriarch" 
            },
            { 
                id: Helpers.generateId(), 
                name: "Michael Smith", 
                gender: CONSTANTS.GENDER.MALE, 
                birthDate: "1975-03-10", 
                deathDate: "", 
                photo: "", 
                notes: "Eldest son" 
            },
            { 
                id: Helpers.generateId(), 
                name: "Sarah Johnson", 
                gender: CONSTANTS.GENDER.FEMALE, 
                birthDate: "1978-11-05", 
                deathDate: "", 
                photo: "", 
                notes: "Daughter" 
            },
            { 
                id: Helpers.generateId(), 
                name: "Robert Smith", 
                gender: CONSTANTS.GENDER.MALE, 
                birthDate: "1980-07-30", 
                deathDate: "", 
                photo: "", 
                notes: "Youngest son" 
            },
            { 
                id: Helpers.generateId(), 
                name: "Emily Davis", 
                gender: CONSTANTS.GENDER.FEMALE, 
                birthDate: "2005-02-14", 
                deathDate: "", 
                photo: "", 
                notes: "Granddaughter" 
            }
        ];
        
        // Create relationships using the actual IDs
        const relationships = [
            { 
                id: Helpers.generateId(),
                type: CONSTANTS.RELATIONSHIP_TYPES.MARRIAGE, 
                from: people[0].id, 
                to: people[1].id, 
                date: "1970-06-20" 
            },
            { 
                id: Helpers.generateId(),
                type: CONSTANTS.RELATIONSHIP_TYPES.BIOLOGICAL, 
                from: people[0].id, 
                to: people[2].id
            },
            { 
                id: Helpers.generateId(),
                type: CONSTANTS.RELATIONSHIP_TYPES.BIOLOGICAL, 
                from: people[1].id, 
                to: people[2].id
            },
            { 
                id: Helpers.generateId(),
                type: CONSTANTS.RELATIONSHIP_TYPES.BIOLOGICAL, 
                from: people[0].id, 
                to: people[3].id
            },
            { 
                id: Helpers.generateId(),
                type: CONSTANTS.RELATIONSHIP_TYPES.BIOLOGICAL, 
                from: people[1].id, 
                to: people[3].id
            },
            { 
                id: Helpers.generateId(),
                type: CONSTANTS.RELATIONSHIP_TYPES.BIOLOGICAL, 
                from: people[0].id, 
                to: people[4].id
            },
            { 
                id: Helpers.generateId(),
                type: CONSTANTS.RELATIONSHIP_TYPES.BIOLOGICAL, 
                from: people[1].id, 
                to: people[4].id
            },
            { 
                id: Helpers.generateId(),
                type: CONSTANTS.RELATIONSHIP_TYPES.BIOLOGICAL, 
                from: people[2].id, 
                to: people[5].id
            }
        ];
        
        familyData.people = people;
        familyData.relationships = relationships;
        
        saveToStorage();
    }
    
    // Save to browser storage
    function saveToStorage() {
        return new Promise((resolve) => {
            if (typeof browser !== 'undefined' && browser.storage) {
                browser.storage.local.set({
                    [CONSTANTS.STORAGE_KEYS.FAMILY_DATA]: familyData
                }).then(resolve);
            } else {
                localStorage.setItem(CONSTANTS.STORAGE_KEYS.FAMILY_DATA, JSON.stringify(familyData));
                resolve();
            }
        });
    }
    
    // Load from browser storage
    function loadFromStorage() {
        return new Promise((resolve) => {
            if (typeof browser !== 'undefined' && browser.storage) {
                browser.storage.local.get(CONSTANTS.STORAGE_KEYS.FAMILY_DATA).then((result) => {
                    if (result[CONSTANTS.STORAGE_KEYS.FAMILY_DATA]) {
                        familyData = result[CONSTANTS.STORAGE_KEYS.FAMILY_DATA];
                    }
                    resolve();
                });
            } else {
                const stored = localStorage.getItem(CONSTANTS.STORAGE_KEYS.FAMILY_DATA);
                if (stored) {
                    familyData = JSON.parse(stored);
                }
                resolve();
            }
        });
    }
    
    // Add a new person
    function addPerson(personData) {
        const errors = Helpers.validatePerson(personData);
        if (errors.length > 0) {
            throw new Error(errors.join(', '));
        }
        
        const newPerson = {
            id: Helpers.generateId(),
            name: personData.name.trim(),
            gender: personData.gender || CONSTANTS.GENDER.UNKNOWN,
            birthDate: personData.birthDate || '',
            deathDate: personData.deathDate || '',
            photo: personData.photo || '',
            notes: personData.notes || ''
        };
        
        familyData.people.push(newPerson);
        saveToStorage();
        return newPerson;
    }
    
    // Add a relationship
    function addRelationship(relationshipData) {
        const newRelationship = {
            id: Helpers.generateId(),
            type: relationshipData.type,
            from: relationshipData.from,
            to: relationshipData.to,
            date: relationshipData.date || ''
        };
        
        familyData.relationships.push(newRelationship);
        saveToStorage();
        return newRelationship;
    }
    
    // Get all data
    function getData() {
        return Helpers.deepClone(familyData);
    }
    
    // Set data (for import)
    function setData(newData) {
        familyData = Helpers.deepClone(newData);
        saveToStorage();
    }
    
    // Find person by ID
    function findPersonById(id) {
        return familyData.people.find(person => person.id === id);
    }
    
    // Get relationships for a person
    function getRelationshipsForPerson(personId) {
        return familyData.relationships.filter(rel => 
            rel.from === personId || rel.to === personId
        );
    }
    
    return {
        initialize,
        addPerson,
        addRelationship,
        getData,
        setData,
        findPersonById,
        getRelationshipsForPerson,
        saveToStorage,
        loadSampleData
    };
})();
