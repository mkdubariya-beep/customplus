// PURPOSE: Use the shared filter pills to navigate between editorial views.
// INPUTS/OUTPUTS: A group label, selected value, and labeled URLs render filters that update the route.
// DEPENDS ON: Next.js navigation and the shared FilterGroup.
// USED BY: Admin Overview and Editorial.
// NOTES: The server builds the destinations, including any search or scope parameters.
"use client";

import { useRouter } from "next/navigation";
import { FilterGroup } from "@/components/ui/core/filter-group";

export function AdminActivityFilters({ label = "Filter editorial activity", value, options }: {
  label?: string;
  value: string;
  options: { value: string; label: string; href: string }[];
}) {
  const router = useRouter();

  return (
    <FilterGroup
      label={label}
      variant="pill"
      options={options}
      value={value}
      onValueChange={nextValue => {
        const option = options.find(option => option.value === nextValue);
        if (option) router.push(option.href, { scroll: false });
      }}
    />
  );
}
