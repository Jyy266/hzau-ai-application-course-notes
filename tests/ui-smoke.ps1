$ErrorActionPreference = "Stop"

$edgePath = "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
$projectRoot = Split-Path -Parent $PSScriptRoot
$indexPath = Join-Path $projectRoot "index.html"
$indexUri = ([System.Uri]$indexPath).AbsoluteUri + "#overview"
$port = 9333
$profilePath = Join-Path ([System.IO.Path]::GetTempPath()) ("codex-ai2-edge-" + [guid]::NewGuid().ToString("N"))
$browser = $null
$socket = $null
$script:cdpId = 0

function Wait-DebugEndpoint {
  param([int]$Tries = 60)
  for ($attempt = 0; $attempt -lt $Tries; $attempt += 1) {
    try {
      return Invoke-RestMethod -Uri "http://127.0.0.1:$port/json/list" -TimeoutSec 1
    }
    catch {
      Start-Sleep -Milliseconds 100
    }
  }
  throw "Edge DevTools endpoint did not start."
}

function Invoke-Cdp {
  param(
    [System.Net.WebSockets.ClientWebSocket]$Client,
    [string]$Method,
    [hashtable]$Parameters = @{}
  )

  $script:cdpId += 1
  $currentId = $script:cdpId
  $payload = @{
    id = $currentId
    method = $Method
    params = $Parameters
  } | ConvertTo-Json -Depth 20 -Compress
  $bytes = [System.Text.Encoding]::UTF8.GetBytes($payload)
  $segment = [System.ArraySegment[byte]]::new($bytes)
  $Client.SendAsync(
    $segment,
    [System.Net.WebSockets.WebSocketMessageType]::Text,
    $true,
    [System.Threading.CancellationToken]::None
  ).GetAwaiter().GetResult() | Out-Null

  while ($true) {
    $stream = [System.IO.MemoryStream]::new()
    do {
      $buffer = New-Object byte[] 65536
      $receiveSegment = [System.ArraySegment[byte]]::new($buffer)
      try {
        $received = $Client.ReceiveAsync(
          $receiveSegment,
          [System.Threading.CancellationToken]::None
        ).GetAwaiter().GetResult()
      }
      catch {
        throw "Browser socket closed while handling CDP method '$Method': $($_.Exception.Message)"
      }
      $stream.Write($buffer, 0, $received.Count)
    } while (-not $received.EndOfMessage)

    $text = [System.Text.Encoding]::UTF8.GetString($stream.ToArray())
    $message = $text | ConvertFrom-Json
    if ($message.id -eq $currentId) {
      if ($message.error) {
        throw "CDP error: $($message.error.message)"
      }
      return $message.result
    }
  }
}

function Invoke-BrowserExpression {
  param(
    [System.Net.WebSockets.ClientWebSocket]$Client,
    [string]$Expression
  )
  $response = Invoke-Cdp -Client $Client -Method "Runtime.evaluate" -Parameters @{
    expression = $Expression
    returnByValue = $true
    awaitPromise = $true
  }
  if ($response.exceptionDetails) {
    $details = $response.exceptionDetails.exception.description
    if (-not $details) {
      $details = $response.exceptionDetails.text
    }
    throw "Browser script failed: $details"
  }
  return $response.result.value
}

try {
  $browser = Start-Process `
    -FilePath $edgePath `
    -ArgumentList @(
      "--headless=new",
      "--no-sandbox",
      "--disable-gpu",
      "--disable-gpu-compositing",
      "--disable-features=Vulkan",
      "--no-first-run",
      "--no-default-browser-check",
      "--remote-debugging-port=$port",
      "--user-data-dir=$profilePath",
      "about:blank"
    ) `
    -PassThru `
    -WindowStyle Hidden

  $targets = Wait-DebugEndpoint
  $target = $targets | Where-Object { $_.type -eq "page" } | Select-Object -First 1
  if (-not $target) {
    throw "No browser page target found."
  }

  $socket = [System.Net.WebSockets.ClientWebSocket]::new()
  $socket.ConnectAsync(
    [System.Uri]$target.webSocketDebuggerUrl,
    [System.Threading.CancellationToken]::None
  ).GetAwaiter().GetResult() | Out-Null

  Invoke-Cdp -Client $socket -Method "Page.enable" | Out-Null
  Invoke-Cdp -Client $socket -Method "Runtime.enable" | Out-Null
  Invoke-Cdp -Client $socket -Method "Page.navigate" -Parameters @{ url = $indexUri } | Out-Null
  Start-Sleep -Milliseconds 700

  $course = Invoke-BrowserExpression -Client $socket -Expression @"
({
  heading: document.querySelector('#app h1')?.textContent.trim() || '',
  chapters: window.INITIAL_COURSE_DATA.chapters.length,
  questions: window.INITIAL_COURSE_DATA.questions.length,
  instructor: window.INITIAL_COURSE_DATA.course.instructor,
  institution: window.INITIAL_COURSE_DATA.course.institution,
  hasTools: document.body.textContent.includes('WorkBuddy') &&
    document.body.textContent.includes('DeepSeek') &&
    document.body.textContent.includes('PowerShell') &&
    document.body.textContent.includes('GitHub') &&
    document.body.textContent.includes('Skills')
})
"@
  if ([string]::IsNullOrWhiteSpace([string]$course.heading)) {
    throw "Overview did not render."
  }
  if ($course.chapters -ne 3 -or $course.questions -ne 19) {
    throw "Expected exactly 3 chapters and 19 course questions."
  }
  if ([string]::IsNullOrWhiteSpace([string]$course.instructor) -or
      [string]::IsNullOrWhiteSpace([string]$course.institution) -or
      -not $course.hasTools) {
    throw "Course identity or verified lesson content is missing."
  }

  Invoke-BrowserExpression -Client $socket -Expression @"
(() => {
  document.querySelector('[data-view="notes"]').click();
  return true;
})()
"@ | Out-Null
  Start-Sleep -Milliseconds 200
  $notes = Invoke-BrowserExpression -Client $socket -Expression @"
({
  chapterItems: document.querySelectorAll('.chapter-index-item').length,
  hasDocument: Boolean(document.querySelector('.note-document')),
  knowledgePoints: document.querySelectorAll('.knowledge-box li').length,
  route: location.hash
})
"@
  if ($notes.chapterItems -ne 3 -or -not $notes.hasDocument -or
      $notes.knowledgePoints -lt 1 -or $notes.route -ne "#notes") {
    throw "Notes view does not match the three verified lessons."
  }

  Invoke-BrowserExpression -Client $socket -Expression @"
(() => {
  document.querySelector('[data-view="bank"]').click();
  return true;
})()
"@ | Out-Null
  Start-Sleep -Milliseconds 200
  $bank = Invoke-BrowserExpression -Client $socket -Expression @"
({
  questionCards: document.querySelectorAll('.question-card').length,
  hasEmptyState: Boolean(document.querySelector('.empty-state'))
})
"@
  if ($bank.questionCards -ne 19 -or $bank.hasEmptyState) {
    throw "Question bank should contain the 19 bundled course questions."
  }

  Invoke-BrowserExpression -Client $socket -Expression @"
(() => {
  document.querySelector('[data-view="teacher"]').click();
  return true;
})()
"@ | Out-Null
  Start-Sleep -Milliseconds 200
  $teacher = Invoke-BrowserExpression -Client $socket -Expression @"
({
  chapterOptions: document.querySelectorAll('#new-chapter option').length,
  hasQuestionForm: Boolean(document.querySelector('#new-question-form'))
})
"@
  if ($teacher.chapterOptions -ne 3 -or -not $teacher.hasQuestionForm) {
    throw "Teacher question form is not aligned with the three chapters."
  }

  Invoke-BrowserExpression -Client $socket -Expression @"
(() => {
  document.querySelector('[data-view="exam"]').click();
  return true;
})()
"@ | Out-Null
  Start-Sleep -Milliseconds 200
  $exam = Invoke-BrowserExpression -Client $socket -Expression @"
({
  hasBuilder: Boolean(document.querySelector('#exam-builder-form')),
  paperQuestions: document.querySelectorAll('.paper-question').length
})
"@
  if (-not $exam.hasBuilder -or $exam.paperQuestions -ne 0) {
    throw "Exam builder is not available or contains unapproved questions."
  }

  Invoke-Cdp -Client $socket -Method "Emulation.setDeviceMetricsOverride" -Parameters @{
    width = 390
    height = 844
    deviceScaleFactor = 1
    mobile = $true
  } | Out-Null
  Invoke-Cdp -Client $socket -Method "Page.reload" | Out-Null
  Start-Sleep -Milliseconds 500
  $mobile = Invoke-BrowserExpression -Client $socket -Expression @"
({
  innerWidth: window.innerWidth,
  scrollWidth: document.documentElement.scrollWidth,
  menuVisible: getComputedStyle(document.querySelector('#menu-button')).display !== 'none'
})
"@
  if ($mobile.scrollWidth -gt ($mobile.innerWidth + 1) -or -not $mobile.menuVisible) {
    throw "Mobile layout check failed."
  }

  [pscustomobject]@{
    Chapters = $course.chapters
    Questions = $course.questions
    NotesRendered = $notes.hasDocument
    TeacherForm = $teacher.hasQuestionForm
    ExamBuilder = $exam.hasBuilder
    MobileWidth = $mobile.innerWidth
    MobileScrollWidth = $mobile.scrollWidth
  } | Format-List

}
finally {
  if ($socket) {
    $socket.Dispose()
  }
  if ($browser -and -not $browser.HasExited) {
    Stop-Process -Id $browser.Id -Force -ErrorAction SilentlyContinue
  }
  Start-Sleep -Milliseconds 250
  if (Test-Path -LiteralPath $profilePath) {
    $resolvedProfile = [System.IO.Path]::GetFullPath($profilePath)
    $resolvedTemp = [System.IO.Path]::GetFullPath([System.IO.Path]::GetTempPath())
    if (
      $resolvedProfile.StartsWith($resolvedTemp, [System.StringComparison]::OrdinalIgnoreCase) -and
      (Split-Path -Leaf $resolvedProfile) -like "codex-ai2-edge-*"
    ) {
      try {
        Remove-Item -LiteralPath $resolvedProfile -Recurse -Force -ErrorAction Stop
      }
      catch {
        Write-Verbose "Temporary browser profile could not be removed: $($_.Exception.Message)"
      }
    }
  }
}
