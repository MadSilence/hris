import { Label } from "@/components/desact/label";
import { Input } from "@/components/desact/input";
import { FieldError } from "@/components/desact/field-error";

type DetailsFieldProps = {
  label: string;
  value: string;
  isEditing: boolean;
  onChange: (value: string) => void;
  /** The server's refusal of this field, shown under it. */
  error?: string;
};

/** One line of a place's details page: the value to read, or its input while the page is being edited. */
export const DetailsField = ({ label, value, isEditing, onChange, error }: DetailsFieldProps) => (
  <div className="space-y-2">
    <Label>{label}</Label>
    {isEditing ? (
      <>
        <Input value={value} aria-invalid={error ? true : undefined} onChange={(event) => onChange(event.target.value)}/>
        {error && <FieldError>{error}</FieldError>}
      </>
    ) : (
      <p className="text-body text-primary">{value}</p>
    )}
  </div>
);
