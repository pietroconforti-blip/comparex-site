import { useEffect, useState } from "react";
import { isCityId, type CityId } from "@/data/catalog";

const KEY = "comparex-city";

export function useCity() {
  const [city, setCityState] = useState<CityId>("vienna");

  useEffect(() => {
    const stored = localStorage.getItem(KEY);
    if (stored && isCityId(stored)) setCityState(stored);
  }, []);

  function setCity(next: CityId) {
    setCityState(next);
    localStorage.setItem(KEY, next);
  }

  return { city, setCity };
}
