import type { Dispute, Review } from "@ai-store/shared";
import { mapReview, type ReviewView } from "./catalog";
import { formatDateLabel } from "./format";

export type { ReviewView };

export type AccountReviewView = ReviewView & { productTitle: string };

export type DisputeView = Dispute & { createdAtLabel: string };

export function mapAccountReview(review: Review & { productTitle: string }): AccountReviewView {
  return { ...mapReview(review), productTitle: review.productTitle ?? "" };
}

export function mapDispute(dispute: Dispute): DisputeView {
  return {
    ...dispute,
    shopName: dispute.shopName ?? "",
    aiSummary: dispute.aiSummary ?? "",
    resolutionNote: dispute.resolutionNote ?? "",
    createdAtLabel: formatDateLabel(dispute.createdAt),
  };
}
