"use client";

import { ErrorScreen } from "@/screens/ErrorScreen";

export default function ErrorPage(props: { error: Error & { digest?: string }; reset: () => void }) {
  return <ErrorScreen {...props} />;
}
