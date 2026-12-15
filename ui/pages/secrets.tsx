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

type PageTab = "vault" | "encryption";
type VaultAction = "save" | "read" | "delete";
type CryptoAction = "encrypt" | "decrypt";

function tabBtn<T extends string>(id: T, label: string, tab: T, setTab: (next: T) => void) {
  return (
    <button
      key={id}
      type="button"
      onClick={() => setTab(id)}
      className={`h-9 rounded-md px-3 text-sm transition ${
        tab === id
          ? "bg-primary text-primary-foreground"
          : "bg-muted text-muted-foreground hover:bg-muted/80"
      }`}
    >
      {label}
    </button>
  );
}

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

function NameField({
  value,
  onChange,
  placeholder,
}: {
  value: string;
  onChange: (next: string) => void;
  placeholder: string;
}) {
  return (
    <label className="flex flex-col gap-1 text-sm">
      Name
      <Input
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        autoComplete="off"
      />
    </label>
  );
}

function VaultTab({ portfolio, org }: SecretsPageProps) {
  const [action, setAction] = useState<VaultAction>("save");
  const [name, setName] = useState("");
  const [value, setValue] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [cloudName, setCloudName] = useState("");
  const [readValue, setReadValue] = useState("");

  const run = async (op: "put" | "get" | "delete") => {
    setError("");
    setNotice("");
    setCloudName("");
    setReadValue("");
    setBusy(true);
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
      setBusy(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Vault</CardTitle>
        <p className="text-sm text-muted-foreground">
          Secrets belong to this organization. The stored name is the environment, this portfolio, this organization, and the name below.
        </p>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        <div className="flex flex-wrap gap-2">
          {tabBtn("save", "Save", action, setAction)}
          {tabBtn("read", "Read", action, setAction)}
          {tabBtn("delete", "Delete", action, setAction)}
        </div>
        <NameField value={name} onChange={setName} placeholder="manual/one" />
        {action === "save" ? (
          <label className="flex flex-col gap-1 text-sm">
            Value
            <Textarea
              value={value}
              onChange={(event) => setValue(event.target.value)}
              autoComplete="off"
              rows={4}
            />
          </label>
        ) : null}
        <div>
          {action === "save" ? (
            <Button type="button" disabled={busy} onClick={() => run("put")}>
              {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : "Save"}
            </Button>
          ) : null}
          {action === "read" ? (
            <Button type="button" disabled={busy} onClick={() => run("get")}>
              {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : "Read"}
            </Button>
          ) : null}
          {action === "delete" ? (
            <Button type="button" variant="destructive" disabled={busy} onClick={() => run("delete")}>
              {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : "Delete"}
            </Button>
          ) : null}
        </div>
        {cloudName ? <p className="text-sm text-muted-foreground">Stored as {cloudName}</p> : null}
        {notice ? <p className="text-sm">{notice}</p> : null}
        {error ? <p className="text-sm text-red-600">{error}</p> : null}
        {action === "read" && readValue ? (
          <label className="flex flex-col gap-1 text-sm">
            Stored value
            <Textarea value={readValue} readOnly rows={4} />
          </label>
        ) : null}
      </CardContent>
    </Card>
  );
}

function EncryptionTab({ portfolio, org }: SecretsPageProps) {
  const [action, setAction] = useState<CryptoAction>("encrypt");
  const [name, setName] = useState("");
  const [plaintext, setPlaintext] = useState("");
  const [blob, setBlob] = useState("");
  const [opened, setOpened] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const run = async (op: CryptoAction) => {
    setError("");
    setNotice("");
    setBusy(true);
    if (op === "encrypt") {
      setOpened("");
    }
    try {
      const response = await fetch(
        `${import.meta.env.VITE_API_URL}/_schd/${portfolio}/${org}/call/data/encryption`,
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
            ...(op === "encrypt" ? { plaintext } : { blob }),
          }),
        },
      );
      const body = (await response.json()) as Record<string, unknown>;
      if (!response.ok || !body.success) {
        setError(messageOf(body));
        return;
      }
      const result = resultOf(body);
      if (op === "encrypt") {
        setBlob(String(result.blob || ""));
        setNotice("Encrypted. Opening it requires this organization and the same name.");
        return;
      }
      setOpened(String(result.plaintext || ""));
      setNotice("Decrypted.");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Unexpected error");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Encryption</CardTitle>
        <p className="text-sm text-muted-foreground">
          One key for this environment. The blob is not stored. Opening it requires this portfolio, this organization, and the same name.
        </p>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        <div className="flex flex-wrap gap-2">
          {tabBtn("encrypt", "Encrypt", action, setAction)}
          {tabBtn("decrypt", "Decrypt", action, setAction)}
        </div>
        <NameField value={name} onChange={setName} placeholder="sources/one" />
        {action === "encrypt" ? (
          <label className="flex flex-col gap-1 text-sm">
            Plaintext
            <Textarea
              value={plaintext}
              onChange={(event) => setPlaintext(event.target.value)}
              autoComplete="off"
              rows={4}
            />
          </label>
        ) : (
          <label className="flex flex-col gap-1 text-sm">
            Blob
            <Textarea value={blob} onChange={(event) => setBlob(event.target.value)} rows={4} />
          </label>
        )}
        <div>
          {action === "encrypt" ? (
            <Button type="button" disabled={busy} onClick={() => run("encrypt")}>
              {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : "Encrypt"}
            </Button>
          ) : (
            <Button type="button" disabled={busy} onClick={() => run("decrypt")}>
              {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : "Decrypt"}
            </Button>
          )}
        </div>
        {notice ? <p className="text-sm">{notice}</p> : null}
        {error ? <p className="text-sm text-red-600">{error}</p> : null}
        {action === "encrypt" && blob ? (
          <label className="flex flex-col gap-1 text-sm">
            Blob
            <Textarea value={blob} readOnly rows={4} />
          </label>
        ) : null}
        {action === "decrypt" && opened ? (
          <label className="flex flex-col gap-1 text-sm">
            Opened text
            <Textarea value={opened} readOnly rows={4} />
          </label>
        ) : null}
      </CardContent>
    </Card>
  );
}

export default function SecretsPage({ portfolio, org }: SecretsPageProps) {
  const [tab, setTab] = useState<PageTab>("vault");

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-4 p-4">
      <div className="flex flex-wrap gap-2 pt-1">
        {tabBtn("vault", "Vault", tab, setTab)}
        {tabBtn("encryption", "Encryption", tab, setTab)}
      </div>
      {tab === "vault" ? <VaultTab portfolio={portfolio} org={org} /> : <EncryptionTab portfolio={portfolio} org={org} />}
    </div>
  );
}
