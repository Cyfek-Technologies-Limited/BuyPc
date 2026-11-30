"use client";

import { useEffect } from "react";
import { initializeCatalog } from "./catalog";
import { initializeStorefront } from "./storefront";

export default function ThemeScripts() {
  useEffect(() => {
    if (window.buypcThemeReady) return;
    initializeStorefront();
    initializeCatalog();
    document.body.classList.remove("woocommerce-no-js");
    document.body.classList.add("woocommerce-js");
    window.buypcThemeReady = true;
  }, []);
  return null;
}

