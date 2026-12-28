"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowDownLeft, ArrowLeft, ArrowUpRight, Check, History, Wallet, X } from "lucide-react";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";

type AccountActivity = { id: string; transaction_type: string; amount: number | string; currency_code: string; status: string; description: string | null; reference_code: string | null; sender_name: string | null; recipient_name: string | null; reason_category: string | null; created_at: string; is_project_adjustment: boolean };
const formatAmount = (value: number | string) => Number(value ?? 0).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const isIncoming = (item: AccountActivity) => ["credit","deposit","deposit_demo","incoming","money_received"].includes(String(item.transaction_type).toLowerCase());

export default function FinancialHistoryPage() {
  const router = useRouter();
  const [activities, setActivities] = useState<AccountActivity[]>([]);
  const [currency, setCurrency] = useState("USD");
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<AccountActivity | null>(null);

  useEffect(() => {
    const supabase = getSupabaseBrowserClient();
    let alive = true;
    supabase.auth.getSession().then(async ({ data, error }) => {
      if (error || !data.session) {
        router.replace("/login");
        return;
      }
      const user = data.session.user;
      const { data: profile } = await supabase.from("novexxa_profiles").select("currency_code").eq("id", user.id).maybeSingle();
      const { data: rows, error: rowsError } = await supabase.from("novexxa_transactions")
        .select("id, transaction_type, amount, currency_code, status, description, reference_code, sender_name, recipient_name, reason_category, created_at, is_project_adjustment")
        .eq("user_id", user.id).order("created_at", { ascending: false }).limit(100);
      if (!alive) return;
      if (profile?.currency_code) setCurrency(String(profile.currency_code));
      if (!rowsError) setActivities((rows ?? []) as AccountActivity[]);
      setLoading(false);
    });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!session) router.replace("/login");
    });
    return () => { alive = false; listener.subscription.unsubscribe(); };
  }, [router]);

  return (
    <main className="atlas-dashboard atlas-history-page">
      <section className="atlas-history-main">
        <header className="atlas-history-page-header">
          <button type="button" onClick={() => router.push("/dashboard")} aria-label="Back to dashboard"><ArrowLeft size={20}/></button>
          <div><span>ATLAS ACCOUNT</span><h1>Financial History</h1><p>Your account activity and transaction records.</p></div>
        </header>
        <div className="atlas-history-page-card">
          <div className="atlas-history-page-card-title"><span><History size={20}/></span><div><b>All transactions</b><small>Most recent activity first · Up to 100 records</small></div></div>
          {loading ? <div className="atlas-financial-history-empty">Loading your financial history…</div> : activities.length === 0 ? <div className="atlas-financial-history-empty"><Wallet size={30}/><b>No transactions yet</b><p>Your recorded account activity will appear here.</p></div> : <div className="atlas-financial-history-list">{activities.map(item => {
            const incoming = isIncoming(item);
            const completed = String(item.status).toLowerCase() === "completed";
            const code = String(item.currency_code || currency).toUpperCase();
            const symbol = code === "EUR" ? "€" : code;
            return <button type="button" key={item.id} onClick={() => setSelected(item)}>
              <span className={`atlas-history-direction ${incoming ? "incoming" : "outgoing"}`}>{incoming ? <ArrowDownLeft size={19}/> : <ArrowUpRight size={19}/>}</span>
              <span className="atlas-history-description"><b>{item.reason_category || (incoming ? "Money received" : "Money sent")}</b><small>{incoming ? `Credited by: ${item.sender_name || "Name not provided"}` : `To: ${item.recipient_name || "Recipient not provided"}`}</small>{item.description && <small>{item.description}</small>}<small>{new Date(item.created_at).toLocaleString()} · Ref {item.reference_code || "—"}</small></span>
              <span className="atlas-history-amount"><b className={incoming ? "incoming" : ""}>{incoming ? "+" : "−"}{symbol} {formatAmount(item.amount)}</b><small className={completed ? "completed" : ""}>{completed && <Check size={12}/>} {String(item.status || "recorded").replaceAll("_"," ")}</small></span>
            </button>;
          })}</div>}
        </div>
        <p className="atlas-history-page-footnote">For help with a transaction, open your Atlas support conversation from the dashboard.</p>
      </section>
      {selected && (() => {
        const item = selected;
        const incoming = isIncoming(item);
        const completed = String(item.status).toLowerCase() === "completed";
        const code = String(item.currency_code || currency).toUpperCase();
        const symbol = code === "EUR" ? "€" : code;
        return <div className="fixed inset-0 z-[70] flex items-center justify-center bg-[#071126]/75 p-4" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setSelected(null); }}>
          <section role="dialog" aria-modal="true" aria-labelledby="history-transaction-title" className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-4"><div><p className="text-xs font-bold uppercase tracking-[.16em] text-blue-700">TRANSACTION DETAILS</p><h2 id="history-transaction-title" className="mt-2 text-xl font-bold text-slate-900">{incoming ? "Money received" : "Money sent"}</h2></div><button type="button" onClick={() => setSelected(null)} aria-label="Close transaction details" className="rounded-full bg-slate-100 p-2 text-slate-600"><X size={19}/></button></div>
            <div className="mt-5 rounded-2xl bg-slate-50 p-5 text-center"><div className="flex justify-center">{completed ? <span className="grid h-16 w-16 place-items-center rounded-full border-[3px] border-emerald-600 text-emerald-600"><Check size={38} strokeWidth={3}/></span> : <Wallet size={28} className="text-amber-600"/>}</div><p className="mt-3 text-2xl font-extrabold text-slate-900">{incoming ? "+" : "−"}{symbol} {formatAmount(item.amount)}</p><p className={`mt-2 inline-flex items-center gap-1 text-xs font-semibold capitalize ${completed ? "text-emerald-700" : "text-amber-700"}`}>{completed && <Check size={14} strokeWidth={3}/>} {String(item.status || "recorded").replaceAll("_"," ")}</p></div>
            <div className="mt-5 space-y-0 divide-y divide-slate-100 text-sm"><div className="flex justify-between gap-4 py-3"><span className="text-slate-500">{incoming ? "Sender" : "Recipient"}</span><b className="text-right text-slate-800">{incoming ? item.sender_name || "Name not provided" : item.recipient_name || "Recipient not provided"}</b></div><div className="flex justify-between gap-4 py-3"><span className="text-slate-500">Transaction type</span><b className="text-right capitalize text-slate-800">{String(item.transaction_type).replace(/_demo$/i, "").replaceAll("_"," ")}</b></div><div className="flex justify-between gap-4 py-3"><span className="text-slate-500">Category</span><b className="text-right text-slate-800">{item.reason_category || "—"}</b></div><div className="flex justify-between gap-4 py-3"><span className="text-slate-500">Date &amp; time</span><b className="text-right text-slate-800">{new Date(item.created_at).toLocaleString()}</b></div><div className="flex justify-between gap-4 py-3"><span className="text-slate-500">Reference</span><b className="break-all text-right text-slate-800">{item.reference_code || "—"}</b></div>{item.description && <div className="py-3"><span className="text-slate-500">Description</span><p className="mt-1 break-words text-slate-800">{item.description}</p></div>}</div>
            <button type="button" onClick={() => setSelected(null)} className="mt-5 w-full rounded-xl bg-[#15264b] px-4 py-3 font-semibold text-white">Close details</button>
          </section>
        </div>;
      })()}
    </main>
  );
}
