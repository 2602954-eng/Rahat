#!/usr/bin/env python3
"""Creates a new admin ID and password for the Rahat portal.
Run:  python set_password.py   then paste the printed line over the CFG line at the top of auth.js."""
import getpass, hashlib, secrets
uid = input("New admin ID: ").strip()
pw = getpass.getpass("New password (min 8 characters): ")
if len(pw) < 8 or not uid:
    raise SystemExit("ID is required and the password needs at least 8 characters.")
salt = secrets.token_hex(16); iterations = 100000
h = hashlib.pbkdf2_hmac("sha256", (uid.lower() + ":" + pw).encode(), salt.encode(), iterations).hex()
print("\nReplace the CFG line in auth.js with:\n")
print("  var CFG = { salt: '%s', iterations: %d, hash: '%s' };" % (salt, iterations, h))
