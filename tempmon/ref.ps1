Add-Type -AssemblyName System.Drawing
function Ch([int[]]$c) { -join ($c | ForEach-Object { [char]$_ }) }
$law1 = (Ch @(0x0627,0x0644,0x0642,0x0627,0x0646,0x0648,0x0646)) + " " + (Ch @(0x0627,0x0644,0x0623,0x0648,0x0644))
$date = "146 " + (Ch @(0x0642)) + "." + (Ch @(0x0645))
function Render($text, $file) {
  $bmp = New-Object System.Drawing.Bitmap 1400, 300
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.Clear([System.Drawing.Color]::FromArgb(20, 20, 20))
  $g.TextRenderingHint = [System.Drawing.Text.TextRenderingHint]::AntiAlias
  $font = New-Object System.Drawing.Font("Arial", 90, [System.Drawing.FontStyle]::Bold)
  $brush = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(240, 194, 75))
  $g.DrawString($text, $font, $brush, 20, 80)
  $bmp.Save($file)
  $g.Dispose(); $bmp.Dispose()
}
Render $law1 "C:\film\tempmon\ref_law1.png"
Render $date "C:\film\tempmon\ref_date.png"
"ok"
