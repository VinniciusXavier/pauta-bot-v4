' Abre o Bot Design: reaproveita o servidor na porta 5178 se ja estiver rodando; senao sobe com npm run dev.
Option Explicit
Dim sh, fso, raiz, url, i
Set sh = CreateObject("WScript.Shell")
Set fso = CreateObject("Scripting.FileSystemObject")
raiz = fso.GetParentFolderName(fso.GetParentFolderName(fso.GetParentFolderName(WScript.ScriptFullName)))
url = "http://127.0.0.1:5178"

Function Online()
  On Error Resume Next
  Dim h: Set h = CreateObject("MSXML2.ServerXMLHTTP.6.0")
  h.setTimeouts 1000, 1000, 1000, 1000
  h.open "GET", url, False
  h.send
  Online = (Err.Number = 0 And h.status > 0)
End Function

If Not Online() Then
  sh.CurrentDirectory = raiz
  sh.Run "cmd /c title Bot Design (servidor) && npm run dev", 7, False
  For i = 1 To 60
    WScript.Sleep 1000
    If Online() Then Exit For
  Next
End If
sh.Run url
