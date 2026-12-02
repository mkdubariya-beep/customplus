// PURPOSE: Provides an editable date-time field with a calendar and time popover.
// INPUTS/OUTPUTS: Exports DateTimePicker. Accepts a label and input props such as value, min, max, and step.
// DEPENDS ON: React, button.tsx, icon.tsx, popover.tsx, and text.tsx.
// USED BY: layout/component-guide.tsx and tests/fixtures/core-controls.tsx.
// NOTES: The calendar uses a dense glass tint. Calendar arithmetic uses UTC. The datetime-local value uses browser validation.

"use client";

import { useCallback, useId, useLayoutEffect, useRef, useState, type ComponentPropsWithRef, type KeyboardEvent } from "react";
import { tw } from "@/styles/tw";
import { Button } from "./button";
import { Icon } from "./icon";
import { Popover } from "./popover";
import { TextField } from "./text";

type DateTimePickerProps = Omit<ComponentPropsWithRef<"input">, "type" | "children"> & {
  label: string;
};

// UTC date arithmetic keeps calendar days independent of time zone and daylight saving changes.
function calendarDate(year: number, month: number, day: number) {
  const date = new Date(0);
  date.setUTCFullYear(year, month, day);
  return date;
}

function readDate(value?: string | number) {
  const parts = String(value ?? "").split(/[T ]/)[0].split("-").map(Number);
  if (parts.length !== 3) return undefined;
  const [year, month, day] = parts;
  const date = calendarDate(year, month - 1, day);
  if (year > 0 && date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day) return date;
}

function dateValue(date: Date) {
  const year = String(date.getUTCFullYear()).padStart(4, "0");
  const month = String(date.getUTCMonth() + 1).padStart(2, "0");
  const day = String(date.getUTCDate()).padStart(2, "0");
  return year + "-" + month + "-" + day;
}

function monthStart(date: Date, offset = 0) {
  return calendarDate(date.getUTCFullYear(), date.getUTCMonth() + offset, 1);
}

function shiftDays(date: Date, days: number) {
  return calendarDate(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate() + days);
}

function shiftMonth(date: Date, months: number) {
  const start = monthStart(date, months);
  const last = shiftDays(monthStart(start, 1), -1);
  return shiftDays(start, Math.min(date.getUTCDate(), last.getUTCDate()) - 1);
}

const firstDate = calendarDate(1, 0, 1);
const dayFormat = new Intl.DateTimeFormat("en", { dateStyle: "full", timeZone: "UTC" });
const monthFormat = new Intl.DateTimeFormat("en", { month: "long", year: "numeric", timeZone: "UTC" });
const weekdays = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

type CalendarProps = {
  selected: Date;
  today: Date;
  minDate: Date;
  maxDate?: Date;
  onSelect: (day: Date) => void;
};

function Calendar({ selected, today, minDate, maxDate, onSelect }: CalendarProps) {
  const [activeDay, setActiveDay] = useState(selected);
  const activeButton = useRef<HTMLButtonElement>(null);
  const focusDayAfterMove = useRef(false);
  const start = monthStart(activeDay);
  const end = shiftDays(monthStart(start, 1), -1);
  const monthLabel = monthFormat.format(start);

  useLayoutEffect(() => {
    if (!focusDayAfterMove.current) return;
    focusDayAfterMove.current = false;
    activeButton.current?.focus();
  }, [activeDay]);

  function move(nextDay: Date, fromKeyboard: boolean) {
    const target = nextDay < minDate ? minDate : maxDate && nextDay > maxDate ? maxDate : nextDay;
    if (+target === +activeDay) return;
    focusDayAfterMove.current = fromKeyboard;
    setActiveDay(target);
  }

  function navigate(event: KeyboardEvent<HTMLButtonElement>, day: Date) {
    let nextDay: Date;
    switch (event.key) {
      case "ArrowLeft": nextDay = shiftDays(day, -1); break;
      case "ArrowRight": nextDay = shiftDays(day, 1); break;
      case "ArrowUp": nextDay = shiftDays(day, -7); break;
      case "ArrowDown": nextDay = shiftDays(day, 7); break;
      case "Home": nextDay = shiftDays(day, -day.getUTCDay()); break;
      case "End": nextDay = shiftDays(day, 6 - day.getUTCDay()); break;
      case "PageUp": nextDay = shiftMonth(day, event.shiftKey ? -12 : -1); break;
      case "PageDown": nextDay = shiftMonth(day, event.shiftKey ? 12 : 1); break;
      default: return;
    }
    event.preventDefault();
    move(nextDay, true);
  }

  const arrow = "grid size-8 place-items-center rounded-ui text-muted hover:bg-current/8 hover:text-cream focus-visible:outline-offset-0";
  return (
    <>
      <div className="mb-2 flex items-center justify-between gap-2">
        <p aria-live="polite" className="font-semibold">{monthLabel}</p>
        <div className="flex items-center gap-1">
          <button type="button" className={arrow} aria-label="Previous month" disabled={start <= minDate}
            onClick={() => move(shiftMonth(activeDay, -1), false)}><Icon name="down" className="rotate-90" /></button>
          <button type="button" className={arrow} aria-label="Next month" disabled={maxDate != null && end >= maxDate}
            onClick={() => move(shiftMonth(activeDay, 1), false)}><Icon name="down" className="-rotate-90" /></button>
        </div>
      </div>
      <div className="grid grid-cols-7 gap-1 text-center" role="group" aria-label={monthLabel + " calendar"}>
        {weekdays.map(day => <span key={day} aria-hidden="true" className="pb-1 text-xs font-medium text-muted">{day}</span>)}
        {Array.from({ length: start.getUTCDay() }, (_, index) => <span key={"empty-" + index} aria-hidden="true" />)}
        {Array.from({ length: end.getUTCDate() }, (_, index) => {
          const day = shiftDays(start, index);
          const active = +day === +activeDay;
          const selectedDay = +day === +selected;
          return (
            <button key={dateValue(day)} ref={active ? activeButton : undefined} type="button"
              aria-label={dayFormat.format(day)} aria-pressed={selectedDay}
              aria-current={+day === +today ? "date" : undefined}
              disabled={day < minDate || (maxDate != null && day > maxDate)}
              tabIndex={active ? 0 : -1} onKeyDown={event => navigate(event, day)}
              onClick={() => { setActiveDay(day); onSelect(day); }}
              className={tw(
                "min-h-8 rounded-ui border border-[color:transparent] text-[length:13px] font-medium tabular-nums",
                "aria-[current=date]:border-[color:var(--text-field-focus)] focus-visible:outline-offset-0",
                selectedDay ? "[background:var(--gradient-accent)] text-ink" : "hover:bg-current/8",
              )}>
              {index + 1}
            </button>
          );
        })}
      </div>
    </>
  );
}

/** Editable local date and time field with a themed picker. */
export function DateTimePicker({
  label, id, ref, className, min, max, step, ...inputProps
}: DateTimePickerProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const input = useRef<HTMLInputElement | null>(null);
  const [open, setOpen] = useState(false);
  const [today, setToday] = useState<Date>();
  const [date, setDate] = useState<Date>();
  const [time, setTime] = useState("");
  const [error, setError] = useState("");
  const minDate = readDate(min) ?? firstDate;
  const maxDate = readDate(max);

  const attachInput = useCallback((field: HTMLInputElement | null) => {
    input.current = field;
    if (typeof ref === "function") return ref(field);
    if (ref) ref.current = field;
  }, [ref]);

  function changeOpen(next: boolean) {
    if (next) {
      const now = new Date();
      const localToday = calendarDate(now.getFullYear(), now.getMonth(), now.getDate());
      const value = input.current?.value ?? "";
      const day = readDate(value) ?? localToday;
      const initial = day < minDate ? minDate : maxDate && day > maxDate ? maxDate : day;
      const existingTime = value.split("T")[1];
      const earliestTime = +initial === +minDate ? String(min).split(/[T ]/)[1] : undefined;
      const latestTime = maxDate && +initial === +maxDate ? String(max).split(/[T ]/)[1] : undefined;
      const fallbackTime = latestTime && latestTime < "09:00" ? latestTime : "09:00";
      setToday(localToday);
      setDate(initial);
      setTime(existingTime ?? earliestTime ?? fallbackTime);
      setError("");
    }
    setOpen(next);
  }

  function apply() {
    const field = input.current;
    if (!field || !date) return;
    // Validate the draft with the same browser rules and step base as the editable field.
    const candidate = field.cloneNode() as HTMLInputElement;
    candidate.value = dateValue(date) + "T" + time;
    if (!candidate.value || !candidate.validity.valid) {
      setError(candidate.validationMessage || "Choose a date and time.");
      return;
    }
    if (candidate.value !== field.value) {
      // Use the native setter so React detects the input change for controlled fields.
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set?.call(field, candidate.value);
      field.dispatchEvent(new Event("input", { bubbles: true }));
    }
    setOpen(false);
  }

  return (
    <div className="grid min-w-0 gap-1.5">
      <label htmlFor={inputId} className="font-medium">{label}</label>
      <div className="relative min-w-0">
        <TextField {...inputProps} ref={attachInput} id={inputId} type="datetime-local" min={min} max={max} step={step}
          className={tw(
            "[&:is(input)]:pe-11 [&::-webkit-datetime-edit]:min-w-0 [&::-webkit-calendar-picker-indicator]:hidden",
            "[&::-webkit-date-and-time-value]:text-start",
            className,
          )} />
        <Popover open={open} onOpenChange={changeOpen} title="Choose date and time"
          align="end" className="w-[20rem] [--glass-tint:96%]"
          trigger={<button type="button" aria-label={"Open date picker for " + label} disabled={inputProps.disabled || inputProps.readOnly}
            className="absolute end-1.5 top-1/2 grid size-9 -translate-y-1/2 place-items-center rounded-ui text-muted hover:text-cream aria-expanded:text-cream focus-visible:outline-offset-0">
            <Icon name="calendar" />
          </button>}>
          {date && today && (
            <div>
              <Calendar selected={date} today={today} minDate={minDate} maxDate={maxDate}
                onSelect={day => { setDate(day); setError(""); }} />
              <div className="mt-4 border-t border-line pt-3">
                <label htmlFor={inputId + "-time"} className="mb-1.5 block font-medium">Time</label>
                <TextField id={inputId + "-time"} type="time" step={step} value={time} onChange={event => { setTime(event.target.value); setError(""); }}
                  aria-invalid={error ? true : undefined} aria-describedby={error ? inputId + "-error" : undefined} />
                {error && <p id={inputId + "-error"} role="alert" className="mt-2 text-[color:var(--text-field-error)]">{error}</p>}
              </div>
              <div className="mt-4 flex justify-end">
                <Button type="button" onClick={apply}>Apply</Button>
              </div>
            </div>
          )}
        </Popover>
      </div>
    </div>
  );
}
