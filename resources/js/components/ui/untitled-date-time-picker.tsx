import { CalendarDays, ChevronLeft, ChevronRight, Clock3 } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

type DatePickerProps = {
    value: string;
    onChange: (value: string) => void;
    placeholder?: string;
    className?: string;
};

type TimePickerProps = {
    value: string;
    onChange: (value: string) => void;
    className?: string;
};

type DateTimePickerProps = {
    value: string;
    onChange: (value: string) => void;
    className?: string;
};

const monthFormatter = new Intl.DateTimeFormat(undefined, {
    month: 'long',
    year: 'numeric',
});

const displayFormatter = new Intl.DateTimeFormat(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
});

const weekdayLabels = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];

function isoDate(date: Date): string {
    return [
        date.getFullYear(),
        String(date.getMonth() + 1).padStart(2, '0'),
        String(date.getDate()).padStart(2, '0'),
    ].join('-');
}

function parseIsoDate(value?: string): Date | null {
    if (!value) {
        return null;
    }

    const [year, month, day] = value.split('-').map(Number);

    if (!year || !month || !day) {
        return null;
    }

    return new Date(year, month - 1, day);
}

function startOfMonth(date: Date): Date {
    return new Date(date.getFullYear(), date.getMonth(), 1);
}

function sameDate(first: Date, second: Date): boolean {
    return isoDate(first) === isoDate(second);
}

function timeOptions(): string[] {
    const items: string[] = [];

    for (let hour = 0; hour < 24; hour += 1) {
        for (const minute of [0, 15, 30, 45]) {
            items.push(
                `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`,
            );
        }
    }

    return items;
}

function calendarDays(month: Date): Date[] {
    const first = startOfMonth(month);
    const mondayOffset = (first.getDay() + 6) % 7;
    const start = new Date(first);
    start.setDate(first.getDate() - mondayOffset);

    return Array.from({ length: 42 }, (_, index) => {
        const day = new Date(start);
        day.setDate(start.getDate() + index);

        return day;
    });
}

export function UntitledDatePicker({
    value,
    onChange,
    placeholder = 'Select date',
    className,
}: DatePickerProps) {
    const selectedDate = parseIsoDate(value);
    const [open, setOpen] = useState(false);
    const [visibleMonth, setVisibleMonth] = useState<Date>(
        selectedDate ?? new Date(),
    );
    const days = useMemo(() => calendarDays(visibleMonth), [visibleMonth]);
    const today = new Date();

    function moveMonth(offset: number): void {
        setVisibleMonth(
            new Date(visibleMonth.getFullYear(), visibleMonth.getMonth() + offset, 1),
        );
    }

    function selectDate(date: Date): void {
        onChange(isoDate(date));
        setVisibleMonth(date);
        setOpen(false);
    }

    return (
        <div className={cn('relative', className)}>
            <button
                type="button"
                onClick={() => setOpen((current) => !current)}
                className="flex h-11 w-full items-center justify-between gap-3 rounded-xl border border-input bg-background px-3 text-start text-sm shadow-xs transition-colors hover:bg-accent/40 focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/30 focus-visible:outline-none"
            >
                <span
                    className={cn(
                        'flex items-center gap-2',
                        !selectedDate && 'text-muted-foreground',
                    )}
                >
                    <CalendarDays className="size-4" aria-hidden />
                    {selectedDate
                        ? displayFormatter.format(selectedDate)
                        : placeholder}
                </span>
            </button>

            {open && (
                <div className="absolute z-50 mt-2 w-80 rounded-2xl border border-border bg-popover p-4 text-popover-foreground shadow-xl">
                    <div className="flex items-center justify-between gap-3">
                        <p className="font-medium">
                            {monthFormatter.format(visibleMonth)}
                        </p>
                        <div className="flex items-center gap-1">
                            <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                className="size-8"
                                onClick={() => moveMonth(-1)}
                            >
                                <ChevronLeft className="size-4" />
                            </Button>
                            <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                className="size-8"
                                onClick={() => moveMonth(1)}
                            >
                                <ChevronRight className="size-4" />
                            </Button>
                        </div>
                    </div>

                    <div className="mt-4 grid grid-cols-7 gap-1 text-center text-xs text-muted-foreground">
                        {weekdayLabels.map((day) => (
                            <span key={day} className="py-1">
                                {day}
                            </span>
                        ))}
                    </div>

                    <div className="mt-1 grid grid-cols-7 gap-1">
                        {days.map((day) => {
                            const selected =
                                selectedDate && sameDate(day, selectedDate);
                            const isToday = sameDate(day, today);
                            const outsideMonth =
                                day.getMonth() !== visibleMonth.getMonth();

                            return (
                                <button
                                    key={isoDate(day)}
                                    type="button"
                                    onClick={() => selectDate(day)}
                                    className={cn(
                                        'flex size-9 items-center justify-center rounded-full text-sm transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:ring-[3px] focus-visible:ring-ring/30 focus-visible:outline-none',
                                        outsideMonth &&
                                            'text-muted-foreground/45',
                                        isToday &&
                                            !selected &&
                                            'ring-1 ring-primary/30',
                                        selected &&
                                            'bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground',
                                    )}
                                >
                                    {day.getDate()}
                                </button>
                            );
                        })}
                    </div>

                    <div className="mt-4 flex items-center justify-between border-t border-border pt-3">
                        <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                                onChange('');
                                setOpen(false);
                            }}
                        >
                            Clear
                        </Button>
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => selectDate(today)}
                        >
                            Today
                        </Button>
                    </div>
                </div>
            )}
        </div>
    );
}

export function UntitledTimePicker({
    value,
    onChange,
    className,
}: TimePickerProps) {
    const options = useMemo(() => timeOptions(), []);

    return (
        <label
            className={cn(
                'flex h-11 items-center gap-2 rounded-xl border border-input bg-background px-3 text-sm shadow-xs transition-colors focus-within:border-ring focus-within:ring-[3px] focus-within:ring-ring/30',
                className,
            )}
        >
            <Clock3 className="size-4 text-muted-foreground" aria-hidden />
            <select
                value={value}
                onChange={(event) => onChange(event.target.value)}
                className="min-w-0 flex-1 bg-transparent outline-none"
            >
                <option value="">Select time</option>
                {options.map((item) => (
                    <option key={item} value={item}>
                        {item}
                    </option>
                ))}
            </select>
        </label>
    );
}

export function UntitledDateTimePicker({
    value,
    onChange,
    className,
}: DateTimePickerProps) {
    const [date = '', time = ''] = value.split('T');

    function update(nextDate: string, nextTime: string): void {
        onChange(nextDate && nextTime ? `${nextDate}T${nextTime}` : '');
    }

    return (
        <div className={cn('grid gap-2 sm:grid-cols-[1fr_9rem]', className)}>
            <UntitledDatePicker
                value={date}
                onChange={(nextDate) => update(nextDate, time)}
            />
            <UntitledTimePicker
                value={time}
                onChange={(nextTime) => update(date, nextTime)}
            />
        </div>
    );
}
