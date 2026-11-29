Add-Type -AssemblyName System.Drawing
$rows = @()
Get-ChildItem "C:\film\tempmon\f*.png" | Sort-Object Name | ForEach-Object {
  $bmp = [System.Drawing.Bitmap]::new($_.FullName)
  $minX = 9999; $minY = 9999; $maxX = -1; $maxY = -1; $n = 0; $sum = 0.0
  for ($y = 0; $y -lt 270; $y++) {
    for ($x = 0; $x -lt 480; $x++) {
      $p = $bmp.GetPixel($x, $y)
      $sum += ($p.R * 0.3 + $p.G * 0.59 + $p.B * 0.11)
      if ($p.R -gt 165 -and $p.G -gt 110 -and $p.B -lt 140 -and ($p.R - $p.B) -gt 55 -and ($p.G - $p.B) -gt 30) {
        $n++
        if ($x -lt $minX) { $minX = $x }
        if ($x -gt $maxX) { $maxX = $x }
        if ($y -lt $minY) { $minY = $y }
        if ($y -gt $maxY) { $maxY = $y }
      }
    }
  }
  $sec = [int]($_.BaseName.Substring(1))
  $luma = [math]::Round($sum / 129600, 1)
  if ($n -gt 0) {
    $rows += "" + $sec + "," + $luma + "," + $n + "," + ($minX * 4) + "," + ($minY * 4) + "," + ($maxX * 4) + "," + ($maxY * 4)
  } else {
    $rows += "" + $sec + "," + $luma + ",0,0,0,0,0"
  }
  $bmp.Dispose()
}
$rows | Set-Content "C:\film\tempmon\gold.csv"
"done " + $rows.Count
