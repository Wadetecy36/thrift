import React, { useEffect, useState } from 'react';
import {
  Check,
  Edit3,
  Handshake,
  LogOut,
  MapPin,
  Package,
  Plus,
  Save,
  ShieldCheck,
  Star,
  Store,
  Trash2,
  UserCheck,
} from 'lucide-react';
import { GHANA_LOCATIONS } from '../data/mockData';
import { useMarketplace } from '../context/MarketplaceContext';
import { isValidGhanaPhone } from '../lib/format';
import { Link } from '../lib/router';
import { GhanaLocation, SavedAddress } from '../types/marketplace';

const ADDRESS_LABELS = ['Home', 'Campus / Hostel', 'Work', 'Other'];

export function ProfilePage() {
  const {
    user,
    savedAddresses,
    loginDemoUser,
    updateDemoProfile,
    saveAddress,
    deleteAddress,
    setDefaultAddress,
    logoutDemoUser,
  } = useMarketplace();

  // Editable profile fields
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [location, setLocation] = useState<GhanaLocation>(user?.location || 'Accra');
  const [shopName, setShopName] = useState(user?.shopName || '');
  const [bio, setBio] = useState(user?.bio || '');
  const [profileError, setProfileError] = useState('');

  useEffect(() => {
    setName(user?.name || '');
    setEmail(user?.email || '');
    setPhone(user?.phone || '');
    setLocation(user?.location || 'Accra');
    setShopName(user?.shopName || '');
    setBio(user?.bio || '');
    setProfileError('');
  }, [user]);

  // Saved address form state
  const [addressFormOpen, setAddressFormOpen] = useState(false);
  const [editingAddressId, setEditingAddressId] = useState<string | undefined>(undefined);
  const [addrLabel, setAddrLabel] = useState('Home');
  const [addrRecipient, setAddrRecipient] = useState(user?.name || '');
  const [addrPhone, setAddrPhone] = useState(user?.phone || '');
  const [addrLocation, setAddrLocation] = useState<GhanaLocation>(user?.location || 'Accra');
  const [addrStreet, setAddrStreet] = useState('');
  const [addrInstructions, setAddrInstructions] = useState('');
  const [addrDefault, setAddrDefault] = useState(false);
  const [addrError, setAddrError] = useState('');

  const handleProfileSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2) {
      setProfileError('Enter your full name (at least 2 characters).');
      return;
    }
    if (!email.includes('@')) {
      setProfileError('Enter a valid email address.');
      return;
    }
    if (!isValidGhanaPhone(phone)) {
      setProfileError('Enter a valid 10-digit Ghanaian mobile number (e.g. 024 555 0192).');
      return;
    }

    setProfileError('');
    updateDemoProfile({
      name,
      email,
      phone,
      location,
      shopName,
      bio,
    });
  };

  const openNewAddressForm = () => {
    setEditingAddressId(undefined);
    setAddrLabel('Home');
    setAddrRecipient(user?.name || '');
    setAddrPhone(user?.phone || '');
    setAddrLocation(user?.location || 'Accra');
    setAddrStreet('');
    setAddrInstructions('');
    setAddrDefault(savedAddresses.length === 0);
    setAddrError('');
    setAddressFormOpen(true);
  };

  const openEditAddressForm = (addr: SavedAddress) => {
    setEditingAddressId(addr.id);
    setAddrLabel(addr.label);
    setAddrRecipient(addr.recipientName);
    setAddrPhone(addr.phone);
    setAddrLocation(addr.location);
    setAddrStreet(addr.address);
    setAddrInstructions(addr.instructions || '');
    setAddrDefault(Boolean(addr.isDefault));
    setAddrError('');
    setAddressFormOpen(true);
  };

  const handleAddressSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (addrRecipient.trim().length < 2) {
      setAddrError('Enter the recipient name.');
      return;
    }
    if (!isValidGhanaPhone(addrPhone)) {
      setAddrError('Enter a valid 10-digit Ghanaian mobile number.');
      return;
    }
    if (addrStreet.trim().length < 5) {
      setAddrError('Enter a street, hostel, or closest landmark.');
      return;
    }

    setAddrError('');
    saveAddress({
      id: editingAddressId,
      label: addrLabel,
      recipientName: addrRecipient,
      phone: addrPhone,
      location: addrLocation,
      address: addrStreet,
      instructions: addrInstructions,
      isDefault: addrDefault,
    });
    setAddressFormOpen(false);
    setEditingAddressId(undefined);
  };

  const handleQuickDemoSignIn = () => {
    loginDemoUser({
      id: 'user-demo-ama',
      name: 'Ama Kwarteng',
      email: 'ama.kwarteng@example.com',
      phone: '024 555 0192',
      location: 'Madina',
      shopName: 'Madina Thrift Rack',
      bio: 'Everyday tops, clean denim, and campus staples around Accra & Madina.',
    });
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      {/* Header + Quick Account Hub Links */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-brand-border">
        <div>
          <h1 className="font-display font-bold text-2xl sm:text-3xl text-brand-ink">
            Profile &amp; Saved Addresses
          </h1>
          <p className="text-sm text-brand-muted mt-1">
            Manage your contact details, shop info, and Ghana delivery landmarks for faster checkout.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            to="/orders"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-brand-border bg-brand-surface text-xs font-semibold text-brand-ink hover:border-brand-green"
          >
            <Package className="w-3.5 h-3.5 text-brand-green" />
            My Orders
          </Link>
          <Link
            to="/offers"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-brand-border bg-brand-surface text-xs font-semibold text-brand-ink hover:border-brand-green"
          >
            <Handshake className="w-3.5 h-3.5 text-brand-green" />
            My Offers
          </Link>
          <Link
            to="/seller/dashboard"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-brand-green text-white text-xs font-semibold hover:bg-brand-green-dark"
          >
            <Store className="w-3.5 h-3.5" />
            Seller Hub
          </Link>
        </div>
      </div>

      {/* Main Split: Editable Profile + Saved Addresses */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Personal Profile */}
        <section className="lg:col-span-6 bg-brand-surface border border-brand-border rounded-2xl p-5 sm:p-6 space-y-5">
          {user ? (
            <>
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-xl bg-brand-green-soft text-brand-green flex items-center justify-center shrink-0">
                    <UserCheck className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="font-display font-bold text-lg text-brand-ink">
                      Account details
                    </h2>
                    <p className="text-xs text-brand-muted">
                      Stored locally now; syncs to Google/email sign-in once backend is connected.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={logoutDemoUser}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-brand-border text-xs font-semibold text-brand-muted hover:text-brand-orange cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  Sign out
                </button>
              </div>

              <form onSubmit={handleProfileSave} noValidate className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="prof-name" className="block text-xs font-semibold text-brand-ink mb-1">
                      Full name *
                    </label>
                    <input
                      id="prof-name"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full rounded-lg border border-brand-border bg-brand-cream px-3 py-2 text-sm text-brand-ink"
                    />
                  </div>

                  <div>
                    <label htmlFor="prof-phone" className="block text-xs font-semibold text-brand-ink mb-1">
                      Mobile number *
                    </label>
                    <input
                      id="prof-phone"
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="024 555 0192"
                      className="w-full rounded-lg border border-brand-border bg-brand-cream px-3 py-2 text-sm text-brand-ink tabular-nums"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="prof-email" className="block text-xs font-semibold text-brand-ink mb-1">
                    Email address *
                  </label>
                  <input
                    id="prof-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full rounded-lg border border-brand-border bg-brand-cream px-3 py-2 text-sm text-brand-ink"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="prof-loc" className="block text-xs font-semibold text-brand-ink mb-1">
                      Default neighbourhood
                    </label>
                    <select
                      id="prof-loc"
                      value={location}
                      onChange={(e) => setLocation(e.target.value as GhanaLocation)}
                      className="w-full rounded-lg border border-brand-border bg-brand-cream px-3 py-2 text-sm text-brand-ink"
                    >
                      {GHANA_LOCATIONS.map((loc) => (
                        <option key={loc} value={loc}>
                          {loc}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label htmlFor="prof-shop" className="block text-xs font-semibold text-brand-ink mb-1">
                      Shop / closet name (optional)
                    </label>
                    <input
                      id="prof-shop"
                      type="text"
                      value={shopName}
                      onChange={(e) => setShopName(e.target.value)}
                      placeholder="e.g. Madina Thrift Rack"
                      className="w-full rounded-lg border border-brand-border bg-brand-cream px-3 py-2 text-sm text-brand-ink"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="prof-bio" className="block text-xs font-semibold text-brand-ink mb-1">
                    Short bio (optional)
                  </label>
                  <textarea
                    id="prof-bio"
                    rows={2}
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    placeholder="Share your sizing, pickup preferences, or closet style..."
                    className="w-full rounded-lg border border-brand-border bg-brand-cream px-3 py-2 text-sm text-brand-ink"
                  />
                </div>

                {profileError && <p className="text-xs text-[#C63D2F]">{profileError}</p>}

                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-2 w-full py-2.5 rounded-lg bg-brand-green hover:bg-brand-green-dark text-white text-sm font-semibold transition-colors cursor-pointer"
                >
                  <Save className="w-4 h-4" />
                  Save profile changes
                </button>
              </form>
            </>
          ) : (
            <div className="space-y-4 py-2">
              <div className="flex items-start gap-3">
                <div className="w-11 h-11 rounded-xl bg-brand-green-soft text-brand-green flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="font-display font-bold text-lg text-brand-ink">
                    Sign in to edit your profile
                  </h2>
                  <p className="text-xs text-brand-muted mt-1 leading-relaxed">
                    Create a local demo profile or use one-click demo sign-in to edit your details. Your saved addresses on the right still work at checkout even before signing in.
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={handleQuickDemoSignIn}
                  className="px-4 py-2.5 rounded-lg bg-brand-green hover:bg-brand-green-dark text-white text-xs font-semibold cursor-pointer"
                >
                  Quick demo sign-in
                </button>
                <Link
                  to="/login"
                  className="px-4 py-2.5 rounded-lg border border-brand-border bg-brand-cream text-xs font-semibold text-brand-ink hover:border-brand-green"
                >
                  Sign in with email
                </Link>
                <Link
                  to="/register"
                  className="px-4 py-2.5 rounded-lg border border-brand-border bg-brand-surface text-xs font-semibold text-brand-ink hover:border-brand-green"
                >
                  Create demo profile
                </Link>
              </div>
            </div>
          )}
        </section>

        {/* Right: Saved Addresses */}
        <section className="lg:col-span-6 bg-brand-surface border border-brand-border rounded-2xl p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="font-display font-bold text-lg text-brand-ink">
                Saved addresses ({savedAddresses.length})
              </h2>
              <p className="text-xs text-brand-muted">
                Save your home, campus hostel, or meetup landmarks for 1-click checkout.
              </p>
            </div>
            {!addressFormOpen && (
              <button
                type="button"
                onClick={openNewAddressForm}
                className="inline-flex items-center gap-1 px-3 py-2 rounded-lg bg-brand-green hover:bg-brand-green-dark text-white text-xs font-semibold shrink-0 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                Add address
              </button>
            )}
          </div>

          {/* Add / Edit Address Form */}
          {addressFormOpen && (
            <form
              onSubmit={handleAddressSubmit}
              noValidate
              className="rounded-xl bg-brand-cream border border-brand-border p-4 space-y-3.5"
            >
              <div className="flex items-center justify-between">
                <span className="font-display font-bold text-sm text-brand-ink">
                  {editingAddressId ? 'Edit saved address' : 'Add new address'}
                </span>
                <button
                  type="button"
                  onClick={() => setAddressFormOpen(false)}
                  className="text-xs font-semibold text-brand-muted hover:text-brand-ink cursor-pointer"
                >
                  Cancel
                </button>
              </div>

              <div className="space-y-1.5">
                <span className="block text-xs font-semibold text-brand-ink">Address label</span>
                <div className="flex flex-wrap gap-1.5">
                  {ADDRESS_LABELS.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setAddrLabel(preset)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-semibold border cursor-pointer transition-colors ${
                        addrLabel === preset
                          ? 'bg-brand-green text-white border-brand-green'
                          : 'bg-brand-surface border-brand-border text-brand-ink hover:border-brand-green'
                      }`}
                    >
                      {preset}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="addr-recip" className="block text-xs font-semibold text-brand-ink mb-1">
                    Recipient name *
                  </label>
                  <input
                    id="addr-recip"
                    type="text"
                    value={addrRecipient}
                    onChange={(e) => setAddrRecipient(e.target.value)}
                    placeholder="e.g. Akua Mensah"
                    className="w-full rounded-lg border border-brand-border bg-brand-surface px-3 py-2 text-xs text-brand-ink"
                  />
                </div>
                <div>
                  <label htmlFor="addr-phone" className="block text-xs font-semibold text-brand-ink mb-1">
                    Mobile number *
                  </label>
                  <input
                    id="addr-phone"
                    type="tel"
                    value={addrPhone}
                    onChange={(e) => setAddrPhone(e.target.value)}
                    placeholder="024 123 4567"
                    className="w-full rounded-lg border border-brand-border bg-brand-surface px-3 py-2 text-xs text-brand-ink tabular-nums"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label htmlFor="addr-loc" className="block text-xs font-semibold text-brand-ink mb-1">
                    City / Area *
                  </label>
                  <select
                    id="addr-loc"
                    value={addrLocation}
                    onChange={(e) => setAddrLocation(e.target.value as GhanaLocation)}
                    className="w-full rounded-lg border border-brand-border bg-brand-surface px-2.5 py-2 text-xs text-brand-ink"
                  >
                    {GHANA_LOCATIONS.map((loc) => (
                      <option key={loc} value={loc}>
                        {loc}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="addr-street" className="block text-xs font-semibold text-brand-ink mb-1">
                    Street, hostel, or landmark *
                  </label>
                  <input
                    id="addr-street"
                    type="text"
                    value={addrStreet}
                    onChange={(e) => setAddrStreet(e.target.value)}
                    placeholder="e.g. Legon Mensah Sarbah Hall, Block B"
                    className="w-full rounded-lg border border-brand-border bg-brand-surface px-3 py-2 text-xs text-brand-ink"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="addr-notes" className="block text-xs font-semibold text-brand-ink mb-1">
                  Rider / meetup instructions (optional)
                </label>
                <input
                  id="addr-notes"
                  type="text"
                  value={addrInstructions}
                  onChange={(e) => setAddrInstructions(e.target.value)}
                  placeholder="Call when at the gate"
                  className="w-full rounded-lg border border-brand-border bg-brand-surface px-3 py-2 text-xs text-brand-ink"
                />
              </div>

              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={addrDefault}
                  onChange={(e) => setAddrDefault(e.target.checked)}
                  className="accent-brand-green w-4 h-4"
                />
                <span className="text-xs font-medium text-brand-ink">Set as default delivery address</span>
              </label>

              {addrError && <p className="text-xs text-[#C63D2F]">{addrError}</p>}

              <button
                type="submit"
                className="w-full py-2 rounded-lg bg-brand-green hover:bg-brand-green-dark text-white text-xs font-semibold cursor-pointer"
              >
                {editingAddressId ? 'Update address' : 'Save address'}
              </button>
            </form>
          )}

          {/* Address Cards */}
          {savedAddresses.length === 0 ? (
            !addressFormOpen && (
              <div className="rounded-xl border border-dashed border-brand-border bg-brand-cream/40 p-8 text-center space-y-2.5">
                <MapPin className="w-6 h-6 text-brand-green mx-auto" />
                <p className="font-display font-bold text-sm text-brand-ink">No saved addresses yet</p>
                <p className="text-xs text-brand-muted max-w-xs mx-auto">
                  Add a home, hostel, or pickup landmark to pre-fill checkout automatically.
                </p>
                <button
                  type="button"
                  onClick={openNewAddressForm}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-brand-border bg-brand-surface text-xs font-semibold text-brand-ink hover:border-brand-green cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5 text-brand-green" />
                  Add first address
                </button>
              </div>
            )
          ) : (
            <div className="space-y-3">
              {savedAddresses.map((addr) => (
                <div
                  key={addr.id}
                  className={`rounded-xl border p-4 space-y-2 ${
                    addr.isDefault
                      ? 'border-brand-green bg-brand-green-soft/35'
                      : 'border-brand-border bg-brand-cream/40'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-display font-bold text-sm text-brand-ink">
                        {addr.label}
                      </span>
                      {addr.isDefault && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-brand-green text-white text-[10px] font-bold">
                          <Check className="w-2.5 h-2.5" />
                          Default
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-1.5">
                      {!addr.isDefault && (
                        <button
                          type="button"
                          onClick={() => setDefaultAddress(addr.id)}
                          title="Set as default"
                          className="inline-flex items-center gap-1 px-2 py-1 rounded border border-brand-border bg-brand-surface text-[11px] font-semibold text-brand-ink hover:border-brand-green cursor-pointer"
                        >
                          <Star className="w-3 h-3 text-brand-green" />
                          Set default
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => openEditAddressForm(addr)}
                        aria-label={`Edit ${addr.label}`}
                        className="p-1.5 rounded border border-brand-border bg-brand-surface text-brand-ink hover:border-brand-green cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteAddress(addr.id)}
                        aria-label={`Delete ${addr.label}`}
                        className="p-1.5 rounded border border-brand-border bg-brand-surface text-brand-muted hover:text-brand-orange cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <p className="text-xs font-medium text-brand-ink">
                    {addr.recipientName} · <span className="tabular-nums">{addr.phone}</span>
                  </p>
                  <p className="text-xs text-brand-muted flex items-start gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-brand-green shrink-0 mt-0.5" />
                    <span>
                      <strong className="text-brand-ink">{addr.location}:</strong> {addr.address}
                    </span>
                  </p>
                  {addr.instructions && (
                    <p className="text-[11px] text-brand-muted">Note: {addr.instructions}</p>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
