; LARES  |  Copyright (c) 2026 Yannie D. Forest. All rights reserved.
; NO LICENCE IS GRANTED. See LICENCE.txt.
;
; Lares-Setup.exe, the Windows installer (Inno Setup 6). It needs nothing on
; the PC: no Python, no administrator rights. It installs Lares for this user
; in %LOCALAPPDATA%\Programs\Lares, puts shortcuts with Lares' own icon on
; the Desktop and in the Start menu, and lists the app in Settings, Apps, so
; it can be removed there. Run again, it updates in place. It never touches
; the app's settings, which live in %APPDATA%\Nexus, outside the program folder
; (the folder keeps the name the app had until 0.10, so that nothing kept there is lost).
;
; The cloud build passes the values below; built by hand from this folder
; after a folder build (LARES_ONEDIR=1), the defaults find everything.

#ifndef AppName
  #define AppName "Lares"
#endif
#ifndef AppFile
  #define AppFile "Lares"
#endif
#ifndef AppIdent
  #define AppIdent "com.yannieforest.nexus"
#endif
#ifndef AppVersion
  #define AppVersion "0.14"
#endif
#ifndef VerNum
  #define VerNum "0.14.0.0"
#endif
#ifndef RepoDir
  #define RepoDir ".."
#endif
#ifndef SrcDir
  #define SrcDir RepoDir + "\dist\" + AppFile
#endif
#ifndef OutDir
  #define OutDir RepoDir + "\dist"
#endif

[Setup]
AppId={#AppIdent}
AppName={#AppName}
AppVersion={#AppVersion}
AppVerName={#AppName}
AppPublisher=Yannie D. Forest
AppCopyright=Copyright (c) 2026 Yannie D. Forest
VersionInfoVersion={#VerNum}
VersionInfoDescription={#AppName} Setup
VersionInfoProductName={#AppName}
VersionInfoProductTextVersion={#AppVersion}
; for this user only: no administrator rights, nothing outside the profile
PrivilegesRequired=lowest
DefaultDirName={autopf}\{#AppFile}
; 0.11: the app is now Lares, so a copy installed as Nexus moves to the folder of its new name
UsePreviousAppDir=no
; one click: no questions before it installs
DisableWelcomePage=yes
DisableDirPage=yes
DisableProgramGroupPage=yes
DisableReadyPage=yes
WizardStyle=modern
SetupIconFile={#RepoDir}\lares.ico
UninstallDisplayIcon={app}\{#AppFile}.exe
UninstallDisplayName={#AppName}
OutputDir={#OutDir}
OutputBaseFilename={#AppFile}-Setup
Compression=lzma2/max
SolidCompression=yes
ArchitecturesAllowed=x64
MinVersion=10.0
; an open copy of the app is closed before its files are replaced
CloseApplications=yes
RestartApplications=no
; a log in the temporary folder, in case anything goes wrong on a PC
SetupLogging=yes

[Languages]
Name: "en"; MessagesFile: "compiler:Default.isl"

[Messages]
FinishedHeadingLabel=[name] is installed
FinishedLabel=You will find [name] on the Desktop and in the Start menu. Its settings are kept from one version to the next.

[InstallDelete]
; the program parts of the version before, which this one replaces whole
Type: filesandordirs; Name: "{app}\_internal"
; 0.11: what the app left under its former name, Nexus: its shortcuts and its program folder (never its settings)
Type: files; Name: "{autoprograms}\Nexus.lnk"
Type: files; Name: "{autodesktop}\Nexus.lnk"
Type: filesandordirs; Name: "{autopf}\Nexus"

[Files]
Source: "{#SrcDir}\*"; DestDir: "{app}"; Flags: ignoreversion recursesubdirs createallsubdirs
Source: "{#RepoDir}\LICENCE.txt"; DestDir: "{app}"; Flags: ignoreversion
Source: "{#RepoDir}\THIRD_PARTY_NOTICES.txt"; DestDir: "{app}"; Flags: ignoreversion

[Icons]
Name: "{autoprograms}\{#AppName}"; Filename: "{app}\{#AppFile}.exe"; WorkingDir: "{app}"; Comment: "{#AppName}"
Name: "{autodesktop}\{#AppName}"; Filename: "{app}\{#AppFile}.exe"; WorkingDir: "{app}"; Comment: "{#AppName}"

[Run]
Filename: "{app}\{#AppFile}.exe"; Description: "Open {#AppName} now"; Flags: nowait postinstall skipifsilent
