import React, { useEffect, useState } from 'react';
import { Star, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useMarketplace } from '../context/MarketplaceContext';
import { FitFeedback, OrderItem, Review } from '../types/marketplace';
import { ProductMedia } from './ProductMedia';

const RATING_LABELS: Record<number, string> = {
  1: 'Poor — not as described',
  2: 'Fair — noticeable issues',
  3: 'Good — decent thrift find',
  4: 'Very good — happy with it',
  5: 'Loved it — spot on!',
};

const FIT_OPTIONS: FitFeedback[] = ['True to size', 'Runs small', 'Runs large'];

interface ReviewModalProps {
  open: boolean;
  onClose: () => void;
  orderReference: string;
  item: OrderItem | null;
  sellerName?: string;
  existingReview?: Review;
}

export function ReviewModal({
  open,
  onClose,
  orderReference,
  item,
  sellerName,
  existingReview,
}: ReviewModalProps) {
  const { submitOrderReview } = useMarketplace();
  const [rating, setRating] = useState(5);
  const [hoveredRating, setHoveredRating] = useState<number | null>(null);
  const [fitFeedback, setFitFeedback] = useState<FitFeedback | undefined>('True to size');
  const [comment, setComment] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    setRating(existingReview?.rating ?? 5);
    setHoveredRating(null);
    setFitFeedback(existingReview?.fitFeedback ?? 'True to size');
    setComment(existingReview?.comment ?? '');
    setError('');
  }, [open, existingReview, orderReference, item?.productId]);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  const activeStars = hoveredRating ?? rating;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!item) return;

    if (rating < 1 || rating > 5) {
      setError('Please select a star rating.');
      return;
    }

    if (comment.trim().length < 5) {
      setError('Please write at least a brief comment about your order.');
      return;
    }

    const result = submitOrderReview({
      orderReference,
      productId: item.productId,
      rating,
      fitFeedback,
      comment,
    });

    if (result) {
      onClose();
    }
  };

  return (
    <AnimatePresence>
      {open && item && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="review-modal-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-2xl bg-brand-surface border border-brand-border shadow-xl overflow-hidden"
          >
            <div className="px-5 py-4 border-b border-brand-border flex items-center justify-between gap-3">
              <div>
                <h2 id="review-modal-title" className="font-display font-bold text-lg text-brand-ink">
                  {existingReview ? 'Edit your review' : 'Leave a review'}
                </h2>
                <p className="text-xs text-brand-muted">
                  Order {orderReference} · Verified delivery
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close review modal"
                className="p-2 rounded-lg text-brand-muted hover:text-brand-ink hover:bg-brand-cream cursor-pointer transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-5 space-y-5">
              {/* Item Context */}
              <div className="flex items-center gap-3 p-3 rounded-xl bg-brand-cream border border-brand-border">
                <div className="w-16 aspect-[4/3] rounded-lg overflow-hidden bg-brand-stone shrink-0">
                  <ProductMedia
                    imageUrl={item.imageUrl}
                    garmentArt={item.garmentArt}
                    title={item.title}
                  />
                </div>
                <div className="min-w-0">
                  <p className="font-display font-semibold text-sm text-brand-ink truncate">
                    {item.title}
                  </p>
                  <p className="text-xs text-brand-muted mt-0.5">
                    Size {item.size}
                    {sellerName ? ` · Sold by ${sellerName}` : ''}
                  </p>
                </div>
              </div>

              {/* Star Rating */}
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-brand-ink">Overall rating *</span>
                  <span className="text-xs font-medium text-brand-green">
                    {RATING_LABELS[activeStars]}
                  </span>
                </div>
                <div className="flex items-center gap-1.5" role="radiogroup" aria-label="Star rating">
                  {[1, 2, 3, 4, 5].map((value) => {
                    const filled = value <= activeStars;
                    return (
                      <button
                        key={value}
                        type="button"
                        role="radio"
                        aria-checked={rating === value}
                        aria-label={`${value} ${value === 1 ? 'star' : 'stars'}`}
                        onMouseEnter={() => setHoveredRating(value)}
                        onMouseLeave={() => setHoveredRating(null)}
                        onClick={() => setRating(value)}
                        className="p-1.5 rounded-lg hover:bg-brand-cream transition-transform hover:scale-105 cursor-pointer"
                      >
                        <Star
                          className={`w-7 h-7 transition-colors ${
                            filled
                              ? 'text-brand-yellow fill-brand-yellow'
                              : 'text-brand-border fill-transparent'
                          }`}
                        />
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Fit Check */}
              <div className="space-y-2">
                <span className="block text-xs font-semibold text-brand-ink">
                  How did it fit? (Optional)
                </span>
                <div className="grid grid-cols-3 gap-2">
                  {FIT_OPTIONS.map((option) => {
                    const active = fitFeedback === option;
                    return (
                      <button
                        key={option}
                        type="button"
                        onClick={() => setFitFeedback(active ? undefined : option)}
                        className={`py-2 px-2.5 rounded-lg border text-xs font-semibold transition-colors cursor-pointer ${
                          active
                            ? 'border-brand-green bg-brand-green-soft text-brand-green-dark'
                            : 'border-brand-border bg-brand-cream text-brand-ink hover:border-brand-ink/30'
                        }`}
                      >
                        {option}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Comment Box */}
              <div className="space-y-1.5">
                <label htmlFor="review-comment" className="block text-xs font-semibold text-brand-ink">
                  Your review comment *
                </label>
                <textarea
                  id="review-comment"
                  rows={4}
                  value={comment}
                  onChange={(e) => {
                    setComment(e.target.value);
                    if (error) setError('');
                  }}
                  placeholder="Share how the fabric, condition, sizing, and delivery or meetup experience went..."
                  className="w-full rounded-lg border border-brand-border bg-brand-cream px-3 py-2.5 text-sm text-brand-ink placeholder:text-brand-muted focus:outline-none focus:border-brand-green"
                />
                {error && <p className="text-xs text-[#C63D2F]">{error}</p>}
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2.5 rounded-lg border border-brand-border text-xs font-semibold text-brand-ink hover:bg-brand-cream cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-lg bg-brand-green hover:bg-brand-green-dark text-white text-xs font-semibold cursor-pointer transition-colors"
                >
                  {existingReview ? 'Save changes' : 'Post review'}
                </button>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
