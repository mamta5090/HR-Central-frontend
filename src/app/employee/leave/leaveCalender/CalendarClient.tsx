"use client";

import React, { useRef, useState, useEffect } from "react";
import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/react/daygrid";
import interactionPlugin from "@fullcalendar/react/interaction";
import "@fullcalendar/react/skeleton.css";
import "@fullcalendar/react/themes/monarch/theme.css";
import "@fullcalendar/react/themes/monarch/palettes/purple.css";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface CalendarEvent {
  id: string;
  title: string;
  start: string;
  end?: string;
  backgroundColor?: string;
  borderColor?: string;
  textColor?: string;
  display?: string;
  extendedProps?: Record<string, unknown>;
}

interface CalendarClientProps {
  events: CalendarEvent[];
}

export default function CalendarClient({ events }: CalendarClientProps) {
  const calendarRef = useRef<React.ComponentRef<typeof FullCalendar>>(null);
  const [currentTitle, setCurrentTitle] = useState<string>("");

  useEffect(() => {
    if (calendarRef.current) {
      const api = calendarRef.current.getApi();
      setCurrentTitle(api.view.title);
    }
  }, []);

  const handlePrev = () => {
    if (calendarRef.current) {
      const api = calendarRef.current.getApi();
      api.prev();
      setCurrentTitle(api.view.title);
    }
  };

  const handleNext = () => {
    if (calendarRef.current) {
      const api = calendarRef.current.getApi();
      api.next();
      setCurrentTitle(api.view.title);
    }
  };

  const handleToday = () => {
    if (calendarRef.current) {
      const api = calendarRef.current.getApi();
      api.today();
      setCurrentTitle(api.view.title);
    }
  };

  return (
    <div className="space-y-4 font-sans">
      {/* Custom Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handlePrev}
            className="inline-flex items-center justify-center rounded-lg border border-slate-200 bg-white p-2 text-slate-600 shadow-xs hover:bg-slate-50 hover:text-indigo-600 active:scale-95 transition-all focus:outline-none focus:ring-2 focus:ring-indigo-500"
            aria-label="Previous Month"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={handleNext}
            className="inline-flex items-center justify-center rounded-lg border border-slate-200 bg-white p-2 text-slate-600 shadow-xs hover:bg-slate-50 hover:text-indigo-600 active:scale-95 transition-all focus:outline-none focus:ring-2 focus:ring-indigo-500"
            aria-label="Next Month"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={handleToday}
            className="inline-flex items-center justify-center rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-xs hover:bg-slate-50 active:scale-95 transition-all focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            Today
          </button>
        </div>

        <h2 className="text-lg font-bold text-slate-900 tracking-tight">
          {currentTitle}
        </h2>

        <div className="inline-flex items-center rounded-lg bg-slate-100 p-1">
          <span className="rounded-md bg-white px-3 py-1 text-xs font-semibold text-slate-800 shadow-xs">
            Month
          </span>
        </div>
      </div>

      {/* FullCalendar */}
      <FullCalendar
        ref={calendarRef}
        plugins={[dayGridPlugin, interactionPlugin]}
        initialView="dayGridMonth"
        headerToolbar={false}
        events={events}
        height="auto"
        dayMaxEvents={3}
        eventDisplay="block"
        nowIndicator={true}
        eventDidMount={(info) => {
          const props = info.event.extendedProps as Record<string, unknown>;
          let tooltip = "";
          if (props.type === "leave") {
            tooltip = `${props.leaveType} | Status: ${props.status}\nDays: ${props.totalDays} | ${props.reason || "No reason"}`;
          } else if (props.type === "holiday") {
            tooltip = `${props.isMandatory ? "Mandatory" : "Restricted"} Holiday\n${props.description || ""}`;
          }
          info.el.setAttribute("title", tooltip);
        }}
      />
    </div>
  );
}
