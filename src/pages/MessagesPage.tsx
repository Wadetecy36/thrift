import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  CheckCheck,
  Handshake,
  MapPin,
  MessageSquare,
  Search,
  Send,
  Store,
} from 'lucide-react';
import { useMarketplace } from '../context/MarketplaceContext';
import { formatCedi, formatRelativeDate } from '../lib/format';
import { Link, useRouter } from '../lib/router';
import { ProductMedia } from '../components/ProductMedia';

const QUICK_PROMPTS = [
  'Is this still available?',
  'Can you share measurements or fit details?',
  'Where can we meet for pickup?',
  'Would you consider a reasonable offer?',
];

export function MessagesPage() {
  const {
    sellers,
    messages,
    unreadMessagesCount,
    getUnreadCountForSeller,
    getProductById,
    sendMessageToSeller,
    markThreadRead,
    markAllMessagesRead,
    setActiveChatSeller,
    openOfferModal,
  } = useMarketplace();
  const { query, navigate } = useRouter();

  const querySellerId = query.get('seller');
  const queryProductId = query.get('product');

  const [filterMode, setFilterMode] = useState<'all' | 'unread'>('all');
  const [threadSearch, setThreadSearch] = useState('');
  const [draft, setDraft] = useState('');
  const [mobileShowThread, setMobileShowThread] = useState(Boolean(querySellerId));
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const threads = useMemo(() => {
    const sellerIds = new Set<string>();
    messages.forEach((m) => sellerIds.add(m.sellerId));
    if (querySellerId && sellers.some((s) => s.id === querySellerId)) {
      sellerIds.add(querySellerId);
    }

    return Array.from(sellerIds)
      .map((sellerId) => {
        const seller = sellers.find((s) => s.id === sellerId);
        if (!seller) return null;
        const threadMsgs = messages
          .filter((m) => m.sellerId === sellerId)
          .sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
        const lastMessage = threadMsgs[threadMsgs.length - 1];
        const unread = getUnreadCountForSeller(sellerId);
        const latestProdId =
          (querySellerId === sellerId && queryProductId) ||
          [...threadMsgs].reverse().find((m) => m.productId)?.productId;
        const contextProduct = latestProdId ? getProductById(latestProdId) : undefined;
        return {
          seller,
          messages: threadMsgs,
          lastMessage,
          unread,
          contextProduct,
        };
      })
      .filter((t): t is NonNullable<typeof t> => t !== null)
      .sort((a, b) => {
        if (querySellerId && a.seller.id === querySellerId && !a.lastMessage) return -1;
        if (querySellerId && b.seller.id === querySellerId && !b.lastMessage) return 1;
        const timeA = a.lastMessage ? new Date(a.lastMessage.timestamp).getTime() : 0;
        const timeB = b.lastMessage ? new Date(b.lastMessage.timestamp).getTime() : 0;
        return timeB - timeA;
      });
  }, [messages, sellers, querySellerId, queryProductId, getUnreadCountForSeller, getProductById]);

  const [selectedSellerId, setSelectedSellerId] = useState<string | null>(() => {
    if (querySellerId) return querySellerId;
    return null;
  });

  useEffect(() => {
    if (querySellerId) {
      setSelectedSellerId(querySellerId);
      setMobileShowThread(true);
    }
  }, [querySellerId]);

  useEffect(() => {
    if (!selectedSellerId && threads.length > 0) {
      const firstUnread = threads.find((t) => t.unread > 0);
      setSelectedSellerId(firstUnread?.seller.id || threads[0].seller.id);
    }
  }, [selectedSellerId, threads]);

  const activeThread = useMemo(
    () => threads.find((t) => t.seller.id === selectedSellerId) || null,
    [threads, selectedSellerId]
  );

  // Mark active thread read and notify context so incoming replies auto-read while open
  useEffect(() => {
    const isDesktop = typeof window !== 'undefined' ? window.innerWidth >= 1024 : true;
    const isVisible = Boolean(activeThread && (isDesktop || mobileShowThread));
    if (isVisible && activeThread) {
      markThreadRead(activeThread.seller.id);
      setActiveChatSeller(activeThread.seller.id);
    } else {
      setActiveChatSeller(null);
    }
    return () => setActiveChatSeller(null);
  }, [activeThread, mobileShowThread, markThreadRead, setActiveChatSeller]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [activeThread?.messages.length, selectedSellerId]);

  const filteredThreads = useMemo(() => {
    const q = threadSearch.trim().toLowerCase();
    return threads.filter((t) => {
      if (filterMode === 'unread' && t.unread === 0) return false;
      if (!q) return true;
      const hay = `${t.seller.shopName} ${t.seller.name} ${t.seller.location} ${t.contextProduct?.title || ''} ${t.lastMessage?.text || ''}`.toLowerCase();
      return hay.includes(q);
    });
  }, [threads, filterMode, threadSearch]);

  const handleSelectThread = (sellerId: string) => {
    setSelectedSellerId(sellerId);
    setMobileShowThread(true);
    markThreadRead(sellerId);
    navigate(`/messages?seller=${encodeURIComponent(sellerId)}`);
  };

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeThread || !draft.trim()) return;
    sendMessageToSeller(
      activeThread.seller.id,
      draft,
      activeThread.contextProduct?.id
    );
    setDraft('');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-5">
      {/* Header Row */}
      <div className="flex flex-wrap items-end justify-between gap-4 pb-4 border-b border-brand-border">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="font-display font-bold text-2xl sm:text-3xl text-brand-ink">
              Messages
            </h1>
            {unreadMessagesCount > 0 && (
              <span className="px-2 py-0.5 rounded-full bg-brand-orange text-white text-xs font-bold tabular-nums">
                {unreadMessagesCount} unread
              </span>
            )}
          </div>
          <p className="text-sm text-brand-muted mt-1">
            Direct buyer-to-seller chats about sizing, condition, and Ghana pickup or rider delivery.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {unreadMessagesCount > 0 && (
            <button
              type="button"
              onClick={markAllMessagesRead}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-brand-border bg-brand-surface hover:border-brand-green text-xs font-semibold text-brand-ink transition-colors cursor-pointer"
            >
              <CheckCheck className="w-3.5 h-3.5 text-brand-green" />
              Mark all read
            </button>
          )}
          <Link
            to="/shop"
            className="text-xs sm:text-sm font-semibold text-brand-green hover:underline"
          >
            Browse listings
          </Link>
        </div>
      </div>

      {/* 2-Pane Inbox Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch min-h-[540px]">
        {/* Left Pane: Thread List */}
        <aside
          className={`lg:col-span-4 bg-brand-surface border border-brand-border rounded-xl overflow-hidden flex flex-col ${
            mobileShowThread ? 'hidden lg:flex' : 'flex'
          }`}
        >
          <div className="p-3 border-b border-brand-border space-y-2.5 bg-brand-cream/40">
            <div className="relative">
              <Search className="w-4 h-4 text-brand-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={threadSearch}
                onChange={(e) => setThreadSearch(e.target.value)}
                placeholder="Search sellers or items..."
                aria-label="Search conversations"
                className="w-full rounded-lg border border-brand-border bg-brand-surface pl-9 pr-3 py-2 text-xs text-brand-ink placeholder:text-brand-muted focus:outline-none focus:border-brand-green"
              />
            </div>

            <div className="flex items-center gap-1.5 text-xs">
              <button
                type="button"
                onClick={() => setFilterMode('all')}
                className={`px-3 py-1.5 rounded-lg font-semibold transition-colors cursor-pointer ${
                  filterMode === 'all'
                    ? 'bg-brand-green text-white'
                    : 'bg-brand-surface border border-brand-border text-brand-ink hover:border-brand-green'
                }`}
              >
                All ({threads.length})
              </button>
              <button
                type="button"
                onClick={() => setFilterMode('unread')}
                className={`px-3 py-1.5 rounded-lg font-semibold transition-colors cursor-pointer tabular-nums ${
                  filterMode === 'unread'
                    ? 'bg-brand-orange text-white'
                    : 'bg-brand-surface border border-brand-border text-brand-ink hover:border-brand-orange'
                }`}
              >
                Unread ({unreadMessagesCount})
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto divide-y divide-brand-border/70">
            {filteredThreads.length === 0 ? (
              <div className="p-8 text-center space-y-2">
                <MessageSquare className="w-7 h-7 text-brand-muted mx-auto" />
                <p className="text-sm font-semibold text-brand-ink">
                  {filterMode === 'unread' ? 'All caught up!' : 'No conversations yet'}
                </p>
                <p className="text-xs text-brand-muted">
                  {filterMode === 'unread'
                    ? 'You have no unread seller replies right now.'
                    : 'Open any thrift listing and tap Message Seller to start chatting.'}
                </p>
              </div>
            ) : (
              filteredThreads.map(({ seller, lastMessage, unread, contextProduct }) => {
                const isSelected = selectedSellerId === seller.id;
                const initials = seller.name
                  .split(' ')
                  .map((n) => n[0])
                  .join('')
                  .slice(0, 2)
                  .toUpperCase();

                return (
                  <button
                    key={seller.id}
                    type="button"
                    onClick={() => handleSelectThread(seller.id)}
                    className={`w-full p-3.5 text-left flex items-start gap-3 transition-colors cursor-pointer ${
                      isSelected ? 'bg-brand-green-soft/70' : 'hover:bg-brand-cream/70'
                    }`}
                  >
                    <div className="relative shrink-0">
                      <div
                        className="w-10 h-10 rounded-lg text-white font-display font-bold text-xs flex items-center justify-center"
                        style={{ backgroundColor: seller.avatarColor }}
                        aria-hidden="true"
                      >
                        {initials}
                      </div>
                      {unread > 0 && (
                        <span
                          className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-brand-orange ring-2 ring-brand-surface"
                          aria-hidden="true"
                        />
                      )}
                    </div>

                    <div className="flex-1 min-w-0 space-y-0.5">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-sm font-bold text-brand-ink truncate">
                          {seller.shopName}
                        </p>
                        {lastMessage && (
                          <span className="text-[11px] text-brand-muted shrink-0 tabular-nums">
                            {formatRelativeDate(lastMessage.timestamp)}
                          </span>
                        )}
                      </div>

                      {contextProduct && (
                        <p className="text-[11px] font-medium text-brand-green truncate">
                          Re: {contextProduct.title}
                        </p>
                      )}

                      <div className="flex items-center justify-between gap-2">
                        <p
                          className={`text-xs truncate ${
                            unread > 0 ? 'font-semibold text-brand-ink' : 'text-brand-muted'
                          }`}
                        >
                          {lastMessage
                            ? `${lastMessage.sender === 'buyer' ? 'You: ' : ''}${lastMessage.text}`
                            : 'Start a new conversation'}
                        </p>
                        {unread > 0 && (
                          <span className="min-w-[18px] h-[18px] px-1 rounded-full bg-brand-orange text-white text-[10px] font-bold flex items-center justify-center shrink-0 tabular-nums">
                            {unread}
                          </span>
                        )}
                      </div>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </aside>

        {/* Right Pane: Active Chat Thread */}
        <section
          className={`lg:col-span-8 bg-brand-surface border border-brand-border rounded-xl overflow-hidden flex flex-col ${
            mobileShowThread ? 'flex' : 'hidden lg:flex'
          }`}
        >
          {!activeThread ? (
            <div className="flex-1 flex flex-col items-center justify-center p-10 text-center space-y-3">
              <div className="w-12 h-12 rounded-xl bg-brand-green-soft text-brand-green flex items-center justify-center">
                <MessageSquare className="w-6 h-6" />
              </div>
              <h2 className="font-display font-bold text-lg text-brand-ink">
                Select a conversation
              </h2>
              <p className="text-sm text-brand-muted max-w-sm">
                Choose a seller from the left to read replies, ask about sizing, or coordinate pickup.
              </p>
            </div>
          ) : (
            <>
              {/* Thread Top Bar */}
              <div className="px-4 py-3 border-b border-brand-border flex items-center justify-between gap-3 bg-brand-cream/40">
                <div className="flex items-center gap-3 min-w-0">
                  <button
                    type="button"
                    onClick={() => {
                      setMobileShowThread(false);
                      setActiveChatSeller(null);
                    }}
                    aria-label="Back to conversations"
                    className="lg:hidden p-1.5 -ml-1 rounded-lg text-brand-ink hover:bg-brand-stone cursor-pointer"
                  >
                    <ArrowLeft className="w-4 h-4" />
                  </button>
                  <div
                    className="w-9 h-9 rounded-lg text-white font-display font-bold text-xs flex items-center justify-center shrink-0"
                    style={{ backgroundColor: activeThread.seller.avatarColor }}
                    aria-hidden="true"
                  >
                    {activeThread.seller.name
                      .split(' ')
                      .map((n) => n[0])
                      .join('')
                      .slice(0, 2)
                      .toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <Link
                      to={`/seller-profile/${activeThread.seller.id}`}
                      className="font-display font-bold text-sm text-brand-ink hover:text-brand-green truncate block"
                    >
                      {activeThread.seller.shopName}
                    </Link>
                    <p className="text-[11px] text-brand-muted flex items-center gap-1.5 truncate">
                      <span>{activeThread.seller.name}</span>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-0.5">
                        <MapPin className="w-3 h-3 text-brand-green" />
                        {activeThread.seller.location}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{activeThread.seller.responseTime}</span>
                    </p>
                  </div>
                </div>

                <Link
                  to={`/seller-profile/${activeThread.seller.id}`}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-brand-border bg-brand-surface hover:border-brand-green text-xs font-semibold text-brand-ink shrink-0 transition-colors"
                >
                  <Store className="w-3.5 h-3.5 text-brand-green" />
                  <span className="hidden sm:inline">View shop</span>
                </Link>
              </div>

              {/* Linked Item Context Strip */}
              {activeThread.contextProduct && (
                <div className="px-4 py-2.5 border-b border-brand-border bg-brand-cream/70 flex items-center justify-between gap-3">
                  <Link
                    to={`/product/${activeThread.contextProduct.id}`}
                    className="flex items-center gap-2.5 min-w-0 group"
                  >
                    <div className="w-11 aspect-[4/3] rounded-md overflow-hidden bg-brand-stone border border-brand-border shrink-0">
                      <ProductMedia
                        imageUrl={
                          activeThread.contextProduct.images?.[0] ||
                          activeThread.contextProduct.imageUrl
                        }
                        garmentArt={activeThread.contextProduct.garmentArt}
                        title={activeThread.contextProduct.title}
                      />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-brand-ink group-hover:text-brand-green truncate">
                        {activeThread.contextProduct.title}
                      </p>
                      <p className="text-[11px] text-brand-muted tabular-nums">
                        {formatCedi(activeThread.contextProduct.price)} · Size{' '}
                        {activeThread.contextProduct.size} ·{' '}
                        {activeThread.contextProduct.condition}
                      </p>
                    </div>
                  </Link>

                  <div className="flex items-center gap-2 shrink-0">
                    {activeThread.contextProduct.negotiable &&
                      activeThread.contextProduct.stock > 0 && (
                        <button
                          type="button"
                          onClick={() => openOfferModal(activeThread.contextProduct!.id)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-brand-green text-white text-xs font-semibold hover:bg-brand-green-dark transition-colors cursor-pointer"
                        >
                          <Handshake className="w-3.5 h-3.5" />
                          <span className="hidden sm:inline">Make offer</span>
                        </button>
                      )}
                    <Link
                      to={`/product/${activeThread.contextProduct.id}`}
                      className="px-2.5 py-1.5 rounded-lg border border-brand-border bg-brand-surface text-xs font-semibold text-brand-ink hover:border-brand-green"
                    >
                      View item
                    </Link>
                  </div>
                </div>
              )}

              {/* Messages Stream */}
              <div className="flex-1 p-4 space-y-3 overflow-y-auto max-h-[380px] bg-brand-cream/25">
                {activeThread.messages.length === 0 ? (
                  <div className="py-12 text-center space-y-2">
                    <p className="text-sm font-semibold text-brand-ink">
                      Start chatting with {activeThread.seller.name}
                    </p>
                    <p className="text-xs text-brand-muted max-w-sm mx-auto">
                      Ask about measurements, condition details, or pickup in{' '}
                      {activeThread.seller.location}.
                    </p>
                  </div>
                ) : (
                  activeThread.messages.map((msg) => {
                    const isBuyer = msg.sender === 'buyer';
                    const itemRef = msg.productId ? getProductById(msg.productId) : undefined;
                    return (
                      <div
                        key={msg.id}
                        className={`flex flex-col ${isBuyer ? 'items-end' : 'items-start'}`}
                      >
                        <div
                          className={`max-w-[82%] rounded-xl px-3.5 py-2.5 text-sm leading-relaxed ${
                            isBuyer
                              ? 'bg-brand-green text-white'
                              : 'bg-brand-surface border border-brand-border text-brand-ink'
                          }`}
                        >
                          {itemRef && (
                            <p
                              className={`text-[10px] font-semibold mb-1 ${
                                isBuyer ? 'text-white/80' : 'text-brand-green'
                              }`}
                            >
                              Re: {itemRef.title}
                            </p>
                          )}
                          <p>{msg.text}</p>
                        </div>
                        <span className="text-[10px] text-brand-muted mt-1 px-1">
                          {isBuyer ? 'You' : msg.senderName} · {formatRelativeDate(msg.timestamp)}
                        </span>
                      </div>
                    );
                  })
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Quick Prompt Chips & Composer */}
              <div className="border-t border-brand-border bg-brand-surface p-3 space-y-2.5">
                <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                  {QUICK_PROMPTS.map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      onClick={() => setDraft(prompt)}
                      className="px-2.5 py-1 rounded-lg border border-brand-border bg-brand-cream hover:border-brand-green text-[11px] font-medium text-brand-ink whitespace-nowrap shrink-0 transition-colors cursor-pointer"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>

                <form onSubmit={handleSend} className="flex items-center gap-2">
                  <input
                    type="text"
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    placeholder={`Message ${activeThread.seller.name}...`}
                    aria-label={`Message ${activeThread.seller.name}`}
                    className="flex-1 rounded-lg border border-brand-border bg-brand-cream px-3.5 py-2.5 text-sm text-brand-ink placeholder:text-brand-muted focus:outline-none focus:border-brand-green"
                  />
                  <button
                    type="submit"
                    disabled={!draft.trim()}
                    className="px-4 py-2.5 rounded-lg bg-brand-green hover:bg-brand-green-dark disabled:opacity-45 text-white text-sm font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer disabled:cursor-not-allowed shrink-0"
                  >
                    <Send className="w-4 h-4" />
                    <span>Send</span>
                  </button>
                </form>
              </div>
            </>
          )}
        </section>
      </div>
    </div>
  );
}
