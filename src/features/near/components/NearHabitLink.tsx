import { useEffect, useState } from "react";
import { FaChevronRight, FaMapMarkerAlt } from "react-icons/fa";
import { Link } from "react-router-dom";
import { fetchNearHabitCount, type NearHabitCount } from "../services/nearApi";

function linkText({ enabled, count }: NearHabitCount): string | null {
  if (!enabled) return "Find people near you";
  if (count === 0) return null;
  return count === 1 ? "1 person near you does this" : `${count} people near you do this`;
}

function NearHabitLink({ templateId }: { templateId: string }) {
  const [result, setResult] = useState<NearHabitCount | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetchNearHabitCount(templateId)
      .then((data) => {
        if (!cancelled) setResult(data);
      })
      .catch(() => {
        if (!cancelled) setResult(null);
      });
    return () => {
      cancelled = true;
    };
  }, [templateId]);

  const text = result && linkText(result);
  if (!text) return null;

  return (
    <Link
      to={`/near?habit=${templateId}`}
      className="flex items-center gap-3 px-4 py-3.5 lg:px-5 rounded-2xl border border-ui-border bg-ui-surface-raised text-sm font-semibold text-ui-text hover:bg-ui-hover transition-colors"
    >
      <FaMapMarkerAlt className="text-ui-accent" />
      <span className="flex-1">{text}</span>
      <FaChevronRight size={11} className="text-ui-text-muted" />
    </Link>
  );
}

export default NearHabitLink;
