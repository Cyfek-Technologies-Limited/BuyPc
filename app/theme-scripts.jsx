"use client";

import { useEffect } from "react";
import { initializeStorefront } from "./storefront";

export default function ThemeScripts() {
  useEffect(() => {
    if (window.buypcThemeReady) return;
    initializeStorefront();
    document.body.classList.remove("woocommerce-no-js");
    document.body.classList.add("woocommerce-js");
    window.buypcThemeReady = true;
  }, []);
  return null;
}

