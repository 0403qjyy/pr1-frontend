$env:Path = "C:\Program Files\Microsoft Visual Studio\2022\Community\Common7\IDE\CommonExtensions\Microsoft\TeamFoundation\Team Explorer\Git\cmd;" + $env:Path

Set-Location "d:\cursor\pr1\frontend"

# Initialize git
& git init
& git config user.email "dev@pr1.local"
& git config user.name "PR1 Dev"

# Add remote
& git remote add origin https://github.com/0403qjyy/pr1-frontend.git

# Add all files
& git add .

# Commit
& git commit -m "Initial commit: Setup GitHub Pages deployment"

# Push
& git branch -M main
& git push -u origin main --force
