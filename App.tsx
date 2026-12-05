import {useState} from 'react';
import {Monitor, Play, RotateCcw, Smartphone} from 'lucide-react';
import {CustomerPortal} from './components/CustomerPortal';
import {DeliveryPortal} from './components/DeliveryPortal';
import {DemoVideoModal} from './components/DemoVideoModal';
import {BrowserMonitorFrame, MobilePhoneFrame} from './components/DeviceFrames';
import {SellerPortal} from './components/SellerPortal';
import {SuperAdminPortal} from './components/SuperAdminPortal';
import {EcosystemProvider, useEcosystem} from './context/EcosystemContext';
import type {DeviceMode, PortalRole} from './types';

function WorkspaceShell() {
  const {state, loading, error, refreshState, resetDemo, toasts} = useEcosystem();
  const [role, setRole] = useState<PortalRole>('customer');
  const [customerDevice, setCustomerDevice] = useState<DeviceMode>('mobile');
  const [deliveryDevice, setDeliveryDevice] = useState<DeviceMode>('mobile');
  const [demoVideoOpen, setDemoVideoOpen] = useState(false);

  const activeDevice: DeviceMode =
    role === 'customer'
      ? customerDevice
      : role === 'delivery'
        ? deliveryDevice
        : 'desktop';

  const setDeviceForCurrentRole = (mode: DeviceMode) => {
    if (role === 'customer') setCustomerDevice(mode);
    if (role === 'delivery') setDeliveryDevice(mode);
  };

  const getMonitorMeta = () => {
    if (role === 'customer') {
      return {
        url: 'https://velvetbloom.in/store',
        title: 'Velvet & Bloom — Customer Storefront',
      };
    }
    if (role === 'seller') {
      return {
        url: 'https://seller.velvetbloom.in/dashboard',
        title: 'Velvet & Bloom — Beauty Parlour Seller Hub',
      };
    }
    if (role === 'delivery') {
      return {
        url: 'https://delivery.velvetbloom.in/dispatch',
        title: 'Velvet & Bloom — Delivery Partner Portal',
      };
    }
    return {
      url: 'https://admin.velvetbloom.in/console',
      title: 'Velvet & Bloom — Super Admin Console (Website Only)',
    };
  };

  const monitorMeta = getMonitorMeta();

  return (
    <div className="min-h-screen bg-[#ECE7E0] text-[#1C1917] flex flex-col">
      {/* Studio Demo Switcher Bar */}
      <header className="sticky top-0 z-40 bg-[#181615] text-white border-b border-white/10 px-4 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-4">
        {/* Zone 1: Brand */}
        <div className="flex items-center gap-3 shrink-0">
          <span className="font-serif text-base sm:text-lg font-semibold tracking-tight whitespace-nowrap">
            Velvet & Bloom
          </span>
        </div>

        {/* Zone 2: Role Module Tabs */}
        <nav
          aria-label="Ecosystem Role Switcher"
          className="flex items-center gap-1 bg-white/10 p-1 rounded-xl overflow-x-auto max-w-full"
        >
          {(
            [
              ['customer', 'Customer'],
              ['seller', 'Beauty Parlour (Seller)'],
              ['delivery', 'Delivery Partner'],
              ['admin', 'Super Admin'],
            ] as Array<[PortalRole, string]>
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setRole(key)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                role === key
                  ? 'bg-white text-[#181615]'
                  : 'text-[#D6D3D1] hover:text-white'
              }`}
            >
              {label}
            </button>
          ))}
        </nav>

        {/* Zone 3: Device Frame Switcher + Reset */}
        <div className="flex items-center gap-2.5 shrink-0">
          {(role === 'customer' || role === 'delivery') ? (
            <div className="flex items-center gap-1 bg-white/10 p-1 rounded-xl">
              <button
                type="button"
                onClick={() => setDeviceForCurrentRole('mobile')}
                className={`px-2.5 py-1 rounded-lg text-xs font-medium flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition-colors ${
                  activeDevice === 'mobile'
                    ? 'bg-[#881337] text-white'
                    : 'text-[#D6D3D1] hover:text-white'
                }`}
              >
                <Smartphone className="w-3.5 h-3.5" />
                <span>Mobile App</span>
              </button>
              <button
                type="button"
                onClick={() => setDeviceForCurrentRole('desktop')}
                className={`px-2.5 py-1 rounded-lg text-xs font-medium flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition-colors ${
                  activeDevice === 'desktop'
                    ? 'bg-[#881337] text-white'
                    : 'text-[#D6D3D1] hover:text-white'
                }`}
              >
                <Monitor className="w-3.5 h-3.5" />
                <span>Website</span>
              </button>
            </div>
          ) : (
            <span className="px-3 py-1.5 rounded-xl bg-white/10 text-xs font-medium text-[#E7E5E4] flex items-center gap-1.5 whitespace-nowrap">
              <Monitor className="w-3.5 h-3.5" />
              <span>{role === 'admin' ? 'Website Only' : 'Website'}</span>
            </span>
          )}

          <button
            type="button"
            onClick={() => setDemoVideoOpen(true)}
            className="px-3 py-1.5 rounded-lg bg-[#881337] hover:bg-[#9D174D] text-xs font-medium text-white flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition-colors"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            <span>Demo Video</span>
          </button>

          <button
            type="button"
            onClick={resetDemo}
            title="Reset demo data"
            className="px-2.5 py-1.5 rounded-lg border border-white/20 text-xs text-[#E7E5E4] hover:bg-white/10 flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Reset Demo</span>
          </button>
        </div>
      </header>

      {/* Main Stage */}
      <div className="flex-1 flex flex-col justify-center">
        {loading ? (
          <div className="p-12 text-center text-sm text-[#57534E]">Loading ecosystem workspace...</div>
        ) : error ? (
          <div className="p-12 text-center space-y-3">
            <p className="text-sm text-[#DC2626] font-medium">{error}</p>
            <button
              type="button"
              onClick={refreshState}
              className="px-4 py-2 rounded-lg bg-[#1C1917] text-white text-xs cursor-pointer"
            >
              Retry Connection
            </button>
          </div>
        ) : activeDevice === 'mobile' ? (
          /* Mobile App Frame + Live Ecosystem Quick-Jump Rail */
          <div className="max-w-[1100px] w-full mx-auto px-4 flex flex-col lg:flex-row items-center justify-center gap-10">
            <MobilePhoneFrame
              title={role === 'customer' ? 'Customer Android App' : 'Delivery Partner App'}
            >
              {role === 'customer' ? (
                <CustomerPortal mode="mobile" />
              ) : (
                <DeliveryPortal mode="mobile" />
              )}
            </MobilePhoneFrame>

            {/* Helpful Live Ecosystem Guide beside Mobile Frame on large screens */}
           
          </div>
        ) : (
          /* Browser Monitor Frame for Websites */
          <BrowserMonitorFrame
            url={monitorMeta.url}
            pageTitle={monitorMeta.title}
            onRefresh={refreshState}
          >
            {role === 'customer' && <CustomerPortal mode="desktop" />}
            {role === 'seller' && <SellerPortal />}
            {role === 'delivery' && <DeliveryPortal mode="desktop" />}
            {role === 'admin' && <SuperAdminPortal />}
          </BrowserMonitorFrame>
        )}
      </div>

      {/* Full System Demo Video Modal */}
      <DemoVideoModal
        open={demoVideoOpen}
        onClose={() => setDemoVideoOpen(false)}
        onJumpToModule={(targetRole, targetDevice) => {
          setRole(targetRole);
          if (targetRole === 'customer') setCustomerDevice(targetDevice);
          if (targetRole === 'delivery') setDeliveryDevice(targetDevice);
        }}
      />

      {/* Live Toast Notifications */}
      {toasts.length > 0 && (
        <div className="fixed bottom-4 right-4 z-50 space-y-2 max-w-xs">
          {toasts.map((t) => (
            <div
              key={t.id}
              className={`px-4 py-2.5 rounded-xl shadow-lg text-xs font-medium border ${
                t.tone === 'error'
                  ? 'bg-[#FEF2F2] text-[#991B1B] border-[#FECACA]'
                  : t.tone === 'success'
                    ? 'bg-[#181615] text-white border-[#3F3B37]'
                    : 'bg-white text-[#1C1917] border-[#D6CFC7]'
              }`}
            >
              {t.text}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <EcosystemProvider>
      <WorkspaceShell />
    </EcosystemProvider>
  );
}
