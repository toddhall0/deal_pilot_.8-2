import { useState } from "react";
import { format, addBusinessDays, isWeekend } from "date-fns";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverTrigger, PopoverContent } from "@/components/ui/popover";
import { Button } from "@/components/ui/button";

export type DatePickerProps = {
  value?: Date | null;
  onChange?: (date: Date | null) => void;
  placeholder?: string;
  businessDaysOnly?: boolean;
};

function nextBusinessDay(date: Date): Date {
  let d = new Date(date);
  while (isWeekend(d)) d = addBusinessDays(d, 1);
  return d;
}

export function DatePicker({ value, onChange, placeholder = "Pick a date", businessDaysOnly }: DatePickerProps) {
  const [open, setOpen] = useState(false);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button variant="outline" className="w-[240px] justify-start">
          {value ? format(value, "PPP") : <span className="text-muted-foreground">{placeholder}</span>}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="p-0" align="start">
        <Calendar
          mode="single"
          selected={value ?? undefined}
          onSelect={(d) => {
            let date = d ?? null;
            if (date && businessDaysOnly) date = nextBusinessDay(date);
            onChange?.(date);
            setOpen(false);
          }}
          initialFocus
        />
      </PopoverContent>
    </Popover>
  );
}
