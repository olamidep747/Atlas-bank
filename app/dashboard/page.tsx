"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowDownLeft, ArrowUpRight, Bell, ChevronDown, CreditCard, Globe2, Landmark, ArrowLeftRight, Users, FileText, CalendarClock, RefreshCw,
  Headphones, Home, LogOut, Menu, Settings, ShieldCheck, Wallet, X, Banknote, LayoutGrid, Copy, Check,
  PiggyBank, TrendingUp, Vault, HandCoins, Gift, Smartphone, Receipt, Send, History, UserRound, CircleHelp, Plus, LockKeyhole
} from "lucide-react";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import SupportChat from "@/app/components/SupportChat";

type AccountActivity = { id: string; transaction_type: string; amount: number | string; currency_code: string; status: string; description: string | null; reference_code: string | null; sender_name: string | null; recipient_name: string | null; reason_category: string | null; created_at: string; is_project_adjustment: boolean };
const formatAmount = (value: number | string) => Number(value ?? 0).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export default function DashboardPage() {
  const router = useRouter();
  const [name, setName] = useState("there");
  const [email, setEmail] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const [checking, setChecking] = useState(true);
  const [accountNumber, setAccountNumber] = useState("");
  const [accountCopied, setAccountCopied] = useState(false);
  const [balance, setBalance] = useState("0.00");
  const [currency, setCurrency] = useState("USD");
  const [activities, setActivities] = useState<AccountActivity[]>([]);
  const [activityLoading, setActivityLoading] = useState(true);
  const normalizedCurrency = String(currency ?? "USD").trim().toUpperCase();
  const currencyDisplay = normalizedCurrency === "EUR" ? "€" : normalizedCurrency;
  const [activeAction, setActiveAction] = useState<"withdraw" | "transfer" | "deposit" | "international-wire" | "local-transfer" | "exchange" | "beneficiaries" | "statements" | "scheduled" | null>(null);
  const [selectedActivity, setSelectedActivity] = useState<AccountActivity | null>(null);
  const [activeService, setActiveService] = useState<string | null>(null);
  const [accountOverviewOpen, setAccountOverviewOpen] = useState(true);
  const [servicesOpen, setServicesOpen] = useState(true);

  useEffect(() => {
    const supabase = getSupabaseBrowserClient();
    let alive = true;
    supabase.auth.getSession().then(async ({ data, error }) => {
      if (!alive) return;
      if (error || !data.session) {
        router.replace("/login");
        return;
      }
      const user = data.session.user;
      const fullName = user.user_metadata?.full_name;
      setName(typeof fullName === "string" && fullName.trim() ? fullName.trim().split(" ")[0] : "there");
      setEmail(user.email ?? "");
      const { data: profile } = await supabase
        .from("novexxa_profiles")
        .select("account_number, demo_balance, currency_code, display_name")
        .eq("id", user.id)
        .maybeSingle();
      if (!alive) return;
      if (profile) {
        setAccountNumber(profile.account_number ?? "");
        setBalance(Number(profile.demo_balance ?? 0).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }));
        setCurrency(profile.currency_code ?? "USD");
        if (profile.display_name) setName(String(profile.display_name).trim().split(" ")[0]);
      }
      const { data: activityRows, error: activityError } = await supabase
        .from("novexxa_transactions")
        .select("id, transaction_type, amount, currency_code, status, description, reference_code, sender_name, recipient_name, reason_category, created_at, is_project_adjustment")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
        .limit(20);
      if (alive) {
        if (!activityError) setActivities((activityRows ?? []) as AccountActivity[]);
        setActivityLoading(false);
      }
      setChecking(false);
    });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!session) router.replace("/login");
    });
    return () => {
      alive = false;
      listener.subscription.unsubscribe();
    };
  }, [router]);

  async function copyAccountNumber() {
    if (!accountNumber) return;
    try {
      await navigator.clipboard.writeText(accountNumber);
      setAccountCopied(true);
      window.setTimeout(() => setAccountCopied(false), 2000);
    } catch {
      setAccountCopied(false);
    }
  }

  async function signOut() {
    await getSupabaseBrowserClient().auth.signOut();
    router.replace("/login");
  }

  if (checking) {
    return <main className="atlas-dashboard-loading"><span className="atlas-spinner"/> Securing your session…</main>;
  }

  return (
    <main className="atlas-dashboard">
      <aside className={`atlas-side-nav ${menuOpen ? "is-open" : ""}`}>
        <a className="atlas-dash-brand" href="/"><span className="atlas-dash-mark">A</span><span>ATLAS<span>BANK</span></span></a>
        <div className="atlas-nav-label">ATLAS MENU</div>
        <a className="atlas-nav-link active" href="/dashboard"><Home size={18}/> Home</a>
        <a className="atlas-nav-link" href="#atlas-services"><PiggyBank size={18}/> Savings</a>
        <a className="atlas-nav-link" href="#atlas-services"><TrendingUp size={18}/> Wealth</a>
        <a className="atlas-nav-link" href="#atlas-services"><Vault size={18}/> Cashbox</a>
        <a className="atlas-nav-link" href="#atlas-services"><HandCoins size={18}/> Finance</a>
        <a className="atlas-nav-link" href="#atlas-services"><HandCoins size={18}/> Loans</a>
        <a className="atlas-nav-link" href="#cards"><CreditCard size={18}/> Cards</a>
        <a className="atlas-nav-link" href="#atlas-services"><Gift size={18}/> Rewards</a>
        <div className="atlas-nav-label atlas-nav-label-spaced">PERSONAL</div>
        <button type="button" className="atlas-nav-link atlas-nav-link-button" onClick={() => window.dispatchEvent(new Event("atlas-open-support"))}><Headphones size={18}/> Support</button>
        <a className="atlas-nav-link" href="#settings"><Settings size={18}/> Settings</a>
        <div className="atlas-side-bottom"><div className="atlas-side-security"><ShieldCheck size={18}/><span><b>Your security matters</b><small>Keep your sign-in details private.</small></span></div><button className="atlas-nav-link atlas-signout" onClick={signOut}><LogOut size={18}/> Sign out</button></div>
      </aside>
      {menuOpen && <button className="atlas-dash-scrim" aria-label="Close navigation" onClick={() => setMenuOpen(false)}/>}
      <section className="atlas-dash-main">
        <header className="atlas-dash-header">
          <button className="atlas-dash-menu-button" aria-label={menuOpen ? "Close menu" : "Open menu"} onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? <X/> : <Menu/>}</button>
          <div><span className="atlas-dash-overline">PERSONAL BANKING</span><h1>Account overview</h1></div>
          <div className="atlas-dash-header-right"><button className="atlas-notification" aria-label="Notifications"><Bell size={19}/></button><div className="atlas-user-chip"><span>{name.slice(0,1).toUpperCase()}</span><div><b>{name}</b><small>{email}</small></div><ChevronDown size={15}/></div></div>
        </header>

        <div className="atlas-dash-welcome"><div><p>YOUR ACCOUNT, AT A GLANCE</p><h2>Welcome back, {name}.</h2><span>Here’s your financial overview.</span></div><div className="atlas-dash-date"><ShieldCheck size={16}/> Secure session</div></div>

        <section className={"atlas-savings-card " + (accountOverviewOpen ? "is-expanded" : "is-collapsed")} id="accounts">
          <button type="button" className="atlas-account-toggle" aria-expanded={accountOverviewOpen} onClick={() => setAccountOverviewOpen(open => !open)}><span className="atlas-account-toggle-left"><span className="atlas-savings-icon"><Wallet size={21}/></span><span><b>Account overview</b><small>Savings account</small></span></span><span className="atlas-account-toggle-right"><span className="atlas-account-status"><i/> ACTIVE</span><ChevronDown className={accountOverviewOpen ? "is-rotated" : ""} size={20}/></span></button>
          {accountOverviewOpen && <div className="atlas-account-content">
          <div className="atlas-savings-label">Savings Account</div>
          <div className="atlas-savings-currency">{currencyDisplay} <span>· {normalizedCurrency === "EUR" ? "Euro" : normalizedCurrency === "USD" ? "US Dollar" : normalizedCurrency} account</span></div>
          <div className="atlas-savings-divider"/>
          <div className="atlas-savings-bottom"><div><small>Account balance</small><strong>{currencyDisplay} {balance}</strong></div><div><small>Account number</small>{accountNumber ? <button type="button" className="atlas-copy-account-number" onClick={copyAccountNumber} aria-label="Copy account number"><strong>{accountNumber}</strong>{accountCopied ? <Check size={15}/> : <Copy size={15}/>}<span>{accountCopied ? "Copied" : "Tap to copy"}</span></button> : <strong>Being assigned</strong>}</div><div className="atlas-savings-account"><small>Account holder</small><strong>{name}</strong></div></div>
          <div className="atlas-savings-footnote">Your account number is permanently assigned and linked to your profile.</div>
          </div>}
        </section>


        <section className="atlas-banking-section" aria-label="Banking services">
          <div className="atlas-banking-section-title"><span>EVERYDAY BANKING</span><h2>Move and manage money</h2><p>Domestic and international account services</p></div>
          <div className="atlas-banking-grid">
            <button type="button" onClick={() => setActiveAction("international-wire")}><span className="atlas-banking-icon"><Globe2 size={23}/></span><b>International wire</b><small>Send money across borders</small></button>
            <button type="button" onClick={() => setActiveAction("local-transfer")}><span className="atlas-banking-icon"><ArrowLeftRight size={23}/></span><b>Local transfer</b><small>Transfer to local banks</small></button>
            <button type="button" onClick={() => setActiveAction("deposit")}><span className="atlas-banking-icon"><Plus size={23}/></span><b>Add money</b><small>Fund your Atlas account</small></button>
            <button type="button" onClick={() => setActiveAction("withdraw")}><span className="atlas-banking-icon"><ArrowUpRight size={23}/></span><b>Withdraw</b><small>Move funds out</small></button>
            <button type="button" onClick={() => setActiveAction("exchange")}><span className="atlas-banking-icon"><RefreshCw size={23}/></span><b>Exchange currency</b><small>View FX conversion options</small></button>
            <button type="button" onClick={() => setActiveAction("beneficiaries")}><span className="atlas-banking-icon"><Users size={23}/></span><b>Beneficiaries</b><small>Manage saved recipients</small></button>
            <button type="button" onClick={() => setActiveAction("statements")}><span className="atlas-banking-icon"><FileText size={23}/></span><b>Statements</b><small>Account records and documents</small></button>
            <button type="button" onClick={() => setActiveAction("scheduled")}><span className="atlas-banking-icon"><CalendarClock size={23}/></span><b>Scheduled payments</b><small>Manage future payments</small></button>
          </div>
        </section>

        <section className="atlas-services-section" id="atlas-services">
          <button type="button" className="atlas-services-heading" aria-expanded={servicesOpen} onClick={() => setServicesOpen(open => !open)}><span className="atlas-services-heading-copy"><span>EXPLORE ATLAS</span><b>Financial services</b><small>Choose a service to explore</small></span><span className="atlas-services-heading-action">{servicesOpen ? "Hide" : "Show"}<ChevronDown className={servicesOpen ? "is-rotated" : ""} size={19}/></span></button>
          {servicesOpen && <div className="atlas-service-grid">
            <button type="button" onClick={() => setActiveService("Savings")}><span className="atlas-service-icon mint"><PiggyBank size={22}/></span><b>Savings</b><small>Build your savings goals</small><i>Explore <ArrowUpRight size={14}/></i></button>
            <button type="button" onClick={() => setActiveService("Wealth")}><span className="atlas-service-icon blue"><TrendingUp size={22}/></span><b>Wealth</b><small>Explore wealth tools</small><i>Explore <ArrowUpRight size={14}/></i></button>
            <button type="button" onClick={() => setActiveService("Cashbox")}><span className="atlas-service-icon lilac"><Vault size={22}/></span><b>Cashbox</b><small>Set money aside</small><i>Explore <ArrowUpRight size={14}/></i></button>
            <button type="button" onClick={() => setActiveService("Finance")}><span className="atlas-service-icon peach"><Receipt size={22}/></span><b>Finance</b><small>Manage financial plans</small><i>Explore <ArrowUpRight size={14}/></i></button>
            <button type="button" onClick={() => setActiveService("Loans")}><span className="atlas-service-icon yellow"><HandCoins size={22}/></span><b>Loans</b><small>View credit information</small><i>Explore <ArrowUpRight size={14}/></i></button>
            <button type="button" onClick={() => setActiveService("Rewards")}><span className="atlas-service-icon pink"><Gift size={22}/></span><b>Rewards</b><small>Benefits and offers</small><i>Explore <ArrowUpRight size={14}/></i></button>
            <button type="button" onClick={() => setActiveService("Cards")}><span className="atlas-service-icon blue"><CreditCard size={22}/></span><b>Cards</b><small>Manage your cards</small><i>Explore <ArrowUpRight size={14}/></i></button>
          </div>}
        </section>

        {activeService && <section className="atlas-service-detail" aria-live="polite">
          <div className="atlas-service-detail-head"><div><span>ATLAS {activeService.toUpperCase()}</span><h2>{activeService}</h2></div><button type="button" onClick={() => setActiveService(null)} aria-label="Close service"><X size={19}/></button></div>
          <div className="atlas-service-detail-body"><span className="atlas-detail-lock"><LockKeyhole size={22}/></span><div><b>{activeService} is part of the Atlas experience</b><p>This section is being prepared. Product terms, eligibility, fees, and any available actions will be shown here before the service is activated.</p></div></div>
          <div className="atlas-service-preview-note">Preview only · No savings, investments, loans, airtime, or bill payments are being created or processed here.</div>
        </section>}

        {activeAction && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#071126]/70 p-4" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setActiveAction(null); }}>
            <section role="dialog" aria-modal="true" aria-labelledby="action-dialog-title" className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl">
              <div className="flex items-start justify-between gap-4">
                <div><p className="text-xs font-bold uppercase tracking-[.18em] text-blue-700">ATLAS BANKING</p><h2 id="action-dialog-title" className="mt-2 text-2xl font-bold text-slate-900">{({
                  "international-wire":"International wire transfer","local-transfer":"Local bank transfer",deposit:"Add money",withdraw:"Withdraw funds",transfer:"Transfer funds",exchange:"Exchange currency",beneficiaries:"Beneficiaries",statements:"Account statements",scheduled:"Scheduled payments"
                } as Record<string,string>)[activeAction]}</h2></div>
                <button type="button" onClick={() => setActiveAction(null)} aria-label="Close" className="rounded-full bg-slate-100 p-2 text-slate-600 hover:bg-slate-200"><X size={19}/></button>
              </div>
              <p className="mt-3 text-sm leading-6 text-slate-600">{({
                "international-wire":"An international payment workflow for sending funds to an overseas bank. A completed wire requires beneficiary details, destination bank information, currency, fees, compliance checks and secure approval.",
                "local-transfer":"A domestic bank transfer workflow. Select a recipient bank, enter the account details and amount, then review the transfer before secure approval.",
                deposit:"Choose an approved funding method, review any charges and confirm the amount before adding funds.",
                withdraw:"Choose a verified destination account and review withdrawal limits, fees and processing times.",
                transfer:"Choose an Atlas recipient or saved beneficiary, enter the amount and review the payment details.",
                exchange:"Review the available currency pair, live exchange rate, conversion spread and final amount before confirming an FX conversion.",
                beneficiaries:"Add, verify, edit or remove trusted recipients for domestic and international payments.",
                statements:"Choose an account and date range to view or export an official account statement.",
                scheduled:"Create, review or cancel future-dated payments and see their execution status."
              } as Record<string,string>)[activeAction]}</p>
              <div className="mt-5 rounded-2xl bg-slate-50 p-4"><div className="text-xs font-medium uppercase tracking-wide text-slate-500">Selected funding account</div><div className="mt-1 font-semibold text-slate-900">{currencyDisplay} {balance}</div><div className="mt-1 text-xs text-slate-500">Account {accountNumber || "number pending"}</div></div>
              {activeAction === "international-wire" && <div className="atlas-wire-checklist"><b>International wire details</b><ul><li>Beneficiary full name and address</li><li>Bank name, country and SWIFT/BIC</li><li>IBAN or destination account number</li><li>Transfer amount, currency and payment purpose</li><li>Fee disclosure, compliance review and one-time verification</li></ul></div>}
              {activeAction === "local-transfer" && <div className="atlas-wire-checklist"><b>Local transfer details</b><ul><li>Destination bank and account number</li><li>Verified account name</li><li>Amount and payment narration</li><li>Fee disclosure and secure confirmation</li></ul></div>}
              <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs leading-5 text-amber-900">Provider connection required. This workflow is not yet connected to a licensed payment or banking rail, so it will not debit, credit, exchange or send real funds.</div>
              <button type="button" onClick={() => setActiveAction(null)} className="mt-5 w-full rounded-xl bg-[#15264b] px-4 py-3 font-semibold text-white hover:bg-[#20365f]">Close</button>
            </section>
          </div>
        )}

        <section className="atlas-dash-lower"><div className="atlas-dash-panel"><div className="atlas-dash-section-heading"><div><span>RECENT ACTIVITY</span><h3>Transaction history</h3></div><span className="text-[10px] font-semibold text-slate-400">LATEST 20</span></div>
          {activityLoading ? <div className="p-6 text-sm text-slate-500">Loading account activity…</div> : activities.length === 0 ? <div className="atlas-empty-state"><span><Wallet size={22}/></span><b>No transactions yet</b><p>Your recorded account activity will appear here.</p></div> : <div className="divide-y divide-slate-100">{activities.map(item => { const incoming = ["credit","deposit","deposit_demo","incoming","money_received"].includes(String(item.transaction_type).toLowerCase()); const completed = String(item.status).toLowerCase() === "completed"; const symbol = String(item.currency_code ?? currency).toUpperCase() === "EUR" ? "€" : String(item.currency_code ?? currency).toUpperCase(); return <button type="button" key={item.id} onClick={() => setSelectedActivity(item)} className="flex w-full flex-col gap-3 px-4 py-4 text-left transition hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-500 sm:flex-row sm:items-center sm:justify-between"><span className="flex min-w-0 items-start gap-3"><span className={`grid h-10 w-10 shrink-0 place-items-center rounded-full ${incoming ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-700"}`}>{incoming ? <ArrowDownLeft size={19}/> : <ArrowUpRight size={19}/>}</span><span className="min-w-0"><b className="block truncate text-sm text-slate-800">{item.reason_category || (incoming ? "Money received" : "Money sent")}</b><span className="mt-1 block text-xs text-slate-500">{incoming ? `Credited by: ${item.sender_name || "Name not provided"}` : `To: ${item.recipient_name || "Recipient not provided"}`}</span>{item.description && <span className="mt-1 block break-words text-xs leading-5 text-slate-500">{item.description}</span>}<span className="mt-1 block text-[10px] text-slate-400">{new Date(item.created_at).toLocaleString()} · Ref {item.reference_code || "—"}</span></span></span><span className="flex shrink-0 items-center justify-between gap-3 sm:flex-col sm:items-end"><b className={`text-sm font-extrabold ${incoming ? "text-emerald-700" : "text-slate-800"}`}>{incoming ? "+" : "−"}{symbol} {formatAmount(item.amount)}</b><span className={`inline-flex items-center gap-1 text-[10px] font-semibold capitalize ${completed ? "text-emerald-700" : "text-slate-400"}`}>{completed && <Check size={13} strokeWidth={3}/>} {String(item.status || "recorded").replaceAll("_"," ")}</span></span></button>})}</div>}
          </div><button type="button" onClick={() => window.dispatchEvent(new Event("atlas-open-support"))} className="flex min-h-[180px] flex-col justify-center rounded-2xl border border-slate-200 bg-white p-6 text-left shadow-sm transition hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-md"><span className="mb-4 grid h-11 w-11 place-items-center rounded-xl bg-blue-50 text-blue-700"><Headphones size={22}/></span><b className="text-lg text-[#102344]">Need help?</b><p className="mt-1 text-sm text-slate-500">Open your private ATLAS support conversation.</p><span className="mt-4 text-sm font-bold text-blue-700">Open live support →</span></button></section>
        {selectedActivity && (() => { const item = selectedActivity; const incoming = ["credit","deposit","deposit_demo","incoming","money_received"].includes(String(item.transaction_type).toLowerCase()); const completed = String(item.status).toLowerCase() === "completed"; const code = String(item.currency_code ?? currency).toUpperCase(); const symbol = code === "EUR" ? "€" : code; return <div className="fixed inset-0 z-[70] flex items-center justify-center bg-[#071126]/70 p-4" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setSelectedActivity(null); }}><section role="dialog" aria-modal="true" aria-labelledby="transaction-detail-title" className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl"><div className="flex items-start justify-between gap-4"><div><p className="text-xs font-bold uppercase tracking-[.16em] text-blue-700">TRANSACTION DETAILS</p><h2 id="transaction-detail-title" className="mt-2 text-xl font-bold text-slate-900">{incoming ? "Money received" : "Money sent"}</h2></div><button type="button" onClick={() => setSelectedActivity(null)} aria-label="Close transaction details" className="rounded-full bg-slate-100 p-2 text-slate-600"><X size={19}/></button></div><div className="mt-5 rounded-2xl bg-slate-50 p-5 text-center"><div className="flex justify-center">{completed ? <span className="grid h-16 w-16 place-items-center rounded-full border-[3px] border-emerald-600 text-emerald-600"><Check size={38} strokeWidth={3}/></span> : <Wallet size={28} className="text-amber-600"/>}</div><p className="mt-3 text-2xl font-extrabold text-slate-900">{incoming ? "+" : "−"}{symbol} {formatAmount(item.amount)}</p><p className={`mt-2 inline-flex items-center gap-1 text-xs font-semibold capitalize ${completed ? "text-emerald-700" : "text-amber-700"}`}>{completed && <Check size={14} strokeWidth={3}/>} {String(item.status || "recorded").replaceAll("_"," ")}</p></div><div className="mt-5 space-y-0 divide-y divide-slate-100 text-sm"><div className="flex justify-between gap-4 py-3"><span className="text-slate-500">{incoming ? "Sender" : "Recipient"}</span><b className="text-right text-slate-800">{incoming ? item.sender_name || "Name not provided" : item.recipient_name || "Recipient not provided"}</b></div><div className="flex justify-between gap-4 py-3"><span className="text-slate-500">Transaction type</span><b className="text-right capitalize text-slate-800">{String(item.transaction_type).replace(/_demo$/i, "").replaceAll("_"," ")}</b></div><div className="flex justify-between gap-4 py-3"><span className="text-slate-500">Category</span><b className="text-right text-slate-800">{item.reason_category || "—"}</b></div><div className="flex justify-between gap-4 py-3"><span className="text-slate-500">Date & time</span><b className="text-right text-slate-800">{new Date(item.created_at).toLocaleString()}</b></div><div className="flex justify-between gap-4 py-3"><span className="text-slate-500">Reference</span><b className="break-all text-right text-slate-800">{item.reference_code || "—"}</b></div>{item.description && <div className="py-3"><span className="text-slate-500">Description</span><p className="mt-1 break-words text-slate-800">{item.description}</p></div>}</div><button type="button" onClick={() => setSelectedActivity(null)} className="mt-5 w-full rounded-xl bg-[#15264b] px-4 py-3 font-semibold text-white">Close details</button></section></div>; })()}
        <nav className={`atlas-mobile-bottom-nav ${accountMenuOpen ? "has-account-menu" : ""}`} aria-label="Main navigation">
          <a className="is-active" href="/dashboard"><span><Home size={19}/></span><small>Home</small></a>
          <div className="atlas-mobile-account-slot">
            {accountMenuOpen && <div className="atlas-mobile-account-options">
              <button type="button" onClick={() => { setActiveAction("withdraw"); setAccountMenuOpen(false); }}><Banknote size={17}/> Withdraw</button>
              <button type="button" onClick={() => { setActiveAction("deposit"); setAccountMenuOpen(false); }}><ArrowDownLeft size={17}/> Deposit</button>
              <button type="button" onClick={() => { setActiveAction("transfer"); setAccountMenuOpen(false); }}><ArrowUpRight size={17}/> Transfer</button>
            </div>}
            <button type="button" aria-expanded={accountMenuOpen} onClick={() => setAccountMenuOpen((open) => !open)} className={accountMenuOpen ? "is-active" : ""}><span><LayoutGrid size={19}/></span><small>Accounts</small></button>
          </div>
          <a href="#cards"><span><CreditCard size={19}/></span><small>Cards</small></a>
        </nav>
        <footer className="atlas-dash-footer"><span>ATLAS BANK · YOUR FUTURE, OUR PRIORITY</span><span><ShieldCheck size={14}/> Keep your account details safe</span></footer>
      </section>
      <SupportChat mode="customer" popup />
    </main>
  );
}
