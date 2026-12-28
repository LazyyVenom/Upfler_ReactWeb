import { useId, useState, type FormEvent } from "react";
import { isHttpError } from "@/core/api/http";
import { getApiError } from "@/core/api/errors";
import { Button } from "@/shared/components/Button";
import { saveNearSettings, type City, type NearSettings } from "../services/nearApi";
import CityPicker from "./CityPicker";

interface NearSetupFormProps {
  settings: NearSettings;
  submitLabel: string;
  onSaved: (settings: NearSettings) => void;
}

function saveError(err: unknown, changingCity: boolean): string {
  if (changingCity && isHttpError(err) && err.response?.status === 429) {
    return "You can change your city twice a month";
  }
  return getApiError(err, "Could not save. Try again.");
}

function NearSetupForm({ settings, submitLabel, onSaved }: NearSetupFormProps) {
  const birthId = useId();
  const cityId = useId();
  const [birthDate, setBirthDate] = useState("");
  const [city, setCity] = useState<City | null>(settings.city);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const needsBirthDate = !settings.adult_confirmed;

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (needsBirthDate && !birthDate) {
      setError("Enter your birth date");
      return;
    }
    if (!city) {
      setError("Pick your city from the list");
      return;
    }
    setSaving(true);
    setError(null);
    try {
      onSaved(await saveNearSettings(city.id, needsBirthDate ? birthDate : undefined));
    } catch (err) {
      setError(saveError(err, settings.city !== null));
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
      {needsBirthDate && (
        <div className="flex flex-col gap-1.5">
          <label htmlFor={birthId} className="text-sm font-medium text-ui-text">
            Birth date
          </label>
          <input
            id={birthId}
            type="date"
            autoComplete="bday"
            className="ph-no-capture w-full min-h-11 border border-ui-border rounded-xl px-3.5 py-2.5 bg-ui-surface text-ui-text"
            value={birthDate}
            onChange={(event) => setBirthDate(event.target.value)}
          />
          <p className="text-xs text-ui-text-muted">Only for people 18 and over. We don't keep the date.</p>
        </div>
      )}
      <div className="flex flex-col gap-1.5">
        <label htmlFor={cityId} className="text-sm font-medium text-ui-text">
          City
        </label>
        <CityPicker id={cityId} value={city} onChange={setCity} />
      </div>
      {error && (
        <p role="alert" className="text-sm text-ui-danger">
          {error}
        </p>
      )}
      <Button type="submit" isLoading={saving} className="w-full">
        {submitLabel}
      </Button>
    </form>
  );
}

export default NearSetupForm;
