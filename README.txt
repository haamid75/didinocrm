LightingCRM - CRM for a lighting workshop (Windows EXE + Android APK)

Requirements: Node.js LTS (nodejs.org).

EXE (Windows):
  Double-click build-exe.bat  ->  dist\LightingCRM.exe  (portable, no install)
  Test first: npm install, then npm start
  Data is saved automatically inside the app. A daily backup file is also written to
  Documents\LightingCRM\AutoBackup (last 30 days kept).

EXE + APK BOTH, WITHOUT INSTALLING ANYTHING, via GitHub (free):
  1. Create a free account on github.com and a new empty repository.
  2. Upload ALL files of this folder (including the hidden .github folder).
  3. Actions tab > "Build EXE and APK" > Run workflow.
  4. After ~10 minutes open the finished run; at the bottom download "LightingCRM-exe" (zip containing LightingCRM.exe)
     and "LightingCRM-apk" (zip containing app-debug.apk).
  5. Send app-debug.apk to the phone and install (allow "unknown apps").
APK with Android Studio: double-click build-apk.bat (needs Android Studio + JDK 21).

On Android, Excel / backup files are shared through the share sheet
(save to Files, Google Drive, Telegram, WhatsApp ...).

To change the app: edit www\index.html and build again.

PHONE <-> PC SYNC (no internet server):
 - The PC program (the EXE) acts as the hub: it listens on port 48765 on your local network.
 - Open the PC program > "Excel and Backup" button > the "Sync" section shows the PC address and a connection code.
 - On the phone: same button > Sync section > type the address and the code once > Sync now.
 - After that it syncs automatically (after every change and every minute) whenever phone and PC are on the same Wi-Fi
   and the PC program is open. Windows firewall: allow "Private networks" the first time.
 - Changes from both sides are merged (nothing is overwritten); keep the clocks of both devices correct.
