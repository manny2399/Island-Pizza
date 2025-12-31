"use strict";
/**
 * Current rating selected by the user (0-5)
 */
let currentRating = 0;
/**
 * Array of all pizza reviews stored in localStorage
 */
const reviews = JSON.parse(localStorage.getItem('pizzaReviews') || '[]');
/**
 * Initialize star rating functionality
 */
function initializeStarRating() {
    const stars = document.querySelectorAll('.star');
    const ratingStars = document.getElementById('ratingStars');
    stars.forEach((star) => {
        star.addEventListener('click', function () {
            const value = this.dataset.value;
            if (value) {
                currentRating = parseInt(value, 10);
                updateStarDisplay(currentRating);
            }
        });
        star.addEventListener('mouseover', function () {
            const value = this.dataset.value;
            if (value) {
                updateStarDisplay(parseInt(value, 10));
            }
        });
    });
    if (ratingStars) {
        ratingStars.addEventListener('mouseleave', () => {
            updateStarDisplay(currentRating);
        });
    }
}
/**
 * Updates the visual display of star ratings
 * @param rating - The rating value (1-5) to display
 */
function updateStarDisplay(rating) {
    const stars = document.querySelectorAll('.star');
    stars.forEach((star) => {
        const starValue = star.dataset.value;
        if (starValue && parseInt(starValue, 10) <= rating) {
            star.classList.add('active');
        }
        else {
            star.classList.remove('active');
        }
    });
}
/**
 * Initialize review form submission handler
 */
function initializeReviewForm() {
    const reviewForm = document.getElementById('reviewForm');
    if (reviewForm) {
        reviewForm.addEventListener('submit', (e) => {
            e.preventDefault();
            if (currentRating === 0) {
                alert('Please select a rating!');
                return;
            }
            const nameInput = document.getElementById('name');
            const pizzaSelect = document.getElementById('pizza');
            const reviewTextarea = document.getElementById('review');
            if (!nameInput || !pizzaSelect || !reviewTextarea) {
                console.error('Form elements not found');
                return;
            }
            const name = nameInput.value;
            const pizza = pizzaSelect.value;
            const review = reviewTextarea.value;
            const newReview = {
                name: name,
                pizza: pizza,
                rating: currentRating,
                review: review,
                date: new Date().toLocaleDateString()
            };
            reviews.unshift(newReview);
            localStorage.setItem('pizzaReviews', JSON.stringify(reviews));
            // Reset form
            reviewForm.reset();
            currentRating = 0;
            updateStarDisplay(0);
            displayReviews();
        });
    }
}
/**
 * Displays all reviews in the reviews list
 */
function displayReviews() {
    const reviewsList = document.getElementById('reviewsList');
    if (!reviewsList) {
        console.error('Reviews list element not found');
        return;
    }
    if (reviews.length === 0) {
        reviewsList.innerHTML = '<div class="no-reviews">No reviews yet. Be the first to review!</div>';
        return;
    }
    reviewsList.innerHTML = reviews.map((review) => `
        <div class="review-item">
            <div class="review-header">
                <div>
                    <div class="reviewer-name">${escapeHtml(review.name)}</div>
                    <div style="color: #999; font-size: 0.9em;">${escapeHtml(review.pizza)}</div>
                </div>
                <div style="text-align: right;">
                    <div class="review-rating">${'★'.repeat(review.rating)}${'☆'.repeat(5 - review.rating)}</div>
                    <div class="review-date">${review.date}</div>
                </div>
            </div>
            <div class="review-text">${escapeHtml(review.review)}</div>
        </div>
    `).join('');
}
/**
 * Escapes HTML special characters to prevent XSS attacks
 * @param text - The text to escape
 * @returns The escaped text safe for HTML insertion
 */
function escapeHtml(text) {
    const map = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'
    };
    return text.replace(/[&<>"']/g, (m) => map[m]);
}
/**
 * Initialize the application when DOM is ready
 */
function initializeApp() {
    initializeStarRating();
    initializeReviewForm();
    displayReviews();
}
// Run initialization when DOM is fully loaded
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeApp);
}
else {
    initializeApp();
}
