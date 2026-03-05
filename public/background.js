// Listen for plugin icon click event
chrome.action.onClicked.addListener(() => {
	// Open index.html in a new tab
	chrome.tabs.create({
		url: 'index.html'
	});
});
