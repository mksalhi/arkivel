"use client";

import { ChevronDown, SwatchBook } from "lucide-react";
import { useChangeSkin, useSkin } from "@/components/SkinContext";
import { isWikiSkin, SKINS } from "@/lib/skin";

export default function SkinPicker() {
  const value = useSkin();
  const change = useChangeSkin();

  return (
    <label className="ui-skin-picker" title={`Reader skin · ${value}`}>
      <SwatchBook size={18} aria-hidden />
      <select
        aria-label="reader skin"
        value={value}
        onChange={({ currentTarget }) => {
          if (isWikiSkin(currentTarget.value)) change(currentTarget.value);
        }}
      >
        {SKINS.map(skin => <option key={skin} value={skin}>{skin}</option>)}
      </select>
      <ChevronDown size={13} aria-hidden />
    </label>
  );
}
