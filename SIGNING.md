# The signing key

Android only installs an update over an old app when both were signed with the same key. Until this repo has one, every GitHub build gets a new throwaway key, so you have to uninstall first, which deletes your saves.

This is a one-time setup. The repo is public, so **never commit the key or paste it anywhere except the GitHub secret.**

1. Open a Linux terminal. On a phone, a GitHub Codespace works in the browser: on the repo page, **Code > Codespaces > Create codespace**.
2. Paste this and press enter:

   ```sh
   cd /tmp && openssl req -x509 -newkey rsa:3072 -nodes -days 10950 -subj "/CN=Bloody Lab" -keyout k.pem -out c.pem 2>/dev/null && openssl pkcs12 -export -inkey k.pem -in c.pem -name bloodylab -passout pass:bloodylab | base64 -w0; rm -f k.pem c.pem; echo
   ```

3. Copy the long text it prints.
4. On the repo page: **Settings > Secrets and variables > Actions > New repository secret**. Name it `SIGNING_KEY`, paste the text, save.
5. Keep a second copy somewhere private, like a password manager. Without it, a lost secret means one more uninstall.
6. Delete the codespace.

The next build uses the key by itself. You uninstall the old app one last time, and every APK after that installs over the one before.
