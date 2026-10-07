import { useEffect } from "react";
import { useFocusSessionsStore } from "../store/focusSessionsStore";
import "../store/timerStore";
import "../store/stopwatchStore";

function FocusSessionHost() {
  const retryPending = useFocusSessionsStore((s) => s.retryPending);

  useEffect(() => {
    void retryPending();
    const onOnline = () => void retryPending();
    window.addEventListener("online", onOnline);
    return () => window.removeEventListener("online", onOnline);
  }, [retryPending]);

  return null;
}

export default FocusSessionHost;
