import { useState, type FormEvent } from "react";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "#components/ui/alert-dialog";
import { Button } from "#components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "#components/ui/dialog";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "#components/ui/field";
import { Input } from "#components/ui/input";

import type {
  Entry,
  FuelEntry,
  Member,
  TrackerSettings,
} from "../../lib/tracker";
import { EntryForm, type EditorState } from "./entry-form";

type EntryDialogProps = {
  editor: EditorState | null;
  currentUser: Member;
  purchases: FuelEntry[];
  fallbackPrice: number;
  mpg: number;
  onOpenChange: (open: boolean) => void;
  onSave: (entry: Entry) => void;
};

export function EntryDialog({
  editor,
  currentUser,
  purchases,
  fallbackPrice,
  mpg,
  onOpenChange,
  onSave,
}: EntryDialogProps) {
  return (
    <Dialog open={editor !== null} onOpenChange={onOpenChange}>
      {editor && (
        <DialogContent className='max-h-[90vh] overflow-y-auto sm:max-w-lg'>
          <DialogHeader>
            <DialogTitle>
              {editor.entry ? "Edit" : "Add"}{" "}
              {editor.type === "drive" ? "trip" : "gas purchase"}
            </DialogTitle>
            <DialogDescription>Record the details below.</DialogDescription>
          </DialogHeader>
          <EntryForm
            key={editor.entry?.id ?? `${editor.type}-${editor.date ?? "today"}`}
            editor={editor}
            currentUser={currentUser}
            purchases={purchases}
            fallbackPrice={fallbackPrice}
            mpg={mpg}
            onSave={onSave}
            onCancel={() => onOpenChange(false)}
          />
        </DialogContent>
      )}
    </Dialog>
  );
}

type SettingsDialogProps = {
  open: boolean;
  fallbackPrice: number;
  mpg: number;
  onOpenChange: (open: boolean) => void;
  onSave: (settings: TrackerSettings) => Promise<boolean>;
};

/** Mount only while open, so the form starts with the latest shared settings. */
export function SettingsDialog({
  open,
  fallbackPrice,
  mpg,
  onOpenChange,
  onSave,
}: SettingsDialogProps) {
  const [priceDraft, setPriceDraft] = useState(String(fallbackPrice));
  const [mpgDraft, setMpgDraft] = useState(String(mpg));
  const [priceError, setPriceError] = useState("");
  const [mpgError, setMpgError] = useState("");
  const [saving, setSaving] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const price = Number(priceDraft);
    const nextMpg = Number(mpgDraft);
    const badPrice =
      !priceDraft.trim() || !Number.isFinite(price) || price <= 0;
    const badMpg =
      !mpgDraft.trim() ||
      !Number.isFinite(nextMpg) ||
      nextMpg < 1 ||
      nextMpg > 100;
    setPriceError(badPrice ? "Enter a price greater than zero." : "");
    setMpgError(badMpg ? "Enter an MPG between 1 and 100." : "");
    if (badPrice || badMpg || saving) return;

    setSaving(true);
    try {
      const saved = await onSave({ fallbackPrice: price, mpg: nextMpg });
      if (saved) onOpenChange(false);
    } finally {
      setSaving(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Vehicle & fuel settings</DialogTitle>
          <DialogDescription>
            Shared settings for both accounts. Changing MPG recalculates
            estimated trip costs and driving range, including past entries.
          </DialogDescription>
        </DialogHeader>
        <form
          className='space-y-4'
          onSubmit={(event) => {
            void handleSubmit(event);
          }}
        >
          <Field data-invalid={Boolean(mpgError)}>
            <FieldLabel htmlFor='vehicle-mpg'>
              Average fuel economy (MPG)
            </FieldLabel>
            <Input
              id='vehicle-mpg'
              type='number'
              inputMode='decimal'
              min='1'
              max='100'
              step='0.01'
              className='h-11 text-sm'
              value={mpgDraft}
              aria-invalid={Boolean(mpgError)}
              onChange={(event) => {
                setMpgDraft(event.target.value);
                setMpgError("");
              }}
            />
            <FieldDescription>
              Measured full-to-full average: 19.5 MPG. Edit as you gather more
              data.
            </FieldDescription>
            {mpgError && <FieldError>{mpgError}</FieldError>}
          </Field>
          <Field data-invalid={Boolean(priceError)}>
            <FieldLabel htmlFor='fallback-price'>
              Default price per gallon ($)
            </FieldLabel>
            <Input
              id='fallback-price'
              type='number'
              inputMode='decimal'
              min='0.001'
              step='0.001'
              className='h-11 text-sm'
              value={priceDraft}
              aria-invalid={Boolean(priceError)}
              onChange={(event) => {
                setPriceDraft(event.target.value);
                setPriceError("");
              }}
            />
            <FieldDescription>
              Actual gas purchase prices take precedence when available.
            </FieldDescription>
            {priceError && <FieldError>{priceError}</FieldError>}
          </Field>
          <Button type='submit' className='w-full' disabled={saving}>
            {saving ? "Saving…" : "Save settings"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}

type DeleteEntryDialogProps = {
  entry: Entry | null;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
};

export function DeleteEntryDialog({
  entry,
  onOpenChange,
  onConfirm,
}: DeleteEntryDialogProps) {
  return (
    <AlertDialog open={entry !== null} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete this entry?</AlertDialogTitle>
          <AlertDialogDescription>
            This removes the entry from history and updates the totals.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction variant='destructive' onClick={onConfirm}>
            Delete
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
