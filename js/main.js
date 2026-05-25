document.addEventListener('DOMContentLoaded', () => {
    // --- Configuration (Update these values) ---
    const WATERMARK_TEXT = 'Gajanan Photography';
    const ALBUMS_DATA = [
        {
            title: "Rohan Wedding Photos",
            slug: "rohan-wedding",
            date: "October 2025",
            description: "A beautiful celebration of love and commitment. Capturing candid moments.",
            count: 20, // Total number of images in this album
            // Images must be named 01.jpg, 02.jpg, ..., 20.jpg inside images/rohan-wedding/
            // Thumbnail should be in thumbnails/rohan-wedding-thumb.jpg
            thumbnail: 'thumbnails/rohan-wedding-thumb.jpg' 
        },
        {
            title: "Aksha & Family",
            slug: "aksha-family",
            date: "September 2025",
            description: "Warm, candid family portrait session in a natural setting.",
            count: 10,
            thumbnail: 'thumbnails/aksha-family-thumb.jpg'
        },
        {
            title: "Corporate Events 2025",
            slug: "corporate-events",
            date: "August 2025",
            description: "Professional coverage of various corporate conferences and parties.",
            count: 5,
            thumbnail: 'thumbnails/corporate-events-thumb.jpg'
        },
        {
            title: "Portfolio Highlights",
            slug: "portfolio-highlights",
            date: "Various",
            description: "A curated collection of our best work across all genres.",
            count: 4,
            thumbnail: 'thumbnails/portfolio-highlights-thumb.jpg'
        }
    ];

    // --- DOM Elements ---
    const albumsGrid = document.getElementById('albums-grid');
    const galleryModal = document.getElementById('gallery-modal');
    const photoCanvas = document.getElementById('photo-canvas');
    const ctx = photoCanvas.getContext('2d');
    const closeBtn = galleryModal.querySelector('.close-btn');
    const prevBtn = document.getElementById('prev-btn');
    const nextBtn = document.getElementById('next-btn');
    const imageCaption = document.getElementById('image-caption');
    const imageIndexSpan = document.getElementById('image-index');
    const loadingSpinner = document.getElementById('loading-spinner');
    
    // Safeguard Modal
    const safeguardModal = document.getElementById('safeguard-modal');
    const dismissSafeguardBtn = document.getElementById('dismiss-safeguard');

    // --- Gallery State ---
    let currentAlbum = null;
    let currentImageIndex = 0; // 0-based index

    // --- Helper Functions ---

    /**
     * Watermark function: Draws an image to a canvas with a watermark.
     * This makes "Save image as..." harder (saves the canvas) and applies the watermark.
     */
    function drawImageWithWatermark(img) {
        // Set canvas dimensions to image dimensions
        photoCanvas.width = img.naturalWidth;
        photoCanvas.height = img.naturalHeight;

        // Draw image
        ctx.drawImage(img, 0, 0);

        // --- Watermark Logic ---
        ctx.font = 'bold 40px Arial'; // Adjust font size as needed
        ctx.fillStyle = 'rgba(255, 255, 255, 0.2)'; // Semi-transparent white
        ctx.textAlign = 'center';

        const text = WATERMARK_TEXT;
        const x = photoCanvas.width / 2;
        const y = photoCanvas.height / 2;
        
        // Simple centered watermark (can be expanded to tiled if needed)
        ctx.fillText(text, x, y);
        // --- End Watermark Logic ---

        // Adjust canvas display size for viewing (CSS will handle responsiveness)
        photoCanvas.style.maxWidth = '100%';
        photoCanvas.style.maxHeight = '75vh';
    }

    /**
     * Dynamically creates the image URL based on album slug and index.
     * @param {string} slug - The album slug.
     * @param {number} index - The 1-based image index.
     * @returns {string} The image path.
     */
    function getImageUrl(slug, index) {
        // Use padStart to ensure "01" instead of "1"
        const paddedIndex = String(index).padStart(2, '0');
        // IMPORTANT: Ensure this path matches your file structure
        return `images/${slug}/${paddedIndex}.jpg`; 
    }

    /**
     * Loads and displays the image for the current state.
     */
    function loadAndDisplayImage() {
        if (!currentAlbum) return;

        loadingSpinner.style.display = 'block';
        photoCanvas.style.opacity = '0';
        
        const imagePath = getImageUrl(currentAlbum.slug, currentImageIndex + 1);
        const img = new Image();
        
        // Set alt text (mandatory for accessibility, even for canvas drawing)
        img.alt = `${currentAlbum.title} - Image ${currentImageIndex + 1}`;
        img.onload = () => {
            drawImageWithWatermark(img);
            
            // Update UI after image is drawn
            imageCaption.textContent = img.alt;
            imageIndexSpan.textContent = `${currentImageIndex + 1} / ${currentAlbum.count}`;
            
            loadingSpinner.style.display = 'none';
            photoCanvas.style.opacity = '1';
        };

        img.onerror = () => {
            loadingSpinner.style.display = 'none';
            imageCaption.textContent = 'Error loading image.';
            console.error('Failed to load image:', imagePath);
        };
        
        // Lazy-load: only set the source when we want to display it
        img.src = imagePath;
    }

    /**
     * Navigates the gallery to the next or previous image.
     * @param {number} direction - 1 for next, -1 for previous.
     */
    function navigateGallery(direction) {
        if (!currentAlbum) return;

        currentImageIndex += direction;

        // Wrap around logic
        if (currentImageIndex < 0) {
            currentImageIndex = currentAlbum.count - 1;
        } else if (currentImageIndex >= currentAlbum.count) {
            currentImageIndex = 0;
        }
        
        loadAndDisplayImage();
    }
    
    // --- Event Handlers ---
    
    /**
     * Opens the gallery modal for a specific album and image.
     * @param {object} album - The album object.
     * @param {number} index - The 0-based index of the image to start with.
     */
    function openGallery(album, index = 0) {
        currentAlbum = album;
        currentImageIndex = index;

        // Show the modal
        galleryModal.classList.add('open');
        
        // Prevent background scroll
        document.body.style.overflow = 'hidden';

        loadAndDisplayImage();
    }

    function closeGallery() {
        galleryModal.classList.remove('open');
        document.body.style.overflow = ''; // Restore background scroll
        currentAlbum = null;
        currentImageIndex = 0;
        // Clear canvas and caption for privacy/clean state
        ctx.clearRect(0, 0, photoCanvas.width, photoCanvas.height);
        imageCaption.textContent = '';
        imageIndexSpan.textContent = '';
    }

    // Modal navigation listeners
    closeBtn.addEventListener('click', closeGallery);
    prevBtn.addEventListener('click', () => navigateGallery(-1));
    nextBtn.addEventListener('click', () => navigateGallery(1));
    
    // Click outside modal content to close (passive background click)
    galleryModal.addEventListener('click', (e) => {
        // Only close if the click target is the modal itself (not its content)
        if (e.target === galleryModal) {
            closeGallery();
        }
    });

    // Keyboard Navigation (Esc, Arrow Left/Right)
    document.addEventListener('keydown', (e) => {
        if (galleryModal.classList.contains('open')) {
            switch (e.key) {
                case 'Escape':
                    closeGallery();
                    break;
                case 'ArrowLeft':
                    navigateGallery(-1);
                    break;
                case 'ArrowRight':
                    navigateGallery(1);
                    break;
            }
        }
    });
    
    // Mobile Swipe Support for Lightbox
    let touchStartX = 0;
    
    galleryModal.addEventListener('touchstart', (e) => {
        // Prevent default touch behavior (like scrolling) inside the gallery
        e.preventDefault(); 
        touchStartX = e.touches[0].clientX;
    });
    
    galleryModal.addEventListener('touchend', (e) => {
        // Using changedTouches for robustness
        const touchEndX = e.changedTouches[0].clientX;
        const diffX = touchEndX - touchStartX;
        const threshold = 50; // Minimum distance for a swipe to register

        if (Math.abs(diffX) > threshold) {
            if (diffX > 0) {
                // Swipe right (Go back)
                navigateGallery(-1);
            } else {
                // Swipe left (Go next)
                navigateGallery(1);
            }
        }
        touchStartX = 0; // Reset start position
    });


    // --- Initialization ---

    /**
     * Renders all album cards to the page.
     */
    function renderAlbums() {
        albumsGrid.innerHTML = ''; // Clear existing content

        ALBUMS_DATA.forEach(album => {
            const card = document.createElement('div');
            card.className = 'album-card';
            card.setAttribute('data-album-slug', album.slug);
            
            // Thumbnail (using background-image)
            const thumbnail = document.createElement('div');
            thumbnail.className = 'album-thumbnail';
            // Set the background image path
            thumbnail.style.backgroundImage = `url(${album.thumbnail})`;
            // Add a hidden <img> tag for accessibility and alt text
            const altImg = document.createElement('img');
            altImg.src = album.thumbnail;
            altImg.alt = `${album.title} album thumbnail`;
            thumbnail.appendChild(altImg);
            
            // Album Info
            const info = document.createElement('div');
            info.className = 'album-info';
            info.innerHTML = `
                <h3>${album.title}</h3>
                <span class="date">${album.date} | ${album.count} Photos</span>
                <p>${album.description}</p>
            `;
            
            card.appendChild(thumbnail);
            card.appendChild(info);

            // Add click listener to open gallery
            card.addEventListener('click', () => openGallery(album, 0)); 

            albumsGrid.appendChild(card);
        });
    }
    
    // Smooth Scrolling for Navigation Links
    document.querySelectorAll('.scroll-link').forEach(link => {
        link.addEventListener('click', function (e) {
            e.preventDefault();
            const targetId = this.getAttribute('href').substring(1);
            const targetElement = document.getElementById(targetId);
            
            if (targetElement) {
                // Use scrollIntoView with smooth behavior
                targetElement.scrollIntoView({ behavior: 'smooth' });
            }
        });
    });

    // Disable right-click on the canvas overlay (extra protection)
    document.querySelector('.canvas-overlay').addEventListener('contextmenu', (e) => {
        e.preventDefault();
    });
    
    // Set current year in footer
    document.getElementById('current-year').textContent = new Date().getFullYear();

    // Safeguard Modal Logic (shows once per session/page load)
    const SAFEGUARD_KEY = 'gajanan-safeguard-dismissed';
    if (!sessionStorage.getItem(SAFEGUARD_KEY)) {
        safeguardModal.classList.remove('hidden');
    }

    dismissSafeguardBtn.addEventListener('click', () => {
        safeguardModal.classList.add('hidden');
        sessionStorage.setItem(SAFEGUARD_KEY, 'true');
    });

    // Run the album rendering function
    renderAlbums();
});

// IMPORTANT: Security Notice (as requested in requirement 4)
// Client-side JavaScript cannot fully prevent unauthorized copying (e.g., screenshots, 
// screen recording, packet sniffing). The measures taken (disabling right-click, canvas 
// rendering, overlays, watermarking) only make simple "Save Image As" harder. 
// For true content protection, a strong legal notice and delivering high-resolution
// images only after purchase is recommended.