"use client";

import { useState } from "react";
import { Download, ChevronDown } from "lucide-react";

type LeaveCard = {
  title: string;
  granted: number;
  balance: number;
};

const leaveData: LeaveCard[] = [
  {
    title: "Intern Leave",
    granted: 0,
    balance: 0,
  },
  {
    title: "Sick Leave",
    granted: 0,
    balance: 0,
  },
  {
    title: "Earned Leave",
    granted: 0,
    balance: 0,
  },
  {
    title: "Comp-Off",
    granted: 0,
    balance: 0,
  },
  {
    title: "Work From Home",
    granted: 0,
    balance: 0,
  },
  {
    title: "Restricted Holiday",
    granted: 0,
    balance: 0,
  },
  {
    title: "Loss Of Pay",
    granted: 0,
    balance: 0,
  },
];

export default function LeavePage() {
  const [year, setYear] = useState("2026");

  return (
    <div className="min-h-screen bg-[#f7f7f7] flex flex-col">
      {/* Main Content */}
      <main className="flex-1 px-[7px] pt-[28px]">
        {/* Top Controls */}
        <div className="flex justify-end items-center gap-[8px] mb-[17px]">
          {/* Apply Button */}
          <button
            type="button"
            className="
              h-[24px]
              min-w-[65px]
              px-[14px]
              border
              border-[#4da8f5]
              bg-white
              text-[#35a0f4]
              text-[11px]
              font-medium
              rounded-[3px]
              hover:bg-[#f2f9ff]
              transition
            "
          >
            Apply
          </button>

          {/* Download Button */}
          <button
            type="button"
            aria-label="Download"
            className="
              h-[24px]
              w-[66px]
              flex
              items-center
              justify-center
              rounded-[3px]
              bg-[#2ca3e8]
              text-white
              hover:bg-[#168fd4]
              transition
            "
          >
            <Download size={14} strokeWidth={2} />
          </button>

          {/* Year Select */}
          <div className="relative">
            <select
              value={year}
              onChange={(e) => setYear(e.target.value)}
              className="
                appearance-none
                h-[24px]
                w-[76px]
                pl-[12px]
                pr-[25px]
                bg-white
                border
                border-[#d4dce5]
                rounded-[3px]
                text-[11px]
                text-[#617386]
                outline-none
                cursor-pointer
              "
            >
              <option value="2026">2026</option>
              <option value="2025">2025</option>
              <option value="2024">2024</option>
              <option value="2023">2023</option>
            </select>

            <ChevronDown
              size={11}
              className="
                absolute
                right-[8px]
                top-[7px]
                text-[#71869b]
                pointer-events-none
              "
            />
          </div>
        </div>

        {/* Leave Cards */}
        <div
          className="
            grid
            grid-cols-1
            sm:grid-cols-2
            lg:grid-cols-4
            gap-x-[15px]
            gap-y-[16px]
          "
        >
          {leaveData.map((leave) => (
            <div
              key={leave.title}
              className="
                h-[152px]
                bg-white
                border
                border-[#d6dfe8]
                rounded-[2px]
                relative
                overflow-hidden
              "
            >
              {/* Card Header */}
              <div className="flex justify-between items-center px-[15px] pt-[11px]">
                <span
                  className="
                    text-[11px]
                    leading-[15px]
                    font-normal
                    text-[#71859a]
                  "
                >
                  {leave.title}
                </span>

                <span
                  className="
                    text-[11px]
                    leading-[15px]
                    text-[#71859a]
                  "
                >
                  Granted: {leave.granted}
                </span>
              </div>

              {/* Balance */}
              <div
                className="
                  absolute
                  inset-0
                  flex
                  flex-col
                  items-center
                  justify-center
                  pt-[18px]
                "
              >
                <span
                  className="
                    text-[19px]
                    leading-[22px]
                    font-normal
                    text-[#3f4d5d]
                  "
                >
                  {leave.balance}
                </span>

                <span
                  className="
                    mt-[2px]
                    text-[10px]
                    leading-[13px]
                    text-[#91a0af]
                  "
                >
                  Balance
                </span>
              </div>
            </div>
          ))}
        </div>
      </main>

      {/* Footer */}
      <footer className="h-[47px] flex items-end justify-center pb-[8px]">
        <div className="flex items-center text-[9px] text-[#71869b]">
          <span>main-2360</span>

          <span className="mx-[8px] text-[#b0b9c2]">|</span>

          <button
            type="button"
            className="hover:text-[#3c91ce] transition"
          >
            Privacy Policy
          </button>

          <span className="mx-[8px] text-[#b0b9c2]">|</span>

          <button
            type="button"
            className="hover:text-[#3c91ce] transition"
          >
            Terms of Service
          </button>
        </div>
      </footer>
    </div>
  );
}