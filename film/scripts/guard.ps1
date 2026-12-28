# Keeps the web chats' Chrome windows off the desktop in use: every Chrome window opened after this starts is moved to
# virtual Desktop 2, and focus goes back to where it was. Windows that were already open are never touched.
# Writes one line per window to <Log>. Ends when <Log>.stop exists, or after <Hours>.
param([string]$Log, [double]$Hours = 10)
$ErrorActionPreference = 'Stop'
Import-Module VirtualDesktop -WarningAction SilentlyContinue
Add-Type @'
using System; using System.Collections.Generic; using System.Runtime.InteropServices;
public static class G {
  delegate bool Each(IntPtr h, IntPtr l);
  [DllImport("user32.dll")] static extern bool EnumWindows(Each f, IntPtr l);
  [DllImport("user32.dll")] static extern uint GetWindowThreadProcessId(IntPtr h, out uint p);
  [DllImport("user32.dll")] static extern bool IsWindowVisible(IntPtr h);
  [DllImport("user32.dll")] static extern IntPtr GetWindow(IntPtr h, uint c);
  [DllImport("user32.dll")] static extern int GetWindowTextLength(IntPtr h);
  [DllImport("user32.dll")] public static extern IntPtr GetForegroundWindow();
  [DllImport("user32.dll")] public static extern bool SetForegroundWindow(IntPtr h);
  public static uint Owner(IntPtr h) { uint p; GetWindowThreadProcessId(h, out p); return p; }
  public static List<IntPtr> Of(HashSet<uint> pids) { var a = new List<IntPtr>(); EnumWindows((h, l) => { if (IsWindowVisible(h) && GetWindow(h, 4) == IntPtr.Zero && GetWindowTextLength(h) > 0 && pids.Contains(Owner(h))) a.Add(h); return true; }, IntPtr.Zero); return a; }
}
'@
function Pids { $s = [Collections.Generic.HashSet[uint32]]::new(); Get-Process chrome -ErrorAction SilentlyContinue | ForEach-Object { [void]$s.Add([uint32]$_.Id) }; , $s }
$pids = Pids; $old = [Collections.Generic.HashSet[IntPtr]]::new(); foreach ($h in [G]::Of($pids)) { [void]$old.Add($h) }
"ready, $($old.Count) window(s) already open" | Set-Content $Log
$last = [G]::GetForegroundWindow(); $end = (Get-Date).AddHours($Hours); $n = 0; $done = @{}
while ((Get-Date) -lt $end -and -not (Test-Path "$Log.stop")) {
  if (++$n % 100 -eq 0) { $pids = Pids }
  $fg = [G]::GetForegroundWindow(); $new = $false
  foreach ($h in [G]::Of($pids)) {
    if ($old.Contains($h) -or $done[$h]) { continue }
    try {
      Move-Window -Desktop (Get-Desktop 1) -Hwnd $h | Out-Null
      if ((Get-DesktopIndex (Get-DesktopFromWindow $h)) -eq 1) { $done[$h] = $true; $new = $true; "$(Get-Date -Format o) window $h on Desktop 2" | Add-Content $Log }
    } catch {}
  }
  if ($new -and $last -ne [IntPtr]::Zero) { [void][G]::SetForegroundWindow($last) }
  elseif ($fg -ne [IntPtr]::Zero -and -not $done[$fg]) { $last = $fg }
  Start-Sleep -Milliseconds 15
}
