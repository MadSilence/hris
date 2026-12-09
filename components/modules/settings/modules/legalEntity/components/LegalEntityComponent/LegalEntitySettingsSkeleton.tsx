import { useTranslations } from "next-intl";
import * as React from "react";
import { Skeleton } from "@/components/desact/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/desact/table";

/**
 * The legal entities table loading: the same columns, widths, header and row height, so nothing moves when the
 * rows land.
 */
export const LegalEntitySettingsSkeleton: React.FC<{ rows?: number }> = ({ rows = 6 }) => {
  const t = useTranslations("structure.legalEntities");
  const tPlaces = useTranslations("structure.places");
  const tCommon = useTranslations("common");
  return (
  <Table className="table-fixed">
    <TableHeader className="[&_tr]:border-divider [&_tr]:border-t-0">
      <TableRow>
        <TableHead className="w-[22%]">{tCommon("fields.name")}</TableHead>
        <TableHead className="w-[13%]">{tPlaces("country")}</TableHead>
        <TableHead className="w-[13%]">{tPlaces("assignedUsers")}</TableHead>
        <TableHead className="w-[27%]">{tPlaces("address")}</TableHead>
        <TableHead className="w-[12.5%]">{t("registrationNumber")}</TableHead>
        <TableHead className="w-[12.5%]">{t("taxId")}</TableHead>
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
        </TableRow>
      ))}
    </TableBody>
  </Table>
  );
};
