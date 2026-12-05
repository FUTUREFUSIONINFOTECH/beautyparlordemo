import React, {useMemo, useState} from 'react';
import {
  Bell,
  Check,
  ChevronRight,
  CreditCard,
  Droplets,
  Edit3,
  Heart,
  Home,
  KeyRound,
  LifeBuoy,
  LogIn,
  MapPin,
  Minus,
  Package,
  Palette,
  Plus,
  RotateCcw,
  Scissors,
  Search,
  ShoppingBag,
  SlidersHorizontal,
  Sparkles,
  Star,
  Store,
  Tag,
  Trash2,
  Truck,
  User,
  Wand2,
  X,
} from 'lucide-react';
import {useEcosystem} from '../context/EcosystemContext';
import {ORDER_TRACKING_STEPS, type DeviceMode, type Order, type PaymentMethod, type Product} from '../types';
import {ProductVisual} from './ProductVisual';

type CustomerTab = 'home' | 'shop' | 'wishlist' | 'orders' | 'profile';
type HomeShowcaseTab = 'featured' | 'trending' | 'popular' | 'latest' | 'offers';
type SortOption = 'featured' | 'price_asc' | 'price_desc' | 'rating' | 'discount';

const PAYMENT_OPTIONS: PaymentMethod[] = [
  'Google Pay',
  'PhonePe',
  'UPI',
  'Credit Card',
  'Debit Card',
  'Net Banking',
  'Cash on Delivery',
];

function getCategoryIcon(name: string) {
  const lower = name.toLowerCase();
  if (lower.includes('skin') || lower.includes('face') || lower.includes('body')) return Droplets;
  if (lower.includes('hair')) return Scissors;
  if (lower.includes('bridal') || lower.includes('makeup')) return Palette;
  if (lower.includes('tool') || lower.includes('accessor')) return Wand2;
  return Sparkles;
}

export function CustomerPortal({mode}: {mode: DeviceMode}) {
  const {
    state,
    activeCustomerId,
    setActiveCustomerId,
    cart,
    addToCart,
    updateCartQty,
    removeFromCart,
    wishlist,
    toggleWishlist,
    recentlyViewed,
    recordViewed,
    placeOrder,
    updateOrderStatus,
    apiPost,
    apiPatch,
    notify,
  } = useEcosystem();

  const [tab, setTab] = useState<CustomerTab>('home');
  const [selectedTrackingOrderId, setSelectedTrackingOrderId] = useState<string | null>(null);
  const [homeFeedTab, setHomeFeedTab] = useState<HomeShowcaseTab>('featured');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedSubcategory, setSelectedSubcategory] = useState('All');
  const [selectedSellerFilter, setSelectedSellerFilter] = useState('All');
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [inStockOnly, setInStockOnly] = useState(false);

  // PDP State
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [pdpActiveImage, setPdpActiveImage] = useState<string>('');
  const [selectedVariant, setSelectedVariant] = useState<string>('');
  const [pdpQty, setPdpQty] = useState(1);
  const [pincodeInput, setPincodeInput] = useState('600028');
  const [pincodeResult, setPincodeResult] = useState<string>('Express delivery available in 24 hrs · COD Eligible');
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');

  // Cart & Checkout
  const [cartOpen, setCartOpen] = useState(false);
  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<string>('');
  const [selectedAddressId, setSelectedAddressId] = useState<string>('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('Google Pay');
  const [placingOrder, setPlacingOrder] = useState(false);

  // Modals: Return, Address, Auth/Register/Forgot, Edit Profile, Notifications
  const [returnOrder, setReturnOrder] = useState<Order | null>(null);
  const [returnType, setReturnType] = useState<'Return' | 'Exchange'>('Return');
  const [selectedReturnProductId, setSelectedReturnProductId] = useState('');
  const [returnReason, setReturnReason] = useState('Damaged packaging / seal broken');
  const [returnProofName, setReturnProofName] = useState('photo_proof_seal.jpg');

  const [showAddressForm, setShowAddressForm] = useState(false);
  const [editingAddressId, setEditingAddressId] = useState<string | null>(null);
  const [newAddrLine, setNewAddrLine] = useState('');
  const [newAddrCity, setNewAddrCity] = useState('Chennai');
  const [newAddrPin, setNewAddrPin] = useState('600004');
  const [newAddrLabel, setNewAddrLabel] = useState('Work');

  const [authModal, setAuthModal] = useState<'none' | 'register' | 'login' | 'forgot'>('none');
  const [regName, setRegName] = useState('');
  const [regMobile, setRegMobile] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState('4812');
  const [loginIdentifier, setLoginIdentifier] = useState('keerthana@example.in');

  const [editingProfile, setEditingProfile] = useState(false);
  const [profName, setProfName] = useState('');
  const [profMobile, setProfMobile] = useState('');
  const [profEmail, setProfEmail] = useState('');

  const [showNotifPanel, setShowNotifPanel] = useState(false);
  const [ticketSubject, setTicketSubject] = useState('');
  const [ticketMessage, setTicketMessage] = useState('');

  const isMobile = mode === 'mobile';

  const customer = useMemo(() => {
    if (!state) return null;
    return state.customers.find((c) => c.id === activeCustomerId) || state.customers[0];
  }, [state, activeCustomerId]);

  const enabledCategories = useMemo(() => {
    if (!state) return [];
    return state.categories.filter((c) => c.enabled);
  }, [state]);

  const approvedProducts = useMemo(() => {
    if (!state) return [];
    const enabledCatSet = new Set(enabledCategories.map((c) => c.name));
    return state.products.filter(
      (p) => p.approvalStatus === 'approved' && p.active && enabledCatSet.has(p.category),
    );
  }, [state, enabledCategories]);

  const homeShowcaseProducts = useMemo(() => {
    if (homeFeedTab === 'featured') return approvedProducts.filter((p) => p.featured);
    if (homeFeedTab === 'trending') return approvedProducts.filter((p) => p.trending);
    if (homeFeedTab === 'popular') return approvedProducts.filter((p) => p.popular);
    if (homeFeedTab === 'latest') return approvedProducts.filter((p) => p.latest || true).slice(0, 6);
    if (homeFeedTab === 'offers') {
      return [...approvedProducts].sort(
        (a, b) => (b.price - b.discountPrice) / b.price - (a.price - a.discountPrice) / a.price,
      );
    }
    return approvedProducts;
  }, [approvedProducts, homeFeedTab]);

  const activeCategoryObj = useMemo(
    () => enabledCategories.find((c) => c.name === selectedCategory),
    [enabledCategories, selectedCategory],
  );

  const filteredProducts = useMemo(() => {
    const list = approvedProducts.filter((p) => {
      const matchesCat = selectedCategory === 'All' || p.category === selectedCategory;
      const matchesSub = selectedSubcategory === 'All' || p.subcategory === selectedSubcategory;
      const matchesSeller = selectedSellerFilter === 'All' || p.sellerId === selectedSellerFilter;
      const matchesStock = !inStockOnly || p.stock > 0;
      const q = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.subcategory.toLowerCase().includes(q) ||
        p.sellerName.toLowerCase().includes(q);
      return matchesCat && matchesSub && matchesSeller && matchesStock && matchesSearch;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'price_asc') return a.discountPrice - b.discountPrice;
      if (sortBy === 'price_desc') return b.discountPrice - a.discountPrice;
      if (sortBy === 'rating') return b.rating - a.rating;
      if (sortBy === 'discount') {
        return (b.price - b.discountPrice) / b.price - (a.price - a.discountPrice) / a.price;
      }
      return Number(b.featured) - Number(a.featured);
    });
  }, [approvedProducts, selectedCategory, selectedSubcategory, selectedSellerFilter, inStockOnly, searchQuery, sortBy]);

  const cartDetails = useMemo(() => {
    const items = cart
      .map((ci) => {
        const prod = approvedProducts.find((p) => p.id === ci.productId);
        return prod ? {...ci, product: prod, lineTotal: prod.discountPrice * ci.quantity} : null;
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);

    const subtotal = items.reduce((sum, i) => sum + i.lineTotal, 0);
    let discount = 0;
    if (appliedCoupon && state) {
      const cpn = state.coupons.find(
        (c) => c.code.toUpperCase() === appliedCoupon.toUpperCase() && c.active,
      );
      if (cpn && subtotal >= cpn.minOrderValue) {
        discount = cpn.type === 'percentage' ? Math.round((subtotal * cpn.value) / 100) : cpn.value;
      }
    }
    const afterDiscount = Math.max(0, subtotal - discount);
    const threshold = state?.settings.freeDeliveryThreshold ?? 1499;
    const stdFee = state?.settings.standardDeliveryFee ?? 60;
    const deliveryCharge = items.length === 0 || afterDiscount >= threshold ? 0 : stdFee;
    const total = afterDiscount + deliveryCharge;
    const count = items.reduce((sum, i) => sum + i.quantity, 0);
    return {items, subtotal, discount, deliveryCharge, total, count};
  }, [cart, approvedProducts, appliedCoupon, state]);

  if (!state || !customer) return null;

  const customerOrders = state.orders.filter((o) => o.customerId === customer.id);
  const customerReturns = state.returns.filter((r) => r.customerId === customer.id);
  const customerNotifications = state.notifications.filter((n) => n.recipientRole === 'customer');
  const unreadCount = customerNotifications.filter((n) => !n.read).length;
  const activeBanner = state.banners.find((b) => b.active) || state.banners[0];
  const defaultAddress =
    customer.addresses.find((a) => a.id === selectedAddressId) ||
    customer.addresses.find((a) => a.isDefault) ||
    customer.addresses[0];

  const openProduct = (prod: Product) => {
    recordViewed(prod.id);
    setSelectedProduct(prod);
    setPdpActiveImage(prod.imageUrl);
    setSelectedVariant(prod.variants?.[0] || '');
    setPdpQty(1);
    setReviewComment('');
  };

  const selectCategoryAndBrowse = (catName: string) => {
    setSelectedCategory(catName);
    setSelectedSubcategory('All');
    setTab('shop');
  };

  const handleApplyCoupon = (codeOverride?: string) => {
    const code = (codeOverride ?? couponInput).trim().toUpperCase();
    if (!code) return;
    const found = state.coupons.find((c) => c.code === code && c.active);
    if (!found) {
      notify('Invalid or inactive coupon code. Try GLOW15 or BRIDAL500.', 'error');
      return;
    }
    if (cartDetails.subtotal < found.minOrderValue) {
      notify(`Add ₹${found.minOrderValue - cartDetails.subtotal} more to unlock ${found.code}.`, 'error');
      return;
    }
    setCouponInput(found.code);
    setAppliedCoupon(found.code);
    notify(`Coupon ${found.code} applied to your bag`, 'success');
  };

  const handlePlaceOrder = async () => {
    if (!defaultAddress) {
      notify('Please add a delivery address first.', 'error');
      return;
    }
    setPlacingOrder(true);
    const ok = await placeOrder({
      customerId: customer.id,
      addressId: defaultAddress.id,
      items: cart,
      paymentMethod,
      couponCode: appliedCoupon || undefined,
    });
    setPlacingOrder(false);
    if (ok) {
      setCartOpen(false);
      setAppliedCoupon('');
      setCouponInput('');
      setTab('orders');
    }
  };

  const handleSaveAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAddrLine.trim()) return;
    if (editingAddressId) {
      const res = await apiPatch(`/api/customers/${customer.id}/addresses/${editingAddressId}`, {
        label: newAddrLabel,
        line1: newAddrLine,
        city: newAddrCity,
        postalCode: newAddrPin,
      });
      if (res) {
        setEditingAddressId(null);
        setShowAddressForm(false);
        setNewAddrLine('');
        notify('Address updated', 'success');
      }
    } else {
      const res = await apiPost<{address: {id: string}}>(`/api/customers/${customer.id}/addresses`, {
        label: newAddrLabel,
        recipientName: customer.name,
        phone: customer.mobile,
        line1: newAddrLine,
        city: newAddrCity,
        postalCode: newAddrPin,
      });
      if (res) {
        setSelectedAddressId(res.address.id);
        setNewAddrLine('');
        setShowAddressForm(false);
        notify('Delivery address saved', 'success');
      }
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await apiPatch(`/api/customers/${customer.id}/profile`, {
      name: profName || customer.name,
      mobile: profMobile || customer.mobile,
      email: profEmail || customer.email,
    });
    if (res) {
      setEditingProfile(false);
      notify('Profile updated', 'success');
    }
  };

  const handleRegisterCustomer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!otpSent) {
      setOtpSent(true);
      notify('OTP 4812 sent to mobile number', 'info');
      return;
    }
    if (otpCode !== '4812') {
      notify('Enter demo OTP 4812 to verify mobile', 'error');
      return;
    }
    const res = await apiPost<{customer: {id: string}}>('/api/customers/register', {
      name: regName,
      mobile: regMobile,
      email: regEmail,
    });
    if (res) {
      setActiveCustomerId(res.customer.id);
      setAuthModal('none');
      setOtpSent(false);
      setRegName('');
      setRegMobile('');
      setRegEmail('');
      notify('Mobile verified & customer profile created', 'success');
    }
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const match = state.customers.find(
      (c) =>
        c.email.toLowerCase() === loginIdentifier.trim().toLowerCase() ||
        c.mobile.includes(loginIdentifier.trim()),
    );
    if (!match) {
      notify('No matching account found. Try keerthana@example.in', 'error');
      return;
    }
    setActiveCustomerId(match.id);
    setAuthModal('none');
    notify(`Signed in as ${match.name}`, 'success');
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProduct || !reviewComment.trim()) return;
    const res = await apiPost<{product: Product}>(`/api/products/${selectedProduct.id}/reviews`, {
      customerName: customer.name,
      rating: reviewRating,
      comment: reviewComment,
    });
    if (res) {
      setSelectedProduct(res.product);
      setReviewComment('');
      notify('Thank you — review published', 'success');
    }
  };

  const handleSubmitReturn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!returnOrder) return;
    const item = returnOrder.items.find((entry) => entry.productId === selectedReturnProductId) || returnOrder.items[0];
    if (!item) return;
    const res = await apiPost('/api/returns', {
      orderId: returnOrder.id,
      productId: item.productId,
      requestType: returnType,
      reason: returnReason,
      proofImageUrl: item.imageUrl,
    });
    if (res) {
      setReturnOrder(null);
      notify(`${returnType} request submitted to Seller & Super Admin`, 'success');
    }
  };

  const handleSubmitTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ticketSubject.trim() || !ticketMessage.trim()) return;
    const res = await apiPost('/api/support', {
      customerId: customer.id,
      customerName: customer.name,
      subject: ticketSubject,
      message: ticketMessage,
    });
    if (res) {
      setTicketSubject('');
      setTicketMessage('');
      notify('Support ticket logged with Concierge', 'success');
    }
  };

  const renderProductCard = (prod: Product) => {
    const isSaved = wishlist.includes(prod.id);
    const outOfStock = prod.stock <= 0;
    const discountPct = Math.round(((prod.price - prod.discountPrice) / prod.price) * 100);

    return (
      <article
        key={prod.id}
        className="group bg-white border border-[#E7E2DC] rounded-xl overflow-hidden flex flex-col transition-transform duration-200 hover:-translate-y-0.5 hover:shadow-md"
      >
        <div
          onClick={() => openProduct(prod)}
          className="relative aspect-[4/3] bg-[#F4F0EB] overflow-hidden cursor-pointer"
        >
          <ProductVisual
            imageUrl={prod.imageUrl}
            name={prod.name}
            brand={prod.brand}
            category={prod.category}
            className="w-full h-full transition-transform duration-300 group-hover:scale-[1.03]"
          />
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              toggleWishlist(prod.id);
            }}
            aria-label={isSaved ? 'Remove from wishlist' : 'Save to wishlist'}
            className="absolute top-2.5 right-2.5 w-9 h-9 rounded-full bg-white/90 backdrop-blur-sm flex items-center justify-center text-[#1C1917] hover:text-[#9D174D] transition-colors cursor-pointer"
          >
            <Heart className={`w-4 h-4 ${isSaved ? 'fill-[#9D174D] text-[#9D174D]' : ''}`} />
          </button>
        </div>

        <div className="p-3.5 flex-1 flex flex-col justify-between">
          <div>
            <p className="text-[11px] uppercase tracking-[0.08em] text-[#78716C] truncate">
              {prod.brand} · {prod.category}
            </p>
            <h3
              onClick={() => openProduct(prod)}
              className="mt-1 text-sm font-semibold text-[#1C1917] leading-snug line-clamp-2 cursor-pointer hover:text-[#881337]"
            >
              {prod.name}
            </h3>
            <p className="mt-1.5 text-[11px] text-[#57534E] leading-relaxed line-clamp-2">
              {prod.description}
            </p>
            <p className="mt-1.5 text-xs text-[#78716C] truncate">
              {prod.sellerName} · ★ {prod.rating.toFixed(1)}
              {discountPct > 0 ? ` · ${discountPct}% Off` : ''}
            </p>
          </div>

          <div className="mt-3 pt-2.5 border-t border-[#F1ECE6] flex items-center justify-between gap-2">
            <div className="flex items-baseline gap-1.5 tabular-nums">
              <span className="text-sm font-semibold text-[#1C1917]">
                ₹{prod.discountPrice.toLocaleString('en-IN')}
              </span>
              {prod.discountPrice < prod.price && (
                <span className="text-xs text-[#A8A29E] line-through">
                  ₹{prod.price.toLocaleString('en-IN')}
                </span>
              )}
            </div>
            <button
              type="button"
              disabled={outOfStock}
              onClick={() => addToCart(prod.id, 1)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                outOfStock
                  ? 'bg-[#F5F2EE] text-[#A8A29E] cursor-not-allowed'
                  : 'bg-[#1C1917] text-white hover:bg-[#881337]'
              }`}
            >
              {outOfStock ? 'Sold Out' : 'Add to Bag'}
            </button>
          </div>
        </div>
      </article>
    );
  };

  return (
    <div
      className={`min-h-full w-full min-w-0 bg-[#FAF8F6] text-[#1C1917] flex flex-col ${
        isMobile ? 'pb-16 overflow-y-auto device-scroll h-full' : ''
      }`}
    >
      {/* TOP NAVIGATION */}
      {isMobile ? (
        <header className="sticky top-0 z-20 h-13 px-4 bg-[#FAF8F6]/95 backdrop-blur-md border-b border-[#E7E2DC] flex items-center justify-between shrink-0">
          <button
            type="button"
            onClick={() => setTab('home')}
            className="font-serif text-lg font-semibold tracking-tight text-[#1C1917] whitespace-nowrap cursor-pointer"
          >
            Velvet & Bloom
          </button>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setTab('wishlist')}
              aria-label="Wishlist"
              className="relative min-w-[38px] min-h-[38px] flex items-center justify-center rounded-lg text-[#44403C] hover:bg-black/5 cursor-pointer"
            >
              <Heart className="w-4 h-4" />
              {wishlist.length > 0 && (
                <span className="absolute top-1.5 right-1 text-[9px] font-bold text-[#881337] tabular-nums">
                  {wishlist.length}
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={() => setShowNotifPanel(!showNotifPanel)}
              aria-label="Notifications"
              className="relative min-w-[38px] min-h-[38px] flex items-center justify-center rounded-lg text-[#44403C] hover:bg-black/5 cursor-pointer"
            >
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && (
                <span className="absolute top-1.5 right-1.5 text-[9px] font-bold text-[#9D174D]">
                  {unreadCount}
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={() => setCartOpen(true)}
              aria-label="Open Shopping Bag"
              className="relative min-w-[38px] min-h-[38px] flex items-center justify-center rounded-lg text-[#1C1917] hover:bg-black/5 cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4" />
              {cartDetails.count > 0 && (
                <span className="ml-0.5 text-xs font-semibold tabular-nums text-[#881337]">
                  {cartDetails.count}
                </span>
              )}
            </button>
          </div>
        </header>
      ) : (
        /* Strict 3-Zone Desktop Top Bar Contract */
        <header className="sticky top-0 z-20 bg-white/95 backdrop-blur-md border-b border-[#E7E2DC] px-8 py-3.5 flex items-center justify-between gap-8">
          <button
            type="button"
            onClick={() => setTab('home')}
            className="font-serif text-xl font-semibold tracking-tight text-[#1C1917] whitespace-nowrap shrink-0 cursor-pointer"
          >
            Velvet & Bloom
          </button>

          <nav className="flex items-center gap-7 text-sm font-medium text-[#57534E]">
            {(
              [
                ['home', 'Home'],
                ['shop', 'All Categories'],
                ['wishlist', `Wishlist (${wishlist.length})`],
                ['orders', `My Orders (${customerOrders.length})`],
                ['profile', 'Account'],
              ] as Array<[CustomerTab, string]>
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setTab(key)}
                className={`whitespace-nowrap shrink-0 pb-0.5 transition-colors cursor-pointer ${
                  tab === key
                    ? 'text-[#881337] border-b border-[#881337]'
                    : 'hover:text-[#1C1917]'
                }`}
              >
                {label}
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setCartOpen(true)}
              className="px-4 py-2 rounded-lg bg-[#1C1917] hover:bg-[#881337] text-white text-xs font-medium flex items-center gap-2 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span>Bag ({cartDetails.count})</span>
            </button>
          </div>
        </header>
      )}

      {/* MAIN CONTENT */}
      <main
        className={`flex-1 w-full min-w-0 mx-auto ${
          isMobile ? 'px-3 py-4 space-y-6 sm:px-4' : 'max-w-[1220px] px-8 py-7 space-y-9'
        }`}
      >
        {/* Notifications Drawer */}
        {showNotifPanel && (
          <div className="bg-white border border-[#E7E2DC] rounded-xl p-4 shadow-lg space-y-2.5">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-semibold">Notifications ({unreadCount} unread)</h4>
              <button
                type="button"
                onClick={() => {
                  apiPost('/api/notifications/read', {role: 'customer'});
                  setShowNotifPanel(false);
                }}
                className="text-xs text-[#881337] hover:underline cursor-pointer"
              >
                Mark all read
              </button>
            </div>
            {customerNotifications.slice(0, 5).map((n) => (
              <div key={n.id} className="text-xs border-t border-[#F4F0EB] pt-2">
                <p className="font-medium text-[#1C1917]">{n.title}</p>
                <p className="text-[#78716C] mt-0.5">{n.message}</p>
              </div>
            ))}
          </div>
        )}

        {/* HOME VIEW */}
        {tab === 'home' && (
          <>
            {/* Quick Storefront Search & Offer Bar */}
            <div className={`flex ${isMobile ? 'flex-col gap-2.5' : 'items-center justify-between gap-4'}`}>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setTab('shop');
                }}
                className="relative flex-1 max-w-xl"
              >
                <Search className="w-4 h-4 text-[#78716C] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search skincare, bridal kits, hair elixirs, beauty tools..."
                  className="w-full pl-10 pr-20 py-2.5 bg-white border border-[#D6CFC7] rounded-xl text-xs focus:outline-none focus:border-[#881337]"
                />
                <button
                  type="submit"
                  className="absolute right-1.5 top-1/2 -translate-y-1/2 px-3 py-1.5 rounded-lg bg-[#1C1917] text-white text-[11px] font-medium cursor-pointer"
                >
                  Search
                </button>
              </form>

              {!isMobile && (
                <div className="flex items-center gap-3 text-xs text-[#57534E]">
                  <button
                    type="button"
                    onClick={() => setShowNotifPanel(!showNotifPanel)}
                    className="flex items-center gap-1.5 hover:text-[#1C1917] cursor-pointer"
                  >
                    <Bell className="w-3.5 h-3.5 text-[#881337]" />
                    <span>Updates ({unreadCount})</span>
                  </button>
                  <span aria-hidden="true">·</span>
                  <button
                    type="button"
                    onClick={() => setAuthModal('login')}
                    className="flex items-center gap-1.5 hover:text-[#1C1917] cursor-pointer"
                  >
                    <User className="w-3.5 h-3.5" />
                    <span>{customer.name.split(' ')[0]}</span>
                  </button>
                </div>
              )}
            </div>

            {/* Editorial Storefront Hero */}
            <section
              className={`bg-white border border-[#E7E2DC] rounded-2xl overflow-hidden grid ${
                isMobile ? 'grid-cols-1' : 'grid-cols-12 items-stretch'
              }`}
            >
              <div className={`${isMobile ? 'p-5' : 'col-span-5 p-8'} flex flex-col justify-center`}>
                <p className="text-xs uppercase tracking-[0.14em] text-[#881337] font-medium">
                  Verified Parlour Collective · {activeBanner?.displayPeriod || '2026'}
                </p>
                <h1
                  className={`font-serif font-semibold text-[#1C1917] mt-2 leading-[1.12] [text-wrap:balance] ${
                    isMobile ? 'text-2xl' : 'text-4xl'
                  }`}
                >
                  {activeBanner?.title || 'Atelier Botanical Edit'}
                </h1>
                <p className="mt-2.5 text-sm text-[#57534E] leading-relaxed">
                  {activeBanner?.subtitle ||
                    'Curated salon formulations & bridal essentials delivered direct from verified beauty parlours.'}
                </p>
                <div className="mt-5 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setTab('shop')}
                    className="px-5 py-2.5 rounded-lg bg-[#881337] hover:bg-[#9D174D] text-white text-xs font-medium whitespace-nowrap transition-colors cursor-pointer"
                  >
                    {activeBanner?.ctaLabel || 'Shop All Categories'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setTab('orders')}
                    className="px-4 py-2.5 rounded-lg border border-[#D6CFC7] text-xs font-medium text-[#1C1917] hover:bg-[#FAF8F6] whitespace-nowrap cursor-pointer"
                  >
                    Track My Orders
                  </button>
                </div>
              </div>
              <div className={`${isMobile ? 'h-44' : 'col-span-7 min-h-[320px]'} relative bg-[#EFEAE4]`}>
                <ProductVisual
                  imageUrl={activeBanner?.imageUrl}
                  name="Velvet & Bloom Luxury Beauty Editorial"
                  className="w-full h-full"
                />
              </div>
            </section>

            {/* ALL 10 SHOPPING CATEGORIES GRID */}
            <section className="space-y-3.5">
              <div className="flex items-end justify-between gap-4">
                <div>
                  <h2 className={`font-serif font-semibold text-[#1C1917] ${isMobile ? 'text-xl' : 'text-2xl'}`}>
                    Shop by Category
                  </h2>
                  <p className="text-xs text-[#78716C] mt-0.5">
                    Explore all {enabledCategories.length} beauty & salon product categories
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCategory('All');
                    setSelectedSubcategory('All');
                    setTab('shop');
                  }}
                  className="text-xs font-medium text-[#881337] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Browse Full Catalog
                </button>
              </div>

              <div
                className={`grid gap-2.5 ${
                  isMobile ? 'grid-cols-2' : 'grid-cols-5 gap-3.5'
                }`}
              >
                {enabledCategories.map((cat) => {
                  const Icon = getCategoryIcon(cat.name);
                  const count = approvedProducts.filter((p) => p.category === cat.name).length;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => selectCategoryAndBrowse(cat.name)}
                      className="p-3.5 bg-white border border-[#E7E2DC] rounded-xl text-left hover:border-[#881337] hover:shadow-xs transition-all flex flex-col justify-between gap-2 cursor-pointer group"
                    >
                      <div className="flex items-center justify-between">
                        <div className="w-8 h-8 rounded-lg bg-[#FAF8F6] border border-[#EFEAE4] flex items-center justify-center text-[#881337] group-hover:bg-[#881337] group-hover:text-white transition-colors">
                          <Icon className="w-4 h-4" />
                        </div>
                        <span className="text-[11px] font-mono tabular-nums text-[#78716C]">
                          {count} items
                        </span>
                      </div>
                      <div>
                        <p className="text-xs font-semibold text-[#1C1917] leading-snug">{cat.name}</p>
                        <p className="text-[10px] text-[#78716C] truncate mt-0.5">
                          {cat.subcategories.join(' · ')}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* FEATURED / TRENDING / POPULAR / LATEST / SPECIAL OFFERS TABS */}
            <section className="space-y-4">
              <div className={`flex ${isMobile ? 'flex-col gap-3' : 'items-center justify-between gap-4'}`}>
                <div>
                  <h2 className={`font-serif font-semibold text-[#1C1917] ${isMobile ? 'text-xl' : 'text-2xl'}`}>
                    Curated Beauty Showcase
                  </h2>
                  <p className="text-xs text-[#78716C] mt-0.5">
                    Free express delivery above ₹{state.settings.freeDeliveryThreshold}
                  </p>
                </div>

                <div className="flex items-center gap-1 bg-[#EFEAE4] p-1 rounded-xl overflow-x-auto">
                  {(
                    [
                      ['featured', 'Featured'],
                      ['trending', 'Trending'],
                      ['popular', 'Popular'],
                      ['latest', 'Latest'],
                      ['offers', 'Special Offers'],
                    ] as Array<[HomeShowcaseTab, string]>
                  ).map(([key, label]) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setHomeFeedTab(key)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                        homeFeedTab === key
                          ? 'bg-white text-[#1C1917] shadow-xs'
                          : 'text-[#57534E] hover:text-[#1C1917]'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              <div className={`grid gap-4 ${isMobile ? 'grid-cols-1' : 'grid-cols-3 gap-6'}`}>
                {homeShowcaseProducts.slice(0, 6).map(renderProductCard)}
              </div>
            </section>

            {/* SPECIAL OFFERS & ACTIVE COUPONS */}
            <section className="bg-white border border-[#E7E2DC] rounded-2xl p-5 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Tag className="w-4 h-4 text-[#881337]" />
                  <h3 className="font-serif text-lg font-semibold text-[#1C1917]">
                    Special Offers & Promo Codes
                  </h3>
                </div>
                <span className="text-xs text-[#78716C]">Apply at checkout</span>
              </div>
              <div className={`grid gap-3 ${isMobile ? 'grid-cols-1' : 'grid-cols-2'}`}>
                {state.coupons
                  .filter((c) => c.active)
                  .map((cpn) => (
                    <div
                      key={cpn.id}
                      className="p-3.5 bg-[#FAF8F6] border border-[#E7E2DC] rounded-xl flex items-center justify-between gap-3"
                    >
                      <div>
                        <p className="font-mono text-sm font-semibold text-[#881337]">{cpn.code}</p>
                        <p className="text-xs text-[#57534E] mt-0.5">
                          {cpn.type === 'percentage' ? `${cpn.value}% off` : `₹${cpn.value} instant discount`} · Min order ₹{cpn.minOrderValue}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setCartOpen(true);
                          handleApplyCoupon(cpn.code);
                        }}
                        className="px-3 py-1.5 rounded-lg bg-[#1C1917] text-white text-xs font-medium whitespace-nowrap cursor-pointer"
                      >
                        Apply Code
                      </button>
                    </div>
                  ))}
              </div>
            </section>

            {/* SHOP BY VERIFIED BEAUTY PARLOUR + RECENTLY VIEWED */}
            <section className={`grid gap-6 ${isMobile ? 'grid-cols-1' : 'grid-cols-12'}`}>
              <div className={`${isMobile ? '' : 'col-span-5'} space-y-3`}>
                <h3 className="text-sm font-semibold text-[#1C1917]">Verified Beauty Parlours</h3>
                <div className="space-y-2.5">
                  {state.sellers
                    .filter((s) => s.status === 'approved')
                    .map((s) => (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => {
                          setSelectedSellerFilter(s.id);
                          setSelectedCategory('All');
                          setTab('shop');
                        }}
                        className="w-full p-3.5 bg-white border border-[#E7E2DC] rounded-xl text-left hover:border-[#881337] flex items-center justify-between gap-3 cursor-pointer"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-10 h-10 rounded-full overflow-hidden border border-[#E7E2DC] bg-[#F4F0EB] shrink-0">
                            <ProductVisual
                              imageUrl={s.logoUrl}
                              name={s.parlourName}
                              className="w-full h-full"
                            />
                          </div>
                          <div className="min-w-0">
                            <p className="text-xs font-semibold text-[#1C1917] truncate">{s.parlourName}</p>
                            <p className="text-[11px] text-[#78716C] mt-0.5 truncate">
                              {s.city} · ★ {s.rating} · Direct Salon Dispatch
                            </p>
                          </div>
                        </div>
                        <ChevronRight className="w-4 h-4 text-[#78716C] shrink-0" />
                      </button>
                    ))}
                </div>
              </div>

              <div className={`${isMobile ? '' : 'col-span-7'} space-y-3`}>
                <h3 className="text-sm font-semibold text-[#1C1917]">Recently Viewed Products</h3>
                <div className={`grid gap-3 ${isMobile ? 'grid-cols-1' : 'grid-cols-2'}`}>
                  {recentlyViewed
                    .map((id) => approvedProducts.find((p) => p.id === id))
                    .filter((p): p is Product => Boolean(p))
                    .slice(0, 4)
                    .map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => openProduct(p)}
                        className="flex items-center gap-3 p-2.5 bg-white border border-[#E7E2DC] rounded-xl text-left hover:border-[#881337]/40 transition-colors cursor-pointer"
                      >
                        <div className="w-14 h-14 rounded-lg overflow-hidden shrink-0 bg-[#F4F0EB]">
                          <ProductVisual imageUrl={p.imageUrl} name={p.name} className="w-full h-full" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-semibold text-[#1C1917] truncate">{p.name}</p>
                          <p className="text-[11px] text-[#78716C] truncate">{p.category}</p>
                          <p className="text-xs font-medium tabular-nums text-[#881337] mt-0.5">
                            ₹{p.discountPrice.toLocaleString('en-IN')}
                          </p>
                        </div>
                      </button>
                    ))}
                </div>
              </div>
            </section>
          </>
        )}

        {/* SHOP / COMPLETE CATALOG VIEW */}
        {tab === 'shop' && (
          <section className="space-y-5">
            <div className={`flex ${isMobile ? 'flex-col gap-3' : 'items-end justify-between gap-6'}`}>
              <div>
                <h2 className="font-serif text-2xl font-semibold text-[#1C1917]">
                  {selectedCategory === 'All' ? 'All Beauty Categories' : selectedCategory}
                </h2>
                <p className="text-xs text-[#78716C] mt-0.5">
                  Showing {filteredProducts.length} verified salon products
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2.5">
                <div className="relative w-full sm:w-64">
                  <Search className="w-4 h-4 text-[#78716C] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search products, brands..."
                    className="w-full pl-9 pr-3 py-2 bg-white border border-[#D6CFC7] rounded-lg text-xs focus:outline-none focus:border-[#881337]"
                  />
                </div>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortOption)}
                  aria-label="Sort products"
                  className="px-3 py-2 bg-white border border-[#D6CFC7] rounded-lg text-xs"
                >
                  <option value="featured">Sort: Featured</option>
                  <option value="price_asc">Price: Low to High</option>
                  <option value="price_desc">Price: High to Low</option>
                  <option value="rating">Highest Rated</option>
                  <option value="discount">Biggest Discount</option>
                </select>
              </div>
            </div>

            {/* Category Filter Strip (All 10 Categories) */}
            <div className="flex items-center gap-2 overflow-x-auto pb-1">
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory('All');
                  setSelectedSubcategory('All');
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  selectedCategory === 'All'
                    ? 'bg-[#1C1917] text-white'
                    : 'bg-white border border-[#E7E2DC] text-[#57534E] hover:text-[#1C1917]'
                }`}
              >
                All ({approvedProducts.length})
              </button>
              {enabledCategories.map((cat) => {
                const count = approvedProducts.filter((p) => p.category === cat.name).length;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => {
                      setSelectedCategory(cat.name);
                      setSelectedSubcategory('All');
                    }}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                      selectedCategory === cat.name
                        ? 'bg-[#1C1917] text-white'
                        : 'bg-white border border-[#E7E2DC] text-[#57534E] hover:text-[#1C1917]'
                    }`}
                  >
                    {cat.name} ({count})
                  </button>
                );
              })}
            </div>

            {/* Subcategory + Parlour + In-Stock Toolbar */}
            <div className="flex flex-wrap items-center justify-between gap-3 py-2.5 px-3.5 bg-white border border-[#E7E2DC] rounded-xl text-xs">
              <div className="flex flex-wrap items-center gap-2">
                <SlidersHorizontal className="w-3.5 h-3.5 text-[#78716C]" />
                {activeCategoryObj && (
                  <>
                    <button
                      type="button"
                      onClick={() => setSelectedSubcategory('All')}
                      className={`px-2.5 py-1 rounded-md cursor-pointer ${
                        selectedSubcategory === 'All'
                          ? 'bg-[#881337] text-white'
                          : 'bg-[#FAF8F6] text-[#57534E]'
                      }`}
                    >
                      All {activeCategoryObj.name}
                    </button>
                    {activeCategoryObj.subcategories.map((sub) => (
                      <button
                        key={sub}
                        type="button"
                        onClick={() => setSelectedSubcategory(sub)}
                        className={`px-2.5 py-1 rounded-md cursor-pointer ${
                          selectedSubcategory === sub
                            ? 'bg-[#881337] text-white'
                            : 'bg-[#FAF8F6] text-[#57534E]'
                        }`}
                      >
                        {sub}
                      </button>
                    ))}
                  </>
                )}

                <select
                  value={selectedSellerFilter}
                  onChange={(e) => setSelectedSellerFilter(e.target.value)}
                  className="px-2.5 py-1 bg-[#FAF8F6] border border-[#E7E2DC] rounded-md text-xs"
                >
                  <option value="All">All Parlours</option>
                  {state.sellers
                    .filter((s) => s.status === 'approved')
                    .map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.parlourName}
                      </option>
                    ))}
                </select>
              </div>

              <label className="flex items-center gap-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={inStockOnly}
                  onChange={(e) => setInStockOnly(e.target.checked)}
                  className="accent-[#881337]"
                />
                <span className="text-[#44403C]">In Stock Only</span>
              </label>
            </div>

            {filteredProducts.length === 0 ? (
              <div className="bg-white border border-[#E7E2DC] rounded-xl p-10 text-center space-y-2">
                <p className="text-sm font-medium text-[#1C1917]">No matching beauty products found</p>
                <p className="text-xs text-[#78716C]">Try clearing filters or switching categories.</p>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCategory('All');
                    setSelectedSubcategory('All');
                    setSelectedSellerFilter('All');
                    setSearchQuery('');
                    setInStockOnly(false);
                  }}
                  className="mt-2 px-4 py-2 rounded-lg bg-[#1C1917] text-white text-xs font-medium cursor-pointer"
                >
                  Reset Filters
                </button>
              </div>
            ) : (
              <div className={`grid gap-4 ${isMobile ? 'grid-cols-1' : 'grid-cols-3 gap-6'}`}>
                {filteredProducts.map(renderProductCard)}
              </div>
            )}
          </section>
        )}

        {/* WISHLIST VIEW */}
        {tab === 'wishlist' && (
          <section className="space-y-4">
            <h2 className="font-serif text-2xl font-semibold text-[#1C1917]">Saved Wishlist</h2>
            {wishlist.length === 0 ? (
              <div className="bg-white border border-[#E7E2DC] rounded-xl p-8 text-center">
                <p className="text-sm font-medium">Your wishlist is empty</p>
                <button
                  type="button"
                  onClick={() => setTab('shop')}
                  className="mt-3 px-4 py-2 rounded-lg bg-[#1C1917] text-white text-xs font-medium cursor-pointer"
                >
                  Browse Categories
                </button>
              </div>
            ) : (
              <div className={`grid gap-4 ${isMobile ? 'grid-cols-1' : 'grid-cols-3 gap-6'}`}>
                {wishlist
                  .map((id) => approvedProducts.find((p) => p.id === id))
                  .filter((p): p is Product => Boolean(p))
                  .map((p) => (
                    <div
                      key={p.id}
                      className="bg-white border border-[#E7E2DC] rounded-xl p-4 flex flex-col justify-between gap-3"
                    >
                      <div className="flex gap-3 cursor-pointer" onClick={() => openProduct(p)}>
                        <div className="w-20 h-20 rounded-lg overflow-hidden bg-[#F4F0EB] shrink-0">
                          <ProductVisual imageUrl={p.imageUrl} name={p.name} className="w-full h-full" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-[11px] text-[#78716C]">{p.brand} · {p.category}</p>
                          <p className="text-sm font-semibold text-[#1C1917] line-clamp-2">{p.name}</p>
                          <p className="text-sm font-semibold tabular-nums text-[#881337] mt-1">
                            ₹{p.discountPrice.toLocaleString('en-IN')}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 pt-2 border-t border-[#F1ECE6]">
                        <button
                          type="button"
                          onClick={() => {
                            addToCart(p.id, 1);
                            toggleWishlist(p.id);
                          }}
                          className="flex-1 py-2 rounded-lg bg-[#1C1917] text-white text-xs font-medium hover:bg-[#881337] cursor-pointer"
                        >
                          Move to Bag
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleWishlist(p.id)}
                          aria-label="Remove"
                          className="p-2 rounded-lg border border-[#E7E2DC] text-[#78716C] hover:text-[#DC2626] cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
              </div>
            )}
          </section>
        )}

        {/* MY ORDERS — SUMMARY LIST AND DEDICATED TRACKING DETAIL */}
        {tab === 'orders' && (
          <section className="space-y-5">
            {selectedTrackingOrderId ? (() => {
              const order = customerOrders.find((item) => item.id === selectedTrackingOrderId);
              if (!order) {
                return (
                  <div className="rounded-2xl border border-[#E7E2DC] bg-white p-6">
                    <button type="button" onClick={() => setSelectedTrackingOrderId(null)} className="text-sm font-semibold text-[#881337]">← Back to my orders</button>
                    <p className="mt-4 text-sm text-[#78716C]">This order could not be found.</p>
                  </div>
                );
              }
              const currentStepIndex = ORDER_TRACKING_STEPS.indexOf(order.status);
              const existingReturn = customerReturns.find((item) => item.orderId === order.id);
              return (
                <div className="space-y-4">
                  <button type="button" onClick={() => setSelectedTrackingOrderId(null)} className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-[#881337] hover:text-[#5F102D] cursor-pointer">
                    <ChevronRight className="w-4 h-4 rotate-180" /> Back to my orders
                  </button>
                  <div className="rounded-2xl border border-[#E7E2DC] bg-white p-3 sm:p-6 space-y-4 sm:space-y-5">
                    <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#F1ECE6] pb-4">
                      <div className="min-w-0">
                        <p className="text-[10px] uppercase tracking-[0.16em] text-[#881337] font-semibold">Order tracking</p>
                        <h2 className={`${isMobile ? "text-lg" : "text-2xl"} font-serif font-semibold mt-1 break-words`}>{order.id}</h2>
                        <p className="text-xs text-[#78716C] mt-1">Placed on {new Date(order.createdAt).toLocaleDateString('en-IN')}</p>
                      </div>
                      <span className="rounded-full bg-[#FCE7EF] px-3 py-1.5 text-xs font-semibold text-[#881337]">{order.status}</span>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="rounded-xl bg-[#FAF8F6] p-3"><p className="text-[10px] uppercase tracking-wider text-[#8B8580]">Order total</p><p className="mt-1 text-base font-bold">₹{order.totalAmount.toLocaleString('en-IN')}</p></div>
                      <div className="rounded-xl bg-[#FAF8F6] p-3"><p className="text-[10px] uppercase tracking-wider text-[#8B8580]">Payment</p><p className="mt-1 text-sm font-semibold break-words">{order.paymentMethod}</p><p className="text-[10px] text-[#78716C]">{order.paymentStatus}</p></div>
                    </div>

                    <section className="rounded-2xl border border-[#EFE7E1] bg-[#FCFAF8] p-4 sm:p-5 space-y-4">
                      <div className="flex items-center justify-between gap-2">
                        <div><h3 className={`${isMobile ? "text-sm" : "text-base"} font-semibold`}>Delivery journey</h3><p className="text-xs text-[#78716C] mt-0.5">Your order progress, step by step</p></div>
                        {order.status !== 'Cancelled' && <span className="rounded-full bg-[#FCE7EF] px-3 py-1 text-[10px] font-semibold text-[#881337]">{currentStepIndex >= 0 ? `${currentStepIndex + 1}/${ORDER_TRACKING_STEPS.length} completed` : 'Processing'}</span>}
                      </div>
                      {order.status === 'Cancelled' ? (
                        <p className="rounded-xl bg-white p-4 text-sm font-semibold text-red-700">This order has been cancelled.</p>
                      ) : (
                        <ol className="space-y-3">
                          {ORDER_TRACKING_STEPS.map((step, idx) => {
                            const done = currentStepIndex >= idx;
                            const current = currentStepIndex === idx;
                            return (
                              <li key={step} className={`relative flex items-start gap-3 rounded-xl border p-3 ${current ? 'border-[#881337] bg-white shadow-sm' : done ? 'border-[#E9D3DC] bg-white' : 'border-[#EEE9E4] bg-white/60'}`}>
                                <span className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${done ? 'bg-[#881337] text-white' : 'bg-[#EAE4DE] text-[#78716C]'}`}>{done ? <Check className="h-4 w-4" /> : idx + 1}</span>
                                <span className="min-w-0 flex-1"><span className={`block ${isMobile ? "text-xs" : "text-sm"} font-semibold leading-snug ${done ? 'text-[#1C1917]' : 'text-[#8B8580]'}`}>{step}</span><span className={`mt-1 block ${isMobile ? "text-[10px]" : "text-xs"} ${current ? 'font-semibold text-[#881337]' : done ? 'text-[#78716C]' : 'text-[#A8A29E]'}`}>{current ? 'Current stage' : done ? 'Completed' : 'Upcoming'}</span></span>
                                {current && <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-[#881337]" />}
                              </li>
                            );
                          })}
                        </ol>
                      )}
                    </section>

                    <section className="space-y-3">
                      <h3 className="font-semibold text-sm">Items in this order</h3>
                      {order.items.map((item) => (
                        <div key={item.productId} className="flex items-center gap-3 rounded-xl border border-[#F0EBE6] p-3">
                          <div className="h-11 w-11 sm:h-14 sm:w-14 shrink-0 overflow-hidden rounded-lg bg-[#F4F0EB]"><ProductVisual imageUrl={item.imageUrl} name={item.productName} className="h-full w-full" /></div>
                          <div className="min-w-0 flex-1"><p className={`${isMobile ? "text-xs" : "text-sm"} font-semibold`}>{item.productName}</p><p className="mt-0.5 text-xs text-[#78716C]">Qty {item.quantity} · {item.sellerName}</p></div>
                          <p className="shrink-0 text-sm font-semibold">₹{item.lineTotal.toLocaleString('en-IN')}</p>
                        </div>
                      ))}
                    </section>

                    <section className="rounded-xl bg-[#FAF8F6] p-4 space-y-2">
                      <h3 className="text-sm font-semibold">Delivery information</h3>
                      {order.deliveryPartnerName ? <p className={`${isMobile ? "text-xs" : "text-sm"} text-[#57534E]`}>Partner: <strong className="text-[#1C1917]">{order.deliveryPartnerName}</strong><br />{order.deliveryPartnerType} · {order.deliveryPartnerPhone}</p> : <p className="text-sm text-[#78716C]">Delivery partner assignment is pending.</p>}
                      {order.status === 'Out for Delivery' && <p className="text-sm text-[#57534E]">Delivery OTP: <strong className="font-mono text-[#881337]">{order.deliveryOtp}</strong></p>}
                    </section>

                    {existingReturn && <p className="rounded-xl bg-[#FCE7EF] p-3 text-xs font-medium text-[#881337]">{existingReturn.requestType} {existingReturn.id}: {existingReturn.status} · Refund: {existingReturn.refundStatus}</p>}
                    {order.status === 'Delivered' && !existingReturn && <button type="button" onClick={() => { setReturnType('Return'); setSelectedReturnProductId(order.items[0]?.productId || ''); setReturnOrder(order); }} className="w-full rounded-xl border border-[#D6CFC7] px-4 py-3 text-sm font-semibold text-[#881337] hover:border-[#881337] cursor-pointer"><RotateCcw className="mr-2 inline h-4 w-4" /> Return / Exchange</button>}
                  </div>
                </div>
              );
            })() : (
              <>
                <div>
                  <h2 className="font-serif text-xl sm:text-2xl font-semibold text-[#1C1917]">My Orders</h2>
                  <p className="mt-1 text-xs text-[#78716C]">View your purchases and open an order to see its delivery progress.</p>
                </div>
                {customerOrders.length === 0 ? (
                  <div className="rounded-xl border border-[#E7E2DC] bg-white p-8 text-center">
                    <Package className="mx-auto h-9 w-9 text-[#B76E79]" />
                    <p className="mt-3 text-sm font-medium">No orders placed yet</p>
                    <button type="button" onClick={() => setTab('shop')} className="mt-3 rounded-lg bg-[#881337] px-4 py-2 text-xs font-medium text-white cursor-pointer">Shop Beauty Products</button>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {customerOrders.map((order) => {
                      const existingReturn = customerReturns.find((item) => item.orderId === order.id);
                      return (
                        <article key={order.id} className="rounded-2xl border border-[#E7E2DC] bg-white p-4 sm:p-5 space-y-3">
                          <div className="flex items-start justify-between gap-3">
                            <div className="min-w-0"><p className="font-mono text-xs font-semibold text-[#1C1917]">{order.id}</p><p className="mt-1 text-[11px] text-[#78716C]">{new Date(order.createdAt).toLocaleDateString('en-IN')} · {order.items.length} item(s)</p></div>
                            <span className="shrink-0 rounded-full bg-[#FCE7EF] px-3 py-1 text-[10px] font-semibold text-[#881337]">{order.status}</span>
                          </div>
                          <div className="space-y-2">
                            {order.items.slice(0, 2).map((item) => (
                              <div key={item.productId} className="flex items-center gap-3">
                                <div className="h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-[#F4F0EB]"><ProductVisual imageUrl={item.imageUrl} name={item.productName} className="h-full w-full" /></div>
                                <div className="min-w-0 flex-1"><p className="truncate text-xs font-semibold">{item.productName}</p><p className="text-[10px] text-[#78716C]">Qty {item.quantity}</p></div>
                                <p className="shrink-0 text-xs font-semibold">₹{item.lineTotal.toLocaleString('en-IN')}</p>
                              </div>
                            ))}
                            {order.items.length > 2 && <p className="text-[11px] text-[#78716C]">+{order.items.length - 2} more item(s)</p>}
                          </div>
                          <div className="flex items-center justify-between gap-3 border-t border-[#F1ECE6] pt-3">
                            <div><p className="text-[10px] text-[#78716C]">Order total</p><p className="text-base font-bold">₹{order.totalAmount.toLocaleString('en-IN')}</p></div>
                            <button type="button" onClick={() => setSelectedTrackingOrderId(order.id)} className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-[#881337] px-4 py-2 text-xs font-semibold text-white hover:bg-[#6F1233] cursor-pointer">Track order <ChevronRight className="h-4 w-4" /></button>
                          </div>
                          <div className="flex flex-wrap gap-2">
                            {order.status === 'Order Placed' && <button type="button" onClick={() => updateOrderStatus(order.id, 'Cancelled', customer.name, 'customer')} className="rounded-lg border border-[#FCA5A5] px-3 py-2 text-xs font-medium text-[#DC2626] hover:bg-[#FEF2F2] cursor-pointer">Cancel order</button>}
                            {order.status === 'Delivered' && !existingReturn && <button type="button" onClick={() => { setReturnType('Return'); setSelectedReturnProductId(order.items[0]?.productId || ''); setReturnOrder(order); }} className="rounded-lg border border-[#D6CFC7] px-3 py-2 text-xs font-medium text-[#57534E] hover:border-[#881337] cursor-pointer">Return / Exchange</button>}
                            {existingReturn && <span className="self-center text-[11px] font-medium text-[#881337]">{existingReturn.requestType} request: {existingReturn.status}</span>}
                          </div>
                        </article>
                      );
                    })}
                  </div>
                )}
              </>
            )}
          </section>
        )}

        {/* PROFILE, AUTH, ADDRESSES & SUPPORT */}
        {tab === 'profile' && (
          <section className="w-full min-w-0 space-y-5 sm:space-y-6">
            <header className="w-full min-w-0 rounded-2xl bg-white border border-[#E7E2DC] overflow-hidden">
              <div className="h-2 bg-gradient-to-r from-[#881337] via-[#B76E79] to-[#E8C9CF]" />
              <div className={`w-full min-w-0 p-4 sm:p-6 flex flex-col items-start gap-4 ${isMobile ? '' : 'sm:flex-row sm:items-center'}`}>
                <div className="w-16 h-16 rounded-2xl bg-[#F8E9ED] border border-[#EAD3DA] flex items-center justify-center shrink-0">
                  <User className="w-8 h-8 text-[#881337]" />
                </div>
                <div className="w-full min-w-0 flex-1">
                  <p className="text-[10px] uppercase tracking-[0.18em] font-semibold text-[#881337]">My account</p>
                  <h2 className="font-serif text-xl sm:text-3xl font-semibold text-[#1C1917] mt-1">Hello, {customer.name.split(' ')[0]}</h2>
                  <p className="text-xs text-[#78716C] mt-1 break-words">Manage your personal details, delivery addresses and support requests.</p>
                  <div className="flex flex-wrap gap-2 mt-3">
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#F1F7F1] px-2.5 py-1 text-[10px] font-medium text-[#356B43]"><Check className="w-3 h-3" /> OTP verified</span>
                    <span className="inline-flex items-center rounded-full bg-[#F7F3EF] px-2.5 py-1 text-[10px] font-medium text-[#6B625B]">Member since {new Date(customer.joinedAt).toLocaleDateString('en-IN', {month:'short', year:'numeric'})}</span>
                  </div>
                </div>
                <div className={`w-full sm:w-auto flex flex-col gap-2 ${isMobile ? '' : 'sm:flex-row sm:flex-wrap sm:justify-end'}`}>
                  <button type="button" onClick={() => { setProfName(customer.name); setProfMobile(customer.mobile); setProfEmail(customer.email); setEditingProfile(!editingProfile); }} className="w-full sm:w-auto justify-center px-3.5 py-2.5 rounded-xl border border-[#D6CFC7] text-xs font-semibold text-[#1C1917] hover:border-[#881337] flex items-center gap-2 cursor-pointer">
                    <Edit3 className="w-3.5 h-3.5" /> Edit profile
                  </button>
                  <button type="button" onClick={() => setAuthModal('login')} className="w-full sm:w-auto justify-center px-3.5 py-2.5 rounded-xl bg-[#1C1917] text-white text-xs font-semibold hover:bg-[#881337] flex items-center gap-2 cursor-pointer">
                    <LogIn className="w-3.5 h-3.5" /> Switch account
                  </button>
                </div>
              </div>
            </header>

            <div className={`w-full min-w-0 grid gap-4 sm:gap-5 ${isMobile ? 'grid-cols-1' : 'grid-cols-1 xl:grid-cols-12'}`}>
              {/* Personal information and address book */}
              <div className={`space-y-5 min-w-0 ${isMobile ? 'w-full' : 'xl:col-span-7'}`}>
                <section className="bg-white border border-[#E7E2DC] rounded-2xl p-4 sm:p-5 space-y-4">
                  <div className="flex items-center justify-between gap-3">
                    <div><h3 className="font-serif text-lg font-semibold text-[#1C1917]">Personal information</h3><p className="text-[11px] text-[#78716C] mt-0.5">Your registered contact details</p></div>
                    <span className="rounded-lg bg-[#FAF8F6] p-2 text-[#881337]"><User className="w-4 h-4" /></span>
                  </div>
                  {editingProfile && (
                    <form onSubmit={handleSaveProfile} className="rounded-xl border border-[#E7E2DC] bg-[#FCFAF8] p-3 sm:p-4 space-y-3">
                      <div><label className="block text-[11px] font-medium text-[#57534E] mb-1">Full name</label><input type="text" required value={profName} onChange={(e) => setProfName(e.target.value)} placeholder="Full Name" className="w-full px-3 py-2.5 bg-white border border-[#D6CFC7] rounded-lg text-sm focus:outline-none focus:border-[#881337]" /></div>
                      <div className={`grid grid-cols-1 gap-3 ${isMobile ? '' : 'sm:grid-cols-2'}`}>
                        <div><label className="block text-[11px] font-medium text-[#57534E] mb-1">Mobile number</label><input type="tel" value={profMobile} onChange={(e) => setProfMobile(e.target.value)} placeholder="Mobile" className="w-full px-3 py-2.5 bg-white border border-[#D6CFC7] rounded-lg text-sm focus:outline-none focus:border-[#881337]" /></div>
                        <div><label className="block text-[11px] font-medium text-[#57534E] mb-1">Email address</label><input type="email" value={profEmail} onChange={(e) => setProfEmail(e.target.value)} placeholder="Email" className="w-full px-3 py-2.5 bg-white border border-[#D6CFC7] rounded-lg text-sm focus:outline-none focus:border-[#881337]" /></div>
                      </div>
                      <div className="flex justify-end gap-2"><button type="button" onClick={() => setEditingProfile(false)} className="px-3 py-2 text-xs text-[#78716C] cursor-pointer">Cancel</button><button type="submit" className="px-4 py-2 rounded-lg bg-[#881337] text-white text-xs font-semibold cursor-pointer">Save changes</button></div>
                    </form>
                  )}
                  <div className={`grid grid-cols-1 gap-3 ${isMobile ? '' : 'sm:grid-cols-2'}`}>
                    <div className="rounded-xl bg-[#FAF8F6] border border-[#F0EBE6] p-3"><p className="text-[10px] uppercase tracking-wider text-[#8B8580]">Full name</p><p className="text-sm font-semibold text-[#1C1917] mt-1 break-words [overflow-wrap:anywhere]">{customer.name}</p></div>
                    <div className="rounded-xl bg-[#FAF8F6] border border-[#F0EBE6] p-3"><p className="text-[10px] uppercase tracking-wider text-[#8B8580]">Mobile number</p><p className="text-sm font-semibold text-[#1C1917] mt-1 break-words [overflow-wrap:anywhere]">{customer.mobile}</p></div>
                    <div className="rounded-xl bg-[#FAF8F6] border border-[#F0EBE6] p-3 sm:col-span-2"><p className="text-[10px] uppercase tracking-wider text-[#8B8580]">Email address</p><p className="text-sm font-semibold text-[#1C1917] mt-1 break-words [overflow-wrap:anywhere]">{customer.email}</p></div>
                  </div>
                  <div className={`pt-3 border-t border-[#F1ECE6] flex flex-col gap-2 ${isMobile ? '' : 'sm:flex-row sm:items-center sm:justify-between'}`}><label htmlFor="customer-account-switch" className="text-xs font-medium text-[#57534E]">Switch demo customer</label><select id="customer-account-switch" value={customer.id} onChange={(e) => setActiveCustomerId(e.target.value)} className="w-full sm:w-auto max-w-full px-3 py-2 bg-white border border-[#D6CFC7] rounded-lg text-xs">{state.customers.map((c) => <option key={c.id} value={c.id}>{c.name} ({c.mobile})</option>)}</select></div>
                </section>

                <section className="bg-white border border-[#E7E2DC] rounded-2xl p-4 sm:p-5 space-y-4">
                  <div className="flex items-center justify-between gap-3"><div><h3 className="font-serif text-lg font-semibold text-[#1C1917]">Delivery addresses</h3><p className="text-[11px] text-[#78716C] mt-0.5">Choose and maintain your saved locations</p></div><button type="button" onClick={() => { setEditingAddressId(null); setNewAddrLine(''); setShowAddressForm(!showAddressForm); }} className="px-3 py-2 rounded-lg bg-[#881337] text-white text-[11px] font-semibold whitespace-nowrap cursor-pointer">+ Add address</button></div>
                  {showAddressForm && (
                    <form onSubmit={handleSaveAddress} className="p-3 sm:p-4 bg-[#FCFAF8] rounded-xl space-y-3 border border-[#E7E2DC]">
                      <div className={`grid grid-cols-1 gap-2 ${isMobile ? '' : 'sm:grid-cols-3'}`}><input type="text" placeholder="Label (Home/Work)" value={newAddrLabel} onChange={(e) => setNewAddrLabel(e.target.value)} className="min-w-0 px-3 py-2.5 bg-white border border-[#D6CFC7] rounded-lg text-xs" /><input type="text" placeholder="City" value={newAddrCity} onChange={(e) => setNewAddrCity(e.target.value)} className="min-w-0 px-3 py-2.5 bg-white border border-[#D6CFC7] rounded-lg text-xs" /><input type="text" placeholder="Postal Code" value={newAddrPin} onChange={(e) => setNewAddrPin(e.target.value)} className="min-w-0 px-3 py-2.5 bg-white border border-[#D6CFC7] rounded-lg text-xs" /></div>
                      <input type="text" required placeholder="Street Address" value={newAddrLine} onChange={(e) => setNewAddrLine(e.target.value)} className="w-full px-3 py-2.5 bg-white border border-[#D6CFC7] rounded-lg text-xs" />
                      <div className="flex justify-end gap-2"><button type="button" onClick={() => setShowAddressForm(false)} className="px-3 py-2 text-xs text-[#78716C] cursor-pointer">Cancel</button><button type="submit" className="px-4 py-2 rounded-lg bg-[#1C1917] text-white text-xs font-semibold cursor-pointer">{editingAddressId ? 'Update address' : 'Save address'}</button></div>
                    </form>
                  )}
                  <div className={`grid grid-cols-1 gap-3 ${isMobile ? '' : 'sm:grid-cols-2'}`}>
                    {customer.addresses.map((addr) => (
                      <article key={addr.id} className="rounded-xl border border-[#E7E2DC] p-3.5 flex flex-col gap-3">
                        <div className="flex items-start justify-between gap-2"><div className="flex items-center gap-2 min-w-0"><span className="w-8 h-8 rounded-lg bg-[#F8E9ED] text-[#881337] flex items-center justify-center shrink-0"><MapPin className="w-4 h-4" /></span><div className="min-w-0"><p className="text-xs font-semibold text-[#1C1917]">{addr.label}</p><p className="text-[10px] text-[#78716C] truncate">{addr.recipientName}</p></div></div>{addr.isDefault && <span className="text-[9px] font-semibold text-[#881337] bg-[#FCE7EF] px-2 py-1 rounded-full shrink-0">Default</span>}</div>
                        <p className="text-xs text-[#57534E] leading-relaxed">{addr.line1}, {addr.city} — {addr.postalCode}</p>
                        <div className="pt-2 border-t border-[#F1ECE6] flex items-center justify-between"><span className="text-[10px] text-[#78716C]">{addr.phone}</span><button type="button" onClick={() => { setEditingAddressId(addr.id); setNewAddrLabel(addr.label); setNewAddrLine(addr.line1); setNewAddrCity(addr.city); setNewAddrPin(addr.postalCode); setShowAddressForm(true); }} className="text-xs font-semibold text-[#881337] hover:underline cursor-pointer">Edit address</button></div>
                      </article>
                    ))}
                  </div>
                </section>
              </div>

              {/* Support and account actions */}
              <aside className={`space-y-5 min-w-0 ${isMobile ? 'w-full' : 'xl:col-span-5'}`}>
                <section className="bg-white border border-[#E7E2DC] rounded-2xl p-4 sm:p-5 space-y-4">
                  <div className="flex items-center gap-3"><span className="w-10 h-10 rounded-xl bg-[#F8E9ED] text-[#881337] flex items-center justify-center"><LifeBuoy className="w-5 h-5" /></span><div><h3 className="font-serif text-lg font-semibold text-[#1C1917]">Customer care</h3><p className="text-[11px] text-[#78716C]">We are here to help with your orders</p></div></div>
                  <button type="button" onClick={() => setAuthModal('forgot')} className="w-full p-3 rounded-xl border border-[#E7E2DC] flex items-center justify-between text-left hover:border-[#881337] cursor-pointer"><span className="flex items-center gap-2 text-xs font-medium"><KeyRound className="w-4 h-4 text-[#881337]" /> Reset password</span><ChevronRight className="w-4 h-4 text-[#A8A29E]" /></button>
                  <div className="rounded-xl border border-[#E7E2DC] bg-[#FCFAF8] p-3 space-y-2.5">
                    <div><p className="text-xs font-semibold text-[#1C1917]">Product exchange</p><p className="mt-0.5 text-[11px] text-[#78716C]">Choose a delivered order to request an exchange. The seller and Super Admin will review it.</p></div>
                    {customerOrders.filter((order) => order.status === 'Delivered' && !customerReturns.some((request) => request.orderId === order.id)).length === 0 ? (
                      <p className="rounded-lg bg-white p-3 text-[11px] text-[#78716C]">No eligible delivered orders available for exchange.</p>
                    ) : customerOrders.filter((order) => order.status === 'Delivered' && !customerReturns.some((request) => request.orderId === order.id)).map((order) => (
                      <div key={order.id} className="flex flex-col gap-2 rounded-lg bg-white border border-[#F0EBE6] p-3 sm:flex-row sm:items-center sm:justify-between">
                        <div className="min-w-0"><p className="text-[11px] font-semibold text-[#1C1917]">{order.id}</p><p className="text-[10px] text-[#78716C] truncate">{order.items.map((item) => item.productName).join(', ')}</p></div>
                        <button type="button" onClick={() => { setReturnType('Exchange'); setSelectedReturnProductId(order.items[0]?.productId || ''); setReturnOrder(order); }} className="w-full sm:w-auto shrink-0 rounded-lg bg-[#881337] px-3 py-2 text-[11px] font-semibold text-white hover:bg-[#6F1233] cursor-pointer">Request exchange</button>
                      </div>
                    ))}
                  </div>
                  <form onSubmit={handleSubmitTicket} className="space-y-2.5"><input type="text" required placeholder="Subject (e.g. Delivery delay, product query)" value={ticketSubject} onChange={(e) => setTicketSubject(e.target.value)} className="w-full px-3 py-2.5 bg-[#FAF8F6] border border-[#D6CFC7] rounded-lg text-xs" /><textarea rows={4} required placeholder="Describe your issue or inquiry..." value={ticketMessage} onChange={(e) => setTicketMessage(e.target.value)} className="w-full px-3 py-2.5 bg-[#FAF8F6] border border-[#D6CFC7] rounded-lg text-xs resize-y" /><button type="submit" className="w-full px-4 py-2.5 rounded-lg bg-[#881337] text-white text-xs font-semibold hover:bg-[#9D174D] cursor-pointer">Submit support request</button></form>
                </section>
                <section className="bg-white border border-[#E7E2DC] rounded-2xl p-4 sm:p-5 space-y-3"><div><h3 className="font-serif text-lg font-semibold text-[#1C1917]">Your support tickets</h3><p className="text-[11px] text-[#78716C] mt-0.5">Track your submitted questions and complaints</p></div>
                  {state.supportTickets.filter((t) => t.customerId === customer.id).length === 0 ? <p className="rounded-xl bg-[#FAF8F6] p-4 text-xs text-[#78716C]">No support tickets yet.</p> : state.supportTickets.filter((t) => t.customerId === customer.id).map((t) => <article key={t.id} className="p-3 rounded-xl bg-[#FAF8F6] border border-[#E7E2DC] text-xs"><div className="flex items-center justify-between gap-2"><span className="font-mono font-semibold text-[#1C1917]">{t.id}</span><span className="font-semibold text-[#881337]">{t.status}</span></div><p className="font-semibold text-[#1C1917] mt-1">{t.subject}</p><p className="text-[#78716C] mt-1 leading-relaxed">{t.message}</p></article>)}
                </section>
                <section className="rounded-2xl bg-[#1C1917] text-white p-4 sm:p-5"><p className="text-[10px] uppercase tracking-[0.16em] text-[#E8C9CF]">Velvet & Bloom</p><p className="font-serif text-lg mt-1">A little care, whenever you need it.</p><p className="text-xs text-white/65 mt-1">Your account, saved addresses and orders stay together in one place.</p><button type="button" onClick={() => setTab('orders')} className="mt-4 inline-flex items-center gap-2 text-xs font-semibold text-white hover:text-[#E8C9CF] cursor-pointer">View my orders <ChevronRight className="w-4 h-4" /></button></section>
              </aside>
            </div>
          </section>
        )}
      </main>

      {/* MOBILE BOTTOM NAVIGATION BAR (<= 15% Viewport Height) */}
      {isMobile && (
        <nav
          aria-label="Customer Mobile Navigation"
          className="absolute bottom-0 left-0 right-0 z-30 h-16 bg-white/95 backdrop-blur-md border-t border-[#E7E2DC] grid grid-cols-4 items-center px-2"
        >
          {(
            [
              ['home', 'Home', Home],
              ['shop', 'Categories', Store],
              ['orders', 'Orders', Package],
              ['profile', 'Profile', User],
            ] as Array<[CustomerTab, string, typeof Home]>
          ).map(([key, label, Icon]) => {
            const active = tab === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setTab(key)}
                className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 cursor-pointer ${
                  active ? 'text-[#881337]' : 'text-[#78716C]'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span className="text-[10px] font-medium">{label}</span>
              </button>
            );
          })}
        </nav>
      )}

      {/* PRODUCT DETAIL MODAL (PDP) */}
      {selectedProduct && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto border border-[#E7E2DC] shadow-2xl">
            <div className="sticky top-0 bg-white/95 backdrop-blur-sm px-5 py-3.5 border-b border-[#F1ECE6] flex items-center justify-between z-10">
              <span className="text-xs font-medium text-[#78716C]">
                {selectedProduct.brand} · {selectedProduct.category} · {selectedProduct.subcategory}
              </span>
              <button
                type="button"
                onClick={() => setSelectedProduct(null)}
                className="p-1.5 rounded-lg hover:bg-black/5 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 grid sm:grid-cols-2 gap-6">
              <div className="space-y-3">
                <div className="aspect-[4/3] rounded-xl overflow-hidden bg-[#F4F0EB]">
                  <ProductVisual
                    imageUrl={pdpActiveImage || selectedProduct.imageUrl}
                    name={selectedProduct.name}
                    brand={selectedProduct.brand}
                    category={selectedProduct.category}
                    className="w-full h-full"
                  />
                </div>
                {(() => {
                  const gallery = Array.from(
                    new Set([selectedProduct.imageUrl, ...(selectedProduct.galleryImages || [])].filter(Boolean)),
                  );
                  if (gallery.length <= 1) return null;
                  return (
                    <div className="flex items-center gap-2 overflow-x-auto pb-1">
                      {gallery.map((imgUrl, idx) => (
                        <button
                          key={`${imgUrl.slice(0, 24)}-${idx}`}
                          type="button"
                          onClick={() => setPdpActiveImage(imgUrl)}
                          className={`w-14 h-12 rounded-lg overflow-hidden border shrink-0 cursor-pointer ${
                            (pdpActiveImage || selectedProduct.imageUrl) === imgUrl
                              ? 'border-[#881337] ring-1 ring-[#881337]'
                              : 'border-[#E7E2DC] opacity-75 hover:opacity-100'
                          }`}
                        >
                          <ProductVisual
                            imageUrl={imgUrl}
                            name={`${selectedProduct.name} view ${idx + 1}`}
                            className="w-full h-full"
                          />
                        </button>
                      ))}
                    </div>
                  );
                })()}
                {(() => {
                  const sellerInfo = state.sellers.find((s) => s.id === selectedProduct.sellerId);
                  if (!sellerInfo) return null;
                  return (
                    <div className="p-3 bg-[#FAF8F6] border border-[#E7E2DC] rounded-xl flex items-center justify-between gap-2.5">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="w-9 h-9 rounded-full overflow-hidden border border-[#E7E2DC] bg-white shrink-0">
                          <ProductVisual
                            imageUrl={sellerInfo.logoUrl}
                            name={sellerInfo.parlourName}
                            className="w-full h-full"
                          />
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-[#1C1917] truncate">{sellerInfo.parlourName}</p>
                          <p className="text-[11px] text-[#78716C] truncate">
                            {sellerInfo.city} · ★ {sellerInfo.rating} · Verified Parlour
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedSellerFilter(sellerInfo.id);
                          setSelectedCategory('All');
                          setSelectedProduct(null);
                          setTab('shop');
                        }}
                        className="text-[11px] font-medium text-[#881337] hover:underline shrink-0 cursor-pointer"
                      >
                        Store
                      </button>
                    </div>
                  );
                })()}
                <div className="p-3 bg-[#FAF8F6] border border-[#E7E2DC] rounded-xl text-xs space-y-1.5">
                  <p className="font-medium text-[#1C1917] flex items-center gap-1.5">
                    <Truck className="w-3.5 h-3.5 text-[#881337]" />
                    <span>Check Delivery Availability</span>
                  </p>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      maxLength={6}
                      value={pincodeInput}
                      onChange={(e) => setPincodeInput(e.target.value)}
                      className="flex-1 px-2.5 py-1.5 bg-white border border-[#D6CFC7] rounded-md font-mono text-xs"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setPincodeResult(
                          pincodeInput.length === 6
                            ? `Express delivery available to ${pincodeInput} · COD Eligible`
                            : 'Enter a valid 6-digit pincode',
                        )
                      }
                      className="px-3 py-1.5 rounded-md bg-[#1C1917] text-white text-[11px] font-medium cursor-pointer"
                    >
                      Check
                    </button>
                  </div>
                  <p className="text-[11px] text-[#16A34A]">{pincodeResult}</p>
                </div>
              </div>

              <div className="flex flex-col justify-between space-y-4">
                <div>
                  <h3 className="font-serif text-xl font-semibold text-[#1C1917]">{selectedProduct.name}</h3>
                  <p className="text-xs text-[#78716C] mt-1">
                    Sold by <strong className="text-[#1C1917]">{selectedProduct.sellerName}</strong> · SKU {selectedProduct.sku}
                  </p>

                  <div className="mt-3 flex items-baseline gap-2 tabular-nums">
                    <span className="text-xl font-semibold text-[#1C1917]">
                      ₹{selectedProduct.discountPrice.toLocaleString('en-IN')}
                    </span>
                    {selectedProduct.discountPrice < selectedProduct.price && (
                      <>
                        <span className="text-sm text-[#A8A29E] line-through">
                          ₹{selectedProduct.price.toLocaleString('en-IN')}
                        </span>
                        <span className="text-xs font-semibold text-[#16A34A]">
                          Save {Math.round(((selectedProduct.price - selectedProduct.discountPrice) / selectedProduct.price) * 100)}%
                        </span>
                      </>
                    )}
                  </div>
                  <p className="text-xs text-[#16A34A] font-medium mt-1">
                    {selectedProduct.stock > 0 ? `In Stock (${selectedProduct.stock} units available)` : 'Currently Out of Stock'}
                  </p>

                  {selectedProduct.variants && selectedProduct.variants.length > 0 && (
                    <div className="mt-3 space-y-1.5">
                      <p className="text-[11px] font-medium text-[#57534E]">Select Variant / Size</p>
                      <div className="flex flex-wrap gap-1.5">
                        {selectedProduct.variants.map((v) => (
                          <button
                            key={v}
                            type="button"
                            onClick={() => setSelectedVariant(v)}
                            className={`px-2.5 py-1.5 rounded-lg border text-xs cursor-pointer ${
                              selectedVariant === v
                                ? 'border-[#881337] bg-[#881337]/5 text-[#881337] font-medium'
                                : 'border-[#D6CFC7] text-[#44403C]'
                            }`}
                          >
                            {v}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="mt-4 p-3 bg-[#FAF8F6] border border-[#E7E2DC] rounded-xl">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#78716C]">
                      Product Description
                    </p>
                    <p className="mt-1 text-xs text-[#44403C] leading-relaxed">
                      {selectedProduct.description}
                    </p>
                  </div>
                  <dl className="mt-4 grid grid-cols-2 gap-2 border-t border-[#F1ECE6] pt-3 text-xs">
                    {Object.entries(selectedProduct.specifications).map(([k, v]) => (
                      <div key={k}>
                        <dt className="text-[#78716C]">{k}</dt>
                        <dd className="font-medium text-[#1C1917]">{v}</dd>
                      </div>
                    ))}
                  </dl>
                </div>

                <div className="flex items-center gap-2 pt-2">
                  <div className="flex items-center border border-[#D6CFC7] rounded-lg">
                    <button
                      type="button"
                      onClick={() => setPdpQty(Math.max(1, pdpQty - 1))}
                      className="p-2 hover:bg-[#FAF8F6] cursor-pointer"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="px-3 text-xs font-mono">{pdpQty}</span>
                    <button
                      type="button"
                      onClick={() => setPdpQty(Math.min(selectedProduct.stock || 1, pdpQty + 1))}
                      className="p-2 hover:bg-[#FAF8F6] cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <button
                    type="button"
                    disabled={selectedProduct.stock <= 0}
                    onClick={() => {
                      addToCart(selectedProduct.id, pdpQty);
                      setSelectedProduct(null);
                      setCartOpen(true);
                    }}
                    className="flex-1 py-2.5 rounded-lg bg-[#881337] hover:bg-[#9D174D] text-white text-xs font-medium disabled:opacity-40 cursor-pointer"
                  >
                    Add to Bag
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleWishlist(selectedProduct.id)}
                    className="p-2.5 rounded-lg border border-[#D6CFC7] hover:border-[#881337] cursor-pointer"
                  >
                    <Heart
                      className={`w-4 h-4 ${
                        wishlist.includes(selectedProduct.id) ? 'fill-[#9D174D] text-[#9D174D]' : ''
                      }`}
                    />
                  </button>
                </div>
              </div>
            </div>

            {/* Ratings & Write Review */}
            <div className="px-5 pb-5 pt-3 border-t border-[#F1ECE6] space-y-3">
              <p className="text-xs font-semibold text-[#1C1917] flex items-center gap-1.5">
                <Star className="w-3.5 h-3.5 fill-[#D97706] text-[#D97706]" />
                <span>
                  Customer Ratings & Reviews ({selectedProduct.reviews.length}) · ★ {selectedProduct.rating.toFixed(1)}
                </span>
              </p>

              <form onSubmit={handleSubmitReview} className="flex flex-wrap gap-2">
                <select
                  value={reviewRating}
                  onChange={(e) => setReviewRating(Number(e.target.value))}
                  className="px-2.5 py-1.5 border border-[#D6CFC7] rounded-lg text-xs"
                >
                  <option value={5}>5 ★</option>
                  <option value={4}>4 ★</option>
                  <option value={3}>3 ★</option>
                  <option value={2}>2 ★</option>
                  <option value={1}>1 ★</option>
                </select>
                <input
                  type="text"
                  required
                  placeholder="Share your experience with this product..."
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  className="flex-1 px-3 py-1.5 border border-[#D6CFC7] rounded-lg text-xs"
                />
                <button
                  type="submit"
                  className="px-3.5 py-1.5 rounded-lg bg-[#1C1917] text-white text-xs font-medium cursor-pointer"
                >
                  Post Review
                </button>
              </form>

              {selectedProduct.reviews.map((r) => (
                <div key={r.id} className="text-xs bg-[#FAF8F6] p-2.5 rounded-lg">
                  <span className="font-semibold text-[#1C1917]">{r.customerName}</span>
                  <span className="text-[#78716C]"> · ★ {r.rating} · {r.date}</span>
                  <p className="text-[#57534E] mt-0.5">{r.comment}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* SHOPPING CART & CHECKOUT DRAWER */}
      {cartOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex justify-end">
          <div className="bg-white w-full max-w-md h-full flex flex-col border-l border-[#E7E2DC] shadow-2xl">
            <div className="px-5 py-4 border-b border-[#E7E2DC] flex items-center justify-between">
              <div>
                <h3 className="font-serif text-lg font-semibold text-[#1C1917]">Shopping Bag & Checkout</h3>
                <p className="text-xs text-[#78716C]">{cartDetails.count} items selected</p>
              </div>
              <button
                type="button"
                onClick={() => setCartOpen(false)}
                className="p-2 rounded-lg hover:bg-black/5 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-5">
              {cartDetails.items.length === 0 ? (
                <div className="text-center py-12">
                  <ShoppingBag className="w-8 h-8 text-[#A8A29E] mx-auto mb-2" />
                  <p className="text-sm font-medium text-[#1C1917]">Your shopping bag is empty</p>
                  <button
                    type="button"
                    onClick={() => {
                      setCartOpen(false);
                      setTab('shop');
                    }}
                    className="mt-3 px-4 py-2 rounded-lg bg-[#1C1917] text-white text-xs font-medium cursor-pointer"
                  >
                    Explore All Categories
                  </button>
                </div>
              ) : (
                <>
                  <div className="space-y-3">
                    {cartDetails.items.map(({product, quantity, lineTotal}) => (
                      <div key={product.id} className="flex gap-3 pb-3 border-b border-[#F1ECE6]">
                        <div className="w-16 h-16 rounded-lg overflow-hidden bg-[#F4F0EB] shrink-0">
                          <ProductVisual imageUrl={product.imageUrl} name={product.name} className="w-full h-full" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-semibold text-[#1C1917] truncate">{product.name}</p>
                          <p className="text-[11px] text-[#78716C]">{product.sellerName}</p>
                          <div className="mt-2 flex items-center justify-between">
                            <div className="flex items-center border border-[#D6CFC7] rounded-md">
                              <button
                                type="button"
                                onClick={() => updateCartQty(product.id, quantity - 1)}
                                className="p-1.5 hover:bg-[#FAF8F6] cursor-pointer"
                              >
                                <Minus className="w-3 h-3" />
                              </button>
                              <span className="px-2.5 text-xs font-mono">{quantity}</span>
                              <button
                                type="button"
                                onClick={() => updateCartQty(product.id, Math.min(product.stock, quantity + 1))}
                                className="p-1.5 hover:bg-[#FAF8F6] cursor-pointer"
                              >
                                <Plus className="w-3 h-3" />
                              </button>
                            </div>
                            <span className="text-xs font-semibold tabular-nums">
                              ₹{lineTotal.toLocaleString('en-IN')}
                            </span>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeFromCart(product.id)}
                          aria-label="Remove item"
                          className="text-[#A8A29E] hover:text-[#DC2626] self-start cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>

                  {/* Coupon */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-[#57534E]">
                      Discount Coupon (GLOW15 · BRIDAL500)
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={couponInput}
                        onChange={(e) => setCouponInput(e.target.value)}
                        placeholder="Enter coupon code"
                        className="flex-1 px-3 py-2 border border-[#D6CFC7] rounded-lg text-xs uppercase font-mono"
                      />
                      <button
                        type="button"
                        onClick={() => handleApplyCoupon()}
                        className="px-3.5 py-2 rounded-lg bg-[#1C1917] text-white text-xs font-medium cursor-pointer"
                      >
                        Apply
                      </button>
                    </div>
                  </div>

                  {/* Address */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-medium text-[#57534E] flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5" />
                        <span>Delivery Address</span>
                      </label>
                      <button
                        type="button"
                        onClick={() => {
                          setCartOpen(false);
                          setTab('profile');
                          setShowAddressForm(true);
                        }}
                        className="text-[11px] text-[#881337] hover:underline cursor-pointer"
                      >
                        Add / Edit
                      </button>
                    </div>
                    <select
                      value={defaultAddress?.id || ''}
                      onChange={(e) => setSelectedAddressId(e.target.value)}
                      className="w-full px-3 py-2 bg-[#FAF8F6] border border-[#D6CFC7] rounded-lg text-xs"
                    >
                      {customer.addresses.map((a) => (
                        <option key={a.id} value={a.id}>
                          {a.label}: {a.line1}, {a.city} ({a.postalCode})
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Payment Method */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-[#57534E] flex items-center gap-1">
                      <CreditCard className="w-3.5 h-3.5" />
                      <span>Payment Method (Online / COD)</span>
                    </label>
                    <div className="grid grid-cols-2 gap-1.5">
                      {PAYMENT_OPTIONS.map((method) => (
                        <button
                          key={method}
                          type="button"
                          onClick={() => setPaymentMethod(method)}
                          className={`px-2.5 py-2 rounded-lg border text-xs font-medium text-left transition-colors cursor-pointer ${
                            paymentMethod === method
                              ? 'border-[#881337] bg-[#881337]/5 text-[#881337]'
                              : 'border-[#E7E2DC] text-[#44403C] hover:border-[#D6CFC7]'
                          }`}
                        >
                          {method}
                        </button>
                      ))}
                    </div>
                  </div>
                </>
              )}
            </div>

            {cartDetails.items.length > 0 && (
              <div className="p-5 bg-[#FAF8F6] border-t border-[#E7E2DC] space-y-3">
                <div className="space-y-1 text-xs tabular-nums">
                  <div className="flex justify-between text-[#57534E]">
                    <span>Subtotal</span>
                    <span>₹{cartDetails.subtotal.toLocaleString('en-IN')}</span>
                  </div>
                  {cartDetails.discount > 0 && (
                    <div className="flex justify-between text-[#16A34A]">
                      <span>Coupon ({appliedCoupon})</span>
                      <span>-₹{cartDetails.discount.toLocaleString('en-IN')}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-[#57534E]">
                    <span>Delivery Fee</span>
                    <span>
                      {cartDetails.deliveryCharge === 0 ? 'Free' : `₹${cartDetails.deliveryCharge}`}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm font-semibold text-[#1C1917] pt-1.5 border-t border-[#E7E2DC]">
                    <span>Payable Total</span>
                    <span>₹{cartDetails.total.toLocaleString('en-IN')}</span>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={placingOrder}
                  onClick={handlePlaceOrder}
                  className="w-full py-3 rounded-xl bg-[#881337] hover:bg-[#9D174D] text-white text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <Check className="w-4 h-4" />
                  <span>
                    {placingOrder
                      ? 'Confirming Payment...'
                      : paymentMethod === 'Cash on Delivery'
                        ? `Confirm COD Order (₹${cartDetails.total.toLocaleString('en-IN')})`
                        : `Pay via ${paymentMethod} (₹${cartDetails.total.toLocaleString('en-IN')})`}
                  </span>
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* RETURN / EXCHANGE MODAL */}
      {returnOrder && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleSubmitReturn}
            className="bg-white rounded-2xl max-w-md w-full max-h-[90dvh] overflow-y-auto p-4 sm:p-5 border border-[#E7E2DC] shadow-2xl space-y-3 sm:space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-lg font-semibold">Return / Exchange Request</h3>
              <button
                type="button"
                onClick={() => setReturnOrder(null)}
                className="p-1 rounded hover:bg-black/5 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-[#78716C]">Order {returnOrder.id} · Select the item you want to {returnType.toLowerCase()}</p>
            {returnOrder.items.length > 1 && (
              <div>
                <label className="mb-1 block text-xs font-medium text-[#57534E]">Order item</label>
                <select value={selectedReturnProductId || returnOrder.items[0]?.productId || ''} onChange={(e) => setSelectedReturnProductId(e.target.value)} className="w-full rounded-lg border border-[#D6CFC7] bg-white px-3 py-2.5 text-xs">
                  {returnOrder.items.map((item) => <option key={item.productId} value={item.productId}>{item.productName} · Qty {item.quantity}</option>)}
                </select>
              </div>
            )}
            <div className="grid grid-cols-2 gap-2">
              {(['Return', 'Exchange'] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setReturnType(t)}
                  className={`py-2 rounded-lg text-xs font-medium border cursor-pointer ${
                    returnType === t
                      ? 'bg-[#1C1917] text-white border-[#1C1917]'
                      : 'border-[#D6CFC7] text-[#57534E]'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
            <div>
              <label className="block text-xs font-medium text-[#57534E] mb-1">Reason</label>
              <select
                value={returnReason}
                onChange={(e) => setReturnReason(e.target.value)}
                className="w-full px-3 py-2 border border-[#D6CFC7] rounded-lg text-xs"
              >
                <option>Damaged packaging / seal broken</option>
                <option>Incorrect shade or variant received</option>
                <option>Leaked bottle during transit</option>
                <option>Product expired or defective</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#57534E] mb-1">Upload Proof Image</label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) setReturnProofName(file.name);
                }}
                className="w-full text-xs text-[#57534E]"
              />
              <p className="text-[11px] text-[#78716C] mt-1">Attached proof: {returnProofName}</p>
            </div>
            <button
              type="submit"
              className="w-full py-2.5 rounded-lg bg-[#881337] text-white text-xs font-medium cursor-pointer"
            >
              Submit {returnType} Request
            </button>
          </form>
        </div>
      )}

      {/* CUSTOMER AUTH MODAL (REGISTER OTP / LOGIN / FORGOT PASSWORD) */}
      {authModal !== 'none' && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full max-h-[90dvh] overflow-y-auto p-4 sm:p-5 border border-[#E7E2DC] shadow-2xl space-y-3 sm:space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-lg font-semibold">
                {authModal === 'register'
                  ? 'Customer Registration & OTP'
                  : authModal === 'login'
                    ? 'Customer Sign In'
                    : 'Reset Password'}
              </h3>
              <button
                type="button"
                onClick={() => setAuthModal('none')}
                className="p-1 rounded hover:bg-black/5 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {authModal === 'register' && (
              <form onSubmit={handleRegisterCustomer} className="space-y-3">
                <input
                  type="text"
                  required
                  placeholder="Full Name"
                  value={regName}
                  onChange={(e) => setRegName(e.target.value)}
                  className="w-full px-3 py-2 border border-[#D6CFC7] rounded-lg text-xs"
                />
                <input
                  type="tel"
                  required
                  placeholder="Mobile Number (+91 ...)"
                  value={regMobile}
                  onChange={(e) => setRegMobile(e.target.value)}
                  className="w-full px-3 py-2 border border-[#D6CFC7] rounded-lg text-xs"
                />
                <input
                  type="email"
                  required
                  placeholder="Email Address"
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                  className="w-full px-3 py-2 border border-[#D6CFC7] rounded-lg text-xs"
                />
                {otpSent && (
                  <div className="p-3 bg-[#FAF8F6] border border-[#E7E2DC] rounded-lg space-y-1.5">
                    <label className="text-xs font-medium text-[#881337]">
                      Enter OTP sent to mobile (Demo OTP: 4812)
                    </label>
                    <input
                      type="text"
                      value={otpCode}
                      onChange={(e) => setOtpCode(e.target.value)}
                      className="w-full px-3 py-2 bg-white border border-[#D6CFC7] rounded-lg text-xs font-mono"
                    />
                  </div>
                )}
                <button
                  type="submit"
                  className="w-full py-2.5 rounded-lg bg-[#1C1917] text-white text-xs font-medium flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <span>{otpSent ? 'Verify OTP & Create Account' : 'Send Mobile OTP'}</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </form>
            )}

            {authModal === 'login' && (
              <form onSubmit={handleLogin} className="space-y-3">
                <input
                  type="text"
                  required
                  placeholder="Email or Mobile Number"
                  value={loginIdentifier}
                  onChange={(e) => setLoginIdentifier(e.target.value)}
                  className="w-full px-3 py-2 border border-[#D6CFC7] rounded-lg text-xs"
                />
                <input
                  type="password"
                  defaultValue="••••••••"
                  placeholder="Password"
                  className="w-full px-3 py-2 border border-[#D6CFC7] rounded-lg text-xs"
                />
                <div className="flex justify-between text-xs">
                  <button
                    type="button"
                    onClick={() => setAuthModal('forgot')}
                    className="text-[#881337] hover:underline cursor-pointer"
                  >
                    Forgot password?
                  </button>
                  <button
                    type="button"
                    onClick={() => setAuthModal('register')}
                    className="text-[#57534E] hover:underline cursor-pointer"
                  >
                    Create account
                  </button>
                </div>
                <button
                  type="submit"
                  className="w-full py-2.5 rounded-lg bg-[#881337] text-white text-xs font-medium cursor-pointer"
                >
                  Sign In
                </button>
              </form>
            )}

            {authModal === 'forgot' && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setAuthModal('login');
                  notify('Password reset OTP verified & updated', 'success');
                }}
                className="space-y-3"
              >
                <p className="text-xs text-[#57534E]">
                  Enter your registered mobile or email to verify OTP and set a new password.
                </p>
                <input
                  type="text"
                  required
                  defaultValue={customer.email}
                  className="w-full px-3 py-2 border border-[#D6CFC7] rounded-lg text-xs"
                />
                <input
                  type="password"
                  required
                  placeholder="New Password"
                  className="w-full px-3 py-2 border border-[#D6CFC7] rounded-lg text-xs"
                />
                <button
                  type="submit"
                  className="w-full py-2.5 rounded-lg bg-[#1C1917] text-white text-xs font-medium cursor-pointer"
                >
                  Reset Password
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
