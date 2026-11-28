import React from "react";
import FileOrFolder from "./fileorfolder";

const DisplayFolders = ({ contents, fileContents, fullPath, setcde, setopenforpath, openforpath, filter }) => {
  return (
    <div className="border-l border-border/70 pl-2">
      <div className="ml-2 flex flex-col gap-0.5">
        {Object.entries(contents).map(([itemName, subContents]) => (
          <FileOrFolder
            key={itemName}
            path={fullPath}
            name={itemName}
            contents={subContents}
            fileContents={fileContents}
            setcde={setcde}
            setopenforpath={setopenforpath}
            openforpath={openforpath}
            filter={filter}
          />
        ))}
      </div>
    </div>
  );
};

export default DisplayFolders;
