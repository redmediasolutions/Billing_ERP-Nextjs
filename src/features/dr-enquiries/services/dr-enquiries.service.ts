import { drEnquiriesRepository } from "../repository/dr-enquiries.repository";
import type { DrConvertInput, DrEnquiryFollowupInput, DrEnquiryInput } from "../types";

export const drEnquiriesService = {
  async list() {
    return (await drEnquiriesRepository.list()).enquiries || [];
  },
  async followups(id: number) {
    return (await drEnquiriesRepository.followups(id)).followups || [];
  },
  save: (id: number | null, input: DrEnquiryInput) =>
    id ? drEnquiriesRepository.update(id, input) : drEnquiriesRepository.create(input),
  remove: (id: number) => drEnquiriesRepository.remove(id),
  convert: (id: number, input: DrConvertInput) => drEnquiriesRepository.convert(id, input),
  addFollowup: (id: number, input: DrEnquiryFollowupInput) =>
    drEnquiriesRepository.addFollowup(id, input),
};
