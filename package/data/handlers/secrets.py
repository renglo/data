"""Store, read, and delete an environment secret by logical name.

The value is not written to a document and is not logged. put returns the
name only. get returns the value once, for the operator who asked.
"""

from __future__ import annotations

from renglo.common import load_config
from renglo.secrets import SecretNotFound, SecretsModel
from renglo.secrets.names import scoped_name

HANDLER = "secrets"


class Secrets:
    def __init__(self):
        self.config = load_config()
        self.model = SecretsModel(self.config)

    def describe(self, payload=None):
        return {
            "success": True,
            "action": "describe",
            "output": {
                "described": True,
                "handler": HANDLER,
                "roles": ["admin"],
                "title": "Secrets",
                "description": "Store, read, or delete a secret for this organization by name.",
            },
        }

    def _cloud(self) -> str:
        cloud = str(self.config.get("CLOUD") or "aws").strip().lower()
        return cloud or "aws"

    def _fail(self, message: str) -> dict:
        return {"success": False, "action": HANDLER, "message": message}

    def run(self, payload):
        payload = payload or {}
        op = str(payload.get("op") or "").strip().lower()
        name = str(payload.get("name") or "").strip()
        portfolio = str(payload.get("portfolio") or "").strip()
        org = str(payload.get("org") or "").strip()
        if op not in ("put", "get", "delete"):
            return self._fail("op must be put, get, or delete")
        if not name:
            return self._fail("name is required")
        if not portfolio or not org:
            return self._fail("portfolio and org are required")
        try:
            logical, cloud_name = scoped_name(
                self.config, portfolio, org, name, cloud=self._cloud()
            )
        except ValueError as exc:
            return self._fail(str(exc))

        try:
            if op == "put":
                value = payload.get("value")
                if not isinstance(value, str):
                    return self._fail("value must be a string")
                stored = self.model.put(portfolio, org, name, value)
                return {
                    "success": True,
                    "action": HANDLER,
                    "output": {"op": "put", "name": stored, "cloud_name": cloud_name},
                }
            if op == "get":
                value = self.model.get(portfolio, org, name)
                return {
                    "success": True,
                    "action": HANDLER,
                    "output": {
                        "op": "get",
                        "name": logical,
                        "cloud_name": cloud_name,
                        "value": value,
                    },
                }
            self.model.delete(portfolio, org, name)
            return {
                "success": True,
                "action": HANDLER,
                "output": {"op": "delete", "name": logical, "cloud_name": cloud_name},
            }
        except SecretNotFound:
            return self._fail(f"secret not found: {logical}")
        except ValueError as exc:
            return self._fail(str(exc))
        except Exception as exc:
            return self._fail(str(exc))
