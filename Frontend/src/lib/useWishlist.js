import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { api } from "./api";

export function useWishlist() {
  const { user } = useAuth();
  const [ids, setIds] = useState(null);
  useEffect(() => {
    let current = true;
    setIds(null);
    if (user)
      api
        .getWishlist()
        .then((values) => {
          if (current) setIds(values);
        })
        .catch(() => {
          if (current) setIds([]);
        });
    return () => {
      current = false;
    };
  }, [user]);

  return (id) => ({
    wished: ids?.includes(id) ?? false,
    wishLoading: ids === null,
    onWishChange: (saved) =>
      setIds((prev) =>
        saved ? [...prev, id] : prev.filter((value) => value !== id),
      ),
  });
}
