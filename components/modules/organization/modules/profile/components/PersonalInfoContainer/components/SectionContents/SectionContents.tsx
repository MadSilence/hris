import * as React from "react";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/cn";

export type SectionLink = { id: string; name: string };

/**
 * The quiet outline beside the record: one link per section on a thin line, the section in view in the accent — so
 * the eye finds "where am I" before it reads a label.
 */
export const SectionContents: React.FC<{
  sections: SectionLink[];
  activeId?: string | null;
  onSelect: (id: string) => void;
}> = ({ sections, activeId, onSelect }) => {
  const t = useTranslations("organization");
  return (
    <nav aria-label={t("profile.record.contents")} className="mt-[22px] flex flex-col border-l-2 border-divider">
      {sections.map((section) => {
        const isActive = section.id === activeId;
        return (
          <button
            key={section.id}
            type="button"
            onClick={() => onSelect(section.id)}
            aria-current={isActive ? "true" : undefined}
            className={cn(
              "-ml-0.5 flex min-h-[38px] items-center border-l-2 py-2 pl-4 text-left text-body transition-colors",
              isActive
                ? "border-accent font-semibold text-accent-text"
                : "border-transparent font-medium text-secondary hover:text-primary",
            )}
          >
            {section.name}
          </button>
        );
      })}
    </nav>
  );
};
