import { useState } from "react";
import { getApiError } from "@/core/api/errors";
import { Button } from "@/shared/components/Button";
import Modal from "@/shared/components/Modal/Modal";
import { turnOffNear, type NearSettings } from "../services/nearApi";
import NearSetupForm from "./NearSetupForm";

interface NearSettingsModalProps {
  settings: NearSettings;
  onChanged: (settings: NearSettings) => void;
  onClose: () => void;
}

function NearSettingsModal({ settings, onChanged, onClose }: NearSettingsModalProps) {
  const [turningOff, setTurningOff] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleTurnOff = async () => {
    setTurningOff(true);
    setError(null);
    try {
      await turnOffNear();
      onChanged({ ...settings, enabled: false });
    } catch (err) {
      setError(getApiError(err, "Could not turn off. Try again."));
      setTurningOff(false);
    }
  };

  return (
    <Modal onClose={onClose} title="Near you" className="max-w-md w-full" focusField={false}>
      <div className="flex flex-col gap-3">
        <NearSetupForm settings={settings} submitLabel="Save" onSaved={onChanged} />
        <Button variant="outline" isLoading={turningOff} onClick={() => void handleTurnOff()}>
          Turn off
        </Button>
        {error && (
          <p role="alert" className="text-sm text-ui-danger">
            {error}
          </p>
        )}
      </div>
    </Modal>
  );
}

export default NearSettingsModal;
