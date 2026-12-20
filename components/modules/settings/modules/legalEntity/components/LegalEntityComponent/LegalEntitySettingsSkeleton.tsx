import { useTranslations } from "next-intl";
import * as React from "react";
import { Skeleton } from "@/components/desact/skeleton";
import {
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/desact/table";
import { DataTable, stickyColumn } from "@/components/ui/DataTable";
import { guessedHead, leastWidths } from "@/components/ui/FittedColumns";
import { LEGAL_ENTITY_COLUMNS } from "./columns";

/**
 * The legal entities table loading: the same columns, widths, header and row height, so nothing moves when the
 * rows land.
 */
export const LegalEntitySettingsSkeleton: React.FC<{ rows?: number }> = ({ rows = 6 }) => {
  const t = useTranslations("structure.legalEntities");
  const tPlaces = useTranslations("structure.places");
  const tCommon = useTranslations("common");
  return (
  <DataTable {...leastWidths(LEGAL_ENTITY_COLUMNS)}>
    <TableHeader className="[&_tr]:border-divider [&_tr]:border-t-0">
      <TableRow>
        <TableHead style={guessedHead(LEGAL_ENTITY_COLUMNS[0])} {...stickyColumn("name")}>{tCommon("fields.name")}</TableHead>
        <TableHead style={guessedHead(LEGAL_ENTITY_COLUMNS[1])}>{tPlaces("country")}</TableHead>
        <TableHead style={guessedHead(LEGAL_ENTITY_COLUMNS[2])}>{tPlaces("assignedUsers")}</TableHead>
        <TableHead style={guessedHead(LEGAL_ENTITY_COLUMNS[3])}>{tPlaces("address")}</TableHead>
        <TableHead style={guessedHead(LEGAL_ENTITY_COLUMNS[4])}>{t("registrationNumber")}</TableHead>
        <TableHead style={guessedHead(LEGAL_ENTITY_COLUMNS[5])}>{t("taxId")}</TableHead>
        <TableHead style={guessedHead(LEGAL_ENTITY_COLUMNS[6])} />
      </TableRow>
    </TableHeader>

    <TableBody>
      {Array.from({ length: rows }).map((_, i) => (
        <TableRow key={i} className="border-divider hover:bg-transparent [&_td]:py-2">
          <TableCell className="py-3"><Skeleton className="h-4 w-3/4"/></TableCell>
          <TableCell className="py-3"><Skeleton className="h-4 w-2/3"/></TableCell>
          <TableCell className="py-3"><Skeleton className="h-4 w-1/3"/></TableCell>
          <TableCell className="py-3"><Skeleton className="h-4 w-5/6"/></TableCell>
          <TableCell className="py-3"><Skeleton className="h-4 w-2/3"/></TableCell>
          <TableCell className="py-3"><Skeleton className="h-4 w-1/2"/></TableCell>
          <TableCell />
        </TableRow>
      ))}
    </TableBody>
  </DataTable>
  );
};
