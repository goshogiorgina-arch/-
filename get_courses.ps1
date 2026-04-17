$url = "https://oixkmclekjfdzlcofolj.supabase.co/rest/v1/courses?select=*"
$headers = @{
    "apikey"        = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im9peGttY2xla2pmZHpsY29mb2xqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njk1MTE4NjMsImV4cCI6MjA4NTA4Nzg2M30.-zLOkKy_3N4IEoPToYz_kjie7dc7hmkjzOZ3jI-2Bsc"
    "Authorization" = "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im9peGttY2xla2pmZHpsY29mb2xqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njk1MTE4NjMsImV4cCI6MjA4NTA4Nzg2M30.-zLOkKy_3N4IEoPToYz_kjie7dc7hmkjzOZ3jI-2Bsc"
}
$response = Invoke-RestMethod -Uri $url -Headers $headers
$response | ConvertTo-Json
