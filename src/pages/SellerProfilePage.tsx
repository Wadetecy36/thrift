import React, { useEffect, useState } from 'react';
import { MapPin, MessageSquare, Send, Star } from 'lucide-react';
import { useMarketplace } from '../context/MarketplaceContext';
import { formatRelativeDate } from '../lib/format';
import { Link } from '../lib/router';
import { ProductCard } from '../components/ProductCard';

export function SellerProfilePage({ sellerId }: { sellerId: string }) {
  const {
    products,
    getSellerById,
    messages,
    sendMessageToSeller,
    markThreadRead,
    setActiveChatSeller,
    getReviewsForSeller,
    getSellerRatingSummary,
  } = useMarketplace();
  const seller = getSellerById(sellerId);
  const [draft, setDraft] = useState('');

  useEffect(() => {
    if (!seller) return;
    markThreadRead(seller.id);
    setActiveChatSeller(seller.id);
    return () => setActiveChatSeller(null);
  }, [seller, markThreadRead, setActiveChatSeller]);

  if (!seller) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-16 text-center space-y-4">
        <h1 className="font-display font-bold text-2xl text-brand-ink">Seller not found</h1>
        <Link to="/" className="inline-flex px-5 py-2.5 rounded-lg bg-brand-green text-white text-sm font-semibold">
          Back to marketplace
        </Link>
      </div>
    );
  }

  const sellerListings = products.filter(
    (p) => p.sellerId === seller.id && p.active !== false && p.stock > 0
  );

  const sellerReviews = getReviewsForSeller(seller.id);
  const ratingSummary = getSellerRatingSummary(seller.id);
  const thread = messages.filter((m) => m.sellerId === seller.id);
  const initials = seller.name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.trim()) return;
    sendMessageToSeller(seller.id, draft);
    setDraft('');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      <Link to="/" className="text-xs font-semibold text-brand-green hover:underline">
        ← Back to all listings
      </Link>

      {/* Seller Header + Conversation Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 bg-brand-surface border border-brand-border rounded-xl p-6 space-y-4">
          <div className="flex items-start gap-4">
            <div
              className="w-16 h-16 rounded-xl text-white font-display font-extrabold text-xl flex items-center justify-center shrink-0"
              style={{ backgroundColor: seller.avatarColor }}
              aria-hidden="true"
            >
              {initials}
            </div>
            <div className="space-y-1">
              <h1 className="font-display font-bold text-2xl text-brand-ink">{seller.shopName}</h1>
              <p className="text-sm text-brand-muted flex items-center gap-2 flex-wrap">
                <span className="font-medium text-brand-ink">{seller.name}</span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-brand-green" />
                  {seller.location}
                </span>
                <span aria-hidden="true">·</span>
                <span>Joined {seller.joinedYear}</span>
              </p>
            </div>
          </div>

          <p className="text-sm text-brand-ink leading-relaxed">{seller.bio}</p>

          <div className="grid grid-cols-3 gap-3 pt-4 border-t border-brand-border text-sm">
            <div>
              <p className="text-xs text-brand-muted">Active listings</p>
              <p className="font-display font-bold text-lg text-brand-ink tabular-nums">
                {sellerListings.length}
              </p>
            </div>
            <div>
              <p className="text-xs text-brand-muted">
                {ratingSummary.count > 0 ? `Rating (${ratingSummary.count})` : 'Rating'}
              </p>
              <p className="font-display font-bold text-lg text-brand-ink tabular-nums">
                {ratingSummary.average.toFixed(1)} ★
              </p>
            </div>
            <div>
              <p className="text-xs text-brand-muted">Completed sales (Demo)</p>
              <p className="font-display font-bold text-lg text-brand-ink tabular-nums">
                {seller.completedSales}
              </p>
            </div>
          </div>
        </div>

        {/* Simulated Contact Seller Chat */}
        <div className="lg:col-span-5 bg-brand-surface border border-brand-border rounded-xl overflow-hidden flex flex-col">
          <div className="px-4 py-3 border-b border-brand-border flex items-center justify-between gap-2 bg-brand-cream/60">
            <div className="flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-brand-green" />
              <h2 className="font-display font-bold text-sm text-brand-ink">
                Message {seller.name}
              </h2>
            </div>
            <Link
              to={`/messages?seller=${encodeURIComponent(seller.id)}`}
              className="text-[11px] font-semibold text-brand-green hover:underline"
            >
              Open in inbox →
            </Link>
          </div>

          <div className="p-4 space-y-3 max-h-56 overflow-y-auto bg-brand-cream/30">
            {thread.length === 0 ? (
              <p className="text-xs text-brand-muted text-center py-6">
                Ask about sizing, condition, or pickup in {seller.location}.
              </p>
            ) : (
              thread.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex flex-col ${msg.sender === 'buyer' ? 'items-end' : 'items-start'}`}
                >
                  <div
                    className={`max-w-[85%] rounded-xl px-3 py-2 text-xs leading-relaxed ${
                      msg.sender === 'buyer'
                        ? 'bg-brand-green text-white'
                        : 'bg-brand-surface border border-brand-border text-brand-ink'
                    }`}
                  >
                    {msg.text}
                  </div>
                  <span className="text-[10px] text-brand-muted mt-0.5">
                    {msg.senderName} · {formatRelativeDate(msg.timestamp)}
                  </span>
                </div>
              ))
            )}
          </div>

          <form onSubmit={handleSend} className="p-3 border-t border-brand-border flex gap-2 bg-brand-surface">
            <input
              type="text"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder={`Message ${seller.name}...`}
              aria-label={`Message ${seller.name}`}
              className="flex-1 rounded-lg border border-brand-border bg-brand-cream px-3 py-2 text-xs text-brand-ink"
            />
            <button
              type="submit"
              aria-label="Send message"
              className="px-3.5 py-2 rounded-lg bg-brand-green hover:bg-brand-green-dark text-white text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
              Send
            </button>
          </form>
        </div>
      </div>

      {/* Seller Active Listings */}
      <section className="space-y-4">
        <h2 className="font-display font-bold text-xl text-brand-ink">
          Listings from {seller.shopName} ({sellerListings.length})
        </h2>
        {sellerListings.length === 0 ? (
          <p className="text-sm text-brand-muted">This seller currently has no active listings.</p>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {sellerListings.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>

      {/* Verified Buyer Reviews */}
      <section className="space-y-4 pt-6 border-t border-brand-border">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display font-bold text-xl text-brand-ink">
              Buyer Reviews ({sellerReviews.length})
            </h2>
            <p className="text-xs text-brand-muted mt-0.5">
              Comments left by shoppers after receiving their delivered items.
            </p>
          </div>
          <Link to="/orders" className="text-xs font-semibold text-brand-green hover:underline">
            Leave a review on your delivered orders →
          </Link>
        </div>

        {sellerReviews.length === 0 ? (
          <div className="bg-brand-surface border border-brand-border rounded-xl p-6 text-sm text-brand-muted">
            No written reviews yet for {seller.shopName}. Buyers can rate and comment from My Orders once their parcel arrives.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {sellerReviews.map((review) => (
              <article
                key={review.id}
                className="bg-brand-surface border border-brand-border rounded-xl p-4 space-y-2.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <div
                    className="inline-flex items-center gap-0.5"
                    aria-label={`${review.rating} out of 5 stars`}
                  >
                    {Array.from({ length: 5 }).map((_, idx) => (
                      <Star
                        key={idx}
                        className={`w-3.5 h-3.5 ${
                          idx < review.rating
                            ? 'fill-brand-yellow text-brand-yellow'
                            : 'text-brand-border'
                        }`}
                      />
                    ))}
                  </div>
                  <span className="text-[11px] text-brand-muted">
                    {formatRelativeDate(review.createdAt)}
                  </span>
                </div>

                <p className="text-sm text-brand-ink leading-relaxed">{review.comment}</p>

                <div className="pt-2 border-t border-brand-border/60 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-brand-muted">
                  <span className="font-semibold text-brand-ink">{review.buyerName}</span>
                  <span aria-hidden="true">·</span>
                  <span>{review.buyerLocation}</span>
                  {review.fitFeedback && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="text-brand-green font-medium">{review.fitFeedback}</span>
                    </>
                  )}
                  <span aria-hidden="true">·</span>
                  <Link
                    to={`/product/${review.productId}`}
                    className="hover:text-brand-green truncate max-w-[220px]"
                  >
                    {review.productTitle}
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
