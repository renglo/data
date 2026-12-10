import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Loader2 } from "lucide-react";

interface SecretsPageProps {
  portfolio: string;
  org: string;
}

type Op = "put" | "get" | "delete";

function messageOf(body: Record<string, unknown>): string {
  if (typeof body.message === "string" && body.message) {
    return body.message;
  }
  const output = body.output;
  if (output && typeof output === "object" && !Array.isArray(output)) {
    const nested = output as Record<string, unknown>;
    if (typeof nested.message === "string" && nested.message) {
      return nested.message;
    }
  }
  if (Array.isArray(output) && output.length > 0) {
    const first = output[0];
    if (first && typeof first === "object" && "message" in first) {
      return String((first as Record<string, unknown>).message);
    }
  }
  return "Request failed";
}

function resultOf(body: Record<string, unknown>): Record<string, unknown> {
  const output = body.output;
  if (output && typeof output === "object" && !Array.isArray(output)) {
    const nested = output as Record<string, unknown>;
    if (nested.op) {
      return nested;
    }
    const inner = nested.output;
    if (inner && typeof inner === "object" && !Array.isArray(inner)) {
      return inner as Record<string, unknown>;
    }
    return nested;
  }
  return {};
}

export default function SecretsPage({ portfolio, org }: SecretsPageProps) {
  const [name, setName] = useState("");
  const [value, setValue] = useState("");
  const [busy, setBusy] = useState<Op | "">("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [cloudName, setCloudName] = useState("");
  const [readValue, setReadValue] = useState("");

  const run = async (op: Op) => {
    setError("");
    setNotice("");
    setBusy(op);
    if (op !== "get") {
      setReadValue("");
    }
    try {
      const response = await fetch(
        `${import.meta.env.VITE_API_URL}/_schd/${portfolio}/${org}/call/data/secrets`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${sessionStorage.accessToken}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            portfolio,
            org,
            op,
            name,
            ...(op === "put" ? { value } : {}),
          }),
        },
      );
      const body = (await response.json()) as Record<string, unknown>;
      if (!response.ok || !body.success) {
        setError(messageOf(body));
        return;
      }
      const result = resultOf(body);
      setCloudName(String(result.cloud_name || ""));
      if (op === "get") {
        setReadValue(String(result.value || ""));
        setNotice("Read.");
        return;
      }
      if (op === "delete") {
        setNotice("Scheduled for deletion. On AWS the name stays reserved for 7 days.");
        return;
      }
      setNotice("Saved. A later save of the same name replaces the value.");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Unexpected error");
    } finally {
      setBusy("");
    }
  };

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-4 p-4">
      <Card>
        <CardHeader>
          <CardTitle>Secrets</CardTitle>
          <p className="text-sm text-muted-foreground">
            Secrets belong to this environment, not to this organization. The stored name is the environment id plus the logical name below.
          </p>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          <label className="flex flex-col gap-1 text-sm">
            Name
            <Input
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="manual/one"
              autoComplete="off"
            />
          </label>
          <label className="flex flex-col gap-1 text-sm">
            Value
            <Textarea
              value={value}
              onChange={(event) => setValue(event.target.value)}
              placeholder="Used only when saving"
              autoComplete="off"
              rows={4}
            />
          </label>
          <div className="flex flex-wrap gap-2">
            <Button type="button" disabled={busy !== ""} onClick={() => run("put")}>
              {busy === "put" ? <Loader2 className="h-4 w-4 animate-spin" /> : "Save"}
            </Button>
            <Button type="button" variant="secondary" disabled={busy !== ""} onClick={() => run("get")}>
              {busy === "get" ? <Loader2 className="h-4 w-4 animate-spin" /> : "Read"}
            </Button>
            <Button type="button" variant="destructive" disabled={busy !== ""} onClick={() => run("delete")}>
              {busy === "delete" ? <Loader2 className="h-4 w-4 animate-spin" /> : "Delete"}
            </Button>
          </div>
          {cloudName ? (
            <p className="text-sm text-muted-foreground">Stored as {cloudName}</p>
          ) : null}
          {notice ? <p className="text-sm">{notice}</p> : null}
          {error ? <p className="text-sm text-red-600">{error}</p> : null}
          {readValue ? (
            <label className="flex flex-col gap-1 text-sm">
              Stored value
              <Textarea value={readValue} readOnly rows={4} />
            </label>
          ) : null}
        </CardContent>
      </Card>
    </div>
  );
}
