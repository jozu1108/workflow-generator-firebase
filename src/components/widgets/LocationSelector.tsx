"use client";

import * as React from "react";
import { MapPin, ChevronsUpDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";

const locations = {
  Doors: ["Receiving Door 1", "Receiving Door 2"],
  Zones: {
    A: {
      Aisles: ["A01", "A02", "A03"],
      Racks: { "A01": ["R1", "R2"], "A02": ["R1"] },
    },
    B: {
      Aisles: ["B01", "B02"],
      Racks: { "B01": ["R1"] },
    },
  },
  Regions: ["Cold Storage", "Ambient"],
};

export function LocationSelector() {
  const [open, setOpen] = React.useState(false);
  const [value, setValue] = React.useState("");

  const handleSelect = (selectedValue: string) => {
    setValue(selectedValue);
    setOpen(false);
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className="w-full justify-between"
        >
          <MapPin className="mr-2" />
          {value ? value : "Select location..."}
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[300px] p-0">
        <div className="p-2 space-y-1">
          <h4 className="font-medium text-sm px-2 py-1">Select a Location</h4>
          <Collapsible>
            <CollapsibleTrigger className="w-full text-left">
              <div className="font-semibold text-sm rounded-md p-2 hover:bg-accent">Doors</div>
            </CollapsibleTrigger>
            <CollapsibleContent>
              <div className="pl-4">
                {locations.Doors.map((door) => (
                  <button
                    key={door}
                    onClick={() => handleSelect(door)}
                    className={cn(
                        "w-full text-left p-2 rounded-md text-sm hover:bg-accent",
                        value === door && "bg-accent"
                    )}
                  >
                    {door}
                  </button>
                ))}
              </div>
            </CollapsibleContent>
          </Collapsible>
          <Collapsible>
            <CollapsibleTrigger className="w-full text-left">
              <div className="font-semibold text-sm rounded-md p-2 hover:bg-accent">Zones</div>
            </CollapsibleTrigger>
            <CollapsibleContent>
              <div className="pl-4">
                {Object.keys(locations.Zones).map((zone) => (
                  <Collapsible key={zone}>
                    <CollapsibleTrigger className="w-full text-left">
                        <div className="font-medium text-sm rounded-md p-2 hover:bg-accent">Zone {zone}</div>
                    </CollapsibleTrigger>
                    <CollapsibleContent>
                      <div className="pl-4">
                        {locations.Zones[zone as keyof typeof locations.Zones].Aisles.map((aisle) => (
                          <button
                            key={aisle}
                            onClick={() => handleSelect(`${zone}-${aisle}`)}
                            className={cn(
                                "w-full text-left p-2 rounded-md text-sm hover:bg-accent",
                                value === `${zone}-${aisle}` && "bg-accent"
                            )}
                          >
                            Aisle {aisle}
                          </button>
                        ))}
                      </div>
                    </CollapsibleContent>
                  </Collapsible>
                ))}
              </div>
            </CollapsibleContent>
          </Collapsible>
        </div>
      </PopoverContent>
    </Popover>
  );
}
