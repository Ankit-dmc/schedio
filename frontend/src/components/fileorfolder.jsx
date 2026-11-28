import React, { useEffect, useState, useMemo } from "react";
import { Folder, FolderOpen, File as FileIcon, ChevronRight } from "lucide-react";
import DisplayFolders from "./displayfolder";
import DisplayFile from "./displayfiles";
import { cn } from "../lib/utils";

const subtreeMatches = (contents, q) => {
  if (!q) return true;
  if (typeof contents !== "object" || contents === null) return false;
  return Object.entries(contents).some(
    ([key, value]) =>
      key.toLowerCase().includes(q) ||
      (typeof value === "object" && value !== null && subtreeMatches(value, q))
  );
};

const FileOrFolder = ({ fileName, path, name, contents, fileContents, setcde, openforpath, setopenforpath, filter = "" }) => {
  const [isOpen, setIsOpen] = useState(false);

  const handleClick = () => {
    if (isOpen === true) {
      setcde(null);
      if (!isFolder(contents) && openforpath === `${path}/${name}`) {
        setopenforpath("");
      }
    } else {
      if (!isFolder(contents)) {
        setopenforpath(`${path}/${name}`);
      }
    }
    setIsOpen(!isOpen);
  };

  useEffect(() => {
    if (!isFolder(contents) && openforpath !== `${path}/${name}`) {
      setIsOpen(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [openforpath, path]);

  const isFolder = (c) => typeof c === "object" && c !== null;

  let fullPath = path ? `${path}/${name}` : name;
  if (fullPath.startsWith(`${fileName}`)) {
    fullPath = fullPath.substring(`${fileName}`.length);
  }

  const folder = isFolder(contents);
  const q = (filter || "").trim().toLowerCase();
  const visible = useMemo(() => {
    if (!q) return true;
    if (name.toLowerCase().includes(q)) return true;
    if (folder) return subtreeMatches(contents, q);
    return false;
  }, [q, name, folder, contents]);

  useEffect(() => {
    if (q && folder && subtreeMatches(contents, q)) {
      setIsOpen(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q]);

  if (!visible) return null;

  return (
    <div className="w-full">
      <button
        onClick={handleClick}
        className={cn(
          "flex w-full items-center gap-1.5 rounded-lg px-2 py-1.5 text-left text-sm transition-colors hover:bg-accent",
          openforpath === `${path}/${name}` && !folder && "bg-accent font-medium text-accent-foreground"
        )}
      >
        <ChevronRight className={cn("h-3.5 w-3.5 shrink-0 text-muted-foreground transition-transform", isOpen && "rotate-90")} />
        {folder ? (
          isOpen ? (
            <FolderOpen className="h-4 w-4 shrink-0 text-amber-500" />
          ) : (
            <Folder className="h-4 w-4 shrink-0 text-amber-500" />
          )
        ) : (
          <FileIcon className="h-4 w-4 shrink-0 text-indigo-400" />
        )}
        <span className="truncate">{name}</span>
      </button>
      {isOpen && folder && (
        <DisplayFolders
          contents={contents}
          fileContents={fileContents}
          fullPath={fullPath}
          setcde={setcde}
          setopenforpath={setopenforpath}
          openforpath={openforpath}
          filter={filter}
        />
      )}
      <div>
        {isOpen && !folder && <DisplayFile fileContents={fileContents} fullPath={fullPath} setcde={setcde} />}
      </div>
    </div>
  );
};

export default FileOrFolder;
