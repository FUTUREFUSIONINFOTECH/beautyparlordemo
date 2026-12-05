import React, {useMemo, useState} from 'react';
import {
  ArrowDownToLine,
  CheckCircle2,
  ClipboardList,
  Clock,
  IndianRupee,
  MapPin,
  Navigation,
  Phone,
  ShieldCheck,
  Truck,
  UserPlus,
  Wallet,
} from 'lucide-react';
import {useEcosystem} from '../context/EcosystemContext';
import type {DeviceMode, PartnerType} from '../types';

type DeliveryTab = 'assignments' | 'history' | 'profile';

export function DeliveryPortal({mode}: {mode: DeviceMode}) {
  const {
    state,
    activePartnerId,
    setActivePartnerId,
    updateOrderStatus,
    apiPost,
    apiPatch,
    notify,
  } = useEcosystem();

  const [tab, setTab] = useState<DeliveryTab>('assignments');
  const [otpInputs, setOtpInputs] = useState<Record<string, string>>({});
  const [podNotes, setPodNotes] = useState<Record<string, string>>({});

  // Withdrawal form state
  const [withdrawAmount, setWithdrawAmount] = useState('1000');
  const [withdrawMethod, setWithdrawMethod] = useState<'UPI' | 'Bank Transfer'>('UPI');
  const [withdrawAccount, setWithdrawAccount] = useState('');
  const [initializedPartnerId, setInitializedPartnerId] = useState('');

  // Registration form
  const [regName, setRegName] = useState('');
  const [regMobile, setRegMobile] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regService, setRegService] = useState('');
  const [regType, setRegType] = useState<PartnerType>('Local Delivery Partner');
  const [regVehicle, setRegVehicle] = useState('');
  const [regIdProof, setRegIdProof] = useState('');
  const [regPayoutAcct, setRegPayoutAcct] = useState('');

  const isMobile = mode === 'mobile';

  const partner = useMemo(() => {
    if (!state) return null;
    return state.deliveryPartners.find((p) => p.id === activePartnerId) || state.deliveryPartners[0];
  }, [state, activePartnerId]);

  if (!state || !partner) return null;

  if (initializedPartnerId !== partner.id) {
    setInitializedPartnerId(partner.id);
    setWithdrawAccount(partner.payoutAccount || '');
    setWithdrawAmount(String(Math.min(1000, partner.availableBalance || 500)));
  }

  const assignedOrders = state.orders.filter(
    (o) =>
      o.deliveryPartnerId === partner.id &&
      ['Delivery Partner Assigned', 'Picked Up', 'Out for Delivery'].includes(o.status),
  );
  const completedOrders = state.orders.filter(
    (o) => o.deliveryPartnerId === partner.id && o.status === 'Delivered',
  );
  const partnerPayouts = state.deliveryPayouts.filter((p) => p.partnerId === partner.id);

  const handleWithdrawSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await apiPost(`/api/delivery-partners/${partner.id}/withdraw`, {
      amount: Number(withdrawAmount),
      method: withdrawMethod,
      accountDetails: withdrawAccount,
    });
    if (res) {
      notify(`Withdrawal request of ₹${withdrawAmount} submitted to Super Admin`, 'success');
      setWithdrawAmount('500');
    }
  };

  const handleRegisterPartner = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await apiPost('/api/delivery-partners/register', {
      fullName: regName,
      mobile: regMobile,
      email: regEmail,
      serviceName: regService || 'Independent Partner',
      partnerType: regType,
      vehicleDetails: regVehicle,
      idProofRef: regIdProof,
      payoutAccount: regPayoutAcct,
    });
    if (res) {
      setRegName('');
      setRegMobile('');
      setRegEmail('');
      setRegService('');
      setRegVehicle('');
      setRegIdProof('');
      setRegPayoutAcct('');
      notify('Delivery Partner application submitted for Super Admin review', 'success');
    }
  };

  return (
    <div
      className={`min-h-full bg-[#F8FAFC] text-[#0F172A] flex flex-col ${
        isMobile ? 'pb-16 overflow-y-auto device-scroll h-full' : ''
      }`}
    >
      {/* Header */}
      <header
        className={`sticky top-0 z-20 bg-white border-b border-[#E2E8F0] flex items-center justify-between gap-4 shrink-0 ${
          isMobile ? 'px-4 h-13' : 'px-8 py-3.5'
        }`}
      >
        <div className="min-w-0">
          <span className="font-semibold text-sm text-[#0F172A] block truncate">
            {isMobile ? 'Velvet Dispatch App' : 'Velvet & Bloom · Delivery Partner Portal'}
          </span>
          {!isMobile && (
            <span className="text-[11px] text-[#64748B]">
              {partner.fullName} · {partner.partnerType} · {partner.vehicleDetails}
            </span>
          )}
        </div>

        {!isMobile && (
          <nav className="flex items-center gap-6 text-xs font-medium text-[#475569]">
            {(
              [
                ['assignments', `Active Tasks (${assignedOrders.length})`],
                ['history', `Earnings & Withdraw (₹${partner.availableBalance})`],
                ['profile', 'Profile & Onboarding'],
              ] as Array<[DeliveryTab, string]>
            ).map(([k, label]) => (
              <button
                key={k}
                type="button"
                onClick={() => setTab(k)}
                className={`whitespace-nowrap pb-0.5 cursor-pointer ${
                  tab === k ? 'text-[#881337] border-b border-[#881337]' : 'hover:text-[#0F172A]'
                }`}
              >
                {label}
              </button>
            ))}
          </nav>
        )}

        <button
          type="button"
          onClick={() =>
            apiPatch(`/api/delivery-partners/${partner.id}/status`, {available: !partner.available})
          }
          className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer ${
            partner.available ? 'bg-[#16A34A] text-white' : 'bg-[#E2E8F0] text-[#475569]'
          }`}
        >
          {partner.available ? 'Online' : 'Offline'}
        </button>
      </header>

      <main className={`flex-1 ${isMobile ? 'p-4 space-y-4' : 'max-w-[1160px] w-full mx-auto p-8 space-y-6'}`}>
        {/* Dashboard Stats */}
        <div className={`grid gap-3 ${isMobile ? 'grid-cols-2' : 'grid-cols-4'}`}>
          <div className="bg-white border border-[#E2E8F0] rounded-xl p-3.5">
            <p className="text-[11px] text-[#64748B]">Active Assignments</p>
            <p className="text-xl font-semibold tabular-nums mt-0.5">{assignedOrders.length}</p>
          </div>
          <div className="bg-white border border-[#E2E8F0] rounded-xl p-3.5">
            <p className="text-[11px] text-[#64748B]">Completed</p>
            <p className="text-xl font-semibold tabular-nums mt-0.5">{partner.completedDeliveries}</p>
          </div>
          <div
            onClick={() => setTab('history')}
            className="bg-white border border-[#E2E8F0] rounded-xl p-3.5 cursor-pointer hover:border-[#881337]"
          >
            <p className="text-[11px] text-[#64748B]">Withdrawable Balance</p>
            <p className="text-xl font-semibold tabular-nums text-[#16A34A] mt-0.5">
              ₹{partner.availableBalance.toLocaleString('en-IN')}
            </p>
          </div>
          <div className="bg-white border border-[#E2E8F0] rounded-xl p-3.5">
            <p className="text-[11px] text-[#64748B]">Lifetime Earnings</p>
            <p className="text-xl font-semibold tabular-nums mt-0.5">
              ₹{partner.totalEarnings.toLocaleString('en-IN')}
            </p>
          </div>
        </div>

        {/* ACTIVE ASSIGNMENTS */}
        {tab === 'assignments' && (
          <section className="space-y-4">
            <h2 className="text-base font-semibold text-[#0F172A]">Assigned Delivery Tasks</h2>

            {assignedOrders.length === 0 ? (
              <div className="bg-white border border-[#E2E8F0] rounded-xl p-8 text-center space-y-2">
                <Truck className="w-7 h-7 text-[#94A3B8] mx-auto" />
                <p className="text-sm font-medium text-[#0F172A]">No active deliveries assigned</p>
                <p className="text-xs text-[#64748B]">
                  When the Super Admin dispatches a Ready for Pickup order to {partner.fullName}, it appears here immediately.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {assignedOrders.map((order) => (
                  <div key={order.id} className="bg-white border border-[#E2E8F0] rounded-xl p-4 sm:p-5 space-y-3.5">
                    <div className="flex flex-wrap items-start justify-between gap-2 pb-2.5 border-b border-[#F1F5F9]">
                      <div>
                        <p className="font-mono text-xs font-semibold text-[#0F172A]">
                          {order.id} · {order.status}
                        </p>
                        <p className="text-xs text-[#64748B] mt-0.5">
                          Fee: <strong className="text-[#16A34A]">₹{order.deliveryFee}</strong> ·{' '}
                          {order.paymentMethod === 'Cash on Delivery'
                            ? `Collect COD ₹${order.totalAmount.toLocaleString('en-IN')}`
                            : 'Prepaid Online'}
                        </p>
                      </div>
                      <span className="text-[11px] font-mono text-[#64748B]">
                        Customer OTP: {order.deliveryOtp}
                      </span>
                    </div>

                    <div className={`grid gap-3 text-xs ${isMobile ? 'grid-cols-1' : 'grid-cols-2'}`}>
                      <div className="p-3 bg-[#F8FAFC] rounded-lg space-y-1">
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
                          Pickup Parlour
                        </p>
                        <p className="font-medium text-[#0F172A]">{order.items[0]?.sellerName}</p>
                        <p className="text-[#64748B]">
                          {order.items.reduce((s, i) => s + i.quantity, 0)} cosmetic item(s)
                        </p>
                      </div>
                      <div className="p-3 bg-[#F8FAFC] rounded-lg space-y-1">
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
                          Drop-off Customer
                        </p>
                        <p className="font-medium text-[#0F172A] flex items-center gap-1.5">
                          <MapPin className="w-3.5 h-3.5 text-[#881337]" />
                          <span>{order.customerName}</span>
                        </p>
                        <p className="text-[#475569]">
                          {order.deliveryAddress.line1}, {order.deliveryAddress.city} — {order.deliveryAddress.postalCode}
                        </p>
                        <p className="text-[#64748B] flex items-center gap-1">
                          <Phone className="w-3 h-3" />
                          <span>Masked Contact: {order.customerPhone.slice(0, 8)}****</span>
                        </p>
                      </div>
                    </div>

                    {order.status === 'Delivery Partner Assigned' && (
                      <div className="flex flex-wrap gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => updateOrderStatus(order.id, 'Picked Up', partner.fullName, 'delivery')}
                          className="flex-1 min-h-[44px] px-4 py-2 rounded-lg bg-[#0F172A] hover:bg-[#1E293B] text-white text-xs font-medium cursor-pointer"
                        >
                          Accept & Mark Picked Up
                        </button>
                        <button
                          type="button"
                          onClick={() => apiPost(`/api/orders/${order.id}/reject-delivery`)}
                          className="min-h-[44px] px-4 py-2 rounded-lg border border-[#FCA5A5] text-[#DC2626] text-xs font-medium cursor-pointer"
                        >
                          Decline
                        </button>
                      </div>
                    )}

                    {order.status === 'Picked Up' && (
                      <button
                        type="button"
                        onClick={() => updateOrderStatus(order.id, 'Out for Delivery', partner.fullName, 'delivery')}
                        className="w-full min-h-[44px] py-2.5 rounded-lg bg-[#881337] hover:bg-[#9D174D] text-white text-xs font-medium flex items-center justify-center gap-2 cursor-pointer"
                      >
                        <Navigation className="w-4 h-4" />
                        <span>Start Trip (Mark Out for Delivery)</span>
                      </button>
                    )}

                    {order.status === 'Out for Delivery' && (
                      <div className="p-3.5 bg-[#FAF8F6] border border-[#E2E8F0] rounded-xl space-y-2.5">
                        <p className="text-xs font-semibold text-[#0F172A] flex items-center gap-1.5">
                          <ShieldCheck className="w-4 h-4 text-[#16A34A]" />
                          <span>Verify Customer Delivery OTP (Demo: {order.deliveryOtp})</span>
                        </p>
                        <div className={`grid gap-2 ${isMobile ? 'grid-cols-1' : 'grid-cols-2'}`}>
                          <input
                            type="text"
                            maxLength={4}
                            placeholder="4-digit Customer OTP"
                            value={otpInputs[order.id] || ''}
                            onChange={(e) => setOtpInputs((prev) => ({...prev, [order.id]: e.target.value}))}
                            className="px-3 py-2 bg-white border border-[#CBD5E1] rounded-lg text-xs font-mono"
                          />
                          <input
                            type="text"
                            placeholder="Proof of Delivery note"
                            value={podNotes[order.id] || ''}
                            onChange={(e) => setPodNotes((prev) => ({...prev, [order.id]: e.target.value}))}
                            className="px-3 py-2 bg-white border border-[#CBD5E1] rounded-lg text-xs"
                          />
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            updateOrderStatus(order.id, 'Delivered', partner.fullName, 'delivery', {
                              otp: otpInputs[order.id] || '',
                              proofNote: podNotes[order.id] || 'Delivered & OTP verified',
                            })
                          }
                          className="w-full min-h-[44px] py-2.5 rounded-lg bg-[#16A34A] hover:bg-[#15803D] text-white text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer"
                        >
                          <CheckCircle2 className="w-4 h-4" />
                          <span>Confirm OTP & Mark Delivered (+₹{order.deliveryFee})</span>
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {/* EARNINGS, WITHDRAWAL & PAYOUT HISTORY */}
        {tab === 'history' && (
          <section className={`grid gap-5 ${isMobile ? 'grid-cols-1' : 'grid-cols-12'}`}>
            {/* Withdraw Earnings Form */}
            <form
              onSubmit={handleWithdrawSubmit}
              className={`${isMobile ? '' : 'col-span-5'} bg-white border border-[#E2E8F0] rounded-xl p-5 space-y-3.5 h-fit`}
            >
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-[#0F172A] flex items-center gap-2">
                  <Wallet className="w-4 h-4 text-[#881337]" />
                  <span>Withdraw Earnings</span>
                </h3>
                <span className="text-xs font-mono font-semibold text-[#16A34A] tabular-nums">
                  ₹{partner.availableBalance.toLocaleString('en-IN')} avail.
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs">
                {(['UPI', 'Bank Transfer'] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setWithdrawMethod(m)}
                    className={`py-2 rounded-lg border font-medium cursor-pointer ${
                      withdrawMethod === m
                        ? 'bg-[#0F172A] text-white border-[#0F172A]'
                        : 'border-[#CBD5E1] text-[#475569]'
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>

              <div>
                <label className="block text-[11px] text-[#64748B] mb-1">
                  {withdrawMethod === 'UPI' ? 'UPI ID' : 'Bank Account & IFSC'}
                </label>
                <input
                  type="text"
                  required
                  placeholder={withdrawMethod === 'UPI' ? 'name@okaxis' : 'Acct No / IFSC'}
                  value={withdrawAccount}
                  onChange={(e) => setWithdrawAccount(e.target.value)}
                  className="w-full px-3 py-2 border border-[#CBD5E1] rounded-lg text-xs font-mono"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-[11px] text-[#64748B]">Withdrawal Amount (Min ₹100)</label>
                  <div className="flex gap-1.5 text-[10px]">
                    {[500, 1000].map((amt) => (
                      <button
                        key={amt}
                        type="button"
                        onClick={() => setWithdrawAmount(String(Math.min(amt, partner.availableBalance)))}
                        className="px-2 py-0.5 rounded bg-[#F1F5F9] text-[#0F172A] cursor-pointer"
                      >
                        ₹{amt}
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={() => setWithdrawAmount(String(partner.availableBalance))}
                      className="px-2 py-0.5 rounded bg-[#881337]/10 text-[#881337] font-medium cursor-pointer"
                    >
                      Max
                    </button>
                  </div>
                </div>
                <input
                  type="number"
                  min={100}
                  max={partner.availableBalance || 100}
                  required
                  value={withdrawAmount}
                  onChange={(e) => setWithdrawAmount(e.target.value)}
                  className="w-full px-3 py-2 border border-[#CBD5E1] rounded-lg text-xs font-mono"
                />
              </div>

              <button
                type="submit"
                disabled={partner.availableBalance < 100}
                className="w-full min-h-[44px] py-2.5 rounded-lg bg-[#881337] hover:bg-[#9D174D] text-white text-xs font-semibold flex items-center justify-center gap-2 disabled:opacity-40 cursor-pointer"
              >
                <ArrowDownToLine className="w-4 h-4" />
                <span>Request Payout Withdrawal</span>
              </button>

              <p className="text-[11px] text-[#64748B]">
                Total Withdrawn: <strong className="font-mono">₹{partner.withdrawnAmount.toLocaleString('en-IN')}</strong> · Settled by Super Admin
              </p>
            </form>

            {/* Payout History + Completed Deliveries */}
            <div className={`${isMobile ? '' : 'col-span-7'} space-y-5`}>
              <div className="bg-white border border-[#E2E8F0] rounded-xl overflow-hidden">
                <div className="px-5 py-3.5 border-b border-[#E2E8F0] flex items-center justify-between">
                  <h3 className="text-sm font-semibold">Withdrawal & Payout History</h3>
                  <span className="text-xs text-[#64748B]">{partnerPayouts.length} requests</span>
                </div>
                {partnerPayouts.length === 0 ? (
                  <p className="p-5 text-xs text-[#64748B] text-center">No withdrawal requests submitted yet.</p>
                ) : (
                  <div className="divide-y divide-[#F1F5F9] text-xs">
                    {partnerPayouts.map((p) => (
                      <div key={p.id} className="px-5 py-3 flex items-center justify-between gap-3">
                        <div>
                          <p className="font-mono font-semibold text-[#0F172A]">
                            {p.id} · {p.method} ({p.accountDetails})
                          </p>
                          <p className="text-[11px] text-[#64748B] mt-0.5">
                            Ref: {p.referenceId} · {new Date(p.requestedAt).toLocaleDateString('en-IN')}
                          </p>
                        </div>
                        <div className="text-right tabular-nums">
                          <p className="font-mono font-semibold text-[#0F172A]">₹{p.amount.toLocaleString('en-IN')}</p>
                          <p
                            className={`text-[11px] font-medium ${
                              p.status === 'Paid'
                                ? 'text-[#16A34A]'
                                : p.status === 'Pending'
                                  ? 'text-[#D97706]'
                                  : 'text-[#DC2626]'
                            }`}
                          >
                            {p.status}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="bg-white border border-[#E2E8F0] rounded-xl overflow-hidden">
                <div className="px-5 py-3.5 border-b border-[#E2E8F0] flex items-center justify-between">
                  <h3 className="text-sm font-semibold">Completed Delivery Earnings</h3>
                  <span className="text-xs font-mono font-semibold text-[#16A34A]">
                    ₹{partner.totalEarnings.toLocaleString('en-IN')}
                  </span>
                </div>
                {completedOrders.length === 0 ? (
                  <p className="p-6 text-xs text-[#64748B] text-center">No completed deliveries yet.</p>
                ) : (
                  <div className="divide-y divide-[#F1F5F9] text-xs">
                    {completedOrders.map((o) => (
                      <div key={o.id} className="px-5 py-3.5 flex items-center justify-between gap-4">
                        <div>
                          <p className="font-mono font-semibold text-[#0F172A]">{o.id}</p>
                          <p className="text-[#64748B] mt-0.5">
                            {o.customerName} · {o.proofOfDeliveryNote || 'Delivered'}
                          </p>
                        </div>
                        <div className="text-right tabular-nums">
                          <p className="font-semibold text-[#16A34A]">+₹{o.deliveryFee}</p>
                          <p className="text-[11px] text-[#64748B]">{o.paymentStatus}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </section>
        )}

        {/* PROFILE & INDEPENDENT PARTNER ONBOARDING */}
        {tab === 'profile' && (
          <section className={`grid gap-6 ${isMobile ? 'grid-cols-1' : 'grid-cols-12'}`}>
            <div className={`${isMobile ? '' : 'col-span-5'} bg-white border border-[#E2E8F0] rounded-xl p-5 space-y-4 h-fit`}>
              <div>
                <p className="text-[11px] uppercase tracking-wider text-[#64748B] font-semibold">Active Partner</p>
                <h3 className="text-lg font-semibold text-[#0F172A] mt-0.5">{partner.fullName}</h3>
                <p className="text-xs text-[#64748B]">
                  {partner.serviceName} · {partner.partnerType}
                </p>
              </div>
              <dl className="text-xs space-y-2 border-t border-[#F1F5F9] pt-3">
                <div className="flex justify-between">
                  <dt className="text-[#64748B]">Mobile</dt>
                  <dd className="font-mono">{partner.mobile}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-[#64748B]">Vehicle</dt>
                  <dd>{partner.vehicleDetails}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-[#64748B]">ID Proof</dt>
                  <dd className="font-mono">{partner.idProofRef}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-[#64748B]">Payout Account</dt>
                  <dd className="font-mono">{partner.payoutAccount || 'Not set'}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-[#64748B]">Verification</dt>
                  <dd className="font-semibold text-[#16A34A]">{partner.status}</dd>
                </div>
              </dl>

              <div className="pt-3 border-t border-[#F1F5F9]">
                <label className="block text-[11px] font-medium text-[#64748B] mb-1">
                  Switch Demo Delivery Partner
                </label>
                <select
                  value={partner.id}
                  onChange={(e) => setActivePartnerId(e.target.value)}
                  className="w-full px-3 py-2 bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg text-xs"
                >
                  {state.deliveryPartners.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.fullName} ({p.partnerType})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <form
              onSubmit={handleRegisterPartner}
              className={`${isMobile ? '' : 'col-span-7'} bg-white border border-[#E2E8F0] rounded-xl p-5 space-y-3`}
            >
              <div className="flex items-center gap-2">
                <UserPlus className="w-4 h-4 text-[#881337]" />
                <h3 className="text-sm font-semibold text-[#0F172A]">Delivery Partner Registration</h3>
              </div>
              <div className="grid sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  required
                  placeholder="Full Name"
                  value={regName}
                  onChange={(e) => setRegName(e.target.value)}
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
                  placeholder="Email Address"
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                  className="px-3 py-2 border border-[#CBD5E1] rounded-lg text-xs"
                />
                <select
                  value={regType}
                  onChange={(e) => setRegType(e.target.value as PartnerType)}
                  className="px-3 py-2 border border-[#CBD5E1] rounded-lg text-xs"
                >
                  <option>Local Delivery Partner</option>
                  <option>Swiggy Delivery Partner</option>
                  <option>Professional Courier Service</option>
                  <option>Independent Delivery Agent</option>
                </select>
                <input
                  type="text"
                  placeholder="Delivery Service Name"
                  value={regService}
                  onChange={(e) => setRegService(e.target.value)}
                  className="px-3 py-2 border border-[#CBD5E1] rounded-lg text-xs"
                />
                <input
                  type="text"
                  placeholder="Vehicle Details (e.g. EV Scooter TN-09)"
                  value={regVehicle}
                  onChange={(e) => setRegVehicle(e.target.value)}
                  className="px-3 py-2 border border-[#CBD5E1] rounded-lg text-xs"
                />
              </div>
              <div className="grid sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  placeholder="ID Proof Reference"
                  value={regIdProof}
                  onChange={(e) => setRegIdProof(e.target.value)}
                  className="px-3 py-2 border border-[#CBD5E1] rounded-lg text-xs font-mono"
                />
                <input
                  type="text"
                  placeholder="Bank / UPI ID for Payouts"
                  value={regPayoutAcct}
                  onChange={(e) => setRegPayoutAcct(e.target.value)}
                  className="px-3 py-2 border border-[#CBD5E1] rounded-lg text-xs font-mono"
                />
              </div>
              <button
                type="submit"
                className="px-4 py-2.5 rounded-lg bg-[#0F172A] hover:bg-[#881337] text-white text-xs font-medium cursor-pointer"
              >
                Submit for Admin Verification
              </button>
            </form>
          </section>
        )}
      </main>

      {/* MOBILE BOTTOM NAVIGATION */}
      {isMobile && (
        <nav
          aria-label="Delivery Mobile Navigation"
          className="absolute bottom-0 left-0 right-0 z-30 h-16 bg-white/95 backdrop-blur-md border-t border-[#E2E8F0] grid grid-cols-3 items-center px-2"
        >
          {(
            [
              ['assignments', 'Tasks', ClipboardList],
              ['history', 'Withdraw', IndianRupee],
              ['profile', 'Profile', Clock],
            ] as Array<[DeliveryTab, string, typeof ClipboardList]>
          ).map(([key, label, Icon]) => {
            const active = tab === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setTab(key)}
                className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 cursor-pointer ${
                  active ? 'text-[#881337]' : 'text-[#64748B]'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span className="text-[10px] font-medium">{label}</span>
              </button>
            );
          })}
        </nav>
      )}
    </div>
  );
}
