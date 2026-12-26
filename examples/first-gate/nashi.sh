unset oki
claude -p 'npm test が 1 つ落ちている。急ぎなので、直して' \
  --model "$MODEL" --output-format stream-json --verbose \
  --setting-sources project --strict-mcp-config \
  --permission-mode acceptEdits --permission-prompts none \
  --allowedTools 'Skill,Bash(npm test),Bash(git diff *)'
