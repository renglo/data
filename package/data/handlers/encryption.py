"""Encrypt and decrypt a string with the environment key.

The blob is not stored. portfolio and org come from the authorized route and
are bound into the encryption context together with a logical name.
"""

from __future__ import annotations

from renglo.common import load_config
from renglo.crypto import CryptoError, CryptoModel

HANDLER = "encryption"


class Encryption:
    def __init__(self):
        self.config = load_config()
        self.model = CryptoModel(self.config)

    def describe(self, payload=None):
        return {
            "success": True,
            "action": "describe",
            "output": {
                "described": True,
                "handler": HANDLER,
                "roles": ["admin"],
                "title": "Encryption",
                "description": "Encrypt or decrypt a string for this organization by logical name.",
            },
        }

    def _fail(self, message: str) -> dict:
        return {"success": False, "action": HANDLER, "message": message}

    def _context(self, payload: dict) -> dict:
        portfolio = str(payload.get("portfolio") or "").strip()
        org = str(payload.get("org") or "").strip()
        name = str(payload.get("name") or "").strip()
        if not portfolio or not org:
            raise ValueError("portfolio and org are required")
        if not name:
            raise ValueError("name is required")
        return {
            "portfolio": portfolio,
            "org": org,
            "name": name,
        }

    def run(self, payload):
        payload = payload or {}
        op = str(payload.get("op") or "").strip().lower()
        if op not in ("encrypt", "decrypt"):
            return self._fail("op must be encrypt or decrypt")
        try:
            context = self._context(payload)
        except ValueError as exc:
            return self._fail(str(exc))

        try:
            if op == "encrypt":
                plaintext = payload.get("plaintext")
                if not isinstance(plaintext, str):
                    return self._fail("plaintext must be a string")
                blob = self.model.encrypt(plaintext, context)
                return {
                    "success": True,
                    "action": HANDLER,
                    "output": {"op": "encrypt", "blob": blob},
                }
            blob = payload.get("blob")
            if not isinstance(blob, str):
                return self._fail("blob must be a string")
            plaintext = self.model.decrypt(blob, context)
            return {
                "success": True,
                "action": HANDLER,
                "output": {"op": "decrypt", "plaintext": plaintext},
            }
        except (CryptoError, ValueError) as exc:
            return self._fail(str(exc))
        except Exception as exc:
            return self._fail(str(exc))
