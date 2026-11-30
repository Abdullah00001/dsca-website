/**
 * @fileoverview Shared filter row. Pills match the home gallery.
 */

"use client";

import { createContext, useContext, useState, type CSSProperties, type ReactNode } from "react";
import { FilterPills } from "./filter-pills";

const FilterContext = createContext("All");

/**
 * Props for {@link FilterBar}.
 */
export type FilterBarProps = {
  label: string;
  filters: readonly string[];
  children: ReactNode;
  style?: CSSProperties;
};

/**
 * Gold pill row. Descendants use {@link FilterItem} to show or hide.
 *
 * @param props - Labels and filtered content.
 * @returns Filter controls.
 */
export function FilterBar({ label, filters, children, style }: FilterBarProps) {
  const [active, setActive] = useState(filters[0] ?? "All");
  const options = filters.map((filter) => ({ id: filter, label: filter }));

  return (
    <FilterContext.Provider value={active}>
      <FilterPills
        label={label}
        options={options}
        value={active}
        onChange={setActive}
        style={style}
      />
      {children}
    </FilterContext.Provider>
  );
}

/**
 * Props for {@link FilterItem}.
 */
export type FilterItemProps = {
  value: string;
  children: ReactNode;
  className?: string;
};

/**
 * Hides its children when the active pill does not match `value`.
 * The first pill, `All`, shows every item.
 *
 * @param props - Filter value and content.
 * @returns A wrapper, or the children themselves when `className` is set.
 */
export function FilterItem({ value, children, className }: FilterItemProps) {
  const active = useContext(FilterContext);
  const hidden = active !== "All" && active !== value;
  if (className) {
    return (
      <div className={className} hidden={hidden}>
        {children}
      </div>
    );
  }
  return <div hidden={hidden}>{children}</div>;
}
