"use client";

import { useEffect, useState } from "react";
import { Volume2, VolumeX } from "lucide-react";
import { setSound } from "@/lib/sound";

/** Turns the sounds of the sets on and off. Off on every visit. */
export function SoundToggle({ on: labelOn, off: labelOff }: { on: string; off: string }) {
  const [on, setOn] = useState(false);
  useEffect(() => setSound(false), []);
  const label = on ? labelOff : labelOn;
  return (
    <button
      type="button"
      className="sound"
      aria-label={label}
      title={label}
      onClick={() => {
        setSound(!on);
        setOn(!on);
      }}
    >
      {on ? <Volume2 aria-hidden /> : <VolumeX aria-hidden />}
    </button>
  );
}
