# The watcher behind scripts/browser.mjs (Windows): keeps every window of one browser on virtual Desktop 2, never switching desktops and
# never taking focus. Windows are created far off-screen; each is moved to Desktop 2, checked there, and only then placed on-screen (its
# place is the launcher's go-ahead). Runs hidden for as long as that browser does. Needs the VirtualDesktop module (Markus Scholtes):
#   Install-Module VirtualDesktop -Scope CurrentUser
# Writes <State>: ready, at (heartbeat), windows, and what must stay empty: shown (a window seen on-screen on another desktop) and
# focus (a moment one of the browser's windows was the active one), with the number of desktop switches seen.
param([int]$BrowserPid, [string]$State)
$ErrorActionPreference = 'Stop'
$s = [ordered]@{ ready = $false; error = $null; pid = $PID; browser = $BrowserPid; at = 0; windows = @(); moved = 0; shown = @(); focus = @(); switches = 0 }
function Save { $s.at = [DateTimeOffset]::UtcNow.ToUnixTimeMilliseconds(); try { [IO.File]::WriteAllText("$State.tmp", ($s | ConvertTo-Json -Depth 4)); [IO.File]::Move("$State.tmp", $State, $true) } catch {} }
try {
  Import-Module VirtualDesktop -WarningAction SilentlyContinue
  Add-Type @'
using System; using System.Collections.Generic; using System.Runtime.InteropServices;
public static class Win {
  delegate bool Each(IntPtr h, IntPtr l);
  [DllImport("user32.dll")] static extern bool EnumWindows(Each f, IntPtr l);
  [DllImport("user32.dll")] static extern uint GetWindowThreadProcessId(IntPtr h, out uint pid);
  [DllImport("user32.dll")] static extern bool IsWindowVisible(IntPtr h);
  [DllImport("user32.dll")] static extern IntPtr GetWindow(IntPtr h, uint c);
  [DllImport("user32.dll")] public static extern IntPtr GetForegroundWindow();
  [DllImport("user32.dll")] static extern bool SetWindowPos(IntPtr h, IntPtr a, int x, int y, int w, int t, uint f);
  [StructLayout(LayoutKind.Sequential)] public struct R { public int L, T, Rt, B; }
  [DllImport("user32.dll")] static extern bool GetWindowRect(IntPtr h, out R r);
  public static uint Owner(IntPtr h) { uint p; GetWindowThreadProcessId(h, out p); return p; }
  public static R Rect(IntPtr h) { R r; GetWindowRect(h, out r); return r; }
  // its visible top-level windows (not menus and tooltips, which belong to one)
  public static List<IntPtr> Of(uint pid) { var a = new List<IntPtr>(); EnumWindows((h, l) => { if (Owner(h) == pid && IsWindowVisible(h) && GetWindow(h, 4) == IntPtr.Zero) a.Add(h); return true; }, IntPtr.Zero); return a; }
  // NOSIZE | NOZORDER | NOACTIVATE
  public static void Place(IntPtr h, int x, int y) { SetWindowPos(h, IntPtr.Zero, x, y, 0, 0, 0x1 | 0x4 | 0x10); }
}
'@
  while ((Get-DesktopCount) -lt 2) { New-Desktop | Out-Null } # (made, not switched to)
  $here = Get-DesktopIndex (Get-CurrentDesktop); $n = 0; $s.ready = $true; Save
  while (Get-Process -Id $BrowserPid -ErrorAction SilentlyContinue) {
    $fg = [Win]::GetForegroundWindow()
    if ($fg -ne [IntPtr]::Zero -and [Win]::Owner($fg) -eq $BrowserPid -and (Get-DesktopIndex (Get-CurrentDesktop)) -ne 1) { $s.focus += [DateTimeOffset]::UtcNow.ToUnixTimeMilliseconds() }
    $now = @()
    foreach ($h in [Win]::Of($BrowserPid)) {
      $on = -1; try { $on = Get-DesktopIndex (Get-DesktopFromWindow $h) } catch {}
      if ($on -ne 1) {
        $r = [Win]::Rect($h); if ($r.L -gt -10000) { $s.shown += [DateTimeOffset]::UtcNow.ToUnixTimeMilliseconds(); [Win]::Place($h, -20000, 0) }
        try { Move-Window -Desktop 1 -Hwnd $h | Out-Null; $on = Get-DesktopIndex (Get-DesktopFromWindow $h); if ($on -eq 1) { $s.moved++ } } catch {} # (not known to the shell yet: next round)
      }
      if ($on -eq 1 -and [Win]::Rect($h).L -lt -10000) { [Win]::Place($h, 20, 20) }
      $now += @{ hwnd = [int64]$h; desktop = $on + 1 }
    }
    $s.windows = $now
    if (++$n % 10 -eq 0) { $d = Get-DesktopIndex (Get-CurrentDesktop); if ($d -ne $here) { $s.switches++; $here = $d }; Save }
    Start-Sleep -Milliseconds 5
  }
} catch { $s.ready = $false; $s.error = "$_"; Save; exit 1 }
