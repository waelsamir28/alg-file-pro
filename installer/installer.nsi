!include "MUI2.nsh"

Name "ALG-FILE-PRO"
OutFile "ALG-FILE-PRO-Setup-x64.exe"
InstallDir "$PROGRAMFILES64\ALG-FILE-PRO"
InstallDirRegKey HKCU "Software\ALG-FILE-PRO" "InstallDir"
RequestExecutionLevel admin
Unicode True

!define MUI_ABORTWARNING

!insertmacro MUI_PAGE_WELCOME
!insertmacro MUI_PAGE_DIRECTORY
!insertmacro MUI_PAGE_INSTFILES
!insertmacro MUI_PAGE_FINISH

!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES

!insertmacro MUI_LANGUAGE "Arabic"
!insertmacro MUI_LANGUAGE "English"

Section "ALG-FILE-PRO Core" SecMain
  SetOutPath "$INSTDIR"
  File /r "..\artifacts\win-x64\*.*"

  WriteRegStr HKCU "Software\ALG-FILE-PRO" "InstallDir" "$INSTDIR"
  WriteUninstaller "$INSTDIR\Uninstall.exe"

  CreateDirectory "$SMPROGRAMS\ALG-FILE-PRO"
  CreateShortcut "$SMPROGRAMS\ALG-FILE-PRO\ALG-FILE-PRO.lnk" "$INSTDIR\ALG-FILE-PRO.exe"
  CreateShortcut "$SMPROGRAMS\ALG-FILE-PRO\Uninstall.lnk" "$INSTDIR\Uninstall.exe"
  CreateShortcut "$DESKTOP\ALG-FILE-PRO.lnk" "$INSTDIR\ALG-FILE-PRO.exe"

  WriteRegStr HKLM "Software\Microsoft\Windows\CurrentVersion\Uninstall\ALG-FILE-PRO" "DisplayName" "ALG-FILE-PRO"
  WriteRegStr HKLM "Software\Microsoft\Windows\CurrentVersion\Uninstall\ALG-FILE-PRO" "Publisher" "Eng. Wael Elgamal"
  WriteRegStr HKLM "Software\Microsoft\Windows\CurrentVersion\Uninstall\ALG-FILE-PRO" "DisplayVersion" "2.6.0"
  WriteRegStr HKLM "Software\Microsoft\Windows\CurrentVersion\Uninstall\ALG-FILE-PRO" "UninstallString" "$\"$INSTDIR\Uninstall.exe$\""
SectionEnd

Section "Uninstall"
  Delete "$DESKTOP\ALG-FILE-PRO.lnk"
  RMDir /r "$SMPROGRAMS\ALG-FILE-PRO"
  RMDir /r "$INSTDIR"
  DeleteRegKey HKLM "Software\Microsoft\Windows\CurrentVersion\Uninstall\ALG-FILE-PRO"
  DeleteRegKey HKCU "Software\ALG-FILE-PRO"
SectionEnd
