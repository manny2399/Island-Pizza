/**
 * Interface representing a pizza review
 */
interface Review {
    name: string;
    pizza: string;
    rating: number;
    review: string;
    date: string;
}

/**
 * Type for HTML element map used in HTML escaping
 */
type HtmlEscapeMap = {
    [key: string]: string;
};

/**
 * Current rating selected by the user (0-5)
 */
let currentRating: number = 0;

/**
 * Array of all pizza reviews stored in localStorage
 */
const reviews: Review[] = JSON.parse(localStorage.getItem('pizzaReviews') || '[]') as Review[];

/**
 * Initialize star rating functionality
 */
function initializeStarRating(): void {
    const stars: NodeListOf<HTMLElement> = document.querySelectorAll('.star');
    const ratingStars: HTMLElement | null = document.getElementById('ratingStars');

    stars.forEach((star: HTMLElement) => {
        star.addEventListener('click', function(this: HTMLElement): void {
            const value: string | undefined = this.dataset.value;
            if (value) {
                currentRating = parseInt(value, 10);
                updateStarDisplay(currentRating);
            }
        });

        star.addEventListener('mouseover', function(this: HTMLElement): void {
            const value: string | undefined = this.dataset.value;
            if (value) {
                updateStarDisplay(parseInt(value, 10));
            }
        });
    });

    if (ratingStars) {
        ratingStars.addEventListener('mouseleave', (): void => {
            updateStarDisplay(currentRating);
        });
    }
}

/**
 * Updates the visual display of star ratings
 * @param rating - The rating value (1-5) to display
 */
function updateStarDisplay(rating: number): void {
    const stars: NodeListOf<HTMLElement> = document.querySelectorAll('.star');
    stars.forEach((star: HTMLElement) => {
        const starValue: string | undefined = star.dataset.value;
        if (starValue && parseInt(starValue, 10) <= rating) {
            star.classList.add('active');
        } else {
            star.classList.remove('active');
        }
    });
}

/**
 * Initialize review form submission handler
 */
function initializeReviewForm(): void {
    const reviewForm: HTMLFormElement | null = document.getElementById('reviewForm') as HTMLFormElement | null;

    if (reviewForm) {
        reviewForm.addEventListener('submit', (e: SubmitEvent): void => {
            e.preventDefault();

            if (currentRating === 0) {
                alert('Please select a rating!');
                return;
            }

            const nameInput: HTMLInputElement | null = document.getElementById('name') as HTMLInputElement | null;
            const pizzaSelect: HTMLSelectElement | null = document.getElementById('pizza') as HTMLSelectElement | null;
            const reviewTextarea: HTMLTextAreaElement | null = document.getElementById('review') as HTMLTextAreaElement | null;

            if (!nameInput || !pizzaSelect || !reviewTextarea) {
                console.error('Form elements not found');
                return;
            }

            const name: string = nameInput.value;
            const pizza: string = pizzaSelect.value;
            const review: string = reviewTextarea.value;

            const newReview: Review = {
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
function displayReviews(): void {
    const reviewsList: HTMLElement | null = document.getElementById('reviewsList');

    if (!reviewsList) {
        console.error('Reviews list element not found');
        return;
    }

    if (reviews.length === 0) {
        reviewsList.innerHTML = '<div class="no-reviews">No reviews yet. Be the first to review!</div>';
        return;
    }

    reviewsList.innerHTML = reviews.map((review: Review): string => `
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
function escapeHtml(text: string): string {
    const map: HtmlEscapeMap = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'
    };
    return text.replace(/[&<>"']/g, (m: string): string => map[m]);
}

/**
 * Initialize the application when DOM is ready
 */
function initializeApp(): void {
    initializeStarRating();
    initializeReviewForm();
    displayReviews();
}

// Run initialization when DOM is fully loaded
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeApp);
} else {
    initializeApp();
}
