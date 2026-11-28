import React, { useState } from "react";
import { RotateCcw, SlidersHorizontal, ArrowDownWideNarrow, ArrowUpNarrowWide } from "lucide-react";
import { Card, CardContent } from "./ui/card";
import { Label } from "./ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";

const DEFAULTS = {
  sort_by: "Upload Date",
  order: false,
};

export default function FiltersCollege({ sendDataToParent }) {
  const [formData, setFormData] = useState(DEFAULTS);

  React.useEffect(() => {
    sendDataToParent(formData);
  }, [formData, sendDataToParent]);

  const handleToggle = () => {
    setFormData({ ...formData, order: !formData.order });
  };

  const handleClear = () => {
    setFormData(DEFAULTS);
  };

  const isDefault = formData.sort_by === DEFAULTS.sort_by && formData.order === DEFAULTS.order;

  return (
    <Card className="card-lift mb-5 border-border/70 shadow-sm">
      <CardContent className="flex flex-col gap-3 pt-4 sm:flex-row sm:flex-wrap sm:items-end">
        <div className="flex items-center gap-2 sm:mr-1">
          <span className="grid h-9 w-9 place-items-center rounded-lg bg-primary/10 text-primary">
            <SlidersHorizontal className="h-4 w-4" />
          </span>
          <div>
            <p className="font-display text-sm font-semibold leading-tight">Filters</p>
            <p className="text-xs text-muted-foreground">Sort the project shelf</p>
          </div>
          {!isDefault && (
            <Badge variant="secondary" className="ml-1">
              Active
            </Badge>
          )}
        </div>
        <div className="grid flex-1 gap-1.5 sm:max-w-[220px]">
          <Label htmlFor="college-sort">Sort by</Label>
          <Select
            value={formData.sort_by}
            onValueChange={(value) => setFormData({ ...formData, sort_by: value })}
          >
            <SelectTrigger id="college-sort" className="bg-background">
              <SelectValue placeholder="Sort by" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Name">Name</SelectItem>
              <SelectItem value="Likes">Likes</SelectItem>
              <SelectItem value="Upload Date">Upload Date</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <Button
          variant={formData.order ? "secondary" : "outline"}
          size="sm"
          onClick={handleToggle}
          className="rounded-full"
          aria-pressed={formData.order}
        >
          {formData.order ? (
            <>
              <ArrowUpNarrowWide className="h-4 w-4" /> Ascending
            </>
          ) : (
            <>
              <ArrowDownWideNarrow className="h-4 w-4" /> Descending
            </>
          )}
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={handleClear}
          disabled={isDefault}
          className="rounded-full text-muted-foreground hover:text-foreground"
        >
          <RotateCcw className="h-4 w-4" /> Clear
        </Button>
      </CardContent>
    </Card>
  );
}
