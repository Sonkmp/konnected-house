#!/bin/zsh
# usage: topdf.sh in.pptx out.pdf — exports through Microsoft PowerPoint (works inside its sandbox container)
C=~/Library/Containers/com.microsoft.Powerpoint/Data/Documents/ubkit
mkdir -p $C; cp "$1" $C/in.pptx; rm -f $C/out.pdf
osascript <<OSA
tell application "Microsoft PowerPoint"
  open POSIX file "$C/in.pptx"
  set p to active presentation
  save p in POSIX file "$C/out.pdf" as save as PDF
  close p saving no
end tell
OSA
cp $C/out.pdf "$2"
