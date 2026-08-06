"use client";

import { useMemo, useState } from "react";
import type { Tool } from "@/lib/tools/types";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { ActionBar, CodeOutput, ToolPanel, useCopyDownload } from "./shared";

export function CalculatorTools({ tool }: { tool: Tool }) {
  const type = String(tool.config?.type ?? "percentage");
  const { copy, download } = useCopyDownload(`${tool.slug}.txt`);

  const [amount, setAmount] = useState(1000);
  const [rate, setRate] = useState(18);
  const [months, setMonths] = useState(12);
  const [cost, setCost] = useState(500);
  const [price, setPrice] = useState(750);
  const [discount, setDiscount] = useState(10);
  const [principal, setPrincipal] = useState(100000);
  const [birthDate, setBirthDate] = useState("1990-01-01");
  const [percentA, setPercentA] = useState(25);
  const [percentB, setPercentB] = useState(200);

  const result = useMemo(() => {
    switch (type) {
      case "gst": {
        const gst = (amount * rate) / 100;
        const total = amount + gst;
        return `Base amount: ₹${amount.toFixed(2)}\nGST (${rate}%): ₹${gst.toFixed(2)}\nTotal: ₹${total.toFixed(2)}`;
      }
      case "emi": {
        const r = rate / 12 / 100;
        const n = months;
        const emi = r === 0 ? principal / n : (principal * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
        return `Principal: ₹${principal.toFixed(2)}\nRate: ${rate}% p.a.\nTenure: ${months} months\nEMI: ₹${emi.toFixed(2)}\nTotal payment: ₹${(emi * n).toFixed(2)}`;
      }
      case "profit": {
        const profit = price - cost;
        const margin = cost ? ((profit / cost) * 100).toFixed(2) : "0";
        return `Cost: ₹${cost}\nSelling price: ₹${price}\nProfit: ₹${profit.toFixed(2)}\nMargin: ${margin}%`;
      }
      case "discount": {
        const off = (amount * discount) / 100;
        return `Original: ₹${amount.toFixed(2)}\nDiscount: ${discount}%\nSaved: ₹${off.toFixed(2)}\nFinal: ₹${(amount - off).toFixed(2)}`;
      }
      case "tax": {
        const tax = (amount * rate) / 100;
        return `Amount: ₹${amount.toFixed(2)}\nTax (${rate}%): ₹${tax.toFixed(2)}\nTotal: ₹${(amount + tax).toFixed(2)}`;
      }
      case "margin": {
        const profit = price - cost;
        const markup = cost ? ((profit / cost) * 100).toFixed(2) : "0";
        const marginPct = price ? ((profit / price) * 100).toFixed(2) : "0";
        return `Cost: ₹${cost}\nPrice: ₹${price}\nProfit: ₹${profit.toFixed(2)}\nMarkup: ${markup}%\nMargin: ${marginPct}%`;
      }
      case "percentage": {
        const val = (percentA / 100) * percentB;
        return `${percentA}% of ${percentB} = ${val.toFixed(2)}`;
      }
      case "age": {
        const birth = new Date(birthDate);
        const now = new Date();
        let years = now.getFullYear() - birth.getFullYear();
        const m = now.getMonth() - birth.getMonth();
        if (m < 0 || (m === 0 && now.getDate() < birth.getDate())) years--;
        return `Birth date: ${birthDate}\nAge: ${years} years`;
      }
      case "loan": {
        const r = rate / 12 / 100;
        const n = months;
        const emi = r === 0 ? principal / n : (principal * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
        const total = emi * n;
        const interest = total - principal;
        return `Loan: ₹${principal}\nRate: ${rate}% | ${months} months\nEMI: ₹${emi.toFixed(2)}\nTotal interest: ₹${interest.toFixed(2)}`;
      }
      default:
        return "Select values to calculate.";
    }
  }, [type, amount, rate, months, cost, price, discount, principal, birthDate, percentA, percentB]);

  return (
    <ToolPanel className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        {(type === "gst" || type === "discount" || type === "tax") && (
          <>
            <div className="space-y-2"><Label>Amount</Label><Input type="number" value={amount} onChange={(e) => setAmount(+e.target.value)} placeholder="1000" /></div>
            <div className="space-y-2"><Label>{type === "discount" ? "Discount %" : "Rate %"}</Label><Input type="number" value={type === "discount" ? discount : rate} onChange={(e) => (type === "discount" ? setDiscount(+e.target.value) : setRate(+e.target.value))} placeholder="18" /></div>
          </>
        )}
        {(type === "emi" || type === "loan") && (
          <>
            <div className="space-y-2"><Label>Principal</Label><Input type="number" value={principal} onChange={(e) => setPrincipal(+e.target.value)} placeholder="100000" /></div>
            <div className="space-y-2"><Label>Rate % p.a.</Label><Input type="number" value={rate} onChange={(e) => setRate(+e.target.value)} placeholder="12" /></div>
            <div className="space-y-2"><Label>Months</Label><Input type="number" value={months} onChange={(e) => setMonths(+e.target.value)} placeholder="36" /></div>
          </>
        )}
        {(type === "profit" || type === "margin") && (
          <>
            <div className="space-y-2"><Label>Cost</Label><Input type="number" value={cost} onChange={(e) => setCost(+e.target.value)} placeholder="50" /></div>
            <div className="space-y-2"><Label>Price</Label><Input type="number" value={price} onChange={(e) => setPrice(+e.target.value)} placeholder="100" /></div>
          </>
        )}
        {type === "percentage" && (
          <>
            <div className="space-y-2"><Label>Percent</Label><Input type="number" value={percentA} onChange={(e) => setPercentA(+e.target.value)} placeholder="25" /></div>
            <div className="space-y-2"><Label>Of</Label><Input type="number" value={percentB} onChange={(e) => setPercentB(+e.target.value)} placeholder="200" /></div>
          </>
        )}
        {type === "age" && (
          <div className="space-y-2"><Label>Birth date</Label><Input type="date" value={birthDate} onChange={(e) => setBirthDate(e.target.value)} /></div>
        )}
      </div>
      <CodeOutput value={result} />
      <ActionBar hideRun onCopy={() => copy(result)} onDownload={() => download(result)} />
    </ToolPanel>
  );
}
