import { createContext, useContext } from "react";
import { queryOptions } from "@tanstack/react-query";
import { getStorefrontSettings } from "./admin.functions";
import { getDefaultStorefrontSettings, type StorefrontSettings } from "./storefront-settings.schema";

export const storefrontSettingsQuery = () =>
  queryOptions({
    queryKey: ["storefront-settings"],
    queryFn: () => getStorefrontSettings(),
    staleTime: 60_000,
  });

const StorefrontSettingsContext = createContext<StorefrontSettings>(getDefaultStorefrontSettings());

export const StorefrontSettingsProvider = StorefrontSettingsContext.Provider;

export function useStorefrontSettings(): StorefrontSettings {
  return useContext(StorefrontSettingsContext);
}
