import React from "react";
import { Inbox } from "lucide-react";
import { EmptyState } from "./ui/empty-state";

export default function NothingHere({ title = "Nothing here", description = "Items will appear here once available." }) {
  return <EmptyState icon={Inbox} title={title} description={description} />;
}
