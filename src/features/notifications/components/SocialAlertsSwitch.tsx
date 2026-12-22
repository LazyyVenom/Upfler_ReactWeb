import { useEffect } from "react";
import { useNotificationsStore } from "../store/notificationsStore";

function SocialAlertsSwitch() {
  const preferences = useNotificationsStore((s) => s.preferences);
  const fetchPreferences = useNotificationsStore((s) => s.fetchPreferences);
  const updatePreferences = useNotificationsStore((s) => s.updatePreferences);

  useEffect(() => {
    void fetchPreferences();
  }, [fetchPreferences]);

  const enabled = preferences?.social_alerts ?? false;

  return (
    <label className="flex items-center justify-between gap-3 cursor-pointer max-lg:min-h-11">
      <span className="text-sm font-semibold text-ui-text">Social alerts</span>
      <button
        type="button"
        role="switch"
        aria-checked={enabled}
        aria-label="Social alerts"
        disabled={!preferences}
        onClick={() => void updatePreferences({ social_alerts: !enabled })}
        className={`w-10 h-6 flex items-center rounded-full p-0.5 border transition-colors cursor-pointer shrink-0 ${
          enabled ? "bg-ui-accent border-ui-accent" : "bg-ui-surface-overlay border-ui-border"
        }`}
      >
        <span
          className={`bg-ui-surface w-4.5 h-4.5 rounded-full shadow-2xs transition-transform ${
            enabled ? "translate-x-4" : "translate-x-0"
          }`}
        />
      </button>
    </label>
  );
}

export default SocialAlertsSwitch;
