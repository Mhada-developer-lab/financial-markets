import { useEffect, useState } from "react";
import { apiRequest } from "../services/api";

export default function usePublishedContent() {
  const [content, setContent] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    apiRequest("/content?status=published")
      .then((result) => {
        if (active) setContent(result.items);
      })
      .catch((loadError) => {
        if (active) setError(loadError instanceof Error ? loadError.message : "Imeshindikana kupakia maudhui ya website.");
      });
    return () => { active = false; };
  }, []);

  return { content, error };
}
