import { useState } from 'react';
import { Heart, Home, LayoutGrid, MessageSquare, PlusCircle, User, X } from 'lucide-react';
import { CATEGORIES } from '../data/mockData';
import { useMarketplace } from '../context/MarketplaceContext';
import { Link, useRouter } from '../lib/router';

export function MobileBottomNav() {
  const { wishlist, unreadMessagesCount } = useMarketplace();
  const { pathname, navigate } = useRouter();
  const [categoriesOpen, setCategoriesOpen] = useState(false);

  return (
    <>
      <nav
        aria-label="Mobile bottom navigation"
        className="md:hidden fixed bottom-0 inset-x-0 z-40 h-14 bg-brand-surface border-t border-brand-border grid grid-cols-5 items-center"
      >
        <Link
          to="/"
          className={`flex flex-col items-center justify-center gap-0.5 h-full text-[11px] font-medium ${
            pathname === '/' ? 'text-brand-green font-semibold' : 'text-brand-muted'
          }`}
        >
          <Home className="w-5 h-5" />
          <span>Home</span>
        </Link>

        <button
          type="button"
          onClick={() => setCategoriesOpen(true)}
          className="flex flex-col items-center justify-center gap-0.5 h-full text-[11px] font-medium text-brand-muted hover:text-brand-green cursor-pointer"
        >
          <LayoutGrid className="w-5 h-5" />
          <span>Categories</span>
        </button>

        <Link
          to="/seller/add"
          className="flex flex-col items-center justify-center gap-0.5 h-full text-[11px] font-semibold text-brand-orange"
        >
          <PlusCircle className="w-5 h-5" />
          <span>Sell</span>
        </Link>

        <Link
          to="/wishlist"
          className={`relative flex flex-col items-center justify-center gap-0.5 h-full text-[11px] font-medium ${
            pathname === '/wishlist' ? 'text-brand-green font-semibold' : 'text-brand-muted'
          }`}
        >
          <Heart className="w-5 h-5" />
          <span>Wishlist</span>
          {wishlist.length > 0 && (
            <span className="absolute top-1.5 right-4 w-2 h-2 rounded-full bg-brand-orange" aria-hidden="true" />
          )}
        </Link>

        <Link
          to="/messages"
          className={`relative flex flex-col items-center justify-center gap-0.5 h-full text-[11px] font-medium ${
            pathname === '/messages' ? 'text-brand-green font-semibold' : 'text-brand-muted'
          }`}
        >
          <MessageSquare className="w-5 h-5" />
          <span>Messages</span>
          {unreadMessagesCount > 0 && (
            <span className="absolute top-1 right-3.5 min-w-[16px] h-4 px-1 rounded-full bg-brand-orange text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
              {unreadMessagesCount}
            </span>
          )}
        </Link>
      </nav>

      {/* Mobile Categories Quick Sheet */}
      {categoriesOpen && (
        <div className="md:hidden fixed inset-0 z-50 flex items-end bg-black/45">
          <div className="bg-brand-surface w-full rounded-t-2xl border-t border-brand-border p-5 space-y-4 max-h-[80vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h2 className="font-display font-bold text-lg text-brand-ink">Browse Categories</h2>
              <button
                type="button"
                onClick={() => setCategoriesOpen(false)}
                aria-label="Close categories"
                className="p-2 text-brand-ink cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setCategoriesOpen(false);
                  navigate('/');
                }}
                className="p-3 rounded-xl border border-brand-border bg-brand-cream text-left text-sm font-semibold text-brand-ink cursor-pointer"
              >
                All Items
              </button>
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    setCategoriesOpen(false);
                    navigate(`/?category=${encodeURIComponent(cat)}`);
                  }}
                  className="p-3 rounded-xl border border-brand-border bg-brand-cream hover:border-brand-green text-left text-sm font-semibold text-brand-ink cursor-pointer"
                >
                  {cat}
                </button>
              ))}
            </div>
            <div className="pt-2 border-t border-brand-border grid grid-cols-2 gap-2 text-xs">
              <Link
                to="/orders"
                onClick={() => setCategoriesOpen(false)}
                className="py-2.5 rounded-lg border border-brand-border text-center font-semibold text-brand-ink"
              >
                My Orders
              </Link>
              <Link
                to="/seller/dashboard"
                onClick={() => setCategoriesOpen(false)}
                className="py-2.5 rounded-lg border border-brand-border text-center font-semibold text-brand-ink"
              >
                Seller Hub
              </Link>
              <Link
                to="/offers"
                onClick={() => setCategoriesOpen(false)}
                className="py-2.5 rounded-lg border border-brand-border text-center font-semibold text-brand-ink"
              >
                My Offers
              </Link>
              <Link
                to="/profile"
                onClick={() => setCategoriesOpen(false)}
                className="py-2.5 rounded-lg border border-brand-border text-center font-semibold text-brand-ink inline-flex items-center justify-center gap-1"
              >
                <User className="w-3.5 h-3.5" />
                Account
              </Link>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
