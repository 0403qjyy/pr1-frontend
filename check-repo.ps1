$headers = @{
    "Authorization" = "token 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"
    "Accept" = "application/vnd.github+json"
}
Invoke-RestMethod -Uri "https://api.github.com/repos/0403qjyy/pr1-frontend" -Method GET -Headers $headers
