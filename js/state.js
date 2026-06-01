
// Global State
let events = [];
let cart = [];
let currentEvent = null;
let ticketQty = 1;
let ticketMultiplier = 1;
let favoriteIds = JSON.parse(localStorage.getItem('ebilet_favs') || '[]');
let displayedCount = 8; 
let currentFilters = []; // Array for multiple filters
let currentSort = 'date';
let currentSearchQuery = '';
let currentOrganizerFilter = null;
