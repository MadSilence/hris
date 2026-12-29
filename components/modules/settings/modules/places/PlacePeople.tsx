"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { SearchedPeople } from "@/components/modules/settings/shared/AssignedPeople";
import type { Place } from "@/models/place";
import { PLACES, type PlaceKind } from "./places";

/** Who works in an office or is employed by a legal entity. */
export const PlacePeople: React.FC<{ kind: PlaceKind; place: Place; canEdit: boolean }> = ({ kind, place, canEdit }) => {
  const t = useTranslations("structure");
  return <SearchedPeople kind={PLACES[kind].api} id={place.id} nobody={t(`${kind}.noPeople`)} canRemove={canEdit} />;
};
