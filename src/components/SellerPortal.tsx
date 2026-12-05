import React, {useMemo, useState} from 'react';
import {
  AlertTriangle,
  BarChart3,
  Box,
  CheckCircle2,
  ClipboardList,
  Download,
  Edit3,
  ImagePlus,
  PackageCheck,
  Plus,
  RotateCcw,
  Store,
  UserCheck,
  X,
} from 'lucide-react';
import {useEcosystem} from '../context/EcosystemContext';
import type {Product} from '../types';
import {ProductVisual} from './ProductVisual';

type SellerSection =
  | 'dashboard'
  | 'orders'
  | 'products'
  | 'inventory'
  | 'returns'
  | 'reports'
  | 'profile'
  | 'register';

const STUDIO_IMAGE_PRESETS = [
  {label: 'Vitamin C Serum', url: '/src/assets/images/prod_serum_vitamin_c_1796449600766.jpg'},
  {label: 'Bridal Palette', url: '/src/assets/images/prod_bridal_palette_1796449601753.jpg'},
  {label: 'Hair Repair Elixir', url: '/src/assets/images/prod_argan_hair_elixir_1796449601411.jpg'},
  {label: 'Barrier Cream Jar', url: '/src/assets/images/prod_hydrating_cream_1796449601982.jpg'},
  {label: 'Rose Quartz Roller', url: '/src/assets/images/prod_facial_roller_1796449602781.jpg'},
];

function readFileAsDataUrl(file: File, onLoad: (dataUrl: string) => void) {
  const reader = new FileReader();
  reader.onload = () => {
    if (typeof reader.result === 'string') {
      onLoad(reader.result);
    }
  };
  reader.readAsDataURL(file);
}

export function SellerPortal() {
  const {state, activeSellerId, setActiveSellerId, updateOrderStatus, apiPost, apiPatch, notify} =
    useEcosystem();
  const [section, setSection] = useState<SellerSection>('dashboard');

  // Add Product form state
  const [prodName, setProdName] = useState('');
  const [prodBrand, setProdBrand] = useState('');
  const [prodCategory, setProdCategory] = useState('Skin Care');
  const [prodPrice, setProdPrice] = useState('1800');
  const [prodDiscount, setProdDiscount] = useState('1450');
  const [prodStock, setProdStock] = useState('15');
  const [prodSku, setProdSku] = useState('');
  const [prodDesc, setProdDesc] = useState('');
  const [prodImageUrl, setProdImageUrl] = useState(STUDIO_IMAGE_PRESETS[0].url);
  const [prodGallery, setProdGallery] = useState<string[]>([STUDIO_IMAGE_PRESETS[0].url]);

  // Edit Individual Product Modal state
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [editName, setEditName] = useState('');
  const [editDesc, setEditDesc] = useState('');
  const [editPrice, setEditPrice] = useState('');
  const [editDiscount, setEditDiscount] = useState('');
  const [editImage, setEditImage] = useState('');

  // Seller Profile Edit state
  const [profParlour, setProfParlour] = useState('');
  const [profOwner, setProfOwner] = useState('');
  const [profMobile, setProfMobile] = useState('');
  const [profAddress, setProfAddress] = useState('');
  const [profGst, setProfGst] = useState('');
  const [profLogo, setProfLogo] = useState('');
  const [profileInitializedId, setProfileInitializedId] = useState('');

  // Seller Registration form state
  const [regParlour, setRegParlour] = useState('');
  const [regOwner, setRegOwner] = useState('');
  const [regMobile, setRegMobile] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regAddress, setRegAddress] = useState('');
  const [regGst, setRegGst] = useState('');
  const [regLogo, setRegLogo] = useState(STUDIO_IMAGE_PRESETS[3].url);

  const seller = useMemo(() => {
    if (!state) return null;
    return state.sellers.find((s) => s.id === activeSellerId) || state.sellers[0];
  }, [state, activeSellerId]);

  if (!state || !seller) return null;

  if (profileInitializedId !== seller.id) {
    setProfileInitializedId(seller.id);
    setProfParlour(seller.parlourName);
    setProfOwner(seller.ownerName);
    setProfMobile(seller.mobile);
    setProfAddress(seller.address);
    setProfGst(seller.gstNumber);
    setProfLogo(seller.logoUrl);
  }

  const sellerProducts = state.products.filter((p) => p.sellerId === seller.id);
  const sellerOrders = state.orders.filter((o) => o.items.some((i) => i.sellerId === seller.id));
  const sellerInventoryLogs = state.inventoryTransactions.filter((t) => t.sellerId === seller.id);
  const sellerReturns = state.returns.filter((r) => r.sellerId === seller.id);

  const lowStockProducts = sellerProducts.filter((p) => p.stock > 0 && p.stock <= p.lowStockThreshold);
  const outOfStockProducts = sellerProducts.filter((p) => p.stock === 0);
  const pendingOrders = sellerOrders.filter((o) => o.status === 'Order Placed');
  const processingOrders = sellerOrders.filter((o) =>
    [
      'Order Confirmed',
      'Processing',
      'Packed',
      'Ready for Pickup',
      'Delivery Partner Assigned',
      'Picked Up',
      'Out for Delivery',
    ].includes(o.status),
  );
  const completedOrders = sellerOrders.filter((o) => o.status === 'Delivered');
  const totalRevenue = sellerOrders
    .filter((o) => o.status !== 'Cancelled')
    .reduce((sum, o) => sum + o.sellerEarnings, 0);

  const handleAddProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prodName.trim()) return;
    const res = await apiPost('/api/products', {
      sellerId: seller.id,
      name: prodName,
      brand: prodBrand || seller.parlourName,
      category: prodCategory,
      price: Number(prodPrice),
      discountPrice: Number(prodDiscount),
      stock: Number(prodStock),
      sku: prodSku || undefined,
      description: prodDesc.trim() || 'Salon-formulated beauty product crafted for daily care.',
      imageUrl: prodImageUrl,
      galleryImages: prodGallery,
    });
    if (res) {
      setProdName('');
      setProdSku('');
      setProdDesc('');
      notify('Product & image submitted for Super Admin approval', 'success');
    }
  };

  const openEditProduct = (p: Product) => {
    setEditingProduct(p);
    setEditName(p.name);
    setEditDesc(p.description);
    setEditPrice(String(p.price));
    setEditDiscount(String(p.discountPrice));
    setEditImage(p.imageUrl);
  };

  const handleSaveProductEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct) return;
    const res = await apiPatch(`/api/products/${editingProduct.id}`, {
      name: editName,
      description: editDesc,
      price: Number(editPrice),
      discountPrice: Number(editDiscount),
      imageUrl: editImage,
    });
    if (res) {
      setEditingProduct(null);
      notify('Product details & description updated', 'success');
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await apiPatch(`/api/sellers/${seller.id}/profile`, {
      parlourName: profParlour,
      ownerName: profOwner,
      mobile: profMobile,
      address: profAddress,
      gstNumber: profGst,
      logoUrl: profLogo,
    });
    if (res) {
      notify('Parlour profile & logo updated', 'success');
    }
  };

  const handleRegisterSeller = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await apiPost('/api/sellers/register', {
      parlourName: regParlour,
      ownerName: regOwner,
      mobile: regMobile,
      email: regEmail,
      address: regAddress,
      gstNumber: regGst,
      logoUrl: regLogo,
    });
    if (res) {
      setRegParlour('');
      setRegOwner('');
      setRegMobile('');
      setRegEmail('');
      setRegAddress('');
      setRegGst('');
      notify('Parlour registration & logo submitted for Super Admin verification', 'success');
    }
  };

  const exportCsv = () => {
    const header = 'Order ID,Customer,Status,Payment,Seller Earnings\n';
    const rows = sellerOrders
      .map((o) => `${o.id},"${o.customerName}",${o.status},${o.paymentMethod},${o.sellerEarnings}`)
      .join('\n');
    const blob = new Blob([header + rows], {type: 'text/csv'});
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${seller.parlourName.toLowerCase().replace(/\s+/g, '-')}-sales.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-full bg-[#F8FAFC] text-[#0F172A] flex">
      {/* Sidebar */}
      <aside className="w-60 bg-white border-r border-[#E2E8F0] p-4 flex flex-col justify-between shrink-0">
        <div className="space-y-6">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl overflow-hidden bg-[#F1F5F9] border border-[#E2E8F0] shrink-0">
              <ProductVisual imageUrl={seller.logoUrl} name={seller.parlourName} className="w-full h-full" />
            </div>
            <div className="min-w-0">
              <p className="text-[10px] uppercase tracking-wider text-[#64748B] font-semibold">
                Parlour Hub
              </p>
              <h1 className="font-serif text-sm font-semibold text-[#0F172A] truncate">
                {seller.parlourName}
              </h1>
              <p className="text-[11px] text-[#64748B]">
                <span className={seller.status === 'approved' ? 'text-[#16A34A] font-medium' : 'text-[#D97706]'}>
                  {seller.status}
                </span>{' '}
                · {seller.commissionRate}% fee
              </p>
            </div>
          </div>

          <nav className="space-y-1">
            {(
              [
                ['dashboard', 'Overview', BarChart3],
                ['orders', `Orders (${sellerOrders.length})`, ClipboardList],
                ['products', `Products (${sellerProducts.length})`, Store],
                ['inventory', 'Inventory & Stock', Box],
                ['returns', `Returns (${sellerReturns.length})`, RotateCcw],
                ['reports', 'Sales Reports', Download],
                ['profile', 'Parlour Profile & Logo', UserCheck],
                ['register', 'Register Parlour', Plus],
              ] as Array<[SellerSection, string, typeof BarChart3]>
            ).map(([key, label, Icon]) => (
              <button
                key={key}
                type="button"
                onClick={() => setSection(key)}
                className={`w-full px-3 py-2 rounded-lg text-xs font-medium flex items-center gap-2.5 transition-colors cursor-pointer ${
                  section === key
                    ? 'bg-[#0F172A] text-white'
                    : 'text-[#475569] hover:bg-[#F1F5F9] hover:text-[#0F172A]'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{label}</span>
              </button>
            ))}
          </nav>
        </div>

        <div className="pt-4 border-t border-[#E2E8F0] space-y-1.5">
          <label className="block text-[11px] font-medium text-[#64748B]">Switch Seller Account</label>
          <select
            value={seller.id}
            onChange={(e) => setActiveSellerId(e.target.value)}
            className="w-full px-2.5 py-1.5 bg-[#F8FAFC] border border-[#CBD5E1] rounded-md text-xs"
          >
            {state.sellers.map((s) => (
              <option key={s.id} value={s.id}>
                {s.parlourName} ({s.status})
              </option>
            ))}
          </select>
        </div>
      </aside>

      {/* Main Workspace */}
      <main className="flex-1 p-6 sm:p-8 space-y-6 overflow-x-hidden">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#E2E8F0]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full overflow-hidden border border-[#CBD5E1] bg-white shrink-0">
              <ProductVisual imageUrl={seller.logoUrl} name={seller.parlourName} className="w-full h-full" />
            </div>
            <div>
              <p className="text-xs text-[#64748B]">
                Seller Console / {section.charAt(0).toUpperCase() + section.slice(1)}
              </p>
              <h2 className="text-xl font-semibold text-[#0F172A]">
                {seller.parlourName} Operations
              </h2>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setSection('profile')}
              className="px-3 py-2 rounded-lg border border-[#CBD5E1] text-xs font-medium text-[#0F172A] hover:bg-white whitespace-nowrap cursor-pointer"
            >
              Profile & Logo
            </button>
            <button
              type="button"
              onClick={() => setSection('products')}
              className="px-4 py-2 rounded-lg bg-[#881337] hover:bg-[#9D174D] text-white text-xs font-medium flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Product</span>
            </button>
          </div>
        </div>

        {seller.status !== 'approved' && (
          <div className="p-4 bg-[#FFFBEB] border border-[#FDE68A] rounded-xl text-xs text-[#92400E] flex items-center gap-2.5">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>
              This parlour account is currently <strong>{seller.status}</strong>. Switch to Super Admin Website to approve it before publishing products.
            </span>
          </div>
        )}

        {/* DASHBOARD OVERVIEW */}
        {section === 'dashboard' && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                {label: 'Total Products', value: sellerProducts.length, sub: `${outOfStockProducts.length} out of stock`},
                {label: 'Pending Confirmation', value: pendingOrders.length, sub: `${processingOrders.length} in fulfillment`},
                {label: 'Completed Orders', value: completedOrders.length, sub: `${sellerOrders.length} total orders`},
                {label: 'Net Seller Earnings', value: `₹${totalRevenue.toLocaleString('en-IN')}`, sub: `After ${seller.commissionRate}% platform fee`},
              ].map((stat) => (
                <div key={stat.label} className="bg-white border border-[#E2E8F0] rounded-xl p-4">
                  <p className="text-xs text-[#64748B]">{stat.label}</p>
                  <p className="text-2xl font-semibold tabular-nums text-[#0F172A] mt-1">{stat.value}</p>
                  <p className="text-[11px] text-[#64748B] mt-1">{stat.sub}</p>
                </div>
              ))}
            </div>

            {(lowStockProducts.length > 0 || outOfStockProducts.length > 0) && (
              <div className="bg-white border border-[#E2E8F0] rounded-xl p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-[#0F172A]">Low & Out-of-Stock Alerts</h3>
                  <button
                    type="button"
                    onClick={() => setSection('inventory')}
                    className="text-xs text-[#881337] font-medium hover:underline cursor-pointer"
                  >
                    Manage Inventory
                  </button>
                </div>
                <div className="divide-y divide-[#F1F5F9]">
                  {[...outOfStockProducts, ...lowStockProducts].map((p) => (
                    <div key={p.id} className="py-2.5 flex items-center justify-between text-xs">
                      <div>
                        <span className="font-medium text-[#0F172A]">{p.name}</span>
                        <span className="text-[#64748B]"> · SKU {p.sku}</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className={`font-mono font-semibold ${p.stock === 0 ? 'text-[#DC2626]' : 'text-[#D97706]'}`}>
                          {p.stock} units left
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            apiPatch(`/api/products/${p.id}/stock`, {
                              delta: 10,
                              note: 'Quick restock from alert',
                              actor: seller.parlourName,
                            })
                          }
                          className="px-2.5 py-1 rounded bg-[#0F172A] text-white text-[11px] cursor-pointer"
                        >
                          +10 Stock In
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="bg-white border border-[#E2E8F0] rounded-xl overflow-hidden">
              <div className="px-5 py-3.5 border-b border-[#E2E8F0] flex items-center justify-between">
                <h3 className="text-sm font-semibold text-[#0F172A]">Active Order Queue</h3>
                <button
                  type="button"
                  onClick={() => setSection('orders')}
                  className="text-xs text-[#881337] font-medium hover:underline cursor-pointer"
                >
                  Open Full Order Board
                </button>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#F8FAFC] text-[#64748B] border-b border-[#E2E8F0]">
                    <tr>
                      <th className="py-2.5 px-4 font-medium">Order ID</th>
                      <th className="py-2.5 px-4 font-medium">Customer</th>
                      <th className="py-2.5 px-4 font-medium">Items</th>
                      <th className="py-2.5 px-4 font-medium">Status</th>
                      <th className="py-2.5 px-4 font-medium text-right">Earnings</th>
                      <th className="py-2.5 px-4 font-medium text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F1F5F9]">
                    {sellerOrders.map((o) => (
                      <tr key={o.id} className="hover:bg-[#F8FAFC]">
                        <td className="py-3 px-4 font-mono font-medium">{o.id}</td>
                        <td className="py-3 px-4">{o.customerName}</td>
                        <td className="py-3 px-4 text-[#475569]">
                          {o.items.map((i) => `${i.productName} (x${i.quantity})`).join(', ')}
                        </td>
                        <td className="py-3 px-4 font-medium text-[#0F172A]">{o.status}</td>
                        <td className="py-3 px-4 text-right font-mono tabular-nums">
                          ₹{o.sellerEarnings.toLocaleString('en-IN')}
                        </td>
                        <td className="py-3 px-4 text-right">
                          {o.status === 'Order Placed' && (
                            <button
                              type="button"
                              onClick={() => updateOrderStatus(o.id, 'Order Confirmed', seller.parlourName, 'seller')}
                              className="px-3 py-1.5 rounded bg-[#16A34A] text-white text-[11px] font-medium cursor-pointer"
                            >
                              Accept & Confirm
                            </button>
                          )}
                          {o.status === 'Order Confirmed' && (
                            <button
                              type="button"
                              onClick={() => updateOrderStatus(o.id, 'Packed', seller.parlourName, 'seller')}
                              className="px-3 py-1.5 rounded bg-[#0F172A] text-white text-[11px] font-medium cursor-pointer"
                            >
                              Mark Packed
                            </button>
                          )}
                          {o.status === 'Packed' && (
                            <button
                              type="button"
                              onClick={() => updateOrderStatus(o.id, 'Ready for Pickup', seller.parlourName, 'seller')}
                              className="px-3 py-1.5 rounded bg-[#881337] text-white text-[11px] font-medium cursor-pointer"
                            >
                              Ready for Pickup
                            </button>
                          )}
                          {['Ready for Pickup', 'Delivery Partner Assigned', 'Picked Up', 'Out for Delivery', 'Delivered'].includes(o.status) && (
                            <span className="text-[11px] text-[#64748B]">
                              {o.deliveryPartnerName ? `Partner: ${o.deliveryPartnerName}` : 'Awaiting Admin Dispatch'}
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* FULL ORDER MANAGEMENT */}
        {section === 'orders' && (
          <div className="space-y-4">
            {sellerOrders.map((o) => (
              <div key={o.id} className="bg-white border border-[#E2E8F0] rounded-xl p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 text-xs text-[#64748B]">
                      <span className="font-mono font-semibold text-[#0F172A]">{o.id}</span>
                      <span>·</span>
                      <span>{o.customerName}</span>
                      <span>·</span>
                      <span>
                        {o.paymentMethod} ({o.paymentStatus})
                      </span>
                    </div>
                    <p className="text-sm font-semibold text-[#881337] mt-1">Current Stage: {o.status}</p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    {o.status === 'Order Placed' && (
                      <>
                        <button
                          type="button"
                          onClick={() => updateOrderStatus(o.id, 'Order Confirmed', seller.parlourName, 'seller')}
                          className="px-3 py-1.5 rounded-lg bg-[#16A34A] text-white text-xs font-medium cursor-pointer"
                        >
                          Accept & Confirm (Deducts Stock)
                        </button>
                        <button
                          type="button"
                          onClick={() => updateOrderStatus(o.id, 'Cancelled', seller.parlourName, 'seller')}
                          className="px-3 py-1.5 rounded-lg border border-[#FCA5A5] text-[#DC2626] text-xs font-medium cursor-pointer"
                        >
                          Reject
                        </button>
                      </>
                    )}
                    {o.status === 'Order Confirmed' && (
                      <button
                        type="button"
                        onClick={() => updateOrderStatus(o.id, 'Processing', seller.parlourName, 'seller')}
                        className="px-3 py-1.5 rounded-lg bg-[#0F172A] text-white text-xs font-medium cursor-pointer"
                      >
                        Move to Processing
                      </button>
                    )}
                    {o.status === 'Processing' && (
                      <button
                        type="button"
                        onClick={() => updateOrderStatus(o.id, 'Packed', seller.parlourName, 'seller')}
                        className="px-3 py-1.5 rounded-lg bg-[#0F172A] text-white text-xs font-medium cursor-pointer"
                      >
                        Mark Packed
                      </button>
                    )}
                    {o.status === 'Packed' && (
                      <button
                        type="button"
                        onClick={() => updateOrderStatus(o.id, 'Ready for Pickup', seller.parlourName, 'seller')}
                        className="px-3 py-1.5 rounded-lg bg-[#881337] text-white text-xs font-medium flex items-center gap-1.5 cursor-pointer"
                      >
                        <PackageCheck className="w-3.5 h-3.5" />
                        <span>Ready for Pickup</span>
                      </button>
                    )}
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-3 pt-2 border-t border-[#F1F5F9] text-xs">
                  <div>
                    {o.items.map((item) => (
                      <p key={item.productId} className="text-[#334155]">
                        {item.productName} × {item.quantity} — <span className="font-mono">₹{item.lineTotal}</span>
                      </p>
                    ))}
                  </div>
                  <div className="sm:text-right text-[#64748B]">
                    {o.deliveryPartnerName ? (
                      <span>
                        Assigned Partner: <strong className="text-[#0F172A]">{o.deliveryPartnerName}</strong> (
                        {o.deliveryPartnerType})
                      </span>
                    ) : (
                      <span>
                        Ship to: {o.deliveryAddress.line1}, {o.deliveryAddress.city}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* PRODUCTS MANAGEMENT WITH IMAGE UPLOAD & INDIVIDUAL DESCRIPTIONS */}
        {section === 'products' && (
          <div className="grid lg:grid-cols-12 gap-6">
            <form
              onSubmit={handleAddProduct}
              className="lg:col-span-5 bg-white border border-[#E2E8F0] rounded-xl p-5 space-y-3 h-fit"
            >
              <h3 className="text-sm font-semibold text-[#0F172A]">Add New Beauty Product</h3>

              {/* Product Image Upload + Studio Presets */}
              <div className="p-3 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl space-y-2.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-medium text-[#0F172A] flex items-center gap-1.5">
                    <ImagePlus className="w-3.5 h-3.5 text-[#881337]" />
                    <span>Product Images</span>
                  </label>
                  <label className="px-2.5 py-1 rounded bg-[#0F172A] text-white text-[11px] font-medium cursor-pointer">
                    Upload Image
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      className="hidden"
                      onChange={(e) => {
                        const files = Array.from(e.target.files || []);
                        files.forEach((file, idx) => {
                          readFileAsDataUrl(file, (url) => {
                            if (idx === 0) setProdImageUrl(url);
                            setProdGallery((prev) => [url, ...prev.filter((x) => x !== url)].slice(0, 4));
                          });
                        });
                      }}
                    />
                  </label>
                </div>

                <div className="flex items-center gap-3">
                  <div className="w-16 h-16 rounded-lg overflow-hidden bg-white border border-[#CBD5E1] shrink-0">
                    <ProductVisual imageUrl={prodImageUrl} name={prodName || 'Preview'} className="w-full h-full" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <label className="block text-[10px] text-[#64748B] mb-1">Or select salon studio photo</label>
                    <select
                      value={STUDIO_IMAGE_PRESETS.some((p) => p.url === prodImageUrl) ? prodImageUrl : 'custom'}
                      onChange={(e) => {
                        if (e.target.value !== 'custom') {
                          setProdImageUrl(e.target.value);
                          setProdGallery([e.target.value]);
                        }
                      }}
                      className="w-full px-2.5 py-1.5 bg-white border border-[#CBD5E1] rounded-md text-xs"
                    >
                      {STUDIO_IMAGE_PRESETS.map((preset) => (
                        <option key={preset.url} value={preset.url}>
                          {preset.label}
                        </option>
                      ))}
                      {!STUDIO_IMAGE_PRESETS.some((p) => p.url === prodImageUrl) && (
                        <option value="custom">Uploaded Custom Image</option>
                      )}
                    </select>
                  </div>
                </div>
              </div>

              <input
                type="text"
                required
                placeholder="Product Name"
                value={prodName}
                onChange={(e) => setProdName(e.target.value)}
                className="w-full px-3 py-2 border border-[#CBD5E1] rounded-lg text-xs"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  placeholder="Brand"
                  value={prodBrand}
                  onChange={(e) => setProdBrand(e.target.value)}
                  className="px-3 py-2 border border-[#CBD5E1] rounded-lg text-xs"
                />
                <input
                  type="text"
                  placeholder="SKU"
                  value={prodSku}
                  onChange={(e) => setProdSku(e.target.value)}
                  className="px-3 py-2 border border-[#CBD5E1] rounded-lg text-xs font-mono"
                />
              </div>
              <select
                value={prodCategory}
                onChange={(e) => setProdCategory(e.target.value)}
                className="w-full px-3 py-2 border border-[#CBD5E1] rounded-lg text-xs"
              >
                {state.categories.map((c) => (
                  <option key={c.id} value={c.name}>
                    {c.name}
                  </option>
                ))}
              </select>
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="text-[10px] text-[#64748B]">MRP (₹)</label>
                  <input
                    type="number"
                    required
                    value={prodPrice}
                    onChange={(e) => setProdPrice(e.target.value)}
                    className="w-full px-2.5 py-1.5 border border-[#CBD5E1] rounded-lg text-xs font-mono"
                  />
                </div>
                <div>
                  <label className="text-[10px] text-[#64748B]">Offer (₹)</label>
                  <input
                    type="number"
                    required
                    value={prodDiscount}
                    onChange={(e) => setProdDiscount(e.target.value)}
                    className="w-full px-2.5 py-1.5 border border-[#CBD5E1] rounded-lg text-xs font-mono"
                  />
                </div>
                <div>
                  <label className="text-[10px] text-[#64748B]">Stock</label>
                  <input
                    type="number"
                    required
                    value={prodStock}
                    onChange={(e) => setProdStock(e.target.value)}
                    className="w-full px-2.5 py-1.5 border border-[#CBD5E1] rounded-lg text-xs font-mono"
                  />
                </div>
              </div>
              <div>
                <label className="block text-[10px] text-[#64748B] mb-1">Individual Product Description</label>
                <textarea
                  rows={3}
                  required
                  placeholder="Full product description, key botanical ingredients, skin/hair type suitability, and usage instructions..."
                  value={prodDesc}
                  onChange={(e) => setProdDesc(e.target.value)}
                  className="w-full px-3 py-2 border border-[#CBD5E1] rounded-lg text-xs"
                />
              </div>
              <button
                type="submit"
                className="w-full py-2.5 rounded-lg bg-[#0F172A] hover:bg-[#881337] text-white text-xs font-medium cursor-pointer"
              >
                Publish Product for Admin Approval
              </button>
            </form>

            {/* Seller Product Catalog with Individual Descriptions & Edit */}
            <div className="lg:col-span-7 space-y-3">
              {sellerProducts.map((p) => (
                <div key={p.id} className="bg-white border border-[#E2E8F0] rounded-xl p-4 flex gap-4">
                  <div className="w-20 h-20 rounded-lg overflow-hidden bg-[#F1F5F9] shrink-0 border border-[#E2E8F0]">
                    <ProductVisual imageUrl={p.imageUrl} name={p.name} brand={p.brand} className="w-full h-full" />
                  </div>
                  <div className="flex-1 min-w-0 space-y-1">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-[#0F172A] truncate">{p.name}</p>
                        <p className="text-[11px] text-[#64748B]">
                          {p.category} · SKU {p.sku} ·{' '}
                          <span
                            className={
                              p.approvalStatus === 'approved'
                                ? 'text-[#16A34A] font-medium'
                                : p.approvalStatus === 'pending'
                                  ? 'text-[#D97706] font-medium'
                                  : 'text-[#DC2626] font-medium'
                            }
                          >
                            {p.approvalStatus}
                          </span>
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => openEditProduct(p)}
                        className="px-2.5 py-1 rounded-md border border-[#CBD5E1] text-xs font-medium text-[#0F172A] hover:bg-[#F8FAFC] flex items-center gap-1 shrink-0 cursor-pointer"
                      >
                        <Edit3 className="w-3 h-3" />
                        <span>Edit</span>
                      </button>
                    </div>
                    <p className="text-xs text-[#475569] leading-relaxed line-clamp-2">{p.description}</p>
                    <div className="flex items-center gap-4 pt-1 text-xs tabular-nums">
                      <span className="font-semibold text-[#0F172A]">
                        Offer: ₹{p.discountPrice.toLocaleString('en-IN')}
                      </span>
                      <span className="text-[#94A3B8] line-through">MRP: ₹{p.price.toLocaleString('en-IN')}</span>
                      <span className="font-mono text-[#475569]">Stock: {p.stock}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* INVENTORY MANAGEMENT & LEDGER */}
        {section === 'inventory' && (
          <div className="space-y-6">
            <div className="bg-white border border-[#E2E8F0] rounded-xl overflow-hidden">
              <div className="px-5 py-3.5 border-b border-[#E2E8F0]">
                <h3 className="text-sm font-semibold">Stock-In / Stock-Out Controls</h3>
              </div>
              <table className="w-full text-left text-xs">
                <thead className="bg-[#F8FAFC] text-[#64748B] border-b border-[#E2E8F0]">
                  <tr>
                    <th className="py-2.5 px-4 font-medium">Product</th>
                    <th className="py-2.5 px-4 font-medium">SKU</th>
                    <th className="py-2.5 px-4 font-medium text-right">Available</th>
                    <th className="py-2.5 px-4 font-medium text-right">Alert Level</th>
                    <th className="py-2.5 px-4 font-medium text-right">Quick Adjustment</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F1F5F9]">
                  {sellerProducts.map((p) => (
                    <tr key={p.id}>
                      <td className="py-3 px-4 font-medium text-[#0F172A]">{p.name}</td>
                      <td className="py-3 px-4 font-mono text-[#64748B]">{p.sku}</td>
                      <td className="py-3 px-4 text-right font-mono font-semibold tabular-nums">
                        <span className={p.stock <= p.lowStockThreshold ? 'text-[#DC2626]' : 'text-[#0F172A]'}>
                          {p.stock}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right font-mono text-[#64748B]">{p.lowStockThreshold}</td>
                      <td className="py-3 px-4 text-right space-x-2">
                        <button
                          type="button"
                          onClick={() =>
                            apiPatch(`/api/products/${p.id}/stock`, {
                              delta: 5,
                              note: 'Manual Stock-In',
                              actor: seller.parlourName,
                            })
                          }
                          className="px-2.5 py-1 rounded bg-[#0F172A] text-white text-[11px] cursor-pointer"
                        >
                          +5 In
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            apiPatch(`/api/products/${p.id}/stock`, {
                              delta: -1,
                              note: 'Manual Stock-Out',
                              actor: seller.parlourName,
                            })
                          }
                          className="px-2.5 py-1 rounded border border-[#CBD5E1] text-[11px] cursor-pointer"
                        >
                          -1 Out
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="bg-white border border-[#E2E8F0] rounded-xl overflow-hidden">
              <div className="px-5 py-3.5 border-b border-[#E2E8F0]">
                <h3 className="text-sm font-semibold">Inventory Transaction History</h3>
              </div>
              <div className="divide-y divide-[#F1F5F9] text-xs">
                {sellerInventoryLogs.map((log) => (
                  <div key={log.id} className="px-5 py-3 flex items-center justify-between gap-4">
                    <div>
                      <p className="font-medium text-[#0F172A]">
                        {log.productName} · <span className="font-mono text-[#64748B]">{log.type}</span>
                      </p>
                      <p className="text-[#64748B] mt-0.5">{log.note}</p>
                    </div>
                    <div className="text-right font-mono tabular-nums">
                      <span className={log.quantityChange >= 0 ? 'text-[#16A34A]' : 'text-[#DC2626]'}>
                        {log.quantityChange >= 0 ? `+${log.quantityChange}` : log.quantityChange}
                      </span>
                      <p className="text-[11px] text-[#64748B]">
                        {log.previousStock} → {log.newStock}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* RETURNS & EXCHANGES */}
        {section === 'returns' && (
          <div className="space-y-4">
            {sellerReturns.length === 0 ? (
              <div className="bg-white border border-[#E2E8F0] rounded-xl p-8 text-center text-xs text-[#64748B]">
                No return or exchange requests for this parlour.
              </div>
            ) : (
              sellerReturns.map((r) => (
                <div
                  key={r.id}
                  className="bg-white border border-[#E2E8F0] rounded-xl p-5 flex flex-wrap items-center justify-between gap-4"
                >
                  <div className="space-y-1 text-xs">
                    <p className="font-mono font-semibold text-[#0F172A]">
                      {r.id} · {r.requestType} · Order {r.orderId}
                    </p>
                    <p className="font-medium text-[#0F172A]">{r.productName}</p>
                    <p className="text-[#64748B]">
                      Customer: {r.customerName} · Reason: {r.reason}
                    </p>
                    <p className="text-[#881337] font-medium">
                      Status: {r.status} · Refund: {r.refundStatus} (₹{r.refundAmount})
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    {r.status === 'Pending Review' && (
                      <>
                        <button
                          type="button"
                          onClick={() =>
                            apiPatch(`/api/returns/${r.id}`, {
                              status: 'Approved',
                              actor: seller.parlourName,
                              role: 'seller',
                            })
                          }
                          className="px-3 py-1.5 rounded-lg bg-[#16A34A] text-white text-xs font-medium cursor-pointer"
                        >
                          Approve {r.requestType}
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            apiPatch(`/api/returns/${r.id}`, {
                              status: 'Rejected',
                              actor: seller.parlourName,
                              role: 'seller',
                            })
                          }
                          className="px-3 py-1.5 rounded-lg border border-[#FCA5A5] text-[#DC2626] text-xs font-medium cursor-pointer"
                        >
                          Reject
                        </button>
                      </>
                    )}
                    {(r.status === 'Approved' || r.status === 'Pickup Assigned') && (
                      <button
                        type="button"
                        onClick={() =>
                          apiPatch(`/api/returns/${r.id}`, {
                            status: 'Collected & Inspected',
                            restock: true,
                            actor: seller.parlourName,
                            role: 'seller',
                          })
                        }
                        className="px-3 py-1.5 rounded-lg bg-[#0F172A] text-white text-xs font-medium flex items-center gap-1.5 cursor-pointer"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Inspect & Restock</span>
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* SALES REPORTS */}
        {section === 'reports' && (
          <div className="bg-white border border-[#E2E8F0] rounded-xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-semibold text-[#0F172A]">Seller Sales & Revenue Ledger</h3>
                <p className="text-xs text-[#64748B]">Daily / Weekly / Monthly consolidated earnings report</p>
              </div>
              <button
                type="button"
                onClick={exportCsv}
                className="px-3.5 py-2 rounded-lg bg-[#0F172A] text-white text-xs font-medium flex items-center gap-1.5 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export CSV</span>
              </button>
            </div>

            <table className="w-full text-left text-xs">
              <thead className="bg-[#F8FAFC] text-[#64748B] border-b border-[#E2E8F0]">
                <tr>
                  <th className="py-2.5 px-3 font-medium">Order</th>
                  <th className="py-2.5 px-3 font-medium">Date</th>
                  <th className="py-2.5 px-3 font-medium">Payment</th>
                  <th className="py-2.5 px-3 font-medium text-right">Gross</th>
                  <th className="py-2.5 px-3 font-medium text-right">Commission</th>
                  <th className="py-2.5 px-3 font-medium text-right">Seller Net</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1F5F9] tabular-nums">
                {sellerOrders.map((o) => (
                  <tr key={o.id}>
                    <td className="py-2.5 px-3 font-mono font-medium">{o.id}</td>
                    <td className="py-2.5 px-3 text-[#64748B]">{new Date(o.createdAt).toLocaleDateString('en-IN')}</td>
                    <td className="py-2.5 px-3">{o.paymentMethod}</td>
                    <td className="py-2.5 px-3 text-right font-mono">₹{o.totalAmount.toLocaleString('en-IN')}</td>
                    <td className="py-2.5 px-3 text-right font-mono text-[#64748B]">-₹{o.platformCommission}</td>
                    <td className="py-2.5 px-3 text-right font-mono font-semibold text-[#16A34A]">
                      ₹{o.sellerEarnings.toLocaleString('en-IN')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* PARLOUR PROFILE & PROFILE IMAGE / LOGO */}
        {section === 'profile' && (
          <form
            onSubmit={handleSaveProfile}
            className="max-w-xl bg-white border border-[#E2E8F0] rounded-xl p-6 space-y-4"
          >
            <h3 className="text-base font-semibold text-[#0F172A]">Parlour Profile & Brand Logo</h3>
            <div className="p-4 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl flex items-center gap-4">
              <div className="w-20 h-20 rounded-xl overflow-hidden bg-white border border-[#CBD5E1] shrink-0">
                <ProductVisual imageUrl={profLogo} name={profParlour} className="w-full h-full" />
              </div>
              <div className="flex-1 space-y-2">
                <p className="text-xs font-medium text-[#0F172A]">Parlour Profile Photo / Brand Logo</p>
                <div className="flex flex-wrap gap-2">
                  <label className="px-3 py-1.5 rounded-lg bg-[#0F172A] text-white text-xs font-medium cursor-pointer">
                    Upload Parlour Image
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) readFileAsDataUrl(file, setProfLogo);
                      }}
                    />
                  </label>
                  <select
                    value={STUDIO_IMAGE_PRESETS.some((p) => p.url === profLogo) ? profLogo : 'custom'}
                    onChange={(e) => {
                      if (e.target.value !== 'custom') setProfLogo(e.target.value);
                    }}
                    className="px-2.5 py-1.5 bg-white border border-[#CBD5E1] rounded-lg text-xs"
                  >
                    {STUDIO_IMAGE_PRESETS.map((p) => (
                      <option key={p.url} value={p.url}>
                        Preset: {p.label}
                      </option>
                    ))}
                    {!STUDIO_IMAGE_PRESETS.some((p) => p.url === profLogo) && (
                      <option value="custom">Uploaded Profile Image</option>
                    )}
                  </select>
                </div>
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block text-[#64748B] mb-1">Parlour Name</label>
                <input
                  type="text"
                  required
                  value={profParlour}
                  onChange={(e) => setProfParlour(e.target.value)}
                  className="w-full px-3 py-2 border border-[#CBD5E1] rounded-lg"
                />
              </div>
              <div>
                <label className="block text-[#64748B] mb-1">Owner Name</label>
                <input
                  type="text"
                  required
                  value={profOwner}
                  onChange={(e) => setProfOwner(e.target.value)}
                  className="w-full px-3 py-2 border border-[#CBD5E1] rounded-lg"
                />
              </div>
              <div>
                <label className="block text-[#64748B] mb-1">Mobile Number</label>
                <input
                  type="tel"
                  required
                  value={profMobile}
                  onChange={(e) => setProfMobile(e.target.value)}
                  className="w-full px-3 py-2 border border-[#CBD5E1] rounded-lg"
                />
              </div>
              <div>
                <label className="block text-[#64748B] mb-1">GST Number</label>
                <input
                  type="text"
                  value={profGst}
                  onChange={(e) => setProfGst(e.target.value)}
                  className="w-full px-3 py-2 border border-[#CBD5E1] rounded-lg font-mono"
                />
              </div>
            </div>
            <div className="text-xs">
              <label className="block text-[#64748B] mb-1">Business Address</label>
              <input
                type="text"
                required
                value={profAddress}
                onChange={(e) => setProfAddress(e.target.value)}
                className="w-full px-3 py-2 border border-[#CBD5E1] rounded-lg"
              />
            </div>

            <button
              type="submit"
              className="px-5 py-2.5 rounded-lg bg-[#881337] hover:bg-[#9D174D] text-white text-xs font-medium cursor-pointer"
            >
              Save Parlour Profile & Logo
            </button>
          </form>
        )}

        {/* PARLOUR REGISTRATION WITH LOGO UPLOAD */}
        {section === 'register' && (
          <form
            onSubmit={handleRegisterSeller}
            className="max-w-xl bg-white border border-[#E2E8F0] rounded-xl p-6 space-y-3"
          >
            <h3 className="text-base font-semibold text-[#0F172A]">Register New Beauty Parlour / Seller</h3>
            <p className="text-xs text-[#64748B]">
              Upload your parlour profile logo and business credentials for Super Admin approval.
            </p>
            <div className="p-3 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl flex items-center gap-3">
              <div className="w-14 h-14 rounded-lg overflow-hidden bg-white border border-[#CBD5E1] shrink-0">
                <ProductVisual imageUrl={regLogo} name={regParlour || 'Parlour Logo'} className="w-full h-full" />
              </div>
              <label className="px-3 py-1.5 rounded-lg bg-[#0F172A] text-white text-xs font-medium cursor-pointer">
                Upload Parlour Logo
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) readFileAsDataUrl(file, setRegLogo);
                  }}
                />
              </label>
            </div>
            <div className="grid sm:grid-cols-2 gap-3">
              <input
                type="text"
                required
                placeholder="Parlour Name"
                value={regParlour}
                onChange={(e) => setRegParlour(e.target.value)}
                className="px-3 py-2 border border-[#CBD5E1] rounded-lg text-xs"
              />
              <input
                type="text"
                required
                placeholder="Owner Full Name"
                value={regOwner}
                onChange={(e) => setRegOwner(e.target.value)}
                className="px-3 py-2 border border-[#CBD5E1] rounded-lg text-xs"
              />
              <input
                type="tel"
                required
                placeholder="Mobile Number"
                value={regMobile}
                onChange={(e) => setRegMobile(e.target.value)}
                className="px-3 py-2 border border-[#CBD5E1] rounded-lg text-xs"
              />
              <input
                type="email"
                required
                placeholder="Business Email"
                value={regEmail}
                onChange={(e) => setRegEmail(e.target.value)}
                className="px-3 py-2 border border-[#CBD5E1] rounded-lg text-xs"
              />
            </div>
            <input
              type="text"
              required
              placeholder="Business Address"
              value={regAddress}
              onChange={(e) => setRegAddress(e.target.value)}
              className="w-full px-3 py-2 border border-[#CBD5E1] rounded-lg text-xs"
            />
            <input
              type="text"
              placeholder="GST Number (Optional)"
              value={regGst}
              onChange={(e) => setRegGst(e.target.value)}
              className="w-full px-3 py-2 border border-[#CBD5E1] rounded-lg text-xs font-mono"
            />
            <button
              type="submit"
              className="px-5 py-2.5 rounded-lg bg-[#881337] text-white text-xs font-medium cursor-pointer"
            >
              Submit Parlour Registration
            </button>
          </form>
        )}
      </main>

      {/* EDIT INDIVIDUAL PRODUCT MODAL */}
      {editingProduct && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveProductEdit}
            className="bg-white rounded-2xl max-w-lg w-full p-5 border border-[#E2E8F0] shadow-2xl space-y-3"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-semibold text-[#0F172A]">Edit Product & Description</h3>
              <button
                type="button"
                onClick={() => setEditingProduct(null)}
                className="p-1 rounded hover:bg-black/5 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex items-center gap-3 p-3 bg-[#F8FAFC] rounded-xl border border-[#E2E8F0]">
              <div className="w-14 h-14 rounded-lg overflow-hidden bg-white border border-[#CBD5E1] shrink-0">
                <ProductVisual imageUrl={editImage} name={editName} className="w-full h-full" />
              </div>
              <label className="px-3 py-1.5 rounded-lg bg-[#0F172A] text-white text-xs font-medium cursor-pointer">
                Change Product Image
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) readFileAsDataUrl(file, setEditImage);
                  }}
                />
              </label>
            </div>
            <input
              type="text"
              required
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
              className="w-full px-3 py-2 border border-[#CBD5E1] rounded-lg text-xs"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                type="number"
                required
                value={editPrice}
                onChange={(e) => setEditPrice(e.target.value)}
                placeholder="MRP"
                className="px-3 py-2 border border-[#CBD5E1] rounded-lg text-xs font-mono"
              />
              <input
                type="number"
                required
                value={editDiscount}
                onChange={(e) => setEditDiscount(e.target.value)}
                placeholder="Offer Price"
                className="px-3 py-2 border border-[#CBD5E1] rounded-lg text-xs font-mono"
              />
            </div>
            <div>
              <label className="block text-[11px] text-[#64748B] mb-1">Individual Product Description</label>
              <textarea
                rows={4}
                required
                value={editDesc}
                onChange={(e) => setEditDesc(e.target.value)}
                className="w-full px-3 py-2 border border-[#CBD5E1] rounded-lg text-xs"
              />
            </div>
            <button
              type="submit"
              className="w-full py-2.5 rounded-lg bg-[#881337] text-white text-xs font-medium cursor-pointer"
            >
              Save Product Changes
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
