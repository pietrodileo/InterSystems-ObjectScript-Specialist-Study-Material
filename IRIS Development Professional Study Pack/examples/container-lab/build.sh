#!/usr/bin/env bash
set -euo pipefail
# A missing sentinel makes the image build fail even if the session exits normally.
rm -f /tmp/demo-compile-ok
iris start IRIS quietly
trap 'iris stop IRIS quietly' EXIT
iris session IRIS -U USER <<'OBJECTSCRIPT'
Set sc=$SYSTEM.OBJ.LoadDir("/opt/irisapp/src","ck",,1)
If $SYSTEM.Status.IsError(sc) { Do $SYSTEM.Status.DisplayError(sc) Halt }
Set marker=##class(%Stream.FileCharacter).%New()
Set sc=marker.LinkToFile("/tmp/demo-compile-ok")
If $SYSTEM.Status.IsError(sc) { Do $SYSTEM.Status.DisplayError(sc) Halt }
Set sc=marker.Write("compiled")
If $SYSTEM.Status.IsError(sc) { Do $SYSTEM.Status.DisplayError(sc) Halt }
Set sc=marker.%Save()
If $SYSTEM.Status.IsError(sc) { Do $SYSTEM.Status.DisplayError(sc) Halt }
Halt
OBJECTSCRIPT
test -s /tmp/demo-compile-ok
rm /tmp/demo-compile-ok
