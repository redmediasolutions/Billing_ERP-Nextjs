import { num } from "../lib/dr-format";
import { drClinicRepository } from "../repository/dr-clinic.repository";
import type { DrDashboard } from "../types";

export const drClinicService = {
  async tenant() {
    return (await drClinicRepository.tenant()).tenant;
  },

  async subscription() {
    return (await drClinicRepository.subscription()).subscription;
  },

  async dashboard(): Promise<DrDashboard> {
    const d = await drClinicRepository.dashboard();
    return {
      user: d.user,
      kpi: {
        patients_this_month: num(d.kpi?.patients_this_month),
        patients_this_week: num(d.kpi?.patients_this_week),
        income_today: num(d.kpi?.income_today),
        income_week: num(d.kpi?.income_week),
        income_month: num(d.kpi?.income_month),
      },
      expenses: { today: num(d.expenses?.today), month: num(d.expenses?.month) },
      appointments: d.appointments || [],
    };
  },

  async openFile(fileKey: string) {
    if (/^https?:\/\//i.test(fileKey)) {
      window.open(fileKey, "_blank", "noopener");
      return;
    }
    const { viewUrl } = await drClinicRepository.viewUrl(fileKey);
    window.open(viewUrl, "_blank", "noopener");
  },
};
