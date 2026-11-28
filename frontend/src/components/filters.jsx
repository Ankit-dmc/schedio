import React, { useState, useEffect } from "react";
import axios from "axios";
import { ArrowDownWideNarrow, ArrowUpNarrowWide, RotateCcw, Search, SlidersHorizontal, Building2, Code2, ArrowUpDown } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Input } from "./ui/input";
import { Button } from "./ui/button";
import { Checkbox } from "./ui/checkbox";
import { Label } from "./ui/label";
import {

  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";
import { BACKEND_URL } from "../lib/backend";

const CATEGORIES = [
  "Any",
  "Web development",
  "App development",
  "Data Science and Analytics",
  "Game development",
  "Cyber Security",
  "Artificial Intelligence and Robotics",
  "Embedded systems and IOT(Sensors)",
  "E-Commerce and Marketplace development",
  "Healthcare",
  "Software development",
];

const SORT_OPTIONS = ["Upload Date", "Name", "Likes"];

const DEFAULTS = {
  college_name: "Any",
  category: "Any",
  sort_by: "Upload Date",
  order: false,
};

const LANGUAGES = ["Python", "Java", "C++", "JavaScript", "MERN"];

export default function Filters({ sendDataToParent }) {
  const [formData, setFormData] = useState(DEFAULTS);
  const [term, setTerm] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [languages, setLanguages] = useState([]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSelectChange = (name) => (value) => {
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleChange1 = async (event) => {
    const inputdata = event.target.value;
    setTerm(inputdata);
    try {
      const response = await axios.get(
        `${BACKEND_URL}/en/data?term=${encodeURIComponent(inputdata)}`
      );
      setSuggestions(response.data);
    } catch (error) {
      // keep suggestions empty on failure
    }
    if (inputdata === "") {
      setFormData((prev) => ({ ...prev, college_name: "Any" }));
    }
  };

  const handleSuggestionClick = (selectedSuggestion) => {
    setFormData((prev) => ({ ...prev, college_name: selectedSuggestion }));
    setTerm(selectedSuggestion);
    setSuggestions([]);
  };

  useEffect(() => {
    sendDataToParent({ ...formData, languages });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [formData, languages]);

  const handleToggle = () => {
    setFormData((prev) => ({ ...prev, order: !prev.order }));
  };

  const toggleLanguage = (lang) => {
    setLanguages((prev) =>
      prev.includes(lang) ? prev.filter((l) => l !== lang) : [...prev, lang]
    );
  };

  const handleClear = () => {
    setFormData(DEFAULTS);
    setTerm("");
    setSuggestions([]);
    setLanguages([]);
  };

  const activeCount =
    (formData.category !== "Any" ? 1 : 0) +
    (formData.college_name !== "Any" ? 1 : 0) +
    languages.length;

  return (
    <Card className="rounded-2xl">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
        <CardTitle className="font-display flex items-center gap-2 text-base">
          <SlidersHorizontal className="h-4 w-4 text-primary" />
          Filters
          {activeCount > 0 && (
            <span className="bg-brand-gradient rounded-full px-2 py-0.5 text-[11px] font-bold text-white">
              {activeCount}
            </span>
          )}
        </CardTitle>
        <Button variant="ghost" size="sm" onClick={handleClear} className="rounded-full">
          <RotateCcw className="h-3.5 w-3.5" />
          Clear
        </Button>
      </CardHeader>
      <CardContent className="space-y-5">
        <div className="space-y-2">
          <Label htmlFor="college-search" className="flex items-center gap-1.5">
            <Building2 className="h-3.5 w-3.5 text-muted-foreground" />
            Institution
          </Label>
          <div className="relative">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              id="college-search"
              type="text"
              spellCheck="false"
              placeholder="Search for institutions"
              name="college_name"
              value={term}
              onChange={handleChange1}
              className="rounded-full pl-8"
            />
          </div>
          {suggestions.length > 0 && (
            <ul className="max-h-36 overflow-auto rounded-xl border border-border/70 bg-background text-sm shadow-lg">
              {suggestions.map((suggestion) => (
                <li key={suggestion}>
                  <button
                    type="button"
                    className="w-full px-3 py-1.5 text-left hover:bg-muted"
                    onClick={() => handleSuggestionClick(suggestion)}
                  >
                    {suggestion}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="space-y-2">
          <Label className="flex items-center gap-1.5">
            <Code2 className="h-3.5 w-3.5 text-muted-foreground" />
            Category
          </Label>
          <Select value={formData.category} onValueChange={handleSelectChange("category")}>
            <SelectTrigger className="rounded-full">
              <SelectValue placeholder="Any" />
            </SelectTrigger>
            <SelectContent>
              {CATEGORIES.map((c) => (
                <SelectItem key={c} value={c}>
                  {c}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label>Top languages</Label>
          <div className="grid grid-cols-1 gap-1.5">
            {LANGUAGES.map((lang) => (
              <label
                key={lang}
                htmlFor={`lang-${lang}`}
                className={`flex cursor-pointer items-center gap-2.5 rounded-xl border px-3 py-2 text-sm transition-colors ${
                  languages.includes(lang)
                    ? "border-primary/40 bg-accent text-accent-foreground"
                    : "border-border/60 hover:bg-muted/50"
                }`}
              >
                <Checkbox
                  id={`lang-${lang}`}
                  checked={languages.includes(lang)}
                  onCheckedChange={() => toggleLanguage(lang)}
                />
                <span className="font-medium">{lang}</span>
              </label>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          <Label className="flex items-center gap-1.5">
            <ArrowUpDown className="h-3.5 w-3.5 text-muted-foreground" />
            Sort by
          </Label>
          <Select value={formData.sort_by} onValueChange={handleSelectChange("sort_by")}>
            <SelectTrigger className="rounded-full">
              <SelectValue placeholder="Upload Date" />
            </SelectTrigger>
            <SelectContent>
              {SORT_OPTIONS.map((o) => (
                <SelectItem key={o} value={o}>
                  {o}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <input type="hidden" name="category" value={formData.category} onChange={handleChange} />
        <input type="hidden" name="sort_by" value={formData.sort_by} onChange={handleChange} />

        <Button variant="outline" className="w-full rounded-full" onClick={handleToggle} type="button">
          {formData.order ? (
            <>
              <ArrowUpNarrowWide className="h-4 w-4" />
              Ascending
            </>
          ) : (
            <>
              <ArrowDownWideNarrow className="h-4 w-4" />
              Descending
            </>
          )}
        </Button>
      </CardContent>
    </Card>
  );
}
