import { defineStore } from 'pinia';
import { api, deleteReview as apiDeleteReview } from '@/services/api';

interface Review {
  id: string;
  userId: string;
  productId: string;
  rating: number;
  comment: string;
  createdAt: string;
  reviewerName?: string;
}

interface ReviewResponse {
  averageRating: number;
  reviews: {
    $values: Review[];
  };
}

interface ReviewSubmission {
  productId: string;
  rating: number;
  comment: string;
  userId?: string;
}

export const useReviewStore = defineStore('review', {
  state: () => ({
    reviews: {} as Record<string, ReviewResponse>,
    userReviews: {} as Record<string, Review>,
    loading: false,
    error: null as string | null,
  }),

  actions: {
    async fetchProductReviews(productId: string, forceRefresh: boolean = false) {
      if (this.reviews[productId] && !forceRefresh) {
        console.log(`Using cached reviews for product ${productId}:`, this.reviews[productId]);
        return this.reviews[productId];
      }

      this.loading = true;
      this.error = null;
      try {
        console.log(`Fetching reviews for product ${productId}`);
        const response = await api.get(`/review/product/${productId}`);
        console.log('Product reviews API response:', response.data);
        
        this.reviews[productId] = response.data;
        
        // Log the number of reviews stored
        if (response.data && response.data.reviews && response.data.reviews.$values) {
          console.log(`Stored ${response.data.reviews.$values.length} reviews for product ${productId}`);
        }
        
        return response.data;
      } catch (error: any) {
        console.error('Error fetching reviews:', error);
        this.error = 'Failed to load reviews';
        
        // Initialize empty reviews structure for the product instead of returning null
        // This ensures we always have a valid structure even if the request fails
        if (!this.reviews[productId]) {
          this.reviews[productId] = {
            averageRating: 0,
            reviews: {
              $values: []
            }
          };
        }
        
        return this.reviews[productId];
      } finally {
        this.loading = false;
      }
    },

    async fetchUserReviews(userId: string) {
      this.loading = true;
      this.error = null;
      try {
        console.log(`Fetching reviews for user ${userId}`);
        const response = await api.get(`/review/user/${userId}`);
        console.log('User reviews response:', response.data);
        
        if (response.data && response.data.$values) {
          // Store reviews by productId for easy lookup
          response.data.$values.forEach((review: any) => {
            // Create a Review object from the response
            const reviewObj: Review = {
              id: review.id || '', // The API response doesn't include the review ID
              userId: userId,
              productId: review.productId,
              rating: review.rating,
              comment: review.comment,
              createdAt: review.createdAt
            };
            
            // Store the review
            this.userReviews[review.productId] = reviewObj;
          });
        }
        return response.data;
      } catch (error) {
        console.error('Error fetching user reviews:', error);
        this.error = 'Failed to load user reviews';
        return null;
      } finally {
        this.loading = false;
      }
    },

    async submitReview(review: ReviewSubmission) {
      this.loading = true;
      this.error = null;
      try {
        const response = await api.post('/review', review);
        
        // Refresh the product reviews after submission
        await this.fetchProductReviews(review.productId);
        
        // Update user reviews
        if (response.data && response.data.reviewId) {
          // Fetch updated user reviews
          if (review.userId) {
            await this.fetchUserReviews(review.userId);
          }
        }
        
        return response.data;
      } catch (error) {
        console.error('Error submitting review:', error);
        this.error = 'Failed to submit review';
        throw error;
      } finally {
        this.loading = false;
      }
    },

    async deleteReview(reviewId: string, productId: string, userId: string) {
      this.loading = true;
      this.error = null;
      try {
        console.log(`Attempting to delete review with ID: ${reviewId}`);
        console.log(`Product ID: ${productId}, User ID: ${userId}`);
        console.log('Current user reviews:', this.userReviews);
        
        // Use our new function that tries multiple approaches
        const response = await apiDeleteReview(reviewId);
        console.log('Delete review response:', response);
        
        // Refresh the product reviews after deletion
        await this.fetchProductReviews(productId);
        
        // Update user reviews
        await this.fetchUserReviews(userId);
        
        return true;
      } catch (error: any) {
        console.error('Error deleting review:', error);
        console.error('Error details:', error.response?.data);
        this.error = error.response?.data?.message || 'Failed to delete review';
        throw error;
      } finally {
        this.loading = false;
      }
    },

    // New function to get review ID by user ID and product ID
    getReviewIdByUserAndProduct(userId: string, productId: string) {
      console.log(`Looking for review by user ${userId} for product ${productId}`);
      
      // First check if we have the product reviews loaded
      if (this.reviews[productId] && this.reviews[productId].reviews.$values) {
        console.log('Product reviews loaded, searching for user review');
        // Search in product reviews
        const userReview = this.reviews[productId].reviews.$values.find(
          review => review.userId === userId
        );
        
        if (userReview) {
          console.log(`Found review ID: ${userReview.id} in product reviews`);
          return userReview.id;
        }
      }
      
      // If not found in product reviews, we need to fetch product reviews
      console.log('Review not found in loaded data, need to fetch product reviews');
      return null;
    },

    // New function to delete review by user ID and product ID
    async deleteReviewByUserAndProduct(userId: string, productId: string) {
      this.loading = true;
      this.error = null;
      try {
        console.log(`Attempting to delete review for user ${userId} and product ${productId}`);
        
        // Force refresh product reviews to ensure we have the latest data
        console.log('Fetching product reviews');
        await this.fetchProductReviews(productId, true);
        
        // Get the review ID from product reviews
        const reviewId = this.getReviewIdByUserAndProduct(userId, productId);
        if (!reviewId) {
          console.error('Review not found in product reviews');
          throw new Error('Review not found');
        }
        
        console.log(`Deleting review with ID: ${reviewId}`);
        // Delete the review
        await apiDeleteReview(reviewId);
        
        // Immediately update local state
        if (this.reviews[productId]) {
          this.reviews[productId].reviews.$values = this.reviews[productId].reviews.$values.filter(
            review => review.userId !== userId
          );
          // Recalculate average rating
          const ratings = this.reviews[productId].reviews.$values.map(r => r.rating);
          this.reviews[productId].averageRating = ratings.length 
            ? ratings.reduce((a, b) => a + b, 0) / ratings.length 
            : 0;
        }
        
        // Remove from user reviews
        delete this.userReviews[productId];
        
        // Refresh the product reviews after deletion
        await this.fetchProductReviews(productId, true);
        
        // Update user reviews
        await this.fetchUserReviews(userId);
        
        return true;
      } catch (error: any) {
        console.error('Error deleting review:', error);
        console.error('Error details:', error.response?.data);
        this.error = error.response?.data?.message || 'Failed to delete review';
        throw error;
      } finally {
        this.loading = false;
      }
    },

    getProductRating(productId: string) {
      return this.reviews[productId]?.averageRating || 0;
    },

    getProductReviewCount(productId: string) {
      return this.reviews[productId]?.reviews.$values.length || 0;
    },
    
    getUserReviewForProduct(productId: string) {
      return this.userReviews[productId] || null;
    },
    
    hasUserReviewedProduct(productId: string) {
      return !!this.userReviews[productId];
    },
    
    // Clear all user reviews from the store
    clearUserReviews() {
      this.userReviews = {};
    }
  },
}); 