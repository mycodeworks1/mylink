"use client";

import { CalendarDays, ChevronLeft, ChevronRight } from "lucide-react";
import { useMemo, useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Popover,
  PopoverPopup,
  PopoverPortal,
  PopoverPositioner,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";

interface ActivityPeriodPickerProps {
  id: string;
  name: string;
  defaultValue?: string;
}

type Selecting = "start" | "end";

const weekdays = ["일", "월", "화", "수", "목", "금", "토"];

function formatDate(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}.${month}.${day}`;
}

function parseDate(value: string) {
  const match = value.trim().match(/^(\d{4})[.-](\d{1,2})(?:[.-](\d{1,2}))?/);

  if (!match) {
    return null;
  }

  const year = Number(match[1]);
  const month = Number(match[2]) - 1;
  const day = Number(match[3] ?? "1");
  const date = new Date(year, month, day);

  return Number.isNaN(date.getTime()) ? null : date;
}

function parsePeriod(value: string | undefined) {
  if (!value) {
    return { start: null, end: null, current: false };
  }

  const [startText, endText] = value.split(/\s+-\s+/);

  return {
    start: parseDate(startText ?? ""),
    end: endText?.includes("현재") ? null : parseDate(endText ?? ""),
    current: Boolean(endText?.includes("현재")),
  };
}

function sameDay(left: Date | null, right: Date) {
  return (
    Boolean(left) &&
    left!.getFullYear() === right.getFullYear() &&
    left!.getMonth() === right.getMonth() &&
    left!.getDate() === right.getDate()
  );
}

function buildMonthDays(month: Date) {
  const first = new Date(month.getFullYear(), month.getMonth(), 1);
  const daysInMonth = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  const cells: (Date | null)[] = Array.from({ length: first.getDay() }, () => null);

  for (let day = 1; day <= daysInMonth; day += 1) {
    cells.push(new Date(month.getFullYear(), month.getMonth(), day));
  }

  while (cells.length % 7 !== 0) {
    cells.push(null);
  }

  return cells;
}

export function ActivityPeriodPicker({
  id,
  name,
  defaultValue = "",
}: ActivityPeriodPickerProps) {
  const parsed = useMemo(() => parsePeriod(defaultValue), [defaultValue]);
  const initialMonth = parsed.start ?? new Date();
  const [start, setStart] = useState<Date | null>(parsed.start);
  const [end, setEnd] = useState<Date | null>(parsed.end);
  const [current, setCurrent] = useState(parsed.current);
  const [selecting, setSelecting] = useState<Selecting>("start");
  const [month, setMonth] = useState(
    new Date(initialMonth.getFullYear(), initialMonth.getMonth(), 1),
  );

  const value = start
    ? `${formatDate(start)} - ${current ? "현재" : end ? formatDate(end) : ""}`.trim()
    : "";
  const days = buildMonthDays(month);

  function selectDate(date: Date) {
    if (selecting === "start") {
      setStart(date);

      if (end && date > end) {
        setEnd(null);
      }

      setSelecting("end");
      return;
    }

    setEnd(date);
    setCurrent(false);
  }

  return (
    <div className="grid gap-2">
      <input type="hidden" name={name} value={value} />
      <Popover>
        <PopoverTrigger
          id={id}
          type="button"
          className={cn(
            "group/button flex h-8 w-full items-center justify-between rounded-md border-2 border-foreground/70 bg-card px-2.5 text-left text-sm font-semibold shadow-[2px_2px_0_var(--foreground)] outline-none transition-all hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[3px_3px_0_var(--foreground)] focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50",
            !value && "text-muted-foreground",
          )}
        >
          <span>{value || "기간 선택"}</span>
          <CalendarDays className="size-4 text-muted-foreground" />
        </PopoverTrigger>
        <PopoverPortal>
          <PopoverPositioner>
            <PopoverPopup className="w-[312px]">
              <div className="grid gap-3">
                <div className="grid grid-cols-2 gap-2">
                  <Button
                    type="button"
                    variant={selecting === "start" ? "default" : "outline"}
                    onClick={() => setSelecting("start")}
                  >
                    시작일
                  </Button>
                  <Button
                    type="button"
                    variant={selecting === "end" ? "default" : "outline"}
                    onClick={() => setSelecting("end")}
                  >
                    종료일
                  </Button>
                </div>

                <div className="flex items-center justify-between">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    onClick={() =>
                      setMonth(new Date(month.getFullYear(), month.getMonth() - 1, 1))
                    }
                    aria-label="이전 달"
                  >
                    <ChevronLeft />
                  </Button>
                  <strong>
                    {month.getFullYear()}.
                    {String(month.getMonth() + 1).padStart(2, "0")}
                  </strong>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    onClick={() =>
                      setMonth(new Date(month.getFullYear(), month.getMonth() + 1, 1))
                    }
                    aria-label="다음 달"
                  >
                    <ChevronRight />
                  </Button>
                </div>

                <div className="grid grid-cols-7 gap-1 text-center text-xs text-muted-foreground">
                  {weekdays.map((weekday) => (
                    <span key={weekday}>{weekday}</span>
                  ))}
                </div>
                <div className="grid grid-cols-7 gap-1">
                  {days.map((date, index) =>
                    date ? (
                      <Button
                        key={date.toISOString()}
                        type="button"
                        variant={
                          sameDay(start, date) || sameDay(end, date)
                            ? "default"
                            : "ghost"
                        }
                        size="icon-sm"
                        className="w-full"
                        onClick={() => selectDate(date)}
                      >
                        {date.getDate()}
                      </Button>
                    ) : (
                      <span key={`empty-${index}`} className="size-7" />
                    ),
                  )}
                </div>

                <div className="grid gap-2 border-t pt-3">
                  <Button
                    type="button"
                    variant={current ? "default" : "outline"}
                    onClick={() => {
                      setCurrent(true);
                      setEnd(null);
                    }}
                    disabled={!start}
                  >
                    현재 진행 중
                  </Button>
                  <Input value={value} readOnly placeholder="기간 선택" />
                </div>
              </div>
            </PopoverPopup>
          </PopoverPositioner>
        </PopoverPortal>
      </Popover>
    </div>
  );
}
