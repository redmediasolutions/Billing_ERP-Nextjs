import { drGet, drSend, withNulls } from "@/features/dr-clinic/lib/dr-api";
import { fromDateTimeInput } from "@/features/dr-clinic/lib/dr-format";

import type {
  DrConvertInput,
  DrEnquiry,
  DrEnquiryFollowup,
  DrEnquiryFollowupInput,
  DrEnquiryInput,
} from "../types";

export const drEnquiriesRepository = {
  list: () => drGet<{ enquiries: DrEnquiry[] }>("/enquiries"),
  followups: (id: number) => drGet<{ followups: DrEnquiryFollowup[] }>(`/enquiries/${id}/followups`),
  create: (input: DrEnquiryInput) => drSend("POST", "/enquiries", withNulls({ ...input })),
  update: (id: number, input: DrEnquiryInput) => {
    // PUT does not take patient_id
    const { patient_id: _ignored, ...rest } = input;
    void _ignored;
    return drSend("PUT", `/enquiries/${id}`, withNulls({ ...rest }));
  },
  remove: (id: number) => drSend("DELETE", `/enquiries/${id}`),
  convert: (id: number, input: DrConvertInput) =>
    drSend(
      "POST",
      `/enquiries/${id}/convert`,
      withNulls({ ...input, appointment_datetime: fromDateTimeInput(input.appointment_datetime) })
    ),
  addFollowup: (id: number, input: DrEnquiryFollowupInput) =>
    drSend("POST", `/enquiries/${id}/followups`, withNulls({ ...input })),
};
