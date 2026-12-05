import React, {useState} from 'react';
import {
  Activity,
  BarChart3,
  Box,
  Check,
  CreditCard,
  Download,
  Layers,
  LayoutDashboard,
  RotateCcw,
  Settings,
  Shield,
  Store,
  Tag,
  Truck,
  Users,
} from 'lucide-react';
import {useEcosystem} from '../context/EcosystemContext';
import {ProductVisual} from './ProductVisual';

type AdminSection =
  | 'overview'
  | 'orders'
  | 'sellers'
  | 'products'
  | 'inventory'
  | 'delivery'
  | 'payments'
  | 'returns'
  | 'marketing'
  | 'customers'
  | 'reports'
  | 'settings';

export function SuperAdminPortal() {
  const {state, apiPost, apiPatch, updateOrderStatus, notify} = useEcosystem();
  const [section, setSection] = useState<AdminSection>('overview');
  const [selectedPartners, setSelectedPartners] = useState<Record<string, string>>({});

  // New Coupon state
  const [cpnCode, setCpnCode] = useState('');
  const [cpnType, setCpnType] = useState<'percentage' | 'fixed'>('percentage');
  const [cpnValue, setCpnValue] = useState('10');
  const [cpnMin, setCpnMin] = useState('999');

  // New Category state
  const [newCatName, setNewCatName] = useState('');

  // New Banner state
  const [banTitle, setBanTitle] = useState('');
  const [banSubtitle, setBanSubtitle] = useState('');

  if (!state) return null;

  const totalRevenue = state.orders
    .filter((o) => o.status !== 'Cancelled')
    .reduce((sum, o) => sum + o.totalAmount, 0);
  const totalCommission = state.orders
    .filter((o) => o.status !== 'Cancelled')
    .reduce((sum, o) => sum + o.platformCommission, 0);
  const totalRefunds = state.returns
    .filter((r) => r.refundStatus === 'Completed')
    .reduce((sum, r) => sum + r.refundAmount, 0);
  const approvedPartners = state.deliveryPartners.filter((d) => d.status === 'approved');
  const readyForDispatch = state.orders.filter((o) => o.status === 'Ready for Pickup');

  const exportFullReport = () => {
    const header = 'Order ID,Customer,Seller,Payment Method,Payment Status,Status,Total,Platform Commission\n';
    const rows = state.orders
      .map(
        (o) =>
          `${o.id},"${o.customerName}","${o.items[0]?.sellerName}",${o.paymentMethod},${o.paymentStatus},${o.status},${o.totalAmount},${o.platformCommission}`,
      )
      .join('\n');
    const blob = new Blob([header + rows], {type: 'text/csv'});
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'velvet-bloom-super-admin-report.csv';
    a.click();
    URL.revokeObjectURL(url);
    notify('Exported platform report CSV', 'success');
  };

  return (
    <div className="min-h-full bg-[#F8FAFC] text-[#0F172A] flex">
      {/* Super Admin Sidebar */}
      <aside className="w-60 bg-[#0F172A] text-white p-4 flex flex-col justify-between shrink-0">
        <div className="space-y-5">
          <div className="px-2">
            <p className="text-[10px] uppercase tracking-[0.16em] text-[#94A3B8]">
              Central Governance · Website Only
            </p>
            <h1 className="font-serif text-lg font-semibold mt-1">{state.settings.siteName} Admin</h1>
          </div>

          <nav className="space-y-0.5">
            {(
              [
                ['overview', 'Dashboard Overview', LayoutDashboard],
                ['orders', `Orders & Dispatch (${readyForDispatch.length})`, Truck],
                ['sellers', 'Parlours / Sellers', Store],
                ['products', 'Products & Categories', Layers],
                ['inventory', 'Inventory Monitor', Box],
                ['delivery', 'Delivery Partners', Activity],
                ['payments', 'Payments & Settlements', CreditCard],
                ['returns', 'Returns & Refunds', RotateCcw],
                ['marketing', 'Coupons & Banners', Tag],
                ['customers', 'Customers & Support', Users],
                ['reports', 'Reports & Audit Logs', BarChart3],
                ['settings', 'Website Settings', Settings],
              ] as Array<[AdminSection, string, typeof LayoutDashboard]>
            ).map(([key, label, Icon]) => (
              <button
                key={key}
                type="button"
                onClick={() => setSection(key)}
                className={`w-full px-3 py-2 rounded-lg text-xs font-medium flex items-center gap-2.5 transition-colors cursor-pointer ${
                  section === key
                    ? 'bg-[#881337] text-white'
                    : 'text-[#CBD5E1] hover:bg-white/10 hover:text-white'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">{label}</span>
              </button>
            ))}
          </nav>
        </div>

        <div className="px-2 pt-4 border-t border-white/10 text-[11px] text-[#94A3B8]">
          <p className="flex items-center gap-1.5 text-white font-medium">
            <Shield className="w-3.5 h-3.5 text-[#F43F5E]" />
            <span>Super Admin (2FA Active)</span>
          </p>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-6 sm:p-8 space-y-6 overflow-x-hidden">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#E2E8F0]">
          <div>
            <p className="text-xs text-[#64748B]">Super Admin Console / {section.toUpperCase()}</p>
            <h2 className="text-xl font-semibold text-[#0F172A] mt-0.5">
              Platform Control & Operations
            </h2>
          </div>
          <button
            type="button"
            onClick={exportFullReport}
            className="px-4 py-2 rounded-lg bg-[#0F172A] hover:bg-[#1E293B] text-white text-xs font-medium flex items-center gap-1.5 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export Report (CSV)</span>
          </button>
        </div>

        {/* OVERVIEW */}
        {section === 'overview' && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                {label: 'Total Revenue', value: `₹${totalRevenue.toLocaleString('en-IN')}`, sub: `Commission: ₹${totalCommission.toLocaleString('en-IN')}`},
                {label: 'Total Orders', value: state.orders.length, sub: `${readyForDispatch.length} ready for pickup`},
                {label: 'Registered Parlours', value: state.sellers.length, sub: `${state.sellers.filter((s) => s.status === 'pending').length} awaiting approval`},
                {label: 'Customers & Partners', value: `${state.customers.length} / ${state.deliveryPartners.length}`, sub: `Refunded: ₹${totalRefunds}`},
              ].map((kpi) => (
                <div key={kpi.label} className="bg-white border border-[#E2E8F0] rounded-xl p-4">
                  <p className="text-xs text-[#64748B]">{kpi.label}</p>
                  <p className="text-2xl font-semibold tabular-nums text-[#0F172A] mt-1">{kpi.value}</p>
                  <p className="text-[11px] text-[#64748B] mt-1">{kpi.sub}</p>
                </div>
              ))}
            </div>

            {/* Dispatch Priority Table */}
            <div className="bg-white border border-[#E2E8F0] rounded-xl overflow-hidden">
              <div className="px-5 py-3.5 border-b border-[#E2E8F0] flex items-center justify-between">
                <h3 className="text-sm font-semibold">Orders Awaiting Delivery Partner Assignment</h3>
                <button
                  type="button"
                  onClick={() => setSection('orders')}
                  className="text-xs font-medium text-[#881337] hover:underline cursor-pointer"
                >
                  View All Orders
                </button>
              </div>
              {readyForDispatch.length === 0 ? (
                <p className="p-6 text-xs text-[#64748B]">
                  All packed orders currently have assigned delivery partners.
                </p>
              ) : (
                <div className="divide-y divide-[#F1F5F9]">
                  {readyForDispatch.map((order) => (
                    <div key={order.id} className="p-4 flex flex-wrap items-center justify-between gap-4 text-xs">
                      <div>
                        <p className="font-mono font-semibold text-[#0F172A]">
                          {order.id} · ₹{order.totalAmount.toLocaleString('en-IN')} ({order.paymentMethod})
                        </p>
                        <p className="text-[#64748B] mt-0.5">
                          Pickup: {order.items[0]?.sellerName} → Drop: {order.deliveryAddress.city} ({order.customerName})
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <select
                          value={selectedPartners[order.id] || approvedPartners[0]?.id || ''}
                          onChange={(e) => setSelectedPartners((prev) => ({...prev, [order.id]: e.target.value}))}
                          className="px-3 py-1.5 border border-[#CBD5E1] rounded-lg text-xs"
                        >
                          {approvedPartners.map((p) => (
                            <option key={p.id} value={p.id}>
                              {p.fullName} ({p.partnerType})
                            </option>
                          ))}
                        </select>
                        <button
                          type="button"
                          onClick={async () => {
                            const pid = selectedPartners[order.id] || approvedPartners[0]?.id;
                            if (!pid) return;
                            const res = await apiPost(`/api/orders/${order.id}/assign-delivery`, {partnerId: pid});
                            if (res) notify(`Assigned delivery partner to ${order.id}`, 'success');
                          }}
                          className="px-3.5 py-1.5 rounded-lg bg-[#881337] text-white font-medium cursor-pointer"
                        >
                          Assign Partner
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ORDERS & DISPATCH */}
        {section === 'orders' && (
          <div className="bg-white border border-[#E2E8F0] rounded-xl overflow-hidden">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F8FAFC] text-[#64748B] border-b border-[#E2E8F0]">
                <tr>
                  <th className="py-2.5 px-4 font-medium">Order ID</th>
                  <th className="py-2.5 px-4 font-medium">Customer & Parlour</th>
                  <th className="py-2.5 px-4 font-medium">Stage</th>
                  <th className="py-2.5 px-4 font-medium">Partner</th>
                  <th className="py-2.5 px-4 font-medium text-right">Amount</th>
                  <th className="py-2.5 px-4 font-medium text-right">Controls</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1F5F9]">
                {state.orders.map((o) => (
                  <tr key={o.id}>
                    <td className="py-3 px-4 font-mono font-semibold">{o.id}</td>
                    <td className="py-3 px-4">
                      <p className="font-medium text-[#0F172A]">{o.customerName}</p>
                      <p className="text-[11px] text-[#64748B]">{o.items[0]?.sellerName}</p>
                    </td>
                    <td className="py-3 px-4 font-medium text-[#881337]">{o.status}</td>
                    <td className="py-3 px-4 text-[#475569]">
                      {o.deliveryPartnerName ? `${o.deliveryPartnerName} (${o.deliveryPartnerType})` : 'Unassigned'}
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums">
                      ₹{o.totalAmount.toLocaleString('en-IN')}
                    </td>
                    <td className="py-3 px-4 text-right">
                      {o.status === 'Ready for Pickup' && (
                        <div className="inline-flex items-center gap-1.5">
                          <select
                            value={selectedPartners[o.id] || approvedPartners[0]?.id || ''}
                            onChange={(e) => setSelectedPartners((prev) => ({...prev, [o.id]: e.target.value}))}
                            className="px-2 py-1 border border-[#CBD5E1] rounded text-[11px]"
                          >
                            {approvedPartners.map((p) => (
                              <option key={p.id} value={p.id}>
                                {p.fullName}
                              </option>
                            ))}
                          </select>
                          <button
                            type="button"
                            onClick={() =>
                              apiPost(`/api/orders/${o.id}/assign-delivery`, {
                                partnerId: selectedPartners[o.id] || approvedPartners[0]?.id,
                              })
                            }
                            className="px-2.5 py-1 rounded bg-[#881337] text-white text-[11px] cursor-pointer"
                          >
                            Assign
                          </button>
                        </div>
                      )}
                      {o.status === 'Order Placed' && (
                        <button
                          type="button"
                          onClick={() => updateOrderStatus(o.id, 'Order Confirmed', 'Super Admin', 'admin')}
                          className="px-2.5 py-1 rounded bg-[#0F172A] text-white text-[11px] cursor-pointer"
                        >
                          Confirm Order
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* SELLERS MANAGEMENT */}
        {section === 'sellers' && (
          <div className="bg-white border border-[#E2E8F0] rounded-xl overflow-hidden">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F8FAFC] text-[#64748B] border-b border-[#E2E8F0]">
                <tr>
                  <th className="py-2.5 px-4 font-medium">Beauty Parlour</th>
                  <th className="py-2.5 px-4 font-medium">Owner & GST</th>
                  <th className="py-2.5 px-4 font-medium text-right">Commission %</th>
                  <th className="py-2.5 px-4 font-medium">Status</th>
                  <th className="py-2.5 px-4 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1F5F9]">
                {state.sellers.map((s) => (
                  <tr key={s.id}>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full overflow-hidden border border-[#E2E8F0] bg-[#F8FAFC] shrink-0">
                          <ProductVisual imageUrl={s.logoUrl} name={s.parlourName} className="w-full h-full" />
                        </div>
                        <div>
                          <p className="font-semibold text-[#0F172A]">{s.parlourName}</p>
                          <p className="text-[11px] text-[#64748B]">{s.address}, {s.city}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <p>{s.ownerName}</p>
                      <p className="text-[11px] font-mono text-[#64748B]">{s.gstNumber}</p>
                    </td>
                    <td className="py-3 px-4 text-right font-mono">{s.commissionRate}%</td>
                    <td className="py-3 px-4 font-medium">
                      <span className={s.status === 'approved' ? 'text-[#16A34A]' : 'text-[#D97706]'}>
                        {s.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right space-x-2">
                      {s.status !== 'approved' && (
                        <button
                          type="button"
                          onClick={() => apiPatch(`/api/sellers/${s.id}/status`, {status: 'approved'})}
                          className="px-2.5 py-1 rounded bg-[#16A34A] text-white text-[11px] cursor-pointer"
                        >
                          Approve
                        </button>
                      )}
                      {s.status === 'approved' && (
                        <button
                          type="button"
                          onClick={() => apiPatch(`/api/sellers/${s.id}/status`, {status: 'deactivated'})}
                          className="px-2.5 py-1 rounded border border-[#FCA5A5] text-[#DC2626] text-[11px] cursor-pointer"
                        >
                          Deactivate
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* PRODUCTS & CATEGORIES */}
        {section === 'products' && (
          <div className="space-y-6">
            <div className="bg-white border border-[#E2E8F0] rounded-xl overflow-hidden">
              <div className="px-5 py-3.5 border-b border-[#E2E8F0]">
                <h3 className="text-sm font-semibold">All Parlour Products & Approvals</h3>
              </div>
              <table className="w-full text-left text-xs">
                <thead className="bg-[#F8FAFC] text-[#64748B] border-b border-[#E2E8F0]">
                  <tr>
                    <th className="py-2.5 px-4 font-medium">Product</th>
                    <th className="py-2.5 px-4 font-medium">Parlour</th>
                    <th className="py-2.5 px-4 font-medium text-right">Price</th>
                    <th className="py-2.5 px-4 font-medium">Approval</th>
                    <th className="py-2.5 px-4 font-medium text-right">Moderation</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F1F5F9]">
                  {state.products.map((p) => (
                    <tr key={p.id}>
                      <td className="py-3 px-4 max-w-xs">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-lg overflow-hidden border border-[#E2E8F0] bg-[#F8FAFC] shrink-0">
                            <ProductVisual imageUrl={p.imageUrl} name={p.name} className="w-full h-full" />
                          </div>
                          <div className="min-w-0">
                            <p className="font-medium text-[#0F172A] truncate">{p.name}</p>
                            <p className="text-[11px] text-[#64748B] truncate">{p.category} · SKU {p.sku}</p>
                            <p className="text-[11px] text-[#475569] line-clamp-1 mt-0.5">{p.description}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-[#475569]">{p.sellerName}</td>
                      <td className="py-3 px-4 text-right font-mono">₹{p.discountPrice}</td>
                      <td className="py-3 px-4 font-medium">
                        <span className={p.approvalStatus === 'approved' ? 'text-[#16A34A]' : 'text-[#D97706]'}>
                          {p.approvalStatus}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right space-x-2">
                        {p.approvalStatus !== 'approved' && (
                          <button
                            type="button"
                            onClick={() => apiPatch(`/api/products/${p.id}/admin`, {approvalStatus: 'approved'})}
                            className="px-2.5 py-1 rounded bg-[#16A34A] text-white text-[11px] cursor-pointer"
                          >
                            Approve
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => apiPatch(`/api/products/${p.id}/admin`, {featured: !p.featured})}
                          className="px-2.5 py-1 rounded border border-[#CBD5E1] text-[11px] cursor-pointer"
                        >
                          {p.featured ? 'Unfeature' : 'Feature'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="bg-white border border-[#E2E8F0] rounded-xl p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="text-sm font-semibold">Category Management</h3>
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    if (!newCatName.trim()) return;
                    await apiPost('/api/categories', {name: newCatName});
                    setNewCatName('');
                  }}
                  className="flex gap-2"
                >
                  <input
                    type="text"
                    placeholder="New Category Name"
                    value={newCatName}
                    onChange={(e) => setNewCatName(e.target.value)}
                    className="px-3 py-1.5 border border-[#CBD5E1] rounded-lg text-xs"
                  />
                  <button type="submit" className="px-3 py-1.5 rounded-lg bg-[#0F172A] text-white text-xs cursor-pointer">
                    Add Category
                  </button>
                </form>
              </div>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2.5 text-xs">
                {state.categories.map((cat) => (
                  <div key={cat.id} className="p-3 bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg flex items-center justify-between">
                    <div>
                      <p className="font-medium text-[#0F172A]">{cat.name}</p>
                      <p className="text-[11px] text-[#64748B]">{cat.subcategories.join(', ')}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => apiPatch(`/api/categories/${cat.id}`)}
                      className={`px-2.5 py-1 rounded text-[11px] font-medium cursor-pointer ${
                        cat.enabled ? 'bg-[#16A34A]/10 text-[#16A34A]' : 'bg-[#E2E8F0] text-[#64748B]'
                      }`}
                    >
                      {cat.enabled ? 'Enabled' : 'Disabled'}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* INVENTORY MONITOR */}
        {section === 'inventory' && (
          <div className="bg-white border border-[#E2E8F0] rounded-xl overflow-hidden">
            <div className="px-5 py-3.5 border-b border-[#E2E8F0]">
              <h3 className="text-sm font-semibold">Cross-Parlour Inventory & Stock Discrepancy Monitor</h3>
            </div>
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F8FAFC] text-[#64748B] border-b border-[#E2E8F0]">
                <tr>
                  <th className="py-2.5 px-4 font-medium">Product</th>
                  <th className="py-2.5 px-4 font-medium">Parlour</th>
                  <th className="py-2.5 px-4 font-medium text-right">Stock</th>
                  <th className="py-2.5 px-4 font-medium text-right">Threshold</th>
                  <th className="py-2.5 px-4 font-medium">Health</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1F5F9]">
                {state.products.map((p) => (
                  <tr key={p.id}>
                    <td className="py-3 px-4 font-medium">{p.name}</td>
                    <td className="py-3 px-4 text-[#64748B]">{p.sellerName}</td>
                    <td className="py-3 px-4 text-right font-mono">{p.stock}</td>
                    <td className="py-3 px-4 text-right font-mono">{p.lowStockThreshold}</td>
                    <td className="py-3 px-4 font-medium">
                      {p.stock === 0 ? (
                        <span className="text-[#DC2626]">Out of Stock</span>
                      ) : p.stock <= p.lowStockThreshold ? (
                        <span className="text-[#D97706]">Low Stock</span>
                      ) : (
                        <span className="text-[#16A34A]">Healthy</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* DELIVERY PARTNERS */}
        {section === 'delivery' && (
          <div className="bg-white border border-[#E2E8F0] rounded-xl overflow-hidden">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F8FAFC] text-[#64748B] border-b border-[#E2E8F0]">
                <tr>
                  <th className="py-2.5 px-4 font-medium">Partner</th>
                  <th className="py-2.5 px-4 font-medium">Type & Service</th>
                  <th className="py-2.5 px-4 font-medium text-right">Completed</th>
                  <th className="py-2.5 px-4 font-medium text-right">Earnings</th>
                  <th className="py-2.5 px-4 font-medium">Status</th>
                  <th className="py-2.5 px-4 font-medium text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1F5F9]">
                {state.deliveryPartners.map((d) => (
                  <tr key={d.id}>
                    <td className="py-3 px-4">
                      <p className="font-semibold">{d.fullName}</p>
                      <p className="text-[11px] text-[#64748B]">{d.mobile} · {d.vehicleDetails}</p>
                    </td>
                    <td className="py-3 px-4">
                      <p>{d.partnerType}</p>
                      <p className="text-[11px] text-[#64748B]">{d.serviceName}</p>
                    </td>
                    <td className="py-3 px-4 text-right font-mono">{d.completedDeliveries}</td>
                    <td className="py-3 px-4 text-right font-mono">₹{d.totalEarnings.toLocaleString('en-IN')}</td>
                    <td className="py-3 px-4 font-medium">
                      <span className={d.status === 'approved' ? 'text-[#16A34A]' : 'text-[#D97706]'}>
                        {d.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      {d.status !== 'approved' ? (
                        <button
                          type="button"
                          onClick={() => apiPatch(`/api/delivery-partners/${d.id}/status`, {status: 'approved', available: true})}
                          className="px-2.5 py-1 rounded bg-[#16A34A] text-white text-[11px] cursor-pointer"
                        >
                          Verify & Approve
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => apiPatch(`/api/delivery-partners/${d.id}/status`, {status: 'deactivated', available: false})}
                          className="px-2.5 py-1 rounded border border-[#FCA5A5] text-[#DC2626] text-[11px] cursor-pointer"
                        >
                          Deactivate
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* PAYMENTS & SETTLEMENTS */}
        {section === 'payments' && (
          <div className="space-y-6">
            <div className="bg-white border border-[#E2E8F0] rounded-xl overflow-hidden">
              <div className="px-5 py-3.5 border-b border-[#E2E8F0] flex items-center justify-between gap-2">
                <h3 className="text-sm font-semibold">Delivery Partner Withdrawal Requests</h3>
                <span className="text-xs text-[#64748B] tabular-nums">
                  Pending: {state.deliveryPayouts.filter((p) => p.status === 'Pending').length}
                </span>
              </div>
              <table className="w-full text-left text-xs">
                <thead className="bg-[#F8FAFC] text-[#64748B] border-b border-[#E2E8F0]">
                  <tr>
                    <th className="py-2.5 px-4 font-medium">Payout ID</th>
                    <th className="py-2.5 px-4 font-medium">Delivery Partner</th>
                    <th className="py-2.5 px-4 font-medium">Method & Account</th>
                    <th className="py-2.5 px-4 font-medium text-right">Amount</th>
                    <th className="py-2.5 px-4 font-medium">Status</th>
                    <th className="py-2.5 px-4 font-medium text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F1F5F9] tabular-nums">
                  {state.deliveryPayouts.map((p) => (
                    <tr key={p.id}>
                      <td className="py-3 px-4 font-mono font-semibold">{p.id}</td>
                      <td className="py-3 px-4">
                        <p className="font-medium text-[#0F172A]">{p.partnerName}</p>
                        <p className="text-[11px] text-[#64748B]">{p.requestedAt}</p>
                      </td>
                      <td className="py-3 px-4">
                        <p>{p.method}</p>
                        <p className="text-[11px] font-mono text-[#64748B]">{p.accountDetails}</p>
                      </td>
                      <td className="py-3 px-4 text-right font-mono font-semibold">
                        ₹{p.amount.toLocaleString('en-IN')}
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`font-medium ${
                            p.status === 'Paid'
                              ? 'text-[#16A34A]'
                              : p.status === 'Pending'
                              ? 'text-[#D97706]'
                              : 'text-[#DC2626]'
                          }`}
                        >
                          {p.status}
                        </span>
                        {p.referenceId && (
                          <p className="text-[10px] font-mono text-[#64748B]">{p.referenceId}</p>
                        )}
                      </td>
                      <td className="py-3 px-4 text-right space-x-2">
                        {p.status === 'Pending' ? (
                          <>
                            <button
                              type="button"
                              onClick={() => apiPatch(`/api/delivery-payouts/${p.id}`, {status: 'Paid'})}
                              className="px-2.5 py-1 rounded bg-[#16A34A] text-white text-[11px] font-medium cursor-pointer"
                            >
                              Mark Paid
                            </button>
                            <button
                              type="button"
                              onClick={() => apiPatch(`/api/delivery-payouts/${p.id}`, {status: 'Rejected'})}
                              className="px-2.5 py-1 rounded border border-[#FCA5A5] text-[#DC2626] text-[11px] cursor-pointer"
                            >
                              Reject
                            </button>
                          </>
                        ) : (
                          <span className="text-[11px] text-[#94A3B8]">Settled</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="bg-white border border-[#E2E8F0] rounded-xl overflow-hidden">
              <div className="px-5 py-3.5 border-b border-[#E2E8F0]">
                <h3 className="text-sm font-semibold">Payment Transactions, Commissions & Settlements</h3>
              </div>
              <table className="w-full text-left text-xs">
                <thead className="bg-[#F8FAFC] text-[#64748B] border-b border-[#E2E8F0]">
                  <tr>
                    <th className="py-2.5 px-4 font-medium">Order / Gateway ID</th>
                    <th className="py-2.5 px-4 font-medium">Method</th>
                    <th className="py-2.5 px-4 font-medium">Status</th>
                    <th className="py-2.5 px-4 font-medium text-right">Gross</th>
                    <th className="py-2.5 px-4 font-medium text-right">Commission</th>
                    <th className="py-2.5 px-4 font-medium text-right">Seller Net</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F1F5F9] tabular-nums">
                  {state.orders.map((o) => (
                    <tr key={o.id}>
                      <td className="py-3 px-4">
                        <p className="font-mono font-semibold">{o.id}</p>
                        <p className="text-[11px] font-mono text-[#64748B]">{o.transactionId}</p>
                      </td>
                      <td className="py-3 px-4">{o.paymentMethod}</td>
                      <td className="py-3 px-4 font-medium">{o.paymentStatus}</td>
                      <td className="py-3 px-4 text-right font-mono">₹{o.totalAmount.toLocaleString('en-IN')}</td>
                      <td className="py-3 px-4 text-right font-mono text-[#881337]">₹{o.platformCommission}</td>
                      <td className="py-3 px-4 text-right font-mono text-[#16A34A]">₹{o.sellerEarnings}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* RETURNS & REFUNDS */}
        {section === 'returns' && (
          <div className="space-y-4">
            {state.returns.length === 0 ? (
              <div className="rounded-xl border border-[#E2E8F0] bg-white p-6 text-center text-xs text-[#64748B]">No return or exchange requests yet.</div>
            ) : state.returns.map((r) => (
              <div key={r.id} className="bg-white border border-[#E2E8F0] rounded-xl p-3 sm:p-5 flex flex-col sm:flex-row sm:flex-wrap items-start sm:items-center justify-between gap-3 sm:gap-4 text-[11px] sm:text-xs">
                <div className="space-y-1">
                  <p className="font-mono font-semibold text-[#0F172A]">
                    {r.id} · {r.requestType} · Order {r.orderId}
                  </p>
                  <p className="font-medium">{r.productName} ({r.customerName})</p>
                  <p className="text-[#64748B]">Reason: {r.reason}</p>
                  <p className="text-[#881337] font-medium">
                    Status: {r.status} · Refund: {r.refundStatus} (₹{r.refundAmount})
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {r.status === 'Pending Review' && (
                    <button
                      type="button"
                      onClick={() => apiPatch(`/api/returns/${r.id}`, {status: 'Approved', actor: 'Super Admin', role: 'admin'})}
                      className="px-3 py-1.5 rounded bg-[#16A34A] text-white font-medium cursor-pointer"
                    >
                      Approve Request
                    </button>
                  )}
                  {r.status === 'Approved' && approvedPartners[0] && (
                    <button
                      type="button"
                      onClick={() =>
                        apiPatch(`/api/returns/${r.id}`, {
                          status: 'Pickup Assigned',
                          pickupPartnerId: approvedPartners[0].id,
                          actor: 'Super Admin',
                          role: 'admin',
                        })
                      }
                      className="px-3 py-1.5 rounded bg-[#0F172A] text-white font-medium cursor-pointer"
                    >
                      Assign Return Pickup ({approvedPartners[0].fullName})
                    </button>
                  )}
                  {r.requestType === 'Return' && r.refundStatus !== 'Completed' && (
                    <button
                      type="button"
                      onClick={() => apiPatch(`/api/returns/${r.id}`, {
                        status: 'Refunded',
                        refundStatus: 'Completed',
                        actor: 'Super Admin',
                        role: 'admin',
                      })}
                      className="px-3 py-1.5 rounded bg-[#881337] text-white font-medium flex items-center gap-1 cursor-pointer"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>Complete refund</span>
                    </button>
                  )}
                  {r.requestType === 'Exchange' && r.status === 'Collected & Inspected' && (
                    <button
                      type="button"
                      onClick={() => apiPatch(`/api/returns/${r.id}`, {
                        status: 'Exchanged',
                        actor: 'Super Admin',
                        role: 'admin',
                      })}
                      className="px-3 py-1.5 rounded bg-[#881337] text-white font-medium flex items-center gap-1 cursor-pointer"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>Complete exchange</span>
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* COUPONS & BANNERS */}
        {section === 'marketing' && (
          <div className="grid lg:grid-cols-2 gap-6">
            <div className="bg-white border border-[#E2E8F0] rounded-xl p-5 space-y-4">
              <h3 className="text-sm font-semibold">Coupon Management</h3>
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  if (!cpnCode.trim()) return;
                  await apiPost('/api/coupons', {
                    code: cpnCode,
                    type: cpnType,
                    value: Number(cpnValue),
                    minOrderValue: Number(cpnMin),
                  });
                  setCpnCode('');
                  notify('Coupon created', 'success');
                }}
                className="grid grid-cols-2 gap-2 text-xs"
              >
                <input
                  type="text"
                  required
                  placeholder="Code (e.g. FESTIVE20)"
                  value={cpnCode}
                  onChange={(e) => setCpnCode(e.target.value)}
                  className="px-3 py-2 border border-[#CBD5E1] rounded-lg uppercase font-mono"
                />
                <select
                  value={cpnType}
                  onChange={(e) => setCpnType(e.target.value as 'percentage' | 'fixed')}
                  className="px-3 py-2 border border-[#CBD5E1] rounded-lg"
                >
                  <option value="percentage">Percentage %</option>
                  <option value="fixed">Fixed ₹</option>
                </select>
                <input
                  type="number"
                  placeholder="Discount Value"
                  value={cpnValue}
                  onChange={(e) => setCpnValue(e.target.value)}
                  className="px-3 py-2 border border-[#CBD5E1] rounded-lg font-mono"
                />
                <input
                  type="number"
                  placeholder="Min Order ₹"
                  value={cpnMin}
                  onChange={(e) => setCpnMin(e.target.value)}
                  className="px-3 py-2 border border-[#CBD5E1] rounded-lg font-mono"
                />
                <button type="submit" className="col-span-2 py-2 rounded-lg bg-[#0F172A] text-white font-medium cursor-pointer">
                  Create Coupon
                </button>
              </form>
              <div className="divide-y divide-[#F1F5F9] text-xs">
                {state.coupons.map((c) => (
                  <div key={c.id} className="py-2.5 flex items-center justify-between">
                    <div>
                      <span className="font-mono font-semibold">{c.code}</span>
                      <span className="text-[#64748B]">
                        {' '}· {c.type === 'percentage' ? `${c.value}%` : `₹${c.value}`} off (Min ₹{c.minOrderValue})
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => apiPatch(`/api/coupons/${c.id}`)}
                      className={`px-2.5 py-1 rounded text-[11px] font-medium cursor-pointer ${
                        c.active ? 'bg-[#16A34A]/10 text-[#16A34A]' : 'bg-[#E2E8F0] text-[#64748B]'
                      }`}
                    >
                      {c.active ? 'Active' : 'Paused'}
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white border border-[#E2E8F0] rounded-xl p-5 space-y-4">
              <h3 className="text-sm font-semibold">Homepage Promotional Banners</h3>
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  if (!banTitle.trim()) return;
                  await apiPost('/api/banners', {title: banTitle, subtitle: banSubtitle});
                  setBanTitle('');
                  setBanSubtitle('');
                  notify('Promotional banner published', 'success');
                }}
                className="space-y-2 text-xs"
              >
                <input
                  type="text"
                  required
                  placeholder="Banner Headline"
                  value={banTitle}
                  onChange={(e) => setBanTitle(e.target.value)}
                  className="w-full px-3 py-2 border border-[#CBD5E1] rounded-lg"
                />
                <input
                  type="text"
                  required
                  placeholder="Campaign Subtitle"
                  value={banSubtitle}
                  onChange={(e) => setBanSubtitle(e.target.value)}
                  className="w-full px-3 py-2 border border-[#CBD5E1] rounded-lg"
                />
                <button type="submit" className="px-4 py-2 rounded-lg bg-[#881337] text-white font-medium cursor-pointer">
                  Publish Banner
                </button>
              </form>
              <div className="divide-y divide-[#F1F5F9] text-xs">
                {state.banners.map((b) => (
                  <div key={b.id} className="py-2.5 flex items-center justify-between gap-2">
                    <div>
                      <p className="font-semibold">{b.title}</p>
                      <p className="text-[#64748B] truncate max-w-xs">{b.subtitle}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => apiPatch(`/api/banners/${b.id}`)}
                      className="px-2.5 py-1 rounded border border-[#CBD5E1] text-[11px] cursor-pointer"
                    >
                      {b.active ? 'Active' : 'Hidden'}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* CUSTOMERS & SUPPORT */}
        {section === 'customers' && (
          <div className="grid lg:grid-cols-2 gap-6">
            <div className="bg-white border border-[#E2E8F0] rounded-xl overflow-hidden">
              <div className="px-5 py-3.5 border-b border-[#E2E8F0]">
                <h3 className="text-sm font-semibold">Registered Customers</h3>
              </div>
              <div className="divide-y divide-[#F1F5F9] text-xs">
                {state.customers.map((c) => (
                  <div key={c.id} className="p-4 flex items-center justify-between">
                    <div>
                      <p className="font-semibold">{c.name}</p>
                      <p className="text-[#64748B]">{c.mobile} · {c.email}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => apiPatch(`/api/customers/${c.id}/status`)}
                      className={`px-3 py-1 rounded text-[11px] font-medium cursor-pointer ${
                        c.status === 'active'
                          ? 'border border-[#FCA5A5] text-[#DC2626]'
                          : 'bg-[#16A34A] text-white'
                      }`}
                    >
                      {c.status === 'active' ? 'Block Account' : 'Unblock'}
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white border border-[#E2E8F0] rounded-xl overflow-hidden">
              <div className="px-5 py-3.5 border-b border-[#E2E8F0]">
                <h3 className="text-sm font-semibold">Customer Support Tickets</h3>
              </div>
              <div className="divide-y divide-[#F1F5F9] text-xs">
                {state.supportTickets.map((t) => (
                  <div key={t.id} className="p-4 flex items-start justify-between gap-3">
                    <div>
                      <p className="font-mono font-semibold">{t.id} · {t.customerName}</p>
                      <p className="font-medium mt-0.5">{t.subject}</p>
                      <p className="text-[#64748B] mt-0.5">{t.message}</p>
                    </div>
                    {t.status !== 'Resolved' ? (
                      <button
                        type="button"
                        onClick={() => apiPatch(`/api/support/${t.id}`, {status: 'Resolved'})}
                        className="px-2.5 py-1 rounded bg-[#16A34A] text-white text-[11px] shrink-0 cursor-pointer"
                      >
                        Mark Resolved
                      </button>
                    ) : (
                      <span className="text-[#16A34A] font-medium">Resolved</span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* REPORTS & AUDIT LOGS */}
        {section === 'reports' && (
          <div className="bg-white border border-[#E2E8F0] rounded-xl overflow-hidden">
            <div className="px-5 py-3.5 border-b border-[#E2E8F0] flex items-center justify-between">
              <h3 className="text-sm font-semibold">System Audit Trail</h3>
              <button
                type="button"
                onClick={exportFullReport}
                className="text-xs font-medium text-[#881337] hover:underline cursor-pointer"
              >
                Download CSV Report
              </button>
            </div>
            <div className="divide-y divide-[#F1F5F9] text-xs">
              {state.auditLogs.map((log) => (
                <div key={log.id} className="px-5 py-3 flex items-center justify-between gap-4">
                  <div>
                    <span className="font-mono font-semibold text-[#0F172A]">{log.action}</span>
                    <span className="text-[#64748B]"> · {log.details}</span>
                  </div>
                  <div className="text-right text-[#64748B] shrink-0">
                    <span>{log.actor}</span>
                    <span className="ml-2 font-mono text-[11px]">
                      {new Date(log.timestamp).toLocaleTimeString('en-IN')}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* WEBSITE SETTINGS */}
        {section === 'settings' && (
          <div className="max-w-xl bg-white border border-[#E2E8F0] rounded-xl p-6 space-y-4 text-xs">
            <h3 className="text-sm font-semibold text-[#0F172A]">Platform Configuration & Policies</h3>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[#64748B] mb-1">Default Commission (%)</label>
                <input
                  type="number"
                  defaultValue={state.settings.defaultCommissionRate}
                  onBlur={(e) => apiPatch('/api/settings', {defaultCommissionRate: Number(e.target.value)})}
                  className="w-full px-3 py-2 border border-[#CBD5E1] rounded-lg font-mono"
                />
              </div>
              <div>
                <label className="block text-[#64748B] mb-1">Free Delivery Threshold (₹)</label>
                <input
                  type="number"
                  defaultValue={state.settings.freeDeliveryThreshold}
                  onBlur={(e) => apiPatch('/api/settings', {freeDeliveryThreshold: Number(e.target.value)})}
                  className="w-full px-3 py-2 border border-[#CBD5E1] rounded-lg font-mono"
                />
              </div>
              <div>
                <label className="block text-[#64748B] mb-1">Standard Delivery Fee (₹)</label>
                <input
                  type="number"
                  defaultValue={state.settings.standardDeliveryFee}
                  onBlur={(e) => apiPatch('/api/settings', {standardDeliveryFee: Number(e.target.value)})}
                  className="w-full px-3 py-2 border border-[#CBD5E1] rounded-lg font-mono"
                />
              </div>
              <div>
                <label className="block text-[#64748B] mb-1">Tax Rate (%)</label>
                <input
                  type="number"
                  defaultValue={state.settings.taxPercent}
                  onBlur={(e) => apiPatch('/api/settings', {taxPercent: Number(e.target.value)})}
                  className="w-full px-3 py-2 border border-[#CBD5E1] rounded-lg font-mono"
                />
              </div>
            </div>
            <div className="pt-2 border-t border-[#F1F5F9] flex items-center justify-between">
              <span className="font-medium">Payment Gateway: {state.settings.paymentGatewayName}</span>
              <button
                type="button"
                onClick={() => apiPatch('/api/settings', {codEnabled: !state.settings.codEnabled})}
                className="px-3 py-1.5 rounded bg-[#0F172A] text-white cursor-pointer"
              >
                COD: {state.settings.codEnabled ? 'Enabled' : 'Disabled'}
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
