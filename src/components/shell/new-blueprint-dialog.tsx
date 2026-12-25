import { Dialog } from '@base-ui/react/dialog';
import { X } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Button } from '@/components/ui/button';
import { Field, Input, Textarea } from '@/components/ui/field';
import { useWorkbench } from '@/state/workbench-store';

export function NewBlueprintDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { createBlueprint } = useWorkbench();
  const [name, setName] = useState('');
  const [domain, setDomain] = useState('Web Infrastructure');
  const [summary, setSummary] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      setError('Enter a name for this architecture blueprint.');
      return;
    }
    if (trimmed.length > 100) {
      setError('Keep the blueprint name under 100 characters.');
      return;
    }
    createBlueprint(trimmed, domain, summary);
    setName('');
    setSummary('');
    setError('');
    onOpenChange(false);
  };

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Backdrop className="ui-backdrop fixed inset-0 z-50" />
        <Dialog.Popup className="ui-dialog fixed left-1/2 top-1/2 z-50 w-[calc(100vw-24px)] max-w-[440px] -translate-x-1/2 -translate-y-1/2 p-5 outline-none">
          <div className="flex items-start justify-between gap-3">
            <div>
              <Dialog.Title className="text-base font-semibold tracking-[-0.015em] text-[var(--text-primary)]">
                New blueprint
              </Dialog.Title>
              <Dialog.Description className="mt-1 text-[13px] text-[var(--text-secondary)]">
                Starts with a client, API service, and primary database ready to customize.
              </Dialog.Description>
            </div>
            <Dialog.Close
              className="pressable inline-flex h-7 w-7 items-center justify-center rounded-[var(--radius-sm)] text-[var(--text-muted)] cursor-pointer hover-surface hover-text"
              aria-label="Close dialog"
            >
              <X className="h-4 w-4" />
            </Dialog.Close>
          </div>

          <form onSubmit={handleSubmit} className="mt-4 flex flex-col gap-3.5" noValidate>
            <Field label="Name" htmlFor="bp-name" error={error}>
              <Input
                id="bp-name"
                autoFocus
                placeholder="e.g. Notification Dispatch Service"
                value={name}
                maxLength={100}
                onChange={(e) => {
                  setName(e.target.value);
                  if (error) setError('');
                }}
              />
            </Field>

            <Field label="Domain" htmlFor="bp-domain">
              <Input
                id="bp-domain"
                placeholder="e.g. Messaging, Payments, Search"
                value={domain}
                maxLength={60}
                onChange={(e) => setDomain(e.target.value)}
              />
            </Field>

            <Field label="Summary" htmlFor="bp-summary" hint="Optional brief describing traffic shape and SLOs.">
              <Textarea
                id="bp-summary"
                rows={3}
                maxLength={400}
                placeholder="Primary user flows, consistency requirements, and target scale…"
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
              />
            </Field>

            <div className="mt-1 flex items-center justify-end gap-2">
              <Dialog.Close
                render={<Button variant="secondary" size="sm">Cancel</Button>}
              />
              <Button type="submit" variant="primary" size="sm">
                Create blueprint
              </Button>
            </div>
          </form>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
