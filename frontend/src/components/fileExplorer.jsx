import React, { useState, useEffect } from "react";
import axios from "axios";
import { useParams } from "react-router-dom";
import {
  Copy,
  Check,
  Sparkles,
  ArrowLeft,
  FileCode2,
  Search,
  FolderTree,
  TerminalSquare,
} from "lucide-react";
import FileOrFolder from "./fileorfolder";
import { PrismLight as SyntaxHighlighter } from "react-syntax-highlighter";
import { oneDark } from "react-syntax-highlighter/dist/esm/styles/prism";
import jsx from "react-syntax-highlighter/dist/esm/languages/prism/jsx";
import typescript from "react-syntax-highlighter/dist/esm/languages/prism/typescript";
import tsx from "react-syntax-highlighter/dist/esm/languages/prism/tsx";
import python from "react-syntax-highlighter/dist/esm/languages/prism/python";
import java from "react-syntax-highlighter/dist/esm/languages/prism/java";
import cpp from "react-syntax-highlighter/dist/esm/languages/prism/cpp";
import c from "react-syntax-highlighter/dist/esm/languages/prism/c";
import csharp from "react-syntax-highlighter/dist/esm/languages/prism/csharp";
import json from "react-syntax-highlighter/dist/esm/languages/prism/json";
import markdown from "react-syntax-highlighter/dist/esm/languages/prism/markdown";
import bash from "react-syntax-highlighter/dist/esm/languages/prism/bash";
import yaml from "react-syntax-highlighter/dist/esm/languages/prism/yaml";

SyntaxHighlighter.registerLanguage("jsx", jsx);
SyntaxHighlighter.registerLanguage("typescript", typescript);
SyntaxHighlighter.registerLanguage("tsx", tsx);
SyntaxHighlighter.registerLanguage("python", python);
SyntaxHighlighter.registerLanguage("java", java);
SyntaxHighlighter.registerLanguage("cpp", cpp);
SyntaxHighlighter.registerLanguage("c", c);
SyntaxHighlighter.registerLanguage("csharp", csharp);
SyntaxHighlighter.registerLanguage("json", json);
SyntaxHighlighter.registerLanguage("markdown", markdown);
SyntaxHighlighter.registerLanguage("bash", bash);
SyntaxHighlighter.registerLanguage("yaml", yaml);
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "./ui/card";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "./ui/tabs";
import { Skeleton } from "./ui/skeleton";
import { EmptyState } from "./ui/empty-state";
import { PageHeader } from "./brand";
import { Spinner } from "./ui/spinner";
import { Badge } from "./ui/badge";
import { BACKEND_URL } from "../lib/backend";

const languageFor = (path) => {
  const ext = (path || "").split(".").pop()?.toLowerCase();
  const map = {
    js: "javascript", jsx: "jsx", ts: "typescript", tsx: "tsx",
    py: "python", java: "java", cpp: "cpp", c: "c", cs: "csharp",
    html: "markup", css: "css", json: "json", md: "markdown",
    sh: "bash", yml: "yaml", yaml: "yaml", xml: "markup",
  };
  return map[ext] || "javascript";
};

const CodeBlock = ({ code, language }) => (
  <div className="overflow-hidden rounded-xl border border-white/10 bg-[#0b1020] shadow-inner">
    <div className="flex items-center gap-1.5 border-b border-white/10 px-4 py-2">
      <span className="h-2.5 w-2.5 rounded-full bg-red-400/80" />
      <span className="h-2.5 w-2.5 rounded-full bg-amber-400/80" />
      <span className="h-2.5 w-2.5 rounded-full bg-green-400/80" />
      <span className="ml-2 rounded-md bg-white/10 px-2 py-0.5 font-mono text-[11px] text-slate-300">
        {language}
      </span>
    </div>
    <div className="max-h-[60vh] overflow-auto">
      <SyntaxHighlighter
        language={language}
        style={oneDark}
        customStyle={{ background: "transparent", margin: 0, padding: "1rem", fontSize: "0.82rem" }}
        showLineNumbers
      >
        {code}
      </SyntaxHighlighter>
    </div>
  </div>
);

const FileExplorer = () => {
  const [sider, setSider] = useState(true);
  const { data } = useParams();
  const [fileName, setFileName] = useState("");
  const [folderStructure, setFolderStructure] = useState(null);
  const [fileContents, setFileContents] = useState({});
  const [cde, setcde] = useState();
  const [openforpath, setopenforpath] = useState("");
  const [codeExplain, setCodeExplain] = useState("");
  const [explaining, setExplaining] = useState(false);
  const [copied, setCopied] = useState(false);
  const [treeQuery, setTreeQuery] = useState("");

  const fetchFolderStructure = async (d) => {
    try {
      const response = await axios.post(`${BACKEND_URL}/en/fexp`, { data: d });
      setFolderStructure(response.data.folderStructure);
      setFileContents(response.data.fileContents);
      setFileName(response.data.filename);
    } catch (error) {
      console.error("Error fetching folder structure:", error);
    }
  };

  useEffect(() => {
    fetchFolderStructure(data);
  }, [data]);

  const escapeHtml = (s) =>
    String(s ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");

  const handleCodeExplain = () => {
    setCodeExplain("");
    setExplaining(true);
    setSider(false);
    axios
      .post(`${BACKEND_URL}/en/explainCode`, { data: cde })
      .then(function (result) {
        // Model output is untrusted: escape HTML before injecting <br/> (H3).
        let s = escapeHtml(result.data.ans).replace(/\n/g, "<br/>");
        setCodeExplain(s);
      })
      .catch(function (error) {
        console.error("Error: ", error);
      })
      .finally(() => setExplaining(false));
  };

  const handleCopy = async () => {
    if (!cde) return;
    try {
      await navigator.clipboard.writeText(cde);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (e) {
      console.error("Copy failed", e);
    }
  };

  const language = languageFor(openforpath);

  return (
    <div className="min-h-screen bg-muted/30">
      <main className="mx-auto w-full max-w-[1400px] px-4 py-6 sm:px-6 sm:py-8">
        <PageHeader
          eyebrow="Code"
          title="Code explorer"
          description={fileName ? `Browsing ${fileName}` : "Browse project files"}
          actions={
            <>
              {openforpath && (
                <Badge variant="secondary" className="hidden rounded-full font-mono text-xs sm:inline-flex">
                  {openforpath}
                </Badge>
              )}
              {!sider && (
                <Button variant="outline" size="sm" onClick={() => setSider(true)} className="rounded-full">
                  <ArrowLeft className="h-4 w-4" /> Back to files
                </Button>
              )}
            </>
          }
        />
        <div className="grid items-start gap-4 lg:grid-cols-4">
          <Card className="card-lift lg:col-span-1">
            <CardHeader className="flex flex-row items-center gap-2.5 space-y-0 pb-3">
              <span className="bg-brand-gradient grid h-9 w-9 shrink-0 place-items-center rounded-lg text-white shadow-lg shadow-indigo-600/25">
                <FolderTree className="h-4 w-4" />
              </span>
              <div className="min-w-0">
                <CardTitle className="font-display truncate text-base">{fileName || "Files"}</CardTitle>
                <CardDescription>Project tree</CardDescription>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="relative">
                <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
                <Input
                  type="search"
                  placeholder="Filter files..."
                  value={treeQuery}
                  onChange={(e) => setTreeQuery(e.target.value)}
                  className="h-9 rounded-full bg-muted/60 pl-8 text-sm"
                />
              </div>
              {!folderStructure ? (
                <div className="space-y-2">
                  <Skeleton className="h-8 w-full rounded-lg" />
                  <Skeleton className="h-8 w-5/6 rounded-lg" />
                  <Skeleton className="h-8 w-4/6 rounded-lg" />
                  <Skeleton className="h-8 w-3/6 rounded-lg" />
                </div>
              ) : (
                <div className="max-h-[60vh] overflow-auto pr-1">
                  <FileOrFolder
                    fileName={fileName}
                    name={fileName}
                    contents={folderStructure}
                    fileContents={fileContents}
                    setcde={setcde}
                    setopenforpath={setopenforpath}
                    openforpath={openforpath}
                    filter={treeQuery}
                  />
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="card-lift lg:col-span-3">
            <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex min-w-0 items-center gap-2.5">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-indigo-500/10 text-indigo-500 dark:text-indigo-300">
                  <FileCode2 className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <CardTitle className="font-display truncate font-mono text-base">
                    {openforpath || "Select a file"}
                  </CardTitle>
                  <CardDescription>View code and ask Gemini for an explanation</CardDescription>
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <Button variant="outline" size="sm" onClick={handleCopy} disabled={!cde} className="rounded-full">
                  {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                  {copied ? "Copied" : "Copy"}
                </Button>
                <Button size="sm" onClick={handleCodeExplain} disabled={!cde || explaining} className="rounded-full shadow-lg shadow-indigo-600/25">
                  {explaining ? <Spinner /> : <Sparkles className="h-4 w-4" />}
                  Gemini explain
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {!cde ? (
                <EmptyState
                  icon={TerminalSquare}
                  title="No file selected"
                  description="Click a file in the tree to view its contents here."
                />
              ) : sider ? (
                <CodeBlock code={cde} language={language} />
              ) : (
                <Tabs defaultValue="code">
                  <TabsList className="rounded-full">
                    <TabsTrigger value="code" className="rounded-full">
                      <FileCode2 className="mr-1 h-3.5 w-3.5" /> Code
                    </TabsTrigger>
                    <TabsTrigger value="explain" className="rounded-full">
                      <Sparkles className="mr-1 h-3.5 w-3.5" /> Explanation
                    </TabsTrigger>
                  </TabsList>
                  <TabsContent value="code" className="pt-3">
                    <CodeBlock code={cde} language={language} />
                  </TabsContent>
                  <TabsContent value="explain" className="pt-3">
                    <div className="rounded-xl border bg-card p-4 text-sm leading-relaxed">
                      {explaining && !codeExplain ? (
                        <span className="inline-flex items-center gap-2 text-muted-foreground">
                          <Spinner /> Generating explanation with Gemini...
                        </span>
                      ) : codeExplain ? (
                        <div dangerouslySetInnerHTML={{ __html: codeExplain }} />
                      ) : (
                        <EmptyState
                          icon={Sparkles}
                          title="No explanation yet"
                          description="Click “Gemini explain” to generate an explanation for this file."
                          action={
                            <Button size="sm" onClick={handleCodeExplain} disabled={explaining} className="rounded-full">
                              {explaining ? <Spinner /> : <Sparkles className="h-4 w-4" />}
                              Generate explanation
                            </Button>
                          }
                        />
                      )}
                    </div>
                  </TabsContent>
                </Tabs>
              )}
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
};

export default FileExplorer;
