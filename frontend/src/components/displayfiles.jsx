import React, { useEffect } from "react";
import { FileText, Check } from "lucide-react";

const DisplayFile = ({ fileContents, fullPath, setcde }) => {
  useEffect(() => {
    setcde(fileContents[fullPath]);
  }, [fileContents, fullPath, setcde]);
  return (
    <div className="flex items-center gap-1.5 rounded-md bg-primary/5 px-2 py-1.5 text-xs text-muted-foreground">
      <FileText className="h-3.5 w-3.5 shrink-0 text-primary" />
      <span className="min-w-0 flex-1 truncate">Loaded: {fullPath}</span>
      <Check className="h-3 w-3 shrink-0 text-green-600" />
    </div>
  );
};

export default DisplayFile;
