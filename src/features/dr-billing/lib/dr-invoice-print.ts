import type { DrTenant } from "@/features/dr-clinic/types";
import { formatDateTime, rupees, titleCase } from "@/features/dr-clinic/lib/dr-format";

import type { DrInvoiceDetail } from "../types";

const esc = (v: unknown) =>
  String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

/** Opens a print window with the clinic invoice (A5-friendly). */
export function printDrInvoice(detail: DrInvoiceDetail, tenant?: DrTenant | null) {
  const { bill, items, payments, summary } = detail;
  const rows = items
    .map(
      (i, n) => `<tr><td>${n + 1}</td><td>${esc(i.name)}<div class="muted">${esc(titleCase(i.type))}</div></td>
      <td class="r">${i.quantity}</td><td class="r">${rupees(i.price)}</td><td class="r">${rupees(i.total)}</td></tr>`
    )
    .join("");
  const pays = payments
    .map((p) => `<tr><td>${esc(titleCase(p.method))}${p.ref ? ` · ${esc(p.ref)}` : ""}</td><td>${esc(formatDateTime(p.payment_date))}</td><td class="r">${rupees(p.amount)}${p.extra ? ` <span class="muted">(+${rupees(p.extra)} card)</span>` : ""}</td></tr>`)
    .join("");

  const html = `<!doctype html><html><head><meta charset="utf-8"><title>${esc(bill.invoice_number)}</title>
<style>
  *{box-sizing:border-box} body{font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;color:#111;margin:32px;font-size:13px}
  .head{display:flex;justify-content:space-between;gap:24px;border-bottom:2px solid #111;padding-bottom:16px}
  .head img{max-height:64px;max-width:160px;object-fit:contain}
  h1{font-size:20px;margin:0} h2{font-size:15px;margin:24px 0 8px}
  .muted{color:#666;font-size:11px} table{width:100%;border-collapse:collapse;margin-top:8px}
  th,td{padding:8px 6px;border-bottom:1px solid #e5e5e5;text-align:left;vertical-align:top} th{font-size:11px;text-transform:uppercase;color:#555}
  .r{text-align:right} .tot td{border:none;padding:4px 6px} .grand td{font-size:16px;font-weight:700;border-top:2px solid #111}
  .meta{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:16px}
  @page{margin:12mm}
</style></head><body>
<div class="head"><div>
  ${tenant?.logo ? `<img src="${esc(tenant.logo)}" alt="">` : ""}
  <h1>${esc(tenant?.name || "Clinic")}</h1>
  ${tenant?.dr_name ? `<div>${esc(tenant.dr_name)}</div>` : ""}
  <div class="muted">${esc(tenant?.address || "")}</div>
  <div class="muted">${esc([tenant?.phone, tenant?.email].filter(Boolean).join(" · "))}</div>
</div><div class="r">
  <h1>INVOICE</h1><div><b>${esc(bill.invoice_number)}</b></div>
  <div class="muted">${esc(formatDateTime(bill.bill_date))}</div>
  <div class="muted">Status: ${esc(titleCase(bill.status))}</div>
</div></div>
<div class="meta"><div><div class="muted">Billed to</div><b>${esc(bill.patient_name || "")}</b></div></div>
<table><thead><tr><th>#</th><th>Item</th><th class="r">Qty</th><th class="r">Price</th><th class="r">Total</th></tr></thead><tbody>${rows}</tbody></table>
<table class="tot" style="width:280px;margin-left:auto">
  <tr><td>Subtotal</td><td class="r">${rupees(bill.total_amount)}</td></tr>
  ${bill.discount ? `<tr><td>Discount</td><td class="r">- ${rupees(bill.discount)}</td></tr>` : ""}
  <tr class="grand"><td>Total</td><td class="r">${rupees(bill.final_amount)}</td></tr>
  <tr><td>Paid</td><td class="r">${rupees(summary.total_paid)}</td></tr>
  <tr><td><b>Balance</b></td><td class="r"><b>${rupees(summary.balance)}</b></td></tr>
</table>
${pays ? `<h2>Payments</h2><table><tbody>${pays}</tbody></table>` : ""}
<p class="muted" style="margin-top:32px;text-align:center">Thank you for visiting.</p>
<script>window.onload=()=>{setTimeout(()=>window.print(),250)}</script>
</body></html>`;

  const w = window.open("", "_blank", "width=820,height=900");
  if (!w) return false;
  w.document.open();
  w.document.write(html);
  w.document.close();
  return true;
}
