import React, { useState, useEffect } from 'react';
import { 
  Plus, 
  Trash2, 
  Users, 
  Settings, 
  Receipt, 
  ChevronLeft, 
  Search, 
  CheckCircle2,
  CreditCard,
  DollarSign,
  Smartphone,
  Gift,
  ArrowRight,
  BarChart3,
  History,
  Cake,
  Calendar,
  Lock,
  LogOut,
  Key
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Service, Customer, PaymentMethod, MonthlyReport, Transaction } from './types';
import { 
  getServices, 
  addService, 
  deleteService, 
  getCustomers, 
  addCustomer, 
  deleteCustomer,
  searchCustomers,
  addTransaction, 
  getCustomerHistory, 
  getMonthlyReports,
  deleteTransaction,
  getAllTransactions,
  login as firebaseLogin,
  changePassword as firebaseChangePassword,
  getQRCodes,
  updateQRCode
} from './firebaseService';

// --- Utils ---

const formatWhatsAppLink = (phone: string, message?: string) => {
  let clean = phone.replace(/\D/g, '');
  if (clean.length === 10) {
    clean = '1' + clean;
  }
  const baseUrl = `https://wa.me/${clean}`;
  return message ? `${baseUrl}?text=${encodeURIComponent(message)}` : baseUrl;
};

// --- Components ---

const Header = () => (
  <div className="text-center py-6 sm:py-8 border-b-4 border-black mb-6 sm:mb-8 space-y-4">
    <div className="flex justify-center">
      <div className="w-40 h-40 rounded-full border-2 border-black overflow-hidden bg-black flex items-center justify-center shadow-inner">
        <img 
          src="https://i.ibb.co/CK87VVnd/patitour-2026-02-24-T085337-238.png" 
          alt="Logo" 
          className="w-full h-full object-contain scale-[1.6]"
          referrerPolicy="no-referrer"
        />
      </div>
    </div>
    <div className="space-y-1">
      <h1 className="text-3xl sm:text-5xl tracking-widest uppercase mb-1">His & Hers</h1>
      <h2 className="text-lg sm:text-2xl tracking-[0.2em] sm:tracking-[0.3em] uppercase opacity-80">Waxing Studio</h2>
    </div>
  </div>
);

const Footer = () => (
  <footer className="mt-20 pb-10 pt-20 flex flex-col items-center justify-center space-y-2">
    <span className="text-[10px] uppercase tracking-[0.4em] text-slate-500 font-bold">Desenvolvido por</span>
    <a 
      href="https://www.easybyzcreator.com" 
      target="_blank" 
      rel="noopener noreferrer"
      className="active:scale-95 transition-all duration-700 group"
    >
      <img 
        src="https://i.ibb.co/Xf0T4snH/patitour-2026-01-27-T112542-860.png" 
        alt="Easy Byz Creator Logo" 
        className="w-28 grayscale opacity-40 group-hover:grayscale-0 group-hover:opacity-100 transition-all duration-700 object-contain"
        referrerPolicy="no-referrer"
      />
    </a>
  </footer>
);

const Button = ({ 
  children, 
  onClick, 
  variant = 'primary', 
  className = '',
  disabled = false
}: { 
  children: React.ReactNode, 
  onClick?: () => void, 
  variant?: 'primary' | 'secondary' | 'outline' | 'danger',
  className?: string,
  disabled?: boolean
}) => {
  const variants = {
    primary: 'bg-black text-white hover:bg-zinc-800',
    secondary: 'bg-zinc-100 text-black hover:bg-zinc-200',
    outline: 'border-2 border-black text-black hover:bg-zinc-50',
    danger: 'bg-red-50 text-red-600 hover:bg-red-100 border border-red-200'
  };

  return (
    <button 
      onClick={onClick}
      disabled={disabled}
      className={`px-6 py-3 rounded-none font-medium transition-all active:scale-95 disabled:opacity-50 disabled:pointer-events-none ${variants[variant]} ${className}`}
    >
      {children}
    </button>
  );
};

// --- Main App ---

export default function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [view, setView] = useState<'dashboard' | 'owner-select' | 'customer-info' | 'payment' | 'services' | 'customers' | 'success' | 'reports' | 'customer-history' | 'settings' | 'manage-sales'>('dashboard');
  const [paymentStep, setPaymentStep] = useState<'summary' | 'method'>('summary');
  const [services, setServices] = useState<Service[]>([]);
  const [selectedServices, setSelectedServices] = useState<Service[]>([]);
  const [customer, setCustomer] = useState<Partial<Customer>>({ name: '', phone: '', email: '', instagram: '', dob: '' });
  const [existingCustomer, setExistingCustomer] = useState<Customer | null>(null);
  const [selectedCustomerForHistory, setSelectedCustomerForHistory] = useState<Customer | null>(null);
  const [searchResults, setSearchResults] = useState<Customer[]>([]);
  const [tip, setTip] = useState<number | undefined>(undefined);
  const [giftCard, setGiftCard] = useState<number>(0);
  const [voucher, setVoucher] = useState<number>(0);
  const [showDiscounts, setShowDiscounts] = useState(false);
  const [amountPaid, setAmountPaid] = useState<number>(0);
  const [serviceDate, setServiceDate] = useState<string>(new Date().toISOString());
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [qrCodes, setQrCodes] = useState<Record<string, string>>({});
  const [whatsappUrl, setWhatsappUrl] = useState<string | null>(null);

  useEffect(() => {
    fetchServices();
    fetchQRCodes();
  }, []);

  const fetchQRCodes = async () => {
    const data = await getQRCodes();
    setQrCodes(data);
  };

  const fetchServices = async () => {
    const data = await getServices();
    setServices(data);
  };

  const resetTransaction = () => {
    setSelectedServices([]);
    setCustomer({ name: '', phone: '', email: '', instagram: '', dob: '' });
    setExistingCustomer(null);
    setSearchResults([]);
    setTip(undefined);
    setGiftCard(0);
    setVoucher(0);
    setShowDiscounts(false);
    setAmountPaid(0);
    setServiceDate(new Date().toISOString());
    setPaymentMethod(null);
    setWhatsappUrl(null);
    setPaymentStep('summary');
    setView('dashboard');
  };

  const totalServices = selectedServices.reduce((acc, s) => acc + s.price, 0);
  const grandTotal = Math.max(0, totalServices + (tip || 0) - giftCard - voucher);

  const handleCompleteTransaction = async () => {
    setIsLoading(true);
    try {
      await addTransaction({
        customer_id: existingCustomer?.id,
        customer_data: customer,
        total_services: totalServices,
        tip: tip || 0,
        gift_card: giftCard,
        voucher: voucher,
        total: grandTotal,
        payment_method: paymentMethod,
        services_json: JSON.stringify(selectedServices),
        date: serviceDate
      });
      
      // WhatsApp Integration
        const phoneRaw = existingCustomer?.phone || customer.phone;
        const name = existingCustomer?.name || customer.name;
        
        if (phoneRaw) {
          const serviceList = selectedServices.map(s => `• ${s.name}: $${s.price.toFixed(2)}`).join('\n');
          const tipText = (tip || 0) > 0 ? `\nTip / Gorjeta: $${(tip || 0).toFixed(2)}` : '';
          const giftText = giftCard > 0 ? `\nGift Card: -$${giftCard.toFixed(2)}` : '';
          const voucherText = voucher > 0 ? `\nVoucher Desconto: -$${voucher.toFixed(2)}` : '';
          const message = `Ola ${name}\nResumo do seu atendimento:\n${serviceList}${tipText}${giftText}${voucherText}\nTotal Pago: $${grandTotal.toFixed(2)}\nObrigado pela sua visita ao His & Hers Waxing Studio! 🖤\nTe vejo no próximo atendimento, Nathalia`;
          
          const whatsappUrl = formatWhatsAppLink(phoneRaw, message);
          setWhatsappUrl(whatsappUrl);
        }

        setView('success');
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteTransaction = async (id: string) => {
    if (window.confirm('Deseja realmente excluir este atendimento? Esta ação não pode ser desfeita.')) {
      await deleteTransaction(id);
      return true;
    }
    return false;
  };

  return (
    <div className="min-h-screen bg-white flex flex-col">
      {!isLoggedIn ? (
        <Login onLogin={() => setIsLoggedIn(true)} />
      ) : (
        <>
          <div className="flex-grow max-w-4xl mx-auto w-full px-4 py-8 md:px-8">
            <div className="flex justify-end mb-4">
              <button 
                onClick={() => setIsLoggedIn(false)}
                className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest opacity-40 hover:opacity-100 transition-opacity"
              >
                <LogOut size={14} />
                Sair
              </button>
            </div>
            <AnimatePresence mode="wait">
              {view === 'dashboard' && (
          <motion.div 
            key="dashboard"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="space-y-8"
          >
            <Header />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <button 
                onClick={() => setView('owner-select')}
                className="group p-8 border-2 border-black hover:bg-black hover:text-white hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col items-center justify-center space-y-4 rounded-xl bg-white"
              >
                <Receipt size={48} strokeWidth={1.2} className="group-hover:scale-110 transition-transform" />
                <span className="text-xl font-bold uppercase tracking-widest">Novo Atendimento</span>
              </button>
              <button 
                onClick={() => setView('customers')}
                className="group p-8 border-2 border-black hover:bg-black hover:text-white hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col items-center justify-center space-y-4 rounded-xl bg-white"
              >
                <Users size={48} strokeWidth={1.2} className="group-hover:scale-110 transition-transform" />
                <span className="text-xl font-bold uppercase tracking-widest">Clientes</span>
              </button>
              <button 
                onClick={() => setView('services')}
                className="group p-8 border-2 border-black hover:bg-black hover:text-white hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col items-center justify-center space-y-4 rounded-xl bg-white"
              >
                <Settings size={48} strokeWidth={1.2} className="group-hover:scale-110 transition-transform" />
                <span className="text-xl font-bold uppercase tracking-widest">Configurar Serviços</span>
              </button>
              <button 
                onClick={() => setView('reports')}
                className="group p-8 border-2 border-black hover:bg-black hover:text-white hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col items-center justify-center space-y-4 rounded-xl bg-white"
              >
                <BarChart3 size={48} strokeWidth={1.2} className="group-hover:scale-110 transition-transform" />
                <span className="text-xl font-bold uppercase tracking-widest">Relatórios</span>
              </button>
              <button 
                onClick={() => setView('settings')}
                className="group p-8 border-2 border-black hover:bg-black hover:text-white hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col items-center justify-center space-y-4 rounded-xl bg-white"
              >
                <Settings size={48} strokeWidth={1.2} className="group-hover:scale-110 transition-transform" />
                <span className="text-xl font-bold uppercase tracking-widest">Configurações</span>
              </button>
            </div>
          </motion.div>
        )}

        {view === 'owner-select' && (
          <motion.div 
            key="owner-select"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-6"
          >
            <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between mb-8 sm:gap-4 pt-4 sm:pt-0">
              <button onClick={() => setView('dashboard')} className="flex items-center gap-2 hover:opacity-60 w-fit">
                <ChevronLeft size={24} />
                <span className="uppercase tracking-widest font-bold">Voltar</span>
              </button>
              <div className="flex items-center justify-between sm:justify-end gap-4 w-full sm:w-auto">
                <div className="flex flex-col items-end">
                  <label className="text-[10px] font-bold uppercase tracking-widest opacity-40">Data do Atendimento</label>
                  <input 
                    type="date" 
                    value={serviceDate.split('T')[0]}
                    onChange={e => setServiceDate(e.target.value)}
                    className="border-b border-black outline-none font-mono text-sm bg-transparent"
                  />
                </div>
                <h2 className="text-xl sm:text-2xl uppercase tracking-widest">Serviços</h2>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-4">
                <h3 className="text-sm font-bold uppercase tracking-widest opacity-50">Serviços Disponíveis</h3>
                <div className="border border-black divide-y divide-black/10 max-h-[500px] overflow-y-auto">
                  {services.map(service => (
                    <div 
                      key={service.id} 
                      className="p-4 flex justify-between items-center hover:bg-zinc-50 cursor-pointer"
                      onClick={() => setSelectedServices([...selectedServices, service])}
                    >
                      <span className="font-medium">{service.name}</span>
                      <span className="font-mono">${service.price.toFixed(2)}</span>
                    </div>
                  ))}
                  {services.length === 0 && (
                    <div className="p-8 text-center opacity-50 italic">Nenhum serviço cadastrado.</div>
                  )}
                </div>
              </div>

              <div className="space-y-4">
                <h3 className="text-sm font-bold uppercase tracking-widest opacity-50">Serviços Selecionados</h3>
                <div className="border-2 border-black p-4 min-h-[200px] flex flex-col">
                  <div className="flex-grow space-y-2">
                    {selectedServices.map((s, idx) => (
                      <div 
                        key={idx} 
                        className="flex justify-between items-center group p-2 hover:bg-red-50 cursor-pointer transition-all rounded-lg border border-transparent hover:border-red-100"
                        onClick={() => setSelectedServices(selectedServices.filter((_, i) => i !== idx))}
                        title="Clique para remover"
                      >
                        <span className="uppercase tracking-tight text-sm">{s.name}</span>
                        <div className="flex items-center gap-3">
                          <span className="font-mono text-sm">${s.price.toFixed(2)}</span>
                          <Trash2 size={14} className="text-red-500 opacity-40 group-hover:opacity-100 transition-opacity" />
                        </div>
                      </div>
                    ))}
                    {selectedServices.length === 0 && (
                      <div className="h-full flex items-center justify-center opacity-30 italic py-8">
                        Selecione os serviços ao lado
                      </div>
                    )}
                  </div>
                  <div className="mt-4 pt-4 border-t-2 border-black flex justify-between items-center font-bold">
                    <span className="uppercase tracking-widest">Total Serviços</span>
                    <span className="text-2xl font-mono">${totalServices.toFixed(2)}</span>
                  </div>
                </div>
                
                <Button 
                  className="w-full py-6 text-xl uppercase tracking-[0.2em]"
                  disabled={selectedServices.length === 0}
                  onClick={() => setView('customer-info')}
                >
                  Próximo Passo <ArrowRight className="inline ml-2" />
                </Button>
              </div>
            </div>
          </motion.div>
        )}

        {view === 'customer-info' && (
          <motion.div 
            key="customer-info"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-8"
          >
             <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between mb-8 sm:gap-4 pt-4 sm:pt-0">
              <button onClick={() => setView('owner-select')} className="flex items-center gap-2 hover:opacity-60 w-fit">
                <ChevronLeft size={24} />
                <span className="uppercase tracking-widest font-bold">Voltar</span>
              </button>
              <h2 className="text-xl sm:text-2xl uppercase tracking-widest">Dados do Cliente</h2>
            </div>

            <div className="bg-zinc-50 p-8 border border-black/10">
              <div className="max-w-md mx-auto space-y-6">
                <div className="relative">
                  <label className="block text-xs font-bold uppercase tracking-widest mb-2 opacity-50">Buscar Cliente Existente</label>
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 opacity-30" size={18} />
                    <input 
                      type="text" 
                      placeholder="Nome ou Telefone..."
                      className="w-full pl-10 pr-4 py-3 border border-black/20 focus:border-black outline-none transition-colors"
                      onChange={async (e) => {
                        const term = e.target.value;
                        if (term.length > 2) {
                          const data = await searchCustomers(term);
                          setSearchResults(data);
                        } else {
                          setSearchResults([]);
                        }
                      }}
                    />
                    {searchResults.length > 0 && (
                      <div className="absolute z-10 w-full bg-white border border-black mt-1 shadow-xl max-h-60 overflow-y-auto">
                        {searchResults.map(c => (
                          <button
                            key={c.id}
                            className="w-full text-left p-4 hover:bg-zinc-100 border-b border-zinc-100 last:border-0"
                            onClick={() => {
                              setCustomer(c);
                              setExistingCustomer(c);
                              setSearchResults([]);
                            }}
                          >
                            <div className="font-bold uppercase text-sm">{c.name}</div>
                            <div className="text-xs opacity-60">{c.phone} • {c.instagram}</div>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {existingCustomer && (
                  <div className="bg-emerald-50 border border-emerald-200 p-4 flex justify-between items-center">
                    <div>
                      <span className="text-xs font-bold uppercase text-emerald-700">Cliente Selecionado</span>
                      <div className="font-bold">{existingCustomer.name}</div>
                    </div>
                    <button 
                      onClick={() => {
                        setExistingCustomer(null);
                        setCustomer({ name: '', phone: '', email: '', instagram: '', dob: '' });
                      }}
                      className="text-xs font-bold uppercase text-red-600 hover:underline"
                    >
                      Limpar
                    </button>
                  </div>
                )}

                <div className="h-px bg-black/10 my-8" />

                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-widest mb-2">Nome Completo *</label>
                    <input 
                      type="text" 
                      value={customer.name}
                      onChange={e => setCustomer({...customer, name: e.target.value})}
                      className="w-full px-4 py-3 border-b-2 border-black outline-none text-xl"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-widest mb-2">Telefone *</label>
                    <input 
                      type="tel" 
                      value={customer.phone}
                      onChange={e => setCustomer({...customer, phone: e.target.value})}
                      className="w-full px-4 py-3 border-b-2 border-black outline-none text-xl"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-widest mb-2">Instagram *</label>
                    <input 
                      type="text" 
                      placeholder="@"
                      value={customer.instagram}
                      onChange={e => setCustomer({...customer, instagram: e.target.value})}
                      className="w-full px-4 py-3 border-b-2 border-black outline-none text-xl"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-widest mb-2">Data de Nascimento *</label>
                    <input 
                      type="date" 
                      value={customer.dob}
                      onChange={e => setCustomer({...customer, dob: e.target.value})}
                      className="w-full px-4 py-3 border-b-2 border-black outline-none text-xl"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-widest mb-2">E-mail *</label>
                    <input 
                      type="email" 
                      value={customer.email}
                      onChange={e => setCustomer({...customer, email: e.target.value})}
                      className="w-full px-4 py-3 border-b-2 border-black outline-none text-xl"
                      required
                    />
                  </div>
                </div>

                <Button 
                  className="w-full py-6 text-xl uppercase tracking-[0.2em] mt-8"
                  disabled={!customer.name || !customer.phone || !customer.instagram || !customer.dob || !customer.email}
                  onClick={() => setView('payment')}
                >
                  Ir para Pagamento <ArrowRight className="inline ml-2" />
                </Button>
              </div>
            </div>
          </motion.div>
        )}

        {view === 'payment' && (
          <motion.div 
            key="payment"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.05 }}
            className="space-y-8"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-8 gap-4 pt-4 sm:pt-0">
              <button 
                onClick={() => {
                  if (paymentStep === 'method') {
                    setPaymentStep('summary');
                  } else {
                    setView('customer-info');
                  }
                }} 
                className="flex items-center gap-2 hover:opacity-60 w-fit"
              >
                <ChevronLeft size={24} />
                <span className="uppercase tracking-widest font-bold">Voltar</span>
              </button>
              <h2 className="text-xl sm:text-2xl uppercase tracking-widest font-display">
                {paymentStep === 'summary' ? 'Resumo do Atendimento' : 'Forma de Pagamento'}
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className={`space-y-6 ${paymentStep === 'method' ? 'hidden md:block opacity-40 pointer-events-none' : ''}`}>
                <p className="text-sm font-medium text-center opacity-70 px-4">
                  Por favor confira os serviços do seu atendimento e preencha os campos solicitados...
                </p>
                <div className="border-2 border-black p-6 space-y-4 bg-white shadow-sm rounded-xl">
                  <h3 className="text-center font-display text-xl border-b border-black pb-4 mb-4">Resumo do Atendimento</h3>
                  <div className="space-y-2">
                    {selectedServices.map((s, idx) => (
                      <div key={idx} className="flex justify-between text-sm">
                        <span className="uppercase tracking-tight">{s.name}</span>
                        <span className="font-mono">${s.price.toFixed(2)}</span>
                      </div>
                    ))}
                  </div>
                  <div className="pt-4 border-t border-black space-y-4">
                    <div className="flex justify-between font-bold">
                      <span className="uppercase tracking-widest text-sm">Total Serviços</span>
                      <span className="font-mono">${totalServices.toFixed(2)}</span>
                    </div>
                    
                    <div className="space-y-4 bg-zinc-50 p-4 border border-black/5 rounded-lg">
                      <div className="flex justify-between items-center">
                        <span className="text-xs font-bold uppercase tracking-widest">Tip / Gorjeta</span>
                        <div className="flex items-center gap-2">
                          <span className="font-mono">$</span>
                          <input 
                            type="number" 
                            value={tip === undefined ? '' : tip}
                            onChange={e => {
                              const val = e.target.value === '' ? undefined : parseFloat(e.target.value);
                              const finalVal = val === undefined || isNaN(val) ? undefined : val;
                              setTip(finalVal);
                              if (finalVal !== undefined) {
                                setAmountPaid(Math.max(0, totalServices + finalVal - giftCard - voucher));
                              }
                            }}
                            className="w-24 text-right border-b-2 border-black bg-transparent outline-none font-mono text-lg"
                            placeholder="0.00"
                          />
                        </div>
                      </div>

                      {!showDiscounts ? (
                        <button 
                          onClick={() => setShowDiscounts(true)}
                          className="w-full py-2 text-[10px] font-bold uppercase tracking-widest border border-dashed border-black/20 hover:border-black transition-colors"
                        >
                          + Adicionar Gift Card ou Voucher
                        </button>
                      ) : (
                        <motion.div 
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          className="space-y-4 pt-2 border-t border-black/5"
                        >
                          <div className="flex justify-between items-center">
                            <span className="text-xs font-bold uppercase tracking-widest text-zinc-400">Gift Card [-]</span>
                            <div className="flex items-center gap-2">
                              <span className="font-mono text-zinc-400">$</span>
                              <input 
                                type="number" 
                                value={giftCard || ''}
                                onChange={e => {
                                  const val = parseFloat(e.target.value) || 0;
                                  setGiftCard(val);
                                  setAmountPaid(Math.max(0, totalServices + (tip || 0) - val - voucher));
                                }}
                                className="w-24 text-right border-b border-zinc-200 focus:border-black bg-transparent outline-none font-mono text-lg text-red-500"
                                placeholder="0.00"
                              />
                            </div>
                          </div>
                          <div className="flex justify-between items-center">
                            <span className="text-xs font-bold uppercase tracking-widest text-zinc-400">Voucher [-]</span>
                            <div className="flex items-center gap-2">
                              <span className="font-mono text-zinc-400">$</span>
                              <input 
                                type="number" 
                                value={voucher || ''}
                                onChange={e => {
                                  const val = parseFloat(e.target.value) || 0;
                                  setVoucher(val);
                                  setAmountPaid(Math.max(0, totalServices + (tip || 0) - giftCard - val));
                                }}
                                className="w-24 text-right border-b border-zinc-200 focus:border-black bg-transparent outline-none font-mono text-lg text-red-500"
                                placeholder="0.00"
                              />
                            </div>
                          </div>
                        </motion.div>
                      )}

                      <div className="flex justify-between items-center pt-2 border-t border-black/5">
                        <span className="text-xs font-bold uppercase tracking-widest">Valor Total Pago</span>
                        <div className="flex items-center gap-2">
                          <span className="font-mono">$</span>
                          <input 
                            type="number" 
                            value={amountPaid || ''}
                            onChange={e => setAmountPaid(parseFloat(e.target.value) || 0)}
                            className="w-24 text-right border-b-2 border-black bg-transparent outline-none font-mono text-lg"
                            placeholder="0.00"
                          />
                        </div>
                      </div>
                    </div>

                    {(tip > 0 || giftCard > 0 || voucher > 0) && (
                      <motion.div 
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        className="pt-4 mt-4 border-t-4 border-black flex justify-between text-3xl font-bold"
                      >
                        <span className="uppercase tracking-tighter font-display">Total</span>
                        <span className="font-mono">${grandTotal.toFixed(2)}</span>
                      </motion.div>
                    )}
                  </div>
                </div>

                {paymentStep === 'summary' && (
                  <Button 
                    className="w-full py-6 text-xl uppercase tracking-[0.2em] mt-8"
                    onClick={() => setPaymentStep('method')}
                    disabled={tip === undefined}
                  >
                    Confirmar e Pagar <ArrowRight className="inline ml-2" />
                  </Button>
                )}
              </div>

              <div className={`space-y-6 ${paymentStep === 'summary' ? 'hidden md:block opacity-40 pointer-events-none' : ''}`}>
                <AnimatePresence mode="wait">
                  {paymentMethod === 'ZELLE' && (
                    <motion.div 
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className="border-2 border-black p-6 flex flex-col items-center justify-center space-y-4 bg-white"
                    >
                      <div className="w-48 h-48 bg-white flex items-center justify-center border border-black/10 overflow-hidden">
                        <img 
                          src={qrCodes.ZELLE || "https://i.ibb.co/dsLhtL5G/patitour-2026-02-24-T083310-222.png"} 
                          alt="Zelle QR Code" 
                          className="w-full h-full object-contain"
                          referrerPolicy="no-referrer"
                        />
                      </div>
                      <span className="text-sm font-bold uppercase tracking-[0.2em]">Escaneie para pagar via Zelle</span>
                    </motion.div>
                  )}

                  {paymentMethod === 'VENMO' && (
                    <motion.div 
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className="border-2 border-black p-6 flex flex-col items-center justify-center space-y-4 bg-white"
                    >
                      <div className="w-48 h-48 bg-white flex items-center justify-center border border-black/10 overflow-hidden">
                        <img 
                          src={qrCodes.VENMO || "https://i.ibb.co/KcQyPcmx/patitour-2026-02-24-T083419-435.png"} 
                          alt="Venmo QR Code" 
                          className="w-full h-full object-contain"
                          referrerPolicy="no-referrer"
                        />
                      </div>
                      <span className="text-sm font-bold uppercase tracking-[0.2em]">Escaneie para pagar via Venmo</span>
                    </motion.div>
                  )}
                  {paymentMethod === 'PAYPAL' && (
                    <motion.div 
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className="border-2 border-black p-6 flex flex-col items-center justify-center space-y-4 bg-white rounded-xl"
                    >
                      <div className="w-48 h-48 bg-white flex items-center justify-center border border-black/10 overflow-hidden">
                        <img 
                          src={qrCodes.PAYPAL || "https://i.ibb.co/zVQbczzv/6bb4fc95-bd17-4e26-a965-5ada9a8a7438.jpg"} 
                          alt="Paypal QR Code" 
                          className="w-full h-full object-contain"
                          referrerPolicy="no-referrer"
                        />
                      </div>
                      <span className="text-sm font-bold uppercase tracking-[0.2em]">Escaneie para pagar via Paypal</span>
                    </motion.div>
                  )}
                </AnimatePresence>

                <div className="space-y-6">
                  <h3 className="text-xs font-bold uppercase tracking-widest opacity-50">Forma de Pagamento</h3>
                  <div className="grid grid-cols-1 gap-4">
                    {(['CASH', 'VENMO', 'ZELLE', 'PAYPAL'] as PaymentMethod[]).map(method => (
                      <button 
                        key={method}
                        onClick={() => setPaymentMethod(method)}
                        className={`p-6 border-2 transition-all flex items-center justify-between group rounded-xl ${
                          paymentMethod === method ? 'border-black bg-black text-white' : 'border-zinc-200 hover:border-black bg-white'
                        }`}
                      >
                        <div className="flex items-center gap-4">
                          {method === 'CASH' && <DollarSign size={24} strokeWidth={1.2} />}
                          {method === 'VENMO' && <Smartphone size={24} strokeWidth={1.2} />}
                          {method === 'ZELLE' && <Smartphone size={24} strokeWidth={1.2} />}
                          {method === 'PAYPAL' && <CreditCard size={24} strokeWidth={1.2} />}
                          <span className="text-lg font-bold tracking-[0.2em] uppercase">{method}</span>
                        </div>
                        <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                          paymentMethod === method ? 'border-white' : 'border-zinc-200 group-hover:border-black'
                        }`}>
                          {paymentMethod === method && <div className="w-3 h-3 bg-white rounded-full" />}
                        </div>
                      </button>
                    ))}
                  </div>

                  <div className="pt-8">
                    <Button 
                      className="w-full py-8 text-2xl uppercase tracking-[0.3em] shadow-lg"
                      disabled={!paymentMethod || isLoading || amountPaid <= 0}
                      onClick={handleCompleteTransaction}
                    >
                      {isLoading ? 'Processando...' : 'Finalizar Atendimento'}
                    </Button>
                    <p className="text-center text-[10px] uppercase tracking-widest opacity-40 mt-4">
                      Ao finalizar, os dados serão salvos no histórico do cliente.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {view === 'success' && (
          <motion.div 
            key="success"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center py-20 space-y-8"
          >
            <div className="flex justify-center">
              <div className="w-24 h-24 rounded-full border-4 border-black flex items-center justify-center">
                <CheckCircle2 size={48} />
              </div>
            </div>
            <div className="space-y-2 px-4">
              <h2 className="text-3xl sm:text-4xl uppercase tracking-[0.2em]">Obrigado!</h2>
              <p className="opacity-60 text-sm sm:text-base">Atendimento finalizado com sucesso.</p>
            </div>
            <div className="px-4 flex flex-col gap-4 items-center">
              {whatsappUrl && (
                <button 
                  onClick={() => window.open(whatsappUrl, '_blank')}
                  className="w-full sm:w-auto px-12 py-4 bg-emerald-500 text-white rounded-xl font-bold uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-emerald-600 transition-colors shadow-lg"
                >
                  <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
                    <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.316 1.592 5.448 0 9.886-4.438 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.438-9.89 9.886-.001 2.125.549 4.156 1.596 5.945l-.998 3.646 3.768-.987zm11.381-7.33c-.312-.156-1.848-.912-2.134-1.017-.286-.104-.494-.156-.701.156-.207.312-.804 1.017-.986 1.225-.182.208-.364.234-.676.078-.312-.156-1.318-.486-2.51-1.548-.928-.827-1.554-1.849-1.735-2.16-.182-.312-.019-.481.137-.636.141-.14.312-.364.468-.546.156-.182.208-.312.312-.52.104-.208.052-.39-.026-.546-.078-.156-.701-1.691-.961-2.313-.253-.607-.51-.524-.701-.534-.182-.01-.39-.011-.598-.011-.208 0-.546.078-.832.39-.286.312-1.092 1.067-1.092 2.601 0 1.534 1.118 3.015 1.274 3.223.156.208 2.199 3.358 5.328 4.71.744.322 1.325.514 1.777.658.748.237 1.428.204 1.967.123.6-.09 1.848-.755 2.108-1.483.26-.728.26-1.353.182-1.483-.078-.13-.286-.208-.598-.364z"/></svg>
                  Enviar Recibo via WhatsApp
                </button>
              )}
              <Button 
                variant="outline" 
                className="w-full sm:w-auto px-12"
                onClick={resetTransaction}
              >
                Voltar ao Início
              </Button>
            </div>
          </motion.div>
        )}

        {view === 'services' && (
          <ServiceManager 
            onBack={() => { setView('dashboard'); fetchServices(); }} 
            onManageSales={() => setView('manage-sales')}
            qrCodes={qrCodes}
            onUpdateQRCode={async (method, url) => {
              await updateQRCode(method, url);
              fetchQRCodes();
            }}
          />
        )}

        {view === 'customers' && (
          <CustomerManager 
            onBack={() => setView('dashboard')} 
            onSelectCustomer={(c) => {
              setSelectedCustomerForHistory(c);
              setView('customer-history');
            }}
          />
        )}

        {view === 'customer-history' && selectedCustomerForHistory && (
          <CustomerHistory 
            customer={selectedCustomerForHistory} 
            onBack={() => setView('customers')} 
          />
        )}

        {view === 'reports' && (
          <ReportsManager onBack={() => setView('dashboard')} />
        )}

        {view === 'settings' && (
          <SettingsManager 
            onBack={() => setView('dashboard')} 
            onManageSales={() => setView('manage-sales')}
          />
        )}

        {view === 'manage-sales' && (
          <SalesManager 
            onBack={() => setView('settings')} 
            onDelete={handleDeleteTransaction}
          />
        )}
      </AnimatePresence>
      </div>
      </>
      )}
      <Footer />
    </div>
  );
}

function SalesManager({ onBack, onDelete }: { onBack: () => void, onDelete: (id: string) => Promise<boolean> }) {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchTransactions = async () => {
    setIsLoading(true);
    const data = await getAllTransactions();
    setTransactions(data);
    setIsLoading(false);
  };

  useEffect(() => {
    fetchTransactions();
  }, []);

  const handleDelete = async (id: string) => {
    const success = await onDelete(id);
    if (success) {
      fetchTransactions();
    }
  };

  return (
    <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-8">
      <div className="flex items-center justify-between">
        <button onClick={onBack} className="flex items-center gap-2 hover:opacity-60">
          <ChevronLeft size={24} />
          <span className="uppercase tracking-widest font-bold">Voltar</span>
        </button>
        <h2 className="text-2xl uppercase tracking-widest">Gerenciar Vendas</h2>
      </div>

      <div className="space-y-4">
        {isLoading ? (
          <div className="p-20 text-center opacity-30 italic">Carregando atendimentos...</div>
        ) : transactions.length === 0 ? (
          <div className="p-20 text-center opacity-30 italic border border-dashed border-black/20 rounded-xl">
            Nenhuma venda encontrada.
          </div>
        ) : (
          transactions.map(t => (
            <div key={t.id} className="border border-black p-6 space-y-4 bg-white hover:shadow-md transition-shadow">
              <div className="flex justify-between items-start">
                <div className="space-y-1">
                  <p className="text-[10px] font-bold uppercase tracking-widest opacity-40">Cliente</p>
                  <p className="font-bold uppercase">{t.customer_name || 'Cliente não identificado'}</p>
                  <p className="font-mono text-xs opacity-60">{new Date(t.date).toLocaleString()}</p>
                </div>
                <button 
                  onClick={() => handleDelete(t.id)}
                  className="p-2 text-red-500 hover:bg-red-50 rounded-full transition-colors"
                  title="Excluir Venda"
                >
                  <Trash2 size={20} />
                </button>
              </div>

              <div className="pt-4 border-t border-black/5 flex justify-between items-end">
                <div className="text-xs opacity-50">
                  Serviços: ${t.total_services.toFixed(2)} | Tip: ${t.tip.toFixed(2)}
                </div>
                <div className="text-xl font-bold font-mono">
                  Total: ${t.total.toFixed(2)}
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </motion.div>
  );
}

function Login({ onLogin }: { onLogin: () => void }) {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    
    try {
      const isCorrect = await firebaseLogin(password);
      
      if (isCorrect) {
        onLogin();
      } else {
        setError('Senha incorreta. Tente novamente.');
      }
    } catch (err) {
      setError('Erro ao conectar ao Firebase.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex-grow flex items-center justify-center px-4">
      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-md space-y-8"
      >
        <div className="text-center space-y-4">
          <div className="flex justify-center">
            <div className="w-64 h-64 rounded-full border-4 border-black overflow-hidden bg-black flex items-center justify-center shadow-2xl">
              <img 
                src="https://i.ibb.co/CK87VVnd/patitour-2026-02-24-T085337-238.png" 
                alt="Logo" 
                className="w-full h-full object-contain scale-[1.6]"
                referrerPolicy="no-referrer"
              />
            </div>
          </div>
          <div className="space-y-1">
            <h1 className="text-4xl tracking-widest uppercase font-bold">His & Hers</h1>
            <p className="text-sm uppercase tracking-[0.3em] opacity-50">Waxing Studio</p>
          </div>
        </div>

        <form onSubmit={handleLogin} className="space-y-6">
          <div className="space-y-2">
            <label className="text-[10px] font-bold uppercase tracking-widest opacity-40">Senha de Acesso</label>
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 opacity-30" size={20} />
              <input 
                type="password" 
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="Digite sua senha"
                className="w-full pl-12 pr-4 py-4 border-2 border-black outline-none text-lg focus:bg-zinc-50 transition-colors"
                autoFocus
              />
            </div>
            {error && <p className="text-red-500 text-xs font-bold uppercase tracking-widest">{error}</p>}
          </div>

          <Button 
            className="w-full py-4 text-lg uppercase tracking-widest font-bold"
            disabled={isLoading || !password}
          >
            {isLoading ? 'Entrando...' : 'Entrar'}
          </Button>
        </form>
      </motion.div>
    </div>
  );
}

function SettingsManager({ onBack, onManageSales }: { onBack: () => void, onManageSales: () => void }) {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (newPassword !== confirmPassword) {
      setError('As novas senhas não coincidem.');
      return;
    }

    setIsLoading(true);
    try {
      const success = await firebaseChangePassword(currentPassword, newPassword);

      if (success) {
        setSuccess('Senha alterada com sucesso!');
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
      } else {
        setError('Senha atual incorreta.');
      }
    } catch (err) {
      setError('Erro ao conectar ao Firebase.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-8">
      <div className="flex items-center justify-between">
        <button onClick={onBack} className="flex items-center gap-2 hover:opacity-60">
          <ChevronLeft size={24} />
          <span className="uppercase tracking-widest font-bold">Voltar</span>
        </button>
        <h2 className="text-2xl uppercase tracking-widest">Configurações</h2>
      </div>

      <div className="max-w-md mx-auto space-y-8">
        <div className="border-2 border-black p-8 space-y-6 bg-zinc-50 rounded-xl">
          <div className="space-y-2">
            <h3 className="text-xl font-bold uppercase tracking-tight">Gerenciamento</h3>
            <p className="text-xs opacity-50 uppercase tracking-widest">Controle de dados do sistema.</p>
          </div>
          <button 
            onClick={onManageSales}
            className="w-full py-4 border-2 border-black flex items-center justify-center gap-3 hover:bg-black hover:text-white transition-all group rounded-lg"
          >
            <Receipt size={20} className="group-hover:scale-110 transition-transform" />
            <span className="uppercase tracking-widest font-bold text-sm">Gerenciar Vendas</span>
          </button>
        </div>

        <div className="border-2 border-black p-8 space-y-8 bg-zinc-50 rounded-xl">
          <div className="space-y-2">
            <h3 className="text-xl font-bold uppercase tracking-tight">Alterar Senha</h3>
            <p className="text-xs opacity-50 uppercase tracking-widest">Mantenha seu acesso seguro.</p>
          </div>

          <form onSubmit={handleUpdate} className="space-y-6">
            <div className="space-y-4">
              <div className="space-y-1">
                <label className="text-[10px] font-bold uppercase tracking-widest opacity-40">Senha Atual</label>
                <input 
                  type="password" 
                  value={currentPassword}
                  onChange={e => setCurrentPassword(e.target.value)}
                  className="w-full px-4 py-2 border border-black outline-none focus:bg-white"
                  required
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-bold uppercase tracking-widest opacity-40">Nova Senha</label>
                <input 
                  type="password" 
                  value={newPassword}
                  onChange={e => setNewPassword(e.target.value)}
                  className="w-full px-4 py-2 border border-black outline-none focus:bg-white"
                  required
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-bold uppercase tracking-widest opacity-40">Confirmar Nova Senha</label>
                <input 
                  type="password" 
                  value={confirmPassword}
                  onChange={e => setConfirmPassword(e.target.value)}
                  className="w-full px-4 py-2 border border-black outline-none focus:bg-white"
                  required
                />
              </div>
            </div>

            {error && <p className="text-red-500 text-xs font-bold uppercase tracking-widest">{error}</p>}
            {success && <p className="text-emerald-600 text-xs font-bold uppercase tracking-widest">{success}</p>}

            <Button 
              className="w-full py-3 uppercase tracking-widest font-bold"
              disabled={isLoading}
            >
              {isLoading ? 'Salvando...' : 'Salvar Nova Senha'}
            </Button>
          </form>
        </div>
      </div>
    </motion.div>
  );
}

function ServiceManager({ onBack, qrCodes, onUpdateQRCode, onManageSales }: { onBack: () => void, qrCodes: Record<string, string>, onUpdateQRCode: (method: string, url: string) => void, onManageSales: () => void }) {
  const [services, setServices] = useState<Service[]>([]);
  const [newName, setNewName] = useState('');
  const [newPrice, setNewPrice] = useState('');
  const [isUploading, setIsUploading] = useState<string | null>(null);

  useEffect(() => {
    fetchServices();
  }, []);

  const fetchServices = async () => {
    const data = await getServices();
    setServices(data);
  };

  const handleAdd = async () => {
    if (!newName || !newPrice) return;
    await addService({ name: newName, price: parseFloat(newPrice) });
    setNewName('');
    setNewPrice('');
    fetchServices();
  };

  const handleDelete = async (id: string, name: string) => {
    if (window.confirm(`Deseja realmente excluir o serviço "${name}"?`)) {
      await deleteService(id);
      fetchServices();
    }
  };

  const handleFileUpload = async (method: string, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(method);
    const reader = new FileReader();
    reader.onloadend = async () => {
      const base64String = reader.result as string;
      await onUpdateQRCode(method, base64String);
      setIsUploading(null);
    };
    reader.readAsDataURL(file);
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-12">
      <div className="flex items-center justify-between">
        <button onClick={onBack} className="flex items-center gap-2 hover:opacity-60">
          <ChevronLeft size={24} />
          <span className="uppercase tracking-widest font-bold">Voltar</span>
        </button>
        <h2 className="text-2xl uppercase tracking-widest">Configurar Serviços</h2>
      </div>

      <div className="bg-zinc-50 p-4 border border-black/10 flex items-center justify-between rounded-lg">
        <span className="text-xs font-bold uppercase tracking-widest opacity-60">Precisa limpar testes?</span>
        <button 
          onClick={onManageSales}
          className="text-[10px] font-bold uppercase tracking-widest bg-black text-white px-4 py-2 hover:bg-zinc-800 transition-all flex items-center gap-2"
        >
          <Receipt size={14} />
          Gerenciar Vendas
        </button>
      </div>

      <div className="space-y-6">
        <h3 className="text-sm font-bold uppercase tracking-widest opacity-50">Adicionar Novo Serviço</h3>
        <div className="bg-zinc-50 p-6 border border-black/10 flex flex-col sm:flex-row gap-4 items-end rounded-lg">
          <div className="flex-grow w-full sm:w-auto">
            <label className="block text-[10px] font-bold uppercase tracking-widest mb-1">Nome do Serviço</label>
            <input 
              type="text" 
              value={newName}
              onChange={e => setNewName(e.target.value)}
              className="w-full px-4 py-2 border border-black/20 focus:border-black outline-none bg-white"
            />
          </div>
          <div className="w-full sm:w-32">
            <label className="block text-[10px] font-bold uppercase tracking-widest mb-1">Preço ($)</label>
            <input 
              type="number" 
              value={newPrice}
              onChange={e => setNewPrice(e.target.value)}
              className="w-full px-4 py-2 border border-black/20 focus:border-black outline-none font-mono bg-white"
            />
          </div>
          <Button onClick={handleAdd} className="w-full sm:w-auto px-4 py-2 h-[42px]">
            <Plus size={20} />
          </Button>
        </div>

        <div className="border border-black divide-y divide-black/10">
          {services.map(s => (
            <div key={s.id} className="p-4 flex justify-between items-center hover:bg-zinc-50">
              <span className="font-medium">{s.name}</span>
              <div className="flex items-center gap-8">
                <span className="font-mono text-lg">${s.price.toFixed(2)}</span>
                <button onClick={() => handleDelete(s.id, s.name)} className="text-red-500 hover:text-red-700">
                  <Trash2 size={18} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="space-y-6 pt-8 border-t-2 border-black">
        <h3 className="text-sm font-bold uppercase tracking-widest opacity-50">QR Codes de Pagamento</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {(['VENMO', 'ZELLE', 'PAYPAL'] as const).map(method => (
            <div key={method} className="border-2 border-black p-6 space-y-4 bg-zinc-50 flex flex-col items-center rounded-xl">
              <span className="font-bold tracking-widest uppercase text-xs">{method}</span>
              <div className="w-32 h-32 bg-white border border-black/10 flex items-center justify-center overflow-hidden">
                {qrCodes[method] ? (
                  <img src={qrCodes[method]} alt={method} className="w-full h-full object-contain" />
                ) : (
                  <div className="text-[10px] opacity-30 uppercase text-center p-2">Sem QR Code</div>
                )}
              </div>
              <label className="w-full">
                <div className={`w-full py-2 text-center text-[10px] font-bold uppercase tracking-widest border border-black cursor-pointer hover:bg-black hover:text-white transition-all ${isUploading === method ? 'opacity-50 pointer-events-none' : ''}`}>
                  {isUploading === method ? 'Enviando...' : 'Alterar QR Code'}
                </div>
                <input 
                  type="file" 
                  accept="image/*" 
                  className="hidden" 
                  onChange={(e) => handleFileUpload(method, e)}
                />
              </label>
            </div>
          ))}
        </div>
      </div>
    </motion.div>
  );
}

function CustomerManager({ onBack, onSelectCustomer }: { onBack: () => void, onSelectCustomer: (c: Customer) => void }) {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [showBirthdaysOnly, setShowBirthdaysOnly] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const fetchCustomers = () => {
    getCustomers().then(setCustomers);
  };

  useEffect(() => {
    fetchCustomers();
  }, []);

  const handleDeleteCustomer = async (id: string) => {
    await deleteCustomer(id);
    fetchCustomers();
  };

  const currentMonth = new Date().getMonth() + 1; // 1-12

  const filteredCustomers = customers.filter(c => {
    const matchesSearch = c.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                         c.phone.includes(searchQuery) || 
                         c.instagram.toLowerCase().includes(searchQuery.toLowerCase());
    
    if (!showBirthdaysOnly) return matchesSearch;

    if (!c.dob) return false;
    const birthMonth = parseInt(c.dob.split('-')[1]);
    return matchesSearch && birthMonth === currentMonth;
  });

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8">
      <div className="flex flex-col items-start gap-2 sm:flex-row sm:items-center sm:justify-between mb-8 sm:gap-4">
        <button onClick={onBack} className="flex items-center gap-2 hover:opacity-60 w-fit">
          <ChevronLeft size={24} />
          <span className="uppercase tracking-widest font-bold">Voltar</span>
        </button>
        <h2 className="text-xl sm:text-2xl uppercase tracking-widest">Base de Clientes</h2>
      </div>

      <div className="flex flex-col md:flex-row gap-4">
        <div className="relative flex-grow">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 opacity-30" size={20} />
          <input 
            type="text" 
            placeholder="Buscar por nome, telefone ou instagram..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="w-full pl-12 pr-4 py-4 border-2 border-black outline-none text-lg"
          />
        </div>
        <button 
          onClick={() => setShowBirthdaysOnly(!showBirthdaysOnly)}
          className={`px-6 py-4 border-2 border-black flex items-center gap-3 transition-all ${
            showBirthdaysOnly ? 'bg-black text-white' : 'hover:bg-zinc-50'
          }`}
        >
          <Cake size={20} />
          <span className="uppercase tracking-widest font-bold text-sm">Aniversariantes do Mês</span>
        </button>
      </div>

      <div className="border border-black divide-y divide-black/10">
        {filteredCustomers.map(c => (
          <div 
            key={c.id} 
            className="p-4 sm:p-6 flex flex-col sm:flex-row justify-between items-start sm:items-center hover:bg-zinc-50 cursor-pointer group gap-4"
            onClick={() => onSelectCustomer(c)}
          >
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <h3 className="text-lg sm:text-xl font-bold uppercase tracking-tight">{c.name}</h3>
                <History size={16} className="opacity-0 group-hover:opacity-100 transition-opacity text-zinc-400" />
              </div>
              <div className="flex items-center gap-3">
                <p className="text-sm opacity-60">{c.phone}</p>
                {c.phone && (
                  <a 
                    href={formatWhatsAppLink(c.phone)} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    className="p-1.5 bg-emerald-500 text-white rounded-full hover:bg-emerald-600 transition-colors shadow-sm"
                    title="Enviar WhatsApp"
                  >
                    <svg className="w-3 h-3 fill-current" viewBox="0 0 24 24">
                      <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.316 1.592 5.448 0 9.886-4.438 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.438-9.89 9.886-.001 2.125.549 4.156 1.596 5.945l-.998 3.646 3.768-.987zm11.381-7.33c-.312-.156-1.848-.912-2.134-1.017-.286-.104-.494-.156-.701.156-.207.312-.804 1.017-.986 1.225-.182.208-.364.234-.676.078-.312-.156-1.318-.486-2.51-1.548-.928-.827-1.554-1.849-1.735-2.16-.182-.312-.019-.481.137-.636.141-.14.312-.364.468-.546.156-.182.208-.312.312-.52.104-.208.052-.39-.026-.546-.078-.156-.701-1.691-.961-2.313-.253-.607-.51-.524-.701-.534-.182-.01-.39-.011-.598-.011-.208 0-.546.078-.832.39-.286.312-1.092 1.067-1.092 2.601 0 1.534 1.118 3.015 1.274 3.223.156.208 2.199 3.358 5.328 4.71.744.322 1.325.514 1.777.658.748.237 1.428.204 1.967.123.6-.09 1.848-.755 2.108-1.483.26-.728.26-1.353.182-1.483-.078-.13-.286-.208-.598-.364z"/></svg>
                  </a>
                )}
              </div>
              <p className="text-sm opacity-60">{c.instagram}</p>
              <p className="text-sm opacity-60">{c.email}</p>
              <p className="text-xs opacity-40">Nasc: {c.dob ? new Date(c.dob + 'T00:00:00').toLocaleDateString() : 'N/A'}</p>
            </div>
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
              <div className="text-left sm:text-right">
                <p className="text-[10px] font-bold uppercase tracking-widest opacity-40 mb-1">Última Visita</p>
                <p className="font-mono text-sm">
                  {c.last_visit ? new Date(c.last_visit).toLocaleDateString() : 'N/A'}
                </p>
              </div>
              <button 
                onClick={async (e) => {
                  e.stopPropagation();
                  if (window.confirm(`Deseja realmente excluir o cliente ${c.name}?`)) {
                    try {
                      await handleDeleteCustomer(c.id);
                      alert('Cliente excluído com sucesso.');
                    } catch (err) {
                      alert('Erro ao excluir cliente.');
                      console.error(err);
                    }
                  }
                }}
                className="p-3 text-red-500 hover:bg-red-100 rounded-full transition-all bg-red-50 sm:bg-transparent"
                title="Excluir Cliente"
              >
                <Trash2 size={22} />
              </button>
            </div>
          </div>
        ))}
        {customers.length === 0 && (
          <div className="p-20 text-center opacity-30 italic">Nenhum cliente cadastrado ainda.</div>
        )}
      </div>
    </motion.div>
  );
}

function CustomerHistory({ customer, onBack }: { customer: Customer, onBack: () => void }) {
  const [history, setHistory] = useState<Transaction[]>([]);

  useEffect(() => {
    getCustomerHistory(customer.id).then(setHistory);
  }, [customer.id]);

  return (
    <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <button onClick={onBack} className="flex items-center gap-2 hover:opacity-60 w-fit">
          <ChevronLeft size={24} />
          <span className="uppercase tracking-widest font-bold">Voltar</span>
        </button>
        <div className="text-left sm:text-right">
          <h2 className="text-xl sm:text-2xl uppercase tracking-widest">{customer.name}</h2>
          <p className="text-[10px] sm:text-xs opacity-50 uppercase tracking-widest">Histórico de Atendimentos</p>
        </div>
      </div>

      <div className="space-y-4">
        {history.map(t => (
          <div key={t.id} className="border border-black p-6 space-y-4">
            <div className="flex justify-between items-start border-b border-black/10 pb-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest opacity-40">Data</p>
                <p className="font-mono">{new Date(t.date).toLocaleString()}</p>
              </div>
              <div className="text-right">
                <p className="text-xs font-bold uppercase tracking-widest opacity-40">Pagamento</p>
                <p className="font-bold">{t.payment_method}</p>
              </div>
            </div>
            
            <div className="space-y-1">
              {(() => {
                try {
                  const services = JSON.parse(t.services_json || '[]');
                  return services.map((s: Service, i: number) => (
                    <div key={i} className="flex justify-between text-sm">
                      <span>{s.name}</span>
                      <span className="font-mono">${s.price.toFixed(2)}</span>
                    </div>
                  ));
                } catch (e) {
                  return <p className="text-xs opacity-40 italic">Erro ao carregar serviços</p>;
                }
              })()}
            </div>

            <div className="pt-4 border-t border-black flex flex-col sm:flex-row justify-between items-start sm:items-end gap-2">
              <div className="text-xs opacity-50 space-y-1">
                <div>Serviços: ${t.total_services.toFixed(2)} | Tip: ${t.tip.toFixed(2)}</div>
                {(t.gift_card || 0) > 0 && <div className="text-red-400">Gift Card: -${t.gift_card?.toFixed(2)}</div>}
                {(t.voucher || 0) > 0 && <div className="text-red-400">Voucher: -${t.voucher?.toFixed(2)}</div>}
              </div>
              <div className="text-xl font-bold font-mono">
                Total Pago: ${t.total.toFixed(2)}
              </div>
            </div>
          </div>
        ))}
        {history.length === 0 && (
          <div className="p-20 text-center opacity-30 italic border border-dashed border-black/20">
            Nenhum atendimento registrado para este cliente.
          </div>
        )}
      </div>
    </motion.div>
  );
}

function ReportsManager({ onBack }: { onBack: () => void }) {
  const [reports, setReports] = useState<MonthlyReport[]>([]);
  const [filterYear, setFilterYear] = useState<string>(new Date().getFullYear().toString());
  const [filterMonth, setFilterMonth] = useState<string>('');

  useEffect(() => {
    getMonthlyReports().then(setReports);
  }, []);

  const years = Array.from(new Set(reports.map(r => r.month.split('-')[0]))).sort((a: string, b: string) => b.localeCompare(a));
  
  const months = [
    { value: '01', label: 'Janeiro' },
    { value: '02', label: 'Fevereiro' },
    { value: '03', label: 'Março' },
    { value: '04', label: 'Abril' },
    { value: '05', label: 'Maio' },
    { value: '06', label: 'Junho' },
    { value: '07', label: 'Julho' },
    { value: '08', label: 'Agosto' },
    { value: '09', label: 'Setembro' },
    { value: '10', label: 'Outubro' },
    { value: '11', label: 'Novembro' },
    { value: '12', label: 'Dezembro' },
  ];

  const filteredReports = reports.filter(r => {
    const [year, month] = r.month.split('-');
    const yearMatch = !filterYear || year === filterYear;
    const monthMatch = !filterMonth || month === filterMonth;
    return yearMatch && monthMatch;
  });

  const getMonthLabel = (monthVal: string) => {
    return months.find(m => m.value === monthVal)?.label || monthVal;
  };

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-8">
      <div className="flex flex-col items-start gap-2 sm:flex-row sm:items-center sm:justify-between mb-8 sm:gap-4">
        <button onClick={onBack} className="flex items-center gap-2 hover:opacity-60 w-fit">
          <ChevronLeft size={24} />
          <span className="uppercase tracking-widest font-bold">Voltar</span>
        </button>
        <h2 className="text-xl sm:text-2xl uppercase tracking-widest">Relatórios Financeiros</h2>
      </div>

      <div className="bg-zinc-50 p-6 border border-black/10 grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-1">
          <label className="text-[10px] font-bold uppercase tracking-widest opacity-40">Filtrar por Ano</label>
          <select 
            value={filterYear}
            onChange={e => setFilterYear(e.target.value)}
            className="w-full px-4 py-2 border border-black outline-none bg-white font-mono"
          >
            <option value="">Todos os anos</option>
            {years.map(y => (
              <option key={y} value={y}>{y}</option>
            ))}
          </select>
        </div>
        <div className="space-y-1">
          <label className="text-[10px] font-bold uppercase tracking-widest opacity-40">Filtrar por Mês</label>
          <select 
            value={filterMonth}
            onChange={e => setFilterMonth(e.target.value)}
            className="w-full px-4 py-2 border border-black outline-none bg-white font-mono"
          >
            <option value="">Todos os meses</option>
            {months.map(m => (
              <option key={m.value} value={m.value}>{m.label}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6">
        {filteredReports.map(report => {
          const [year, month] = report.month.split('-');
          // Real revenue includes Gift Cards because they were pre-paid
          const realRevenue = report.grand_total + report.total_gift_cards;
          
          return (
            <div key={report.month} className="border-2 border-black p-8 space-y-6 bg-zinc-50 rounded-xl">
              <div className="flex justify-between items-center border-b-2 border-black pb-4">
                <div className="space-y-1">
                  <h3 className="text-3xl font-display uppercase">{getMonthLabel(month)}</h3>
                  <p className="text-sm font-bold opacity-30 tracking-widest">{year}</p>
                </div>
                <div className="text-right">
                  <p className="text-xs font-bold uppercase tracking-widest opacity-40">Atendimentos</p>
                  <p className="text-2xl font-bold">{report.count}</p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="space-y-1">
                  <p className="text-xs font-bold uppercase tracking-widest opacity-40">Total Serviços (Bruto)</p>
                  <p className="text-xl font-mono">${report.total_services.toFixed(2)}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-xs font-bold uppercase tracking-widest opacity-40 text-blue-500">Gift Cards (Pré-pago)</p>
                  <p className="text-xl font-mono text-blue-600">${report.total_gift_cards.toFixed(2)}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-xs font-bold uppercase tracking-widest opacity-40 text-red-400">Vouchers [-]</p>
                  <p className="text-xl font-mono text-red-500">-${report.total_vouchers.toFixed(2)}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-xs font-bold uppercase tracking-widest opacity-40 text-emerald-600">Gorjetas [+]</p>
                  <p className="text-xl font-mono text-emerald-600">+${report.total_tips.toFixed(2)}</p>
                </div>
              </div>

              <div className="bg-black text-white p-6 rounded-xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div className="space-y-1">
                  <p className="text-xs font-bold uppercase tracking-widest opacity-60">Faturamento Real (Caixa)</p>
                  <p className="text-3xl font-mono font-bold">${realRevenue.toFixed(2)}</p>
                </div>
                <div className="text-left sm:text-right opacity-40 text-[10px] uppercase tracking-[0.2em] leading-relaxed">
                  Real = (Bruto + Tips) - Vouchers<br/>
                  (Gift Cards já estão inclusos no Real)
                </div>
              </div>
            </div>
          );
        })}
        {filteredReports.length === 0 && (
          <div className="p-20 text-center opacity-30 italic border border-dashed border-black/20 rounded-xl">
            Nenhum relatório encontrado para os filtros selecionados.
          </div>
        )}
      </div>
    </motion.div>
  );
}
