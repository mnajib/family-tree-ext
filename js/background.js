// Background script to handle browser action clicks and auto-open on install
browser.runtime.onInstalled.addListener(function(details) {
    if (details.reason === "install") {
        // Auto-open the family tree when extension is first installed
        openFamilyTreeTab();
    }
});

browser.browserAction.onClicked.addListener(function(tab) {
    // Open family tree when toolbar icon is clicked
    openFamilyTreeTab();
});

function openFamilyTreeTab() {
    // Check if family tree tab is already open
    browser.tabs.query({url: browser.runtime.getURL("index.html")})
        .then(function(tabs) {
            if (tabs.length > 0) {
                // Focus existing family tree tab
                browser.tabs.update(tabs[0].id, {active: true});
            } else {
                // Create new family tree tab
                browser.tabs.create({
                    url: browser.runtime.getURL("index.html"),
                    active: true
                });
            }
        })
        .catch(function(error) {
            console.error("Error opening family tree:", error);
            // Fallback: create new tab anyway
            browser.tabs.create({
                url: browser.runtime.getURL("index.html"),
                active: true
            });
        });
}

// Optional: Handle extension update
browser.runtime.onInstalled.addListener(function(details) {
    if (details.reason === "update") {
        console.log("Family Tree extension updated to version", browser.runtime.getManifest().version);
        // You could show a changelog or welcome message here
    }
});
