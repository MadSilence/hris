"use client";

import { toast } from "sonner";
import { toastText } from "@/lib/errors/errorToast";

/**
 * Why a button could not do its job yet, said when it is pressed — nothing in the product is shown disabled. For when
 * there is no field to say it under. Not an error: the neutral toast, with no full stop.
 */
export const explain = (message: string) => toast(toastText(message));
