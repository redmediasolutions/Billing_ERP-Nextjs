// Anwy Med clinic: tenant, subscription and dashboard (sir's /tenant,
// /subscription, /dashboard routes).

export interface DrTenant {
  id: number;
  name: string | null;
  address: string | null;
  email: string | null;
  phone: string | null;
  logo: string | null;
  dr_name: string | null;
}

export interface DrSubscription {
  plan_type: string | null;
  subscription_status: string | null;
  subscription_start_date: string | null;
  subscription_end_date: string | null;
  renewal_due_date: string | null;
}

export interface DrDashboard {
  user: { role: string };
  kpi: {
    patients_this_month: number;
    patients_this_week: number;
    income_today: number;
    income_week: number;
    income_month: number;
  };
  expenses: { today: number; month: number };
  appointments: { id: number; patient_name: string | null; appointment_datetime: string }[];
}
